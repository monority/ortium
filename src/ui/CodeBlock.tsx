import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { cn } from './cn';

export interface CodeBlockProps {
  title?: string;
  language?: string;
  code: string;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}

export function CodeBlock({
  title,
  language,
  code,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]',
        className,
      )}
    >
      {(title || language) && (
        <div className="flex items-center justify-between gap-4 border-b border-[var(--mr-border-subtle)] bg-[var(--mr-bg-field)] px-3.5 py-2">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--mr-text-secondary)]">
            {title && <span className="text-[var(--mr-text-primary)]">{title}</span>}
            {title && language && <span aria-hidden="true">·</span>}
            {language && <span>{language}</span>}
          </div>
          <Button variant="ghost" size="xs" onClick={handleCopy}>
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? copiedLabel : copyLabel}
          </Button>
        </div>
      )}
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-[var(--mr-text-primary)] tabular-nums">
        <code>{code}</code>
      </pre>
    </div>
  );
}
