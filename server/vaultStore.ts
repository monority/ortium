import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createSeedStars } from './seedStars.ts';
import {
  AUTO_HIDE_REPORTS,
  getNextUtcMidnightIso,
  getUtcDateKey,
  MAX_STORED_STARS,
  MAX_VISIBLE_STARS,
  randomVaultPosition,
  type CreateStarParams,
  type CreateStarResult,
  type DailyClaimStatus,
  type IVaultStore,
} from './storeTypes.ts';
import type { StoredVaultStar, VaultStoreData } from './types.ts';

export { getNextUtcMidnightIso };

const STORE_VERSION = 2;

function pruneExpiredClaims(claims: Record<string, string>, todayKey: string): Record<string, string> {
  const pruned: Record<string, string> = {};
  for (const [key, value] of Object.entries(claims)) {
    if (key.endsWith(`:${todayKey}`)) pruned[key] = value;
  }
  return pruned;
}

function capStoredStars(stars: StoredVaultStar[]): StoredVaultStar[] {
  if (stars.length <= MAX_STORED_STARS) return stars;
  const seeds = stars.filter((s) => s.isSeed);
  const userStars = stars
    .filter((s) => !s.isSeed && !s.hidden)
    .slice(0, Math.max(0, MAX_STORED_STARS - seeds.length));
  return [...userStars, ...seeds];
}

export class VaultStore implements IVaultStore {
  readonly backend = 'json' as const;
  private readonly filePath: string;
  private data: VaultStoreData;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir: string) {
    this.filePath = path.join(dataDir, 'vault-stars.json');
    this.data = this.loadInitial();
  }

  private loadInitial(): VaultStoreData {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as Partial<VaultStoreData>;
        if (parsed.version === STORE_VERSION && Array.isArray(parsed.stars) && parsed.stars.length > 0) {
          const rawClaims = parsed.dailyClaims && typeof parsed.dailyClaims === 'object' ? parsed.dailyClaims : {};
          return {
            version: STORE_VERSION,
            stars: capStoredStars(parsed.stars),
            dailyClaims: pruneExpiredClaims(rawClaims, getUtcDateKey()),
          };
        }
      }
    } catch {
      // Rebuild cleanly on schema bump or malformed cache
    }
    const fresh: VaultStoreData = {
      version: STORE_VERSION,
      stars: createSeedStars(),
      dailyClaims: {},
    };
    this.scheduleSave(fresh);
    return fresh;
  }

  private scheduleSave(snapshot = this.data): void {
    const serialized = JSON.stringify(snapshot, null, 2);
    const tmpPath = `${this.filePath}.tmp`;
    const dir = path.dirname(this.filePath);

    this.writeQueue = this.writeQueue
      .then(async () => {
        await fs.promises.mkdir(dir, { recursive: true });
        await fs.promises.writeFile(tmpPath, serialized, 'utf-8');
        await fs.promises.rename(tmpPath, this.filePath);
      })
      .catch((err) => {
        console.error('Failed to persist Vault store:', err);
      });
  }

  flush(): Promise<void> {
    return this.writeQueue;
  }

  async getTodayClaim(observerHash: string): Promise<DailyClaimStatus> {
    const claimKey = `${observerHash}:${getUtcDateKey()}`;
    if (!(claimKey in this.data.dailyClaims)) {
      return { claimed: false, todayStarId: null };
    }
    const starId = this.data.dailyClaims[claimKey];
    const stillExists = Boolean(starId && this.data.stars.some((s) => s.id === starId && !s.hidden));
    return { claimed: true, todayStarId: stillExists ? starId : null };
  }

  async listVisibleStars(requestedStarId?: string): Promise<StoredVaultStar[]> {
    const visible = this.data.stars.filter((s) => !s.hidden).slice(0, MAX_VISIBLE_STARS);
    if (requestedStarId && !visible.some((s) => s.id === requestedStarId)) {
      const archived = this.data.stars.find((s) => s.id === requestedStarId && !s.hidden);
      if (archived) visible.unshift(archived);
    }
    return visible;
  }

  async createStar(params: CreateStarParams): Promise<CreateStarResult> {
    const todayKey = getUtcDateKey();
    const claimKey = `${params.observerHash}:${todayKey}`;
    if (claimKey in this.data.dailyClaims) {
      return { quotaReached: true, existingId: this.data.dailyClaims[claimKey] || null };
    }

    const pos = randomVaultPosition();
    const nowIso = new Date().toISOString();
    const star: StoredVaultStar = {
      id: `star-${crypto.randomBytes(5).toString('hex')}`,
      title: params.title,
      message: params.message,
      spectralClass: params.spectralClass,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      createdAt: nowIso,
      lastVisitedAt: nowIso,
      visitCount: 1,
      authorHash: params.observerHash,
      reportHashes: [],
      hidden: false,
    };

    this.data.stars = capStoredStars([star, ...this.data.stars]);
    this.data.dailyClaims = pruneExpiredClaims(this.data.dailyClaims, todayKey);
    this.data.dailyClaims[claimKey] = star.id;
    this.scheduleSave();
    return { star };
  }

  async resonate(id: string): Promise<StoredVaultStar | null> {
    const target = this.data.stars.find((s) => s.id === id && !s.hidden);
    if (!target) return null;
    target.visitCount += 1;
    target.lastVisitedAt = new Date().toISOString();
    this.scheduleSave();
    return target;
  }

  async report(id: string, reporterHash: string): Promise<{ found: boolean; hidden: boolean }> {
    const target = this.data.stars.find((s) => s.id === id && !s.hidden);
    if (!target) return { found: false, hidden: false };
    if (!target.reportHashes.includes(reporterHash)) {
      target.reportHashes.push(reporterHash);
      if (target.reportHashes.length >= AUTO_HIDE_REPORTS && !target.isSeed) {
        target.hidden = true;
      }
      this.scheduleSave();
    }
    return { found: true, hidden: target.hidden };
  }

  async deleteOwnStar(id: string, observerHash: string): Promise<'deleted' | 'forbidden' | 'not_found'> {
    const idx = this.data.stars.findIndex((s) => s.id === id);
    if (idx === -1) return 'not_found';
    const target = this.data.stars[idx];
    if (!target.authorHash || target.authorHash !== observerHash || target.isSeed) {
      return 'forbidden';
    }
    this.data.stars.splice(idx, 1);
    this.scheduleSave();
    return 'deleted';
  }
}
