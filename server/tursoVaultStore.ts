import { createClient, type Client, type Row } from '@libsql/client';
import crypto from 'crypto';
import { createSeedStars } from './seedStars.ts';
import {
  AUTO_HIDE_REPORTS,
  getUtcDateKey,
  MAX_VISIBLE_STARS,
  randomVaultPosition,
  type CreateStarParams,
  type CreateStarResult,
  type DailyClaimStatus,
  type IVaultStore,
} from './storeTypes.ts';
import type { SpectralKey, StoredVaultStar } from './types.ts';

const READ_CACHE_TTL_MS = 25_000;

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS vault_stars (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 48),
    message TEXT NOT NULL CHECK (length(message) BETWEEN 4 AND 240),
    spectral_class TEXT NOT NULL CHECK (spectral_class IN ('O','A','G','K','M')),
    x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
    created_at TEXT NOT NULL, last_visited_at TEXT NOT NULL,
    visit_count INTEGER NOT NULL DEFAULT 1 CHECK (visit_count >= 1),
    author_hash TEXT NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0,1)),
    is_seed INTEGER NOT NULL DEFAULT 0 CHECK (is_seed IN (0,1))
  )`,
  'CREATE INDEX IF NOT EXISTS idx_vault_stars_visible ON vault_stars (hidden, created_at DESC)',
  `CREATE TABLE IF NOT EXISTS vault_star_reports (
    star_id TEXT NOT NULL REFERENCES vault_stars(id) ON DELETE CASCADE,
    reporter_hash TEXT NOT NULL, created_at TEXT NOT NULL,
    PRIMARY KEY (star_id, reporter_hash)
  )`,
  `CREATE TABLE IF NOT EXISTS vault_daily_claims (
    observer_hash TEXT NOT NULL, utc_date TEXT NOT NULL,
    star_id TEXT REFERENCES vault_stars(id) ON DELETE SET NULL,
    PRIMARY KEY (observer_hash, utc_date)
  )`,
  'CREATE INDEX IF NOT EXISTS idx_vault_daily_claims_date ON vault_daily_claims (utc_date)',
];

function rowToStar(row: Row): StoredVaultStar {
  return {
    id: String(row.id),
    title: String(row.title),
    message: String(row.message),
    spectralClass: String(row.spectral_class) as SpectralKey,
    x: Number(row.x), y: Number(row.y), z: Number(row.z),
    createdAt: String(row.created_at),
    lastVisitedAt: String(row.last_visited_at),
    visitCount: Number(row.visit_count),
    authorHash: String(row.author_hash),
    reportHashes: [],
    hidden: Number(row.hidden) === 1,
    isSeed: Number(row.is_seed) === 1,
  };
}

export class TursoVaultStore implements IVaultStore {
  readonly backend = 'turso' as const;
  private readonly client: Client;
  private readyPromise: Promise<void> | null = null;
  private listCache: { stars: StoredVaultStar[]; expiresAt: number } | null = null;

  constructor(url: string, authToken?: string) {
    this.client = createClient(authToken ? { url, authToken } : { url });
  }

  private ensureReady(): Promise<void> {
    if (!this.readyPromise) {
      this.readyPromise = this.bootstrap().catch((err) => {
        this.readyPromise = null;
        throw err;
      });
    }
    return this.readyPromise;
  }

  private async bootstrap(): Promise<void> {
    await this.client.batch(SCHEMA_STATEMENTS.map((sql) => ({ sql, args: [] })), 'write');
    const countRes = await this.client.execute('SELECT COUNT(*) AS cnt FROM vault_stars');
    if (Number(countRes.rows[0]?.cnt ?? 0) === 0) {
      const seeds = createSeedStars();
      await this.client.batch(
        seeds.map((s) => ({
          sql: `INSERT OR IGNORE INTO vault_stars
            (id, title, message, spectral_class, x, y, z, created_at, last_visited_at, visit_count, author_hash, hidden, is_seed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
          args: [s.id, s.title, s.message, s.spectralClass, s.x, s.y, s.z, s.createdAt, s.lastVisitedAt, s.visitCount, s.authorHash],
        })),
        'write',
      );
    }
  }

  async getTodayClaim(observerHash: string): Promise<DailyClaimStatus> {
    await this.ensureReady();
    const res = await this.client.execute({
      sql: 'SELECT star_id FROM vault_daily_claims WHERE observer_hash = ? AND utc_date = ?',
      args: [observerHash, getUtcDateKey()],
    });
    if (res.rows.length === 0) return { claimed: false, todayStarId: null };
    return { claimed: true, todayStarId: res.rows[0].star_id ? String(res.rows[0].star_id) : null };
  }

  async listVisibleStars(requestedStarId?: string): Promise<StoredVaultStar[]> {
    await this.ensureReady();
    const now = Date.now();
    let visible: StoredVaultStar[];
    if (this.listCache && this.listCache.expiresAt > now) {
      visible = [...this.listCache.stars];
    } else {
      const res = await this.client.execute({
        sql: 'SELECT * FROM vault_stars WHERE hidden = 0 ORDER BY is_seed ASC, created_at DESC LIMIT ?',
        args: [MAX_VISIBLE_STARS],
      });
      const fetched = res.rows.map(rowToStar);
      this.listCache = { stars: fetched, expiresAt: now + READ_CACHE_TTL_MS };
      visible = [...fetched];
    }
    if (requestedStarId && !visible.some((s) => s.id === requestedStarId)) {
      const extra = await this.client.execute({
        sql: 'SELECT * FROM vault_stars WHERE id = ? AND hidden = 0 LIMIT 1',
        args: [requestedStarId],
      });
      if (extra.rows[0]) visible.unshift(rowToStar(extra.rows[0]));
    }
    return visible;
  }

  async createStar(params: CreateStarParams): Promise<CreateStarResult> {
    await this.ensureReady();
    const todayKey = getUtcDateKey();
    const pos = randomVaultPosition();
    const nowIso = new Date().toISOString();
    const star: StoredVaultStar = {
      id: `star-${crypto.randomBytes(5).toString('hex')}`,
      title: params.title, message: params.message, spectralClass: params.spectralClass,
      x: pos.x, y: pos.y, z: pos.z, createdAt: nowIso, lastVisitedAt: nowIso,
      visitCount: 1, authorHash: params.observerHash, reportHashes: [], hidden: false, isSeed: false,
    };
    const tx = await this.client.transaction('write');
    try {
      const existing = await tx.execute({
        sql: 'SELECT star_id FROM vault_daily_claims WHERE observer_hash = ? AND utc_date = ?',
        args: [params.observerHash, todayKey],
      });
      if (existing.rows.length > 0) {
        await tx.rollback();
        return { quotaReached: true, existingId: existing.rows[0].star_id ? String(existing.rows[0].star_id) : null };
      }
      await tx.execute({
        sql: `INSERT INTO vault_stars
          (id, title, message, spectral_class, x, y, z, created_at, last_visited_at, visit_count, author_hash, hidden, is_seed)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, 0)`,
        args: [star.id, star.title, star.message, star.spectralClass, star.x, star.y, star.z, star.createdAt, star.lastVisitedAt, star.authorHash],
      });
      await tx.execute({ sql: 'INSERT INTO vault_daily_claims (observer_hash, utc_date, star_id) VALUES (?, ?, ?)', args: [params.observerHash, todayKey, star.id] });
      await tx.execute({ sql: 'DELETE FROM vault_daily_claims WHERE utc_date < ?', args: [todayKey] });
      await tx.commit();
      this.listCache = null;
      return { star };
    } catch (err) {
      await tx.rollback().catch(() => undefined);
      throw err;
    }
  }

  async resonate(id: string): Promise<StoredVaultStar | null> {
    await this.ensureReady();
    const res = await this.client.execute({
      sql: 'UPDATE vault_stars SET visit_count = visit_count + 1, last_visited_at = ? WHERE id = ? AND hidden = 0 RETURNING *',
      args: [new Date().toISOString(), id],
    });
    if (!res.rows[0]) return null;
    this.listCache = null;
    return rowToStar(res.rows[0]);
  }

  async report(id: string, reporterHash: string): Promise<{ found: boolean; hidden: boolean }> {
    await this.ensureReady();
    const foundRes = await this.client.execute({ sql: 'SELECT is_seed FROM vault_stars WHERE id = ? AND hidden = 0 LIMIT 1', args: [id] });
    if (!foundRes.rows[0]) return { found: false, hidden: false };
    const isSeed = Number(foundRes.rows[0].is_seed) === 1;
    await this.client.execute({ sql: 'INSERT OR IGNORE INTO vault_star_reports (star_id, reporter_hash, created_at) VALUES (?, ?, ?)', args: [id, reporterHash, new Date().toISOString()] });
    const countRes = await this.client.execute({ sql: 'SELECT COUNT(*) AS cnt FROM vault_star_reports WHERE star_id = ?', args: [id] });
    const shouldHide = !isSeed && Number(countRes.rows[0]?.cnt ?? 0) >= AUTO_HIDE_REPORTS;
    if (shouldHide) {
      await this.client.execute({ sql: 'UPDATE vault_stars SET hidden = 1 WHERE id = ?', args: [id] });
      this.listCache = null;
    }
    return { found: true, hidden: shouldHide };
  }

  async deleteOwnStar(id: string, observerHash: string): Promise<'deleted' | 'forbidden' | 'not_found'> {
    await this.ensureReady();
    const res = await this.client.execute({ sql: 'SELECT author_hash, is_seed FROM vault_stars WHERE id = ? LIMIT 1', args: [id] });
    if (!res.rows[0]) return 'not_found';
    if (Number(res.rows[0].is_seed) === 1 || String(res.rows[0].author_hash) !== observerHash) return 'forbidden';
    await this.client.batch([
      { sql: 'DELETE FROM vault_star_reports WHERE star_id = ?', args: [id] },
      { sql: 'UPDATE vault_daily_claims SET star_id = NULL WHERE star_id = ?', args: [id] },
      { sql: 'DELETE FROM vault_stars WHERE id = ?', args: [id] },
    ], 'write');
    this.listCache = null;
    return 'deleted';
  }

  async flush(): Promise<void> {
    this.client.close();
  }
}
