import type {
  AccessPolicy,
  AccessTierId,
  BookChapter,
  TrackId,
  WorkbenchMeta,
} from '../types/studio';

export const GITHUB_UNLOCK_URL = 'https://github.com/stdhacker/Cyber-Tutor';

export const ACCESS_POLICIES: Record<AccessTierId, AccessPolicy> = {
  full: {
    tierId: 'full',
    badge: 'FULL ACCESS',
    label: 'Full Master Access',
    summary: 'All 7 Books (321 ch), All 26 Labs, AI Tutor & Neural Audio Teacher unlocked.',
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
  preview: {
    tierId: 'preview',
    badge: 'PREVIEW • 6147',
    label: 'Preview Mode (All Books • Vol 1 Sample)',
    summary: 'All 7 Books visible: Volume 1 (first 3 chapters + 1 Lab per book) + AI Tutor & Voice Teacher.',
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
    allowedVolumesByTrack: {
      networking: ['vol1'],
      linux: ['part0'],
      windows: ['part0'],
      python: ['part1'],
      'c-lang': ['part1'],
      excel: ['part1'],
      english: ['vol1'],
    },
    maxChaptersPerVolume: 3,
    unlockedWorkbenches: [
      'net-topology',
      'linux-terminal',
      'win-cli-reg',
      'python-sec',
      'c-memory',
      'excel-lab',
      'eng-coach-lab',
    ],
  },
};

const DIGEST_TO_TIER: Record<string, AccessTierId> = {
  '36f2ab9285466a98177e2b1493e484a7b8500f15e43ff61210317fb63bdb8a12': 'full',
  '219c01d1e6dc4a1945e53f8f77ff0e96ec376cc4c5a0e351f7cb0ce38cd8da13': 'preview',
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

/**
 * Checks whether a specific chapter is unlocked under the active passcode policy.
 * Locked chapters remain visible in lists so users can see the full syllabus,
 * while clicking them triggers the GitHub unlock prompt.
 */
export function isChapterUnlocked(
  chapter: BookChapter,
  policy: AccessPolicy,
  allChapters: BookChapter[]
): boolean {
  if (!isVolumeAllowed(chapter.trackId, chapter.volumeId, policy)) return false;
  if (!policy.maxChaptersPerVolume) return true;
  let indexInVolume = 0;
  for (const ch of allChapters) {
    if (ch.trackId === chapter.trackId && ch.volumeId === chapter.volumeId) {
      if (ch.id === chapter.id) {
        return indexInVolume < policy.maxChaptersPerVolume;
      }
      indexInVolume++;
    }
  }
  return false;
}

export function isWorkbenchAllowed(wb: WorkbenchMeta, policy: AccessPolicy): boolean {
  if (!isTrackAllowed(wb.trackId, policy)) return false;
  if (policy.unlockedWorkbenches) {
    return policy.unlockedWorkbenches.includes(wb.id);
  }
  const volWhitelist = policy.allowedVolumesByTrack?.[wb.trackId];
  if (!volWhitelist || volWhitelist.length === 0) return true;
  if (!wb.volumeIds || wb.volumeIds.length === 0) return true;
  return wb.volumeIds.some((v) => volWhitelist.includes(v));
}
