// Carsai LMS — Componentes partilhados
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, Users, Star, Clock, GraduationCap, TrendingUp, Wallet, TicketCheck, Loader2, BadgeCheck, ShieldAlert, PlayCircle, HelpCircle, Award, Trophy, Crown, Gem, Medal, Sparkles, ShieldCheck, Flame, Zap, Rocket, Target, Route, Map, Heart, ThumbsUp, Lightbulb, ArrowUp, Radio } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
// v2.169 (EM): tipo de curso — cartão distingue «ao vivo» de «no seu ritmo»
import { courseTypeOf } from '@/lib/live-course'
import { fmtMoney } from '@/lib/client'
import { cn } from '@/lib/utils'
import { QuillEditor } from '@/components/lms/quill-editor'
// v3.1: CountUp — números REAIS que contam ao entrar no ecrã (opt-in por StatCard)
import { CountUp } from '@/components/motion'
import type { Course } from '@/lib/types'

/** v2.42.1: mapa de ícones das MEDALHAS (badges) — fonte única (antes estava
 *  duplicado no gamification e o perfil público/partilhado renderizava o nome
 *  cru do ícone do banco ('star', 'play'…) como TEXTO — bug "medalhas sem
 *  ícones, aparece 'star ...'"). O banco guarda o NOME do ícone Lucide.
 *  v2.43: +10 ícones novos (zap, rocket, target, route, map, heart, users,
 *  clock, thumbs-up, lightbulb) para as novas conquistas.
 *  Ícones de emoji (shop_items) continuam a renderizar directamente. */
export const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  play: PlayCircle, 'help-circle': HelpCircle, 'graduation-cap': GraduationCap,
  award: Award, star: Star, trophy: Trophy, crown: Crown, gem: Gem,
  medal: Medal, sparkles: Sparkles, shield: ShieldCheck, flame: Flame,
  book: BookOpen, zap: Zap, rocket: Rocket, target: Target, route: Route,
  map: Map, heart: Heart, users: Users, clock: Clock, 'thumbs-up': ThumbsUp,
  lightbulb: Lightbulb,
}

/** v2.43: formas do emblema da medalha (circle/square/hexagon/shield) —
 *  nova coluna badges.shape; o editor do admin oferece as mesmas opções. */
export const BADGE_SHAPES = ['circle', 'square', 'hexagon', 'shield'] as const
export function badgeShapeStyle(shape?: string | null): React.CSSProperties {
  switch (shape) {
    case 'square': return { borderRadius: 8 }
    case 'hexagon': return { clipPath: 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)' }
    case 'shield': return { clipPath: 'polygon(50% 0%, 100% 18%, 100% 60%, 50% 100%, 0% 60%, 0% 18%)' }
    default: return { borderRadius: 9999 }
  }
}

/** v2.48: duração REAL do conteúdo (soma das aulas em minutos) formatada —
 *  "45 min", "2h 30min". Duração ≠ carga horária: a carga horária é o esforço
 *  total declarado (horas), a duração é o tempo do conteúdo, calculada sempre
 *  a partir das aulas — assim nunca difere entre a trilha e a página do curso. */
export function fmtMin(m?: number | null): string {
  const min = Math.round(Number(m || 0))
  if (min <= 0) return '—'
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const r = min % 60
  return r ? `${h}h ${r}min` : `${h}h`
}

/** Ícone de medalha resolvido — fallback Award para nomes desconhecidos. */
export function BadgeIcon({ icon, className }: { icon?: string | null; className?: string }) {
  const Icon = (icon && BADGE_ICONS[icon]) || Award
  return <Icon className={className} aria-hidden />
}

/** v2.31: selo de formador verificado (KYC) — azul junto ao nome.
 *  `unverified` mostra a variante neutra "não verificado" (quando faz sentido mostrar). */
