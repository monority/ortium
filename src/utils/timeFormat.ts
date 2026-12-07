import type { Locale } from '../i18n/types';

const CONTINENT_LABELS: Record<Locale, Record<string, string>> = {
  fr: {
    Europe: 'Europe',
    Americas: 'Amériques',
    Asia: 'Asie',
    Africa: 'Afrique',
    Oceania: 'Océanie',
  },
  en: {
    Europe: 'Europe',
    Americas: 'Americas',
    Asia: 'Asia',
    Africa: 'Africa',
    Oceania: 'Oceania',
  },
};

const ISO_CODE_REGEX = /^[A-Z]{2}$/;

export function formatUtcCountdown(iso: string, nowMs = Date.now()): string {
  const targetMs = Date.parse(iso);
  if (!Number.isFinite(targetMs)) return '00h 00m';
  const remainingMs = Math.max(0, targetMs - nowMs);
  const totalMinutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

export function formatStarTimestamp(iso: string, locale: Locale): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function formatOriginRegion(
  regionCode: string | null | undefined,
  locale: Locale,
): string | null {
  if (!regionCode) return null;
  const trimmed = regionCode.trim();
  if (!trimmed) return null;

  const upper = trimmed.toUpperCase();
  if (ISO_CODE_REGEX.test(upper)) {
    try {
      const display = new Intl.DisplayNames([locale], { type: 'region' });
      return display.of(upper) ?? upper;
    } catch {
      return upper;
    }
  }

  return CONTINENT_LABELS[locale][trimmed] ?? null;
}

export function detectCoarseRegionFallback(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const prefix = tz.split('/')[0];
    if (prefix === 'Europe') return 'Europe';
    if (prefix === 'America') return 'Americas';
    if (prefix === 'Asia') return 'Asia';
    if (prefix === 'Africa') return 'Africa';
    if (prefix === 'Australia' || prefix === 'Pacific') return 'Oceania';
  } catch {
    // Ignore restricted environments
  }
  return undefined;
}
