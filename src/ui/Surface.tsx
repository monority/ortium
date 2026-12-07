import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from './cn';

export type SurfaceElevation = 'canvas' | 'sunken' | 'surface' | 'raised';

export interface SurfaceProps extends ComponentPropsWithRef<'div'> {
  elevation?: SurfaceElevation;
  children?: ReactNode;
}

export function Surface({
  elevation = 'surface',
  className,
  children,
  ...rest
}: SurfaceProps) {
  return (
    <div
      data-elevation={elevation}
      className={cn('mr-surface', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
