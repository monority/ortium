/**
 * True J2000 equatorial spherical projection matching ORTIUM's interior sky-dome frame:
 *  - RA = 0h sits on -Z (Vernal Equinox), increasing eastward (counter-clockwise looking from +Y,
 *    so east is to the left when observing outward from the origin — authentic planetarium sky view).
 *  - Dec = +90 deg sits on +Y (North Celestial Pole, Polaris).
 */
export function raDecToCartesian(
  raHours: number,
  decDeg: number,
  radius: number,
): [number, number, number] {
  const raRad = (raHours / 24) * Math.PI * 2;
  const decRad = (decDeg * Math.PI) / 180;
  const cosDec = Math.cos(decRad);
  const x = -radius * cosDec * Math.sin(raRad);
  const y = radius * Math.sin(decRad);
  const z = -radius * cosDec * Math.cos(raRad);
  return [Number(x.toFixed(2)), Number(y.toFixed(2)), Number(z.toFixed(2))];
}

/**
 * Inverse J2000 equatorial coordinates from any unit world view direction vector.
 */
export function directionToRaDec(dx: number, dy: number, dz: number): {
  raHours: number;
  decDeg: number;
} {
  const raHours = ((Math.atan2(-dx, -dz) / (Math.PI * 2) + 1) % 1) * 24;
  const clampedY = Math.max(-1, Math.min(1, dy));
  const decDeg = (Math.asin(clampedY) * 180) / Math.PI;
  return { raHours, decDeg };
}
