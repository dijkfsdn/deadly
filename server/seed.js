import { randomBytes } from 'node:crypto';
import { LIBRARY_TRACKS } from './config.js';
import { hashPassword } from './lib/security.js';

/** Initial password for the seeded @ceo owner account. Override with the CEO_PASSWORD env variable. */
export const DEFAULT_CEO_PASSWORD = 'stoccaggio0509';
/** Private second-step access key for the seeded @ceo owner account. Override with the CEO_ACCESS_KEY env variable. */
export const DEFAULT_CEO_ACCESS_KEY = 'DLY-CEO-8E77-25C3-4752';

function dailySeries(series) {
  const today = new Date();
  const out = {};
  series.forEach((value, i) => {
    const offset = series.length - 1 - i;
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
    out[d.toISOString().slice(0, 10)] = value;
  });
  return out;
}

function lib(id) {
  return { ...LIBRARY_TRACKS.find((t) => t.id === id) };
}

function seedUser({ id, username, email, password = null, loginKey = null, role = 'member', createdAt, badges, displayedBadges, profile, analytics }) {
  return {
    id,
    username,
    email,
    password: hashPassword(password || randomBytes(32).toString('hex')),
    ...(loginKey ? { loginKeyHash: hashPassword(loginKey) } : {}),
    role,
    createdAt,
    updatedAt: createdAt,
    badges,
    profile,
    analytics: {
      views: analytics.views || 0,
      daily: analytics.daily ? dailySeries(analytics.daily) : {},
      clicks: analytics.clicks || {},
    },
  };
}

/**
 * First-run database.
 * - @ceo is the platform owner: role "owner", all six badges, a known initial password and a
 *   private access key requested as a second step at login (change the password from Account Settings).
 * - nova, kairo and mira are regular member accounts. They are not shown on the landing page;
 *   they exist so the owner has members to manage in Badge Control right away.
 */
