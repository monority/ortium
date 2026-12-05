import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface WordmarkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function WordmarkButton({
  type = 'button',
  className,
  children,
  ...rest
}: WordmarkButtonProps) {
  return (
    <button type={type} className={cn('mr-wordmark', className)} {...rest}>
      {children}
    </button>
  );
}
