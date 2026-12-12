'use client';

// Carsai LMS — Footer único (design não-IA, com padrão capulana e cores da terra)
// v2.185.0: reintegrado do redesign-wip com as reparações da etapa 2 —
// • coluna «Plataforma» deixou de estar aninhada dentro da coluna da marca (JSX válido, render errado)
// • todos os links passam a navegar nas rotas reais da plataforma (antes: href="#")
// • redes sociais usam os URLs reais da marca (SOCIALS/SOCIAL_DEFAULTS do footer comprovado)
// • a versão deixa de estar hardcoded (v2.178.0) e passa a ler APP_VERSION
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { useApp } from '@/store/app';
import { Mail, Phone, MapPin } from 'lucide-react';
import { SOCIALS, SOCIAL_DEFAULTS } from '@/components/layout/header-footer';
import { APP_VERSION } from '@/lib/version';

export function UniqueFooter() {
  const { t } = useI18n();
  const { settings, navigate } = useApp();
  const year = new Date().getFullYear();
  const siteName = (settings?.site_name as string) || 'Carsai LMS';
  const tagline = (settings?.site_tagline as string) || 'Educação que transforma vidas';
  const email = (settings?.contact_email as string) || 'contato@carsai.co.mz';
  const phone = (settings?.contact_phone as string) || '+258 84 000 0000';
  const city = 'Maputo, Moçambique';

  const link = 'text-carsai-fg/70 hover:text-white transition-colors text-sm text-left';

  const platformLinks = [
    { label: t('footer.courses'), path: 'courses' },
    { label: t('footer.blog'), path: 'blog' },
    { label: t('footer.testimonials'), path: 'testimonials' },
    { label: t('footer.partners'), path: 'partners' },
  ];
  const studentLinks = [
    { label: t('footer.myCourses'), path: 'student/dashboard' },
    { label: t('footer.certificates'), path: 'student/dashboard' },
    { label: t('footer.grades'), path: 'student/grades' },
    { label: t('footer.support'), path: 'student/support' },
  ];
  const instructorLinks = [
    { label: t('footer.becomeInstructor'), path: 'become-instructor' },
    { label: t('footer.instructorDashboard'), path: 'instructor/dashboard' },
    { label: t('footer.courseBuilder'), path: 'instructor/course-editor' },
  ];
  const legalLinks = [
    { label: t('footer.terms'), path: 'terms' },
    { label: t('footer.privacy'), path: 'privacy' },
    { label: t('footer.cookies'), path: 'cookies' },
    { label: t('footer.dmca'), path: 'dmca' },
  ];
  const socialKeys = ['facebook', 'instagram', 'youtube', 'linkedin', 'twitter'];

  return (
    <footer className="bg-carsai-papel text-carsai-fg">
      <div className="bg-carsai-terra/90 px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-carsai-ocre rounded-lg flex items-center justify-center">
                  <span className="text-white font-black text-lg">C</span>
                </div>
                <div className="font-bold text-white text-lg leading-tight">{siteName}</div>
              </div>
              <p className="text-carsai-fg/60 text-sm leading-relaxed max-w-xs">
                {tagline}
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.platform')}</h4>
              <ul className="space-y-3">
                {platformLinks.map((l) => (
                  <li key={l.path}><button className={link} onClick={() => navigate(l.path)}>{l.label}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.students')}</h4>
              <ul className="space-y-3">
                {studentLinks.map((l) => (
                  <li key={l.label}><button className={link} onClick={() => navigate(l.path)}>{l.label}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.instructors')}</h4>
              <ul className="space-y-3">
                {instructorLinks.map((l) => (
                  <li key={l.path}><button className={link} onClick={() => navigate(l.path)}>{l.label}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.legal')}</h4>
              <ul className="space-y-3">
                {legalLinks.map((l) => (
                  <li key={l.path}><button className={link} onClick={() => navigate(l.path)}>{l.label}</button></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-carsai-terra/30 pt-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.contact')}</h4>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-3 text-carsai-fg/70">
                    <MapPin className="w-4 h-4 mt-0.5 text-carsai-terra flex-shrink-0" />
                    <span className="leading-relaxed">{city}</span>
                  </li>
                  <li className="flex items-center gap-3 text-carsai-fg/70">
                    <Phone className="w-4 h-4 text-carsai-terra flex-shrink-0" />
                    <span>{phone}</span>
                  </li>
                  <li className="flex items-center gap-3 text-carsai-fg/70">
                    <Mail className="w-4 h-4 text-carsai-terra flex-shrink-0" />
                    <span className="leading-relaxed">{email}</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.follow')}</h4>
                <div className="flex gap-3">
                  {socialKeys.map((key) => {
                    const s = SOCIALS.find((x) => x.key === key);
                    if (!s) return null;
                    return <SocialLink key={s.key} label={s.label} href={SOCIAL_DEFAULTS[s.key] || '#'} Icon={s.Icon} />;
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-carsai-papel border-t border-carsai-terra/10 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-carsai-fg/50">
          <p>© {year} {siteName}. {t('footer.rights')}</p>
          <p className="font-bold text-carsai-terra tracking-tight uppercase text-[10px]">Carsai LMS v{APP_VERSION}</p>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ label, href, Icon }: { label: string; href: string; Icon: React.ComponentType<{ className?: string }> }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="w-9 h-9 rounded-lg bg-carsai-terra/20 flex items-center justify-center text-white hover:bg-carsai-terra transition-colors"
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}
