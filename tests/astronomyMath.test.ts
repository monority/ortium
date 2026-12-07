import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CONSTELLATION_GROUPS } from '../src/data/constellationGroups';
import { computeKeplerPoint, meanToTrueAnomaly } from '../src/astronomy/keplerOrbit';
import { OBSERVATORY_STARS } from '../src/data/observatoryCatalog';
import {
  COMPARABLE_BODIES,
  computeScaleComparison,
  formatDiameter,
} from '../src/data/scaleComparatorCatalog';

describe('Keplerian orbital mechanics', () => {
  it('returns exact circular coordinates when eccentricity is zero', () => {
    const nu = meanToTrueAnomaly(Math.PI / 2, 0);
    assert.ok(Math.abs(nu - Math.PI / 2) < 1e-6);
    const pt = computeKeplerPoint(100, 0, 0, Math.PI / 2);
    assert.ok(Math.abs(pt.radius - 100) < 1e-6);
    assert.ok(Math.abs(pt.speedFactor - 1) < 1e-6);
  });

  it('satisfies perihelion/aphelion radii and Kepler 2nd-law speed scaling', () => {
    const a = 120;
    const e = 0.25;
    const peri = computeKeplerPoint(a, e, 0, 0);
    const aphe = computeKeplerPoint(a, e, 0, Math.PI);

    assert.ok(Math.abs(peri.radius - a * (1 - e)) < 1e-5, 'perihelion radius should equal a(1-e)');
    assert.ok(Math.abs(aphe.radius - a * (1 + e)) < 1e-5, 'aphelion radius should equal a(1+e)');
    assert.ok(peri.speedFactor > 1.25, 'planet must move faster at perihelion');
    assert.ok(aphe.speedFactor < 0.85, 'planet must move slower at aphelion');
  });

  it('keeps meanToTrueAnomaly monotonic across an eccentric orbit', () => {
    const e = 0.206; // Mercury
    const samples = [0, 0.5, 1.2, 2.4, Math.PI];
    const resolved = samples.map((m) => meanToTrueAnomaly(m, e));
    for (let i = 1; i < resolved.length; i += 1) {
      assert.ok(resolved[i] > resolved[i - 1], 'true anomaly must increase monotonically');
    }
    assert.ok(resolved[1] > samples[1], 'true anomaly leads mean anomaly in first half of orbit');
  });
});

describe('Scale comparator math', () => {
  it('computes accurate linear and log ratios between Earth and Jupiter', () => {
    const earth = COMPARABLE_BODIES.find((b) => b.id === 'earth');
    const jupiter = COMPARABLE_BODIES.find((b) => b.id === 'jupiter');
    assert.ok(earth && jupiter);

    const linear = computeScaleComparison(earth, jupiter, 'linear');
    const dominant = 1 / linear.ratio;
    assert.ok(dominant > 10.9 && dominant < 11.1);
    assert.equal(linear.largerSide, 'right');
    assert.equal(linear.rightNorm, 1);
    assert.ok(linear.leftNorm < 0.12);

    const logFit = computeScaleComparison(earth, jupiter, 'log');
    assert.ok(logFit.leftNorm > linear.leftNorm, 'log fit should keep smaller body clearly visible');
    assert.equal(logFit.rightNorm, 1);
  });

  it('handles equal bodies and formats sub-kilometer spacecraft spans cleanly', () => {
    const iss = COMPARABLE_BODIES.find((b) => b.id === 'iss');
    assert.ok(iss);
    const same = computeScaleComparison(iss, iss, 'linear');
    assert.equal(same.largerSide, 'equal');
    assert.equal(same.ratio, 1);
    assert.equal(formatDiameter(0.109), '109 m');
    assert.equal(formatDiameter(12742), '12,742 km');
  });
});

describe('Extended J2000 constellation catalog integrity', () => {
  it('contains 22 constellations with every referenced star present in OBSERVATORY_STARS', () => {
    assert.equal(CONSTELLATION_GROUPS.length, 22);
    const starIds = new Set(OBSERVATORY_STARS.map((s) => s.id));
    assert.ok(starIds.size >= 85, `expected at least 85 unique catalog stars, got ${starIds.size}`);

    for (const group of CONSTELLATION_GROUPS) {
      assert.ok(group.edges.length >= 2, `${group.name} should have at least 2 edges`);
      for (const [a, b] of group.edges) {
        assert.ok(starIds.has(a), `Missing star "${a}" in constellation ${group.name}`);
        assert.ok(starIds.has(b), `Missing star "${b}" in constellation ${group.name}`);
      }
      for (const id of group.starIds) {
        assert.ok(starIds.has(id), `Missing starId "${id}" in constellation ${group.name}`);
      }
    }
  });
});
