import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import { compressionMiddleware } from '../server/compression.ts';
import { parseCookieValue } from '../server/observerCookie.ts';
import { jsonSyntaxErrorHandler, securityHeadersMiddleware } from '../server/securityHeaders.ts';
import { TursoVaultStore } from '../server/tursoVaultStore.ts';
import { createVaultRouter } from '../server/vaultRoutes.ts';
import { VaultStore } from '../server/vaultStore.ts';

interface TestServer {
  baseUrl: string;
  close: () => Promise<void>;
  tmpDir: string;
}

function extractCookiePair(res: Response): string {
  const raw = res.headers.get('set-cookie');
  assert.ok(raw, 'Expected Set-Cookie header');
  assert.match(raw, /ortium_obs=/, 'Expected ortium_obs cookie');
  assert.match(raw, /HttpOnly/i, 'Expected HttpOnly cookie attribute');
  return raw.split(';')[0];
}

async function startVaultTestServer(): Promise<TestServer> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ortium-vault-test-'));
  const store = new VaultStore(tmpDir);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(compressionMiddleware);
  app.use(express.json({ limit: '16kb' }));
  app.use(jsonSyntaxErrorHandler);
  app.use('/api/vault', createVaultRouter(store));

  const server = await new Promise<import('node:http').Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as AddressInfo;

  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    tmpDir,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await store.flush();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

