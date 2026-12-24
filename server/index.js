import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  ASSETS_DIR,
  BADGES,
  COOKIE_SECURE,
  DATA_DIR,
  EMAIL_RE,
  FONTS,
  HOST,
  LAYOUTS,
  LIBRARY_TRACKS,
  MAX_DISPLAYED_BADGES,
  PLATFORMS,
  PORT,
  RESERVED_USERNAMES,
  ROOT_DIR,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  TRUST_PROXY,
  UPLOADS_DIR,
  USERNAME_RE,
  VIEW_DEDUPE_MS,
  defaultProfile,
} from './config.js';
import {
  HttpError,
  getIp,
  parseCookies,
  readBody,
  readJson,
  securityHeaders,
  sendError,
  sendJson,
  sendRedirect,
  serveFile,
} from './lib/http.js';
import {
  analyticsFor,
  cleanText,
  computeProfileScore,
  isHttpUrl,
  profileScore,
  publicUser,
  qualifiesForActive,
  sanitizeProfile,
  selfUser,
} from './lib/profile.js';
import {
  RateLimiter,
  createSessionToken,
  hashPassword,
  hashToken,
  randomId,
  verifyPassword,
} from './lib/security.js';
import {
  findUserByEmail,
  findUserByIdentifier,
  findUserByUsername,
  getDb,
  pruneSessions,
  saveDb,
  uploadsDir,
} from './lib/store.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const MAX_JSON_BYTES = 262144;
const authLimiter = new RateLimiter();
const uploadLimiter = new RateLimiter();
const viewDedupe = new Map();

