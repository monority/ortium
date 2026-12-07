import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateVaultSubmission } from '../server/moderation.ts';
import { checkBurstLimit } from '../server/rateLimit.ts';
import {
  formatSolarMetric,
  mapLumY,
  mapScaleDiscRadius,
  mapTempX,
} from '../src/astronomy/stellarMetrics.ts';
import { slugifyFilename } from '../src/engine/captureSnapshot.ts';
import { resolveHoverLabel } from '../src/engine/labels/hoverLabelResolver.ts';
import type { VaultStarDTO } from '../src/engine/types.ts';
import { MODALS_EN } from '../src/i18n/dictionaries/modalsEn.ts';
import { MODALS_FR } from '../src/i18n/dictionaries/modalsFr.ts';
import { translateVaultError } from '../src/i18n/vaultErrorTranslator.ts';
import { buildSearchIndex, filterSearchEntries } from '../src/utils/searchIndex.ts';
import { resolveShareDetails } from '../src/utils/shareDetails.ts';
import { formatOriginRegion, formatStarTimestamp, formatUtcCountdown } from '../src/utils/timeFormat.ts';

const SAMPLE_VAULT_STARS: VaultStarDTO[] = [
  {
    id: 'star-demo-1',
    title: 'Aurore Boréale',
    message: 'Un signal calme dans la nuit.',
    spectralClass: 'O',
    x: 12,
    y: 4,
    z: -8,
    createdAt: '2026-12-07T00:00:00.000Z',
    lastVisitedAt: '2026-12-07T00:00:00.000Z',
    visitCount: 5,
    luminosity: 0.72,
    originRegion: 'FR',
    isMine: true,
  },
];

describe('Moderation & Burst Rate Limiting', () => {
  it('strips zero-width and BiDi Unicode controls and catches extended TLDs', () => {
    const clean = validateVaultSubmission('Étoile\u200B Nord', 'Un\u202E message clair et calme.', 1);
    assert.equal(clean.ok, true);
    if (clean.ok) {
      assert.equal(clean.title, 'Étoile Nord');
      assert.equal(clean.message, 'Un message clair et calme.');
    }

    const linkFr = validateVaultSubmission('Test', 'Regarde mon site ortium.fr maintenant', 2);
    assert.equal(linkFr.ok, false);
    if (!linkFr.ok) assert.equal(linkFr.code, 'LINKS_NOT_ALLOWED');

    const linkTg = validateVaultSubmission('Test', 'Rejoins t.me/spamchannel vite', 3);
    assert.equal(linkTg.ok, false);
    if (!linkTg.ok) assert.equal(linkTg.code, 'LINKS_NOT_ALLOWED');

    const shortMsg = validateVaultSubmission('Test', 'ok', 4);
    assert.equal(shortMsg.ok, false);
    if (!shortMsg.ok) assert.equal(shortMsg.code, 'INVALID_MESSAGE_LENGTH');

    const frAbuse = validateVaultSubmission('Test', 'Espèce de c0nnard va te tuer', 5);
    assert.equal(frAbuse.ok, false);
    if (!frAbuse.ok) assert.equal(frAbuse.code, 'MODERATION_BLOCKED');

    const frAccentAbuse = validateVaultSubmission('Test', 'Quel enculé sérieux', 6);
    assert.equal(frAccentAbuse.ok, false);
    if (!frAccentAbuse.ok) assert.equal(frAccentAbuse.code, 'MODERATION_BLOCKED');

    const discordSpam = validateVaultSubmission('Test', 'Rejoins discord.gg/abc123', 7);
    assert.equal(discordSpam.ok, false);
    if (!discordSpam.ok) assert.equal(discordSpam.code, 'LINKS_NOT_ALLOWED');

    // Evasion resistance: repeated letters, spaced-out letters, asterisk masking, common FR/EN vulgarity
    const evasionSamples = [
      'fuuuuuck this sky',
      'puuuuute de nuit',
      'p u t e ici',
      'f u c k off',
      'f*ck le ciel',
      'p*tain sérieux',
      'grosse merde',
      'ta gueule merci',
      'sale nazi dehors',
      'm0therfucker',
    ];
    for (const sample of evasionSamples) {
      const res = validateVaultSubmission('Test', sample, 8);
      assert.equal(res.ok, false, `Expected moderation to block: ${sample}`);
      if (!res.ok) assert.equal(res.code, 'MODERATION_BLOCKED');
    }

    // Zero false positives on astronomy & everyday French/English vocabulary
    const safeSamples = [
      'Une constellation tranquille au-dessus de la campagne.',
      'Orbite elliptique de Cassiopée et reflet violet sur Uranus.',
      'Habiter une seconde sous les étoiles avec un cockpit silencieux.',
      'Classique observation de Titan au télescope.',
    ];
    for (const safe of safeSamples) {
      const res = validateVaultSubmission('Constellation', safe, 9);
      assert.equal(res.ok, true, `Expected moderation to allow: ${safe}`);
    }
  });

  it('enforces sliding burst limits and resets cleanly after window', () => {
    const key = `burst:test:${Date.now()}`;
    const t0 = 1_000_000;
    assert.equal(checkBurstLimit(key, 2, 10_000, t0), 0);
    assert.equal(checkBurstLimit(key, 2, 10_000, t0 + 100), 0);
    const retrySec = checkBurstLimit(key, 2, 10_000, t0 + 200);
    assert.ok(retrySec > 0 && retrySec <= 10);
    assert.equal(checkBurstLimit(key, 2, 10_000, t0 + 10_500), 0);
  });
});

