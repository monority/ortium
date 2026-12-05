import { cn } from './cn';

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

export interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: 'underline' | 'segmented';
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'underline',
  className,
}: SegmentedTabsProps<T>) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'inline-flex items-center rounded-[4px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] p-0.5',
          className,
        )}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className={cn(
                'rounded-[3px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                active
                  ? 'bg-[var(--mr-bg-raised)] text-[var(--mr-text-primary)] shadow-[var(--mr-shadow-sm)]'
                  : 'text-[var(--mr-text-secondary)] hover:text-[var(--mr-text-primary)]',
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('flex items-center gap-4 sm:gap-7', className)}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(opt.id)}
            className={cn(
              'h-14 border-b text-xs font-medium whitespace-nowrap transition-colors sm:text-[13px]',
              active
                ? 'border-[var(--mr-accent-solid)] text-[var(--mr-text-primary)]'
                : 'border-transparent text-[var(--mr-text-secondary)] hover:text-[var(--mr-text-primary)]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </nav>
  );
}
