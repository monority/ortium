import type { SpectralKey } from '../data/celestialCatalog';
import { cn } from './cn';

export interface SpectralDotProps {
  spectral?: SpectralKey;
  className?: string;
}

export function SpectralDot({ spectral, className }: SpectralDotProps) {
  return (
    <span
      aria-hidden="true"
      data-spectral={spectral}
      className={cn('mr-spectral-dot', className)}
    />
  );
}
