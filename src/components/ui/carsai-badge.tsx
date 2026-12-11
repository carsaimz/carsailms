// Carsai LMS — Badge único do Design System (não shadcn genérico)
import React from 'react';
import { cn } from '@/lib/utils';

interface CarsaiBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'terra' | 'savana' | 'azul' | 'ocre' | 'outline';
}

export function CarsaiBadge({ className, variant = 'terra', children, ...props }: CarsaiBadgeProps) {
  const variants = {
    terra: 'bg-carsai-terra/10 text-carsai-terra-dark border border-carsai-terra/20',
    savana: 'bg-carsai-savana/10 text-carsai-savana border border-carsai-savana/20',
    azul: 'bg-carsai-azul/10 text-carsai-azul border border-carsai-azul/20',
    ocre: 'bg-carsai-ocre/10 text-carsai-terra-dark border border-carsai-ocre/20',
    outline: 'bg-transparent text-carsai-fg/60 border border-carsai-terra/10',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}