describe('ORTIUM Vault API', () => {
  let srv: TestServer;

  before(async () => {
    srv = await startVaultTestServer();
  });

  after(async () => {
    await srv.close();
  });

  it('starts empty without pre-generated seed stars and issues a signed HttpOnly observer cookie', async () => {
    const res = await fetch(`${srv.baseUrl}/api/vault/stars`);
    assert.equal(res.status, 200);
    extractCookiePair(res);

    const data = await res.json();
    assert.ok(Array.isArray(data.stars) && data.stars.length === 0);
    assert.equal(data.quota.canCreateToday, true);
    assert.equal(data.quota.todayStarId, null);
  });

  it('rejects mutations without X-Requested-With header or with mismatched Origin', async () => {
    const noHeader = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', message: 'Missing header check', spectralClass: 'G' }),
    });
    assert.equal(noHeader.status, 403);

    const badOrigin = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
        Origin: 'https://evil.example',
      },
      body: JSON.stringify({ title: 'Test', message: 'Bad origin check', spectralClass: 'G' }),
    });
    assert.equal(badOrigin.status, 403);
  });

  it('rejects invalid submissions (too short, URLs, blocked terms)', async () => {
    const headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'ORTIUM' };

    const shortRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'Short', message: 'hi', spectralClass: 'A' }),
    });
    assert.equal(shortRes.status, 400);

    const urlRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'Link', message: 'visit https://example.com now', spectralClass: 'A' }),
    });
    assert.equal(urlRes.status, 400);

    const bannedRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'Test', message: 'Un gros connard ici', spectralClass: 'A' }),
    });
    assert.equal(bannedRes.status, 400);
    const bannedBody = await bannedRes.json();
    assert.equal(bannedBody.code, 'MODERATION_BLOCKED');
  });

  it('creates a star, enforces daily quota, handles resonance cooldown, and restricts deletion to author', async () => {
    const initRes = await fetch(`${srv.baseUrl}/api/vault/stars`);
    const authorCookie = extractCookiePair(initRes);

    const createRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
        'X-Vercel-IP-Country': 'FR',
        Cookie: authorCookie,
      },
      body: JSON.stringify({
        title: 'Polaris Watch',
        message: 'Clear winter night above the ridge.',
        spectralClass: 'O',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.star.title, 'Polaris Watch');
    assert.equal(created.star.originRegion, 'FR');
    assert.equal(created.star.isMine, true);
    assert.equal(created.quota.canCreateToday, false);
    const starId: string = created.star.id;

    // Second creation on same UTC day must be rate-limited (429)
    const secondRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
        Cookie: authorCookie,
      },
      body: JSON.stringify({
        title: 'Second Star',
        message: 'Should be blocked by daily quota.',
        spectralClass: 'K',
      }),
    });
    assert.equal(secondRes.status, 429);

    // Resonate succeeds once, then hits cooldown (429)
    const res1 = await fetch(`${srv.baseUrl}/api/vault/stars/${starId}/resonate`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'ORTIUM', Cookie: authorCookie },
    });
    assert.equal(res1.status, 200);
    const res1Data = await res1.json();
    assert.equal(res1Data.star.visitCount, 2);

    const res2 = await fetch(`${srv.baseUrl}/api/vault/stars/${starId}/resonate`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'ORTIUM', Cookie: authorCookie },
    });
    assert.equal(res2.status, 429);

    // Another observer cannot delete author's star (403)
    const otherInit = await fetch(`${srv.baseUrl}/api/vault/stars`);
    const otherCookie = extractCookiePair(otherInit);
    const forbiddenDel = await fetch(`${srv.baseUrl}/api/vault/stars/${starId}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'ORTIUM', Cookie: otherCookie },
    });
    assert.equal(forbiddenDel.status, 403);

    // Original author can delete their own star (200)
    const okDel = await fetch(`${srv.baseUrl}/api/vault/stars/${starId}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'ORTIUM', Cookie: authorCookie },
    });
    assert.equal(okDel.status, 200);
    const delData = await okDel.json();
    assert.equal(delData.deleted, true);
  });

  it('auto-hides a user star after 3 distinct observer reports', async () => {
    const authorCookie = extractCookiePair(await fetch(`${srv.baseUrl}/api/vault/stars`));
    const createRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
        Cookie: authorCookie,
      },
      body: JSON.stringify({
        title: 'Drifting Signal',
        message: 'Testing community moderation threshold.',
        spectralClass: 'M',
      }),
    });
    assert.equal(createRes.status, 201);
    const { star } = await createRes.json();

    let hidden = false;
    for (let i = 0; i < 3; i += 1) {
      const reporterCookie = extractCookiePair(await fetch(`${srv.baseUrl}/api/vault/stars`));
      const repRes = await fetch(`${srv.baseUrl}/api/vault/stars/${star.id}/report`, {
        method: 'POST',
        headers: { 'X-Requested-With': 'ORTIUM', Cookie: reporterCookie },
      });
      assert.equal(repRes.status, 200);
      const repData = await repRes.json();
      hidden = Boolean(repData.hidden);
    }

    assert.equal(hidden, true);
    const listRes = await fetch(`${srv.baseUrl}/api/vault/stars`);
    const listData = await listRes.json();
    assert.equal(
      listData.stars.some((s: { id: string }) => s.id === star.id),
      false,
    );
  });

  it('returns structured 400 INVALID_JSON on malformed JSON and sets hardened security headers', async () => {
    const res = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
      },
      body: '{"title": "broken',
    });
    assert.equal(res.status, 400);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const body = await res.json();
    assert.equal(body.code, 'INVALID_JSON');
  });

  it('rejects invalid star IDs cleanly and survives malformed percent-encoded cookies', async () => {
    const cookieRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      headers: { Cookie: 'ortium_obs=%E0%A4%A; other=ok' },
    });
    assert.equal(cookieRes.status, 200);
    assert.equal(parseCookieValue('ortium_obs=%E0%A4%A; other=ok', 'ortium_obs'), null);
    assert.equal(parseCookieValue('ortium_obs=abc%20123; other=ok', 'ortium_obs'), 'abc 123');

    const badIdRes = await fetch(`${srv.baseUrl}/api/vault/stars/bad$$id/resonate`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'ORTIUM' },
    });
    assert.equal(badIdRes.status, 400);
    const body = await badIdRes.json();
    assert.equal(body.code, 'INVALID_STAR_ID');
  });

  it('compresses JSON payloads with Brotli and emits HSTS + CSP in production HTTPS mode', async () => {
    for (let i = 0; i < 4; i += 1) {
      const obsCookie = extractCookiePair(await fetch(`${srv.baseUrl}/api/vault/stars`));
      const created = await fetch(`${srv.baseUrl}/api/vault/stars`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'ORTIUM',
          'X-Vercel-IP-Country': 'FR',
          Cookie: obsCookie,
        },
        body: JSON.stringify({
          title: `Star Signal ${i + 1}`,
          message: 'A clear astronomical observation recorded beneath the winter sky to exceed the compression threshold cleanly.',
          spectralClass: 'G',
        }),
      });
      assert.equal(created.status, 201);
    }

    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const res = await fetch(`${srv.baseUrl}/api/vault/stars`, {
        headers: {
          'Accept-Encoding': 'br, gzip',
          'X-Forwarded-Proto': 'https',
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('content-encoding'), 'br');
      assert.match(res.headers.get('vary') || '', /Accept-Encoding/i);
      assert.match(res.headers.get('strict-transport-security') || '', /max-age=31536000/);
      assert.match(res.headers.get('content-security-policy') || '', /default-src 'self'/);
      assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
      const data = await res.json();
      assert.ok(Array.isArray(data.stars) && data.stars.length >= 4);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });
});

