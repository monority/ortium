import type { SpectralKey } from '../data/celestialCatalog';
import type { VaultQuotaDTO, VaultStarDTO } from '../engine/types';

function buildHeaders(hasJson = false): HeadersInit {
  const headers: Record<string, string> = {
    'X-Requested-With': 'ORTIUM',
  };
  if (hasJson) headers['Content-Type'] = 'application/json';
  return headers;
}

async function parseJson<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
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
  const res = await fetch('/api/vault/stars', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify(input),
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
