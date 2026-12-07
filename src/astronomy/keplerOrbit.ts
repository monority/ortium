export interface KeplerPoint {
  x: number;
  z: number;
  radius: number;
  speedFactor: number;
}

const TWO_PI = Math.PI * 2;

/**
 * Solves Kepler's equation M = E - e * sin(E) via Newton-Raphson iteration,
 * then converts eccentric anomaly E into true anomaly nu.
 */
export function meanToTrueAnomaly(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.max(0, Math.min(0.85, eccentricity));
  if (e < 1e-4) return meanAnomalyRad;
  let M = meanAnomalyRad % TWO_PI;
  if (M < 0) M += TWO_PI;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 4; i += 1) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / Math.max(1e-6, fp);
  }
  const sinNu = (Math.sqrt(1 - e * e) * Math.sin(E)) / (1 - e * Math.cos(E));
  const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
  return Math.atan2(sinNu, cosNu);
}

/**
 * Computes heliocentric XZ coordinates on a rotated Keplerian ellipse with
 * focus at the origin (Sol), plus Kepler's 2nd-law angular speed factor.
 */
export function computeKeplerPoint(
  semiMajor: number,
  eccentricity: number,
  perihelionRad: number,
  trueAnomalyRad: number,
): KeplerPoint {
  const e = Math.max(0, Math.min(0.85, eccentricity));
  const denom = 1 + e * Math.cos(trueAnomalyRad);
  const r = (semiMajor * (1 - e * e)) / Math.max(0.15, denom);
  const theta = trueAnomalyRad + perihelionRad;
  const ratio = semiMajor / Math.max(1e-3, r);
  const speedFactor = Math.min(2.4, Math.max(0.45, ratio * ratio));
  return {
    x: Math.cos(theta) * r,
    z: Math.sin(theta) * r,
    radius: r,
    speedFactor,
  };
}
