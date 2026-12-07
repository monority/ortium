import {
  BLOCKED_PHRASES,
  BLOCKED_WORDS,
  MASKED_ABUSE_PATTERNS,
  SPACED_EVASION_TOKENS,
} from './moderationLexicon.ts';

const BLOCKED_WORD_PATTERNS = BLOCKED_WORDS.map((word) => new RegExp(`\\b${word}\\b`, 'i'));

const COLLAPSED_WORD_PATTERNS = Array.from(
  new Set(
    BLOCKED_WORDS.map((word) => word.replace(/(.)\1+/g, '$1')).filter((w) => w.length >= 3),
  ),
).map((word) => new RegExp(`\\b${word}\\b`, 'i'));

const SPACED_EVASION_PATTERNS = SPACED_EVASION_TOKENS.map(
  (token) => new RegExp(`(?:^|\\s)${token.split('').join('\\s+')}(?:\\s|$)`, 'i'),
);

const INVISIBLE_CONTROL_PATTERN = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;
const URL_PATTERN =
  /https?:\/\/|www\.|mailto:|javascript:|t\.me\/|t\.co\/|bit\.ly\/|discord\.gg\/|[a-z0-9-]+\.(com|net|org|io|gg|xyz|fr|dev|app|co|me|ly|tv)\b/i;

export type ModerationErrorCode =
  | 'INVALID_MESSAGE_LENGTH'
  | 'TITLE_TOO_LONG'
  | 'MODERATION_BLOCKED'
  | 'LINKS_NOT_ALLOWED';

export interface ValidationResult {
  ok: boolean;
  code?: ModerationErrorCode;
  error?: string;
  title?: string;
  message?: string;
}

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(INVISIBLE_CONTROL_PATTERN, '').replace(/\s+/g, ' ').trim();
}

function normalizeForModeration(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[0@]/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/[3€]/g, 'e')
    .replace(/4/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/['’\-_.,;:!?/\\]+/g, ' ')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsAbuse(text: string): boolean {
  const foldedRaw = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (MASKED_ABUSE_PATTERNS.some((pattern) => pattern.test(foldedRaw))) return true;

  const normalized = normalizeForModeration(text);
  if (!normalized) return false;
  if (BLOCKED_PHRASES.some((phrase) => normalized.includes(phrase))) return true;
  if (BLOCKED_WORD_PATTERNS.some((pattern) => pattern.test(normalized))) return true;
  if (SPACED_EVASION_PATTERNS.some((pattern) => pattern.test(normalized))) return true;

  const collapsed = normalized.replace(/(.)\1+/g, '$1');
  return COLLAPSED_WORD_PATTERNS.some((pattern) => pattern.test(collapsed));
}

export function validateVaultSubmission(
  rawTitle: unknown,
  rawMessage: unknown,
  fallbackIndex: number,
): ValidationResult {
  const title = normalizeText(rawTitle);
  const message = normalizeText(rawMessage);

  if (message.length < 4 || message.length > 240) {
    return {
      ok: false,
      code: 'INVALID_MESSAGE_LENGTH',
      error: 'Secret must be between 4 and 240 characters.',
    };
  }
  if (title.length > 48) {
    return {
      ok: false,
      code: 'TITLE_TOO_LONG',
      error: 'Title cannot exceed 48 characters.',
    };
  }
  if (containsAbuse(title) || containsAbuse(message)) {
    return {
      ok: false,
      code: 'MODERATION_BLOCKED',
      error: 'Submission blocked by moderation guard.',
    };
  }
  if (URL_PATTERN.test(message) || URL_PATTERN.test(title)) {
    return {
      ok: false,
      code: 'LINKS_NOT_ALLOWED',
      error: 'External links are not permitted in the Star Vault.',
    };
  }

  return {
    ok: true,
    title: title || `Fragment #${fallbackIndex}`,
    message,
  };
}
