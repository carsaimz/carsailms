// Carsai LMS — Input único do Design System (não shadcn genérico)
import React from 'react';
import { cn } from '@/lib/utils';

interface CarsaiInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function CarsaiInput({ className, label, error, ...props }: CarsaiInputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-bold text-carsai-fg/80 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        className={cn(
          'w-full px-4 py-3 rounded-[var(--carsai-radius)] bg-carsai-papel/50 border border-carsai-terra/10',
          'text-carsai-fg placeholder-carsai-fg/30',
          'focus:outline-none focus-visible:outline-none focus:border-carsai-terra focus-visible:border-carsai-terra focus:ring-2 focus-visible:ring-2 focus:ring-carsai-terra/20 focus-visible:ring-carsai-terra/30',
          'transition-all duration-200',
          error && 'border-carsai-terra/50 focus:ring-carsai-terra/50',
          className,
        )}
        {...props}
      />
      {error && (
        <span className="text-xs text-carsai-terra font-semibold bg-carsai-terra/10 px-3 py-1 rounded-lg">
          {error}
        </span>
      )}
    </div>
  );
}