import type * as THREE from 'three';
import { directionToRaDec } from '../../astronomy/j2000Projection';
import type { Locale } from '../../i18n/types';
import type { OrtiumMode } from '../types';

export function formatCameraTelemetry(
  mode: OrtiumMode,
  distanceToTarget: number,
  forwardDirection: THREE.Vector3,
  locale: Locale = 'en',
): string {
  if (mode === 'system') {
    const prefix = locale === 'fr' ? 'HÉLIOCENTRIQUE' : 'HELIOCENTRIC';
    const unit = locale === 'fr' ? 'UA' : 'AU';
    return `${prefix} · DIST ${(distanceToTarget / 66).toFixed(2)} ${unit}`;
  }
  const { raHours, decDeg } = directionToRaDec(forwardDirection.x, forwardDirection.y, forwardDirection.z);
  const h = Math.floor(raHours);
  const m = Math.floor((raHours - h) * 60);
  const realm = mode === 'vault' ? (locale === 'fr' ? 'SANCTUAIRE' : 'VAULT') : 'J2000';
  const raLabel = locale === 'fr' ? 'AD' : 'RA';
  const decLabel = locale === 'fr' ? 'DÉC' : 'DEC';
  return `${realm} · ${raLabel} ${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}m · ${decLabel} ${decDeg >= 0 ? '+' : '-'}${Math.abs(decDeg).toFixed(1)}°`;
}
