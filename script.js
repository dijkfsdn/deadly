/* ==========================================================================
   DEADLY — script.js
   Vanilla JavaScript front-end for the DEADLY identity platform.
   Sections: 1. Helpers & icons  2. API & state  3. Landing  4. Profiles
             5. Dashboard       6. Modals, events & routing
   ========================================================================== */

/* ---------- 1. Constants, helpers and icons ---------- */
const PLATFORMS = ['discord', 'youtube', 'tiktok', 'instagram', 'x', 'github', 'spotify', 'twitch'];
const PLATFORM_META = {
  discord: { label: 'Discord', sub: 'Community or profile', placeholder: 'https://discord.com/users/you' },
  youtube: { label: 'YouTube', sub: 'Channel link', placeholder: 'https://youtube.com/@you' },
  tiktok: { label: 'TikTok', sub: 'Profile link', placeholder: 'https://tiktok.com/@you' },
  instagram: { label: 'Instagram', sub: 'Profile link', placeholder: 'https://instagram.com/you' },
  x: { label: 'X', sub: 'Profile link', placeholder: 'https://x.com/you' },
  github: { label: 'GitHub', sub: 'Profile link', placeholder: 'https://github.com/you' },
  spotify: { label: 'Spotify', sub: 'Artist or profile link', placeholder: 'https://open.spotify.com/user/you' },
  twitch: { label: 'Twitch', sub: 'Channel link', placeholder: 'https://twitch.tv/you' },
};
const RESERVED = new Set([
  'admin', 'administrator', 'root', 'support', 'official', 'deadly', 'api', 'dashboard', 'login', 'register',
  'logout', 'settings', 'account', 'profile', 'profiles', 'explore', 'features', 'sound', 'music', 'assets',
  'uploads', 'static', 'public', 'null', 'undefined', 'terms', 'privacy', 'about', 'help', 'docs', 'developer',
  'developers', 'blog', 'pricing', 'premium', 'verified', 'badges', 'analytics', 'u', 'www', 'mail', 'auth',
  'signup', 'signin', 'new', 'edit', 'me', 'you', 'yourname', 'username', 'index', 'home', 'app', 'cdn', 'status',
  'ceo', 'owner',
]);
const FALLBACK_ART = '/assets/images/cover-fallback.svg';
const MAX_TRACKS = 6;
const MAX_DISPLAYED_BADGES = 4;
const DASH_SECTIONS = ['overview', 'profile', 'appearance', 'socials', 'music', 'badges', 'owner', 'analytics', 'account'];
const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'profile', label: 'Edit Profile', icon: 'user' },
  { id: 'appearance', label: 'Appearance', icon: 'palette' },
  { id: 'socials', label: 'Social Links', icon: 'link' },
  { id: 'music', label: 'Music', icon: 'music' },
  { id: 'badges', label: 'Badges', icon: 'badge' },
  { id: 'owner', label: 'Badge Control', icon: 'shield', ownerOnly: true },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'account', label: 'Account Settings', icon: 'settings' },
];
const SECTION_META = {
  overview: 'Overview', profile: 'Edit Profile', appearance: 'Appearance', socials: 'Social Links',
  music: 'Music', badges: 'Badges', owner: 'Badge Control', analytics: 'Analytics', account: 'Account Settings',
};
const FALLBACK_CATALOG = {
  badges: [
    { id: 'og', name: 'OG Member', description: 'One of the first 100 identities to claim a place on DEADLY.', how: 'Claimed automatically by the first 100 accounts.', auto: true },
    { id: 'early', name: 'Early Supporter', description: 'Joined during the founding season of the platform.', how: 'Claimed automatically by the first 500 accounts.', auto: true },
    { id: 'active', name: 'Active Member', description: 'Built a complete profile with a bio, avatar, background and three or more links.', how: 'Complete those four profile parts, then publish your profile.', auto: true },
    { id: 'verified', name: 'Verified', description: 'Confirmed by the DEADLY team as a notable identity.', how: 'Awarded by the DEADLY team. It cannot be self-assigned.', auto: false },
    { id: 'premium', name: 'Premium', description: 'Part of the Premium circle on DEADLY.', how: 'Awarded by the DEADLY team. It cannot be self-assigned.', auto: false },
    { id: 'developer', name: 'Developer', description: 'A builder who shapes DEADLY with code, integrations or tools.', how: 'Awarded to developers and API partners by the DEADLY team.', auto: false },
  ],
  library: [
    { id: 'lib-nocturne', title: 'Nocturne No. 9', artist: 'VELVET STATIC', url: '/assets/music/nocturne-no-9.wav', artwork: '/assets/images/cover-nocturne.svg', builtin: true },
    { id: 'lib-glass', title: 'Glass Cathedral', artist: 'NULL SISTER', url: '/assets/music/glass-cathedral.wav', artwork: '/assets/images/cover-glass.svg', builtin: true },
    { id: 'lib-bloom', title: 'Static Bloom', artist: 'LOW TIDE', url: '/assets/music/static-bloom.wav', artwork: '/assets/images/cover-bloom.svg', builtin: true },
  ],
};
const MONO_ACCENTS = [
  { value: '#ffffff', name: 'Pure White' }, { value: '#ededed', name: 'Bone' },
  { value: '#c7c7c7', name: 'Silver' }, { value: '#999999', name: 'Ash' },
];
const MONO_SURFACES = [
  { value: '#000000', name: 'Obsidian' }, { value: '#0a0a0a', name: 'Charcoal' },
  { value: '#121212', name: 'Graphite' }, { value: '#1a1a1a', name: 'Smoke' },
];
const FONT_OPTIONS = [
  { value: 'grotesk', name: 'Grotesk', sub: 'Modern & precise', sample: 'Aa', cls: 'sample-grotesk' },
  { value: 'serif', name: 'Editorial', sub: 'Quiet & expressive', sample: 'Aa', cls: 'sample-serif' },
  { value: 'mono', name: 'Technical', sub: 'Sharp & coded', sample: 'Aa', cls: 'sample-mono' },
  { value: 'display', name: 'Condensed', sub: 'Loud & tall', sample: 'Aa', cls: 'sample-display' },
  { value: 'inter', name: 'Clean', sub: 'Neutral & calm', sample: 'Aa', cls: 'sample-inter' },
  { value: 'playfair', name: 'Classic', sub: 'Elegant & warm', sample: 'Aa', cls: 'sample-playfair' },
  { value: 'anton', name: 'Impact', sub: 'Heavy & loud', sample: 'Aa', cls: 'sample-anton' },
];
const THEME_OPTIONS = [
  {
    value: 'noir',
    name: 'Noir',
    sub: 'Clean · Spotlight · Rise',
    theme: { font: 'grotesk', layout: 'spotlight', animation: 'rise', accent: '#ffffff', surface: '#0a0a0a', blur: 10, glow: 30, panelOpacity: 0.6, grain: true },
  },
  {
    value: 'magazine',
    name: 'Magazine',
    sub: 'Classic · Editorial · Fade',
    theme: { font: 'playfair', layout: 'editorial', animation: 'fade', accent: '#ededed', surface: '#121212', blur: 14, glow: 20, panelOpacity: 0.7, grain: true },
  },
  {
    value: 'brutal',
    name: 'Brutal',
    sub: 'Impact · Split · Blur in',
    theme: { font: 'anton', layout: 'split', animation: 'blur', accent: '#ffffff', surface: '#000000', blur: 4, glow: 0, panelOpacity: 0.85, grain: false },
  },
  {
    value: 'terminal',
    name: 'Terminal',
    sub: 'Technical · Minimal · None',
    theme: { font: 'mono', layout: 'minimal', animation: 'none', accent: '#c7c7c7', surface: '#0a0a0a', blur: 0, glow: 10, panelOpacity: 0.8, grain: false },
  },
  {
    value: 'quiet',
    name: 'Quiet',
    sub: 'Editorial · Split · Fade',
    theme: { font: 'serif', layout: 'split', animation: 'fade', accent: '#999999', surface: '#1a1a1a', blur: 18, glow: 16, panelOpacity: 0.55, grain: true },
  },
  {
    value: 'studio',
    name: 'Studio',
    sub: 'Clean · Minimal · Rise',
    theme: { font: 'inter', layout: 'minimal', animation: 'rise', accent: '#ffffff', surface: '#121212', blur: 8, glow: 12, panelOpacity: 0.75, grain: false },
  },
];
const LAYOUT_OPTIONS = [
  { value: 'spotlight', name: 'Spotlight', sub: 'Centered glass card' },
  { value: 'editorial', name: 'Editorial', sub: 'Magazine cover' },
  { value: 'split', name: 'Split', sub: 'Identity + story' },
  { value: 'minimal', name: 'Minimal', sub: 'Swiss restraint' },
];
const ANIMATION_OPTIONS = [
  { value: 'rise', name: 'Rise' }, { value: 'fade', name: 'Fade' }, { value: 'blur', name: 'Blur in' }, { value: 'none', name: 'None' },
];
const CURSOR_OPTIONS = [
  { value: 'default', name: 'Default', icon: 'cursor' }, { value: 'dot', name: 'Dot', icon: 'dot' },
  { value: 'ring', name: 'Ring', icon: 'ring' }, { value: 'crosshair', name: 'Crosshair', icon: 'crosshair' },
];

const state = {
  user: null, catalog: null,
  draft: null, dirty: false, saving: false,
  analytics: null, breakdown: null, ownerUsers: null, ownerLoading: false,
  route: { name: 'boot' },
  currentProfile: null,
  modal: null, previewOpen: false,
  musicTab: 'library', musicUploads: { audio: null, artwork: null },
  booted: false,
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nf = new Intl.NumberFormat('en-US');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const app = () => document.getElementById('app');
const modalRoot = () => document.getElementById('modal-root');
const toastRoot = () => document.getElementById('toast-root');

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function clone(obj) {
  if (obj === undefined || obj === null) return obj;
  return typeof structuredClone === 'function' ? structuredClone(obj) : JSON.parse(JSON.stringify(obj));
}
function getPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}
function setPath(obj, path, value) {
  const parts = path.split('.');
  let cursor = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cursor[parts[i]] == null || typeof cursor[parts[i]] !== 'object') cursor[parts[i]] = {};
    cursor = cursor[parts[i]];
  }
  cursor[parts[parts.length - 1]] = value;
}
function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function formatNum(n) {
  return nf.format(Math.max(0, Math.round(Number(n) || 0)));
}
function formatCompact(n) {
  n = Math.max(0, Number(n) || 0);
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(n));
}
function formatMonthYear(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
function formatShortDate(dateStr) {
  const [, m, d] = String(dateStr || '').split('-');
  if (!m || !d) return '';
  return `${MONTHS_SHORT[Number(m) - 1] || ''} ${Number(d)}`;
}
function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'D';
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[1][0]).toUpperCase();
}
function safeHref(url) {
  if (typeof url !== 'string') return '';
  const raw = url.trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      if ((u.protocol === 'http:' || u.protocol === 'https:') && u.hostname) return u.href;
    } catch { /* invalid */ }
    return '';
  }
  if (/^\/(uploads|assets)\/[A-Za-z0-9._\/-]+$/.test(raw) && !raw.includes('..')) return raw;
  return '';
}
function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
function hexToRgb(hex) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255];
}
function safeGray(value, fallback, min = 0, max = 255) {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) return fallback;
  const [r, g, b] = hexToRgb(value);
  if (r !== g || g !== b || r < min || r > max) return fallback;
  return value.toLowerCase();
}
function normalizeAppearance(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};
  const bgType = ['none', 'image', 'video'].includes(a.backgroundType) ? a.backgroundType : 'none';
  return {
    backgroundType: bgType,
    backgroundUrl: typeof a.backgroundUrl === 'string' ? a.backgroundUrl : '',
    accent: safeGray(a.accent, '#ffffff', 128, 255),
    surface: safeGray(a.surface, '#0a0a0a', 0, 48),
    blur: clampNum(a.blur, 0, 24, 10),
    glow: clampNum(a.glow, 0, 60, 30),
    panelOpacity: clampNum(a.panelOpacity, 0.25, 0.9, 0.6),
    grain: a.grain !== false,
    font: ['grotesk', 'serif', 'mono', 'display', 'inter', 'playfair', 'anton'].includes(a.font) ? a.font : 'grotesk',
    layout: ['spotlight', 'editorial', 'split', 'minimal'].includes(a.layout) ? a.layout : 'spotlight',
    animation: ['rise', 'fade', 'blur', 'none'].includes(a.animation) ? a.animation : 'rise',
    cursor: ['default', 'dot', 'ring', 'crosshair'].includes(a.cursor) ? a.cursor : 'default',
  };
}
function profileVars(appearance) {
  const a = normalizeAppearance(appearance);
  const [ar, ag, ab] = hexToRgb(a.accent);
  const [sr, sg, sb] = hexToRgb(a.surface);
  return `--p-accent:${a.accent};--p-accent-rgb:${ar},${ag},${ab};--p-surface:${a.surface};--p-surface-rgb:${sr},${sg},${sb};--p-blur:${a.blur}px;--p-glow:${a.glow}px;--p-opacity:${a.panelOpacity}`;
}
function catalog() {
  return state.catalog && state.catalog.badges ? state.catalog : FALLBACK_CATALOG;
}
function isOwnerUser() {
  return Boolean(state.user && state.user.role === 'owner');
}
function badgeById(id) {
  return catalog().badges.find((b) => b.id === id) || { id, name: id, description: '', how: '' };
}
function libraryTracks() {
  return catalog().library || FALLBACK_CATALOG.library;
}

/* Inline icon set */
const IC = {
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17L17 7M8 7h9v9"/>',
  'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  'check': '<path d="M4.5 12.5l5 5L20 6.5"/>',
  'close': '<path d="M6 6l12 12M18 6L6 18"/>',
  'menu': '<path d="M4 8h16M4 16h16"/>',
  'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M3 3l18 18M10.6 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.5 6.6A17 17 0 0 0 2 12s3.5 7 10 7c1.6 0 3.1-.4 4.5-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  'pin': '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  'calendar': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'play': '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
  'pause': '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
  'prev': '<path d="M19 6.5v11L10 12z" fill="currentColor" stroke="none"/><path d="M6 6v12"/>',
  'next': '<path d="M5 6.5v11L14 12z" fill="currentColor" stroke="none"/><path d="M18 6v12"/>',
  'volume': '<path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  'volume-x': '<path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4H4Z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  'upload': '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'copy': '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  'edit': '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/>',
  'external': '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  'sparkle': '<path d="M12 2.5l2.2 7.3 7.3 2.2-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z"/>',
  'image': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
  'palette': '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.3-.9 2.3-2 0-.8-.4-1.3-.4-2a2 2 0 0 1 2-2H18a3.5 3.5 0 0 0 3.5-3.5C21.5 6.8 17.2 3 12 3Z"/><circle cx="7.8" cy="10.2" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.2" r=".9" fill="currentColor" stroke="none"/>',
  'music': '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  'badge': '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 22l5-3 5 3-1.5-8.5"/>',
  'chart': '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'grid': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  'logout': '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
  'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  'link': '<path d="M10 14a4 4 0 0 0 5.66 0l3-3A4 4 0 0 0 13 5.34l-1.5 1.5"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3A4 4 0 0 0 11 18.66l1.5-1.5"/>',
  'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  'cursor': '<path d="M5 3l14 8-6.5 1.8L10 19z"/>',
  'dot': '<circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
  'ring': '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  'crosshair': '<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
};
function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[name] || ''}</svg>`;
}
const BADGE_SVG = {
  og: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.5l6.5 6.5-6.5 6.5L5.5 9z"/><path d="M7 18.5h10"/></svg>',
  early: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3L12 21.5 9.7 14.3 2.5 12l7.2-2.3z"/></svg>',
  active: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2.5-7 5 14 2.5-7H22"/></svg>',
  verified: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.7 2.7L16.5 9"/></svg>',
  premium: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 10H5L3 8Z"/></svg>',
  developer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/></svg>',
};
function badgeGlyph(id) {
  return `<span class="badge-glyph" aria-hidden="true">${BADGE_SVG[id] || BADGE_SVG.active}</span>`;
}
function logoMark() {
  return `<span class="logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="9.5" stroke="currentColor" stroke-width="1.5"/><path d="M16 1.5v7M16 23.5v7M1.5 16h7M23.5 16h7" stroke="currentColor" stroke-width="1.5"/><path d="M16 8.5l7.5 7.5-7.5 7.5L8.5 16z" fill="currentColor"/><circle cx="16" cy="16" r="2" fill="var(--logo-cut,#000)"/></svg></span>`;
}
function logoHTML() {
  return `<a class="logo" href="/" data-link aria-label="DEADLY home">${logoMark()}<span class="logo-word">DEADLY</span></a>`;
}
function iconMask(platform) {
  return `<span class="icon-mask" style="--icon:url('/assets/icons/${platform}.svg')" aria-hidden="true"></span>`;
}

/* ---------- 2. API layer ---------- */
class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}
async function api(path, options = {}) {
  const { method = 'GET', body, rawBody, headers = {}, signal } = options;
  const init = { method, credentials: 'same-origin', headers: { ...headers }, signal };
  if (rawBody !== undefined) {
    init.body = rawBody;
  } else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, init);
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Cannot reach the DEADLY server. Check that it is running, then try again.');
  }
  const text = await res.text();
  let data = null;
  if (text) { try { data = JSON.parse(text); } catch { data = null; } }
  if (!res.ok) throw new ApiError(res.status, (data && data.error) || `Request failed (${res.status}).`, data);
  return data;
}
async function uploadFile(file) {
  return api('/api/upload', {
    method: 'POST',
    rawBody: file,
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
  });
}

/* ---------- 3. Shared display helpers & landing page ---------- */
function shownBadges(data) {
  const earned = data.badges || [];
  const shown = data.profile?.displayedBadges || [];
  return shown.filter((id) => earned.includes(id)).map(badgeById).slice(0, MAX_DISPLAYED_BADGES);
}
function activeSocials(profile) {
  return PLATFORMS.filter((p) => Boolean(safeHref(profile?.socials?.[p])));
}
function badgeChip(id) {
  const badge = badgeById(id);
  return `<span class="p-badge" title="${esc(badge.description || badge.name)}">${badgeGlyph(id)}<span>${esc(badge.name)}</span></span>`;
}
function miniSocialsHTML(profile, limit = 4) {
  return activeSocials(profile).slice(0, limit).map((p) => `<span class="mini-social" title="${PLATFORM_META[p].label}">${iconMask(p)}</span>`).join('');
}

function siteHeaderHTML() {
  const actions = state.user
    ? `<a class="btn btn-light btn-sm header-cta" href="/dashboard/overview" data-link>Dashboard ${icon('arrow-up-right', 'ico-arrow')}</a>`
    : `<button class="nav-text header-login" type="button" data-auth="login">Log in</button><button class="btn btn-light btn-sm header-cta" type="button" data-auth="register">Create profile</button>`;
  return `<header class="site-header" id="site-header">
    <div class="header-inner">
      ${logoHTML()}
      <nav class="site-nav" aria-label="Primary">
        <a href="#features" data-scroll="features">Features</a>
        <a href="#sound" data-scroll="sound">Sound</a>
        <a href="#process" data-scroll="process">How it works</a>
      </nav>
      <div class="site-actions">${actions}<button class="menu-btn" type="button" data-action="open-menu" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">${icon('menu')}</button></div>
    </div>
  </header>`;
}

function mobileMenuHTML() {
  const authed = Boolean(state.user);
  const actions = authed
    ? `<a class="btn btn-light btn-block" href="/dashboard/overview" data-link>Open dashboard ${icon('arrow-right', 'ico-arrow ico-next')}</a><a class="btn btn-ghost btn-block" href="/${encodeURIComponent(state.user.username)}" data-link>View my profile</a>`
    : `<button class="btn btn-light btn-block" type="button" data-auth="register">Create profile ${icon('arrow-right', 'ico-arrow ico-next')}</button><button class="btn btn-ghost btn-block" type="button" data-auth="login">Log in</button>`;
  return `<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
    <div class="mobile-menu-head">${logoHTML()}<button class="icon-btn" type="button" data-action="close-menu" aria-label="Close menu">${icon('close')}</button></div>
    <nav class="mobile-menu-links" aria-label="Mobile">
      <a href="#features" data-scroll="features"><span>01</span>Features</a>
      <a href="#sound" data-scroll="sound"><span>02</span>Sound</a>
      <a href="#process" data-scroll="process"><span>03</span>How it works</a>
    </nav>
    <div class="mobile-menu-actions">${actions}</div>
    <div class="mobile-menu-foot">Your identity. Your space.</div>
  </div>`;
}

