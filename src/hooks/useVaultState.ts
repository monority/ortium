import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SpectralKey } from '../data/celestialCatalog';
import type { VaultQuotaDTO, VaultStarDTO } from '../engine/types';
import {
  createVaultStar,
  deleteVaultStar,
  fetchVaultStars,
  reportVaultStar,
  resonateVaultStar,
} from '../services/vaultApi';

function createFallbackQuota(): VaultQuotaDTO {
  return {
    canCreateToday: true,
    todayStarId: null,
    nextResetIso: new Date(Date.now() + 86_400_000).toISOString(),
  };
}

export function useVaultState(initialRequestedStarId?: string) {
  const [stars, setStars] = useState<VaultStarDTO[]>([]);
  const [quota, setQuota] = useState<VaultQuotaDTO>(createFallbackQuota);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadSeq, setReloadSeq] = useState(0);
  const [busyAction, setBusyAction] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const flashFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current !== null) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    fetchVaultStars(initialRequestedStarId)
      .then((res) => {
        if (!active) return;
        setStars(res.stars);
        setQuota(res.quota);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to reach Star Vault.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialRequestedStarId, reloadSeq]);

  const retryLoad = useCallback(() => setReloadSeq((n) => n + 1), []);
  const clearSubmitError = useCallback(() => setSubmitError(null), []);

  const igniteStar = useCallback(
    async (payload: { title: string; message: string; spectralClass: SpectralKey }) => {
      setBusyAction(true);
      setSubmitError(null);
      try {
        const res = await createVaultStar(payload);
        setStars((prev) => [res.star, ...prev]);
        setQuota(res.quota);
        setLoadError(null);
        flashFeedback('Star ignited in the Vault.');
        return res.star;
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : 'Unable to ignite star.');
        return null;
      } finally {
        setBusyAction(false);
      }
    },
    [flashFeedback],
  );

  const resonateStar = useCallback(
    async (id: string) => {
      setBusyAction(true);
      try {
        const res = await resonateVaultStar(id);
        setStars((prev) => prev.map((s) => (s.id === id ? res.star : s)));
        flashFeedback('Luminosity restored (+1 resonance).');
        return res.star;
      } catch (err) {
        flashFeedback(err instanceof Error ? err.message : 'Resonance cooling down.');
        return null;
      } finally {
        setBusyAction(false);
      }
    },
    [flashFeedback],
  );

  const reportStar = useCallback(
    async (id: string) => {
      setBusyAction(true);
      try {
        const res = await reportVaultStar(id);
        if (res.hidden) {
          setStars((prev) => prev.filter((s) => s.id !== id));
          flashFeedback('Star hidden for moderation review.');
          return true;
        }
        flashFeedback('Report recorded.');
        return false;
      } catch (err) {
        flashFeedback(err instanceof Error ? err.message : 'Report already recorded.');
        return false;
      } finally {
        setBusyAction(false);
      }
    },
    [flashFeedback],
  );

  const removeOwnStar = useCallback(
    async (id: string) => {
      setBusyAction(true);
      try {
        await deleteVaultStar(id);
        setStars((prev) => prev.filter((s) => s.id !== id));
        flashFeedback('Your star was removed. Daily quota remains claimed until 00:00 UTC.');
        return true;
      } catch (err) {
        flashFeedback(err instanceof Error ? err.message : 'Could not delete star.');
        return false;
      } finally {
        setBusyAction(false);
      }
    },
    [flashFeedback],
  );

  return useMemo(
    () => ({
      stars, quota, loading, loadError, busyAction, submitError, feedback,
      retryLoad, clearSubmitError, igniteStar, resonateStar, reportStar, removeOwnStar,
    }),
    [
      stars, quota, loading, loadError, busyAction, submitError, feedback,
      retryLoad, clearSubmitError, igniteStar, resonateStar, reportStar, removeOwnStar,
    ],
  );
}
