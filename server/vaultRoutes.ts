import express from 'express';
import { toPublicStar } from './luminosity.ts';
import { validateVaultSubmission } from './moderation.ts';
import { requireCsrfCheck, resolveOrIssueObserverHash } from './observerCookie.ts';
import { resolveCoarseOriginRegion } from './originRegion.ts';
import { checkBurstLimit, checkCooldown } from './rateLimit.ts';
import { getNextUtcMidnightIso, type IVaultStore } from './storeTypes.ts';
import { VALID_SPECTRAL_KEYS, type SpectralKey } from './types.ts';

const RESONATE_COOLDOWN_MS = 10_000;
const REPORT_COOLDOWN_MS = 60_000;
const CREATE_IP_MAX_PER_WINDOW = 12;
const CREATE_IP_WINDOW_MS = 10 * 60_000;
const READ_IP_MAX_PER_WINDOW = 120;
const READ_IP_WINDOW_MS = 60_000;
const STAR_ID_REGEX = /^[a-z0-9-]{4,36}$/i;

function parseStarId(raw: unknown): string | null {
  const id = typeof raw === 'string' ? raw.trim() : '';
  return STAR_ID_REGEX.test(id) ? id : null;
}

function asyncRoute(
  fn: (req: express.Request, res: express.Response) => Promise<void>,
): express.RequestHandler {
  return (req, res, next) => {
    void fn(req, res).catch(next);
  };
}

export function createVaultRouter(store: IVaultStore): express.Router {
  const router = express.Router();

  router.get('/stars', asyncRoute(async (req, res) => {
    const clientIp = req.ip || 'unknown';
    const readWaitSec = checkBurstLimit(`read-ip:${clientIp}`, READ_IP_MAX_PER_WINDOW, READ_IP_WINDOW_MS);
    if (readWaitSec > 0) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        retryAfterSec: readWaitSec,
        error: `Too many requests from this network (${readWaitSec}s).`,
      });
      return;
    }

    const observerHash = resolveOrIssueObserverHash(req, res);
    const requestedId = parseStarId(req.query.star) ?? undefined;
    const [claim, visibleStars] = await Promise.all([
      store.getTodayClaim(observerHash),
      store.listVisibleStars(requestedId),
    ]);
    const nowMs = Date.now();

    res.json({
      stars: visibleStars.map((star) => toPublicStar(star, observerHash, nowMs)),
      quota: {
        canCreateToday: !claim.claimed,
        todayStarId: claim.todayStarId,
        nextResetIso: getNextUtcMidnightIso(),
      },
    });
  }));

  router.post('/stars', requireCsrfCheck, asyncRoute(async (req, res) => {
    const observerHash = resolveOrIssueObserverHash(req, res);
    const claim = await store.getTodayClaim(observerHash);
    if (claim.claimed) {
      res.status(429).json({
        code: 'DAILY_QUOTA_REACHED',
        error: 'Daily star already ignited. Next slot unlocks at 00:00 UTC.',
        todayStarId: claim.todayStarId,
        nextResetIso: getNextUtcMidnightIso(),
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    const ipWaitSec = checkBurstLimit(`create-ip:${clientIp}`, CREATE_IP_MAX_PER_WINDOW, CREATE_IP_WINDOW_MS);
    if (ipWaitSec > 0) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        retryAfterSec: ipWaitSec,
        error: `Too many requests from this network (${ipWaitSec}s).`,
      });
      return;
    }

    const visible = await store.listVisibleStars();
    const validation = validateVaultSubmission(req.body?.title, req.body?.message, visible.length + 1);
    if (!validation.ok || !validation.title || !validation.message) {
      res.status(400).json({ code: validation.code ?? 'VALIDATION_FAILED', error: validation.error });
      return;
    }

    const rawSpectral = String(req.body?.spectralClass || 'G').toUpperCase() as SpectralKey;
    const spectralClass: SpectralKey = VALID_SPECTRAL_KEYS.includes(rawSpectral) ? rawSpectral : 'G';

    const originRegion = resolveCoarseOriginRegion(req, req.body?.coarseRegion);

    const created = await store.createStar({
      title: validation.title,
      message: validation.message,
      spectralClass,
      observerHash,
      originRegion,
    });

    if (created.quotaReached || !created.star) {
      res.status(429).json({
        code: 'DAILY_QUOTA_REACHED',
        error: 'Daily star already ignited. Next slot unlocks at 00:00 UTC.',
        todayStarId: created.existingId ?? null,
        nextResetIso: getNextUtcMidnightIso(),
      });
      return;
    }

    res.status(201).json({
      star: toPublicStar(created.star, observerHash),
      quota: {
        canCreateToday: false,
        todayStarId: created.star.id,
        nextResetIso: getNextUtcMidnightIso(),
      },
    });
  }));

  router.post('/stars/:id/resonate', requireCsrfCheck, asyncRoute(async (req, res) => {
    const id = parseStarId(req.params.id);
    if (!id) {
      res.status(400).json({ code: 'INVALID_STAR_ID', error: 'Invalid star identifier.' });
      return;
    }
    const observerHash = resolveOrIssueObserverHash(req, res);
    const waitSec = checkCooldown(`res:${observerHash}:${id}`, RESONATE_COOLDOWN_MS);
    if (waitSec > 0) {
      res.status(429).json({
        code: 'RESONATE_COOLDOWN',
        retryAfterSec: waitSec,
        error: `Resonance cooling down (${waitSec}s).`,
      });
      return;
    }

    const updated = await store.resonate(id);
    if (!updated) {
      res.status(404).json({ code: 'STAR_NOT_FOUND', error: 'Star not found in the Vault.' });
      return;
    }
    res.json({ star: toPublicStar(updated, observerHash) });
  }));

  router.post('/stars/:id/report', requireCsrfCheck, asyncRoute(async (req, res) => {
    const id = parseStarId(req.params.id);
    if (!id) {
      res.status(400).json({ code: 'INVALID_STAR_ID', error: 'Invalid star identifier.' });
      return;
    }
    const observerHash = resolveOrIssueObserverHash(req, res);
    const waitSec = checkCooldown(`rep:${observerHash}:${id}`, REPORT_COOLDOWN_MS);
    if (waitSec > 0) {
      res.status(429).json({
        code: 'REPORT_COOLDOWN',
        retryAfterSec: waitSec,
        error: `Report already submitted (${waitSec}s).`,
      });
      return;
    }

    const result = await store.report(id, observerHash);
    if (!result.found) {
      res.status(404).json({ code: 'STAR_NOT_FOUND', error: 'Star not found in the Vault.' });
      return;
    }
    res.json({ reported: true, hidden: result.hidden });
  }));

  router.delete('/stars/:id', requireCsrfCheck, asyncRoute(async (req, res) => {
    const id = parseStarId(req.params.id);
    if (!id) {
      res.status(400).json({ code: 'INVALID_STAR_ID', error: 'Invalid star identifier.' });
      return;
    }
    const observerHash = resolveOrIssueObserverHash(req, res);
    const status = await store.deleteOwnStar(id, observerHash);

    if (status === 'not_found') {
      res.status(404).json({ code: 'STAR_NOT_FOUND', error: 'Star not found.' });
      return;
    }
    if (status === 'forbidden') {
      res.status(403).json({ code: 'FORBIDDEN_DELETE', error: 'Only the original author can remove this star.' });
      return;
    }
    res.json({ deleted: true, id });
  }));

  return router;
}