function bentoHTML() {
  const bars = [28, 42, 36, 54, 48, 66, 58, 78, 70, 88, 80, 96, 84, 92];
  return `<section class="section" id="features">
    <div class="container">
      <div class="section-head reveal">
        <div class="section-head-main"><span class="eyebrow"><b>01</b> / THE TOOLKIT</span><h2 class="section-title">Everything you are. <em>Nothing you aren't.</em></h2></div>
        <div class="section-head-side"><p class="section-desc">DEADLY is not a list of links. It is a living room for your online self, tuned down to the last pixel.</p></div>
      </div>
      <div class="bento">
        <article class="bento-card col-7 reveal" data-spotlight>
          <span class="eyebrow"><b>01</b> / ATMOSPHERE</span>
          <h3>A room with a <em>mood.</em></h3>
          <p>Set a background image or a silent looping video. Add blur, grain and a restrained glow. Your profile stops looking like a page and starts feeling like a place.</p>
          <div class="bento-visual">
            <div class="atmo-demo">
              <div class="atmo-bg"></div>
              <div class="atmo-panel"><span class="atmo-avatar atmo-avatar-mono" aria-hidden="true">D</span><div class="atmo-name">YOUR NAME</div><div class="atmo-status"><i></i> your status, your space</div></div>
              <div class="atmo-controls"><span class="chip"><span class="chip-dot"></span> Blur <b>10</b></span><span class="chip">Glow <b>36</b></span><span class="chip">Grain <b>On</b></span></div>
            </div>
          </div>
        </article>
        <article class="bento-card col-5 feature-anchor reveal" id="sound" data-spotlight>
          <span class="eyebrow"><b>02</b> / SOUNDTRACK</span>
          <h3>Enter with a <em>soundtrack.</em></h3>
          <p>A built-in player that matches the room. Your track, your artwork, your volume. It can try to play on arrival when the browser allows it.</p>
          <div class="bento-visual">
            <div class="sound-demo">
              <div class="sound-cover"><img src="/assets/images/cover-nocturne.svg" alt="Nocturne No. 9 cover" loading="lazy"></div>
              <div class="sound-info">
                <div class="sound-top"><div><strong>Nocturne No. 9</strong><span>VELVET STATIC</span></div><span class="eq" aria-hidden="true"><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i></span></div>
                <div class="sound-progress"><i></i></div>
                <div class="sound-foot"><span>0:12</span><span>0:40</span></div>
              </div>
              <div class="bento-chips"><span class="chip">Play / pause</span><span class="chip">Volume</span><span class="chip">Autoplay</span></div>
            </div>
          </div>
        </article>
        <article class="bento-card col-4 reveal" data-spotlight>
          <span class="eyebrow"><b>03</b> / ANALYTICS</span>
          <h3>Know who's <em>watching.</em></h3>
          <p>Profile views and link clicks, counted by the server. A private 14-day rhythm only you can see.</p>
          <div class="bento-visual">
            <div class="bar-chart" aria-hidden="true">${bars.map((h) => `<i style="--h:${h}%"></i>`).join('')}</div>
            <div class="chart-meta"><strong>14 days</strong><span>views · clicks · rhythm</span></div>
          </div>
        </article>
        <article class="bento-card col-4 reveal" data-spotlight>
          <span class="eyebrow"><b>04</b> / CONNECT</span>
          <h3>Every account. <em>One orbit.</em></h3>
          <p>Discord, YouTube, TikTok, Instagram, X, GitHub, Spotify and Twitch. Minimal icons, smooth lift on hover.</p>
          <div class="bento-visual"><div class="orbit-grid">${PLATFORMS.map((p) => `<span class="orbit-icon" title="${PLATFORM_META[p].label}">${iconMask(p)}</span>`).join('')}</div></div>
        </article>
        <article class="bento-card col-4 reveal" data-spotlight>
          <span class="eyebrow"><b>05</b> / PROVENANCE</span>
          <h3>Earned, <em>never bought.</em></h3>
          <p>Badges come from achievements and the DEADLY team. The server only displays what you actually earned.</p>
          <div class="bento-visual"><div class="bento-badges">
            <div class="bento-badge">${badgeGlyph('verified')}<span>Verified</span><small>Earned</small></div>
            <div class="bento-badge">${badgeGlyph('og')}<span>OG Member</span><small>Earned</small></div>
            <div class="bento-badge is-locked">${badgeGlyph('premium')}<span>Premium</span><small>Locked</small></div>
            <div class="bento-badge is-locked">${badgeGlyph('developer')}<span>Developer</span><small>Locked</small></div>
          </div></div>
        </article>
        <article class="bento-card mini col-12 reveal" data-spotlight>
          <div><span class="eyebrow"><b>06</b> / YOUR RULES</span><h3>Tune every last detail.</h3><p>Four layouts. Four fonts. Four entrance animations. Monochrome accents only — because restraint is the point.</p></div>
          <div class="bento-chips"><span class="chip">Layouts <b>04</b></span><span class="chip">Fonts <b>04</b></span><span class="chip">Cursors <b>04</b></span><span class="chip">Motion <b>04</b></span><span class="chip">Accents <b>Mono</b></span></div>
        </article>
      </div>
    </div>
  </section>`;
}

