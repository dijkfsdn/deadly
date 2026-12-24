import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, DB_FILE, UPLOADS_DIR } from '../config.js';
import { createSeedData } from '../seed.js';

let db = null;

export function uploadsDir() {
  return UPLOADS_DIR;
}

export function getDb() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      db = normalizeDb(parsed);
    } catch (err) {
      console.error('[deadly] Could not read the database file. Starting with a fresh database.', err.message);
      db = createSeedData();
      saveDb();
    }
  } else {
    db = createSeedData();
    saveDb();
  }
  return db;
}

function normalizeDb(data) {
  if (!data || typeof data !== 'object') throw new Error('Database root is not an object.');
  return {
    meta: data.meta && typeof data.meta === 'object' ? data.meta : { version: 1, createdAt: new Date().toISOString() },
    users: data.users && typeof data.users === 'object' ? data.users : {},
    sessions: data.sessions && typeof data.sessions === 'object' ? data.sessions : {},
    uploads: data.uploads && typeof data.uploads === 'object' ? data.uploads : {},
  };
}

/** Atomic JSON write: write a temp file in the same folder, then rename. */
export function saveDb() {
  if (!db) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, DB_FILE);
}

export function findUserByUsername(username) {
  const needle = String(username || '').toLowerCase();
  return Object.values(db.users).find((u) => u.username.toLowerCase() === needle) || null;
}

export function findUserByIdentifier(identifier) {
  const needle = String(identifier || '').trim().toLowerCase();
  return (
    Object.values(db.users).find((u) => u.username.toLowerCase() === needle || u.email.toLowerCase() === needle) || null
  );
}

export function findUserByEmail(email) {
  const needle = String(email || '').trim().toLowerCase();
  return Object.values(db.users).find((u) => u.email.toLowerCase() === needle) || null;
}

export function pruneSessions() {
  const now = Date.now();
  let changed = false;
  for (const [hash, session] of Object.entries(db.sessions)) {
    if (!session || session.expiresAt <= now) {
      delete db.sessions[hash];
      changed = true;
    }
  }
  if (changed) saveDb();
}
