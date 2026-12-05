import type { TextareaHTMLAttributes } from 'react';
import { cn } from './cn';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn('mr-field resize-none px-3 py-2.5 leading-relaxed', className)}
      {...rest}
    />
  );
}