describe('TursoVaultStore (real libSQL persistence)', () => {
  it('bootstraps empty schema, persists originRegion, enforces daily quota even after deletion, and auto-hides on 3 reports', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ortium-turso-test-'));
    const dbUrl = `file:${path.join(tmpDir, 'sanctuary.db')}`;
    const store = new TursoVaultStore(dbUrl);

    try {
      const initial = await store.listVisibleStars();
      assert.equal(initial.length, 0, 'Expected zero pre-generated seed stars');

      const created = await store.createStar({
        title: 'Étoile Turso',
        message: 'Une trace persistante dans le Sanctuaire.',
        spectralClass: 'A',
        observerHash: 'obs-author-1',
        originRegion: 'FR',
      });
      assert.ok(created.star && !created.quotaReached);
      assert.equal(created.star.originRegion, 'FR');
      const starId = created.star.id;

      // Second creation same UTC day must be blocked
      const dup = await store.createStar({
        title: 'Double',
        message: 'Tentative de doublon le même jour.',
        spectralClass: 'G',
        observerHash: 'obs-author-1',
      });
      assert.equal(dup.quotaReached, true);
      assert.equal(dup.existingId, starId);

      // Resonate increments visit count
      const resonated = await store.resonate(starId);
      assert.equal(resonated?.visitCount, 2);

      // Non-author cannot delete
      assert.equal(await store.deleteOwnStar(starId, 'obs-other'), 'forbidden');

      // Author deletes their star -> daily quota MUST remain claimed (anti-bypass)
      assert.equal(await store.deleteOwnStar(starId, 'obs-author-1'), 'deleted');
      const claimAfterDelete = await store.getTodayClaim('obs-author-1');
      assert.equal(claimAfterDelete.claimed, true);
      assert.equal(claimAfterDelete.todayStarId, null);

      // Another observer creates a star and receives 3 distinct reports -> auto-hidden
      const other = await store.createStar({
        title: 'Signal',
        message: 'Test de modération communautaire Turso.',
        spectralClass: 'K',
        observerHash: 'obs-author-2',
      });
      assert.ok(other.star);
      assert.equal((await store.report(other.star.id, 'rep-1')).hidden, false);
      assert.equal((await store.report(other.star.id, 'rep-2')).hidden, false);
      assert.equal((await store.report(other.star.id, 'rep-3')).hidden, true);

      const visibleAfter = await store.listVisibleStars();
      assert.equal(visibleAfter.some((s) => s.id === other.star?.id), false);
    } finally {
      await store.flush();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