export function VerifiedBadge({ verified, unverified = false, className }: { verified?: boolean | null; unverified?: boolean; className?: string }) {
  const { t } = useI18n()
  if (verified) {
    return (
      <span className={cn('inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400', className)} title={t('ky.badgeVerified')}>
        <BadgeCheck className="w-3.5 h-3.5" />
        {t('ky.badgeVerified')}
      </span>
    )
  }
  if (unverified) {
    return (
      <span className={cn('inline-flex items-center gap-1 rounded-full bg-stone-500/10 px-1.5 py-0.5 text-[10px] font-medium text-stone-500 dark:text-stone-400', className)} title={t('ky.badgeUnverified')}>
        <ShieldAlert className="w-3 h-3" />
        {t('ky.badgeUnverified')}
      </span>
    )
  }
  return null
}

const GRADIENTS = [
  'from-orange-500 to-rose-600', 'from-amber-500 to-orange-600', 'from-teal-500 to-emerald-600',
  'from-violet-500 to-purple-600', 'from-sky-500 to-cyan-600', 'from-fuchsia-500 to-pink-600',
]
export function gradientFor(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}

/** Imagem base64 com fallback em gradiente.
 *  v2.157 (CU): `loading` opcional — as grelhas abaixo da dobra (blog, catálogo)
 *  passam loading="lazy" + decoding="async" para não bloquear o LCP; tudo o que
 *  está acima da dobra continua eager (sem prop). */
export function B64Image({ src, alt, className, seed = 'x', loading }: { src?: string | null; alt: string; className?: string; seed?: string; loading?: 'lazy' | 'eager' }) {
  if (src) {
    return <img src={src} alt={alt} className={className} loading={loading} decoding="async" />
  }
  return (
    <div className={`${className} bg-gradient-to-br ${gradientFor(seed)} flex items-center justify-center`}>
      <BookOpen className="w-1/4 h-1/4 text-white/70" aria-hidden />
    </div>
  )
}

/**
 * v2.29 — Capa do cartão de curso: a imagem deixa de ser cortada.
 * Antes usava object-cover num aspect-video (16:9) — miniaturas mais altas
 * (4:3, quadradas) perdiam o topo/base. Agora: imagem INTEIRA (object-contain)
 * sobre um fundo desfocado da própria imagem, mantendo o alinhamento da grelha.
 */
