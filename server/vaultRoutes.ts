import express from 'express';
import { toPublicStar } from './luminosity.js';
import { validateVaultSubmission } from './moderation.js';
import { requireCsrfCheck, resolveOrIssueObserverHash } from './observerCookie.js';
import { checkCooldown } from './rateLimit.js';
import { VALID_SPECTRAL_KEYS, type SpectralKey } from './types.js';
import { getNextUtcMidnightIso, VaultStore } from './vaultStore.js';

const RESONATE_COOLDOWN_MS = 10_000;
const REPORT_COOLDOWN_MS = 60_000;

export function createVaultRouter(store: VaultStore): express.Router {
  const router = express.Router();

  router.get('/stars', (req, res) => {
    const observerHash = resolveOrIssueObserverHash(req, res);
    const requestedId = typeof req.query.star === 'string' ? req.query.star.trim() : undefined;
    const todayStarId = store.getTodayClaim(observerHash);
    const nowMs = Date.now();

    const stars = store
      .listVisibleStars(requestedId)
      .map((star) => toPublicStar(star, observerHash, nowMs));

    res.json({
      stars,
      quota: {
        canCreateToday: !todayStarId,
        todayStarId,
        nextResetIso: getNextUtcMidnightIso(),
      },
    });
  });

  router.post('/stars', requireCsrfCheck, (req, res) => {
    const observerHash = resolveOrIssueObserverHash(req, res);
    const existingId = store.getTodayClaim(observerHash);
    if (existingId) {
      res.status(429).json({
        error: 'Daily star already ignited. Next slot unlocks at 00:00 UTC.',
        todayStarId: existingId,
        nextResetIso: getNextUtcMidnightIso(),
      });
      return;
    }

    const validation = validateVaultSubmission(
      req.body?.title,
      req.body?.message,
      store.listVisibleStars().length + 1,
    );
    if (!validation.ok || !validation.title || !validation.message) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const rawSpectral = String(req.body?.spectralClass || 'G').toUpperCase() as SpectralKey;
    const spectralClass: SpectralKey = VALID_SPECTRAL_KEYS.includes(rawSpectral)
      ? rawSpectral
      : 'G';

    const created = store.createStar({
      title: validation.title,
      message: validation.message,
      spectralClass,
      observerHash,
    });

    if (!created.star) {
      res.status(429).json({
        error: 'Daily star already ignited. Next slot unlocks at 00:00 UTC.',
        todayStarId: created.existingId,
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
  });

  router.post('/stars/:id/resonate', requireCsrfCheck, (req, res) => {
    const id = String(req.params.id || '').trim();
    const observerHash = resolveOrIssueObserverHash(req, res);
    const waitSec = checkCooldown(`res:${observerHash}:${id}`, RESONATE_COOLDOWN_MS);
    if (waitSec > 0) {
      res.status(429).json({ error: `Resonance cooling down (${waitSec}s).` });
      return;
    }

    const updated = store.resonate(id);
    if (!updated) {
      res.status(404).json({ error: 'Star not found in the Vault.' });
      return;
    }

    res.json({ star: toPublicStar(updated, observerHash) });
  });

  router.post('/stars/:id/report', requireCsrfCheck, (req, res) => {
    const id = String(req.params.id || '').trim();
    const observerHash = resolveOrIssueObserverHash(req, res);
    const waitSec = checkCooldown(`rep:${observerHash}:${id}`, REPORT_COOLDOWN_MS);
    if (waitSec > 0) {
      res.status(429).json({ error: `Report already submitted (${waitSec}s).` });
      return;
    }

    const result = store.report(id, observerHash);
    if (!result.found) {
      res.status(404).json({ error: 'Star not found in the Vault.' });
      return;
    }

    res.json({ reported: true, hidden: result.hidden });
  });

  router.delete('/stars/:id', requireCsrfCheck, (req, res) => {
    const id = String(req.params.id || '').trim();
    const observerHash = resolveOrIssueObserverHash(req, res);
    const status = store.deleteOwnStar(id, observerHash);

    if (status === 'not_found') {
      res.status(404).json({ error: 'Star not found.' });
      return;
    }
    if (status === 'forbidden') {
      res.status(403).json({ error: 'Only the original author can remove this star.' });
      return;
    }

    res.json({ deleted: true, id });
  });

  return router;
}
