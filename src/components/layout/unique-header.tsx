'use client';

// Carsai LMS — Header único (design não-IA, inspirado em capulana e identidade moçambicana)
import React, { useState } from 'react';
import { Menu, X, Search, Bell, GraduationCap, BookOpen, Heart, Share2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useApp } from '@/store/app';
import { cn } from '@/lib/utils';

export function UniqueHeader() {
  const { t, lang } = useI18n();
  const { navigate, profile } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { key: 'home', label: t('nav.home'), href: 'home' },
    { key: 'courses', label: t('nav.courses'), href: 'courses' },
    { key: 'blog', label: t('nav.blog'), href: 'blog' },
    { key: 'about', label: t('nav.about'), href: 'about' },
    { key: 'contact', label: t('nav.contact'), href: 'contact' },
  ];

  return (
    <header className="relative z-40">
      <div className="bg-carsai-papel/95 backdrop-blur-md border-b border-carsai-terra/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo / Brand */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('home')}>
              <div className="w-10 h-10 bg-carsai-terra rounded-lg flex items-center justify-center shadow-md shadow-carsai-terra/20">
                <span className="text-white font-black text-xl tracking-tighter">C</span>
              </div>
              <div>
                <div className="font-bold text-carsai-fg text-lg leading-tight tracking-tight">Carsai</div>
                <div className="text-[10px] text-carsai-terra/70 uppercase tracking-widest font-bold">LMS · Moçambique</div>
              </div>
            </div>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => navigate(item.href)}
                  className="text-sm font-semibold text-carsai-fg/80 hover:text-carsai-terra transition-colors px-3 py-2 rounded-md hover:bg-carsai-terra/5"
                >
                  {item.label}
                </button>
              ))}
              <div className="flex items-center gap-4">
                <button className="text-carsai-fg/60 hover:text-carsai-terra p-2 rounded-lg hover:bg-carsai-terra/5">
                  <Search className="w-5 h-5" />
                </button>
                <button className="text-carsai-fg/60 hover:text-carsai-terra p-2 rounded-lg hover:bg-carsai-terra/5">
                  <Bell className="w-5 h-5" />
                </button>
                {profile ? (
                  <button className="carsai-btn-primary text-xs px-4 py-2" onClick={() => navigate('profile')}>
                    {t('nav.profile')}
                  </button>
                ) : (
                  <button className="carsai-btn-outline text-xs px-4 py-2" onClick={() => navigate('auth')}>
                    {t('nav.login')}
                  </button>
                )}
              </div>
            </div>

            {/* Mobile toggle */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded-lg hover:bg-carsai-terra/5 text-carsai-fg"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="bg-carsai-papel border-b border-carsai-terra/10 px-4 sm:px-6 lg:px-8 pb-4">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => { navigate(item.href); setMobileOpen(false); }}
                  className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-carsai-fg hover:bg-carsai-terra/5 rounded-lg"
                >
                  {item.label}
                  <ChevronRightMobile />
                </button>
              ))}
              <div className="pt-4 border-t border-carsai-terra/10 space-y-2">
                <button
                  onClick={() => { setMobileOpen(false); }}
                  className="carsai-btn-outline w-full text-xs py-2.5"
                >
                  {t('nav.login')}
                </button>
                {profile && (
                  <button
                    onClick={() => { setMobileOpen(false); navigate('profile'); }}
                    className="carsai-btn-primary w-full text-xs py-2.5"
                  >
                    {t('nav.profile')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function ChevronRightMobile() {
  return (
    <svg className="w-4 h-4 text-carsai-terra/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
    </svg>
  );
}