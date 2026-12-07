import crypto from 'crypto';
import type express from 'express';

const COOKIE_NAME = 'ortium_obs';
const COOKIE_MAX_AGE_SEC = 31_536_000;
const OBS_ID_REGEX = /^[a-f0-9]{32}$/;

let cachedSecret: Buffer | null = null;

function getSigningSecret(): Buffer {
  if (cachedSecret) return cachedSecret;
  const fromEnv = (process.env.ORTIUM_COOKIE_SECRET || '').trim();
  cachedSecret = fromEnv.length >= 16
    ? crypto.createHash('sha256').update(fromEnv).digest()
    : crypto.randomBytes(32);
  return cachedSecret;
}

function signObserverId(obsId: string): string {
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(obsId)
    .digest('base64url');
  return `${obsId}.${sig}`;
}

function verifySignedToken(raw: string): string | null {
  const dot = raw.indexOf('.');
  if (dot <= 0) return null;
  const obsId = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!OBS_ID_REGEX.test(obsId) || sig.length < 32 || sig.length > 64) return null;

  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(obsId)
    .digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? obsId : null;
}

export function parseCookieValue(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const parts = header.split(';');
  for (let i = 0; i < parts.length; i += 1) {
    const trimmed = parts[i].trim();
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    if (trimmed.slice(0, eq) === name) {
      try {
        return decodeURIComponent(trimmed.slice(eq + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function isHttpsRequest(req: express.Request): boolean {
  const proto = String(req.header('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  return req.secure || proto === 'https';
}

export function resolveOrIssueObserverHash(req: express.Request, res: express.Response): string {
  const rawCookie = parseCookieValue(req.header('cookie'), COOKIE_NAME);
  let obsId = rawCookie ? verifySignedToken(rawCookie) : null;

  if (!obsId) {
    obsId = crypto.randomBytes(16).toString('hex');
    const signed = signObserverId(obsId);
    const attrs = isHttpsRequest(req)
      ? `Path=/; HttpOnly; Max-Age=${COOKIE_MAX_AGE_SEC}; SameSite=None; Secure; Partitioned`
      : `Path=/; HttpOnly; Max-Age=${COOKIE_MAX_AGE_SEC}; SameSite=Lax`;
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(signed)}; ${attrs}`);
  }

  return crypto.createHash('sha256').update(`obs:${obsId}`).digest('hex').slice(0, 24);
}

export function requireCsrfCheck(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  if (req.header('x-requested-with') !== 'ORTIUM') {
    res.status(403).json({ code: 'CSRF_REJECTED', error: 'Missing required ORTIUM request header.' });
    return;
  }

  const origin = req.header('origin');
  if (origin) {
    const expectedHost = String(req.header('x-forwarded-host') || req.header('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (expectedHost && originHost !== expectedHost) {
        res.status(403).json({ code: 'CSRF_REJECTED', error: 'Cross-origin mutation rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ code: 'CSRF_REJECTED', error: 'Malformed Origin header.' });
      return;
    }
  }

  next();
}
