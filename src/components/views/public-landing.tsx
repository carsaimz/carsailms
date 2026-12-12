'use client';

// Carsai LMS — Landing page pública com design único (não-IA)
// v2.180: fontes de dados REAIS da plataforma. O esboço do redesign chamava
// `api.get('courses?featured=true')` — um método que nunca existiu no cliente
// (a API própria usa POST /api/views e /api/data) — e derrubava a página
// inicial inteira com «api.get is not a function»; além disso faltava o
// import do AlertTriangle e o CourseCard usava `navigate` fora de scope.
// Fontes espelhadas do HomePage comprovado: api.view('courses_public') e
// api.data({ op: 'select', table: 'categories' }).
// v2.185.0: componente de CONTEÚDO puro — o chrome (header/rodapé únicos) entra pela
// shell pública do app-root na rota 'home'. O esboço do redesign embutia os dois aqui
// E UniquePublicLayout embrulhava tudo E o shell público antigo envolvia mais: 3 headers
// e 3 rodapés empilhados. Fica só o conteúdo — um header, um rodapé.
import React, { useState, useEffect } from 'react';
import { BookOpen, GraduationCap, Star, Users, Award, ArrowRight, AlertTriangle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useApp } from '@/store/app';
import { api } from '@/lib/client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Course, Category } from '@/lib/types';

type CourseFull = Course & {
  category_name?: string; total_students?: number; rating?: number
}