function footerHTML() {
  const authed = Boolean(state.user);
  const accountLinks = authed
    ? `<li><a href="/dashboard/overview" data-link>Dashboard</a></li><li><a href="/${encodeURIComponent(state.user.username)}" data-link>My profile</a></li><li><button type="button" data-action="logout">Log out</button></li>`
    : `<li><button type="button" data-auth="login">Log in</button></li><li><button type="button" data-auth="register">Create profile</button></li><li><a href="/dashboard" data-link>Dashboard</a></li>`;
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">${logoHTML()}<p>The monochrome identity layer. One page for everything you are, with nothing there that should not be.</p><span class="status-chip"><span class="live-dot"></span> All systems operational</span></div>
        <div class="footer-col"><h4>Platform</h4><ul><li><a href="#features" data-scroll="features">Features</a></li><li><a href="#sound" data-scroll="sound">Soundtrack</a></li><li><a href="#process" data-scroll="process">How it works</a></li></ul></div>
        <div class="footer-col"><h4>Account</h4><ul>${accountLinks}</ul></div>
        <div class="footer-col"><h4>Principles</h4><ul><li><span class="muted">Monochrome by design</span></li><li><span class="muted">Earned badges only</span></li><li><span class="muted">Your data, your space</span></li><li><span class="muted">No noise. All signal.</span></li></ul></div>
      </div>
      <div class="footer-bottom"><span>© ${new Date().getFullYear()} DEADLY — Your identity. Your space.</span><span>Designed for the night. Built with restraint.</span><button type="button" data-scroll="top">Back to top ${icon('arrow-up')}</button></div>
    </div>
  </footer>`;
}

function landingHTML() {
  const letters = ['D', 'E', 'A', 'D', 'L', 'Y'];
  const getStarted = state.user
    ? `<a class="btn btn-light btn-lg hero-primary" href="/dashboard/overview" data-link>Get Started ${icon('arrow-right', 'ico-arrow ico-next')}</a>`
    : `<button class="btn btn-light btn-lg hero-primary" type="button" data-auth="register">Get Started ${icon('arrow-right', 'ico-arrow ico-next')}</button>`;
  const marqueeItems = '<span>One link</span><span class="marquee-mark"></span><span>Every identity</span><span class="marquee-mark"></span><span>Zero noise</span><span class="marquee-mark"></span><span>Your space</span><span class="marquee-mark"></span>';
  return `<div class="landing">
    ${siteHeaderHTML()}
    ${mobileMenuHTML()}
    <main>
      <section class="hero" id="top">
        <canvas class="hero-canvas" id="hero-canvas" aria-hidden="true"></canvas>
        <div class="hero-grid" aria-hidden="true"></div>
        <div class="hero-noise" aria-hidden="true"></div>
        <div class="hero-rings" aria-hidden="true"><span class="ring ring-1"></span><span class="ring ring-2"></span><span class="ring ring-3"></span></div>
        <div class="hero-inner">
          <div class="hero-eyebrow reveal"><span class="live-dot"></span> The monochrome identity layer <span class="slash">/</span> Est. 2026</div>
          <h1 class="hero-title" aria-label="DEADLY"><span class="title-row" aria-hidden="true">${letters.map((ch, i) => `<span class="title-letter${i === 1 ? ' light' : ''}" style="--li:${i}">${ch}</span>`).join('')}</span><span class="hero-reg" aria-hidden="true">®</span></h1>
          <p class="hero-subtitle reveal" style="--i:1"><em>Your identity.</em> Your space.</p>
          <p class="hero-desc reveal" style="--i:2">DEADLY turns your entire online presence into one uncompromising page. One link, every account, a soundtrack, and an atmosphere that is unmistakably yours.</p>
          <div class="hero-actions reveal" style="--i:3">${getStarted}<a class="btn btn-ghost btn-lg" href="#features" data-scroll="features">Explore the toolkit ${icon('arrow-down', 'ico-arrow')}</a></div>
          <div class="hero-trust reveal" style="--i:4">
            <span><strong>4</strong> profile layouts</span><span class="trust-dot"></span><span><strong>8</strong> social platforms</span><span class="trust-dot"></span><span><strong>6</strong> badges to earn</span>
          </div>
        </div>
      </section>

      <div class="marquee-band" aria-hidden="true"><div class="marquee-track"><div class="marquee-group">${marqueeItems}${marqueeItems}</div><div class="marquee-group">${marqueeItems}${marqueeItems}</div></div></div>

      ${bentoHTML()}

      <section class="section process-section" id="process">
        <div class="container">
          <div class="process-grid">
            <div class="process-intro reveal"><span class="eyebrow"><b>02</b> / THE RITUAL</span><h2 class="section-title">Claim it. Compose it. <em>Own it.</em></h2><p class="section-desc">No templates that look like everyone else. No clutter. Just a handle, a few deliberate choices and a space that feels like you.</p><a class="btn btn-light" href="/register" data-auth="register">Claim your handle ${icon('arrow-right', 'ico-arrow ico-next')}</a></div>
            <ol class="process-steps">
              <li class="process-step reveal"><span class="step-num">01</span><div><h3>Claim your handle</h3><p>Choose a name. Your profile lives at deadly.com/yourname, with real accounts, hashed passwords and secure server sessions behind it.</p></div></li>
              <li class="process-step reveal" style="--i:1"><span class="step-num">02</span><div><h3>Compose your space</h3><p>Add a picture, a banner, a bio and your links. Choose a background, a font, a layout, a cursor and a soundtrack. Watch the live preview react as you go.</p></div></li>
              <li class="process-step reveal" style="--i:2"><span class="step-num">03</span><div><h3>Publish and share</h3><p>Publish once. Share a single link. Your views and link clicks appear in a private analytics room built only for you.</p></div></li>
            </ol>
          </div>
        </div>
      </section>

      <section class="section cta-section">
        <div class="container">
          <div class="cta-panel reveal">
            <div class="cta-watermark" aria-hidden="true">DEADLY</div>
            <div class="cta-rings" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="cta-content"><span class="eyebrow"><span class="live-dot"></span> Spaces are open</span><h2 class="cta-title">Your corner of the internet is <em>waiting.</em></h2><p class="cta-desc">One handle. One page. Zero noise. Claim your space in under a minute and make it unmistakably yours.</p><div class="cta-actions">${state.user ? `<a class="btn btn-light btn-lg" href="/dashboard/overview" data-link>Open your dashboard ${icon('arrow-right', 'ico-arrow ico-next')}</a>` : `<button class="btn btn-light btn-lg" type="button" data-auth="register">Get Started ${icon('arrow-right', 'ico-arrow ico-next')}</button><button class="btn btn-ghost btn-lg" type="button" data-auth="login">I already have a space</button>`}</div><div class="cta-note">Free to claim · Monochrome forever</div></div>
          </div>
        </div>
      </section>
    </main>
    ${footerHTML()}
  </div>`;
}

function notFoundHTML({ type = 'generic', username = '' } = {}) {
  const isProfile = type === 'profile' && username;
  const code = isProfile ? 'ERROR 404 / UNCLAIMED IDENTITY' : 'ERROR 404 / LOST IN THE DARK';
  const title = isProfile ? `<span class="inline-link" style="border:0">@${esc(username)}</span> is still <em>unclaimed.</em>` : `Nothing here. Only <em>noise.</em>`;
  const desc = isProfile ? 'This identity does not exist yet. Take the name before someone else does, or step back into the dark.' : 'The page you were looking for slipped into the void. Check the address, or start again from the beginning.';
  const actions = isProfile
    ? `<button class="btn btn-light btn-lg" type="button" data-auth="register" data-prefill-username="${esc(username)}">Claim @${esc(username)} ${icon('arrow-right', 'ico-arrow ico-next')}</button><a class="btn btn-ghost btn-lg" href="/" data-link>Back to DEADLY</a>`
    : `<a class="btn btn-light btn-lg" href="/" data-link>Back to DEADLY ${icon('arrow-right', 'ico-arrow ico-next')}</a>`;
  return `<div class="notfound">
    <header class="notfound-top">${logoHTML()}<a class="btn btn-ghost btn-sm" href="/" data-link>Home</a></header>
    <main class="notfound-main">
      <div class="nf-watermark" aria-hidden="true">${isProfile ? '404' : 'DEADLY'}</div>
      <div class="nf-inner"><span class="nf-code">${code}</span><h1 class="nf-title">${title}</h1><p class="nf-desc">${desc}</p><div class="nf-actions">${actions}</div></div>
    </main>
  </div>`;
}

function serverErrorHTML(error) {
  const message = esc(error?.message || 'The server did not answer. Try again in a moment.');
  return `<div class="notfound">
    <header class="notfound-top">${logoHTML()}</header>
    <main class="notfound-main">
      <div class="nf-watermark" aria-hidden="true">DEADLY</div>
      <div class="nf-inner"><span class="nf-code">CONNECTION LOST</span><h1 class="nf-title">The signal <em>dropped.</em></h1><p class="nf-desc">${message}</p><div class="nf-actions"><button class="btn btn-light btn-lg" type="button" data-action="retry-boot">Try again ${icon('arrow-right', 'ico-arrow ico-next')}</button></div></div>
    </main>
  </div>`;
}

function loaderHTML(text = 'Opening identity') {
  return `<div class="page-loader">${logoMark()}<p>${esc(text)}</p></div>`;
}

/* Landing page behaviour */
function initReveals(root) {
  const els = $$('.reveal', root);
  if (!els.length) return () => {};
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

function initHeroCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let width = 0, height = 0, raf = 0, running = true;
  let particles = [];
  const pointer = { x: -9999, y: -9999, active: false };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clampNum((width * Math.min(height, 1100)) / 30000, 22, 72, 40));
    const old = particles;
    particles = Array.from({ length: count }, (_, i) => old[i] || {
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      r: 0.7 + Math.random() * 1.3, a: 0.18 + Math.random() * 0.4,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = Math.min(150, Math.max(90, width * 0.1));
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reducedMotion()) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = width + 10; if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10; if (p.y > height + 10) p.y = -10;
      }
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 170 && d > 0.1) {
          const push = (1 - d / 170) * 0.55;
          p.x += (dx / d) * push; p.y += (dy / d) * push;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(255,255,255,${0.13 * (1 - d / 170)})`; ctx.lineWidth = 0.7; ctx.stroke();
        }
      }
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < maxDist) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(255,255,255,${0.085 * (1 - d / maxDist)})`; ctx.lineWidth = 0.7; ctx.stroke();
        }
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.fill();
    }
    if (running && !reducedMotion()) raf = requestAnimationFrame(draw);
  }

  function onMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top; pointer.active = true;
  }
  function onLeave() { pointer.active = false; }
  function onVisibility() {
    if (reducedMotion()) return;
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; raf = requestAnimationFrame(draw); }
  }
  let resizeTimer = 0;
  function onResize() { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { resize(); if (reducedMotion()) draw(); }, 120); }

  resize(); draw();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    running = false; cancelAnimationFrame(raf); clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

function initLanding() {
  const root = app();
  const header = $('#site-header', root);
  const onScroll = () => { if (header) header.classList.toggle('is-scrolled', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  addCleanup(() => window.removeEventListener('scroll', onScroll));
  addCleanup(initReveals(root));
  addCleanup(initHeroCanvas($('#hero-canvas', root)));

  const hero = $('.hero', root);
  const rings = $('.hero-rings', root);
  let heroRaf = 0;
  const onHeroMove = (e) => {
    if (!hero || !rings || reducedMotion()) return;
    const rect = hero.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width - 0.5) * -26;
    const py = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
    cancelAnimationFrame(heroRaf);
    heroRaf = requestAnimationFrame(() => { rings.style.setProperty('--px', px.toFixed(1)); rings.style.setProperty('--py', py.toFixed(1)); });
  };
  if (hero) hero.addEventListener('pointermove', onHeroMove, { passive: true });
  addCleanup(() => { cancelAnimationFrame(heroRaf); if (hero) hero.removeEventListener('pointermove', onHeroMove); });

  if (state.pendingScroll) {
    const target = state.pendingScroll;
    state.pendingScroll = null;
    requestAnimationFrame(() => scrollToSection(target, false));
  }
}

function scrollToSection(id, smooth = true) {
  if (id === 'top') { window.scrollTo({ top: 0, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' }); return true; }
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'auto', block: 'start' });
  return true;
}

/* ---------- 4. Profile rendering ---------- */
function avatarBlock(profile, username, cls) {
  const src = safeHref(profile.avatar);
  const name = profile.displayName || username;
  if (src) return `<img class="${cls}" src="${esc(src)}" alt="${esc(name)} profile picture" data-avatar-img><span class="sr-only">${esc(initials(name))}</span>`;
  return `<span class="${cls} p-avatar-fallback" aria-label="${esc(name)}">${esc(initials(name))}</span>`;
}
function bannerBlock(profile, username) {
  const src = safeHref(profile.banner);
  if (src) return `<div class="p-banner"><img src="${esc(src)}" alt="" data-banner-img></div>`;
  return `<div class="p-banner p-banner-default"><span class="p-banner-mono" aria-hidden="true">${esc(initials(profile.displayName || username).slice(0, 1))}</span></div>`;
}
function bgMediaHTML(appearance) {
  const a = normalizeAppearance(appearance);
  if (a.backgroundType === 'none') return '';
  const url = safeHref(a.backgroundUrl);
  if (!url) return '';
  if (a.backgroundType === 'video') {
    return `<video class="p-bg-media p-bg-video" src="${esc(url)}" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  }
  return `<img class="p-bg-media" src="${esc(url)}" alt="" aria-hidden="true" decoding="async">`;
}
function statusHTML(status) {
  const text = String(status || '').trim();
  if (!text) return '';
  return `<span class="p-status"><span class="p-status-dot"></span>${esc(text)}</span>`;
}
function metaHTML(profile, createdAt, { joined = true } = {}) {
  const items = [];
  if (profile.location) items.push(`<span class="p-meta-item">${icon('pin')}${esc(profile.location)}</span>`);
  if (profile.discord) items.push(`<span class="p-meta-item">${iconMask('discord')}${esc(profile.discord)}</span>`);
  if (joined && createdAt) items.push(`<span class="p-meta-item">${icon('calendar')}Joined ${esc(formatMonthYear(createdAt))}</span>`);
  return items.join('');
}
function socialsHTML(profile, preview = false) {
  const platforms = activeSocials(profile);
  if (!platforms.length) return '';
  return `<div class="p-socials">${platforms.map((p) => {
    const url = safeHref(profile.socials[p]);
    const label = PLATFORM_META[p].label;
    if (preview) return `<span class="p-social p-social-static" title="${label}">${iconMask(p)}</span>`;
    return `<a class="p-social" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" data-social-click="${p}">${iconMask(p)}</a>`;
  }).join('')}</div>`;
}
function displayedBadgesHTML(data, center = false) {
  const badges = shownBadges(data);
  if (!badges.length) return '';
  return `<div class="p-badges${center ? ' p-badges-center' : ''}">${badges.map((b) => badgeChip(b.id)).join('')}</div>`;
}

function pTopbarHTML(data, { preview = false, isOwner = false } = {}) {
  const views = data.stats?.views || 0;
  const brand = preview
    ? `<span class="p-brand">${logoMark()}DEADLY</span>`
    : `<a class="p-brand" href="/" data-link aria-label="DEADLY home">${logoMark()}DEADLY</a>`;
  let actions = `<span class="p-pill p-views" title="${formatNum(views)} profile views">${icon('eye')} ${formatCompact(views)}</span>`;
  if (preview) {
    actions += `<span class="p-pill">Preview</span>`;
  } else if (isOwner) {
    actions += `<a class="p-pill p-edit" href="/dashboard/profile" data-link>${icon('edit')}<span><span class="claim-long">Edit profile</span><span class="claim-short">Edit</span></span></a>`;
  } else {
    actions += `<button class="p-pill p-claim" type="button" data-auth="register">${icon('sparkle')}<span><span class="claim-long">Claim yours</span><span class="claim-short">Claim</span></span></button>`;
  }
  return `<header class="p-topbar">${brand}<div class="p-top-actions">${actions}</div></header>`;
}

function profileBodySpotlight(data, p, ctx) {
  const badges = displayedBadgesHTML(data, true);
  const socials = socialsHTML(p, ctx.preview);
  const meta = metaHTML(p, data.createdAt, { joined: false });
  const bio = p.bio ? `<p class="p-bio">${esc(p.bio)}</p>` : '';
  const player = ctx.player;
  return `<main class="p-main">
    <article class="p-card p-glass p-enter">
      <div class="p-banner-wrap">${bannerBlock(p, data.username)}</div>
      <div class="p-card-body">
        <div class="p-avatar-wrap">${avatarBlock(p, data.username, 'p-avatar')}</div>
        ${badges}
        <h1 class="p-name">${esc(p.displayName || data.username)}</h1>
        <div class="p-handle-row"><span class="p-handle">@${esc(data.username)}</span>${statusHTML(p.status)}</div>
        ${bio}
        ${meta ? `<div class="p-meta">${meta}</div>` : ''}
        ${socials}
      </div>
      ${player ? `<div class="p-card-music">${player}</div>` : ''}
    </article>
    <div class="p-footline"><span>${icon('eye')} ${formatNum(data.stats?.views || 0)} views</span><span>DEADLY / Monochrome identity</span><span>Joined ${esc(formatMonthYear(data.createdAt))}</span></div>
  </main>`;
}

function profileBodyEditorial(data, p, ctx) {
  const badges = displayedBadgesHTML(data, false);
  const socials = socialsHTML(p, ctx.preview);
  const meta = metaHTML(p, data.createdAt, { joined: true });
  const sideBits = `${badges ? `<span class="p-kicker">Marks</span>${badges}` : ''}${socials}`;
  return `<main class="p-main">
    <section class="ed-hero p-enter">
      <div class="ed-banner">${bannerBlock(p, data.username)}</div>
      <div class="ed-hero-content">
        <div class="ed-kicker">Identity / @${esc(data.username)}</div>
        <h1 class="p-name">${esc(p.displayName || data.username)}</h1>
        <div class="ed-sub">${avatarBlock(p, data.username, 'ed-avatar p-avatar')}<span class="p-handle">@${esc(data.username)}</span>${statusHTML(p.status)}</div>
      </div>
    </section>
    <div class="ed-grid">
      <section class="ed-about p-glass p-enter p-d1">
        <span class="p-kicker">About</span>
        <p class="p-bio">${p.bio ? esc(p.bio) : 'No bio yet.'}</p>
        ${meta ? `<div class="p-meta">${meta}</div>` : ''}
      </section>
      <aside class="ed-side">
        ${sideBits ? `<div class="ed-side-card p-glass p-enter p-d2">${sideBits}</div>` : ''}
        ${ctx.player ? `<div class="ed-side-player p-glass p-enter p-d3"><span class="p-kicker">Now playing</span>${ctx.player}</div>` : ''}
      </aside>
    </div>
  </main>`;
}

function profileBodySplit(data, p, ctx) {
  const badges = displayedBadgesHTML(data, false);
  const socials = socialsHTML(p, ctx.preview);
  const meta = metaHTML(p, data.createdAt, { joined: true });
  return `<main class="p-main">
    <div class="split-grid">
      <aside class="split-id p-glass p-enter">
        <div class="split-avatar">${avatarBlock(p, data.username, 'p-avatar')}</div>
        <h1 class="p-name">${esc(p.displayName || data.username)}</h1>
        <div class="p-handle-row"><span class="p-handle">@${esc(data.username)}</span>${statusHTML(p.status)}</div>
        <div class="split-divider"></div>
        <div class="p-meta p-meta-col">${meta}</div>
        ${socials}
        <div class="split-signal"><span>${icon('eye')} ${formatNum(data.stats?.views || 0)} views</span><span>DEADLY / ID</span></div>
      </aside>
      <div class="split-side">
        <div class="split-banner p-enter p-d1">${bannerBlock(p, data.username)}</div>
        <section class="split-about p-glass p-enter p-d2"><span class="p-kicker">About</span><p class="p-bio">${p.bio ? esc(p.bio) : 'No bio yet.'}</p></section>
        ${badges ? `<div class="split-badges-card p-glass p-enter p-d3"><span class="p-kicker">Marks</span>${badges}</div>` : ''}
        ${ctx.player ? `<div class="split-player p-glass p-enter p-d4"><span class="p-kicker">Soundtrack</span>${ctx.player}</div>` : ''}
      </div>
    </div>
  </main>`;
}

function profileBodyMinimal(data, p, ctx) {
  const badges = displayedBadgesHTML(data, false);
  const meta = metaHTML(p, data.createdAt, { joined: true });
  const platforms = activeSocials(p);
  const socials = platforms.length ? `<div class="min-section"><span class="p-kicker">Connect</span><div class="min-socials">${platforms.map((platform) => {
    const inner = `${iconMask(platform)}<span>${PLATFORM_META[platform].label}</span>${icon('arrow-up-right', 'ms-arrow')}`;
    if (ctx.preview) return `<span class="min-social">${inner}</span>`;
    return `<a class="min-social" href="${esc(safeHref(p.socials[platform]))}" target="_blank" rel="noopener noreferrer" data-social-click="${platform}">${inner}</a>`;
  }).join('')}</div></div>` : '';
  return `<main class="p-main">
    <div class="min-wrap p-enter">
      <div class="min-head">${avatarBlock(p, data.username, 'min-avatar p-avatar')}<div class="min-head-main"><h1 class="p-name">${esc(p.displayName || data.username)}</h1><div class="p-handle-row"><span class="p-handle">@${esc(data.username)}</span>${statusHTML(p.status)}</div></div></div>
      ${p.bio ? `<p class="p-bio min-bio">${esc(p.bio)}</p>` : ''}
      ${meta ? `<div class="p-meta min-meta">${meta}</div>` : ''}
      ${socials}
      ${badges ? `<div class="min-badges">${badges}</div>` : ''}
      ${ctx.player ? `<div class="min-music">${ctx.player}</div>` : ''}
      <div class="min-footline"><span>${icon('eye')} ${formatNum(data.stats?.views || 0)} views</span><span>Joined ${esc(formatMonthYear(data.createdAt))}</span></div>
    </div>
  </main>`;
}

function profileMarkup(data, { preview = false, isOwner = false } = {}) {
  const p = data.profile || {};
  const a = normalizeAppearance(p.appearance);
  const hasBg = a.backgroundType !== 'none' && Boolean(safeHref(a.backgroundUrl));
  const classes = ['profile-world', `pf-${a.font}`, `pl-${a.layout}`, `pa-${a.animation}`, hasBg ? 'has-custom-bg' : '', a.grain ? '' : 'no-grain', `cursor-${a.cursor}`, preview ? 'is-preview' : ''].filter(Boolean).join(' ');
  const tracks = Array.isArray(p.music?.tracks) ? p.music.tracks : [];
  const ctx = { preview, player: tracks.length ? musicPlayerHTML(p.music) : '' };
  const bodies = { spotlight: profileBodySpotlight, editorial: profileBodyEditorial, split: profileBodySplit, minimal: profileBodyMinimal };
  const body = (bodies[a.layout] || profileBodySpotlight)(data, p, ctx);
  return `<div class="${classes}" style="${profileVars(a)}" data-profile-root="${esc(data.username)}" data-preview="${preview ? '1' : '0'}" data-cursor-type="${a.cursor}">
    <div class="p-bg" aria-hidden="true">${bgMediaHTML(a)}<div class="p-bg-art"></div><div class="p-bg-overlay"></div></div>
    <div class="p-grain" aria-hidden="true"></div>
    ${pTopbarHTML(data, { preview, isOwner })}
    ${body}
    <footer class="p-footer"><span>DEADLY / Identity</span><span>@${esc(data.username)} · Member since ${esc(formatMonthYear(data.createdAt))}</span><span>${icon('eye')} ${formatNum(data.stats?.views || 0)} views</span></footer>
  </div>`;
}

/* Music player markup + behaviour */
function musicPlayerHTML(music) {
  const list = Array.isArray(music?.tracks) ? music.tracks : [];
  const tracks = list.map((t) => ({
    title: String(t.title || 'Untitled').slice(0, 60), artist: String(t.artist || 'Unknown artist').slice(0, 60),
    url: safeHref(t.url), artwork: safeHref(t.artwork) || FALLBACK_ART,
  })).filter((t) => t.url).slice(0, MAX_TRACKS);
  if (!tracks.length) return '';
  const volume = Math.round(clampNum(music.volume, 0, 100, 65));
  const cfg = { tracks, volume, autoplay: music.autoplay === true, loop: music.loop !== false };
  const first = tracks[0];
  return `<div class="mp${tracks.length === 1 ? ' is-single' : ''}" data-player style="--p-accent:inherit">
    <div class="mp-art"><img src="${esc(first.artwork)}" alt="" data-mp-art data-fallback="${FALLBACK_ART}"></div>
    <div class="mp-main">
      <div class="mp-head">
        <div class="mp-meta"><span class="mp-title" data-mp-title>${esc(first.title)}</span><span class="mp-artist" data-mp-artist>${esc(first.artist)}</span></div>
        <div class="mp-buttons">
          <button type="button" class="mp-skip" data-mp-prev aria-label="Previous track">${icon('prev')}</button>
          <button type="button" class="mp-play" data-mp-play aria-label="Play">${icon('play')}<span class="mp-loading"></span></button>
          <button type="button" class="mp-skip" data-mp-next aria-label="Next track">${icon('next')}</button>
        </div>
      </div>
      <div class="mp-bar-row">
        <span class="mp-time" data-mp-current>0:00</span>
        <div class="mp-progress" data-mp-progress role="slider" tabindex="0" aria-label="Track progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="mp-progress-fill" data-mp-fill></div><div class="mp-progress-thumb" data-mp-thumb></div></div>
        <span class="mp-time" data-mp-duration>0:00</span>
      </div>
      <div class="mp-foot">
        <span class="mp-count" data-mp-count>01 / ${String(tracks.length).padStart(2, '0')}</span>
        <div class="mp-volume-wrap">${icon('volume')}<input type="range" class="mp-volume" data-mp-volume min="0" max="100" step="1" value="${volume}" aria-label="Volume" style="--fill:${volume}%"><button type="button" class="mp-mute" data-mp-mute aria-label="Mute">${icon(volume === 0 ? 'volume-x' : 'volume')}</button></div>
      </div>
    </div>
    <script type="application/json" class="mp-data">${safeJson(cfg)}</script>
  </div>`;
}

const playerCleanups = new WeakMap();
function destroyMusicPlayers(scope = document) {
  if (!scope) return;
  $$('[data-player]', scope).forEach((root) => {
    const cleanup = playerCleanups.get(root);
    if (cleanup) { cleanup(); playerCleanups.delete(root); }
  });
}

function initMusicPlayers(scope, { allowAutoplay = true } = {}) {
  if (!scope) return;
  $$('[data-player]', scope).forEach((root) => {
    const old = playerCleanups.get(root);
    if (old) { old(); playerCleanups.delete(root); }
    let cfg;
    try { cfg = JSON.parse(root.querySelector('.mp-data')?.textContent || '{}'); } catch { return; }
    const tracks = (cfg.tracks || []).map((t) => ({ ...t, url: safeHref(t.url) })).filter((t) => t.url);
    if (!tracks.length) return;

    const audio = new Audio();
    audio.preload = 'metadata';
    let index = 0;
    let destroyed = false;
    let dragging = false;
    let loadingTimer = 0;
    let lastErrorTrack = -1;
    const playEl = root.querySelector('[data-mp-play]');
    const prevEl = root.querySelector('[data-mp-prev]');
    const nextEl = root.querySelector('[data-mp-next]');
    const artEl = root.querySelector('[data-mp-art]');
    const titleEl = root.querySelector('[data-mp-title]');
    const artistEl = root.querySelector('[data-mp-artist]');
    const countEl = root.querySelector('[data-mp-count]');
    const currentEl = root.querySelector('[data-mp-current]');
    const durationEl = root.querySelector('[data-mp-duration]');
    const progressEl = root.querySelector('[data-mp-progress]');
    const fillEl = root.querySelector('[data-mp-fill]');
    const thumbEl = root.querySelector('[data-mp-thumb]');
    const volumeEl = root.querySelector('[data-mp-volume]');
    const muteEl = root.querySelector('[data-mp-mute]');

    const pad = (n) => String(n).padStart(2, '0');
    const setPlayingUI = (playing) => {
      if (destroyed) return;
      root.classList.toggle('is-playing', playing);
      if (playEl) {
        playEl.innerHTML = `${icon(playing ? 'pause' : 'play')}<span class="mp-loading"></span>`;
        playEl.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      }
    };
    const updateProgressUI = (ratio, duration) => {
      const pct = clampNum(ratio * 100, 0, 100, 0);
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (thumbEl) thumbEl.style.left = `${pct}%`;
      if (progressEl) progressEl.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (currentEl && !dragging) currentEl.textContent = formatTime(ratio * (Number.isFinite(duration) ? duration : 0));
    };
    const updateVolumeUI = () => {
      const shown = audio.muted ? 0 : Math.round(audio.volume * 100);
      if (volumeEl) { volumeEl.value = String(shown); volumeEl.style.setProperty('--fill', `${shown}%`); }
      if (muteEl) {
        const silent = audio.muted || audio.volume === 0;
        muteEl.innerHTML = icon(silent ? 'volume-x' : 'volume');
        muteEl.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
      }
    };
    const showLoading = () => {
      root.classList.add('is-loading');
      clearTimeout(loadingTimer);
      loadingTimer = setTimeout(() => root.classList.remove('is-loading'), 5000);
    };
    const hideLoading = () => { clearTimeout(loadingTimer); root.classList.remove('is-loading'); };

    const startPlayback = (silent = false) => {
      if (destroyed) return;
      const attempt = audio.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.catch((err) => {
          if (destroyed) return;
          hideLoading();
          setPlayingUI(false);
          if (!silent && err && err.name !== 'AbortError') {
            toast('This track could not start. Tap play once more or check the audio source.', 'error');
          }
        });
      }
    };

    const loadTrack = (nextIndex, autoplay) => {
      if (destroyed) return;
      index = ((nextIndex % tracks.length) + tracks.length) % tracks.length;
      const track = tracks[index];
      if (titleEl) titleEl.textContent = track.title;
      if (artistEl) artistEl.textContent = track.artist;
      if (countEl) countEl.textContent = `${pad(index + 1)} / ${pad(tracks.length)}`;
      if (artEl) {
        artEl.dataset.fallbackApplied = '0';
        artEl.src = track.artwork || FALLBACK_ART;
      }
      root.classList.toggle('is-single', tracks.length <= 1);
      audio.src = track.url;
      updateProgressUI(0, 0);
      if (durationEl) durationEl.textContent = '0:00';
      setPlayingUI(false);
      if (autoplay) { showLoading(); startPlayback(); }
    };

    const onPlay = () => { hideLoading(); setPlayingUI(true); };
    const onPause = () => { if (!destroyed) { hideLoading(); setPlayingUI(false); } };
    const onTime = () => { if (!dragging && Number.isFinite(audio.duration) && audio.duration > 0) updateProgressUI(audio.currentTime / audio.duration, audio.duration); };
    const onDuration = () => { if (durationEl && Number.isFinite(audio.duration)) durationEl.textContent = formatTime(audio.duration); };
    const onWaiting = () => { if (!audio.paused) showLoading(); };
    const onCanPlay = () => hideLoading();
    const onEnded = () => {
      if (cfg.loop === false && index >= tracks.length - 1) { setPlayingUI(false); updateProgressUI(0, audio.duration); return; }
      loadTrack(index + 1, true);
    };
    const onError = () => {
      if (destroyed) return;
      hideLoading(); setPlayingUI(false);
      if (lastErrorTrack !== index) { lastErrorTrack = index; toast(`Could not play "${tracks[index].title}". Check the audio link.`, 'error'); }
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onCanPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onDuration);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    playEl?.addEventListener('click', () => {
      if (audio.paused) { showLoading(); startPlayback(); } else audio.pause();
    });
    prevEl?.addEventListener('click', () => loadTrack(index - 1, !audio.paused));
    nextEl?.addEventListener('click', () => loadTrack(index + 1, !audio.paused));

    const ratioFromEvent = (e) => {
      const rect = progressEl.getBoundingClientRect();
      return clampNum((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1, 0);
    };
    const seekToRatio = (ratio) => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = ratio * audio.duration;
      updateProgressUI(ratio, audio.duration);
    };
    progressEl?.addEventListener('pointerdown', (e) => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      dragging = true;
      progressEl.classList.add('is-dragging');
      try { progressEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      updateProgressUI(ratioFromEvent(e), audio.duration);
    });
    progressEl?.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateProgressUI(ratioFromEvent(e), audio.duration);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      progressEl.classList.remove('is-dragging');
      seekToRatio(e && typeof e.clientX === 'number' ? ratioFromEvent(e) : (Number.parseFloat(fillEl?.style.width || '0') / 100));
    };
    progressEl?.addEventListener('pointerup', endDrag);
    progressEl?.addEventListener('pointercancel', endDrag);
    progressEl?.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const step = Math.min(5, Math.max(1, audio.duration * 0.05));
      audio.currentTime = clampNum(audio.currentTime + (e.key === 'ArrowRight' ? step : -step), 0, audio.duration, 0);
    });

    volumeEl?.addEventListener('input', () => {
      const v = clampNum(volumeEl.value, 0, 100, 65) / 100;
      audio.volume = v;
      if (v > 0) audio.muted = false;
      updateVolumeUI();
    });
    muteEl?.addEventListener('click', () => { audio.muted = !audio.muted; updateVolumeUI(); });

    const initialVolume = clampNum(cfg.volume, 0, 100, 65) / 100;
    audio.volume = initialVolume;
    updateVolumeUI();
    loadTrack(0, false);
    if (cfg.autoplay === true && allowAutoplay) {
      showLoading();
      startPlayback(true);
    }

    const cleanup = () => {
      if (destroyed) return;
      destroyed = true;
      clearTimeout(loadingTimer);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onCanPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onDuration);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch { /* ignore */ }
    };
    playerCleanups.set(root, cleanup);
  });
}

/* Custom cursor (public profile + full preview only) */
function setupProfileCursor(root, type = 'default') {
  if (!root || !['dot', 'ring', 'crosshair'].includes(type)) return () => {};
  if (!window.matchMedia('(pointer:fine)').matches) return () => {};
  root.classList.add('has-custom-cursor');
  const cursor = document.createElement('div');
  cursor.className = `p-cursor pc-${type}`;
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="pc-shape"></span>';
  root.appendChild(cursor);
  const smooth = type === 'ring';
  const interactiveSel = 'a,button,input,[role="slider"],.mp-progress,.mp-play,.mp-skip,.mp-mute,label';
  let visible = false, destroyed = false, raf = 0;
  let tx = -100, ty = -100, cx = -100, cy = -100;
  const setPos = (x, y) => { cursor.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const loop = () => {
    if (destroyed) return;
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    setPos(cx, cy);
    if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(loop);
    else raf = 0;
  };
  const onMove = (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!visible) {
      visible = true; cx = tx; cy = ty;
      if (!smooth) setPos(tx, ty);
      cursor.classList.add('is-visible');
    }
    if (smooth) { if (!raf) raf = requestAnimationFrame(loop); } else setPos(tx, ty);
  };
  const onOver = (e) => { cursor.classList.toggle('is-hover', Boolean(e.target && e.target.closest && e.target.closest(interactiveSel))); };
  const onLeave = () => { visible = false; cursor.classList.remove('is-visible'); };
  const onDown = () => cursor.classList.add('is-down');
  const onUp = () => cursor.classList.remove('is-down');
  root.addEventListener('pointermove', onMove, { passive: true });
  root.addEventListener('pointerover', onOver, { passive: true });
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('pointercancel', onLeave);
  root.addEventListener('pointerdown', onDown, { passive: true });
  root.addEventListener('pointerup', onUp, { passive: true });
  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerover', onOver);
    root.removeEventListener('pointerleave', onLeave);
    root.removeEventListener('pointercancel', onLeave);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointerup', onUp);
    cursor.remove();
    root.classList.remove('has-custom-cursor');
  };
}

function wireProfileMedia(root) {
  if (!root) return;
  $$('.p-bg-media', root).forEach((el) => {
    if (el.dataset.wired === '1') return;
    el.dataset.wired = '1';
    el.addEventListener('error', () => { const world = el.closest('.profile-world'); if (world) world.classList.add('bg-failed'); });
    if (el.tagName === 'VIDEO') { const attempt = el.play?.(); if (attempt && attempt.catch) attempt.catch(() => {}); }
  });
}

function initProfilePage(root, data) {
  const world = root.querySelector('.profile-world');
  if (!world) return;
  wireProfileMedia(world);
  initMusicPlayers(world, { allowAutoplay: true });
  addCleanup(() => destroyMusicPlayers(world));
  addCleanup(setupProfileCursor(world, data.profile?.appearance?.cursor || 'default'));
}

/* ---------- 5. Dashboard: preview, shell and overview ---------- */
function previewData() {
  const u = state.user;
  const draft = state.draft || u.profile;
  const socials = {};
  for (const platform of PLATFORMS) socials[platform] = normalizeUserUrl(draft.socials?.[platform]) || '';
  return {
    username: u.username, createdAt: u.createdAt, badges: u.badges || [],
    profile: { ...draft, socials },
    stats: { views: state.analytics?.totalViews ?? 0 },
  };
}
function last14Days() {
  const now = new Date();
  const out = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    out.push({ date: d.toISOString().slice(0, 10), views: 0 });
  }
  return out;
}
function profileBreakdown(profile) {
  const p = profile || {};
  const a = normalizeAppearance(p.appearance);
  return [
    { key: 'displayName', label: 'Display name', section: 'profile', points: 5, done: Boolean((p.displayName || '').trim()) },
    { key: 'bio', label: 'Bio with 20+ characters', section: 'profile', points: 15, done: (p.bio || '').trim().length >= 20 },
    { key: 'status', label: 'Custom status', section: 'profile', points: 5, done: Boolean((p.status || '').trim()) },
    { key: 'avatar', label: 'Profile picture', section: 'profile', points: 15, done: Boolean(safeHref(p.avatar)) },
    { key: 'banner', label: 'Profile banner', section: 'profile', points: 10, done: Boolean(safeHref(p.banner)) },
    { key: 'background', label: 'Image or video background', section: 'appearance', points: 15, done: a.backgroundType !== 'none' && Boolean(safeHref(a.backgroundUrl)) },
    { key: 'socials', label: 'Three or more social links', section: 'socials', points: 15, done: activeSocials(p).length >= 3 },
    { key: 'music', label: 'Soundtrack track', section: 'music', points: 10, done: (p.music?.tracks?.length || 0) >= 1 },
    { key: 'location', label: 'Location', section: 'profile', points: 5, done: Boolean((p.location || '').trim()) },
    { key: 'badges', label: 'A badge on display', section: 'badges', points: 5, done: (p.displayedBadges || []).length >= 1 },
  ];
}
function profileScore(profile) {
  return profileBreakdown(profile).reduce((sum, item) => sum + (item.done ? item.points : 0), 0);
}

/* Mini live preview */
function miniAvatarHTML(p, username, cls = 'm-avatar') {
  const src = safeHref(p.avatar);
  if (src) return `<img class="${cls}" src="${esc(src)}" alt="">`;
  return `<span class="${cls}">${esc(initials(p.displayName || username))}</span>`;
}
function miniBannerHTML(p) {
  const src = safeHref(p.banner);
  return `<div class="m-banner">${src ? `<img src="${esc(src)}" alt="">` : '<div class="m-banner-def"></div>'}</div>`;
}
function miniPlayerHTML(p) {
  const t = p.music?.tracks?.[0];
  if (!t) return '';
  return `<div class="m-player"><img class="m-player-art" src="${esc(safeHref(t.artwork) || FALLBACK_ART)}" alt=""><div class="m-player-info"><strong>${esc(t.title || 'Untitled')}</strong><span>${esc(t.artist || 'Unknown artist')}</span></div><span class="m-player-play">${icon('play')}</span></div>`;
}
function miniPreviewHTML() {
  const data = previewData();
  const p = data.profile || {};
  const a = normalizeAppearance(p.appearance);
  const bgUrl = a.backgroundType !== 'none' ? safeHref(a.backgroundUrl) : '';
  const hasBg = Boolean(bgUrl);
  const classes = ['mini-profile', `pf-${a.font}`, `pl-${a.layout}`, hasBg ? 'has-bg' : '', a.grain ? '' : 'no-grain'].filter(Boolean).join(' ');
  let media = '';
  if (hasBg) {
    media = a.backgroundType === 'video'
      ? `<video class="mini-bg-media" src="${esc(bgUrl)}" autoplay muted loop playsinline preload="metadata"></video>`
      : `<img class="mini-bg-media" src="${esc(bgUrl)}" alt="">`;
  }
  return `<div class="${classes}" style="${profileVars(a)}">
    <div class="mini-bg">${media}<div class="mini-bg-art"></div><div class="mini-bg-shade"></div></div>
    ${a.grain ? '<div class="mini-grain"></div>' : ''}
    <div class="mini-inner">
      <div class="mini-top"><span class="mini-brand">${logoMark()}DEADLY</span><span class="mini-pill">${icon('eye')} ${formatCompact(data.stats.views)}</span></div>
      <div class="mini-body">${miniBodyHTML(data, p, a.layout)}</div>
    </div>
  </div>`;
}
function miniBodyHTML(data, p, layout) {
  const u = data.username;
  const name = esc(p.displayName || u);
  const bio = esc(p.bio || 'Your bio will appear here. Tell people who you are in a line or two.');
  const status = p.status ? `<span class="m-status"><i></i>${esc(p.status)}</span>` : '';
  const badges = shownBadges(data).map((b) => `<span class="m-badge">${badgeGlyph(b.id)}<span>${esc(b.name)}</span></span>`).join('');
  const socials = activeSocials(p).slice(0, 6).map((pl) => `<span class="m-social">${iconMask(pl)}</span>`).join('');
  const player = miniPlayerHTML(p);
  const meta = [
    p.location ? `<span>${icon('pin')}${esc(p.location)}</span>` : '',
    p.discord ? `<span>${iconMask('discord')}${esc(p.discord)}</span>` : '',
    `<span>${icon('calendar')}Joined ${esc(formatMonthYear(data.createdAt))}</span>`,
  ].join('');

  if (layout === 'editorial') {
    return `<div class="m-editorial">
      <div class="m-ed-hero">${miniBannerHTML(p)}<div class="m-ed-content"><span class="m-kicker">Identity / @${esc(u)}</span><div class="m-name">${name}</div><div class="m-row">${miniAvatarHTML(p, u)}<span class="m-handle">@${esc(u)}</span>${status}</div></div></div>
      <div class="m-ed-grid">
        <div class="m-glass m-ed-about"><span class="m-kicker">About</span><p class="m-bio">${bio}</p></div>
        <div class="m-ed-side">
          ${badges || socials ? `<div class="m-glass m-ed-side-card">${badges ? `<div class="m-badges">${badges}</div>` : ''}${socials ? `<div class="m-socials">${socials}</div>` : ''}</div>` : ''}
          ${player ? `<div class="m-glass m-ed-player"><span class="m-kicker">Soundtrack</span>${player}</div>` : ''}
        </div>
      </div>
    </div>`;
  }
  if (layout === 'split') {
    return `<div class="m-split">
      <div class="m-glass m-split-id">${miniAvatarHTML(p, u)}<div class="m-name">${name}</div><div class="m-row"><span class="m-handle">@${esc(u)}</span>${status}</div><div class="m-split-div"></div><div class="m-meta">${meta}</div>${socials ? `<div class="m-socials">${socials}</div>` : ''}</div>
      <div class="m-split-side">
        <div class="m-split-banner">${miniBannerHTML(p)}</div>
        <div class="m-glass m-split-about"><span class="m-kicker">About</span><p class="m-bio">${bio}</p></div>
        ${player ? `<div class="m-glass m-split-player"><span class="m-kicker">Soundtrack</span>${player}</div>` : ''}
      </div>
    </div>`;
  }
  if (layout === 'minimal') {
    const minSocials = activeSocials(p).slice(0, 6).map((pl) => `<span class="m-min-social">${iconMask(pl)}<span>${PLATFORM_META[pl].label}</span></span>`).join('');
    return `<div class="m-minimal"><div class="m-min-wrap">
      <div class="m-min-head">${miniAvatarHTML(p, u)}<div><div class="m-name">${name}</div><span class="m-handle">@${esc(u)}</span></div></div>
      <p class="m-bio">${bio}</p>
      <div class="m-meta m-min-meta">${meta}</div>
      ${minSocials ? `<div class="m-min-socials">${minSocials}</div>` : ''}
      ${badges ? `<div class="m-min-badges"><div class="m-badges">${badges}</div></div>` : ''}
      ${player ? `<div class="m-min-player">${player}</div>` : ''}
    </div></div>`;
  }
  return `<div class="m-spotlight"><div class="m-card m-glass">
    ${miniBannerHTML(p)}
    <div class="m-spot-body">
      ${miniAvatarHTML(p, u, 'm-avatar')}
      ${badges ? `<div class="m-badges">${badges}</div>` : ''}
      <div class="m-name">${name}</div>
      <div class="m-row"><span class="m-handle">@${esc(u)}</span>${status}</div>
      <p class="m-bio">${bio}</p>
      ${socials ? `<div class="m-socials">${socials}</div>` : ''}
      ${player ? `<div class="m-spot-light">${player}</div>` : ''}
    </div>
  </div></div>`;
}
function renderMiniPreviewSlots(scope = document) {
  const slots = $$('[data-preview-slot]', scope);
  if (!slots.length || !state.user || !state.draft) return;
  const html = miniPreviewHTML();
  slots.forEach((slot) => { slot.innerHTML = html; });
}

/* Dashboard shell */
function dashSidebarHTML(section) {
  const u = state.user;
  const p = u.profile || {};
  const avatar = safeHref(p.avatar);
  const earned = u.badges || [];
  const nav = NAV_ITEMS.filter((item) => !item.ownerOnly || isOwnerUser()).map((item) => {
    const count = item.id === 'badges' ? `<span class="side-count">${earned.length}/${catalog().badges.length}</span>` : '';
    const active = item.id === section ? ' is-active' : '';
    return `<a class="side-link${active}" href="/dashboard/${item.id}" data-link${active ? ' aria-current="page"' : ''}>${icon(item.icon)}<span>${item.label}</span>${count}</a>`;
  }).join('');
  return `<aside class="dash-sidebar" aria-label="Dashboard navigation">
    <div class="side-head">${logoHTML()}<button class="icon-btn icon-btn-sm dash-side-close" type="button" data-action="close-dash-menu" aria-label="Close dashboard menu">${icon('close')}</button></div>
    <nav class="side-nav"><span class="side-label">Workspace</span>${nav}</nav>
    <div class="side-foot">
      <div class="side-user">${avatar ? `<img class="side-user-avatar" src="${esc(avatar)}" alt="">` : `<span class="side-user-avatar">${esc(initials(p.displayName || u.username))}</span>`}<div class="side-user-meta"><strong>${esc(p.displayName || u.username)}</strong><span>@${esc(u.username)}</span></div></div>
      <div class="side-actions"><a class="side-view" href="/${encodeURIComponent(u.username)}" target="_blank" rel="noopener">View profile ${icon('arrow-up-right')}</a><button class="side-logout" type="button" data-action="logout" aria-label="Log out" title="Log out">${icon('logout')}</button></div>
    </div>
  </aside>`;
}
function dashTopbarHTML(section) {
  const u = state.user;
  const p = u.profile || {};
  const avatar = safeHref(p.avatar);
  return `<header class="dash-topbar">
    <div class="dash-topbar-left">
      <button class="dash-menu-btn" type="button" data-action="open-dash-menu" aria-label="Open dashboard menu">${icon('menu')}</button>
      <div class="dash-crumb"><span class="crumb-root">Dashboard</span>${icon('arrow-right')}<b>${esc(SECTION_META[section] || 'Overview')}</b></div>
    </div>
    <div class="topbar-right"><span class="dash-dirty" data-dirty-label></span><button class="btn btn-light btn-sm" type="button" data-action="save-draft" data-save-draft><span class="btn-label">Publish</span><span class="spinner"></span></button><a class="top-avatar" href="/dashboard/account" data-link aria-label="Account settings">${avatar ? `<img src="${esc(avatar)}" alt="">` : esc(initials(p.displayName || u.username))}</a></div>
  </header>`;
}
function dashShellHTML(section, content) {
  return `<div class="dash-shell">${dashSidebarHTML(section)}<div class="dash-scrim" data-action="close-dash-menu"></div><div class="dash-main">${dashTopbarHTML(section)}<div class="dash-content">${content}</div><footer class="dash-footer"><span>DEADLY / Dashboard</span><span>Signed in as @${esc(state.user.username)}</span><span>Monochrome by design</span></footer></div></div>`;
}
function dashHeading({ eyebrow, title, desc = '', actions = '' }) {
  return `<div class="dash-heading"><div class="dash-heading-main"><span class="eyebrow">${eyebrow}</span><h1 class="dash-title">${title}</h1>${desc ? `<p class="dash-desc">${desc}</p>` : ''}</div>${actions ? `<div class="dash-heading-actions">${actions}</div>` : ''}</div>`;
}
function saveBarHTML(label = 'Publish changes') {
  return `<div class="save-bar"><span class="save-note" data-dirty-label></span><div class="save-actions"><button type="button" class="btn btn-ghost btn-sm" data-action="reset-draft">Discard</button><button type="button" class="btn btn-light" data-action="save-draft" data-save-draft><span class="btn-label">${esc(label)}</span><span class="spinner"></span></button></div></div>`;
}
function previewPanelHTML(note = 'Updates as you type. Nothing goes public until you publish.') {
  return `<aside class="editor-side"><div class="preview-card"><div class="preview-head"><span class="eyebrow">${icon('eye')} Live preview</span><span class="preview-head-note">Unsaved is private</span></div><div data-preview-slot></div><div class="preview-foot"><p>${esc(note)}</p><button class="btn btn-ghost btn-sm" type="button" data-action="open-preview">${icon('external')} Full preview</button></div></div></aside>`;
}
function updateRangeFills(scope = document) {
  $$('input[type="range"].range', scope).forEach((input) => {
    const min = Number(input.min || 0), max = Number(input.max || 100), val = Number(input.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--fill', `${clampNum(pct, 0, 100, 0)}%`);
  });
}
function formatBoundValue(el, value) {
  const fmt = el.dataset.format || '';
  if (fmt === 'px') return `${Math.round(Number(value) || 0)}px`;
  if (fmt === 'percent') return `${Math.round((Number(value) || 0) * 100)}%`;
  if (fmt === 'pct') return `${Math.round(Number(value) || 0)}%`;
  if (fmt === 'chars') return `${String(value || '').length}/${el.dataset.max || 240}`;
  return String(value ?? '');
}
function syncOutputs(scope = document) {
  if (!state.draft) return;
  $$('[data-out]', scope).forEach((el) => {
    const value = getPath(state.draft, el.dataset.out);
    el.textContent = formatBoundValue(el, value);
  });
}

/* Overview section */
function overviewHTML() {
  const u = state.user;
  const p = u.profile || {};
  const breakdown = state.breakdown || profileBreakdown(p);
  const score = breakdown.reduce((sum, item) => sum + (item.done ? item.points : 0), 0);
  const doneCount = breakdown.filter((item) => item.done).length;
  const an = state.analytics || { totalViews: 0, last7Days: 0, totalClicks: 0, days: last14Days(), clicks: {} };
  const days = an.days?.length ? an.days : last14Days();
  const max = Math.max(1, ...days.map((d) => d.views));
  const total14 = days.reduce((sum, d) => sum + d.views, 0);
  const bars = days.map((d) => `<i class="${d.views === 0 ? 'is-empty' : ''}" style="--h:${Math.max(4, Math.round((d.views / max) * 100))}%" title="${esc(formatShortDate(d.date))}: ${formatNum(d.views)} views"></i>`).join('');
  const ticks = days.filter((_, i) => i === 0 || i === 6 || i === 13).map((d) => formatShortDate(d.date)).join(' · ');
  const checks = breakdown.map((item) => `<a class="check-row${item.done ? ' is-done' : ''}" href="/dashboard/${item.section}" data-link><span class="check-dot">${item.done ? icon('check') : ''}</span><span class="check-label">${esc(item.label)}</span><span class="check-pts">${item.done ? 'Done' : `+${item.points}`}</span></a>`).join('');
  const quick = [
    { icon: 'edit', title: 'Edit profile', sub: 'Name, bio, pictures and status', href: '/dashboard/profile' },
    { icon: 'palette', title: 'Customize appearance', sub: 'Background, layout, type and cursor', href: '/dashboard/appearance' },
    { icon: 'link', title: 'Add social links', sub: 'Connect your eight supported platforms', href: '/dashboard/socials' },
    { icon: 'music', title: 'Tune your soundtrack', sub: 'Add a track and set the volume', href: '/dashboard/music' },
  ].map((q) => `<a class="quick-row" href="${q.href}" data-link><span class="quick-icon">${icon(q.icon)}</span><div class="quick-copy"><strong>${q.title}</strong><span>${q.sub}</span></div>${icon('arrow-right', 'quick-arrow')}</a>`).join('');
  const profileUrl = `${location.host}/${u.username}`;
  return `${dashHeading({
    eyebrow: 'OVERVIEW',
    title: `Welcome back, <em>${esc(p.displayName || u.username)}.</em>`,
    desc: `Your space is live at <a class="inline-link" href="/${encodeURIComponent(u.username)}" target="_blank" rel="noopener">${esc(profileUrl)} ${icon('arrow-up-right')}</a>`,
    actions: `<button class="btn btn-ghost btn-sm" type="button" data-action="copy-url">${icon('copy')} Copy link</button><a class="btn btn-light btn-sm" href="/${encodeURIComponent(u.username)}" target="_blank" rel="noopener">View profile ${icon('arrow-up-right', 'ico-arrow')}</a>`,
  })}
  <div class="stat-grid">
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Profile views</span><span class="stat-icon">${icon('eye')}</span></div><div class="stat-value">${formatNum(an.totalViews)}</div><div class="stat-sub"><b>${formatNum(an.last7Days)}</b> in the last 7 days</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Profile score</span><span class="stat-icon">${icon('sparkle')}</span></div><div class="stat-value">${score}<small>/100</small></div><div class="stat-sub"><b>${doneCount}</b> of ${breakdown.length} parts complete</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Social links</span><span class="stat-icon">${icon('link')}</span></div><div class="stat-value">${activeSocials(p).length}<small>/8</small></div><div class="stat-sub"><b>${formatNum(an.totalClicks)}</b> link clicks all time</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Badges earned</span><span class="stat-icon">${icon('badge')}</span></div><div class="stat-value">${(u.badges || []).length}<small>/${catalog().badges.length}</small></div><div class="stat-sub"><b>${shownBadges({ badges: u.badges, profile: p }).length}</b> shown on your profile</div></div>
  </div>
  <div class="overview-grid">
    <section class="panel col-7">
      <div class="panel-head"><div><h2 class="panel-title">Profile completion</h2><p class="panel-sub">Small details, a very different first impression.</p></div><span class="panel-step">${doneCount}/${breakdown.length}</span></div>
      <div class="completion-top"><div class="completion-score"><strong>${score}%</strong><span>complete</span></div><span class="panel-sub" style="margin:0">Tap an item to jump straight to it.</span></div>
      <div class="progress-track"><span class="progress-fill" style="width:${score}%"></span></div>
      <div class="completion-list">${checks}</div>
    </section>
    <section class="panel col-5 overview-preview">
      <div class="panel-head"><div><h2 class="panel-title">Your space right now</h2><p class="panel-sub">The live version of your public profile.</p></div><span class="panel-step">LIVE</span></div>
      <div data-preview-slot></div>
    </section>
    <section class="panel col-7">
      <div class="panel-head"><div><h2 class="panel-title">Views — last 14 days</h2><p class="panel-sub">${formatNum(total14)} views in this window.</p></div><a class="btn btn-ghost btn-sm" href="/dashboard/analytics" data-link>Open analytics ${icon('arrow-right', 'ico-arrow ico-next')}</a></div>
      <div class="overview-bars">${bars}</div>
      <div class="overview-chart-meta"><span>${esc(ticks)}</span><span>Peak day: <strong>${formatNum(Math.max(...days.map((d) => d.views)))}</strong> views</span></div>
    </section>
    <section class="panel col-5">
      <div class="panel-head"><div><h2 class="panel-title">Quick moves</h2><p class="panel-sub">Keep building. It gets better every time.</p></div></div>
      <div class="quick-list">${quick}</div>
    </section>
  </div>`;
}

/* Editor helpers */
function mediaThumbHTML(kind) {
  const d = state.draft;
  if (kind === 'avatar') {
    const src = safeHref(d.avatar);
    return src ? `<img src="${esc(src)}" alt="">` : esc(initials(d.displayName || state.user.username));
  }
  if (kind === 'banner') {
    const src = safeHref(d.banner);
    return src ? `<img src="${esc(src)}" alt="">` : icon('image');
  }
  const a = normalizeAppearance(d.appearance);
  const src = a.backgroundType !== 'none' ? safeHref(a.backgroundUrl) : '';
  if (!src) return icon('image');
  if (a.backgroundType === 'video') return icon('play');
  return `<img src="${esc(src)}" alt="">`;
}
function syncMediaThumbs(scope = document) {
  if (!state.draft) return;
  $$('[data-media-thumb]', scope).forEach((el) => { el.innerHTML = mediaThumbHTML(el.dataset.mediaThumb); });
}
function rangeFieldHTML({ label, bind, min, max, step, format, value, hint = '' }) {
  const id = `rng-${bind.replace(/[^a-z0-9]/gi, '-')}`;
  return `<div class="range-field"><div class="range-row"><label for="${id}">${esc(label)}</label><span class="range-value" data-out="${bind}" data-format="${format}"></span></div><input class="range" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-bind="${bind}">${hint ? `<span class="field-hint">${esc(hint)}</span>` : ''}</div>`;
}

function profileEditorHTML() {
  const d = state.draft;
  return `${dashHeading({ eyebrow: 'EDIT PROFILE', title: 'Who are you, <em>really?</em>', desc: 'The essentials: the name people see, the line that sums you up and the details they remember.' })}
  <div class="editor-grid">
    <div class="editor-main">
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Identity</h2><p class="panel-sub">Keep it sharp. Short lines hit harder than long ones.</p></div><span class="panel-step">01</span></div>
        <div class="field-grid">
          <div class="field-row">
            <div class="field"><label class="field-label" for="pf-display">Display name <small>Max 32</small></label><input class="input" id="pf-display" type="text" maxlength="32" data-bind="displayName" value="${esc(d.displayName || '')}" placeholder="Your name" autocomplete="off"></div>
            <div class="field"><label class="field-label" for="pf-status">Custom status <small>Max 60</small></label><input class="input" id="pf-status" type="text" maxlength="60" data-bind="status" value="${esc(d.status || '')}" placeholder="Online — building in silence" autocomplete="off"></div>
          </div>
          <div class="field"><div class="field-label"><label for="pf-bio">Bio</label><span data-out="bio" data-format="chars" data-max="240"></span></div><textarea class="textarea" id="pf-bio" maxlength="240" data-bind="bio" placeholder="A few lines about you. What do you make? What are you into? What should people know?">${esc(d.bio || '')}</textarea><span class="field-hint">Line breaks are kept. 20 characters or more also count toward the Active Member badge.</span></div>
          <div class="field-row">
            <div class="field"><label class="field-label" for="pf-location">Location</label><input class="input" id="pf-location" type="text" maxlength="48" data-bind="location" value="${esc(d.location || '')}" placeholder="City, Country" autocomplete="off"></div>
            <div class="field"><label class="field-label" for="pf-discord">Discord username</label><input class="input" id="pf-discord" type="text" maxlength="40" data-bind="discord" value="${esc(d.discord || '')}" placeholder="yourname" autocomplete="off"></div>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Profile media</h2><p class="panel-sub">Upload a file or paste an image URL. Images always render in monochrome.</p></div><span class="panel-step">02</span></div>
        <div class="media-grid">
          <div class="media-editor">
            <span class="field-label">Profile picture</span>
            <label class="media-drop" data-upload-drop="avatar"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-upload="avatar"><span class="media-thumb avatar-thumb" data-media-thumb="avatar"></span><span class="upload-copy"><span class="upload-title">Upload picture</span><span class="upload-hint">Click to browse · square looks best · up to 8 MB</span></span></label>
            ${d.avatar ? `<div class="media-extra"><button type="button" class="btn btn-ghost btn-sm" data-action="clear-media" data-field="avatar">${icon('trash')} Remove picture</button></div>` : ''}
            <div class="field media-url"><label class="field-label" for="pf-avatar-url">Or image URL</label><input class="input" id="pf-avatar-url" type="url" inputmode="url" data-bind="avatar" value="${esc(d.avatar || '')}" placeholder="https://…" autocomplete="off" spellcheck="false"></div>
          </div>
          <div class="media-editor">
            <span class="field-label">Profile banner</span>
            <label class="media-drop" data-upload-drop="banner"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-upload="banner"><span class="media-thumb banner-thumb" data-media-thumb="banner"></span><span class="upload-copy"><span class="upload-title">Upload banner</span><span class="upload-hint">Wide image works best · up to 8 MB</span></span></label>
            ${d.banner ? `<div class="media-extra"><button type="button" class="btn btn-ghost btn-sm" data-action="clear-media" data-field="banner">${icon('trash')} Remove banner</button></div>` : ''}
            <div class="field media-url"><label class="field-label" for="pf-banner-url">Or image URL</label><input class="input" id="pf-banner-url" type="url" inputmode="url" data-bind="banner" value="${esc(d.banner || '')}" placeholder="https://…" autocomplete="off" spellcheck="false"></div>
          </div>
        </div>
        <p class="form-note" style="margin-top:16px">${icon('info')} Uploads go to this DEADLY server under a random file name (max 8 MB). PNG, JPG, WebP and GIF are supported. Without a banner, DEADLY draws a monochrome pattern from your initial.</p>
      </section>
      ${saveBarHTML('Save profile')}
    </div>
    ${previewPanelHTML()}
  </div>`;
}

function appearanceEditorHTML() {
  const d = state.draft;
  const a = normalizeAppearance(d.appearance);
  const bgTypes = [['none', 'None'], ['image', 'Image'], ['video', 'Video']];
  const accentSwatches = MONO_ACCENTS.map((c) => `<button type="button" class="choice swatch${a.accent === c.value ? ' is-active' : ''}" data-choice="appearance.accent" data-value="${c.value}"><span class="swatch-dot" style="--sw:${c.value}"></span><span class="swatch-copy"><strong>${c.name}</strong><span>${c.value}</span></span></button>`).join('');
  const surfaceSwatches = MONO_SURFACES.map((c) => `<button type="button" class="choice swatch${a.surface === c.value ? ' is-active' : ''}" data-choice="appearance.surface" data-value="${c.value}"><span class="swatch-dot" style="--sw:${c.value}"></span><span class="swatch-copy"><strong>${c.name}</strong><span>${c.value}</span></span></button>`).join('');
  const bgUrlLabel = a.backgroundType === 'video' ? 'Or direct video URL' : 'Or direct image URL';
  const bgUrlPlaceholder = a.backgroundType === 'video' ? 'https://example.com/loop.mp4' : 'https://example.com/background.jpg';
  return `${dashHeading({ eyebrow: 'APPEARANCE', title: 'Make it <em>unmistakably</em> yours.', desc: 'Seven controls, endless restraint. Everything here is monochrome, and the live preview shows the result before you publish.' })}
  <div class="editor-grid">
    <div class="editor-main">
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Background</h2><p class="panel-sub">A still image or a silent looping video sits behind everything you build.</p></div><span class="panel-step">01</span></div>
        <div class="segmented" role="group" aria-label="Background type">${bgTypes.map(([val, label]) => `<button type="button" class="choice${a.backgroundType === val ? ' is-active' : ''}" data-choice="appearance.backgroundType" data-value="${val}">${label}</button>`).join('')}</div>
        <div data-bg-panel="image" ${a.backgroundType === 'image' ? '' : 'hidden'}>
          <label class="upload-zone" style="margin-top:14px" data-upload-drop="background"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-upload="background"><span class="media-thumb bg-thumb" data-media-thumb="background"></span><span class="upload-copy"><span class="upload-title">Upload background image</span><span class="upload-hint">JPG, PNG, WebP or GIF · up to 8 MB</span></span></label>
        </div>
        <div data-bg-panel="video" ${a.backgroundType === 'video' ? '' : 'hidden'}>
          <label class="upload-zone" style="margin-top:14px" data-upload-drop="background"><input type="file" accept="video/mp4,video/webm" data-upload="background"><span class="media-thumb bg-thumb" data-media-thumb="background"></span><span class="upload-copy"><span class="upload-title">Upload background video</span><span class="upload-hint">MP4 or WebM · up to 25 MB · short, silent loops look best</span></span></label>
        </div>
        <div class="field media-url" data-bg-url ${a.backgroundType === 'none' ? 'hidden' : ''}><label class="field-label" for="ap-bg-url" data-bg-url-label>${bgUrlLabel}</label><input class="input" id="ap-bg-url" type="url" inputmode="url" data-bind="appearance.backgroundUrl" value="${esc(a.backgroundUrl || '')}" placeholder="${bgUrlPlaceholder}" autocomplete="off" spellcheck="false"></div>
        <p class="form-note" style="margin-top:14px">${icon('info')} Background media is always desaturated and blurred by your Blur setting. Upload limits: 8 MB for images, 25 MB for video.</p>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Color & light</h2><p class="panel-sub">Only true greys are accepted. Any other colour is rejected by the server and replaced with the closest valid default.</p></div><span class="panel-step">02</span></div>
        <div class="field-grid" style="gap:20px">
          <div class="field"><span class="field-label">Accent shade</span><div class="swatch-row">${accentSwatches}</div><span class="field-hint">Used for the status dot, play button, hover glow and focus details.</span></div>
          <div class="field"><span class="field-label">Panel tone</span><div class="swatch-row">${surfaceSwatches}</div><span class="field-hint">The base tint behind glass panels. Lower opacity reveals more of the background.</span></div>
        </div>
        <div class="range-group" style="margin-top:24px">
          ${rangeFieldHTML({ label: 'Background blur', bind: 'appearance.blur', min: 0, max: 24, step: 1, format: 'px', value: a.blur, hint: 'How soft the background sits behind your content. 0 is sharp, 24 is a dream.' })}
          ${rangeFieldHTML({ label: 'Glow', bind: 'appearance.glow', min: 0, max: 60, step: 1, format: 'px', value: a.glow, hint: 'The halo around your avatar and glass panels.' })}
          ${rangeFieldHTML({ label: 'Panel opacity', bind: 'appearance.panelOpacity', min: 0.25, max: 0.9, step: 0.01, format: 'percent', value: a.panelOpacity, hint: 'The solidity of the glass card. 25% is airy, 90% is nearly solid.' })}
          <div class="switch-row"><div class="switch-copy"><strong>Film grain</strong><p>A subtle animated grain over the whole profile for an analog, printed texture.</p></div><label class="switch"><input type="checkbox" data-bind="appearance.grain" ${a.grain ? 'checked' : ''}><span class="switch-track"></span></label></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Type & motion</h2><p class="panel-sub">Four typefaces, four layouts, four ways to make an entrance.</p></div><span class="panel-step">03</span></div>
        <div class="field-grid" style="gap:24px">
          <div class="field"><span class="field-label">Typography</span><div class="choice-grid cols-4">${FONT_OPTIONS.map((f) => `<button type="button" class="choice choice-card${a.font === f.value ? ' is-active' : ''}" data-choice="appearance.font" data-value="${f.value}"><span class="choice-sample ${f.cls}">${f.sample}</span><span class="choice-name">${f.name}</span><span class="choice-sub">${f.sub}</span></button>`).join('')}</div></div>
          <div class="field"><span class="field-label">Layout</span><div class="choice-grid cols-4">${LAYOUT_OPTIONS.map((l) => `<button type="button" class="choice choice-card${a.layout === l.value ? ' is-active' : ''}" data-choice="appearance.layout" data-value="${l.value}"><span class="wire wire-${l.value}" aria-hidden="true"><i class="w1"></i><i class="w2"></i><i class="w3"></i><i class="w4"></i></span><span class="choice-name">${l.name}</span><span class="choice-sub">${l.sub}</span></button>`).join('')}</div></div>
          <div class="field-row" style="align-items:start">
            <div class="field"><span class="field-label">Entrance animation</span><div class="choice-chips">${ANIMATION_OPTIONS.map((o) => `<button type="button" class="choice choice-chip${a.animation === o.value ? ' is-active' : ''}" data-choice="appearance.animation" data-value="${o.value}">${o.name}</button>`).join('')}</div><span class="field-hint">How your profile arrives when someone opens it.</span></div>
            <div class="field"><span class="field-label">Custom cursor</span><div class="choice-chips">${CURSOR_OPTIONS.map((o) => `<button type="button" class="choice choice-chip${a.cursor === o.value ? ' is-active' : ''}" data-choice="appearance.cursor" data-value="${o.value}">${icon(o.icon)}${o.name}</button>`).join('')}</div><span class="field-hint">Shown on desktop pointers. Touch devices keep normal tap behaviour.</span></div>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Themes</h2><p class="panel-sub">Ready-made presets. One click sets font, layout, motion and light. You can still tune every value above.</p></div><span class="panel-step">04</span></div>
        <div class="choice-grid cols-3">${THEME_OPTIONS.map((t) => `<button type="button" class="choice choice-card theme-card" data-action="apply-theme" data-theme="${t.value}"><span class="theme-swatch theme-${t.value}" aria-hidden="true"><i class="t1"></i><i class="t2"></i><i class="t3"></i></span><span class="choice-name">${t.name}</span><span class="choice-sub">${t.sub}</span></button>`).join('')}</div>
      </section>
      ${saveBarHTML('Save appearance')}
    </div>
    ${previewPanelHTML('Try a layout or font — the preview reacts immediately. Open the full preview to test the cursor and player.')}
  </div>`;
}

function socialsEditorHTML() {
  const d = state.draft;
  const socials = d.socials || {};
  const rows = PLATFORMS.map((platform) => {
    const meta = PLATFORM_META[platform];
    return `<div class="social-row"><div class="social-id"><span class="social-icon">${iconMask(platform)}</span><div><strong>${meta.label}</strong><span class="sub">${meta.sub}</span></div></div><input class="input" type="text" inputmode="url" data-bind="socials.${platform}" value="${esc(socials[platform] || '')}" placeholder="${meta.placeholder}" aria-label="${meta.label} link" autocomplete="off" spellcheck="false"><button type="button" class="icon-btn icon-btn-sm" data-action="clear-social" data-platform="${platform}" aria-label="Clear ${meta.label} link" title="Clear link">${icon('close')}</button></div>`;
  }).join('');
  return `${dashHeading({ eyebrow: 'SOCIAL LINKS', title: 'Every account. <em>One orbit.</em>', desc: 'Add up to eight platforms. Icons appear on your profile in this order, and every click is counted in your private analytics.' })}
  <div class="editor-grid">
    <div class="editor-main">
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Your links</h2><p class="panel-sub">Paste a full link or just github.com/you — https:// is added for you. Leave a field empty to hide that platform.</p></div><span class="panel-step">${activeSocials(d).length}/8</span></div>
        <div class="social-list">${rows}</div>
        <p class="form-note" style="margin-top:16px">${icon('info')} Links must be http:// or https:// addresses. Invalid links stop the save and show a clear message, so nothing broken goes live. Your Discord username is set separately in Edit Profile.</p>
      </section>
      ${saveBarHTML('Save links')}
    </div>
    ${previewPanelHTML('Icons appear as you add links. Each click is tracked as a server-side counter.')}
  </div>`;
}

function musicEditorHTML() {
  const d = state.draft;
  const music = d.music || { tracks: [], volume: 65, autoplay: false, loop: true };
  const tracks = Array.isArray(music.tracks) ? music.tracks : [];
  const tab = state.musicTab || 'library';
  const lib = libraryTracks();
  const addedUrls = new Set(tracks.map((t) => safeHref(t.url)));
  const volume = Math.round(clampNum(music.volume, 0, 100, 65));
  const audioUp = state.musicUploads.audio;
  const artUp = state.musicUploads.artwork;

  const trackList = tracks.length ? `<div class="track-list">${tracks.map((t, i) => `<div class="track-item">
    <span class="track-index">${String(i + 1).padStart(2, '0')}</span>
    <span class="track-art"><img src="${esc(safeHref(t.artwork) || FALLBACK_ART)}" alt="" data-fallback="${FALLBACK_ART}"></span>
    <div class="track-info"><strong>${esc(t.title || 'Untitled')}</strong><span>${esc(t.artist || 'Unknown artist')}</span></div>
    ${i === 0 ? '<span class="tag-lead">Lead</span>' : ''}
    <div class="track-actions"><button type="button" class="icon-btn icon-btn-sm" data-action="track-up" data-index="${i}" aria-label="Move track up" title="Move up" ${i === 0 ? 'disabled' : ''}>${icon('arrow-up')}</button><button type="button" class="icon-btn icon-btn-sm" data-action="track-down" data-index="${i}" aria-label="Move track down" title="Move down" ${i === tracks.length - 1 ? 'disabled' : ''}>${icon('arrow-down')}</button><button type="button" class="icon-btn icon-btn-sm" data-action="track-remove" data-index="${i}" aria-label="Remove track" title="Remove track">${icon('trash')}</button></div>
  </div>`).join('')}</div>` : `<div class="track-empty">No soundtrack yet. Add a track from the library, upload a file, or paste a direct link below.</div>`;

  const tabs = [['library', 'Library'], ['upload', 'Upload'], ['link', 'Link']].map(([id, label]) => `<button type="button" role="tab" aria-selected="${tab === id}" class="tab-btn${tab === id ? ' is-active' : ''}" data-action="music-tab" data-tab="${id}">${label}</button>`).join('');

  const libraryCards = lib.map((t) => {
    const added = addedUrls.has(t.url);
    const disabled = added || tracks.length >= MAX_TRACKS;
    return `<div class="lib-card"><span class="lib-art"><img src="${esc(safeHref(t.artwork) || FALLBACK_ART)}" alt="" loading="lazy"></span><div class="lib-info"><strong>${esc(t.title)}</strong><span>${esc(t.artist)}</span></div><button type="button" class="btn btn-ghost btn-sm" data-action="add-library" data-track-id="${esc(t.id)}" ${disabled ? 'disabled' : ''}>${added ? 'Added' : `${icon('plus')} Add`}</button></div>`;
  }).join('');

  return `${dashHeading({ eyebrow: 'MUSIC', title: 'A soundtrack for <em>your space.</em>', desc: 'The built-in player matches your monochrome palette. Add up to six tracks and choose how the room sounds when someone walks in.' })}
  <div class="editor-grid">
    <div class="editor-main">
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Playlist</h2><p class="panel-sub">The first track is the lead. Use the arrows to reorder. Up to ${MAX_TRACKS} tracks.</p></div><span class="panel-step">${tracks.length}/${MAX_TRACKS}</span></div>
        ${trackList}
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Add music</h2><p class="panel-sub">Pick from the DEADLY library, upload a file, or link a direct audio URL.</p></div><span class="panel-step">Source</span></div>
        <div class="tabs" role="tablist" aria-label="Music source">${tabs}</div>
        <div class="tab-panel" data-tab-panel="library" ${tab === 'library' ? '' : 'hidden'}><div class="lib-grid">${libraryCards}</div><p class="form-note" style="margin-top:14px">${icon('info')} These three instrumentals are generated for DEADLY and stored on this server. Use them freely on your profile.</p></div>
        <div class="tab-panel" data-tab-panel="upload" ${tab === 'upload' ? '' : 'hidden'}>
          <div class="music-form">
            <div class="music-upload-grid">
              <label class="upload-zone" data-upload-drop="track-audio"><input type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a" data-upload="track-audio"><span class="upload-icon">${icon('music')}</span><span class="upload-copy"><span class="upload-title" data-file-label="track-audio">${audioUp ? esc(audioUp.name) : 'Upload audio file'}</span><span class="upload-hint">MP3, WAV, OGG or M4A · up to 15 MB</span></span></label>
              <label class="upload-zone" data-upload-drop="track-artwork"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-upload="track-artwork"><span class="upload-icon">${icon('image')}</span><span class="upload-copy"><span class="upload-title" data-file-label="track-artwork">${artUp ? esc(artUp.name) : 'Upload artwork (optional)'}</span><span class="upload-hint">Square image · up to 8 MB</span></span></label>
            </div>
            <div class="field-row"><div class="field"><label class="field-label" for="mu-title">Track title</label><input class="input" id="mu-title" type="text" maxlength="60" placeholder="e.g. Afterhours" autocomplete="off"></div><div class="field"><label class="field-label" for="mu-artist">Artist</label><input class="input" id="mu-artist" type="text" maxlength="60" placeholder="e.g. KAIRO" autocomplete="off"></div></div>
            <div class="account-actions"><span class="field-hint">${audioUp ? 'Ready to upload when you press Add track.' : 'Choose an audio file first. Artwork falls back to the DEADLY cover.'}</span><button type="button" class="btn btn-light" data-action="add-upload-track"><span class="btn-label">${icon('upload')} Add uploaded track</span><span class="spinner"></span></button></div>
          </div>
        </div>
        <div class="tab-panel" data-tab-panel="link" ${tab === 'link' ? '' : 'hidden'}>
          <form class="music-form" id="music-link-form" novalidate>
            <div class="field-row"><div class="field"><label class="field-label" for="ml-title">Track title</label><input class="input" id="ml-title" name="title" type="text" maxlength="60" placeholder="e.g. Afterhours" required></div><div class="field"><label class="field-label" for="ml-artist">Artist</label><input class="input" id="ml-artist" name="artist" type="text" maxlength="60" placeholder="e.g. KAIRO" required></div></div>
            <div class="field"><label class="field-label" for="ml-url">Direct audio URL</label><input class="input" id="ml-url" name="url" type="url" inputmode="url" placeholder="https://example.com/track.mp3" autocomplete="off" spellcheck="false" required></div>
            <div class="field"><label class="field-label" for="ml-art">Artwork URL <small>Optional</small></label><input class="input" id="ml-art" name="artwork" type="url" inputmode="url" placeholder="https://example.com/cover.jpg" autocomplete="off" spellcheck="false"><span class="field-hint">Leave empty to use the monochrome DEADLY fallback cover.</span></div>
            <div class="form-error" data-form-error role="alert"></div>
            <div class="account-actions"><span class="field-hint">Use audio you have the right to share. Direct MP3, WAV, OGG, M4A or HTTPS links work best.</span><button type="submit" class="btn btn-light"><span class="btn-label">${icon('plus')} Add linked track</span><span class="spinner"></span></button></div>
          </form>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Playback</h2><p class="panel-sub">Set the first impression before anyone presses play.</p></div><span class="panel-step">Mix</span></div>
        <div class="settings-stack">
          <div class="range-field"><div class="range-row"><label for="music-volume">Default volume</label><span class="range-value" data-out="music.volume" data-format="pct"></span></div><input class="range" id="music-volume" type="range" min="0" max="100" step="1" value="${volume}" data-bind="music.volume"><span class="field-hint">Sets the first level on your public profile. Each visitor can still change it in the player.</span></div>
          <div class="switch-row"><div class="switch-copy"><strong>Autoplay</strong><p>Ask the browser to start your soundtrack on arrival. Autoplay is stored in your profile, but browsers may wait for the visitor to press play first.</p></div><label class="switch"><input type="checkbox" data-bind="music.autoplay" ${music.autoplay ? 'checked' : ''}><span class="switch-track"></span></label></div>
          <div class="switch-row"><div class="switch-copy"><strong>Loop playlist</strong><p>When the last track ends, return to the first. With one track, it repeats.</p></div><label class="switch"><input type="checkbox" data-bind="music.loop" ${music.loop !== false ? 'checked' : ''}><span class="switch-track"></span></label></div>
        </div>
      </section>
      ${saveBarHTML('Save music')}
    </div>
    ${previewPanelHTML('The mini preview shows your lead track. Open the full preview to test the player.')}
  </div>`;
}

function badgesEditorHTML() {
  const u = state.user;
  const d = state.draft;
  const earned = u.badges || [];
  const shown = (d.displayedBadges || []).filter((id) => earned.includes(id));
  const total = catalog().badges.length;
  const cards = catalog().badges.map((b) => {
    const has = earned.includes(b.id);
    const on = has && shown.includes(b.id);
    const full = shown.length >= MAX_DISPLAYED_BADGES && !on;
    const stateHtml = has
      ? `<button type="button" class="badge-toggle${on ? ' is-on' : ''}" data-action="badge-toggle" data-badge="${esc(b.id)}" aria-pressed="${on}" ${full ? 'disabled title="Remove another badge first"' : ''}>${on ? `${icon('check')} On profile` : `${icon('plus')} Display`}</button>`
      : `<span class="badge-locked-pill">${icon('lock')} Locked</span>`;
    const how = has ? (on ? `${icon('check')} Visible on your profile.` : `${icon('eye-off')} Earned, but hidden from your profile.`) : `${icon('lock')} ${esc(b.how)}`;
    return `<article class="badge-card ${has ? 'is-earned' : 'is-locked'}${on ? ' is-shown' : ''}"><div class="badge-card-top"><span class="badge-medallion">${badgeGlyph(b.id)}</span><span class="badge-state">${stateHtml}</span></div><h3>${esc(b.name)}</h3><p>${esc(b.description)}</p><span class="badge-how">${how}</span></article>`;
  }).join('');
  return `${dashHeading({ eyebrow: 'BADGES', title: 'Earned, <em>never bought.</em>', desc: 'Badges are granted by the server from account history, achievements and the DEADLY team. You choose which earned badges to display, up to four.' })}
  <div class="editor-grid">
    <div class="editor-main">
      <section class="panel">
        <div class="panel-head"><div><h2 class="panel-title">Your badge case</h2><p class="panel-sub">${earned.length} of ${total} earned · ${shown.length} of ${MAX_DISPLAYED_BADGES} on display. Locked badges cannot be selected.</p></div><span class="panel-step">${shown.length}/${MAX_DISPLAYED_BADGES} shown</span></div>
        <div class="badge-grid">${cards}</div>
      </section>
      <div class="editor-note">${icon('shield')}<div>Saving sends only the IDs you selected. The server checks them against your earned badges again, so a locked badge can never appear on your profile — even if someone edits the request by hand.</div></div>
      ${saveBarHTML('Save badges')}
    </div>
    ${previewPanelHTML('Displayed badges appear under your name. Remove one to make room for another.')}
  </div>`;
}

function lineChartHTML(days) {
  const W = 760, H = 250, padL = 42, padR = 18, padT = 20, padB = 34;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const safeDays = days.length ? days : last14Days();
  const rawMax = Math.max(...safeDays.map((d) => d.views), 0);
  const yMax = rawMax <= 4 ? 4 : Math.ceil(rawMax / 4) * 4;
  const stepX = innerW / Math.max(1, safeDays.length - 1);
  const pts = safeDays.map((d, i) => ({ x: padL + stepX * i, y: padT + innerH - (d.views / yMax) * innerH, ...d }));
  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1], cur = pts[i], cx = stepX * 0.45;
    line += ` C ${(prev.x + cx).toFixed(1)} ${prev.y.toFixed(1)}, ${(cur.x - cx).toFixed(1)} ${cur.y.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`;
  }
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  const grid = [0, 1, 2, 3, 4].map((i) => {
    const y = padT + (innerH / 4) * i;
    const val = Math.round(yMax - (yMax / 4) * i);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,.08)" stroke-dasharray="${i === 4 ? '0' : '3 5'}"/><text x="${padL - 10}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#6f6f6f" font-family="JetBrains Mono, monospace" font-size="9.5">${formatNum(val)}</text>`;
  }).join('');
  const xLabels = pts.map((p, i) => (i % 2 === 0 || i === pts.length - 1) ? `<text x="${p.x.toFixed(1)}" y="${H - 9}" text-anchor="middle" fill="#6f6f6f" font-family="JetBrains Mono, monospace" font-size="9">${esc(formatShortDate(p.date))}</text>` : '').join('');
  const dots = pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${i === pts.length - 1 ? 4 : 2.8}" fill="${i === pts.length - 1 ? '#fff' : '#050505'}" stroke="#fff" stroke-width="1.5"><title>${esc(formatShortDate(p.date))}: ${formatNum(p.views)} views</title></circle>`).join('');
  return `<div class="chart-scroll"><svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Profile views over the last 14 days">
    <defs><linearGradient id="deadlyChartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>
    ${grid}
    <path d="${area}" fill="url(#deadlyChartFill)"/>
    <path d="${line}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}${xLabels}
  </svg></div>`;
}

