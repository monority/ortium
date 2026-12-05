import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface ChoiceTileProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  children: ReactNode;
}

export function ChoiceTile({
  selected,
  type = 'button',
  className,
  children,
  ...rest
}: ChoiceTileProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      data-selected={selected ? 'true' : undefined}
      className={cn('mr-choice', className)}
      {...rest}
    >
      {children}
    </button>
  );
}
