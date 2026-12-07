const BLOCKED_TERMS = [
  'nigger',
  'faggot',
  'kike',
  'chink',
  'spic',
  'retard',
  'kill yourself',
  'kys',
];

const INVISIBLE_CONTROL_PATTERN = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;
const URL_PATTERN = /https?:\/\/|www\.|t\.me\/|[a-z0-9-]+\.(com|net|org|io|gg|xyz|fr|dev|app|co|me|ly|tv)\b/i;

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

function containsAbuse(text: string): boolean {
  const lowered = text.toLowerCase();
  return BLOCKED_TERMS.some((term) => lowered.includes(term));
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
      error: 'External links are not permitted in the Secret Vault.',
    };
  }

  return {
    ok: true,
    title: title || `Fragment #${fallbackIndex}`,
    message,
  };
}
