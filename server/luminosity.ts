import type { PublicVaultStar, StoredVaultStar } from './types.ts';

function computeLuminosity(
  lastVisitedAt: string,
  visitCount: number,
  nowMs = Date.now(),
): number {
  const lastVisitMs = Date.parse(lastVisitedAt) || nowMs;
  const elapsedDays = Math.max(0, (nowMs - lastVisitMs) / 86_400_000);
  const decay = 0.78 * Math.exp(-0.22 * elapsedDays);
  const resonanceBoost = 0.16 * Math.log1p(Math.max(0, visitCount));
  const raw = decay + resonanceBoost;
  return Number(Math.max(0.22, Math.min(1.0, raw)).toFixed(3));
}

export function toPublicStar(
  star: StoredVaultStar,
  observerHash: string,
  nowMs = Date.now(),
): PublicVaultStar {
  return {
    id: star.id,
    title: star.title,
    message: star.message,
    spectralClass: star.spectralClass,
    x: star.x,
    y: star.y,
    z: star.z,
    createdAt: star.createdAt,
    lastVisitedAt: star.lastVisitedAt,
    visitCount: star.visitCount,
    luminosity: computeLuminosity(star.lastVisitedAt, star.visitCount, nowMs),
    originRegion: star.originRegion ?? null,
    isMine: Boolean(star.authorHash && star.authorHash === observerHash),
  };
}
