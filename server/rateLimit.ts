const cooldownMap = new Map<string, number>();
const burstWindowMap = new Map<string, { count: number; resetAt: number }>();

export function checkCooldown(key: string, windowMs: number, nowMs = Date.now()): number {
  const expiresAt = cooldownMap.get(key) ?? 0;
  if (expiresAt > nowMs) {
    return Math.ceil((expiresAt - nowMs) / 1000);
  }
  cooldownMap.set(key, nowMs + windowMs);

  if (cooldownMap.size > 4000) {
    for (const [entryKey, ts] of cooldownMap.entries()) {
      if (ts <= nowMs) cooldownMap.delete(entryKey);
    }
  }
  return 0;
}

export function checkBurstLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs = Date.now(),
): number {
  const existing = burstWindowMap.get(key);
  if (!existing || existing.resetAt <= nowMs) {
    burstWindowMap.set(key, { count: 1, resetAt: nowMs + windowMs });
  } else if (existing.count >= maxRequests) {
    return Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000));
  } else {
    existing.count += 1;
  }

  if (burstWindowMap.size > 4000) {
    for (const [entryKey, entry] of burstWindowMap.entries()) {
      if (entry.resetAt <= nowMs) burstWindowMap.delete(entryKey);
    }
  }
  return 0;
}
