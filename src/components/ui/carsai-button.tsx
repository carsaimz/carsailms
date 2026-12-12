// Carsai LMS — Botão único do Design System (não shadcn genérico)
import React from 'react';
import { cn } from '@/lib/utils';

interface CarsaiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'terra' | 'outline' | 'savana' | 'azul' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export function CarsaiButton({
  className,
  variant = 'terra',
  size = 'md',
  isLoading = false,
  children,
  ...props
}: CarsaiButtonProps) {
  const variants = {
    terra: 'bg-gradient-to-r from-carsai-terra to-carsai-terra-dark text-white shadow-carsai hover:shadow-carsai-lg',
    outline: 'border-2 border-carsai-terra text-carsai-terra bg-transparent hover:bg-carsai-terra hover:text-white',
    savana: 'bg-carsai-savana text-white hover:bg-carsai-savana-light hover:shadow-carsai-lg',    azul: 'bg-carsai-azul text-white hover:bg-carsai-azul-light hover:shadow-carsai-lg',
    ghost: 'bg-transparent text-carsai-fg hover:bg-carsai-terra/10',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--carsai-radius)] font-bold text-carsai-terra',
        'uppercase tracking-wider transition-all duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carsai-terra/30',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
      disabled={isLoading || props.disabled}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : (
        children
      )}
    </button>
  );
}