function analyticsHTML() {
  const u = state.user;
  const an = state.analytics || { totalViews: 0, last7Days: 0, totalClicks: 0, days: last14Days(), clicks: {} };
  const days = an.days?.length ? an.days : last14Days();
  const breakdown = state.breakdown || profileBreakdown(u.profile);
  const score = breakdown.reduce((sum, item) => sum + (item.done ? item.points : 0), 0);
  const doneCount = breakdown.filter((item) => item.done).length;
  const clicks = an.clicks || {};
  const entries = Object.entries(clicks).filter(([k, v]) => PLATFORMS.includes(k) && Number(v) > 0).sort((a, b) => b[1] - a[1]);
  const maxClick = Math.max(1, ...entries.map(([, v]) => v));
  const clickRows = entries.length
    ? entries.map(([platform, v]) => `<div class="click-row"><div class="click-label">${iconMask(platform)}<span>${PLATFORM_META[platform].label}</span></div><div class="click-bar"><i style="width:${Math.max(2, Math.round((v / maxClick) * 100))}%"></i></div><span class="click-num">${formatNum(v)}</span></div>`).join('')
    : `<div class="empty-state"><span class="empty-icon">${icon('link')}</span><strong>No link clicks yet</strong><p>When someone taps a social icon on your profile, it shows up here. Share your link to start the count.</p><button class="btn btn-ghost btn-sm" type="button" data-action="copy-url">${icon('copy')} Copy profile link</button></div>`;
  const breakdownRows = breakdown.map((item) => `<div class="breakdown-row${item.done ? ' is-done' : ''}"><span class="check-dot">${item.done ? icon('check') : ''}</span><span>${esc(item.label)}</span><span class="pts">${item.done ? `+${item.points}` : `${item.points} pts`}</span></div>`).join('');
  return `${dashHeading({ eyebrow: 'ANALYTICS', title: "Who's <em>watching?</em>", desc: 'Private numbers, counted by the server. Views are counted once per visitor every six hours, and your own visits never count.' })}
  <div class="stat-grid">
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Total views</span><span class="stat-icon">${icon('eye')}</span></div><div class="stat-value">${formatNum(an.totalViews)}</div><div class="stat-sub">All-time profile opens</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Last 7 days</span><span class="stat-icon">${icon('chart')}</span></div><div class="stat-value">${formatNum(an.last7Days)}</div><div class="stat-sub">Counted views in this window</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Link clicks</span><span class="stat-icon">${icon('link')}</span></div><div class="stat-value">${formatNum(an.totalClicks)}</div><div class="stat-sub">Outbound taps on social icons</div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">Profile score</span><span class="stat-icon">${icon('sparkle')}</span></div><div class="stat-value">${score}<small>/100</small></div><div class="stat-sub"><b>${doneCount}</b> of ${breakdown.length} parts complete</div></div>
  </div>
  <section class="panel">
    <div class="chart-head"><div><h2 class="panel-title">Views — last 14 days</h2><p class="panel-sub">Daily counted profile views, in UTC.</p></div><span class="chart-legend"><i></i> Daily views</span></div>
    ${lineChartHTML(days)}
    <div class="analytics-note">${icon('info')} A view is recorded when someone opens your profile. Reloads from the same visitor within six hours are ignored, and viewing your own profile while logged in never adds a view.</div>
  </section>
  <div class="analytics-split">
    <section class="panel col-7"><div class="panel-head"><div><h2 class="panel-title">Top links</h2><p class="panel-sub">Outbound clicks by platform, all time.</p></div><span class="panel-step">${entries.length} active</span></div><div class="click-list">${clickRows}</div></section>
    <section class="panel col-5"><div class="panel-head"><div><h2 class="panel-title">Profile health</h2><p class="panel-sub">What is complete, and what is still missing.</p></div><span class="panel-step">${score}/100</span></div><div class="breakdown-list">${breakdownRows}</div></section>
  </div>`;
}

