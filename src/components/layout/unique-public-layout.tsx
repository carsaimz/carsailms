// Carsai LMS — Layout público único (não shadcn genérico)
// Envolve páginas públicas com UniqueHeader + UniqueFooter

'use client';
import React from 'react';
import { UniqueHeader } from '@/components/layout/unique-header';
import { UniqueFooter } from '@/components/layout/unique-footer';

interface UniquePublicLayoutProps {
  children: React.ReactNode;
}

export function UniquePublicLayout({ children }: UniquePublicLayoutProps) {
  return (
    <div className="bg-carsai-bg text-carsai-fg min-h-screen selection:bg-carsai-terra/30 selection:text-carsai-fg">
      <UniqueHeader />
      <main className="carsai-body">{children}</main>
      <UniqueFooter />
    </div>
  );
}