export function createSeedData() {
  const users = {};
  const ceoPassword = process.env.CEO_PASSWORD || DEFAULT_CEO_PASSWORD;
  const ceoAccessKey = process.env.CEO_ACCESS_KEY || DEFAULT_CEO_ACCESS_KEY;

  users.seed_ceo = seedUser({
    id: 'seed_ceo',
    username: 'ceo',
    email: 'ceo@deadly.local',
    password: ceoPassword,
    loginKey: ceoAccessKey,
    role: 'owner',
    createdAt: '2026-01-01T00:00:00.000Z',
    badges: ['og', 'early', 'active', 'verified', 'premium', 'developer'],
    displayedBadges: ['og', 'verified', 'premium', 'developer'],
    profile: {
      displayName: 'CEO',
      bio: 'Founder of DEADLY. Building the monochrome layer.',
      status: 'Founder — building in silence',
      location: '',
      discord: '',
      avatar: '',
      banner: '',
      appearance: {
        backgroundType: 'none',
        backgroundUrl: '',
        accent: '#ffffff',
        surface: '#0a0a0a',
        blur: 10,
        glow: 36,
        panelOpacity: 0.6,
        grain: true,
        font: 'grotesk',
        layout: 'spotlight',
        animation: 'rise',
        cursor: 'ring',
      },
      socials: {},
      music: {
        tracks: [lib('lib-nocturne')],
        volume: 65,
        autoplay: false,
        loop: true,
      },
      displayedBadges: ['og', 'verified', 'premium', 'developer'],
    },
    analytics: { views: 0, daily: [], clicks: {} },
  });

  users.seed_nova = seedUser({
    id: 'seed_nova',
    username: 'nova',
    email: 'nova@showcase.deadly.invalid',
    createdAt: '2026-03-14T20:16:00.000Z',
    badges: ['og', 'verified', 'premium', 'early', 'active'],
    displayedBadges: ['og', 'verified', 'premium', 'active'],
    profile: {
      displayName: 'NOVA',
      bio: 'Digital nomad collecting quiet moments in loud cities. Designing a life that feels like a film, one frame at a time.',
      status: 'Online — building in silence',
      location: 'Tokyo, JP',
      discord: 'nova.after.dark',
      avatar: '/assets/images/avatar-nova.jpg',
      banner: '/assets/images/banner-nova.jpg',
      appearance: {
        backgroundType: 'image',
        backgroundUrl: '/assets/images/banner-nova.jpg',
        accent: '#ffffff',
        surface: '#0a0a0a',
        blur: 10,
        glow: 36,
        panelOpacity: 0.58,
        grain: true,
        font: 'grotesk',
        layout: 'spotlight',
        animation: 'rise',
        cursor: 'ring',
      },
      socials: {
        discord: 'https://discord.com/users/nova',
        youtube: 'https://youtube.com/@novaafterdark',
        tiktok: 'https://tiktok.com/@nova.after.dark',
        instagram: 'https://instagram.com/nova.after.dark',
        x: 'https://x.com/nova',
        github: 'https://github.com/nova',
        spotify: 'https://open.spotify.com/user/nova',
      },
      music: {
        tracks: [lib('lib-nocturne'), lib('lib-bloom')],
        volume: 68,
        autoplay: true,
        loop: true,
      },
      displayedBadges: ['og', 'verified', 'premium', 'active'],
    },
    analytics: {
      views: 12842,
      daily: [486, 512, 468, 603, 741, 690, 635, 588, 702, 815, 760, 694, 842, 931],
      clicks: { instagram: 342, x: 214, github: 151, spotify: 238, youtube: 96, discord: 187, tiktok: 74 },
    },
  });

  users.seed_kairo = seedUser({
    id: 'seed_kairo',
    username: 'kairo',
    email: 'kairo@showcase.deadly.invalid',
    createdAt: '2026-05-02T09:42:00.000Z',
    badges: ['og', 'developer', 'verified', 'early', 'active'],
    displayedBadges: ['developer', 'verified', 'og'],
    profile: {
      displayName: 'KAIRO',
      bio: 'Engineer by day, archivist of forgotten interfaces by night. I build tools that disappear into the work and leave only the result.',
      status: 'Shipping something new.',
      location: 'Berlin, DE',
      discord: 'kairo.dev',
      avatar: '/assets/images/avatar-kairo.jpg',
      banner: '/assets/images/banner-kairo.jpg',
      appearance: {
        backgroundType: 'image',
        backgroundUrl: '/assets/images/banner-kairo.jpg',
        accent: '#e8e8e8',
        surface: '#050505',
        blur: 5,
        glow: 18,
        panelOpacity: 0.68,
        grain: true,
        font: 'display',
        layout: 'editorial',
        animation: 'blur',
        cursor: 'crosshair',
      },
      socials: {
        discord: 'https://discord.com/users/kairo',
        youtube: 'https://youtube.com/@kairo',
        x: 'https://x.com/kairo',
        github: 'https://github.com/kairo',
        twitch: 'https://twitch.tv/kairo',
      },
      music: {
        tracks: [lib('lib-glass'), lib('lib-nocturne')],
        volume: 55,
        autoplay: true,
        loop: true,
      },
      displayedBadges: ['developer', 'verified', 'og'],
    },
    analytics: {
      views: 8467,
      daily: [262, 284, 301, 318, 355, 412, 388, 436, 470, 445, 501, 524, 566, 598],
      clicks: { github: 403, x: 156, youtube: 88, discord: 132, twitch: 71 },
    },
  });

  users.seed_mira = seedUser({
    id: 'seed_mira',
    username: 'mira',
    email: 'mira@showcase.deadly.invalid',
    createdAt: '2026-07-19T17:05:00.000Z',
    badges: ['og', 'verified', 'early', 'active'],
    displayedBadges: ['verified', 'early', 'og', 'active'],
    profile: {
      displayName: 'Mira Vale',
      bio: 'Sound designer and occasional photographer. I make quiet things for loud rooms and keep a seat warm for the tide.',
      status: 'Out of office. Into the ocean.',
      location: 'Lisbon, PT',
      discord: 'mira.wav',
      avatar: '/assets/images/avatar-mira.jpg',
      banner: '/assets/images/banner-mira.jpg',
      appearance: {
        backgroundType: 'image',
        backgroundUrl: '/assets/images/banner-mira.jpg',
        accent: '#f4f4f4',
        surface: '#0b0b0b',
        blur: 16,
        glow: 26,
        panelOpacity: 0.54,
        grain: true,
        font: 'serif',
        layout: 'split',
        animation: 'fade',
        cursor: 'dot',
      },
      socials: {
        discord: 'https://discord.com/users/mira',
        tiktok: 'https://tiktok.com/@mira.wav',
        instagram: 'https://instagram.com/mira.wav',
        github: 'https://github.com/miravale',
        spotify: 'https://open.spotify.com/user/mira.wav',
        twitch: 'https://twitch.tv/miravale',
      },
      music: {
        tracks: [lib('lib-bloom'), lib('lib-glass')],
        volume: 60,
        autoplay: false,
        loop: true,
      },
      displayedBadges: ['verified', 'early', 'og', 'active'],
    },
    analytics: {
      views: 5193,
      daily: [142, 168, 151, 189, 204, 233, 218, 247, 265, 240, 288, 302, 319, 344],
      clicks: { instagram: 198, tiktok: 121, spotify: 244, github: 67, twitch: 54, discord: 89 },
    },
  });

  return {
    meta: { version: 1, createdAt: new Date().toISOString(), seeded: true },
    users,
    sessions: {},
    uploads: {},
  };
}