function accountHTML() {
  const u = state.user;
  return `${dashHeading({ eyebrow: 'ACCOUNT SETTINGS', title: 'Your account, <em>locked down.</em>', desc: 'Change your handle, email or password. Every change asks for your current password first.' })}
  <div class="account-wrap">
    <section class="panel">
      <div class="panel-head"><div><h2 class="panel-title">Identity</h2><p class="panel-sub">Your username is also your public URL. Changing it frees the old one for someone else.</p></div><span class="panel-step">01</span></div>
      <form class="account-form" id="account-details-form" novalidate>
        <div class="account-meta"><span>Member since ${esc(formatMonthYear(u.createdAt))}</span><span>Role: ${esc(u.role || 'member')}</span><span>Account: ${esc(u.id || '—')}</span></div>
        <div class="field-row">
          <div class="field"><label class="field-label" for="ac-username">Username</label><div class="input-group"><span class="prefix">${esc(location.host)}/</span><input id="ac-username" name="username" type="text" maxlength="20" value="${esc(u.username)}" autocomplete="username" spellcheck="false" required></div><span class="field-hint">3–20 characters: letters, numbers and underscores.</span></div>
          <div class="field"><label class="field-label" for="ac-email">Email address</label><input class="input" id="ac-email" name="email" type="email" maxlength="254" value="${esc(u.email)}" autocomplete="email" required></div>
        </div>
        <div class="field"><label class="field-label" for="ac-current">Current password</label><input class="input" id="ac-current" name="currentPassword" type="password" autocomplete="current-password" placeholder="Confirm with your password" required></div>
        <div class="form-error" data-form-error role="alert"></div>
        <div class="account-actions"><span class="field-hint">You stay signed in after saving.</span><button type="submit" class="btn btn-light"><span class="btn-label">Save account details</span><span class="spinner"></span></button></div>
      </form>
    </section>
    <section class="panel">
      <div class="panel-head"><div><h2 class="panel-title">Password</h2><p class="panel-sub">Use at least 8 characters. Changing your password signs out every other device and keeps this one signed in.</p></div><span class="panel-step">02</span></div>
      <form class="account-form" id="account-password-form" novalidate>
        <div class="field"><label class="field-label" for="pw-current">Current password</label><input class="input" id="pw-current" name="currentPassword" type="password" autocomplete="current-password" required></div>
        <div class="field-row"><div class="field"><label class="field-label" for="pw-new">New password</label><input class="input" id="pw-new" name="newPassword" type="password" minlength="8" autocomplete="new-password" placeholder="At least 8 characters" required></div><div class="field"><label class="field-label" for="pw-confirm">Confirm new password</label><input class="input" id="pw-confirm" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required></div></div>
        <div class="form-error" data-form-error role="alert"></div>
        <div class="account-actions"><span class="field-hint">Passwords are hashed with scrypt on the server.</span><button type="submit" class="btn btn-light"><span class="btn-label">Update password</span><span class="spinner"></span></button></div>
      </form>
    </section>
    ${isOwnerUser()
      ? `<section class="panel owner-protect"><div class="panel-head"><div><h2 class="panel-title">Owner account</h2><p class="panel-sub">The @${esc(u.username)} account keeps all badges and cannot be deleted. You can still change its handle, email and password above.</p></div><span class="panel-step">${icon('shield')} PROTECTED</span></div></section>`
      : `<section class="panel danger-zone">
      <div class="panel-head"><div><h2 class="panel-title">Danger zone</h2><p class="panel-sub">Deleting your account removes your profile, uploaded files, sessions and analytics. It cannot be undone.</p></div></div>
      <div class="danger-row"><p>Your username becomes free immediately. Published links to your profile will show the unclaimed page.</p><button type="button" class="btn btn-danger" data-action="open-delete">${icon('trash')} Delete account</button></div>
    </section>`}
  </div>`;
}

