const cooldownMap = new Map<string, number>();

export function checkCooldown(key: string, windowMs: number, nowMs = Date.now()): number {
  const expiresAt = cooldownMap.get(key) ?? 0;
  if (expiresAt > nowMs) {
    return Math.ceil((expiresAt - nowMs) / 1000);
  }
  cooldownMap.set(key, nowMs + windowMs);

  // Periodically prune expired keys to keep memory flat
  if (cooldownMap.size > 4000) {
    for (const [entryKey, ts] of cooldownMap.entries()) {
      if (ts <= nowMs) cooldownMap.delete(entryKey);
    }
  }
  return 0;
}