export function PublicLandingPage() {
  const { t } = useI18n();
  const { navigate } = useApp();
  const [featuredCourses, setFeaturedCourses] = useState<CourseFull[]>([]);
  const [categories, setCategories] = useState<(Category & { course_count?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([
      api.view<CourseFull[]>('courses_public'),
      api.data<Category[]>({ op: 'select', table: 'categories', order: { col: 'name' } }),
    ]).then(([coursesRes, catsRes]) => {
      if (!live) return;
      const courses = coursesRes.data || [];
      setFeaturedCourses(courses.filter((c) => c.is_featured).slice(0, 6));
      setCategories(
        (catsRes.data || []).slice(0, 6).map((cat) => ({
          ...cat,
          // contagem REAL: cursos publicados desta categoria (views_public só traz publicados)
          course_count: courses.filter((c) => c.category_id === cat.id).length,
        }))
      );
      setLoading(false);
    }).catch(() => {
      if (!live) return;
      setError(t('landing.apiError') || 'Erro ao carregar dados da API');
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  return (
    <div className="bg-carsai-bg text-carsai-fg min-h-screen selection:bg-carsai-terra/30 selection:text-carsai-fg">
      {/* Categorias */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
            <div>
              <h2 className="carsai-heading text-3xl text-carsai-fg mb-2">{t('landing.categories') || 'Categorias populares'}</h2>
              <p className="text-carsai-fg/60">{t('landing.categoriesDesc') || 'Explore as áreas de conhecimento disponíveis na plataforma'}</p>
            </div>
            <button onClick={() => navigate('courses')} className="carsai-btn-outline text-xs px-4 py-2">
              Ver todas →
            </button>
          </div>
          {error && (
            <div className="bg-carsai-terra/10 border-carsai-terra/20 rounded-md p-4 text-carsai-fg/60 mb-6 animate-fade-in"
              style={{ transitionProperty: 'background-color,border-color', transitionDuration: '200ms' }}>
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-carsai-ocre/60 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-carsai-fg mb-1">{error}</p>
                  <p className="text-xs">Tente recarregar a página ou tentar novamente mais tarde.</p>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} cat={cat} />
            ))}
            {loading && [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-carsai-papel rounded-lg h-24 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
      {/* Cursos em destaque */}
      <section className="py-20 bg-carsai-papel/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
            <div>
              <h2 className="carsai-heading text-3xl text-carsai-fg mb-2">{t('landing.featuredCourses') || 'Cursos em destaque'}</h2>
              <p className="text-carsai-fg/60">{t('landing.featuredDesc') || 'Os cursos mais procurados pelos nossos estudantes'}</p>
            </div>
            <button onClick={() => navigate('courses')} className="carsai-btn-outline text-xs px-4 py-2">
              Catálogo completo →
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} onOpen={() => navigate(`course/${course.id}`)} />
            ))}
            {loading && [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="carsai-card h-96 animate-pulse flex flex-col" />
            ))}
            {!loading && featuredCourses.length === 0 && !error && (
              <p className="text-carsai-fg/50 text-sm sm:col-span-2 lg:col-span-3 text-center py-8">
                {t('landing.noCourses') || 'Ainda não há cursos em destaque — volta em breve.'}
              </p>
            )}
          </div>
        </div>
      </section>
      {/* Como funciona */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="carsai-heading text-3xl text-carsai-fg mb-4">{t('landing.howItWorks') || 'Como funciona'}</h2>
            <p className="text-carsai-fg/60 max-w-2xl mx-auto">{t('landing.howItWorksDesc') || 'Desde a inscrição até ao certificado, em três passos simples'}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard number="01" title={t('landing.step1Title') || 'Inscreva-se'} desc={t('landing.step1Desc') || 'Crie a sua conta gratuita em menos de um minuto'} icon={<GraduationCap className="w-6 h-6 text-carsai-terra" />} />
            <StepCard number="02" title={t('landing.step2Title') || 'Estude'} desc={t('landing.step2Desc') || 'Aceda a aulas em vídeo, texto e testes interativos no seu ritmo'} icon={<BookOpen className="w-6 h-6 text-carsai-savana" />} />
            <StepCard number="03" title={t('landing.step3Title') || 'Certifique-se'} desc={t('landing.step3Desc') || 'Conclua o curso e receba o seu certificado digital reconhecido'} icon={<Award className="w-6 h-6 text-carsai-ocre" />} />
          </div>
        </div>
      </section>
      {/* CTA final */}
      <section className="py-20 relative overflow-hidden">
        <div className="carsai-swoosh w-72 h-72 top-[-20%] right-[-10%] rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="bg-carsai-terra border-0 rounded-2xl p-8 md:p-12 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-carsai-ocre" />
            <h2 className="carsai-heading text-3xl md:text-4xl text-white mb-6 font-bold">
              {t('landing.ctaTitle') || 'Pronto para começar a aprender?'}
            </h2>
            <p className="text-carsai-tinta/80 text-lg mb-8 max-w-xl mx-auto">
              {t('landing.ctaDesc') || 'Junte-se a mais de 12 mil estudantes que já estão a transformar as suas carreiras com a Carsai LMS.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <input
                type="email"
                placeholder={t('landing.emailPlaceholder') || 'O seu email'}
                className="flex-1 max-w-sm px-5 py-3.5 rounded-lg text-carsai-fg placeholder-carsai-fg/40 outline-none border border-carsai-tinta/20 focus:border-carsai-terra focus:ring-2 focus:ring-carsai-terra/20 bg-white/20 backdrop-blur-sm"
              />
              <button className="carsai-btn-primary px-8 py-3.5 whitespace-nowrap">
                {t('landing.ctaButton') || 'Inscrever-se grátis'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategoryCard({ cat }: { cat: Category & { course_count?: number } }) {
  return (
    <Card className="carsai-card cursor-pointer group h-24 flex flex-col justify-center p-4 hover:border-carsai-terra/30 transition-all">
      <div className="w-8 h-8 rounded-lg bg-carsai-terra/10 flex items-center justify-center text-carsai-terra group-hover:bg-carsai-terra group-hover:text-white transition-colors mb-3">
        <BookOpen className="w-4 h-4" />
      </div>
      <h3 className="font-semibold text-carsai-fg text-sm group-hover:text-carsai-terra transition-colors truncate">{cat.name || 'Categoria'}</h3>
      {typeof cat.course_count === 'number' && (
        <p className="text-[10px] text-carsai-fg/50 mt-0.5">{cat.course_count} {cat.course_count === 1 ? 'curso' : 'cursos'}</p>
      )}
    </Card>
  );
}

function CourseCard({ course, onOpen }: { course: CourseFull; onOpen: () => void }) {
  return (
    <Card className="carsai-card cursor-pointer group overflow-hidden" onClick={onOpen}>
      <div className="carsai-course-thumb relative overflow-hidden">
        {course.thumbnail_base64 ? (
          <img src={course.thumbnail_base64} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-carsai-terra/20 to-carsai-savana/10 flex items-center justify-center">
            <BookOpen className="w-12 h-12 text-carsai-terra/30" />
          </div>
        )}
        {course.price > 0 ? (
          <div className="absolute top-3 left-3 bg-carsai-terra text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
            {course.currency || 'MZN'} {course.price}
          </div>
        ) : (
          <div className="absolute top-3 left-3 bg-carsai-savana text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
            Grátis
          </div>
        )}
        {course.level && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-carsai-fg uppercase tracking-wider capitalize">
            {course.level}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start gap-2 mb-2">
          {course.category_name && (
            <Badge variant="outline" className="text-[10px] border-carsai-terra/15 text-carsai-terra bg-carsai-terra/15">
              {course.category_name}
            </Badge>
          )}
          {course.rating && (
            <div className="ml-auto flex items-center gap-1 text-carsai-ocre">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-xs font-bold">{course.rating}</span>
            </div>
          )}
        </div>
        <h3 className="font-semibold text-carsai-fg text-base mb-2 group-hover:text-carsai-terra transition-colors line-clamp-2">{course.title}</h3>
        <p className="text-carsai-fg/60 text-sm line-clamp-2 mb-4">{course.short_description || course.description?.slice(0, 100) || ''}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-carsai-fg/50 text-xs">
            <Users className="w-3 h-3" />
            <span>{course.total_students || 0} estudantes</span>
          </div>
          <ArrowRight className="w-3 h-3 text-carsai-terra group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Card>
  );
}

function StepCard({ number, title, desc, icon }: { number: string; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className="carsai-card p-6 text-center">
      <div className="w-10 h-10 rounded-full bg-carsai-terra flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
        {number}
      </div>
      {icon && <div className="w-8 h-8 bg-carsai-savana/10 rounded-lg flex items-center justify-center mx-auto mb-4 text-carsai-savana">{icon}</div>}
      <h3 className="font-bold text-carsai-fg text-lg mb-2">{title}</h3>
      <p className="text-carsai-fg/60 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}
