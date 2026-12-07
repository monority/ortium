import type { SpectralKey, StoredVaultStar } from './types.ts';

interface SeedTemplate {
  title: string;
  message: string;
  spectralClass: SpectralKey;
  hoursAgoCreated: number;
  hoursAgoVisited: number;
  visitCount: number;
}

const ENGLISH_SEEDS: SeedTemplate[] = [
  {
    title: 'Midnight Platform',
    message: 'I still keep the train ticket from the night I decided to start my entire life over.',
    spectralClass: 'G',
    hoursAgoCreated: 18,
    hoursAgoVisited: 1.4,
    visitCount: 16,
  },
  {
    title: 'Winter Harbor',
    message: 'Nobody knows I listen to Atlantic rain recordings whenever I need to quiet my thoughts.',
    spectralClass: 'O',
    hoursAgoCreated: 30,
    hoursAgoVisited: 3.5,
    visitCount: 11,
  },
  {
    title: 'Unsent Apology',
    message: 'I wrote three pages to apologize in 2023. They are still folded inside a grey notebook.',
    spectralClass: 'K',
    hoursAgoCreated: 62,
    hoursAgoVisited: 36,
    visitCount: 4,
  },
  {
    title: 'First Rings',
    message: 'Seeing Saturn through a borrowed backyard telescope taught me the true scale of silence.',
    spectralClass: 'A',
    hoursAgoCreated: 12,
    hoursAgoVisited: 0.7,
    visitCount: 23,
  },
  {
    title: 'Heading 270',
    message: 'I still cannot tell if I am looking for a new city or simply a slower version of my days.',
    spectralClass: 'M',
    hoursAgoCreated: 98,
    hoursAgoVisited: 74,
    visitCount: 2,
  },
  {
    title: '2 AM Workshop',
    message: 'I build my cleanest work at two in the morning when the whole street is asleep.',
    spectralClass: 'O',
    hoursAgoCreated: 8,
    hoursAgoVisited: 0.5,
    visitCount: 19,
  },
  {
    title: 'Borrowed Light',
    message: 'What matters about a trace is not that it lasts forever, only that someone crosses it once.',
    spectralClass: 'A',
    hoursAgoCreated: 44,
    hoursAgoVisited: 6,
    visitCount: 12,
  },
  {
    title: 'Last Stair',
    message: 'I left a tiny pencil sketch under the bottom stair before handing back my apartment keys.',
    spectralClass: 'G',
    hoursAgoCreated: 112,
    hoursAgoVisited: 84,
    visitCount: 3,
  },
  {
    title: 'Low Frequency',
    message: 'Sometimes I pretend to be busy just to walk for an hour with no phone and no route.',
    spectralClass: 'K',
    hoursAgoCreated: 26,
    hoursAgoVisited: 5,
    visitCount: 13,
  },
  {
    title: 'Northern Lighthouse',
    message: 'I still dream of a stone lighthouse where the Milky Way appears with zero city glare.',
    spectralClass: 'O',
    hoursAgoCreated: 52,
    hoursAgoVisited: 14,
    visitCount: 8,
  },
  {
    title: 'Wrong Door',
    message: 'I missed the role I wanted most. Six months later, it turned out to be the greatest gift.',
    spectralClass: 'G',
    hoursAgoCreated: 74,
    hoursAgoVisited: 19,
    visitCount: 9,
  },
  {
    title: 'Slow Ember',
    message: 'I never told my grandfather how deeply his worn drafting notebooks shaped everything I make.',
    spectralClass: 'M',
    hoursAgoCreated: 140,
    hoursAgoVisited: 120,
    visitCount: 1,
  },
  {
    title: 'October Rain',
    message: 'A stranger lent me an umbrella outside the station. I never saw them again, yet I still keep it.',
    spectralClass: 'K',
    hoursAgoCreated: 38,
    hoursAgoVisited: 9,
    visitCount: 7,
  },
  {
    title: 'Fixed Point',
    message: 'Whenever life accelerates too fast, I return to that August night by the sea where nobody spoke.',
    spectralClass: 'A',
    hoursAgoCreated: 20,
    hoursAgoVisited: 2.2,
    visitCount: 15,
  },
  {
    title: 'Draft 04',
    message: 'Every piece I am proud of was born from a flawed version I finally had the courage to delete.',
    spectralClass: 'G',
    hoursAgoCreated: 14,
    hoursAgoVisited: 1.1,
    visitCount: 18,
  },
  {
    title: 'Distant Echo',
    message: 'If you found this star by chance tonight: take three seconds and drop your shoulders.',
    spectralClass: 'O',
    hoursAgoCreated: 6,
    hoursAgoVisited: 0.3,
    visitCount: 27,
  },
];

export function createSeedStars(nowMs = Date.now()): StoredVaultStar[] {
  const hourMs = 3_600_000;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  return ENGLISH_SEEDS.map((item, idx) => {
    const yNorm = 1 - ((idx + 0.5) / ENGLISH_SEEDS.length) * 2;
    const radiusAtY = Math.sqrt(Math.max(0.05, 1 - yNorm * yNorm));
    const theta = goldenAngle * idx * 2.1;
    const dist = 62 + ((idx * 23) % 78);

    const createdMs = nowMs - item.hoursAgoCreated * hourMs;
    const visitedMs = Math.max(createdMs, nowMs - item.hoursAgoVisited * hourMs);

    return {
      id: `seed-${String(idx + 1).padStart(2, '0')}`,
      title: item.title,
      message: item.message,
      spectralClass: item.spectralClass,
      x: Number((Math.cos(theta) * radiusAtY * dist).toFixed(2)),
      y: Number((yNorm * dist * 0.58).toFixed(2)),
      z: Number((Math.sin(theta) * radiusAtY * dist).toFixed(2)),
      createdAt: new Date(createdMs).toISOString(),
      lastVisitedAt: new Date(visitedMs).toISOString(),
      visitCount: item.visitCount,
      authorHash: 'seed-system',
      reportHashes: [],
      hidden: false,
      isSeed: true,
    };
  });
}
