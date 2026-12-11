'use client';

// Carsai LMS — Footer único (design não-IA, com padrão capulana e cores da terra)
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { useApp } from '@/store/app';
import { Facebook, Instagram, Youtube, Linkedin, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export function UniqueFooter() {
  const { t } = useI18n();
  const { settings } = useApp();
  const year = new Date().getFullYear();
  const siteName = (settings?.site_name as string) || 'Carsai LMS';
  const tagline = (settings?.site_tagline as string) || 'Educação que transforma vidas';
  const email = (settings?.contact_email as string) || 'contato@carsai.co.mz';
  const phone = (settings?.contact_phone as string) || '+258 84 000 0000';
  const city = 'Maputo, Moçambique';

  return (
    <footer className="bg-carsai-fg text-carsai-tinta/90">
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
              <p className="text-carsai-tinta/60 text-sm leading-relaxed max-w-xs">
                {tagline}
              </p>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.platform')}</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.courses')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.blog')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.testimonials')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.partners')}</a></li>
              </ul>
            </div>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.students')}</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.myCourses')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.certificates')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.grades')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.support')}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.instructors')}</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.becomeInstructor')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.instructorDashboard')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.courseBuilder')}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.legal')}</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.terms')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.privacy')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.cookies')}</a></li>
                <li><a href="#" className="text-carsai-tinta/70 hover:text-white transition-colors text-sm">{t('footer.dmca')}</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-carsai-terra/30 pt-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.contact')}</h4>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-3 text-carsai-tinta/70">
                    <MapPin className="w-4 h-4 mt-0.5 text-carsai-terra flex-shrink-0" />
                    <span className="leading-relaxed">{city}</span>
                  </li>
                  <li className="flex items-center gap-3 text-carsai-tinta/70">
                    <Phone className="w-4 h-4 text-carsai-terra flex-shrink-0" />
                    <span>{phone}</span>
                  </li>
                  <li className="flex items-center gap-3 text-carsai-tinta/70">
                    <Mail className="w-4 h-4 text-carsai-terra flex-shrink-0" />
                    <span className="leading-relaxed">{email}</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">{t('footer.follow')}</h4>
                <div className="flex gap-3">
                  <SocialLink icon={<Facebook />} />
                  <SocialLink icon={<Instagram />} />
                  <SocialLink icon={<Youtube />} />
                  <SocialLink icon={<Linkedin />} />
                  <SocialLink icon={<Twitter />} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-carsai-papel border-t border-carsai-terra/10 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-carsai-tinta/50">
          <p>© {year} {siteName}. {t('footer.rights')}</p>
          <p className="font-bold text-carsai-terra tracking-tight uppercase text-[10px]">Carsai LMS v2.178.0</p>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ icon }: { icon: React.ReactNode }) {
  return (
    <a
      href="#"
      className="w-9 h-9 rounded-lg bg-carsai-terra/20 flex items-center justify-center text-white hover:bg-carsai-terra transition-colors"
    >
      {React.cloneElement(icon, { className: 'w-4 h-4' })}
    </a>
  );
}
