import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { CONSTELLATION_GROUPS } from '../src/data/constellationGroups';
import { DEEP_SKY_OBJECTS } from '../src/data/deepSkyCatalog';
import { HALLEY_COMET, OBSERVATORY_STARS, SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, SPACECRAFT_CATALOG, SPECTRAL_CLASSES, type SpectralKey } from '../src/data/celestialCatalog';
import {
  localizeComet,
  localizeConstellationName,
  localizeDeepSky,
  localizeMoon,
  localizePlanet,
  localizeSol,
  localizeSpacecraft,
  localizeSpectralLabel,
  localizeStar,
} from '../src/i18n/catalogLocalization';
import { CONSTELLATION_NAMES_FR } from '../src/i18n/catalogSkyFr';
import { getLocalizedDocsCatalog } from '../src/i18n/docsCatalogFr';
import { DOCS_COPY } from '../src/i18n/docsCopy';
import { MODALS_DICTIONARY } from '../src/i18n/modalsDictionary';
import { UI_DICTIONARY } from '../src/i18n/uiDictionary';

function assertSameShape(enObj: unknown, frObj: unknown, path: string): void {
  if (typeof enObj === 'string') {
    assert.equal(typeof frObj, 'string', `Expected string at ${path}`);
    assert.ok((frObj as string).trim().length > 0, `Empty FR string at ${path}`);
    assert.ok(enObj.trim().length > 0, `Empty EN string at ${path}`);
    return;
  }
  if (Array.isArray(enObj)) {
    assert.ok(Array.isArray(frObj), `Expected array at ${path}`);
    assert.equal((frObj as unknown[]).length, enObj.length, `Array length mismatch at ${path}`);
    enObj.forEach((item, i) => assertSameShape(item, (frObj as unknown[])[i], `${path}[${i}]`));
    return;
  }
  if (enObj && typeof enObj === 'object') {
    assert.ok(frObj && typeof frObj === 'object', `Expected object at ${path}`);
    const enKeys = Object.keys(enObj as Record<string, unknown>).sort();
    const frKeys = Object.keys(frObj as Record<string, unknown>).sort();
    assert.deepEqual(frKeys, enKeys, `Key mismatch at ${path}`);
    for (const k of enKeys) {
      assertSameShape(
        (enObj as Record<string, unknown>)[k],
        (frObj as Record<string, unknown>)[k],
        `${path}.${k}`,
      );
    }
  }
}

describe('Bilingual FR/EN i18n parity & catalog localization', () => {
  it('maintains 100% recursive key parity across UI, Modals, and Docs dictionaries', () => {
    assertSameShape(UI_DICTIONARY.en, UI_DICTIONARY.fr, 'UI_DICTIONARY');
    assertSameShape(MODALS_DICTIONARY.en, MODALS_DICTIONARY.fr, 'MODALS_DICTIONARY');
    assertSameShape(DOCS_COPY.en, DOCS_COPY.fr, 'DOCS_COPY');
  });

  it('provides matching localized Docs catalog sections, realms, specimens, tokens, API, and shortcuts', () => {
    const en = getLocalizedDocsCatalog('en');
    const fr = getLocalizedDocsCatalog('fr');
    assert.equal(fr.navGroups.length, en.navGroups.length);
    assert.equal(fr.realms.length, en.realms.length);
    assert.equal(fr.pipeline.length, en.pipeline.length);
    assert.equal(fr.specimens.length, en.specimens.length);
    assert.equal(fr.tokens.length, en.tokens.length);
    assert.equal(fr.vaultApi.length, en.vaultApi.length);
    assert.equal(fr.shortcuts.length, en.shortcuts.length);
  });

  it('localizes Sol, all 9 planets, all 10 moons, Halley, all 3 spacecraft, all 7 DSOs, and all 22 constellations', () => {
    assert.equal(SOL_BODY.name, 'Sun');
    assert.equal(localizeSol(SOL_BODY, 'fr').name, 'Soleil');
    assert.equal(HALLEY_COMET.name, 'Halley’s Comet');
    assert.equal(localizeComet(HALLEY_COMET, 'fr').name, 'Comète de Halley');

    for (const p of SOLAR_PLANETS) {
      const fr = localizePlanet(p, 'fr');
      assert.ok(fr.name.length > 0 && fr.summary.length > 10, `Planet FR missing: ${p.id}`);
    }
    for (const m of SOLAR_MOONS) {
      const fr = localizeMoon(m, 'fr');
      assert.ok(fr.name.length > 0 && fr.summary.length > 10, `Moon FR missing: ${m.id}`);
    }
    for (const sc of SPACECRAFT_CATALOG) {
      const fr = localizeSpacecraft(sc, 'fr');
      assert.ok(fr.designation.length > 0 && fr.summary.length > 10, `Spacecraft FR missing: ${sc.id}`);
    }
    for (const dso of DEEP_SKY_OBJECTS) {
      const fr = localizeDeepSky(dso, 'fr');
      assert.ok(fr.name.length > 0 && fr.note.length > 10, `DSO FR missing: ${dso.id}`);
    }
    for (const group of CONSTELLATION_GROUPS) {
      assert.ok(group.name in CONSTELLATION_NAMES_FR, `Constellation FR missing: ${group.name}`);
      assert.ok(localizeConstellationName(group.name, 'fr').length > 0);
    }
    for (const key of Object.keys(SPECTRAL_CLASSES) as SpectralKey[]) {
      assert.ok(localizeSpectralLabel(key, 'fr').startsWith('Classe '));
    }
    assert.equal(localizeStar(OBSERVATORY_STARS[0], 'fr').constellation, 'Grand Chien');
  });

  it('keeps all component copy centralized in src/i18n with zero inline locale ternaries', () => {
    const componentsDir = path.resolve(process.cwd(), 'src/components');
    const violations: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
          const content = fs.readFileSync(full, 'utf8');
          if (/locale\s*===?\s*['"](?:fr|en)['"]\s*\?/.test(content)) {
            violations.push(path.relative(process.cwd(), full));
          }
        }
      }
    };

    walk(componentsDir);
    assert.deepEqual(violations, [], `Found inline locale ternaries in: ${violations.join(', ')}`);
  });
});