// v2.157 (CU): `loading` opcional — grelhas abaixo da dobra carregam lazy
export function CourseThumb({ src, alt, seed, className, loading }: { src?: string | null; alt: string; seed: string; className?: string; loading?: 'lazy' | 'eager' }) {
  if (!src) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${gradientFor(seed)} flex items-center justify-center`}>
        <BookOpen className="w-1/4 h-1/4 text-white/70" aria-hidden />
      </div>
    )
  }
  return (
    <>
      {/* fundo: a mesma imagem desfocada preenche as barras */}
      <img src={src} alt="" aria-hidden loading={loading} decoding="async" className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-45" />
      {/* frente: imagem completa, sem cortes */}
      <img src={src} alt={alt} loading={loading} decoding="async" className={cn('relative w-full h-full object-contain', className)} />
    </>
  )
}

/** Cartão de curso — v3.2: linguagem CONSOLE do zero.
 *  O frame de códigos de canto (carsai-frame) substitui a borda+cartão
 *  antigo: sem borda em repouso, sombra tintada, códigos que se acendem
 *  com a primária no hover (só com rato fino). A anatomia é nova: chips
 *  mono de categoria/nível, meta a mono, preço grande à direita. */
export function CourseCard({ course, onOpen }: { course: Course & { instructor_name?: string; instructor_id?: string; category_name?: string; total_students?: number; total_lessons?: number; rating?: number }; onOpen: (id: string) => void }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const price = course.is_free ? t('co.free') : fmtMoney((course.discount_price as number) || course.price, course.currency)
  const hasDiscount = !course.is_free && course.discount_price && course.discount_price < course.price
  // v2.25: clicar no nome do formador abre o perfil público (sem abrir o curso)
  return (
    <div
      data-testid={`course-card-${course.slug || course.id}`}
      className="carsai-frame carsai-frame-hover group h-full cursor-pointer overflow-hidden"
      onClick={() => onOpen(course.slug || course.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(course.slug || course.id) } }}
    >
      {/* v2.29: capa mais alta (16:10) e imagem inteira (não cortada) — v2.157: lazy (grelha abaixo da dobra) */}
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <CourseThumb src={course.thumbnail_base64} alt={course.title} seed={course.id} loading="lazy"
          className="transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]" />
        <div className="absolute top-3 left-3 flex gap-2">
          {course.is_free && <Badge className="bg-emerald-600 text-white">{t('co.free')}</Badge>}
          {hasDiscount && <Badge className="bg-rose-600 text-white">-{Math.round((1 - course.discount_price! / course.price) * 100)}%</Badge>}
          {course.is_featured && <Badge className="bg-amber-500 text-white">★</Badge>}
        </div>
        {/* v2.169 (EM): o TIPO sempre visível no cartão — curso «ao vivo» tem
            aulas agendadas (datas marcadas); sem badge = padrão, no seu ritmo */}
        {courseTypeOf(course) === 'live' && (
          <Badge className="absolute top-3 right-3 bg-violet-600 text-white gap-1" data-testid="course-card-live">
            <Radio className="w-3 h-3" /> {t('cty.liveBadge')}
          </Badge>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1.5 font-mono text-[10.5px] uppercase tracking-[.12em] text-muted-foreground mb-2.5 min-w-0">
          {course.category_name && <span className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-medium max-w-full normal-case tracking-normal truncate">{course.category_name}</span>}
          <span>{t(`lv.${course.level}`)}</span>
        </div>
        <h3 className="carsai-underline font-semibold leading-snug line-clamp-2 min-h-[2.6em] group-hover:text-primary transition-colors">{course.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5 min-h-[2.4em]">{course.short_description}</p>
        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-3 font-mono text-[11px] text-muted-foreground min-w-0">
          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{course.rating || '—'}</span>
          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{course.total_students || 0}</span>
          <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" />{course.total_lessons || 0}</span>
        </div>
        <div className="flex items-center justify-between mt-3.5 pt-3.5 border-t border-border/60 gap-2 min-w-0">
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
          <span className="font-bold text-primary text-lg shrink-0 tabular-nums">{price}</span>
        </div>
      </div>
    </div>
  )
}

/** Cartão de estatística — v3.2: linguagem CONSOLE do zero.
 *  Frame de códigos de canto; etiqueta mono maiúscula, valor gigante
 *  tabular, sub em mono. Mantém o CountUp opt-in (números REAIS contam
 *  ao entrar — delight budget) e os 5 tons da plataforma. */
export function StatCard({ icon: Icon, label, value, sub, tone = 'primary', animate = false, prefix, suffix }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  sub?: string
  tone?: 'primary' | 'green' | 'amber' | 'red' | 'violet'
  /** v3.1: conta de 0 até ao valor REAL quando entra no ecrã — só para números
   *  (delight budget: estatísticas reais, números que se transformam). SSR
   *  desenha o valor final — zero layout shift. */
  animate?: boolean
  /** prefixo/sufixo do valor (ex.: '#', '🔥') — vivem FORA da contagem */
  prefix?: string
  suffix?: string
}) {
  const tones: Record<string, string> = {
    primary: 'bg-orange-500/10 text-orange-600',
    green: 'bg-emerald-500/10 text-emerald-600',
    amber: 'bg-amber-500/10 text-amber-600',
    red: 'bg-rose-500/10 text-rose-600',
    violet: 'bg-violet-500/10 text-violet-600',
  }
  return (
    <div className="carsai-frame carsai-frame-hover">
      <div className="p-4 sm:p-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[.14em] text-muted-foreground break-words">{label}</p>
          <span className={`grid w-9 h-9 rounded-lg place-items-center shrink-0 ${tones[tone]}`}>
            <Icon className="w-4.5 h-4.5" />
          </span>
        </div>
        <p className="text-2xl sm:text-[1.7rem] font-bold leading-none tracking-[-.02em] break-words tabular-nums">
          {animate && typeof value === 'number'
            ? <>{prefix}<CountUp value={value} />{suffix}</>
            : <>{prefix}{value}{suffix}</>}
        </p>
        {sub && <p className="font-mono text-[11px] text-muted-foreground break-words">{sub}</p>}
      </div>
    </div>
  )
}

/** v2.26: classes CSS de animação dos cosméticos (definidas em globals.css) */
export const COS_ANIM_CLASSES: Record<string, string> = {
  shine: 'cos-anim-shine',
  pulse: 'cos-anim-pulse',
  rainbow: 'cos-anim-rainbow',
  bounce: 'cos-anim-bounce',
  float: 'cos-anim-float',
  glow: 'cos-anim-glow',
}

const HEXAGON_CLIP = 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'
const SHIELD_CLIP = 'polygon(0% 0%, 100% 0%, 100% 60%, 50% 100%, 0% 60%)'

/** v2.39.3: forma da moldura equipada (loja) — partilhada entre servidor e clientes */
export type AvatarFrame = { color_from: string; color_to: string; shape?: string | null; animation?: string | null; media_url?: string | null }

/**
 * v2.15 — Avatar do utilizador: mostra a imagem de perfil (avatar_base64) quando existe,
 * senão a inicial do nome num gradiente. Usado em todas as áreas (sidebars, header, chat).
 * v2.18 — Molduras da loja: `frame` desenha um anel com gradiente à volta do avatar.
 * v2.26 — Molduras avançadas: forma (ring/quadrada/hexágono), animação e GIF (media_url)
 *         como camada animada por cima do anel (o centro fica tapado pelo avatar).
 * v2.39.3 — a moldura acompanha o avatar EM TODOS os locais (o servidor devolve `frame`
 *           nas vistas de conversas, amigos, grupos e perfis; clientes próprios usam a loja).
 */
export function UserAvatar({ src, name, className = 'w-10 h-10 text-sm', fallbackClass = 'from-orange-500 to-rose-600', rounded = 'rounded-full', frame }: {
  src?: string | null
  name?: string | null
  className?: string
  fallbackClass?: string
  rounded?: string
  frame?: AvatarFrame | null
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
    // v2.26: a forma da moldura tem prioridade sobre o arredondamento base
    const shape = frame.shape === 'square' ? 'rounded-xl' : frame.shape === 'hexagon' ? 'rounded-none' : rounded
    const clip: React.CSSProperties | undefined = frame.shape === 'hexagon' ? { clipPath: HEXAGON_CLIP } : undefined
    const anim = COS_ANIM_CLASSES[frame.animation || ''] || ''
    return (
      // v2.42: w-fit h-fit — o anel não pode esticar quando o pai é flex/grid
      // SEM alinhamento (items-*): em mensagens de grupo ficava um RECTÂNGULO
      // vertical e no perfil do formador (flex-col no telemóvel) um "banner"
      // largo. O tamanho é sempre o do avatar interno.
      <span
        className={cn('relative inline-flex items-center justify-center shrink-0 w-fit h-fit p-[2.5px]', shape, anim)}
        style={{ background: `linear-gradient(135deg, ${frame.color_from}, ${frame.color_to})`, ...(clip || {}) }}
        data-testid="avatar-frame"
      >
        {frame.media_url ? (
          <img src={frame.media_url} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ borderRadius: 'inherit' }} />
        ) : null}
        <span className={cn('relative inline-flex p-[1.5px] bg-background', shape, className)} style={clip}>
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

/** v2.93: PERFIL SOCIAL CLICÁVEL — wrapper leve que leva a /u/<username>
 *  (ou /u/<id> quando o membro ainda não escolheu username). Usado em TODOS os
 *  lugares que mostram o perfil de alguém: fórum, comentários do blog,
 *  avaliações de cursos, Q&A das aulas, mensagens e páginas sociais.
 *  stopPropagation() evita activar cartões/botões pais; acessível por teclado. */
export function ProfileLink({ userId, username, children, className, title }: {
  userId?: string | null
  username?: string | null
  children: React.ReactNode
  className?: string
  title?: string
}) {
  const navigate = useApp((s) => s.navigate)
  const { t } = useI18n()
  const target = username ? `u/${username}` : userId ? `u/${userId}` : null
  if (!target) return <>{children}</>
  const go = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(target)
  }
  return (
    <span
      role="link"
      tabIndex={0}
      data-profile-link={target}
      title={title || t('u.viewProfile')}
      className={cn('cursor-pointer rounded-sm outline-none hover:underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring', className)}
      onClick={go}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') go(e) }}
    >
      {children}
    </span>
  )
}

/** Chip de tag equipada (loja v2.18) — aparece ao lado do nome.
 *  v2.26: suporta formas (pill/rounded/square/hexagon/shield), animações
 *  (shine/pulse/rainbow/bounce/float/glow) e GIFs (media_url). */
export type TagInfo = {
  name: string
  icon?: string
  color_from: string
  color_to: string
  shape?: string | null
  animation?: string | null
  media_url?: string | null
  text_color?: string | null
}

/** v2.26: estilo de forma para tags (borderRadius/clipPath) */
function tagShapeStyle(shape?: string | null): React.CSSProperties {
  switch (shape) {
    case 'square': return { borderRadius: 6 }
    case 'rounded': return { borderRadius: 10 }
    case 'hexagon': return { clipPath: HEXAGON_CLIP }
    case 'shield': return { clipPath: SHIELD_CLIP }
    default: return {}
  }
}

export function TagChip({ tag, className }: { tag: TagInfo | null; className?: string }) {
  if (!tag) return null
  const anim = COS_ANIM_CLASSES[tag.animation || ''] || ''
  const shape = tagShapeStyle(tag.shape)
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0 relative overflow-hidden', anim, className)}
      style={{
        background: `linear-gradient(135deg, ${tag.color_from}, ${tag.color_to})`,
        color: tag.text_color || '#fff',
        ...shape,
      }}
      data-testid="equipped-tag"
    >
      {tag.media_url ? (
        <img src={tag.media_url} alt="" aria-hidden className="w-3.5 h-3.5 rounded object-cover shrink-0 relative z-[1]" />
      ) : (
        <span aria-hidden className="relative z-[1]">{tag.icon || '✨'}</span>
      )}
      <span className="relative z-[1]">{tag.name}</span>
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

/**
 * v2.137: prepara HTML de aulas/posts (sanitizado de scripts) para o ecrã —
 * remove <script> e handlers `on*`, e embrulha CADA <table> num .table-wrap
 * (scroll horizontal) com RASTREIO DE PROFUNDIDADE: tabelas aninhadas, marcação
 * malformada (</table> em falta) e <table> dentro de comentários já não geram
 * divs desenquadradas que partem o layout (o método antigo — regex cega —
 * fechava </div> a mais e partia a página). Função de STRING pura: mesmo
 * resultado no servidor e no cliente (sem mismatch de hidratação).
 */
export function hardenRichHtml(html: string): string {
  const base = html
    .replace(/<!--[\s\S]*?-->/g, '') // comentários primeiro (tabelas condicionais fantasma)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/ on\w+="[^"]*"/gi, '')
    .replace(/ on\w+='[^']*'/gi, '')
  let depth = 0
  return base.replace(/<\/?table\b[^>]*>/gi, (tag) => {
    if (/^<\//.test(tag)) {
      // fecho: só acrescenta </div> se houver embrulho aberto correspondente
      if (depth > 0) { depth--; return '</table></div>' }
      return '</table>'
    }
    depth++
    return `<div class="table-wrap">${tag}`
  })
}

/** Renderiza conteúdo HTML de aulas/posts (sanitizado de scripts) */
export function RichContent({ html, className }: { html?: string | null; className?: string }) {
  if (!html) return null
  // v2.71 (Y-1): tabelas no conteúdo (aulas texto/HTML, descrições) não podem
  // esticar a página — cada <table> é embrulhada num .table-wrap com scroll
  // horizontal (CSS em globals.css); imagens/vídeos limitados por .rich-html
  // v2.137: embalamento à prova de falhas (hardenRichHtml)
  const clean = hardenRichHtml(html)
  return <div className={`rich-html prose prose-sm dark:prose-invert max-w-none ${className || ''}`} dangerouslySetInnerHTML={{ __html: clean }} />
}

/** v2.139 (AL): documento HTML isolado para o iframe da aula — viewport próprio,
 *  CSS responsivo À PROVA DE QUALQUER COISA (tabelas em .table-wrap com scroll,
 *  imagens/embeds limitados, overflow-x escondido) e <base target="_blank">.
 *  O HTML malformado (div não fechado, <style> que vaza, larguras fixas) fica
 *  PRESO dentro do iframe — o browser fecha tudo no </body> e a página da app
 *  nunca mais parte. Tema (cores/fonte) entra como variáveis resolvidas. */
function buildIsolatedDoc(inner: string, v: { bg: string; fg: string; muted: string; border: string; primary: string; font: string }): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_blank"><style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:${v.bg};color:${v.fg};font-family:${v.font};font-size:15px;line-height:1.65;overflow-x:hidden;width:100%}
img,video,object,embed{max-width:100%!important;height:auto}
img[height]{height:auto!important}
svg,iframe{max-width:100%!important}
iframe{width:100%!important;aspect-ratio:16/9;border:0}
table{border-collapse:collapse;max-width:100%}
.table-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
th,td{overflow-wrap:anywhere}
pre{max-width:100%;overflow-x:auto;white-space:pre-wrap;word-break:break-word}
code{word-break:break-word}
p,h1,h2,h3,h4,h5,h6,li,a{overflow-wrap:break-word}
ul,ol{padding-inline-start:clamp(1.1rem,5vw,2.5rem)}
p{margin:.8em 0}
h1,h2,h3,h4,h5,h6{line-height:1.3;margin:1.1em 0 .45em}
a{color:${v.primary}}
blockquote{border-left:3px solid ${v.border};margin:1em 0;padding:.2em 1em;color:${v.muted}}
hr{border:0;border-top:1px solid ${v.border};margin:1.5em 0}
</style></head><body>${inner}</body></html>`
}