function ownerHTML() {
  const badgeList = catalog().badges;
  const me = state.user;
  const users = state.ownerUsers || [];
  const selfAvatar = safeHref(me.profile?.avatar);
  const selfBadges = badgeList.map((b) => `<span class="p-badge">${badgeGlyph(b.id)}<span>${esc(b.name)}</span></span>`).join('');
  const cards = users.map((member) => {
    const owned = new Set(member.badges || []);
    const avatar = safeHref(member.avatar);
    const toggles = badgeList.map((b) => {
      const on = owned.has(b.id);
      return `<button type="button" class="owner-badge${on ? ' is-on' : ''}" data-action="owner-toggle-badge" data-user-id="${esc(member.id)}" data-badge="${esc(b.id)}" aria-pressed="${on}" title="${on ? 'Remove' : 'Grant'} ${esc(b.name)}">${badgeGlyph(b.id)}<span class="owner-badge-text"><b>${esc(b.name)}</b><small>${on ? 'Granted' : 'Locked'}</small></span><span class="owner-switch" aria-hidden="true"><i></i></span></button>`;
    }).join('');
    return `<article class="panel owner-card">
      <div class="owner-member">
        <span class="owner-avatar">${avatar ? `<img src="${esc(avatar)}" alt="" data-fallback="${FALLBACK_ART}">` : esc(initials(member.displayName || member.username))}</span>
        <div class="owner-member-meta"><strong>${esc(member.displayName || member.username)}</strong><span>@${esc(member.username)} · joined ${esc(formatMonthYear(member.createdAt))}</span></div>
        <span class="owner-count">${owned.size}/${badgeList.length}</span>
      </div>
      <div class="owner-badges" role="group" aria-label="Badges for @${esc(member.username)}">${toggles}</div>
    </article>`;
  }).join('');
  const list = users.length
    ? `<div class="owner-list-head"><div><h2 class="panel-title">Members</h2><p class="panel-sub">Tap a badge to grant or remove it. Changes apply immediately.</p></div><span class="panel-step">${users.length} ${users.length === 1 ? 'member' : 'members'}</span></div><div class="owner-grid">${cards}</div>`
    : `<section class="panel"><div class="empty-state owner-empty"><span class="empty-icon">${icon('user')}</span><strong>No other members yet</strong><p>When someone creates an account, they show up here. Then you can grant or remove any badge.</p></div></section>`;
  return `${dashHeading({ eyebrow: 'OWNER ONLY', title: 'Badge <em>Control.</em>', desc: 'Grant or remove badges for any member. Only the @ceo owner account can open this room.' })}
  <section class="panel owner-self">
    <div class="owner-member">
      <span class="owner-avatar owner-avatar-lg">${selfAvatar ? `<img src="${esc(selfAvatar)}" alt="">` : esc(initials(me.profile?.displayName || me.username))}</span>
      <div class="owner-member-meta"><span class="eyebrow">${icon('shield')} OWNER ACCOUNT</span><strong>@${esc(me.username)} keeps every badge.</strong><span>All ${badgeList.length} badges are unlocked forever. Your own badges are permanent and cannot be removed.</span></div>
      <span class="owner-count">${badgeList.length}/${badgeList.length}</span>
    </div>
    <div class="owner-self-badges">${selfBadges}</div>
  </section>
  ${list}
  <p class="owner-note">${icon('info')} A granted badge is added to the member's profile display if there is room (up to ${MAX_DISPLAYED_BADGES}). A removed badge leaves their badge case and their public profile at once.</p>`;
}

/* Dashboard render pipeline */
async function renderDashboard(section, { fresh = false } = {}) {
  state.route.section = section;
  if (section === 'owner') {
    if (!isOwnerUser()) {
      history.replaceState({}, '', '/dashboard/overview');
      toast('Badge Control is only available to the owner account.', 'error');
      return renderDashboard('overview', { fresh: false });
    }
    if (fresh || !state.ownerUsers) {
      if (!state.ownerUsers) renderApp(loaderHTML('Opening badge control'));
      state.ownerLoading = true;
      try {
        const data = await api('/api/owner/users');
        state.ownerUsers = Array.isArray(data.users) ? data.users : [];
      } catch (err) {
        if (!state.ownerUsers) state.ownerUsers = [];
        toast(err.message || 'Could not load the member list.', 'error');
      } finally {
        state.ownerLoading = false;
      }
      if (state.route.name !== 'dashboard' || state.route.section !== 'owner') return;
    }
  }
  if ((section === 'overview' || section === 'analytics') && (fresh || !state.analytics)) {
    if (!state.analytics) renderApp(loaderHTML('Reading the room'));
    try {
      const data = await api('/api/analytics');
      state.analytics = data.analytics;
      state.breakdown = data.breakdown;
    } catch (err) {
      if (!state.analytics) {
        state.analytics = { totalViews: 0, last7Days: 0, totalClicks: 0, days: last14Days(), clicks: {} };
        state.breakdown = profileBreakdown(state.user.profile);
      }
      toast(err.message, 'error');
    }
  }
  if (state.route.name !== 'dashboard' || state.route.section !== section) return;
  const builders = { overview: overviewHTML, profile: profileEditorHTML, appearance: appearanceEditorHTML, socials: socialsEditorHTML, music: musicEditorHTML, badges: badgesEditorHTML, owner: ownerHTML, analytics: analyticsHTML, account: accountHTML };
  const content = (builders[section] || overviewHTML)();
  renderApp(dashShellHTML(section, content));
  afterRenderDash();
}

async function rerenderDashboard({ keepScroll = true } = {}) {
  const y = window.scrollY;
  const section = state.route.name === 'dashboard' && DASH_SECTIONS.includes(state.route.section) ? state.route.section : 'overview';
  await renderDashboard(section, { fresh: false });
  if (keepScroll) window.scrollTo(0, y);
}

function updateSaveState() {
  const dirty = state.dirty && Boolean(state.user);
  $$('[data-save-draft]', app()).forEach((btn) => {
    btn.disabled = !dirty || state.saving;
    btn.classList.toggle('is-loading', state.saving);
    const label = btn.querySelector('.btn-label');
    if (label) {
      if (!btn.dataset.idleLabel) btn.dataset.idleLabel = label.textContent || 'Publish';
      label.textContent = state.saving ? 'Publishing…' : btn.dataset.idleLabel;
    }
  });
  $$('[data-dirty-label]', app()).forEach((el) => {
    el.textContent = state.saving ? 'Publishing changes…' : dirty ? 'Unsaved changes' : 'All changes saved';
    el.classList.toggle('is-dirty', dirty && !state.saving);
  });
}
function afterRenderDash() {
  updateSaveState();
  renderMiniPreviewSlots(app());
  syncMediaThumbs(app());
  updateRangeFills(app());
  syncOutputs(app());
}
/* ---------- 6. Modals, auth, toasts and preview ---------- */
function toast(message, type = 'info') {
  const root = toastRoot();
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = `${icon(type === 'success' ? 'check' : type === 'error' ? 'info' : 'sparkle')}<span>${esc(message)}</span>`;
  root.appendChild(el);
  while (root.children.length > 4) root.firstElementChild.remove();
  let timer = 0;
  const dismiss = () => {
    clearTimeout(timer);
    if (!el.isConnected || el.classList.contains('is-leaving')) return;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 260);
  };
  timer = setTimeout(dismiss, type === 'error' ? 6500 : 4000);
  el.addEventListener('click', dismiss);
}

let modalSeq = 0;
function openModal(html, { className = '', label = 'Dialog', onClose = null } = {}) {
  closeModal({ instant: true, silent: true });
  const seq = ++modalSeq;
  modalRoot().innerHTML = `<div class="modal-layer"><div class="modal-backdrop" data-close-modal></div><div class="modal-panel ${className}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1"><button class="modal-close" type="button" data-close-modal aria-label="Close">${icon('close')}</button>${html}</div></div>`;
  document.body.classList.add('modal-open');
  state.modal = { lastFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null, onClose, preview: false, cleanups: [], seq };
  setTimeout(() => {
    if (!state.modal || state.modal.seq !== seq) return;
    const panel = modalRoot().querySelector('.modal-panel');
    const first = panel?.querySelector('input:not([type="hidden"]):not([disabled]), select, textarea, [href], button[data-confirm-action]');
    (first || panel)?.focus?.({ preventScroll: true });
  }, 60);
}

function finalizeModal(m, seq, silent) {
  if (seq !== modalSeq) return;
  const root = modalRoot();
  if (m && m.preview) {
    destroyMusicPlayers(root);
    (m.cleanups || []).forEach((fn) => { try { fn(); } catch { /* ignore */ } });
    state.previewOpen = false;
  }
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  state.modal = null;
  if (!silent && m) {
    if (m.closeReason !== 'confirm' && typeof m.onCancel === 'function') { try { m.onCancel(); } catch { /* ignore */ } }
    if (typeof m.onClose === 'function') { try { m.onClose(); } catch { /* ignore */ } }
  }
  if (m && m.lastFocus && document.contains(m.lastFocus)) {
    try { m.lastFocus.focus({ preventScroll: true }); } catch { /* ignore */ }
  }
}

function closeModal({ instant = false, silent = false } = {}) {
  const m = state.modal;
  const root = modalRoot();
  if (!m && (!root || root.childElementCount === 0)) return;
  const seq = ++modalSeq;
  if (instant || state.previewOpen || !root.firstElementChild) {
    finalizeModal(m, seq, silent);
    return;
  }
  root.querySelector('.modal-layer')?.classList.add('is-closing');
  setTimeout(() => finalizeModal(m, seq, silent), 190);
}

function closeModalInstantSilent() {
  closeModal({ instant: true, silent: true });
}

function openConfirm({ eyebrow = 'CONFIRM', title, text, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, onConfirm = null, onCancel = null }) {
  openModal(`<div class="modal-head"><span class="eyebrow">${esc(eyebrow)}</span><h2 class="modal-title">${title}</h2><p class="modal-desc">${esc(text || '')}</p></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>${esc(cancelLabel)}</button><button type="button" class="btn ${danger ? 'btn-danger' : 'btn-light'}" data-confirm-action>${esc(confirmLabel)}</button></div>`, { className: 'modal-sm', label: eyebrow, onClose: null });
  if (state.modal) { state.modal.onConfirm = onConfirm; state.modal.onCancel = onCancel; }
}

