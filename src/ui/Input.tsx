import type { InputHTMLAttributes } from 'react';
import { cn } from './cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: 'sm' | 'md';
}

export function Input({
  inputSize = 'md',
  className,
  ...rest
}: InputProps) {
  return (
    <input
      className={cn(
        'mr-field',
        inputSize === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-[13px]',
        className,
      )}
      {...rest}
    />
  );
}
