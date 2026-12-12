// Carsai LMS — Layout Shell único para áreas autenticadas (não shadcn genérico)
'use client';
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, BookOpen, GraduationCap, Award, Users, ShieldCheck, Mail,
  Settings, LogOut, Play, Clock, Star, Building2, Handshake, ArrowLeft, Menu, X,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useApp } from '@/store/app';
import { cn } from '@/lib/utils';
import { CarsaiBadge } from '@/components/ui/carsai-badge';
import { CarsaiButton } from '@/components/ui/carsai-button';

interface NavItem {
  key: string;
  label: string;
  icon: React.ElementType;
  role?: 'student' | 'instructor' | 'admin' | 'organization' | 'partner';
}

interface CarsaiAreaShellProps {
  area: 'student' | 'instructor' | 'admin' | 'organization' | 'partner';
  items: NavItem[];
  children: React.ReactNode;
}

export function CarsaiAreaShell({ area, items, children }: CarsaiAreaShellProps) {
  const { t } = useI18n();
  const { profile, navigate, route, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const visibleItems = items.filter(
    (i) => !i.role || i.role === area || i.role === profile?.role
  );

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    setSidebarOpen(isMobile ? false : true);
  }, [isMobile]);

  return (
    <div className="bg-carsai-bg min-h-screen text-carsai-fg relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-carsai-terra/5 rounded-bl-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-carsai-savana/5 rounded-tr-full blur-3xl pointer-events-none" />

      {mobileSidebar && (
        <div
          className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
          onClick={() => setMobileSidebar(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full w-64 bg-carsai-papel border-r border-carsai-terra/10 z-30 transition-transform duration-300',
          sidebarOpen || mobileSidebar ? 'translate-x-0' : '-translate-x-full',
          isMobile ? 'translate-x-full' : 'translate-x-0',
          isMobile && mobileSidebar ? 'translate-x-0' : '',
          isMobile ? 'z-50' : 'z-30'
        )}
      >
        <div className="flex items-center justify-between px-5 py-6 border-b border-carsai-terra/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-carsai-terra rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <span className="font-bold text-carsai-fg text-sm leading-tight">
              Carsai
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-carsai-terra/5 text-carsai-fg"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <div className="py-4 space-y-1 px-3">
          {visibleItems.map((item) => {
            const active = route === item.key || route?.startsWith(item.key + '/');
            return (
              <button
                key={item.key}
                onClick={() => {
                  navigate(item.key);
                  if (isMobile) setMobileSidebar(false);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200',
                  active
                    ? 'bg-carsai-terra text-white shadow-carsai'
                    : 'text-carsai-fg/70 hover:bg-carsai-terra/5 hover:text-carsai-terra',
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{t(item.label) || item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="absolute bottom-0 w-full border-t border-carsai-terra/10 p-4">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-carsai-terra hover:bg-carsai-terra/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('logout') || 'Sair'}</span>
          </button>
        </div>
      </aside>
      {/* Área Principal */}
      <main
        className={cn(
          'transition-margin-left duration-300',
          isMobile ? 'ml-0' : 'ml-64',
          'min-h-screen py-8 px-4 sm:px-6 lg:px-8'
        )}
      >
        {/* Header da página */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="carsai-heading text-2xl md:text-3xl text-carsai-fg font-bold mb-1">
              {visibleItems.find((i) => i.key === route)?.label || route}
            </h1>
            <p className="text-carsai-fg/60 text-sm">
              {t(`area.${area}.subtitle`) || 'Gerencie seus dados e atividades'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebar(!mobileSidebar)}
              className="md:hidden p-2 rounded-lg hover:bg-carsai-terra/5 text-carsai-fg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-carsai-terra/10">
              <div className="w-8 h-8 rounded-full bg-carsai-savana flex items-center justify-center text-white font-bold text-xs overflow-hidden">
                {profile?.email?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-carsai-fg">{profile?.email || 'Utilizador'}</p>
                <p className="text-xs text-carsai-fg/50 capitalize">{profile?.role || 'student'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="carsai-body">{children}</div>
      </main>
    </div>
  );
}
