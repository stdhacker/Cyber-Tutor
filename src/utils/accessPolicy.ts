import type {
  AccessPolicy,
  AccessTierId,
  BookChapter,
  TrackId,
  WorkbenchMeta,
} from '../types/studio';

export const ACCESS_POLICIES: Record<AccessTierId, AccessPolicy> = {
  full: {
    tierId: 'full',
    badge: 'FULL ACCESS',
    label: 'Full Master Access',
    summary: 'All Books, Labs, AI Tutor (Book + English + WWW) & Voice Teacher enabled.',
    allowAi: true,
    allowEnglishAi: true,
    allowSpeech: true,
    allowedTracks: [
      'networking',
      'linux',
      'windows',
      'python',
      'c-lang',
      'excel',
      'english',
      'roadmap',
    ],
  },
  'no-english': {
    tierId: 'no-english',
    badge: 'TECH ONLY',
    label: 'No English Access',
    summary: 'All Technical Books & Labs + Tech AI + Audio enabled. English Course & English AI disabled.',
    allowAi: true,
    allowEnglishAi: false,
    allowSpeech: true,
    allowedTracks: ['networking', 'linux', 'windows', 'python', 'c-lang', 'excel', 'roadmap'],
  },
  'no-speech': {
    tierId: 'no-speech',
    badge: 'SILENT MODE',
    label: 'Speech Disabled',
    summary: 'All Books, Labs & AI Tutor enabled. Voice / Speech playback disabled.',
    allowAi: true,
    allowEnglishAi: true,
    allowSpeech: false,
    allowedTracks: [
      'networking',
      'linux',
      'windows',
      'python',
      'c-lang',
      'excel',
      'english',
      'roadmap',
    ],
  },
  'no-ai-no-speech': {
    tierId: 'no-ai-no-speech',
    badge: 'BOOKS + LABS',
    label: 'No AI & No Speech',
    summary: 'All Books, Interactive Labs, Mock Tests & Samjho enabled. AI Tutor & Speech disabled.',
    allowAi: false,
    allowEnglishAi: false,
    allowSpeech: false,
    allowedTracks: [
      'networking',
      'linux',
      'windows',
      'python',
      'c-lang',
      'excel',
      'english',
      'roadmap',
    ],
  },
  'net12-english': {
    tierId: 'net12-english',
    badge: 'NET 1-2 + ENG',
    label: 'Networking Vol 1–2 + English',
    summary: 'Networking Vol 1 & 2 + English Course + AI Tutor + Speech enabled. Windows/Linux/Coding/Vol 3–4 disabled.',
    allowAi: true,
    allowEnglishAi: true,
    allowSpeech: true,
    allowedTracks: ['networking', 'english'],
    allowedVolumesByTrack: {
      networking: ['vol1', 'vol2'],
    },
  },
};

const DIGEST_TO_TIER: Record<string, AccessTierId> = {
  '36f2ab9285466a98177e2b1493e484a7b8500f15e43ff61210317fb63bdb8a12': 'full',
  '756da8e93e9e2c5e3e7aa06bf3e39385ac5865bc29e78c67482e7ea6e21b7a7d': 'no-english',
  'a4eb08af6782b34d54c2044d2fefb4c0155bcfde573ee6fa3a7a27fc740dc11d': 'no-speech',
  '5a840ebfffdbb299f4fff52f25544077f36ea563f590936a8b0dc5d5151b6ddf': 'no-ai-no-speech',
  '219c01d1e6dc4a1945e53f8f77ff0e96ec376cc4c5a0e351f7cb0ce38cd8da13': 'net12-english',
};

export function resolveAccessPolicyByDigest(hexDigest: string): AccessPolicy | null {
  const tierId = DIGEST_TO_TIER[hexDigest.toLowerCase()];
  return tierId ? ACCESS_POLICIES[tierId] : null;
}

export function isTrackAllowed(trackId: TrackId, policy: AccessPolicy): boolean {
  return policy.allowedTracks.includes(trackId);
}

export function isVolumeAllowed(trackId: TrackId, volumeId: string, policy: AccessPolicy): boolean {
  if (!isTrackAllowed(trackId, policy)) return false;
  const volWhitelist = policy.allowedVolumesByTrack?.[trackId];
  if (!volWhitelist || volWhitelist.length === 0) return true;
  return volWhitelist.includes(volumeId);
}

export function isChapterAllowed(chapter: BookChapter, policy: AccessPolicy): boolean {
  return isVolumeAllowed(chapter.trackId, chapter.volumeId, policy);
}

export function isWorkbenchAllowed(wb: WorkbenchMeta, policy: AccessPolicy): boolean {
  if (!isTrackAllowed(wb.trackId, policy)) return false;
  const volWhitelist = policy.allowedVolumesByTrack?.[wb.trackId];
  if (!volWhitelist || volWhitelist.length === 0) return true;
  if (!wb.volumeIds || wb.volumeIds.length === 0) return true;
  return wb.volumeIds.some((v) => volWhitelist.includes(v));
}
