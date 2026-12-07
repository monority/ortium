import type { SpectralKey } from '../data/celestialCatalog';
import type { VaultQuotaDTO, VaultStarDTO } from '../engine/types';
import { detectCoarseRegionFallback } from '../utils/timeFormat';

export class VaultApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly retryAfterSec?: number;

  constructor(message: string, status: number, code?: string, retryAfterSec?: number) {
    super(message);
    this.name = 'VaultApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSec = retryAfterSec;
  }
}

function buildHeaders(hasJson = false): HeadersInit {
  const headers: Record<string, string> = {
    'X-Requested-With': 'ORTIUM',
  };
  if (hasJson) headers['Content-Type'] = 'application/json';
  return headers;
}

async function parseJson<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
    retryAfterSec?: number;
  };
  if (!res.ok) {
    throw new VaultApiError(
      payload.error || `Request failed (${res.status})`,
      res.status,
      payload.code,
      payload.retryAfterSec,
    );
  }
  return payload;
}

export async function fetchVaultStars(
  requestedStarId?: string,
): Promise<{ stars: VaultStarDTO[]; quota: VaultQuotaDTO }> {
  const query = requestedStarId ? `?star=${encodeURIComponent(requestedStarId)}` : '';
  const res = await fetch(`/api/vault/stars${query}`, {
    credentials: 'include',
    headers: buildHeaders(false),
  });
  return parseJson(res);
}

export async function createVaultStar(input: {
  title: string;
  message: string;
  spectralClass: SpectralKey;
}): Promise<{ star: VaultStarDTO; quota: VaultQuotaDTO }> {
  const coarseRegion = detectCoarseRegionFallback();
  const res = await fetch('/api/vault/stars', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify(coarseRegion ? { ...input, coarseRegion } : input),
  });
  return parseJson(res);
}

export async function resonateVaultStar(id: string): Promise<{ star: VaultStarDTO }> {
  const res = await fetch(`/api/vault/stars/${encodeURIComponent(id)}/resonate`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(false),
  });
  return parseJson(res);
}

export async function reportVaultStar(id: string): Promise<{ reported: boolean; hidden: boolean }> {
  const res = await fetch(`/api/vault/stars/${encodeURIComponent(id)}/report`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(false),
  });
  return parseJson(res);
}

export async function deleteVaultStar(id: string): Promise<{ deleted: boolean; id: string }> {
  const res = await fetch(`/api/vault/stars/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: buildHeaders(false),
  });
  return parseJson(res);
}
