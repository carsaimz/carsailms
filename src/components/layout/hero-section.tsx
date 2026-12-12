'use client';

// Carsai LMS — Hero Section única (design não-IA, layout assimétrico, cores da terra)
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { PlayCircle, ArrowRight, BookOpen, GraduationCap, Star, ShieldCheck, Users } from 'lucide-react';
import { Link } from '@/components/ui/link';

export function HeroSection() {
  const { t } = useI18n();

  return (
    <section className="relative carsai-pattern-bg min-h-[700px] flex items-center overflow-hidden">
      {/* Swooshes decorativos */}
      <div className="carsai-swoosh w-96 h-96 top-[-5%] left-[-5%] rounded-full blur-3xl" />
      <div className="carsai-swoosh-2 w-80 h-80 bottom-[-8%] right-[-8%] rounded-full blur-3xl" />

      {/* Padrão de fundo sutil */}
      <div className="absolute inset-0 carsai-pattern opacity-10 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Conteúdo esquerdo */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-carsai-terra/10 border border-carsai-terra/20 rounded-full">
              <span className="w-2 h-2 rounded-full bg-carsai-savana" />
              <span className="carsai-badge carsai-badge-savana text-[10px]">
                Novo na plataforma
              </span>
            </div>

            <h1 className="carsai-heading carsai-display text-4xl md:text-6xl lg:text-7xl text-carsai-fg leading-tight">
              Aprenda com a <br />
              <span className="text-carsai-terra italic">alma de Moçambique</span>
            </h1>

            <p className="carsai-body text-lg text-carsai-fg/70 max-w-xl leading-relaxed">
              Cursos online criados por formadores moçambicanos, para estudantes de todo o país.
              Certificados reconhecidos, aulas ao vivo e uma comunidade que cresce junto consigo.
            </p>

            <div className="flex flex-wrap gap-4">
              <button className="carsai-btn-primary flex items-center gap-2">
                {t('hero.startNow') || 'Começar agora'}
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
              <button className="carsai-btn-outline flex items-center gap-2">
                {t('hero.exploreCourses') || 'Ver cursos'}
              </button>
            </div>

            {/* Estatísticas rápidas */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-carsai-terra/10 bg-carsai-papel/50 rounded-[var(--carsai-radius)] p-4">
              <StatCard number="500+" label="Cursos" icon={<BookOpen className="w-5 h-5" />} />
              <StatCard number="12k+" label="Estudantes" icon={<Users className="w-5 h-5" />} />
              <StatCard number="98%" label="Satisfação" icon={<Star className="w-5 h-5" fill="currentColor" />} />
            </div>
          </div>

          {/* Conteúdo direito - visual */}
          <div className="relative">
            <div className="relative z-10">
              <div className="bg-carsai-papel border-4 border-carsai-terra rounded-xl shadow-2xl overflow-hidden relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-carsai-terra to-carsai-savana opacity-90" />
                <div className="absolute inset-0 carsai-pattern opacity-20" />
                <div className="relative p-8 lg:p-12">
                  <div className="flex items-center gap-3 mb-6">
                    <PlayCircle className="w-6 h-6 text-carsai-ocre" />
                    <span className="text-white font-bold text-sm uppercase tracking-wider">Aula de demonstração</span>
                  </div>
                  <div className="relative aspect-video rounded-lg bg-carsai-fg/10 overflow-hidden mb-6">
                    <div className="absolute inset-0 flex items-center justify-center bg-carsai-fg/5">
                      <button className="w-14 h-14 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white transition-all">
                        <PlayCircle className="w-7 h-7 ml-0.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-carsai-tinta/80">
                      <ShieldCheck className="w-5 h-5 text-carsai-savana" />
                      <span className="text-sm font-semibold">Certificado incluído</span>
                    </div>
                    <div className="flex items-center gap-3 text-carsai-tinta/80">
                      <GraduationCap className="w-5 h-5 text-carsai-azul" />
                      <span className="text-sm font-semibold">Aulas ao vivo semanais</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Elemento decorativo flutuante */}
            <div className="absolute -right-6 -bottom-6 w-48 h-48 bg-carsai-ocre/20 rounded-full blur-xl animate-pulse" />
            <div className="absolute left-6 bottom-10 w-32 h-32 bg-carsai-azul/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ number, label, icon }: { number: string; label: string; icon: React.ReactNode }) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-2 mb-1">
        {icon}
        <span className="text-carsai-terra font-black text-2xl">{number}</span>
      </div>
      <span className="text-xs text-carsai-fg/60 uppercase tracking-wider font-bold">{label}</span>
    </div>
  );
}