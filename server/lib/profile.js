import {
  ANIMATIONS,
  BACKGROUND_TYPES,
  CURSORS,
  FONTS,
  LAYOUTS,
  MAX_DISPLAYED_BADGES,
  MAX_TRACKS,
  PLATFORMS,
  defaultAppearance,
} from '../config.js';

const FALLBACK_ART = '/assets/images/cover-fallback.svg';
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const MANAGED_UPLOAD_RE = /^\/uploads\/[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif|mp4|webm|mp3|wav|ogg|m4a)$/;
const MANAGED_ASSET_RE = /^\/assets\/(images|music)\/[a-z0-9][a-z0-9._-]*$/i;

export function cleanText(value, max = 200, { multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  let text = value.replace(/\r\n?/g, '\n');
  text = multiline
    ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : text.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ');
  return text.trim().slice(0, max);
}

export function isHttpUrl(value) {
  if (typeof value !== 'string') return false;
  const raw = value.trim();
  if (!raw || raw.length > 500) return false;
  try {
    const url = new URL(raw);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isManagedUrl(value) {
  return typeof value === 'string' && (MANAGED_UPLOAD_RE.test(value) || MANAGED_ASSET_RE.test(value));
}

function validImageUrl(value) {
  if (!value) return true;
  if (isManagedUrl(value)) return true;
  return isHttpUrl(value);
}

function validMediaUrl(value, kind) {
  if (!value) return false;
  if (isHttpUrl(value)) return true;
  if (isManagedUrl(value)) {
    if (value.startsWith('/uploads/')) {
      if (kind === 'video') return /\.(mp4|webm)$/.test(value);
      if (kind === 'audio') return /\.(mp3|wav|ogg|m4a)$/.test(value);
      return /\.(jpg|jpeg|png|webp|gif)$/.test(value);
    }
    return true;
  }
  return false;
}

/** Accepts only true greys (#rrggbb where r === g === b). */
function monochrome(value, fallback, min, max) {
  if (typeof value !== 'string' || !HEX_RE.test(value)) return fallback;
  const r = parseInt(value.slice(1, 3), 16);
  const g = parseInt(value.slice(3, 5), 16);
  const b = parseInt(value.slice(5, 7), 16);
  if (r !== g || g !== b || r < min || r > max) return fallback;
  return `#${value.slice(1).toLowerCase()}`;
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function clampFloat(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(max, Math.max(min, n)) * 100) / 100;
}

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function normalizeSocialUrl(value) {
  const raw = cleanText(value, 260);
  if (!raw) return { url: '' };
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  if (!isHttpUrl(candidate) || candidate.length > 400) return { error: true };
  return { url: candidate };
}

/**
 * Validate and normalize a full profile submitted by its owner.
 * Never accepts earned badges, role, analytics or account fields from the client.
 */
export function sanitizeProfile(raw, { username, earnedBadges = [] }) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { error: 'Invalid profile data.' };
  }

  const displayName = cleanText(raw.displayName, 32) || username;
  const bio = cleanText(raw.bio, 240, { multiline: true });
  const status = cleanText(raw.status, 60);
  const location = cleanText(raw.location, 48);
  const discord = cleanText(raw.discord, 40);

  const avatar = cleanText(raw.avatar, 500);
  if (!validImageUrl(avatar)) return { error: 'The profile picture URL is not valid.' };
  const banner = cleanText(raw.banner, 500);
  if (!validImageUrl(banner)) return { error: 'The banner URL is not valid.' };

  // --- Appearance ---------------------------------------------------------
  const a = raw.appearance && typeof raw.appearance === 'object' ? raw.appearance : {};
  const backgroundType = oneOf(a.backgroundType, BACKGROUND_TYPES, 'none');
  let backgroundUrl = cleanText(a.backgroundUrl, 500);
  if (backgroundType === 'image') {
    if (!backgroundUrl || !validImageUrl(backgroundUrl)) {
      return { error: 'Add a valid image for the profile background, or set the background to None.' };
    }
  } else if (backgroundType === 'video') {
    if (!backgroundUrl || !validMediaUrl(backgroundUrl, 'video')) {
      return { error: 'Add a valid MP4 or WebM video for the profile background, or set the background to None.' };
    }
  } else {
    backgroundUrl = '';
  }

  const defaults = defaultAppearance();
  const appearance = {
    backgroundType,
    backgroundUrl,
    accent: monochrome(a.accent, defaults.accent, 128, 255),
    surface: monochrome(a.surface, defaults.surface, 0, 48),
    blur: clampInt(a.blur, 0, 24, defaults.blur),
    glow: clampInt(a.glow, 0, 60, defaults.glow),
    panelOpacity: clampFloat(a.panelOpacity, 0.25, 0.9, defaults.panelOpacity),
    grain: a.grain !== false,
    font: oneOf(a.font, FONTS, defaults.font),
    layout: oneOf(a.layout, LAYOUTS, defaults.layout),
    animation: oneOf(a.animation, ANIMATIONS, defaults.animation),
    cursor: oneOf(a.cursor, CURSORS, defaults.cursor),
  };

  // --- Social links --------------------------------------------------------
  const socials = {};
  if (raw.socials && typeof raw.socials === 'object' && !Array.isArray(raw.socials)) {
    for (const platform of PLATFORMS) {
      if (!(platform in raw.socials)) continue;
      const result = normalizeSocialUrl(raw.socials[platform]);
      if (result.error) return { error: `The ${platform} link is not a valid URL.` };
      if (result.url) socials[platform] = result.url;
    }
  }

  // --- Music ----------------------------------------------------------------
  const rawMusic = raw.music && typeof raw.music === 'object' ? raw.music : {};
  const tracks = [];
  if (Array.isArray(rawMusic.tracks)) {
    if (rawMusic.tracks.length > MAX_TRACKS) return { error: `A profile can hold up to ${MAX_TRACKS} tracks.` };
    const seen = new Set();
    for (let i = 0; i < rawMusic.tracks.length; i++) {
      const t = rawMusic.tracks[i];
      if (!t || typeof t !== 'object') return { error: 'One of your tracks is not valid.' };
      const title = cleanText(t.title, 60) || 'Untitled';
      const artist = cleanText(t.artist, 60) || 'Unknown artist';
      const url = cleanText(t.url, 500);
      if (!validMediaUrl(url, 'audio')) return { error: `The audio link for "${title}" is not valid.` };
      const artworkRaw = cleanText(t.artwork, 500);
      if (artworkRaw && !validImageUrl(artworkRaw)) return { error: `The artwork link for "${title}" is not valid.` };
      let id = cleanText(t.id, 48).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id || seen.has(id)) id = `track_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      seen.add(id);
      tracks.push({
        id,
        title,
        artist,
        url,
        artwork: artworkRaw || FALLBACK_ART,
        builtin: Boolean(t.builtin),
      });
    }
  }
  const music = {
    tracks,
    volume: clampInt(rawMusic.volume, 0, 100, 65),
    autoplay: rawMusic.autoplay === true,
    loop: rawMusic.loop !== false,
  };

  // --- Displayed badges: earned badges only, max 4 ---------------------------
  const displayedBadges = [];
  if (Array.isArray(raw.displayedBadges)) {
    for (const id of raw.displayedBadges) {
      if (typeof id === 'string' && earnedBadges.includes(id) && !displayedBadges.includes(id)) {
        displayedBadges.push(id);
      }
      if (displayedBadges.length >= MAX_DISPLAYED_BADGES) break;
    }
  }

  return {
    profile: {
      displayName,
      bio,
      status,
      location,
      discord,
      avatar,
      banner,
      appearance,
      socials,
      music,
      displayedBadges,
    },
  };
}

export function computeProfileScore(profile) {
  const a = profile?.appearance || {};
  return [
    { key: 'displayName', label: 'Display name', points: 5, done: Boolean(profile?.displayName?.trim()) },
    { key: 'bio', label: 'Bio with 20+ characters', points: 15, done: (profile?.bio || '').trim().length >= 20 },
    { key: 'status', label: 'Custom status', points: 5, done: Boolean(profile?.status?.trim()) },
    { key: 'avatar', label: 'Profile picture', points: 15, done: Boolean(profile?.avatar) },
    { key: 'banner', label: 'Profile banner', points: 10, done: Boolean(profile?.banner) },
    {
      key: 'background',
      label: 'Image or video background',
      points: 15,
      done: a.backgroundType !== 'none' && Boolean(a.backgroundUrl),
    },
    {
      key: 'socials',
      label: 'Three or more social links',
      points: 15,
      done: Object.keys(profile?.socials || {}).filter((k) => profile.socials[k]).length >= 3,
    },
    { key: 'music', label: 'Soundtrack track', points: 10, done: (profile?.music?.tracks?.length || 0) >= 1 },
    { key: 'location', label: 'Location', points: 5, done: Boolean(profile?.location?.trim()) },
    { key: 'badges', label: 'A badge on display', points: 5, done: (profile?.displayedBadges?.length || 0) >= 1 },
  ];
}

export function profileScore(profile) {
  return computeProfileScore(profile).reduce((sum, item) => sum + (item.done ? item.points : 0), 0);
}

export function qualifiesForActive(profile) {
  const a = profile?.appearance || {};
  const socialCount = Object.values(profile?.socials || {}).filter(Boolean).length;
  return (
    (profile?.bio || '').trim().length >= 20 &&
    Boolean(profile?.avatar) &&
    a.backgroundType !== 'none' &&
    Boolean(a.backgroundUrl) &&
    socialCount >= 3
  );
}

/** Strip private fields before sending a profile to any client. */
export function publicUser(user) {
  return {
    username: user.username,
    createdAt: user.createdAt,
    badges: [...user.badges],
    profile: user.profile,
    stats: { views: user.analytics?.views || 0 },
  };
}

/** Strip private account fields before sending a user to their own session. */
export function selfUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    badges: [...user.badges],
    profile: user.profile,
  };
}

export function analyticsFor(user) {
  const analytics = user.analytics || { views: 0, daily: {}, clicks: {} };
  const today = new Date();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, views: analytics.daily?.[key] || 0 });
  }
  const last7 = days.slice(-7).reduce((sum, d) => sum + d.views, 0);
  const clicks = analytics.clicks || {};
  const totalClicks = Object.values(clicks).reduce((sum, n) => sum + n, 0);
  return {
    totalViews: analytics.views || 0,
    last7Days: last7,
    totalClicks,
    days,
    clicks,
    joinedAt: user.createdAt,
    score: profileScore(user.profile),
  };
}
