import type { SpectralKey, StoredVaultStar } from './types.ts';

export const MAX_VISIBLE_STARS = 250;
export const MAX_STORED_STARS = 1000;
export const AUTO_HIDE_REPORTS = 3;

export interface DailyClaimStatus {
  claimed: boolean;
  todayStarId: string | null;
}

export interface CreateStarParams {
  title: string;
  message: string;
  spectralClass: SpectralKey;
  observerHash: string;
  originRegion?: string | null;
}

export interface CreateStarResult {
  star?: StoredVaultStar;
  existingId?: string | null;
  quotaReached?: boolean;
}

export interface IVaultStore {
  readonly backend: 'turso' | 'json';
  getTodayClaim(observerHash: string): Promise<DailyClaimStatus>;
  listVisibleStars(requestedStarId?: string): Promise<StoredVaultStar[]>;
  createStar(params: CreateStarParams): Promise<CreateStarResult>;
  resonate(id: string): Promise<StoredVaultStar | null>;
  report(id: string, reporterHash: string): Promise<{ found: boolean; hidden: boolean }>;
  deleteOwnStar(id: string, observerHash: string): Promise<'deleted' | 'forbidden' | 'not_found'>;
  flush(): Promise<void>;
}

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getNextUtcMidnightIso(): string {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0),
  ).toISOString();
}

export function randomVaultPosition(): { x: number; y: number; z: number } {
  const theta = 2 * Math.PI * Math.random();
  const phi = Math.acos(2 * Math.random() - 1);
  const r = 52 + Math.random() * 92;
  return {
    x: Number((r * Math.sin(phi) * Math.cos(theta)).toFixed(2)),
    y: Number((r * Math.cos(phi) * 0.6).toFixed(2)),
    z: Number((r * Math.sin(phi) * Math.sin(theta)).toFixed(2)),
  };
}
