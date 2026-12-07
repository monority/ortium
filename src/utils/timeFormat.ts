export function formatUtcCountdown(iso: string, nowMs = Date.now()): string {
  const targetMs = Date.parse(iso);
  if (!Number.isFinite(targetMs)) return '00h 00m';
  const remainingMs = Math.max(0, targetMs - nowMs);
  const totalMinutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}
