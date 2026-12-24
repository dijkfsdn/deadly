import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(SERVER_DIR, '..');
export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(SERVER_DIR, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const DB_FILE = path.join(DATA_DIR, 'db.json');
export const ASSETS_DIR = path.join(ROOT_DIR, 'assets');

const parsedPort = Number(process.env.PORT);
export const PORT = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 3000;
export const HOST = process.env.HOST || '0.0.0.0';
export const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';
export const TRUST_PROXY = process.env.TRUST_PROXY === 'true';

export const SESSION_COOKIE = 'deadly_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
export const VIEW_DEDUPE_MS = 1000 * 60 * 60 * 6; // one counted view per visitor/profile per 6 hours

export const PLATFORMS = ['discord', 'youtube', 'tiktok', 'instagram', 'x', 'github', 'spotify', 'twitch'];

export const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'root', 'support', 'official', 'deadly', 'api', 'dashboard', 'login',
  'register', 'logout', 'settings', 'account', 'profile', 'profiles', 'explore', 'features', 'sound',
  'music', 'assets', 'uploads', 'static', 'public', 'null', 'undefined', 'terms', 'privacy', 'about',
  'help', 'docs', 'developer', 'developers', 'blog', 'pricing', 'premium', 'verified', 'badges',
  'analytics', 'u', 'www', 'mail', 'auth', 'signup', 'signin', 'new', 'edit', 'me', 'you', 'yourname',
  'username', 'index', 'home', 'profile', 'app', 'cdn', 'status', 'ceo', 'owner',
]);

export const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const FONTS = ['grotesk', 'serif', 'mono', 'display', 'inter', 'playfair', 'anton'];
export const LAYOUTS = ['spotlight', 'editorial', 'split', 'minimal'];
export const ANIMATIONS = ['rise', 'fade', 'blur', 'none'];
export const CURSORS = ['default', 'dot', 'ring', 'crosshair'];
export const BACKGROUND_TYPES = ['none', 'image', 'video'];

export const BADGES = [
  {
    id: 'og',
    name: 'OG Member',
    description: 'One of the first 100 identities to claim a place on DEADLY.',
    how: 'Claimed automatically by the first 100 accounts.',
    auto: true,
  },
  {
    id: 'early',
    name: 'Early Supporter',
    description: 'Joined during the founding season of the platform.',
    how: 'Claimed automatically by the first 500 accounts.',
    auto: true,
  },
  {
    id: 'active',
    name: 'Active Member',
    description: 'Built a complete profile with a bio, avatar, background and three or more links.',
    how: 'Complete those four profile parts, then publish your profile.',
    auto: true,
  },
  {
    id: 'verified',
    name: 'Verified',
    description: 'Confirmed by the DEADLY team as a notable identity.',
    how: 'Awarded by the DEADLY team. It cannot be self-assigned.',
    auto: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Part of the Premium circle on DEADLY.',
    how: 'Awarded by the DEADLY team. It cannot be self-assigned.',
    auto: false,
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'A builder who shapes DEADLY with code, integrations or tools.',
    how: 'Awarded to developers and API partners by the DEADLY team.',
    auto: false,
  },
];

export const LIBRARY_TRACKS = [
  {
    id: 'lib-nocturne',
    title: 'Nocturne No. 9',
    artist: 'VELVET STATIC',
    url: '/assets/music/nocturne-no-9.wav',
    artwork: '/assets/images/cover-nocturne.svg',
    builtin: true,
  },
  {
    id: 'lib-glass',
    title: 'Glass Cathedral',
    artist: 'NULL SISTER',
    url: '/assets/music/glass-cathedral.wav',
    artwork: '/assets/images/cover-glass.svg',
    builtin: true,
  },
  {
    id: 'lib-bloom',
    title: 'Static Bloom',
    artist: 'LOW TIDE',
    url: '/assets/music/static-bloom.wav',
    artwork: '/assets/images/cover-bloom.svg',
    builtin: true,
  },
];

export const MAX_TRACKS = 6;
export const MAX_DISPLAYED_BADGES = 4;

export function defaultAppearance() {
  return {
    backgroundType: 'none',
    backgroundUrl: '',
    accent: '#ffffff',
    surface: '#0a0a0a',
    blur: 10,
    glow: 30,
    panelOpacity: 0.6,
    grain: true,
    font: 'grotesk',
    layout: 'spotlight',
    animation: 'rise',
    cursor: 'default',
  };
}

export function defaultProfile(username) {
  const track = LIBRARY_TRACKS[0];
  return {
    displayName: username,
    bio: '',
    status: '',
    location: '',
    discord: '',
    avatar: '',
    banner: '',
    appearance: defaultAppearance(),
    socials: {},
    music: {
      tracks: [{ ...track }],
      volume: 65,
      autoplay: false,
      loop: true,
    },
    displayedBadges: [],
  };
}
