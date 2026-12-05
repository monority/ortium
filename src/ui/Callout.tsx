import type { ReactNode } from 'react';
import { cn } from './cn';
import { Surface } from './Surface';

export interface CalloutProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function Callout({ title, children, className }: CalloutProps) {
  return (
    <Surface elevation="sunken" className={cn('p-4', className)}>
      <p className="text-xs font-semibold text-[var(--mr-text-primary)]">{title}</p>
      <div className="mt-1.5 text-sm leading-relaxed text-[var(--mr-text-secondary)]">
        {children}
      </div>
    </Surface>
  );
}
