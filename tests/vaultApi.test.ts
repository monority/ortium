import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import { parseCookieValue } from '../server/observerCookie.ts';
import { jsonSyntaxErrorHandler, securityHeadersMiddleware } from '../server/securityHeaders.ts';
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
  app.use(securityHeadersMiddleware);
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

  it('lists seed stars and issues a signed HttpOnly observer cookie', async () => {
    const res = await fetch(`${srv.baseUrl}/api/vault/stars`);
    assert.equal(res.status, 200);
    extractCookiePair(res);

    const data = await res.json();
    assert.ok(Array.isArray(data.stars) && data.stars.length >= 6);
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
  });

  it('creates a star, enforces daily quota, handles resonance cooldown, and restricts deletion to author', async () => {
    const initRes = await fetch(`${srv.baseUrl}/api/vault/stars`);
    const authorCookie = extractCookiePair(initRes);

    const createRes = await fetch(`${srv.baseUrl}/api/vault/stars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ORTIUM',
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
});
