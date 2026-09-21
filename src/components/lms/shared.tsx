// Carsai LMS — Componentes partilhados
'use client'
import React from 'react'
import { BookOpen, Users, Star, Clock, GraduationCap, TrendingUp, Wallet, TicketCheck, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtMoney } from '@/lib/client'
import { cn } from '@/lib/utils'
import { QuillEditor } from '@/components/lms/quill-editor'
import type { Course } from '@/lib/types'

const GRADIENTS = [
  'from-orange-500 to-rose-600', 'from-amber-500 to-orange-600', 'from-teal-500 to-emerald-600',
  'from-violet-500 to-purple-600', 'from-sky-500 to-cyan-600', 'from-fuchsia-500 to-pink-600',
]
export function gradientFor(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}

/** Imagem base64 com fallback em gradiente */
export function B64Image({ src, alt, className, seed = 'x' }: { src?: string | null; alt: string; className?: string; seed?: string }) {
  if (src) {
    return <img src={src} alt={alt} className={className} />
  }
  return (
    <div className={`${className} bg-gradient-to-br ${gradientFor(seed)} flex items-center justify-center`}>
      <BookOpen className="w-1/4 h-1/4 text-white/70" aria-hidden />
    </div>
  )
}

/** Cartão de curso */
export function CourseCard({ course, onOpen }: { course: Course & { instructor_name?: string; instructor_id?: string; category_name?: string; total_students?: number; total_lessons?: number; rating?: number }; onOpen: (id: string) => void }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const price = course.is_free ? t('co.free') : fmtMoney((course.discount_price as number) || course.price, course.currency)
  const hasDiscount = !course.is_free && course.discount_price && course.discount_price < course.price
  // v2.25: clicar no nome do formador abre o perfil público (sem abrir o curso)
  return (
    <Card
      data-testid={`course-card-${course.slug || course.id}`}
      className="group cursor-pointer overflow-hidden border-border/60 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 py-0"
      onClick={() => onOpen(course.id)}
    >
      <div className="relative aspect-video overflow-hidden">
        <B64Image src={course.thumbnail_base64} alt={course.title} seed={course.id}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3 flex gap-2">
          {course.is_free && <Badge className="bg-emerald-600 text-white">{t('co.free')}</Badge>}
          {hasDiscount && <Badge className="bg-rose-600 text-white">-{Math.round((1 - course.discount_price! / course.price) * 100)}%</Badge>}
          {course.is_featured && <Badge className="bg-amber-500 text-white">★</Badge>}
        </div>
      </div>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          {course.category_name && <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">{course.category_name}</span>}
          <span>{t(`lv.${course.level}`)}</span>
        </div>
        <h3 className="font-semibold line-clamp-2 min-h-[2.6em] group-hover:text-primary transition-colors">{course.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1 min-h-[2.4em]">{course.short_description}</p>
        <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{course.rating || '—'}</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.total_students || 0}</span>
          <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{course.total_lessons || 0}</span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/60 gap-2 min-w-0">
          {course.instructor_id ? (
            <button
              data-testid={`course-instructor-${course.slug || course.id}`}
              className="text-sm text-muted-foreground hover:text-primary transition-colors truncate min-w-0 text-left"
              onClick={(e) => { e.stopPropagation(); navigate('instructor-profile', { id: course.instructor_id as string }) }}
              title={course.instructor_name}
            >
              {course.instructor_name}
            </button>
          ) : (
            <span className="text-sm text-muted-foreground truncate min-w-0">{course.instructor_name}</span>
          )}
          <span className="font-bold text-primary text-lg shrink-0">{price}</span>
        </div>
      </CardContent>
    </Card>
  )
}

/** Cartão de estatística */
export function StatCard({ icon: Icon, label, value, sub, tone = 'primary' }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  sub?: string
  tone?: 'primary' | 'green' | 'amber' | 'red' | 'violet'
}) {
  const tones: Record<string, string> = {
    primary: 'bg-orange-500/10 text-orange-600',
    green: 'bg-emerald-500/10 text-emerald-600',
    amber: 'bg-amber-500/10 text-amber-600',
    red: 'bg-rose-500/10 text-rose-600',
    violet: 'bg-violet-500/10 text-violet-600',
  }
  return (
    <Card className="py-0">
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="text-2xl font-bold leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground truncate">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * v2.15 — Avatar do utilizador: mostra a imagem de perfil (avatar_base64) quando existe,
 * senão a inicial do nome num gradiente. Usado em todas as áreas (sidebars, header, chat).
 * v2.18 — Molduras da loja: `frame` desenha um anel com gradiente à volta do avatar.
 */
export function UserAvatar({ src, name, className = 'w-10 h-10 text-sm', fallbackClass = 'from-orange-500 to-rose-600', rounded = 'rounded-full', frame }: {
  src?: string | null
  name?: string | null
  className?: string
  fallbackClass?: string
  rounded?: string
  frame?: { color_from: string; color_to: string } | null
}) {
  const initial = (name || 'U').trim().charAt(0).toUpperCase()
  const inner = src ? (
    <img src={src} alt={name || 'Avatar'} className={cn(rounded, 'object-cover shrink-0 bg-secondary w-full h-full')} />
  ) : (
    <div className={cn(rounded, 'bg-gradient-to-br text-white font-bold flex items-center justify-center uppercase shrink-0 w-full h-full', fallbackClass)}>
      {initial}
    </div>
  )
  if (frame?.color_from && frame?.color_to) {
    return (
      <span
        className={cn('inline-flex items-center justify-center shrink-0 p-[2.5px]', rounded === 'rounded-full' ? 'rounded-full' : rounded)}
        style={{ background: `linear-gradient(135deg, ${frame.color_from}, ${frame.color_to})` }}
        data-testid="avatar-frame"
      >
        <span className={cn('inline-flex p-[1.5px] bg-background', rounded === 'rounded-full' ? 'rounded-full' : rounded, className)}>
          {inner}
        </span>
      </span>
    )
  }
  return src ? (
    <img src={src} alt={name || 'Avatar'} className={cn(rounded, 'object-cover shrink-0 bg-secondary', className)} />
  ) : (
    <div className={cn(rounded, 'bg-gradient-to-br text-white font-bold flex items-center justify-center uppercase shrink-0', fallbackClass, className)}>
      {initial}
    </div>
  )
}

/** Chip de tag equipada (loja v2.18) — aparece ao lado do nome. */
export function TagChip({ tag, className }: { tag: { name: string; icon?: string; color_from: string; color_to: string } | null; className?: string }) {
  if (!tag) return null
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wide shrink-0', className)}
      style={{ background: `linear-gradient(135deg, ${tag.color_from}, ${tag.color_to})` }}
      data-testid="equipped-tag"
    >
      <span aria-hidden>{tag.icon || '✨'}</span> {tag.name}
    </span>
  )
}

/**
 * Editor de texto enriquecido — v2.15 usa Quill 2 (substitui o antigo editor com
 * document.execCommand, depreciado nos browsers). Variantes:
 *  full (admin) · standard (formador) · limited (estudantes/público)
 */
export function RichEditor({ value, onChange, minHeight = 160, placeholder, variant = 'limited' }: {
  value: string
  onChange: (html: string) => void
  minHeight?: number
  placeholder?: string
  variant?: 'full' | 'standard' | 'limited'
}) {
  return <QuillEditor value={value} onChange={onChange} minHeight={minHeight} placeholder={placeholder} variant={variant} />
}

/** Renderiza conteúdo HTML de aulas/posts (sanitizado de scripts) */
export function RichContent({ html, className }: { html?: string | null; className?: string }) {
  if (!html) return null
  const clean = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/ on\w+="[^"]*"/gi, '')
  return <div className={`prose prose-sm dark:prose-invert max-w-none ${className || ''}`} dangerouslySetInnerHTML={{ __html: clean }} />
}

/** Spinner de carregamento */
export function Loading({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  )
}

/** Estado vazio */
export function Empty({ icon: Icon = BookOpen, title, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground text-center">
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
        <Icon className="w-8 h-8" />
      </div>
      <p className="text-sm max-w-xs">{title}</p>
      {action}
    </div>
  )
}

/** Título de secção com ícone (páginas públicas) */
export function SectionTitle({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <h2 className="text-xl font-semibold flex items-center gap-2.5">
      <span className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
      {title}
    </h2>
  )
}

export const icons = { BookOpen, Users, Star, Clock, GraduationCap, TrendingUp, Wallet, TicketCheck }