function handleConfirmAction() {
  const m = state.modal;
  if (!m || typeof m.onConfirm !== 'function') { closeModal({ instant: true, silent: true }); return; }
  const fn = m.onConfirm;
  m.closeReason = 'confirm';
  closeModal({ instant: true, silent: true });
  Promise.resolve().then(fn).catch((err) => toast(err?.message || 'That action could not be completed.', 'error'));
}

function authModalHTML(mode = 'login', opts = {}) {
  const isReg = mode === 'register';
  return `<div class="auth-modal">
    <aside class="auth-aside">
      <div class="logo">${logoMark()}<span class="logo-word">DEADLY</span></div>
      <div class="auth-quote"><span class="eyebrow">MEMBERS ONLY</span><h3>Your identity.<br><em>Your space.</em></h3><p>One handle, one page, and a room that feels like you. Claim it in under a minute.</p></div>
      <ul class="auth-points"><li>${icon('check')} Public profile at /username</li><li>${icon('check')} Four layouts, monochrome controls</li><li>${icon('check')} Soundtrack, badges and analytics</li></ul>
    </aside>
    <div class="auth-main">
      <span class="eyebrow">${isReg ? 'NEW IDENTITY' : 'WELCOME BACK'}</span>
      <h2 id="auth-title">${isReg ? 'Claim your <em>identity.</em>' : 'Step back <em>inside.</em>'}</h2>
      <p class="auth-lead">${isReg ? 'Pick a handle, add an email and a password. Your dashboard opens right after.' : 'Log in with your username or email to open your private dashboard.'}</p>
      <div class="auth-tabs" role="tablist" aria-label="Account access"><button type="button" role="tab" aria-selected="${!isReg}" class="${!isReg ? 'is-active' : ''}" data-auth-switch="login">Log in</button><button type="button" role="tab" aria-selected="${isReg}" class="${isReg ? 'is-active' : ''}" data-auth-switch="register">Register</button></div>
      <form id="auth-form" data-auth-mode="${mode}" novalidate>
        ${isReg
          ? `<div class="field"><label class="field-label" for="auth-username">Username</label><div class="input-group"><span class="prefix">deadly.com/</span><input id="auth-username" name="username" type="text" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="yourname" value="${esc(opts.prefillUsername || '')}" required></div><span class="field-hint">3–20 characters. Letters, numbers and underscores.</span></div><div class="field"><label class="field-label" for="auth-email">Email</label><input class="input" id="auth-email" name="email" type="email" maxlength="254" autocomplete="email" placeholder="you@example.com" required></div>`
          : `<div class="field"><label class="field-label" for="auth-identifier">Username or email</label><input class="input" id="auth-identifier" name="identifier" type="text" maxlength="254" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="yourname or you@example.com" value="${esc(opts.prefillUsername || '')}" required></div>`}
        <div class="field"><div class="field-label"><label for="auth-password">Password</label><small>${isReg ? '8+ characters' : 'Private'}</small></div><div class="password-wrap"><input class="input" id="auth-password" name="password" type="password" minlength="8" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="${isReg ? 'At least 8 characters' : 'Your password'}" required><button class="password-eye" type="button" data-action="toggle-password" aria-label="Show password">${icon('eye')}</button></div></div>
        ${isReg ? '' : `<div class="field auth-key-field" id="auth-key-field" hidden><div class="field-label"><label for="auth-key">Access key</label><small>Owner only</small></div><div class="password-wrap"><input class="input" id="auth-key" name="key" type="password" maxlength="64" autocomplete="one-time-code" autocapitalize="none" spellcheck="false" placeholder="Enter your private access key"><button class="password-eye" type="button" data-action="toggle-password" aria-label="Show access key">${icon('eye')}</button></div><span class="field-hint">This account asks for a private key after the password.</span></div>`}
        <div class="form-error" data-form-error role="alert"></div>
        <button class="btn btn-light btn-block btn-lg" type="submit"><span class="btn-label">${isReg ? 'Create my space' : 'Log in'} ${icon('arrow-right', 'ico-arrow ico-next')}</span><span class="spinner"></span></button>
      </form>
      <p class="auth-alt">${isReg ? 'Already have a space?' : 'New to DEADLY?'} <button type="button" data-auth-switch="${isReg ? 'login' : 'register'}">${isReg ? 'Log in' : 'Create profile'}</button></p>
      <p class="auth-secure">${icon('lock')} Passwords are hashed with scrypt. Sessions live in HTTP-only cookies and never touch browser storage.</p>
    </div>
  </div>`;
}

function openAuthModal(mode = 'login', opts = {}) {
  closeMobileMenu();
  openModal(authModalHTML(mode, opts), {
    className: 'modal-auth',
    label: mode === 'register' ? 'Create your DEADLY account' : 'Log in to DEADLY',
    onClose: () => {
      if (location.pathname === '/login' || location.pathname === '/register') history.replaceState({}, '', '/');
    },
  });
}

function openDeleteModal() {
  openModal(`<div class="modal-head"><span class="eyebrow">DANGER ZONE</span><h2 class="modal-title">Delete <em>@${esc(state.user.username)}?</em></h2><p class="modal-desc">This removes your profile, uploads, analytics and sessions. It cannot be undone.</p></div><div class="modal-delete-warning">Type your password to confirm. Your username becomes free immediately.</div><form id="delete-account-form" class="account-form" novalidate><div class="field"><label class="field-label" for="del-password">Current password</label><input class="input" id="del-password" name="password" type="password" autocomplete="current-password" required></div><div class="form-error" data-form-error role="alert"></div><div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Keep my account</button><button type="submit" class="btn btn-danger"><span class="btn-label">Delete forever</span><span class="spinner"></span></button></div></form>`, { className: 'modal-sm', label: 'Delete account' });
}

function openPreviewModal() {
  if (!state.user || !state.draft) return;
  closeModal({ instant: true, silent: true });
  const data = previewData();
  const seq = ++modalSeq;
  modalRoot().innerHTML = `<div class="preview-shell" role="dialog" aria-modal="true" aria-label="Profile live preview"><button type="button" class="preview-close" data-close-modal aria-label="Close preview" title="Close preview">${icon('close')}</button>${profileMarkup(data, { preview: true, isOwner: false })}<div class="preview-ribbon">${icon('eye')} Live preview · not published yet</div></div>`;
  document.body.classList.add('modal-open');
  state.previewOpen = true;
  state.modal = { lastFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null, onClose: null, preview: true, cleanups: [], seq };
  const root = modalRoot();
  const world = root.querySelector('.profile-world');
  wireProfileMedia(world);
  initMusicPlayers(world, { allowAutoplay: false });
  state.modal.cleanups.push(() => destroyMusicPlayers(world));
  state.modal.cleanups.push(setupProfileCursor(world, data.profile.appearance?.cursor || 'default'));
  setTimeout(() => { if (state.modal?.seq === seq) root.querySelector('.preview-close')?.focus({ preventScroll: true }); }, 40);
}

function setLoading(btn, loading) {
  if (!btn) return;
  btn.classList.toggle('is-loading', Boolean(loading));
  btn.disabled = Boolean(loading);
}
function showFormError(el, message) {
  if (!el) return;
  el.innerHTML = message ? `${icon('info')}<span>${esc(message)}</span>` : '';
  el.classList.toggle('is-visible', Boolean(message));
}

/* ---------- 7. Dashboard interactions and form handlers ---------- */
const pageCleanups = [];
function addCleanup(fn) { if (typeof fn === 'function') pageCleanups.push(fn); }
function cleanupPage() {
  while (pageCleanups.length) {
    const fn = pageCleanups.pop();
    try { fn(); } catch { /* ignore */ }
  }
  destroyMusicPlayers(app());
  closeModalInstantSilent();
  document.body.classList.remove('menu-open', 'dash-menu-open');
  const menu = $('#mobile-menu');
  if (menu) menu.classList.remove('is-open');
}

function openMobileMenu() {
  const menu = $('#mobile-menu');
  if (!menu) return;
  menu.classList.add('is-open');
  menu.setAttribute('aria-hidden', 'false');
  document.body.classList.add('menu-open');
  $('[data-action="open-menu"]')?.setAttribute('aria-expanded', 'true');
}
function closeMobileMenu() {
  const menu = $('#mobile-menu');
  if (menu) { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); }
  document.body.classList.remove('menu-open');
  $('[data-action="open-menu"]')?.setAttribute('aria-expanded', 'false');
}
function openDashMenu() { document.body.classList.add('dash-menu-open'); }
function closeDashMenu() { document.body.classList.remove('dash-menu-open'); }

let previewRaf = 0;
function markDirty() {
  if (!state.user || !state.draft) return;
  state.dirty = true;
  updateSaveState();
}
function schedulePreviewUpdate() {
  if (previewRaf) return;
  previewRaf = requestAnimationFrame(() => {
    previewRaf = 0;
    if (!state.draft) return;
    renderMiniPreviewSlots(app());
    syncMediaThumbs(app());
  });
}
function syncOutputsForPath(path) {
  if (!state.draft) return;
  $$('[data-out]', app()).forEach((el) => {
    if (el.dataset.out === path) el.textContent = formatBoundValue(el, getPath(state.draft, path));
  });
}
function handleBoundField(el) {
  if (state.route.name !== 'dashboard' || !state.user || !state.draft) return;
  const path = el.dataset.bind;
  if (!path) return;
  let value;
  if (el.type === 'checkbox') value = el.checked;
  else if (el.type === 'range' || el.type === 'number') value = Number(el.value);
  else value = el.value;
  setPath(state.draft, path, value);
  if (el.classList.contains('range')) updateRangeFills(el.closest('.range-field') || app());
  syncOutputsForPath(path);
  markDirty();
  schedulePreviewUpdate();
}

function syncAppearanceUI() {
  if (!state.draft) return;
  const a = normalizeAppearance(state.draft.appearance);
  $$('[data-bg-panel]', app()).forEach((panel) => { panel.hidden = panel.dataset.bgPanel !== a.backgroundType || a.backgroundType === 'none'; });
  const urlField = $('[data-bg-url]', app());
  if (urlField) urlField.hidden = a.backgroundType === 'none';
  const label = $('[data-bg-url-label]', app());
  if (label) label.textContent = a.backgroundType === 'video' ? 'Or direct video URL' : 'Or direct image URL';
  const input = $('#ap-bg-url', app());
  if (input) input.placeholder = a.backgroundType === 'video' ? 'https://example.com/loop.mp4' : 'https://example.com/background.jpg';
}

function applyChoice(path, value) {
  if (!state.user || !state.draft) return;
  setPath(state.draft, path, value);
  $$('[data-choice]', app()).forEach((btn) => {
    if (btn.dataset.choice === path) btn.classList.toggle('is-active', btn.dataset.value === value);
  });
  if (path === 'appearance.backgroundType') syncAppearanceUI();
  markDirty();
  schedulePreviewUpdate();
}

async function applyTheme(name) {
  if (!state.user || !state.draft) return;
  const preset = THEME_OPTIONS.find((t) => t.value === name);
  if (!preset) return;
  state.draft.appearance = normalizeAppearance({ ...state.draft.appearance, ...preset.theme });
  markDirty();
  await rerenderDashboard({ keepScroll: true });
  toast(`Theme "${preset.name}" applied. Save to publish it.`, 'success');
}

function normalizeUserUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(candidate);
    if ((u.protocol === 'http:' || u.protocol === 'https:') && u.hostname) return u.href;
  } catch { /* invalid */ }
  return '';
}

async function copyProfileUrl() {
  if (!state.user) return;
  const url = `${location.origin}/${encodeURIComponent(state.user.username)}`;
  try {
    await navigator.clipboard.writeText(url);
    toast('Profile link copied.', 'success');
  } catch {
    toast(`Your profile link: ${url}`, 'info');
  }
}

async function saveDraft() {
  if (!state.user || !state.draft || state.saving || !state.dirty) return;
  const a = normalizeAppearance(state.draft.appearance);
  if (a.backgroundType !== 'none' && !safeHref(a.backgroundUrl)) {
    toast(`Add a valid ${a.backgroundType === 'video' ? 'video' : 'image'} URL or upload a file, then publish.`, 'error');
    return;
  }
  state.saving = true;
  updateSaveState();
  try {
    const res = await api('/api/profile', { method: 'PUT', body: state.draft });
    if (res.user) state.user = res.user;
    else { state.user.profile = res.profile; state.user.badges = res.badges || state.user.badges; }
    const newBadges = res.newBadges || [];
    state.draft = clone(state.user.profile);
    state.dirty = false;
    state.saving = false;
    state.breakdown = null;
    updateSaveState();
    if (newBadges.length) {
      const names = newBadges.map((id) => badgeById(id).name).join(', ');
      toast(`Badge earned: ${names}.`, 'success');
      const y = window.scrollY;
      await renderDashboard(state.route.section, { fresh: false });
      window.scrollTo(0, y);
    } else {
      renderMiniPreviewSlots(app());
      syncMediaThumbs(app());
      toast('Profile published. Your changes are live.', 'success');
    }
  } catch (err) {
    state.saving = false;
    updateSaveState();
    toast(err?.message || 'Could not publish your profile. Try again.', 'error');
  }
}

function requestResetDraft() {
  if (!state.dirty || !state.user) return;
  openConfirm({
    eyebrow: 'DISCARD DRAFT',
    title: 'Undo every <em>unsaved</em> change?',
    text: 'Your draft goes back to the last published version of your profile. This cannot be undone.',
    confirmLabel: 'Discard changes', cancelLabel: 'Keep editing', danger: true,
    onConfirm: async () => {
      state.draft = clone(state.user.profile);
      state.dirty = false;
      state.musicUploads = { audio: null, artwork: null };
      await rerenderDashboard({ keepScroll: true });
      toast('Draft reset to your published profile.', 'info');
    },
  });
}

async function performLogout() {
  try { await api('/api/auth/logout', { method: 'POST' }); } catch { /* session already gone */ }
  state.user = null; state.draft = null; state.dirty = false; state.saving = false;
  state.analytics = null; state.breakdown = null; state.ownerUsers = null;
  closeDashMenu();
  toast('You have been logged out.', 'info');
  await navigate('/', { replace: true, force: true });
}
function requestLogout() {
  if (state.user && state.dirty) {
    openConfirm({ eyebrow: 'UNSAVED CHANGES', title: 'Log out before <em>publishing?</em>', text: 'You have unpublished changes. Logging out now discards them.', confirmLabel: 'Discard and log out', cancelLabel: 'Keep editing', danger: true, onConfirm: performLogout });
    return;
  }
  performLogout();
}

async function handleAddUploadTrack(btn) {
  const up = state.musicUploads;
  if (!up.audio || !up.audio.file) { toast('Choose an audio file first.', 'error'); return; }
  const tracks = state.draft.music.tracks || (state.draft.music.tracks = []);
  if (tracks.length >= MAX_TRACKS) { toast(`Your playlist is full (${MAX_TRACKS} tracks). Remove one first.`, 'error'); return; }
  const title = (($('#mu-title')?.value || '').trim() || up.audio.name.replace(/\.[^.]+$/, '').trim() || 'Untitled').slice(0, 60);
  const artist = (($('#mu-artist')?.value || '').trim() || 'Unknown artist').slice(0, 60);
  setLoading(btn, true);
  try {
    const audioRes = await uploadFile(up.audio.file);
    if (!audioRes?.url) throw new Error('The audio upload did not return a file URL.');
    let artwork = FALLBACK_ART;
    if (up.artwork?.file) {
      const artRes = await uploadFile(up.artwork.file);
      if (artRes?.url) artwork = artRes.url;
    }
    tracks.push({ id: `trk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`, title, artist, url: audioRes.url, artwork, builtin: false });
    state.musicUploads = { audio: null, artwork: null };
    markDirty();
    toast('Track added. Publish to make it live.', 'success');
    const y = window.scrollY;
    await renderDashboard('music', { fresh: false });
    window.scrollTo(0, y);
  } catch (err) {
    setLoading(btn, false);
    toast(err?.message || 'Could not upload that track.', 'error');
  }
}

async function handleOwnerToggleBadge(el) {
  if (!isOwnerUser() || !state.ownerUsers) return;
  const userId = el.dataset.userId;
  const badgeId = el.dataset.badge;
  const target = state.ownerUsers.find((member) => member.id === userId);
  const badge = catalog().badges.find((b) => b.id === badgeId);
  if (!target || !badge) return;
  const has = (target.badges || []).includes(badgeId);
  const requested = new Set(has ? target.badges.filter((id) => id !== badgeId) : [...(target.badges || []), badgeId]);
  const nextBadges = catalog().badges.map((b) => b.id).filter((id) => requested.has(id));
  el.disabled = true;
  el.classList.add('is-busy');
  try {
    const res = await api(`/api/owner/users/${encodeURIComponent(userId)}`, { method: 'PATCH', body: { badges: nextBadges } });
    const idx = state.ownerUsers.findIndex((member) => member.id === userId);
    if (idx >= 0 && res.user) state.ownerUsers[idx] = res.user;
    toast(has ? `${badge.name} removed from @${target.username}.` : `${badge.name} granted to @${target.username}.`, 'success');
    await renderDashboard('owner', { fresh: false });
  } catch (err) {
    el.disabled = false;
    el.classList.remove('is-busy');
    toast(err?.message || 'Could not update badges. Try again.', 'error');
  }
}

async function handleAction(el, e) {
  if (e) e.preventDefault();
  const action = el.dataset.action;
  if (!action) return;
  switch (action) {
    case 'open-menu': openMobileMenu(); break;
    case 'close-menu': closeMobileMenu(); break;
    case 'open-dash-menu': openDashMenu(); break;
    case 'close-dash-menu': closeDashMenu(); break;
    case 'retry-boot': location.reload(); break;
    case 'toggle-password': {
      const wrap = el.closest('.password-wrap');
      const input = wrap?.querySelector('input');
      if (!input) break;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      el.innerHTML = icon(show ? 'eye-off' : 'eye');
      el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      break;
    }
    case 'logout': requestLogout(); break;
    case 'copy-url': await copyProfileUrl(); break;
    case 'save-draft': await saveDraft(); break;
    case 'apply-theme': await applyTheme(el.dataset.theme); break;
    case 'reset-draft': requestResetDraft(); break;
    case 'open-preview': openPreviewModal(); break;
    case 'open-delete': openDeleteModal(); break;
    case 'clear-media': {
      const field = el.dataset.field;
      if (!field || !state.draft) break;
      setPath(state.draft, field, '');
      markDirty();
      await rerenderDashboard({ keepScroll: true });
      break;
    }
    case 'clear-social': {
      const platform = el.dataset.platform;
      if (!platform || !state.draft) break;
      state.draft.socials[platform] = '';
      const row = el.closest('.social-row');
      const input = row?.querySelector('input');
      if (input) input.value = '';
      markDirty();
      schedulePreviewUpdate();
      break;
    }
    case 'music-tab': {
      state.musicTab = ['library', 'upload', 'link'].includes(el.dataset.tab) ? el.dataset.tab : 'library';
      await rerenderDashboard({ keepScroll: true });
      break;
    }
    case 'add-library': {
      if (!state.draft) break;
      const track = libraryTracks().find((t) => t.id === el.dataset.trackId);
      if (!track) break;
      const tracks = state.draft.music.tracks || (state.draft.music.tracks = []);
      if (tracks.length >= MAX_TRACKS) { toast(`Your playlist is full (${MAX_TRACKS} tracks). Remove one first.`, 'error'); break; }
      if (tracks.some((t) => safeHref(t.url) === safeHref(track.url))) { toast('That track is already in your playlist.', 'info'); break; }
      tracks.push({ id: `trk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`, title: track.title, artist: track.artist, url: track.url, artwork: track.artwork || FALLBACK_ART, builtin: true });
      markDirty();
      await rerenderDashboard({ keepScroll: true });
      toast('Track added. Publish to make it live.', 'success');
      break;
    }
    case 'track-up':
    case 'track-down': {
      if (!state.draft) break;
      const tracks = state.draft.music.tracks || [];
      const i = Number(el.dataset.index);
      const j = action === 'track-up' ? i - 1 : i + 1;
      if (!Number.isInteger(i) || j < 0 || j >= tracks.length) break;
      [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
      markDirty();
      await rerenderDashboard({ keepScroll: true });
      break;
    }
    case 'track-remove': {
      if (!state.draft) break;
      const tracks = state.draft.music.tracks || [];
      const i = Number(el.dataset.index);
      if (!Number.isInteger(i) || i < 0 || i >= tracks.length) break;
      tracks.splice(i, 1);
      markDirty();
      await rerenderDashboard({ keepScroll: true });
      break;
    }
    case 'add-upload-track': await handleAddUploadTrack(el); break;
    case 'badge-toggle': {
      if (!state.user || !state.draft) break;
      const id = el.dataset.badge;
      const earned = state.user.badges || [];
      if (!earned.includes(id)) break;
      let shown = (state.draft.displayedBadges || []).filter((b) => earned.includes(b));
      if (shown.includes(id)) shown = shown.filter((b) => b !== id);
      else if (shown.length >= MAX_DISPLAYED_BADGES) { toast(`You can display up to ${MAX_DISPLAYED_BADGES} badges. Remove one first.`, 'info'); break; }
      else shown = [...shown, id];
      state.draft.displayedBadges = shown;
      markDirty();
      await rerenderDashboard({ keepScroll: true });
      break;
    }
    case 'owner-toggle-badge': await handleOwnerToggleBadge(el); break;
    default: break;
  }
}

function trackSocialClick(platform) {
  const username = state.currentProfile?.username;
  if (!username || !PLATFORMS.includes(platform)) return;
  fetch(`/api/profiles/${encodeURIComponent(username)}/click`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ platform }), keepalive: true,
  }).catch(() => {});
}

