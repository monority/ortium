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

const URL_PATTERN = /https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|gg|xyz)\b/i;

export interface ValidationResult {
  ok: boolean;
  error?: string;
  title?: string;
  message?: string;
}

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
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
    return { ok: false, error: 'Secret must be between 4 and 240 characters.' };
  }
  if (title.length > 48) {
    return { ok: false, error: 'Title cannot exceed 48 characters.' };
  }
  if (containsAbuse(title) || containsAbuse(message)) {
    return { ok: false, error: 'Submission blocked by moderation guard.' };
  }
  if (URL_PATTERN.test(message) || URL_PATTERN.test(title)) {
    return { ok: false, error: 'External links are not permitted in the Secret Vault.' };
  }

  return {
    ok: true,
    title: title || `Fragment #${fallbackIndex}`,
    message,
  };
}
