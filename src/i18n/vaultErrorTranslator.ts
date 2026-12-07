import { VaultApiError } from '../services/vaultApi';
import type { Locale } from './types';

export interface StructuredApiError {
  code?: string;
  retryAfterSec?: number;
  message: string;
}

const FR_MESSAGES: Record<string, (sec?: number) => string> = {
  DAILY_QUOTA_REACHED: () => 'Votre étoile quotidienne est déjà allumée. Prochain créneau à 00:00 UTC.',
  RATE_LIMITED: (s) => `Trop de requêtes depuis ce réseau (${s ?? 60} s).`,
  INVALID_MESSAGE_LENGTH: () => 'Le message doit contenir entre 4 et 240 caractères.',
  TITLE_TOO_LONG: () => 'Le titre ne peut pas dépasser 48 caractères.',
  MODERATION_BLOCKED: () => 'Soumission bloquée par le filtre de modération.',
  LINKS_NOT_ALLOWED: () => 'Les liens externes ne sont pas autorisés dans le Sanctuaire.',
  RESONATE_COOLDOWN: (s) => `Résonance en recharge (${s ?? 10} s).`,
  REPORT_COOLDOWN: (s) => `Signalement déjà envoyé (${s ?? 60} s).`,
  STAR_NOT_FOUND: () => 'Étoile introuvable dans le Sanctuaire.',
  INVALID_STAR_ID: () => 'Identifiant d’étoile invalide.',
  FORBIDDEN_DELETE: () => 'Seul l’auteur d’origine peut retirer cette étoile.',
  CSRF_REJECTED: () => 'Requête rejetée par la protection d’origine.',
  INVALID_JSON: () => 'Corps de requête JSON invalide.',
};

const EN_MESSAGES: Record<string, (sec?: number) => string> = {
  DAILY_QUOTA_REACHED: () => 'Daily star already ignited. Next slot unlocks at 00:00 UTC.',
  RATE_LIMITED: (s) => `Too many requests from this network (${s ?? 60}s).`,
  INVALID_MESSAGE_LENGTH: () => 'Secret must be between 4 and 240 characters.',
  TITLE_TOO_LONG: () => 'Title cannot exceed 48 characters.',
  MODERATION_BLOCKED: () => 'Submission blocked by moderation guard.',
  LINKS_NOT_ALLOWED: () => 'External links are not permitted in the Star Vault.',
  RESONATE_COOLDOWN: (s) => `Resonance cooling down (${s ?? 10}s).`,
  REPORT_COOLDOWN: (s) => `Report already submitted (${s ?? 60}s).`,
  STAR_NOT_FOUND: () => 'Star not found in the Vault.',
  INVALID_STAR_ID: () => 'Invalid star identifier.',
  FORBIDDEN_DELETE: () => 'Only the original author can remove this star.',
  CSRF_REJECTED: () => 'Request rejected by origin protection.',
  INVALID_JSON: () => 'Malformed JSON request body.',
};

export function translateVaultError(
  err: unknown,
  locale: Locale,
  fallback: string,
): string {
  const apiErr: StructuredApiError | null =
    err instanceof VaultApiError
      ? err
      : err && typeof err === 'object' && 'code' in err
        ? (err as StructuredApiError)
        : null;

  if (apiErr) {
    if (apiErr.code) {
      const table = locale === 'fr' ? FR_MESSAGES : EN_MESSAGES;
      const formatter = table[apiErr.code];
      if (formatter) return formatter(apiErr.retryAfterSec);
    }
    if (apiErr.message) return apiErr.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