/* File pickers */
async function handleFileInput(el) {
  const kind = el.dataset.upload;
  if (!kind || !state.user || !state.draft) return;
  const file = el.files && el.files[0];
  if (!file) return;
  el.value = '';

  if (kind === 'track-audio' || kind === 'track-artwork') {
    const isAudio = kind === 'track-audio';
    const max = isAudio ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
    if (file.size > max) { toast(`That file is too large. The limit is ${Math.round(max / 1048576)} MB.`, 'error'); return; }
    state.musicUploads[isAudio ? 'audio' : 'artwork'] = { file, name: file.name };
    const label = $(`[data-file-label="${kind}"]`, app());
    if (label) label.textContent = file.name;
    return;
  }

  if (!['avatar', 'banner', 'background'].includes(kind)) return;
  if (kind === 'background' && !['image', 'video'].includes(state.draft.appearance?.backgroundType)) {
    state.draft.appearance.backgroundType = file.type.startsWith('video/') ? 'video' : 'image';
  }
  const isVideo = kind === 'background' && file.type.startsWith('video/');
  const max = isVideo ? 25 * 1024 * 1024 : 8 * 1024 * 1024;
  if (file.size > max) { toast(`That file is too large. The limit is ${Math.round(max / 1048576)} MB.`, 'error'); return; }
  if (file.size === 0) { toast('That file is empty. Pick another one.', 'error'); return; }
  const drop = el.closest('[data-upload-drop]');
  if (drop) drop.classList.add('is-busy');
  try {
    const res = await uploadFile(file);
    if (!res?.url) throw new Error('The upload did not return a file URL.');
    if (kind === 'avatar') setPath(state.draft, 'avatar', res.url);
    else if (kind === 'banner') setPath(state.draft, 'banner', res.url);
    else {
      if (!state.draft.appearance) state.draft.appearance = {};
      state.draft.appearance.backgroundUrl = res.url;
      state.draft.appearance.backgroundType = res.kind === 'video' ? 'video' : 'image';
    }
    markDirty();
    toast(kind === 'avatar' ? 'Profile picture uploaded.' : kind === 'banner' ? 'Banner uploaded.' : 'Background uploaded.', 'success');
    const y = window.scrollY;
    await renderDashboard(state.route.name === 'dashboard' ? state.route.section : 'overview', { fresh: false });
    window.scrollTo(0, y);
  } catch (err) {
    if (drop) drop.classList.remove('is-busy');
    toast(err?.message || 'Upload failed. Try a different file.', 'error');
  }
}

/* Auth */
async function handleAuthSubmit(form) {
  const mode = form.dataset.authMode === 'register' ? 'register' : 'login';
  const fd = new FormData(form);
  const errEl = form.querySelector('[data-form-error]');
  const btn = form.querySelector('button[type="submit"]');
  showFormError(errEl, '');
  const fail = (msg) => {
    showFormError(errEl, msg);
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 450);
  };
  let payload;
  if (mode === 'register') {
    const username = String(fd.get('username') || '').trim().toLowerCase();
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return fail('Usernames are 3–20 characters: letters, numbers and underscores.');
    if ((catalog().reserved || []).includes(username)) return fail(`“${username}” is reserved. Pick another handle.`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Enter a valid email address.');
    if (password.length < 8) return fail('Use at least 8 characters for your password.');
    payload = { username, email, password };
  } else {
    const identifier = String(fd.get('identifier') || '').trim();
    const password = String(fd.get('password') || '');
    if (!identifier) return fail('Enter your username or email.');
    if (!password) return fail('Enter your password.');
    const keyField = form.querySelector('#auth-key-field');
    const keyInput = form.querySelector('#auth-key');
    const needsKey = Boolean(keyField && !keyField.hidden);
    const key = needsKey ? String(fd.get('key') || '').trim() : '';
    if (needsKey && !key) { keyInput?.focus(); return fail('Enter the access key for this account.'); }
    payload = { identifier, password };
    if (needsKey) payload.key = key;
  }
  setLoading(btn, true);
  try {
    const res = await api(mode === 'register' ? '/api/auth/register' : '/api/auth/login', { method: 'POST', body: payload });
    if (mode === 'login' && res && res.requiresKey) {
      setLoading(btn, false);
      const keyField = form.querySelector('#auth-key-field');
      const keyInput = form.querySelector('#auth-key');
      if (keyField && keyInput) {
        keyField.hidden = false;
        keyInput.required = true;
        keyInput.focus({ preventScroll: true });
        setTimeout(() => {
          if (document.contains(keyInput) && !keyInput.disabled) keyInput.focus({ preventScroll: true });
        }, 40);
        const label = btn.querySelector('.btn-label');
        if (label) label.innerHTML = `Unlock dashboard ${icon('arrow-right', 'ico-arrow ico-next')}`;
      }
      showFormError(errEl, '');
      return;
    }
    if (res.catalog) state.catalog = res.catalog;
    state.user = res.user;
    state.draft = clone(res.user.profile);
    state.dirty = false; state.saving = false;
    state.analytics = null; state.breakdown = null; state.ownerUsers = null;
    closeModalInstantSilent();
    toast(mode === 'register' ? `Welcome to DEADLY, @${res.user.username}. Your space is ready.` : `Welcome back, @${res.user.username}.`, 'success');
    await navigate('/dashboard/overview', { force: true });
  } catch (err) {
    setLoading(btn, false);
    fail(err?.message || 'Authentication failed. Try again.');
  }
}

async function handleMusicLinkSubmit(form) {
  const fd = new FormData(form);
  const errEl = form.querySelector('[data-form-error]');
  const btn = form.querySelector('button[type="submit"]');
  showFormError(errEl, '');
  const title = String(fd.get('title') || '').trim();
  const artist = String(fd.get('artist') || '').trim();
  const url = normalizeUserUrl(fd.get('url'));
  const artRaw = String(fd.get('artwork') || '').trim();
  const artwork = artRaw ? normalizeUserUrl(artRaw) : FALLBACK_ART;
  const tracks = state.draft?.music?.tracks || [];
  if (!title) return showFormError(errEl, 'Add a track title.');
  if (!artist) return showFormError(errEl, 'Add an artist name.');
  if (!url) return showFormError(errEl, 'Enter a valid http(s) audio URL.');
  if (artRaw && !artwork) return showFormError(errEl, 'The artwork URL is not valid.');
  if (tracks.length >= MAX_TRACKS) return showFormError(errEl, `Your playlist is full (${MAX_TRACKS} tracks). Remove a track first.`);
  setLoading(btn, true);
  state.draft.music.tracks = tracks;
  tracks.push({ id: `trk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`, title: title.slice(0, 60), artist: artist.slice(0, 60), url, artwork, builtin: false });
  markDirty();
  toast('Linked track added. Publish to make it live.', 'success');
  const y = window.scrollY;
  await renderDashboard('music', { fresh: false });
  window.scrollTo(0, y);
}

async function handleAccountDetailsSubmit(form) {
  const fd = new FormData(form);
  const errEl = form.querySelector('[data-form-error]');
  const btn = form.querySelector('button[type="submit"]');
  showFormError(errEl, '');
  const username = String(fd.get('username') || '').trim().toLowerCase();
  const email = String(fd.get('email') || '').trim();
  const currentPassword = String(fd.get('currentPassword') || '');
  if (!currentPassword) return showFormError(errEl, 'Confirm the change with your current password.');
  const sameUser = username === state.user.username.toLowerCase();
  const sameMail = email.toLowerCase() === state.user.email.toLowerCase();
  if (sameUser && sameMail) return showFormError(errEl, 'Nothing changed yet. Edit your username or email first.');
  setLoading(btn, true);
  try {
    const res = await api('/api/account', { method: 'PATCH', body: { username, email, currentPassword } });
    if (res.user) state.user = res.user;
    toast('Account details saved.', 'success');
    const y = window.scrollY;
    await renderDashboard('account', { fresh: false });
    window.scrollTo(0, y);
  } catch (err) {
    setLoading(btn, false);
    showFormError(errEl, err?.message || 'Could not update your account.');
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 450);
  }
}

async function handleAccountPasswordSubmit(form) {
  const fd = new FormData(form);
  const errEl = form.querySelector('[data-form-error]');
  const btn = form.querySelector('button[type="submit"]');
  showFormError(errEl, '');
  const currentPassword = String(fd.get('currentPassword') || '');
  const newPassword = String(fd.get('newPassword') || '');
  const confirmPassword = String(fd.get('confirmPassword') || '');
  if (!currentPassword) return showFormError(errEl, 'Enter your current password.');
  if (newPassword.length < 8) return showFormError(errEl, 'Your new password needs at least 8 characters.');
  if (newPassword !== confirmPassword) return showFormError(errEl, 'The new passwords do not match.');
  if (newPassword === currentPassword) return showFormError(errEl, 'Choose a new password that is different from the current one.');
  setLoading(btn, true);
  try {
    const res = await api('/api/account', { method: 'PATCH', body: { currentPassword, newPassword } });
    form.reset();
    setLoading(btn, false);
    showFormError(errEl, '');
    toast(res?.message || 'Password updated. Other devices were signed out.', 'success');
  } catch (err) {
    setLoading(btn, false);
    showFormError(errEl, err?.message || 'Could not update your password.');
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 450);
  }
}

async function handleDeleteAccountSubmit(form) {
  const fd = new FormData(form);
  const errEl = form.querySelector('[data-form-error]');
  const btn = form.querySelector('button[type="submit"]');
  showFormError(errEl, '');
  const password = String(fd.get('password') || '');
  if (!password) return showFormError(errEl, 'Enter your password to confirm.');
  setLoading(btn, true);
  try {
    await api('/api/account', { method: 'DELETE', body: { password } });
    state.user = null; state.draft = null; state.dirty = false; state.saving = false;
    state.analytics = null; state.breakdown = null; state.ownerUsers = null;
    closeModalInstantSilent();
    toast('Your account and profile were deleted.', 'info');
    await navigate('/', { replace: true, force: true });
  } catch (err) {
    setLoading(btn, false);
    showFormError(errEl, err?.message || 'Could not delete your account.');
  }
}

/* ---------- 8. Routing, global events and boot ---------- */
const BASE_TITLE = 'DEADLY — Your identity. Your space.';

function renderApp(html) {
  const root = app();
  if (!root) return;
  root.innerHTML = html;
  root.classList.remove('page-in');
  void root.offsetWidth;
  root.classList.add('page-in');
}

function parseRoute() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { name: 'landing' };
  if (path === '/login') return { name: 'landing', auth: 'login' };
  if (path === '/register') return { name: 'landing', auth: 'register' };
  if (path === '/dashboard') return { name: 'dashboard', section: 'overview', redirect: '/dashboard/overview' };
  if (path.startsWith('/dashboard/')) {
    const section = path.slice('/dashboard/'.length);
    return DASH_SECTIONS.includes(section) ? { name: 'dashboard', section } : { name: 'dashboard', section: 'overview', redirect: '/dashboard/overview' };
  }
  if (path.indexOf('/', 1) === -1) {
    let username = '';
    try { username = decodeURIComponent(path.slice(1)).toLowerCase(); } catch { return { name: 'notfound' }; }
    if (/^[a-z0-9_]{3,20}$/.test(username)) return { name: 'profile', username };
  }
  return { name: 'notfound' };
}

async function renderRoute() {
  cleanupPage();
  state.currentProfile = null;
  closeMobileMenu();
  closeDashMenu();
  const route = parseRoute();
  state.route = route;

  if (route.auth && state.user) {
    await navigate('/dashboard/overview', { replace: true, force: true });
    return;
  }

  if (route.name === 'landing') {
    document.title = BASE_TITLE;
    renderApp(landingHTML());
    window.scrollTo(0, 0);
    initLanding();
    if (route.auth) openAuthModal(route.auth);
    return;
  }

  if (route.name === 'dashboard') {
    if (!state.user) {
      history.replaceState({}, '', '/login');
      state.route = { name: 'landing', auth: 'login' };
      document.title = BASE_TITLE;
      renderApp(landingHTML());
      window.scrollTo(0, 0);
      initLanding();
      openAuthModal('login');
      toast('Log in to open your dashboard.', 'info');
      return;
    }
    if (!state.draft) state.draft = clone(state.user.profile);
    if (route.redirect) {
      history.replaceState({}, '', route.redirect);
      route.section = 'overview';
      state.route = route;
    }
    if (route.section === 'owner' && !isOwnerUser()) {
      history.replaceState({}, '', '/dashboard/overview');
      route.section = 'overview';
      state.route = route;
      toast('Badge Control is only available to the owner account.', 'error');
    }
    document.title = `${SECTION_META[route.section] || 'Overview'} — DEADLY Dashboard`;
    window.scrollTo(0, 0);
    await renderDashboard(route.section, { fresh: true });
    return;
  }

  if (route.name === 'profile') {
    const username = route.username;
    document.title = `@${username} — DEADLY`;
    renderApp(loaderHTML(`Opening @${username}`));
    window.scrollTo(0, 0);
    try {
      const res = await api(`/api/profiles/${encodeURIComponent(username)}`);
      if (state.route.name !== 'profile' || state.route.username !== username) return;
      const data = res.profile;
      state.currentProfile = data;
      const isOwner = Boolean(state.user && state.user.username.toLowerCase() === username);
      document.title = `${data.profile?.displayName || data.username} (@${data.username}) — DEADLY`;
      renderApp(profileMarkup(data, { isOwner }));
      initProfilePage(app(), data);
    } catch (err) {
      if (state.route.name !== 'profile' || state.route.username !== username) return;
      if (err instanceof ApiError && err.status === 404) {
        document.title = `@${username} is unclaimed — DEADLY`;
        renderApp(notFoundHTML({ type: 'profile', username }));
      } else {
        document.title = 'Connection lost — DEADLY';
        renderApp(serverErrorHTML(err));
      }
    }
    return;
  }

  document.title = 'Page not found — DEADLY';
  renderApp(notFoundHTML({ type: 'generic' }));
  window.scrollTo(0, 0);
}

async function navigate(path, { replace = false, force = false } = {}) {
  if (!path) return;
  if (!force && state.user && state.dirty && state.route.name === 'dashboard' && !path.startsWith('/dashboard')) {
    const current = `/dashboard/${state.route.section}`;
    openConfirm({
      eyebrow: 'UNSAVED CHANGES',
      title: 'Leave before <em>publishing?</em>',
      text: 'Your draft has changes that are not live yet. Leaving this page discards them.',
      confirmLabel: 'Discard and leave', cancelLabel: 'Keep editing', danger: true,
      onConfirm: async () => { state.dirty = false; await navigate(path, { replace, force: true }); },
      onCancel: () => { if (location.pathname !== current) history.pushState({}, '', current); },
    });
    return;
  }
  closeMobileMenu();
  closeDashMenu();
  if (replace) history.replaceState({}, '', path);
  else if (`${location.pathname}${location.search}` !== path) history.pushState({}, '', path);
  await renderRoute();
}

function trapFocus(e) {
  const root = $('.preview-shell', modalRoot()) || $('.modal-panel', modalRoot());
  if (!root) return;
  const focusables = $$('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', root).filter((el) => el.getClientRects().length > 0);
  if (!focusables.length) { e.preventDefault(); root.focus?.({ preventScroll: true }); return; }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || !root.contains(active)) { e.preventDefault(); last.focus({ preventScroll: true }); }
  } else if (active === last || !root.contains(active)) {
    e.preventDefault(); first.focus({ preventScroll: true });
  }
}

function bindEvents() {
  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    if (target.closest('[data-close-modal]')) { e.preventDefault(); closeModal(); return; }
    if (target.closest('[data-confirm-action]')) { e.preventDefault(); handleConfirmAction(); return; }

    const socialEl = target.closest('[data-social-click]');
    if (socialEl && state.route.name === 'profile') trackSocialClick(socialEl.dataset.socialClick);

    const scrollEl = target.closest('[data-scroll]');
    if (scrollEl) {
      e.preventDefault();
      closeMobileMenu();
      const id = scrollEl.dataset.scroll;
      if (state.route.name === 'landing') scrollToSection(id);
      else { state.pendingScroll = id; navigate('/', { force: true }); }
      return;
    }

    const linkEl = target.closest('a[data-link]');
    if (linkEl) {
      const href = linkEl.getAttribute('href');
      const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
      if (href && !modified && !linkEl.target) { e.preventDefault(); navigate(href); }
      return;
    }

    const authEl = target.closest('[data-auth]');
    if (authEl) {
      e.preventDefault();
      closeMobileMenu();
      openAuthModal(authEl.dataset.auth === 'register' ? 'register' : 'login', { prefillUsername: authEl.dataset.prefillUsername || '' });
      return;
    }

    const switchEl = target.closest('[data-auth-switch]');
    if (switchEl) {
      e.preventDefault();
      const mode = switchEl.dataset.authSwitch === 'register' ? 'register' : 'login';
      let prefill = '';
      if (mode === 'register') {
        const typed = ($('#auth-identifier')?.value || '').trim().toLowerCase();
        if (/^[a-z0-9_]{0,20}$/.test(typed)) prefill = typed;
      }
      openAuthModal(mode, { prefillUsername: prefill });
      return;
    }

    const choiceEl = target.closest('[data-choice]');
    if (choiceEl) {
      if (state.route.name === 'dashboard' && state.draft) { e.preventDefault(); applyChoice(choiceEl.dataset.choice, choiceEl.dataset.value); }
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (actionEl) {
      handleAction(actionEl, e).catch((err) => toast(err?.message || 'Something went wrong. Try again.', 'error'));
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement)) return;
    if (el.matches('[data-bind]') && el.type !== 'file' && el.type !== 'checkbox') handleBoundField(el);
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement)) return;
    if (el.matches('input[type="file"][data-upload]')) {
      handleFileInput(el).catch((err) => toast(err?.message || 'Upload failed. Try a different file.', 'error'));
      return;
    }
    if (el.matches('[data-bind]') && (el.type === 'checkbox' || el.tagName === 'SELECT')) handleBoundField(el);
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'auth-form') { e.preventDefault(); handleAuthSubmit(form); }
    else if (form.id === 'music-link-form') { e.preventDefault(); handleMusicLinkSubmit(form); }
    else if (form.id === 'account-details-form') { e.preventDefault(); handleAccountDetailsSubmit(form); }
    else if (form.id === 'account-password-form') { e.preventDefault(); handleAccountPasswordSubmit(form); }
    else if (form.id === 'delete-account-form') { e.preventDefault(); handleDeleteAccountSubmit(form); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.modal) { e.preventDefault(); closeModal(); return; }
      if (document.body.classList.contains('dash-menu-open')) { closeDashMenu(); return; }
      if ($('#mobile-menu.is-open')) { closeMobileMenu(); $('[data-action="open-menu"]')?.focus({ preventScroll: true }); }
      return;
    }
    if (e.key === 'Tab' && state.modal) trapFocus(e);
  });

  window.addEventListener('popstate', async () => {
    if (state.user && state.dirty && state.route.name === 'dashboard' && !location.pathname.startsWith('/dashboard')) {
      const backTo = `/dashboard/${state.route.section}`;
      openConfirm({
        eyebrow: 'UNSAVED CHANGES',
        title: 'Leave before <em>publishing?</em>',
        text: 'Your draft has changes that are not live yet. Going back discards them.',
        confirmLabel: 'Discard and leave', cancelLabel: 'Keep editing', danger: true,
        onConfirm: async () => { state.dirty = false; await renderRoute(); },
        onCancel: () => { history.pushState({}, '', backTo); },
      });
      return;
    }
    await renderRoute();
  });

  window.addEventListener('beforeunload', (e) => {
    if (state.user && state.dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.matches('[data-avatar-img]')) {
      const span = document.createElement('span');
      span.className = `${img.className} p-avatar-fallback`;
      span.textContent = initials(img.alt.replace(/\s+profile picture$/i, ''));
      img.replaceWith(span);
    } else if (img.dataset.fallback && img.dataset.fallbackApplied !== '1') {
      img.dataset.fallbackApplied = '1';
      img.src = img.dataset.fallback;
    }
  }, true);

  document.addEventListener('pointermove', (e) => {
    const el = e.target instanceof Element ? e.target.closest('[data-spotlight]') : null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
    el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
  }, { passive: true });
}

function finishBoot() {
  document.body.classList.add('is-ready');
  setTimeout(() => { document.getElementById('boot')?.remove(); }, 800);
}

async function boot() {
  bindEvents();
  let data;
  try {
    data = await api('/api/bootstrap');
  } catch (err) {
    state.route = { name: 'error' };
    renderApp(serverErrorHTML(err));
    document.title = 'Connection lost — DEADLY';
    finishBoot();
    return;
  }
  state.catalog = data.catalog || state.catalog;
  state.user = data.user || null;
  if (state.user) state.draft = clone(state.user.profile);
  state.booted = true;
  try {
    await renderRoute();
  } catch (err) {
    console.error('[DEADLY] Route render failed:', err);
    renderApp(serverErrorHTML(err));
  }
  finishBoot();
}

boot();
