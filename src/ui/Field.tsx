import type { ReactNode } from 'react';

export interface FieldProps {
  id: string;
  label: string;
  optional?: boolean;
  optionalLabel?: string;
  counter?: string;
  children: ReactNode;
}

export function Field({
  id,
  label,
  optional,
  optionalLabel = '(optional)',
  counter,
  children,
}: FieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-medium text-[var(--mr-text-primary)]">
          {label}
          {optional && (
            <span className="ml-1 text-[var(--mr-text-tertiary)]">{optionalLabel}</span>
          )}
        </label>
        {counter && (
          <span className="font-mono text-[11px] tabular-nums text-[var(--mr-text-tertiary)]">
            {counter}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