/** Allowed uploads: mime -> { ext, kind, maxBytes, magic(buffer) } */
const UPLOAD_TYPES = {
  'image/jpeg': { ext: 'jpg', kind: 'image', max: 8 * 1024 * 1024, magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', kind: 'image', max: 8 * 1024 * 1024, magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  'image/webp': { ext: 'webp', kind: 'image', max: 8 * 1024 * 1024, magic: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
  'image/gif': { ext: 'gif', kind: 'image', max: 8 * 1024 * 1024, magic: (b) => ['GIF87a', 'GIF89a'].includes(b.subarray(0, 6).toString('ascii')) },
  'video/mp4': { ext: 'mp4', kind: 'video', max: 25 * 1024 * 1024, magic: (b) => b.subarray(4, 8).toString('ascii') === 'ftyp' },
  'video/webm': { ext: 'webm', kind: 'video', max: 25 * 1024 * 1024, magic: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
  'audio/mpeg': { ext: 'mp3', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(0, 3).toString('ascii') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  'audio/wav': { ext: 'wav', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WAVE' },
  'audio/x-wav': { ext: 'wav', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WAVE' },
  'audio/ogg': { ext: 'ogg', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(0, 4).toString('ascii') === 'OggS' },
  'audio/mp4': { ext: 'm4a', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(4, 8).toString('ascii') === 'ftyp' },
  'audio/x-m4a': { ext: 'm4a', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(4, 8).toString('ascii') === 'ftyp' },
  'audio/m4a': { ext: 'm4a', kind: 'audio', max: 15 * 1024 * 1024, magic: (b) => b.subarray(4, 8).toString('ascii') === 'ftyp' },
};
const MAX_UPLOAD_BYTES = Math.max(...Object.values(UPLOAD_TYPES).map((t) => t.max));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function cookieHeader(token, maxAgeSeconds) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (COOKIE_SECURE) parts.push('Secure');
  return parts.join('; ');
}

function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', cookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)));
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', cookieHeader('', 0));
}

function sessionFromRequest(req) {
  const db = getDb();
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const key = hashToken(token);
  const session = db.sessions[key];
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    delete db.sessions[key];
    saveDb();
    return null;
  }
  const user = db.users[session.userId];
  if (!user) return null;
  return { sessionKey: key, session, user, token };
}

function requireAuth(req) {
  const current = sessionFromRequest(req);
  if (!current) throw new HttpError(401, 'You need to log in to continue.');
  return current;
}

function requireOwner(req) {
  const current = requireAuth(req);
  if (!current.user || current.user.role !== 'owner') {
    throw new HttpError(403, 'Only the DEADLY owner can manage badges.');
  }
  return current;
}

function checkRate(limiter, req, bucket, limit, windowMs) {
  const ip = getIp(req, TRUST_PROXY);
  const result = limiter.hit(`${bucket}:${ip}`, limit, windowMs);
  if (!result.ok) throw new HttpError(429, `Too many attempts. Try again in ${result.retryAfter} seconds.`);
}

function validateUsername(value) {
  const username = typeof value === 'string' ? value.trim() : '';
  if (!USERNAME_RE.test(username)) {
    throw new HttpError(400, 'Usernames must be 3–20 characters and use only letters, numbers and underscores.');
  }
  if (RESERVED_USERNAMES.has(username.toLowerCase())) {
    throw new HttpError(409, 'That username is reserved. Pick another one.');
  }
  return username;
}

function validateEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  return email;
}

function validatePassword(value, label = 'Password') {
  if (typeof value !== 'string' || value.length < 8) throw new HttpError(400, `${label} must be at least 8 characters.`);
  if (value.length > 128) throw new HttpError(400, `${label} is too long.`);
  return value;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function createSessionFor(user, res) {
  const db = getDb();
  const token = createSessionToken();
  db.sessions[hashToken(token)] = {
    userId: user.id,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  saveDb();
  setSessionCookie(res, token);
}

function countView(user, req) {
  const current = sessionFromRequest(req);
  if (current && current.user.id === user.id) return false;
  const ip = getIp(req, TRUST_PROXY);
  const key = `${ip}:${user.id}`;
  const now = Date.now();
  const last = viewDedupe.get(key);
  if (last && now - last < VIEW_DEDUPE_MS) return false;
  viewDedupe.set(key, now);
  if (viewDedupe.size > 5000) {
    for (const [k, ts] of viewDedupe) if (now - ts > VIEW_DEDUPE_MS) viewDedupe.delete(k);
  }
  user.analytics.views = (user.analytics.views || 0) + 1;
  const day = todayKey();
  user.analytics.daily[day] = (user.analytics.daily[day] || 0) + 1;
  saveDb();
  return true;
}

function ownerUserSummary(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.profile?.displayName || user.username,
    avatar: user.profile?.avatar || '',
    role: user.role || 'member',
    createdAt: user.createdAt,
    badges: [...(user.badges || [])],
    displayedBadges: [...(user.profile?.displayedBadges || [])],
    views: user.analytics?.views || 0,
  };
}

function catalog() {
  return {
    badges: BADGES,
    library: LIBRARY_TRACKS,
    platforms: PLATFORMS,
    options: { fonts: FONTS, layouts: LAYOUTS },
  };
}

function metaStats() {
  const db = getDb();
  const users = Object.values(db.users);
  return {
    members: users.length,
    views: users.reduce((sum, u) => sum + (u.analytics?.views || 0), 0),
    tracks: LIBRARY_TRACKS.length,
  };
}

function removeUploadIfUnused(filename) {
  const db = getDb();
  const meta = db.uploads[filename];
  if (!meta) return;
  // A simple ownership-based cleanup: delete only files owned by a removed account.
  delete db.uploads[filename];
  try {
    fs.unlinkSync(path.join(UPLOADS_DIR, filename));
  } catch {
    /* already gone */
  }
}

// ---------------------------------------------------------------------------
// API handlers
// ---------------------------------------------------------------------------
const api = {
  async bootstrap(req, res) {
    const current = sessionFromRequest(req);
    sendJson(res, 200, {
      user: current ? selfUser(current.user) : null,
      catalog: catalog(),
      featured: [],
      stats: metaStats(),
    });
  },

  async register(req, res) {
    checkRate(authLimiter, req, 'register', 15, 15 * 60 * 1000);
    const body = await readJson(req);
    const username = validateUsername(body.username);
    const email = validateEmail(body.email);
    const password = validatePassword(body.password);
    const db = getDb();

    if (findUserByUsername(username)) throw new HttpError(409, 'That username is already taken.');
    if (findUserByEmail(email)) throw new HttpError(409, 'An account already uses that email.');

    const now = new Date().toISOString();
    const user = {
      id: randomId('usr_'),
      username,
      email,
      password: hashPassword(password),
      role: 'member',
      createdAt: now,
      updatedAt: now,
      badges: [],
      profile: defaultProfile(username),
      analytics: { views: 0, daily: {}, clicks: {} },
    };

    // Founding badges are granted by the server based on real account order.
    const accountNumber = Object.keys(db.users).length + 1;
    if (accountNumber <= 100) user.badges.push('og');
    if (accountNumber <= 500) user.badges.push('early');
    user.profile.displayedBadges = user.badges.slice(0, 4);

    db.users[user.id] = user;
    saveDb();
    createSessionFor(user, res);
    sendJson(res, 201, { user: selfUser(user), catalog: catalog() });
  },

  async login(req, res) {
    checkRate(authLimiter, req, 'login', 25, 15 * 60 * 1000);
    const body = await readJson(req);
    const identifier = cleanText(body.identifier, 254);
    const password = typeof body.password === 'string' ? body.password : '';
    const user = findUserByIdentifier(identifier);
    // Verify against a dummy hash when the user is unknown to keep timing similar.
    if (!user) {
      verifyPassword(password, { salt: '00000000000000000000000000000000', hash: '00'.repeat(64) });
      throw new HttpError(401, 'That username, email or password is not correct.');
    }
    if (!verifyPassword(password, user.password)) {
      throw new HttpError(401, 'That username, email or password is not correct.');
    }
    // Owner accounts need a second factor: the private access key.
    if (user.role === 'owner') {
      const accessKey = typeof body.key === 'string' ? body.key.trim() : '';
      if (!accessKey) {
        sendJson(res, 200, { requiresKey: true });
        return;
      }
      const keyHash = user.loginKeyHash || { salt: '00000000000000000000000000000000', hash: '00'.repeat(64) };
      if (!verifyPassword(accessKey, keyHash)) {
        throw new HttpError(401, 'The access key is not valid.', { code: 'invalid_key' });
      }
    }
    createSessionFor(user, res);
    sendJson(res, 200, { user: selfUser(user) });
  },

  async logout(req, res) {
    const current = sessionFromRequest(req);
    if (current) {
      delete getDb().sessions[current.sessionKey];
      saveDb();
    }
    clearSessionCookie(res);
    sendJson(res, 200, { ok: true });
  },

  async me(req, res) {
    const current = requireAuth(req);
    sendJson(res, 200, { user: selfUser(current.user) });
  },

  async publicProfile(req, res, params) {
    const user = findUserByUsername(params.username);
    if (!user) throw new HttpError(404, 'Profile not found.');
    const viewed = countView(user, req);
    sendJson(res, 200, { profile: publicUser(user), viewed });
  },

  async trackClick(req, res, params) {
    const user = findUserByUsername(params.username);
    if (!user) throw new HttpError(404, 'Profile not found.');
    const body = await readJson(req, 4096);
    const platform = typeof body.platform === 'string' ? body.platform : '';
    if (!PLATFORMS.includes(platform)) throw new HttpError(400, 'Unknown social platform.');
    if (!user.profile.socials?.[platform]) throw new HttpError(400, 'That link is not on this profile.');
    user.analytics.clicks = user.analytics.clicks || {};
    user.analytics.clicks[platform] = (user.analytics.clicks[platform] || 0) + 1;
    saveDb();
    sendJson(res, 200, { ok: true });
  },

  async updateProfile(req, res) {
    const { user } = requireAuth(req);
    const body = await readJson(req);
    const result = sanitizeProfile(body, { username: user.username, earnedBadges: user.badges });
    if (result.error) throw new HttpError(400, result.error);

    const profile = result.profile;
    const newBadges = [];
    if (qualifiesForActive(profile) && !user.badges.includes('active')) {
      user.badges.push('active');
      newBadges.push('active');
      // Auto-display newly earned badges when there is room.
      if (profile.displayedBadges.length < 4) profile.displayedBadges.push('active');
    }

    user.profile = profile;
    user.updatedAt = new Date().toISOString();
    saveDb();
    sendJson(res, 200, {
      profile: user.profile,
      badges: [...user.badges],
      newBadges,
      score: profileScore(user.profile),
      breakdown: computeProfileScore(user.profile),
      user: selfUser(user),
    });
  },

  async analytics(req, res) {
    const { user } = requireAuth(req);
    sendJson(res, 200, { analytics: analyticsFor(user), breakdown: computeProfileScore(user.profile) });
  },

  async ownerUsers(req, res) {
    const { user } = requireOwner(req);
    const users = Object.values(getDb().users)
      .filter((u) => u.id !== user.id)
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || a.username.localeCompare(b.username))
      .map(ownerUserSummary);
    sendJson(res, 200, { users });
  },

  async ownerSetBadges(req, res, params) {
    requireOwner(req);
    const db = getDb();
    const target = db.users[params.userId];
    if (!target) throw new HttpError(404, 'Member not found.');
    if (target.role === 'owner') throw new HttpError(403, 'The owner account always keeps every badge.');
    const body = await readJson(req);
    if (!Array.isArray(body.badges)) throw new HttpError(400, 'Send a badges array.');
    const allowed = BADGES.map((b) => b.id);
    const requested = new Set(body.badges.filter((id) => typeof id === 'string' && allowed.includes(id)));
    const previous = target.badges || [];
    const nextBadges = allowed.filter((id) => requested.has(id));
    const added = nextBadges.filter((id) => !previous.includes(id));
    const displayed = (target.profile.displayedBadges || []).filter((id) => nextBadges.includes(id));
    for (const id of [...added, ...nextBadges]) {
      if (displayed.length >= MAX_DISPLAYED_BADGES) break;
      if (!displayed.includes(id)) displayed.push(id);
    }
    target.badges = nextBadges;
    target.profile.displayedBadges = displayed;
    target.updatedAt = new Date().toISOString();
    saveDb();
    sendJson(res, 200, { user: ownerUserSummary(target) });
  },

  async updateAccount(req, res) {
    const { user, sessionKey } = requireAuth(req);
    const body = await readJson(req);
    checkRate(authLimiter, req, 'account', 20, 15 * 60 * 1000);
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    if (!currentPassword || !verifyPassword(currentPassword, user.password)) {
      throw new HttpError(401, 'Your current password is not correct.');
    }

    const changes = {};
    let newPassword = null;
    if (body.username !== undefined) {
      const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
      if (rawUsername.toLowerCase() !== user.username.toLowerCase()) {
        const nextUsername = validateUsername(rawUsername);
        const existing = findUserByUsername(nextUsername);
        if (existing && existing.id !== user.id) throw new HttpError(409, 'That username is already taken.');
        changes.username = nextUsername;
      }
    }
    if (body.email !== undefined) {
      const nextEmail = validateEmail(body.email);
      if (nextEmail !== user.email.toLowerCase()) {
        const existing = findUserByEmail(nextEmail);
        if (existing && existing.id !== user.id) throw new HttpError(409, 'An account already uses that email.');
        changes.email = nextEmail;
      }
    }
    if (body.newPassword !== undefined) {
      newPassword = validatePassword(body.newPassword, 'New password');
      if (newPassword === currentPassword) throw new HttpError(400, 'Choose a new password that is different from the current one.');
    }
    if (!Object.keys(changes).length && !newPassword) throw new HttpError(400, 'There are no changes to save.');

    Object.assign(user, changes);
    if (newPassword) {
      user.password = hashPassword(newPassword);
      // Keep this session and sign out all other devices.
      const db = getDb();
      for (const [key, session] of Object.entries(db.sessions)) {
        if (session.userId === user.id && key !== sessionKey) delete db.sessions[key];
      }
    }
    user.updatedAt = new Date().toISOString();
    saveDb();
    sendJson(res, 200, { user: selfUser(user), passwordChanged: Boolean(newPassword) });
  },

  async deleteAccount(req, res) {
    const { user } = requireAuth(req);
    if (user.role === 'owner') {
      throw new HttpError(403, 'The owner account cannot be deleted. You can change its details or password instead.');
    }
    const body = await readJson(req);
    if (typeof body.password !== 'string' || !verifyPassword(body.password, user.password)) {
      throw new HttpError(401, 'Your password is not correct.');
    }
    const db = getDb();
    const ownedUploads = Object.entries(db.uploads)
      .filter(([, meta]) => meta.userId === user.id)
      .map(([name]) => name);
    for (const key of Object.keys(db.sessions)) {
      if (db.sessions[key].userId === user.id) delete db.sessions[key];
    }
    delete db.users[user.id];
    for (const name of ownedUploads) removeUploadIfUnused(name);
    saveDb();
    clearSessionCookie(res);
    sendJson(res, 200, { ok: true });
  },

  async upload(req, res) {
    const { user } = requireAuth(req);
    checkRate(uploadLimiter, req, 'upload', 80, 15 * 60 * 1000);
    const mime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const spec = UPLOAD_TYPES[mime];
    if (!spec) {
      throw new HttpError(415, 'Unsupported file type. Use JPG, PNG, WebP, GIF, MP4, WebM, MP3, WAV, OGG or M4A.');
    }
    const buffer = await readBody(req, spec.max);
    if (!buffer.length) throw new HttpError(400, 'The file is empty.');
    if (!spec.magic(buffer)) throw new HttpError(415, 'The file content does not match its type.');

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const filename = `${randomUUID()}.${spec.ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    const db = getDb();
    db.uploads[filename] = {
      userId: user.id,
      mime,
      kind: spec.kind,
      size: buffer.length,
      createdAt: new Date().toISOString(),
    };
    saveDb();
    sendJson(res, 201, {
      url: `/uploads/${filename}`,
      kind: spec.kind,
      mime,
      size: buffer.length,
      filename,
    });
  },
};

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
async function handleApi(req, res, url) {
  const segments = url.pathname.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  // segments[0] === 'api'
  const [, resource, id, action] = segments;
  const method = req.method || 'GET';

  if (resource === 'bootstrap' && method === 'GET') return api.bootstrap(req, res);
  if (resource === 'catalog' && method === 'GET') return sendJson(res, 200, catalog());
  if (resource === 'auth') {
    if (id === 'register' && method === 'POST') return api.register(req, res);
    if (id === 'login' && method === 'POST') return api.login(req, res);
    if (id === 'logout' && method === 'POST') return api.logout(req, res);
    if (id === 'me' && method === 'GET') return api.me(req, res);
  }
  if (resource === 'profile' && !id && method === 'PUT') return api.updateProfile(req, res);
  if (resource === 'analytics' && !id && method === 'GET') return api.analytics(req, res);
  if (resource === 'owner') {
    if (id === 'users' && !action && method === 'GET') return api.ownerUsers(req, res);
    if (id === 'users' && action && method === 'PATCH') return api.ownerSetBadges(req, res, { userId: action });
  }
  if (resource === 'account' && !id) {
    if (method === 'PATCH') return api.updateAccount(req, res);
    if (method === 'DELETE') return api.deleteAccount(req, res);
  }
  if (resource === 'upload' && !id && method === 'POST') return api.upload(req, res);
  if (resource === 'profiles' && id) {
    if (!action && method === 'GET') return api.publicProfile(req, res, { username: id });
    if (action === 'click' && method === 'POST') return api.trackClick(req, res, { username: id });
  }
  throw new HttpError(404, 'API route not found.');
}

function serveSpa(req, res) {
  serveFile(req, res, path.join(ROOT_DIR, 'index.html'), { cache: 'no-cache' });
}

function handleStatic(req, res, url) {
  const method = req.method || 'GET';
  const pathname = url.pathname;
  if (method !== 'GET' && method !== 'HEAD') {
    sendError(res, 405, 'Method not allowed.');
    return;
  }

  // Static files with a file extension are never handled by the SPA fallback.
  if (pathname === '/' || pathname === '/index.html') {
    serveFile(req, res, path.join(ROOT_DIR, 'index.html'), { cache: 'no-cache' });
    return;
  }
  if (pathname === '/style.css' || pathname === '/script.js') {
    serveFile(req, res, path.join(ROOT_DIR, pathname.slice(1)), { cache: 'no-cache' });
    return;
  }
  if (pathname === '/favicon.ico') {
    sendRedirect(res, '/assets/favicon.svg', 302);
    return;
  }
  if (pathname.startsWith('/assets/')) {
    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      sendError(res, 400, 'Bad request.');
      return;
    }
    const target = path.resolve(ASSETS_DIR, `.${decoded.slice('/assets'.length)}`);
    if (!target.startsWith(ASSETS_DIR + path.sep)) {
      sendError(res, 403, 'Forbidden.');
      return;
    }
    if (!serveFile(req, res, target, { cache: 'public, max-age=86400' })) return;
    return;
  }
  if (pathname.startsWith('/uploads/')) {
    const name = pathname.slice('/uploads/'.length);
    if (!/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif|mp4|webm|mp3|wav|ogg|m4a)$/.test(name)) {
      sendError(res, 404, 'File not found.');
      return;
    }
    serveFile(req, res, path.join(UPLOADS_DIR, name), { cache: 'public, max-age=31536000, immutable' });
    return;
  }

  const hasExtension = /\.[a-zA-Z0-9]{1,8}$/.test(pathname);
  if (hasExtension) {
    sendError(res, 404, 'File not found.');
    return;
  }

  // Any other clean path is a public profile URL (deadly.com/username) or the dashboard.
  serveSpa(req, res);
}

const server = http.createServer(async (req, res) => {
  securityHeaders(res);
  let url;
  try {
    url = new URL(req.url || '/', 'http://localhost');
  } catch {
    sendError(res, 400, 'Bad request.');
    return;
  }

  try {
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      handleStatic(req, res, url);
    }
  } catch (err) {
    if (err instanceof HttpError) {
      sendError(res, err.status, err.message, err.extra);
    } else if (err && err.code === 'ENOENT') {
      sendError(res, 404, 'Not found.');
    } else {
      console.error('[deadly] Unhandled request error:', err);
      sendError(res, 500, 'Something went wrong on our side. Try again.');
    }
  }
});

// Keep long-running local sessions tidy.
const housekeeping = setInterval(() => {
  try {
    pruneSessions();
    authLimiter.prune();
    uploadLimiter.prune();
    const now = Date.now();
    for (const [key, ts] of viewDedupe) if (now - ts > VIEW_DEDUPE_MS) viewDedupe.delete(key);
  } catch (err) {
    console.error('[deadly] Housekeeping error:', err.message);
  }
}, 30 * 60 * 1000);
housekeeping.unref?.();

function start() {
  getDb();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(uploadsDir(), { recursive: true });
  server.listen(PORT, HOST, () => {
    console.log(`\n  DEADLY is live at http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || 'development'} · Secure cookies: ${COOKIE_SECURE ? 'on' : 'off'}`);
    console.log('  Press Ctrl+C to stop.\n');
  });
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[deadly] Port ${PORT} is already in use. Set PORT to another value and start again.`);
  } else {
    console.error('[deadly] Server error:', err);
  }
  process.exitCode = 1;
});

if (!process.env.DEADLY_NO_LISTEN) start();

export { server, api };
