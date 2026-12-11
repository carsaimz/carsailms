// Carsai LMS — Card único do Design System (não shadcn genérico)
import React from 'react';
import { cn } from '@/lib/utils';

interface CarsaiCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  variant?: 'terra' | 'savana' | 'azul' | 'papel';
  hover?: boolean;
}

export function CarsaiCard({ className, children, variant = 'papel', hover = true, ...props }: CarsaiCardProps) {
  const variants = {
    papel: 'bg-carsai-papel border border-carsai-terra/10 shadow-carsai',
    terra: 'bg-carsai-terra border border-carsai-terra/20 shadow-carsai text-white',
    savana: 'bg-carsai-savana border border-carsai-savana/20 shadow-carsai text-white',
    azul: 'bg-carsai-azul border border-carsai-azul/20 shadow-carsai text-white',
  };

  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden transition-all duration-300',
        hover && 'hover:translate-y-[-4px] hover:shadow-carsai-lg',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CarsaiCardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 py-4 border-b border-carsai-terra/5 bg-carsai-papel/50', className)} {...props}>
      {children}
    </div>
  );
}

export function CarsaiCardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 py-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CarsaiCardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 py-4 border-t border-carsai-terra/5 bg-carsai-papel/50', className)} {...props}>
      {children}
    </div>
  );
}