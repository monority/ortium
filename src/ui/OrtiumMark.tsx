import { cn } from './cn';

export interface OrtiumMarkProps {
  className?: string;
}

export function OrtiumMark({ className }: OrtiumMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn('h-4 w-4 shrink-0 text-[var(--mr-accent-solid)]', className)}
    >
      <circle cx="16" cy="16" r="9.2" stroke="currentColor" strokeWidth="1.25" />
      <ellipse
        cx="16"
        cy="16"
        rx="13.6"
        ry="5.1"
        transform="rotate(-41 16 16)"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M16 9.6L16.8 14.7L20.1 11.9L17.3 15.2L22.4 16L17.3 16.8L20.1 20.1L16.8 17.3L16 22.4L15.2 17.3L11.9 20.1L14.7 16.8L9.6 16L14.7 15.2L11.9 11.9L15.2 14.7Z"
        fill="currentColor"
      />
    </svg>
  );
}
