import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface DocsNavLinkProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  variant?: 'sidebar' | 'toc';
  children: ReactNode;
}

export function DocsNavLink({
  active = false,
  variant = 'sidebar',
  type = 'button',
  className,
  children,
  ...rest
}: DocsNavLinkProps) {
  return (
    <button
      type={type}
      aria-current={active ? 'location' : undefined}
      data-active={active ? 'true' : undefined}
      className={cn(variant === 'toc' ? 'mr-docs-toc-link' : 'mr-docs-link', className)}
      {...rest}
    >
      {children}
    </button>
  );
}
