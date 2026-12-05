import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface ListRowProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function ListRow({
  type = 'button',
  className,
  children,
  ...rest
}: ListRowProps) {
  return (
    <button type={type} className={cn('mr-list-row', className)} {...rest}>
      {children}
    </button>
  );
}