/** v2.139 (AL): aula texto/HTML renderizada num IFRAME ARENADO (srcDoc) —
 *  isolamento TOTAL em vez de CSS a tentar domar HTML arbitrário:
 *  1. sandbox sem allow-scripts → scripts/handlers nunca correm (hardenRichHtml
 *     já remove; isto é a segunda barreira);
 *  2. allow-same-origin → o pai MEDE a altura real do documento (sem postMessage);
 *  3. CSS interno + viewport próprios → tabelas, embeds e larguras fixas
 *     confinam-se ao iframe — a página da app (cabeçalho, sidebar, rodapé)
 *     fica intocada mesmo com HTML malformado que abre <div> sem fechar;
 *  4. altura automática (ResizeObserver + load de imagens + polling curto +
 *     resize) e tema vivo (observa .dark / data-look e reconstrói o doc).
 *  Uso: conteúdo de AULAS (student.tsx). RichContent continua para snippets
 *  curtos (descrições, feedback) que não partem o layout. */
export function RichIsolated({ html, className, title }: { html?: string | null; className?: string; title?: string }) {
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const [doc, setDoc] = useState('')
  const [height, setHeight] = useState(240)
  const [loadEpoch, setLoadEpoch] = useState(0)

  // tema → documento. Reage a .dark / data-look (MutationObserver no <html>).
  useEffect(() => {
    const readVars = () => {
      if (typeof window === 'undefined') return { bg: '#ffffff', fg: '#111111', muted: '#666666', border: '#e5e5e5', primary: '#ea580c', font: 'system-ui, sans-serif' }
      const cs = getComputedStyle(document.documentElement)
      const body = getComputedStyle(document.body)
      const v = (n: string, fb: string) => (cs.getPropertyValue(n) || '').trim() || fb
      return {
        bg: v('--background', '#ffffff'),
        fg: v('--foreground', '#111111'),
        muted: v('--muted-foreground', '#666666'),
        border: v('--border', '#e5e5e5'),
        primary: v('--primary', '#ea580c'),
        font: body.fontFamily || 'system-ui, sans-serif',
      }
    }
    let vars = readVars()
    setDoc(buildIsolatedDoc(hardenRichHtml(html || ''), vars))
    const obs = new MutationObserver(() => {
      const next = readVars()
      if (JSON.stringify(next) !== JSON.stringify(vars)) {
        vars = next
        setDoc(buildIsolatedDoc(hardenRichHtml(html || ''), vars))
      }
    })
    if (typeof window !== 'undefined') obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-look'] })
    return () => obs.disconnect()
  }, [html])

  // altura automática — o documento interno é same-origin (allow-same-origin),
  // por isso o pai mede scrollHeight directamente (resize por largura, load
  // tardio de imagens/fontes, polling curto para o resto).
  useEffect(() => {
    const frame = frameRef.current
    const d = frame?.contentDocument
    if (!frame || !d || !d.body) return
    let ro: ResizeObserver | null = null
    let roDoc: ResizeObserver | null = null
    let poll = 0
    const measure = () => {
      try {
        const b = d.body
        const h = d.documentElement
        if (!b) return
        const next = Math.max(b.scrollHeight, h?.scrollHeight || 0, 160)
        setHeight((cur) => (Math.abs(cur - next) > 1 ? next : cur))
      } catch { /* documento ainda a trocar */ }
    }
    try {
      ro = new ResizeObserver(measure)
      ro.observe(d.body)
      roDoc = new ResizeObserver(measure)
      if (d.documentElement) roDoc.observe(d.documentElement)
    } catch { /* RO indisponível */ }
    const onWinResize = () => measure()
    window.addEventListener('resize', onWinResize)
    const onLateLoad = () => window.setTimeout(measure, 60)
    d.addEventListener('load', onLateLoad, true) // imagens/embeds que chegam tarde
    const iv = window.setInterval(() => { measure(); if (++poll > 12) window.clearInterval(iv) }, 400)
    measure()
    return () => {
      try { ro?.disconnect(); roDoc?.disconnect() } catch { /* ignore */ }
      window.removeEventListener('resize', onWinResize)
      d.removeEventListener('load', onLateLoad, true)
      window.clearInterval(iv)
    }
  }, [loadEpoch, doc])

  return (
    <div className={cn('w-full', className)}>
      <iframe
        ref={frameRef}
        title={title || 'Conteúdo'}
        srcDoc={doc}
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        onLoad={() => setLoadEpoch((e) => e + 1)}
        style={{ width: '100%', height, border: 0, display: 'block', background: 'transparent' }}
      />
    </div>
  )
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
      <div className="w-16 h-16 rounded-2xl bg-secondary carsai-pattern-bg flex items-center justify-center">
        <Icon className="w-8 h-8" />
      </div>
      <p className="text-sm max-w-xs">{title}</p>
      {action}
    </div>
  )
}

/** Título de secção com ícone (páginas públicas)
 *  v2.111: ÍCONE EM CIMA do título (regra: «onde tem ícone e título, o ícone deve
 *  ficar em cima do título e não ao lado») — centrado, com respiração suave. */
export function SectionTitle({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-2.5 mb-2">
      <span className="carsai-breathe w-11 h-11 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
      <h2 className="text-xl font-semibold carsai-reveal-text">{title}</h2>
    </div>
  )
}

/** v2.111: botão flutuante «voltar ao topo» (páginas públicas) */
export function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setShow(window.scrollY > 600))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [])
  if (!show) return null
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Topo" data-testid="back-to-top"
      className="carsai-pop fixed bottom-5 left-5 z-40 w-11 h-11 rounded-2xl border bg-background/90 shadow-lg backdrop-blur flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  )
}

export const icons = { BookOpen, Users, Star, Clock, GraduationCap, TrendingUp, Wallet, TicketCheck }
