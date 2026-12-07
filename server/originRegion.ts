import type express from 'express';

const ISO_COUNTRY_REGEX = /^[A-Z]{2}$/;
const EXCLUDED_COUNTRY_CODES = new Set(['XX', 'T1', 'A1', 'A2', 'O1']);
const ALLOWED_FALLBACK_REGIONS = new Set(['Europe', 'Americas', 'Asia', 'Africa', 'Oceania']);

/**
 * Resolves a coarse, privacy-preserving location label (ISO country code from
 * reverse-proxy edge headers, or a continent-level fallback when running locally).
 * Never stores IP addresses, cities, coordinates, or free-form user input.
 */
export function resolveCoarseOriginRegion(
  req: express.Request,
  fallbackRegion?: unknown,
): string | null {
  const headerCountry = String(
    req.header('x-vercel-ip-country') || req.header('cf-ipcountry') || '',
  )
    .trim()
    .toUpperCase();

  if (ISO_COUNTRY_REGEX.test(headerCountry) && !EXCLUDED_COUNTRY_CODES.has(headerCountry)) {
    return headerCountry;
  }

  if (typeof fallbackRegion === 'string') {
    const trimmed = fallbackRegion.trim();
    if (ALLOWED_FALLBACK_REGIONS.has(trimmed)) {
      return trimmed;
    }
  }

  return null;
}