describe('Pure Utilities & Bilingual Localization', () => {
  it('slugifies French diacritics cleanly in snapshot filenames', () => {
    const d = new Date('2026-12-07T12:00:00.000Z');
    assert.equal(slugifyFilename('Bételgeuse — Nébuleuse d’Orion', d), 'ortium-betelgeuse-nebuleuse-d-orion-2026-12-07.png');
    assert.equal(slugifyFilename('!!!', d), 'ortium-capture-2026-12-07.png');
  });

  it('formats UTC countdown safely including invalid or elapsed timestamps', () => {
    const now = Date.parse('2026-12-07T21:15:00.000Z');
    assert.equal(formatUtcCountdown('2026-12-08T00:00:00.000Z', now), '02h 45m');
    assert.equal(formatUtcCountdown('2026-12-07T20:00:00.000Z', now), '00h 00m');
    assert.equal(formatUtcCountdown('not-a-date', now), '00h 00m');
    assert.equal(formatOriginRegion('FR', 'fr'), 'France');
    assert.equal(formatOriginRegion('JP', 'fr'), 'Japon');
    assert.equal(formatOriginRegion('JP', 'en'), 'Japan');
    assert.equal(formatOriginRegion('Americas', 'fr'), 'Amériques');
    assert.equal(formatOriginRegion(null, 'fr'), null);
    assert.ok(formatStarTimestamp('2026-12-07T14:30:00.000Z', 'fr').length > 4);
    assert.equal(formatStarTimestamp('invalid', 'fr'), '');
  });

  it('matches accent-insensitive French and English queries in search index', () => {
    const index = buildSearchIndex(SAMPLE_VAULT_STARS, 'fr', {
      observatory: 'Observatoire',
      system: 'Système',
      vault: 'Sanctuaire',
    });
    const betel = filterSearchEntries(index, 'betelgeuse');
    assert.ok(betel.some((e) => e.target.kind === 'observatory-star' && e.target.id === 'betelgeuse'));

    const boreale = filterSearchEntries(index, 'boreale');
    assert.ok(boreale.some((e) => e.target.kind === 'vault-star' && e.target.id === 'star-demo-1'));

    const sun = filterSearchEntries(index, 'soleil');
    assert.ok(sun.some((e) => e.target.kind === 'sol'));
  });

  it('resolves hover labels and share details in both EN and FR', () => {
    const earthFr = resolveHoverLabel({ kind: 'planet', id: 'earth' }, SAMPLE_VAULT_STARS, 'fr');
    const earthEn = resolveHoverLabel({ kind: 'planet', id: 'earth' }, SAMPLE_VAULT_STARS, 'en');
    assert.ok(earthFr?.startsWith('Terre'));
    assert.ok(earthEn?.startsWith('Earth'));

    const vaultFr = resolveHoverLabel({ kind: 'vault-star', id: 'star-demo-1' }, SAMPLE_VAULT_STARS, 'fr');
    assert.equal(vaultFr, 'Aurore Boréale · Classe O');

    const shareFr = resolveShareDetails(
      { kind: 'vault-star', id: 'star-demo-1' },
      SAMPLE_VAULT_STARS,
      'fr',
      MODALS_FR.share,
      MODALS_FR.inspectors.vaultStar,
      'https://ortium.monority.dev',
    );
    assert.equal(shareFr.url, 'https://ortium.monority.dev/?star=star-demo-1');
    assert.match(shareFr.subtitle, /Classe O/);

    const shareEn = resolveShareDetails(
      null,
      SAMPLE_VAULT_STARS,
      'en',
      MODALS_EN.share,
      MODALS_EN.inspectors.vaultStar,
      'https://ortium.monority.dev',
    );
    assert.equal(shareEn.url, 'https://ortium.monority.dev');
  });

  it('computes HR diagram projections and translates structured Vault API errors', () => {
    assert.ok(mapTempX(30000) < mapTempX(3500), 'Hotter stars plot to the left on HR diagram');
    assert.ok(mapLumY(10000) < mapLumY(0.1), 'Brighter stars plot higher on HR diagram');
    assert.equal(formatSolarMetric(125000, 'L☉'), '125k L☉');
    assert.equal(formatSolarMetric(1.45, 'R☉'), '1.45 R☉');
    assert.ok(mapScaleDiscRadius(500) > mapScaleDiscRadius(1));

    const frQuota = translateVaultError({ code: 'DAILY_QUOTA_REACHED', message: 'raw' }, 'fr', 'fallback');
    assert.match(frQuota, /00:00 UTC/);
    const enCool = translateVaultError({ code: 'RESONATE_COOLDOWN', retryAfterSec: 7, message: 'raw' }, 'en', 'fallback');
    assert.match(enCool, /7s/);
    assert.equal(translateVaultError(null, 'fr', 'Erreur par défaut'), 'Erreur par défaut');
  });
});
