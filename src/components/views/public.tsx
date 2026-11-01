// Carsai LMS — Páginas públicas
'use client'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import { liteModeOn, LITE_EVENT } from '@/lib/lite-mode'
import { useRouter } from 'next/navigation' // v2.114: navegação interna (CTA descargas)
import {
  Search, Star, Users, BookOpen, Clock, GraduationCap, Award, Wallet, Smartphone,
  ArrowRight, CheckCircle2, MapPin, Mail, Phone, Facebook, Instagram, Youtube, Send, PlayCircle, FileText, HelpCircle, Trophy,
  Target, Eye, EyeOff, ArrowBigUpDash, Share2, HeartHandshake, ShieldCheck, Crown, Zap, Loader2, Landmark, Building2,
  Copy, Heart, BadgeCheck, ShieldX, Medal, Hourglass, Globe, Linkedin, Twitter,
  Code2, Palette, Briefcase, Monitor, Terminal, UserRound,
} from 'lucide-react'
// v2.105: revelar/esconder ao rolar + ícones flutuantes (pedido do produto)
import { Reveal, FloatIcon } from '@/components/lms/reveal'
import { maintenanceActive } from '@/lib/maintenance'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { BrandMark } from '@/components/layout/header-footer'
import { LogoMarquee, LogoGrid, fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'
import { APP_BUNDLE, API_BASE, setAppSession, isWebsite, siteOrigin } from '@/lib/app-shell' // v2.27: app nativa; v2.114: isWebsite (CTA só no site); v2.160: siteOrigin (links partilhados)
import { wasHeadInjection } from '@/lib/inject-head' // v2.137: login recarrega quando já correm scripts de terceiros (VIP/admin nunca herdam anúncios)
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp, navigateToArea } from '@/store/app'
import { api, fmtMoney, fmtDate, fileToBase64, toUsd, fmtUsd, youtubeEmbed } from '@/lib/client'
import type { ProfileLite } from '@/lib/client'
import { B64Image, CourseCard, CourseThumb, RichContent, Loading, Empty, UserAvatar, ProfileLink, TagChip, VerifiedBadge, fmtMin, hardenRichHtml, type AvatarFrame } from '@/components/lms/shared'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot' // v2.135: anúncios de rede externa em pontos específicos
import type { Course, Category, Review, Lesson, Post, Profile, Comment } from '@/lib/types'
import { pwdStrength } from '@/lib/pwd-strength' // v2.153 (BV): medidor de força da palavra-passe (zxcvbn-inspirado)
import { relParts, readMins } from '@/lib/time-utils' // v2.157 (CQ+CW): tempo de leitura + carimbos relativos

type CourseFull = Course & {
  instructor_name?: string; category_name?: string; total_students?: number
  total_lessons?: number; rating?: number; reviews_count?: number
  instructor?: Profile; lessons?: Lesson[]; reviews?: (Review & { user_name?: string; user_avatar?: string | null; user_username?: string | null })[]; enrolled?: boolean
  // v2.40: cursos relacionados (mesma categoria ou mesma trilha) — abaixo do curso
  related?: (Course & { instructor_name?: string; category_name?: string; total_students?: number; total_lessons?: number; rating?: number })[]
}

// ─────────────────────────────────────────────────────────────
// Página inicial
// ─────────────────────────────────────────────────────────────
export function HomePage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const router = useRouter() // v2.114: CTA «baixar aplicativo» → /download-app (rota Next real)
  const [courses, setCourses] = useState<CourseFull[] | null>(null)
  // v2.33: últimos posts do blog abaixo dos cursos em destaque
  const [posts, setPosts] = useState<(Post & { author_name?: string; comments_count?: number })[] | null>(null)
  // v2.20: com sessão iniciada, CTA de conta passa a "Ir para a área do …" (sem botões de login/registo)
  const dashKey = profile?.role === 'admin' ? 'h.goDashAdmin' : profile?.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent'
  // v2.38: logotipos de colaboradores no herói (slider ao lado da linha divisória)
  const [collabs, setCollabs] = useState<BrandLogo[]>([])
  // v2.106: parallax do herói — secção referenciada para o efeito de scroll
  const heroRef = useRef<HTMLElement>(null)
  // v2.156 (CD): cena 3D interactiva (three.js) — SÓ DESKTOP. O código do
  // three.js nem entra no bundle do telemóvel (import dinâmico decidido por
  // matchMedia); reduced-motion fica a cargo do componente (frame estático).
  const [HeroScene, setHeroScene] = useState<React.ComponentType<{ className?: string }> | null>(null)
  // v2.114.0: CTA «baixar aplicativo» só no SITE (regra) — após o mount para
  // nunca divergir da hidratação (SSR assume site, app nativa/desktop oculta);
  // setState diferido (timeout 0) — react-hooks v7 proíbe setState síncrono
  // logo no corpo do effect (cascata de renders)
  const [webSite, setWebSite] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setWebSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])
  const goDownloads = useCallback(() => { router.push('/download-app') }, [router])
  // v2.109: texto destacado do herói troca de FONTE a cada 1/3 de segundo
  // (Requisito: «texto destacado no hero deve mudar de fonte a cada ⅓ de
  // segundo (todas fontes existentes na plataforma)») — roda pelas fontes
  // integradas (Personalizar aparência) + SignatureFont, via DOM directo
  // (sem re-render) e interval limpo no unmount.
  const highlightRef = useRef<HTMLSpanElement>(null)
  // v2.143 (AV): espaço FIXO para as frases rotativas — o herói nunca mais muda
  // de altura quando a frase se apaga ou vem uma frase curta. Um «medidor»
  // invisível (mesma largura/tamanho/entrelinha do h1) mede TODAS as frases
  // com a FONTE ACTIVA (as fontes dançam a ⅓ s e cada uma embrulha diferente)
  // e fixa o min-height do h1 na altura máxima — cabe sempre, muda nunca.
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const heroSizerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    api.view<CourseFull[]>('courses_public').then((r) => setCourses((r.data || []).slice(0, 6))).catch(() => setCourses([]))
    api.view<(Post & { author_name?: string; comments_count?: number })[]>('blog_list')
      .then((r) => setPosts((r.data || []).slice(0, 3)))
      .catch(() => setPosts([]))
    fetchBrandLogos('collab').then(setCollabs).catch(() => setCollabs([]))
  }, [])

  // v2.106: PARALLAX suave do herói (Requisito: «parallax suave no herói»).
  // As camadas decorativas com data-parallax deslizam a velocidades diferentes
  // ao rolar — PROFUNDIDADE sem pesar: UM listener passivo + requestAnimationFrame
  // (máx. 1 escrita por frame), só transform (GPU), SEM setState (zero re-render).
  // v2.107: camadas movem-se TAMBÉM PARA OS LADOS (regra: «camadas podem se
  // moverem para lados também») — data-parallax-x dá a deriva lateral.
  // v2.110: SEM guard reduced-motion — o requisito não via o parallax (o Android
  // dele reporta reduce) e pediu animações visíveis em tudo.
  useEffect(() => {
    const sec = heroRef.current
    if (!sec) return
    const layers = Array.from(sec.querySelectorAll<HTMLElement>('[data-parallax]'))
    if (!layers.length) return
    // v2.156 (CC): o parallax é animação pesada — SÓ DESKTOP (≥1024px).
    // No telemóvel as camadas ficam estáticas (transform limpo) e o listener
    // nem chega a existir; se o ecrã mudar de classe, liga/desliga ao vivo.
    const mq = window.matchMedia('(min-width: 1024px)')
    let raf = 0
    const apply = () => {
      raf = 0
      const y = window.scrollY
      // herói já fora do ecrã → nada a fazer (pára de trabalhar cedo)
      if (y > sec.offsetHeight) return
      for (const el of layers) {
        const sp = parseFloat(el.dataset.parallax || '0') || 0
        const sx = parseFloat(el.dataset.parallaxX || '0') || 0
        el.style.transform = `translate3d(${(y * sx).toFixed(1)}px, ${(y * sp).toFixed(1)}px, 0)`
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const wire = () => {
      if (mq.matches) { window.addEventListener('scroll', onScroll, { passive: true }); apply() }
      else { for (const el of layers) el.style.transform = '' }
    }
    const onMq = () => { if (!mq.matches) window.removeEventListener('scroll', onScroll); wire() }
    mq.addEventListener('change', onMq)
    wire()
    return () => {
      mq.removeEventListener('change', onMq)
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // v2.156 (CD): carrega a cena three.js quando o ecrã é de desktop (≥1024px);
  // ligar/desligar ao vivo se a classe de ecrã mudar
  // v2.158 (DI): o MODO LEVE também desliga a cena (ao vivo, sem recarregar)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    let alive = true
    const wire = () => {
      if (!mq.matches || liteModeOn()) { if (alive) setHeroScene(null); return }
      void import('@/components/lms/hero-scene').then((m) => { if (alive) setHeroScene(() => m.default) }).catch(() => { /* WebGL/carga falhou — herói segue sem cena */ })
    }
    mq.addEventListener('change', wire)
    window.addEventListener(LITE_EVENT, wire)
    wire()
    return () => { alive = false; mq.removeEventListener('change', wire); window.removeEventListener(LITE_EVENT, wire) }
  }, [])

  // v2.112: rotação de FRASES COMPLETAS (regra: «as palavras que ficam
  // alterando no hero não fazem sentido — há vezes que fica "Learn skills
  // that online" — melhor mudar toda a frase em vez das últimas palavras») —
  // h.phrases ×8 traz frases AUTÓNOMAS (a 1.ª é o h.title) e a máquina de
  // escrever apaga/reescreve a FRASE INTEIRA. Dança de fontes a ⅓ s mantém-se
  // durante a pausa (v2.109). Fases: pausa inicial → apagar (35 ms/char) →
  // troca frase+fonte → escrever (70 ms/char) → pausa a girar a 333 ms →…
  // Escrita directa no DOM (o texto vive no 1.º filho text-node; zero
  // re-render) e limpeza no unmount.
  useEffect(() => {
    const el = highlightRef.current
    if (!el) return
    const extra = (t('h.phrases') || '').split('|').map((w) => w.trim()).filter(Boolean)
    const words = [t('h.title'), ...extra]
    const fonts = [
      'Inter', 'Roboto', 'Poppins', 'Montserrat', 'Nunito', 'Open Sans',
      'Merriweather', 'Lora', 'Fira Code', 'JetBrains Mono', 'Roboto Mono',
      'SignatureFont',
    ]
    const tn = el.firstChild && el.firstChild.nodeType === 3 ? (el.firstChild as Text) : null
    if (!tn) return
    let word = 0
    let pos = 0
    let font = 0
    let timer = 0
    let flips = 0
    // v2.143 (AV): mede TODAS as frases no medidor (mesma caixa do h1) e fixa
    // o min-height na maior — só corre quando a FONTE muda ou no resize
    // (breakpoint text-4xl→text-6xl), nunca durante a escrita.
    const measure = () => {
      const sz = heroSizerRef.current
      const box = heroTitleRef.current
      if (!sz || !box) return
      let max = 0
      for (const w of words) {
        sz.textContent = w
        max = Math.max(max, sz.offsetHeight)
      }
      if (max > 0) box.style.minHeight = `${max}px`
    }
    const onResize = () => measure()
    window.addEventListener('resize', onResize, { passive: true })
    const setFont = (i: number) => {
      const ff = `'${fonts[i]}', ui-sans-serif, system-ui, sans-serif`
      el.style.fontFamily = ff
      if (heroSizerRef.current) heroSizerRef.current.style.fontFamily = ff
      measure()
    }
    const hold = () => {
      // pausa com a frase completa — as fontes dançam a cada ⅓ s
      flips = window.setInterval(() => {
        font = (font + 1) % fonts.length
        setFont(font)
      }, 333)
      timer = window.setTimeout(() => { clearInterval(flips); erase() }, 2800)
    }
    const erase = () => {
      pos -= 1
      tn.nodeValue = words[word].slice(0, Math.max(0, pos))
      if (pos > 0) {
        timer = window.setTimeout(erase, 32)
      } else {
        word = (word + 1) % words.length
        font = (font + 1) % fonts.length
        setFont(font)
        timer = window.setTimeout(type, 360)
      }
    }
    const type = () => {
      pos += 1
      tn.nodeValue = words[word].slice(0, pos)
      if (pos < words[word].length) {
        timer = window.setTimeout(type, 68)
      } else {
        hold()
      }
    }
    setFont(0)
    pos = words[0].length
    timer = window.setTimeout(hold, 1800)
    return () => { clearTimeout(timer); clearInterval(flips); window.removeEventListener('resize', onResize) }
  }, [t])

  const featured = (courses || []).filter((c) => c.is_featured).slice(0, 3)
  const list = courses || []

  return (
    <div>
      {/* Hero */}
      <section ref={heroRef} className="carsai-hero-full relative overflow-hidden bg-stone-950 text-white flex items-center">
        {/* v2.109: movimentos 2× MAIS LENTOS (regra: «diminua velocidade das
            animações em 2× mais lentos») — eram 0.16/0.32/0.44/0.20 com deriva
            X ±0.10/−0.08 (v2.108); agora metade: 0.08/0.16/0.22/0.10. */}
        <div data-parallax="0.08" className="carsai-parallax absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.25),transparent_60%)]" aria-hidden />
        <div data-parallax="0.16" data-parallax-x="0.05" className="carsai-parallax absolute -top-24 -right-24 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" aria-hidden />
        {/* v2.33: brilho vermelho de fundo — esquema preto/vermelho do herói */}
        <div data-parallax="0.22" data-parallax-x="-0.05" className="carsai-parallax absolute -bottom-32 -left-24 w-96 h-96 bg-rose-600/15 rounded-full blur-3xl" aria-hidden />
        {/* v2.105: DESSENHOS espalhados por diferentes lados/lugares + ícones de
            categorias PEQUENOS em flutuação lenta (pedido do produto). Tudo
            pointer-events-none e só transform/opacity — não torna o site lento.
            v2.106: camada inteira em parallax lento (0.14) — profundidade.
            v2.107: deriva lateral −0.05 (para a esquerda) — movimento orgânico.
            v2.109: 2× mais lento (era 0.20/−0.08 — agora 0.10/−0.04). */}
        <div data-parallax="0.10" data-parallax-x="-0.04" className="carsai-parallax absolute inset-0 pointer-events-none" aria-hidden>
          {/* grelhas de pontos — canto superior direito e inferior esquerdo */}
          <div className="absolute top-10 right-[6%] w-52 h-36 opacity-20 hidden sm:block"
            style={{ backgroundImage: 'radial-gradient(circle, #fdba74 1px, transparent 1.4px)', backgroundSize: '17px 17px' }} />
          <div className="absolute bottom-12 left-[4%] w-44 h-28 opacity-15 hidden sm:block"
            style={{ backgroundImage: 'radial-gradient(circle, #fda4af 1px, transparent 1.4px)', backgroundSize: '17px 17px' }} />
          {/* círculos concêntricos (guilhoché leve) — meio direito */}
          <svg className="carsai-spin absolute -right-8 top-1/3 w-36 h-36 text-orange-400/20 hidden sm:block" viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle cx="50" cy="50" r="46" strokeWidth="0.8" />
            <circle cx="50" cy="50" r="36" strokeWidth="0.6" />
            <circle cx="50" cy="50" r="26" strokeWidth="0.5" />
          </svg>
          {/* rabisco ondulado — inferior direito */}
          <svg className="absolute bottom-16 right-[14%] w-32 h-8 text-rose-300/30 hidden sm:block" viewBox="0 0 120 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M2 22 Q 14 4 26 18 T 50 16 T 74 14 T 98 12 T 118 10" />
          </svg>
          {/* arcos em rabisco — superior esquerdo */}
          <svg className="absolute top-14 left-[3%] w-28 h-14 text-orange-300/25 hidden sm:block" viewBox="0 0 110 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M4 40 Q 30 6 58 24 T 106 18" />
            <path d="M10 48 Q 34 20 60 32 T 100 30" opacity="0.6" />
          </svg>
          {/* estrelinhas de 4 pontas + cruzinhas, espalhadas — v2.110: SURGIR
              escalonado (carsai-pop) e 1 estrelinha a GIRAR lentamente */}
          <svg className="carsai-pop absolute top-24 left-[38%] w-4 h-4 text-orange-300/40" style={{ animationDelay: '0.6s' }} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z" /></svg>
          <svg className="carsai-pop absolute bottom-28 left-[24%] w-3 h-3 text-rose-300/40" style={{ animationDelay: '1.1s' }} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z" /></svg>
          <svg className="carsai-spin absolute top-40 right-[28%] w-3 h-3 text-orange-200/35" style={{ animationDuration: '14s' }} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z" /></svg>
          <svg className="carsai-pop absolute top-1/2 left-[46%] w-3.5 h-3.5 text-stone-500/50" style={{ animationDelay: '0.9s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>
          <svg className="carsai-pop absolute bottom-20 right-[38%] w-3 h-3 text-stone-400/40" style={{ animationDelay: '1.4s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>
          {/* ícones de categorias ESPALHADOS — tamanho reduzido (w-4/w-5) */}
          {/* v2.110: SURGIR escalonado (carsai-pop no invólucro) + 3 ícones com
              PULO periódico (hop) — «surgir, pular» */}
          <FloatIcon Icon={GraduationCap} className="top-[16%] left-[57%] w-5 h-5 text-orange-300/30 hidden md:block" delaySec={0.4} durSec={16} />
          <FloatIcon Icon={Code2} className="top-[62%] left-[71%] w-4 h-4 text-rose-300/30 hidden md:block" delaySec={1.2} durSec={18} hop />
          <FloatIcon Icon={Palette} className="top-[30%] left-[89%] w-4 h-4 text-orange-200/25 hidden md:block" delaySec={2} durSec={15} />
          <FloatIcon Icon={BookOpen} className="top-[72%] left-[54%] w-5 h-5 text-orange-300/25 hidden md:block" delaySec={0.8} durSec={17} hop />
          <FloatIcon Icon={Briefcase} className="top-[10%] left-[82%] w-4 h-4 text-rose-200/25 hidden md:block" delaySec={1.6} durSec={19} />
          <FloatIcon Icon={Monitor} className="top-[46%] left-[64%] w-4 h-4 text-orange-300/20 hidden md:block" delaySec={2.4} durSec={14} />
          <FloatIcon Icon={Trophy} className="top-[80%] left-[86%] w-4 h-4 text-amber-200/25 hidden md:block" delaySec={0.2} durSec={16} hop />
          <FloatIcon Icon={Globe} className="top-[9%] left-[47%] w-4 h-4 text-stone-300/20 hidden md:block" delaySec={1} durSec={20} />
          {/* v2.111: BOLHAS a subir no fundo (regra: «floating no fundo e mais») — só transform/opacity */}
          {[
            { l: '12%', s: 34, d: 17, delay: 0 },
            { l: '32%', s: 18, d: 13, delay: 4 },
            { l: '52%', s: 26, d: 19, delay: 8 },
            { l: '74%', s: 16, d: 14, delay: 2 },
            { l: '90%', s: 40, d: 21, delay: 6 },
          ].map((b, i) => (
            <span key={i} aria-hidden
              className="carsai-rise absolute -bottom-12 rounded-full border border-white/10 bg-white/5"
              style={{ left: b.l, width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }} />
          ))}
        </div>
        {/* v2.156 (CD): enxame 3D interactivo (three.js) — fundo do herói no desktop;
            pointer-events-none, o conteúdo por cima continua todo clicável */}
        {HeroScene ? <HeroScene /> : null}
        {/* v2.112: herói em ECRÃ INTEIRO (carsai-hero-full = min-height 100svh/
            100vh) e conteúdo CENTRADO na vertical (regra: «hero deve ser do
            tipo página inteira, cobrindo a tela inteira, em todos
            dispositivos»). */}
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24 relative w-full">
          <div className="flex items-center gap-10 lg:gap-16">
          <div className="max-w-2xl flex-1 min-w-0">
            {/* v2.33: logótipo da marca no herói (preto/vermelho) — v2.37: usa o
                logo real da plataforma (marca CARSAI LMS) em vez do logo.svg */}
            {/* v2.38: slider de colaboradores ao lado da linha divisória (sem a remover) */}
            {/* v2.105: badge 🇲🇿 REMOVIDO (pedido do produto); entrada em escada */}
            <Reveal dir="down" className="flex items-center gap-3 mb-2" testid="hero-logo">
              <div className="relative shrink-0">
                <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-br from-rose-600/50 via-rose-700/20 to-transparent blur-md" aria-hidden />
                <img src="/logo.png" alt="Carsai LMS" width={56} height={56}
                  className="relative w-14 h-14 rounded-2xl bg-black ring-1 ring-white/20 shadow-lg object-contain" />
              </div>
              <div className="h-9 w-px bg-gradient-to-b from-rose-500/70 to-transparent shrink-0" aria-hidden />
              {collabs.length > 0 && (
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-widest text-stone-400 mb-1.5">{t('h.collabs')}</p>
                  {/* v2.45: slider só quando há muitos colaboradores (≤6 = fila fixa) */}
                  <LogoMarquee items={collabs} dark speedSec={30} testid="hero-collabs" staticBelow={6} />
                </div>
              )}
            </Reveal>
            {/* v2.105: título/sub/CTA entram de DIREÇÕES diferentes ao carregar
                e deslizam de volta quando saem do ecrã (aparece/desaparece) */}
            <Reveal dir="left" delay={110}>
              {/* v2.112: a FRASE INTEIRA roda (era só as últimas 3 palavras —
                  «Learn skills that online» não fazia sentido) */}
              {/* v2.143 (AV): h1 relativo + medidor invisível — o min-height fixo
                  reserva o espaço da MAIOR frase (× fonte activa); frases curtas
                  e a fase de apagar nunca mais encolhem o herói. */}
              <h1 ref={heroTitleRef} className="relative text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] mt-6">
                <span ref={highlightRef} data-testid="hero-highlight" className="bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
                  {t('h.title')}
                  {/* v2.110: cursor de máquina de escrever (escrever/apagar) */}
                  <span aria-hidden className="carsai-caret" data-testid="hero-caret" style={{ background: 'linear-gradient(90deg,#fb923c,#fb7185)' }} />
                </span>
                <span ref={heroSizerRef} aria-hidden className="absolute inset-x-0 top-0 invisible pointer-events-none select-none" />
              </h1>
            </Reveal>
            <Reveal dir="right" delay={230}>
              <p className="mt-5 text-lg text-stone-300 leading-relaxed">{t('h.sub')}</p>
            </Reveal>
            <Reveal dir="up" delay={350}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base">
                  {t('h.cta1')} <ArrowRight className="w-4 h-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard">
                    {t(dashKey)} <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}>
                    {t('h.cta2')}
                  </Button>
                )}
                {/* v2.114.0: descarregar a app — só no site (regra) */}
                {webSite && (
                  <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white gap-2"
                    onClick={goDownloads} data-testid="hero-appdl">
                    <Smartphone className="w-4 h-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal>
          </div>
            {/* v2.112: LOGÓTIPO GRANDE à direita no desktop (regra: «no desktop
                deixa espaço sem nada onde o texto nem alcança — ou o texto
                preenche todo o herói ou fica o logótipo; um pouco grande») —
                flutua suavemente (carsai-float), some no mobile (lá o logo
                pequeno fica no topo). */}
            <Reveal dir="zoom" delay={420} className="hidden lg:block shrink-0" testid="hero-biglogo">
              <div className="relative">
                <div className="absolute -inset-10 rounded-[3rem] bg-gradient-to-br from-orange-500/25 via-rose-600/20 to-transparent blur-3xl" aria-hidden />
                <img src="/logo.png" alt="Carsai LMS" width={240} height={240}
                  className="carsai-float relative w-52 h-52 xl:w-60 xl:h-60 rounded-[2.5rem] object-contain bg-black/70 ring-1 ring-white/15 shadow-2xl" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* v2.18: anúncio após o hero (quando existir) */}
      <div className="max-w-7xl mx-auto px-4"><AdSlot placement="home_top" className="mt-8" /></div>
      {/* v2.135: anúncio de REDE EXTERNA num ponto específico (nunca a premium/admin) */}
      <div className="max-w-7xl mx-auto px-4"><ExternalAdSlot placement="home_top" /></div>

      {/* Estatísticas */}
      <section className="border-y bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: BookOpen, v: list.length || '—', k: 'h.statsCourses' },
            { icon: GraduationCap, v: list.reduce((s, c) => s + (c.total_students || 0), 0) || '—', k: 'h.statsStudents' },
            { icon: Award, v: new Set(list.map((c) => c.instructor_name)).size || '—', k: 'h.statsInstructors' },
            { icon: Trophy, v: '100%', k: 'h.statsCert' },
          ].map((s, i) => (
            <Reveal key={i} dir="up" delay={i * 90} className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.v}</p>
                <p className="text-xs text-muted-foreground">{t(s.k)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Cursos em destaque */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <Reveal dir="left">
            <div>
              <h2 className="text-3xl font-bold">{t('h.featured')}</h2>
              <p className="text-muted-foreground mt-1">{t('h.featuredSub')}</p>
            </div>
          </Reveal>
          <Button variant="ghost" onClick={() => navigate('courses')} className="gap-1.5 hidden sm:flex">
            {t('c.viewAll')} <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
        {!courses ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="aspect-[4/3.1] rounded-xl" />)}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-courses">
            {(featured.length ? featured : list.slice(0, 3)).map((c, i) => (
              <Reveal key={c.id} dir="up" delay={i * 110} className="h-full [&>*]:h-full">
                <CourseCard course={c} onOpen={(id) => navigate(`course/${id}`)} />
              </Reveal>
            ))}
          </div>
        )}
        {/* v2.41: botão "ver mais" no telemóvel — o do cabeçalho só existe ≥sm
            (hidden sm:flex) e no mobile a secção ficava SEM forma de ver o
            catálogo completo. Reutiliza h.cta1 ("Explorar cursos"). */}
        <Reveal dir="zoom" className="mt-8 flex justify-center sm:hidden">
          <Button variant="outline" onClick={() => navigate('courses')} className="gap-1.5 px-8"
            data-testid="home-more-courses">
            {t('h.cta1')} <ArrowRight className="w-4 h-4" />
          </Button>
        </Reveal>
      </section>

      {/* v2.33: Últimos posts — logo abaixo dos cursos em destaque */}
      {posts && posts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-16" data-testid="home-posts">
          <div className="flex items-end justify-between mb-8">
            <Reveal dir="right">
              <div>
                <h2 className="text-3xl font-bold">{t('h.posts')}</h2>
                <p className="text-muted-foreground mt-1">{t('h.postsSub')}</p>
              </div>
            </Reveal>
            <Button variant="ghost" onClick={() => navigate('blog')} className="gap-1.5 hidden sm:flex">
              {t('c.viewAll')} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p, i) => (
              <Reveal key={p.id} dir="up" delay={(i % 3) * 110} className="h-full [&>*]:h-full">
                <Card className="cursor-pointer overflow-hidden py-0 hover:shadow-lg transition-shadow"
                  onClick={() => navigate(`post/${p.slug || p.id}`)} data-testid="home-post-card">
                  <div className="aspect-video overflow-hidden">
                    {/* v2.86.1: mostra a miniatura do post (thumbnail_base64, a que o editor grava) ou a capa antiga */}
                    <B64Image src={p.thumbnail_base64 || p.cover_base64} alt={p.title} seed={p.id} className="w-full h-full object-cover" />
                  </div>
                  <CardContent className="p-5">
                    <p className="text-xs text-muted-foreground">{p.author_name} · {fmtDate(p.created_at)}</p>
                    <h3 className="font-semibold mt-1.5 line-clamp-2 carsai-mt">{p.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1 carsai-mt">{p.excerpt}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
          {/* v2.41: "ler mais" no telemóvel — mesmo padrão dos cursos em destaque */}
          <Reveal dir="zoom" className="mt-8 flex justify-center sm:hidden">
            <Button variant="outline" onClick={() => navigate('blog')} className="gap-1.5 px-8"
              data-testid="home-more-posts">
              {t('h.morePosts')} <ArrowRight className="w-4 h-4" />
            </Button>
          </Reveal>
        </section>
      )}

      {/* Porquê */}
      <section className="bg-muted/40 border-y">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <Reveal dir="up"><h2 className="text-3xl font-bold text-center mb-12">{t('h.whyTitle')}</h2></Reveal>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Clock, ti: 'h.why1t', de: 'h.why1d' },
              { icon: Award, ti: 'h.why2t', de: 'h.why2d' },
              { icon: Globe, ti: 'h.why3t', de: 'h.why3d' },
            ].map((w, i) => (
              <Reveal key={i} dir={(['left', 'up', 'right'] as const)[i]} delay={i * 120}>
                <Card className="border-0 shadow-none bg-transparent py-0">
                  <CardContent className="p-0 flex flex-col items-center text-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/25">
                      <w.icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-semibold text-lg">{t(w.ti)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{t(w.de)}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* v2.114.0: secção «baixar aplicativo» — SÓ no site (regra: «só deve
          aparecer no site»); dentro das apps fica escondida. 3 cartões com os
          6 tipos reais da página /download-app (release+beta, instalável+
          portátil, AppImage+deb). */}
      {webSite && (
        <section className="max-w-7xl mx-auto px-4 pb-8" data-testid="appdl-section">
          <Reveal dir="up">
            <div className="rounded-3xl border border-border/60 bg-card p-8 md:p-10">
              <div className="text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold">
                  <Smartphone className="w-4 h-4" /> {t('h.appBtn')}
                </span>
                <h2 className="mt-4 text-3xl md:text-4xl font-bold">{t('appdl.title')}</h2>
                <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">{t('appdl.sub')}</p>
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/60 p-6 flex flex-col items-center text-center gap-3">
                  <span className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"><Smartphone className="w-6 h-6" /></span>
                  <h3 className="font-bold text-lg">Android</h3>
                  <p className="text-sm text-muted-foreground flex-1">{t('appdl.dAndroid')}</p>
                  <Button variant="outline" className="gap-2" onClick={goDownloads} data-testid="appdl-android">{t('appdl.go')} <ArrowRight className="w-4 h-4" /></Button>
                </div>
                <div className="rounded-2xl border border-border/60 p-6 flex flex-col items-center text-center gap-3">
                  <span className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center"><Monitor className="w-6 h-6" /></span>
                  <h3 className="font-bold text-lg">Windows</h3>
                  <p className="text-sm text-muted-foreground flex-1">{t('appdl.dWindows')}</p>
                  <Button variant="outline" className="gap-2" onClick={goDownloads} data-testid="appdl-windows">{t('appdl.go')} <ArrowRight className="w-4 h-4" /></Button>
                </div>
                <div className="rounded-2xl border border-border/60 p-6 flex flex-col items-center text-center gap-3">
                  <span className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center"><Terminal className="w-6 h-6" /></span>
                  <h3 className="font-bold text-lg">Linux</h3>
                  <p className="text-sm text-muted-foreground flex-1">{t('appdl.dLinux')}</p>
                  <Button variant="outline" className="gap-2" onClick={goDownloads} data-testid="appdl-linux">{t('appdl.go')} <ArrowRight className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <Reveal dir="zoom">
          <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-rose-600 text-white p-10 md:p-14 text-center relative overflow-hidden">
            <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full" aria-hidden />
            <div className="absolute -top-16 -right-10 w-40 h-40 bg-white/10 rounded-full" aria-hidden />
            <h2 className="text-3xl md:text-4xl font-bold relative">{t('h.ctaTitle')}</h2>
            <p className="mt-3 text-white/85 max-w-xl mx-auto relative">{t('h.ctaSub')}</p>
            {/* v2.20: logado → "Explorar cursos" em vez de "Começar agora" (registo) */}
            <Button size="lg" variant="secondary" className="mt-7 relative text-base"
              onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}>
              {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Reveal>
      </section>
      {/* v2.18: anúncio no fundo da home (quando existir) */}
      <div className="max-w-7xl mx-auto px-4 pb-10"><AdSlot placement="home_bottom" /></div>
      {/* v2.135: rede externa — fundo da home */}
      <div className="max-w-7xl mx-auto px-4 pb-10"><ExternalAdSlot placement="home_bottom" /></div>
      {/* v2.38: slider de patrocinadores antes do rodapé */}
      <SponsorsStrip />
    </div>
  )
}

// v2.38: faixa de patrocinadores — v2.45 (pedido do produto): GRELHA FIXA em vez de
// slider (4 colunas no mobile, 8 no desktop) e sem duplicação de logotipos;
// só aparece quando o admin adicionou patrocinadores activos em Colaboração.
export function SponsorsStrip() {
  const { t } = useI18n()
  const [items, setItems] = useState<BrandLogo[] | null>(null)
  useEffect(() => { fetchBrandLogos('sponsor').then(setItems).catch(() => setItems([])) }, [])
  if (items === null || items.length === 0) return null
  return (
    <section className="border-t bg-muted/30 py-8" data-testid="sponsors-strip">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground text-center mb-4">{t('h.sponsors')}</p>
        <LogoGrid items={items} />
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// Catálogo de cursos
// ─────────────────────────────────────────────────────────────
export function CoursesPage() {
  const { t } = useI18n()
  const { navigate, route } = useApp()
  const [courses, setCourses] = useState<CourseFull[] | null>(null)
  const [cats, setCats] = useState<Category[]>([])
  // v2.157 (CV): pesquisa/nível/ordem lembrados entre visitas (localStorage) —
  // a categoria já vive no URL (?cat=) e fica partilhável; «Ver tudo» limpa tudo.
  const COURSE_FS_KEY = 'carsai_courses_filters'
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('all')
  const [sort, setSort] = useState('newest')
  const [visible, setVisible] = useState(1) // v2.10: paginação incremental (nº de "páginas" de 9)

  useEffect(() => {
    api.view<CourseFull[]>('courses_public').then((r) => setCourses(r.data)).catch(() => setCourses([]))
    api.data<Category[]>({ op: 'select', table: 'categories' }).then((r) => setCats((r.data as Category[]) || [])).catch(() => {})
    // v2.157 (CV): restaura os filtros guardados
    try {
      const saved = JSON.parse(localStorage.getItem(COURSE_FS_KEY) || '{}') as { q?: string; level?: string; sort?: string }
      if (saved.q) setQ(saved.q)
      if (saved.level && ['all', 'beginner', 'intermediate', 'advanced'].includes(saved.level)) setLevel(saved.level)
      if (saved.sort && ['newest', 'popular', 'rating'].includes(saved.sort)) setSort(saved.sort)
    } catch { /* ignore */ }
  }, [])
  const updF = (patch: { q?: string; level?: string; sort?: string }) => {
    try {
      const cur = JSON.parse(localStorage.getItem(COURSE_FS_KEY) || '{}') as Record<string, string>
      localStorage.setItem(COURSE_FS_KEY, JSON.stringify({ ...cur, ...patch }))
    } catch { /* ignore */ }
  }

  // v2.37: categoria no URL (?cat=<slug>) — filtros partilháveis/indexáveis.
  // Derivado no render (sem effect): aceita slug OU id (compatibilidade); sem
  // parâmetro no URL, o valor é 'all'. pickCat só navega — o estado segue o URL.
  const catParam = route.params.cat
  const activeCat = catParam
    ? (cats.find((k) => k.slug === catParam || k.id === catParam)?.id || catParam)
    : 'all'

  const pickCat = (v: string) => {
    setVisible(1)
    if (v === 'all') navigate('courses', {}, { replace: true })
    else {
      const k = cats.find((x) => x.id === v)
      navigate('courses', { cat: k?.slug || v }, { replace: true })
    }
  }

  const filtered = (courses || [])
    .filter((c) => (activeCat === 'all' ? true : c.category_id === activeCat))
    .filter((c) => (level === 'all' ? true : c.level === level))
    .filter((c) => (q ? c.title.toLowerCase().includes(q.toLowerCase()) || (c.short_description || '').toLowerCase().includes(q.toLowerCase()) : true))
    .sort((a, b) =>
      sort === 'popular' ? (b.total_students || 0) - (a.total_students || 0)
        : sort === 'rating' ? (b.rating || 0) - (a.rating || 0)
          : 0
    )
  // v2.66 (U-3): nome da categoria activa — segmentação de anúncios por categoria
  const activeCatName = activeCat === 'all' ? '' : (cats.find((k) => k.id === activeCat)?.name || '')
  // v2.153 (BU): descrição da categoria activa — escrita pelo admin na gestão de
  // categorias, aparece como legenda do catálogo quando o filtro está activo
  const activeCatDesc = activeCat === 'all' ? '' : ((cats.find((k) => k.id === activeCat) as Category | undefined)?.description || '')

  const shown = filtered.slice(0, visible * 9)
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Reveal dir="left"><h1 className="text-3xl font-bold">{t('co.browseTitle')}</h1></Reveal>
      <Reveal dir="right" delay={120}><p className="text-muted-foreground mt-1">{t('co.browseSub')}</p></Reveal>

      {/* v2.18: anúncio no topo do catálogo (quando existir) — v2.66: segmentado pela categoria do filtro */}
      <AdSlot placement="courses_top" className="mt-6" category={activeCatName} />
      {/* v2.135: rede externa — topo do catálogo de cursos */}
      <ExternalAdSlot placement="courses_top" className="mt-6" />

      {/* Filtros */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" data-testid="course-filters">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); updF({ q: e.target.value }); setVisible(1) }} placeholder={t('c.searchPlaceholder')} className="pl-9" data-testid="course-search" />
        </div>
        <Select value={activeCat} onValueChange={(v) => pickCat(v)}>
          <SelectTrigger><SelectValue placeholder={t('co.category')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('c.all')}</SelectItem>
            {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={(v) => { setLevel(v); updF({ level: v }); setVisible(1) }}>
          <SelectTrigger><SelectValue placeholder={t('co.level')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('c.all')}</SelectItem>
            <SelectItem value="beginner">{t('lv.beginner')}</SelectItem>
            <SelectItem value="intermediate">{t('lv.intermediate')}</SelectItem>
            <SelectItem value="advanced">{t('lv.advanced')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => { setSort(v); updF({ sort: v }); setVisible(1) }}>
          <SelectTrigger><SelectValue placeholder={t('co.sortBy')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t('co.newest')}</SelectItem>
            <SelectItem value="popular">{t('co.popular')}</SelectItem>
            <SelectItem value="rating">{t('co.rating')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* v2.157 (CV): limpar filtros restaurados — aparece só quando algo está activo */}
      {(q || level !== 'all' || sort !== 'newest' || activeCat !== 'all') && (
        <div className="mt-3">
          <Button
            variant="ghost"
            size="sm"
            data-testid="course-filters-clear"
            onClick={() => {
              setQ(''); updF({ q: '' })
              setLevel('all'); updF({ level: 'all' })
              setSort('newest'); updF({ sort: 'newest' })
              setVisible(1)
              if (activeCat !== 'all') pickCat('all')
            }}
          >
            {t('co.clearFilters')}
          </Button>
        </div>
      )}

      {/* v2.153 (BU): descrição da categoria escolhida, como legenda do catálogo */}
      {activeCatDesc ? (
        <p className="mt-3 text-sm text-muted-foreground bg-secondary/60 border border-border rounded-xl px-4 py-2.5" data-testid="catalog-cat-desc">{activeCatDesc}</p>
      ) : null}

      <p className="text-sm text-muted-foreground mt-4">{filtered.length} {t('co.results')}</p>

      {!courses ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[4/3.1] rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Empty title={t('c.noData')} />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4" data-testid="courses-grid">
            {/* v2.60: anúncio in-feed após cada 9 cursos (linha inteira da grelha) */}
            {/* v2.161 (DX): entrada animada com stagger (o mesmo Reveal da home) —
                os cartões SURGEM suaves ao entrar no ecrã; o «carregar mais»
                anima os cartões novos que chegam */}
            {shown.map((c, i) => (
              <React.Fragment key={c.id}>
                <Reveal dir="up" delay={(i % 9) * 60} className="h-full [&>*]:h-full">
                  <CourseCard course={c} onOpen={(id) => navigate(`course/${id}`)} />
                </Reveal>
                {(i + 1) % 9 === 0 && i + 1 < shown.length && (
                  <div className="col-span-full sm:col-span-2 lg:col-span-3">
                    <AdSlot placement="courses_between" testid="ad-courses-between" category={activeCatName} />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
          {shown.length < filtered.length && (
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg" onClick={() => setVisible((p) => p + 1)} data-testid="load-more">
                {t('co.loadMore')} ({filtered.length - shown.length})
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Detalhe do curso
// ─────────────────────────────────────────────────────────────
export function CourseDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [course, setCourse] = useState<CourseFull | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [myRating, setMyRating] = useState(5)
  const [myComment, setMyComment] = useState('')
  // v2.23: bolsa por mérito + assinatura Premium (curso pago)
  const [meritRaw, setMeritRaw] = useState<{ eligible: boolean; kind?: 'percent' | 'free' | null; percent?: number; rule_name?: string | null } | null>(null)
  const [isVip, setIsVip] = useState(false)
  const [vipSource, setVipSource] = useState<string | null>(null)
  const [quotaLeft, setQuotaLeft] = useState(0)
  // v2.26: favoritos (wishlist)
  const [faved, setFaved] = useState(false)
  // v2.38: aula prévia — qualquer visitante pode assistir antes de se inscrever
  const [preview, setPreview] = useState<Lesson | null>(null)

  const load = useCallback(() => {
    api.view<CourseFull>('course_detail', { id }).then((r) => setCourse(r.data)).catch(() => setNotFound(true))
  }, [id])
  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!profile || !course || course.is_free || course.enrolled) return
    api.meritCheck(course.id).then((r) => setMeritRaw(r)).catch(() => setMeritRaw(null))
    api.view<{ vip_until: string | null; vip_source: string | null }>('my_cosmetics', {})
      .then((r) => {
        const v = r.data?.vip_until
        setIsVip(!!v && new Date(v).getTime() > Date.now())
        setVipSource(r.data?.vip_source || null)
      })
      .catch(() => { setIsVip(false); setVipSource(null) })
    api.view<{ course_quota: number; courses_used: number } | null>('prem_my_grant', {})
      .then((r) => setQuotaLeft(r.data ? Math.max(0, (r.data.course_quota || 0) - (r.data.courses_used || 0)) : 0))
      .catch(() => setQuotaLeft(0))
    // v2.26: favorito?
    api.view<{ id: string; course_id: string }[]>('wishlist_mine', {})
      .then((r) => setFaved(((r.data || []) as { course_id: string }[]).some((w) => w.course_id === course?.id)))
      .catch(() => setFaved(false))
  }, [profile, course?.id, course?.is_free, course?.enrolled])

  // v2.46: a bolsa deriva-se (curso pago + sessão + não inscrito) — evita setState
  // síncrono no effect (react-hooks/set-state-in-effect) e esconde valores obsoletos
  const merit = !!profile && !!course && !course.is_free && !course.enrolled ? meritRaw : null
  const meritFree = !!merit?.eligible && merit.kind === 'free'
  // v2.26: VIP da loja mantém acesso total; VIP de assinatura usa a quota do grant
  const shopVip = isVip && vipSource !== 'premium'
  const hasQuota = quotaLeft > 0
  const freeAccess = !!course && (course.is_free || meritFree || shopVip || hasQuota)

  const meritPct = merit?.eligible && merit.kind === 'percent' ? Number(merit.percent || 0) : 0
  const basePrice = Number(course?.discount_price ?? course?.price ?? 0)
  const finalPrice = meritFree ? 0 : Math.max(0, Math.round(basePrice * (100 - meritPct)) / 100)

  if (notFound) return <div className="max-w-7xl mx-auto px-4 py-16"><Empty title={t('co.notFound')} action={<Button onClick={() => navigate('courses')}>{t('c.back')}</Button>} /></div>
  if (!course) return <Loading label={t('c.loading')} />

  const isOwner = profile && (profile.id === course.instructor_id || profile.role === 'admin')

  // v2.26: alternar favorito
  const toggleFav = async () => {
    if (!profile) return navigate('auth', { tab: 'login' })
    if (!course) return
    try {
      if (faved) {
        const mine = await api.view<{ id: string; course_id: string }[]>('wishlist_mine', {})
        const row = ((mine.data || []) as { id: string; course_id: string }[]).find((w) => w.course_id === course.id)
        if (row) await api.data({ op: 'delete', table: 'course_wishlist', filters: [{ op: 'eq', col: 'id', val: row.id }] })
        setFaved(false)
        toast.success(t('co.unfaved'))
      } else {
        await api.data({ op: 'insert', table: 'course_wishlist', payload: { course_id: course.id } })
        setFaved(true)
        toast.success(t('co.faved'))
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.156 (CH): partilhar o curso — Web Share API primeiro (WhatsApp logo ali nos
  // telefones), fallback copia o link e abre o WhatsApp Web com a mensagem pronta
  const shareCourse = async () => {
    if (!course) return
    // v2.160 (DU): siteOrigin — na app a origem é localhost, o link partilhado
    // tinha de apontar para a produção (era «https://localhost/c/…»)
    const base = siteOrigin()
    const url = `${base}/c/${course.slug || course.id}`
    const text = t('co.shareCourseText').replace('{course}', course.title || '').replace('{url}', url)
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: course.title || 'Carsai LMS', text, url })
      } else {
        await navigator.clipboard.writeText(url)
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
        toast.success(t('st.shareCopied'))
      }
    } catch { /* cancelado pelo utilizador — silencioso */ }
  }

  const goLearn = () => {
    if (!profile) return navigate('auth', { tab: 'login' })
    if (course.enrolled || isOwner) navigate('student/learn', { course: course.id })
    // v2.46: gratuito (curso/VIP/quota/bolsa) TAMBÉM passa pelo checkout —
    // lá aparece só a mensagem "curso gratuito, confirma a inscrição"
    else navigate('student/checkout', { course: course.id })
  }

  const submitReview = async () => {
    if (!profile) return navigate('auth', { tab: 'login' })
    try {
      await api.data({ op: 'insert', table: 'reviews', payload: { course_id: course.id, user_id: profile.id, rating: myRating, comment: myComment } })
      toast.success(t('c.saved'))
      setMyComment('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const lessonIcon = (l: Lesson) => l.lesson_type === 'video' ? <PlayCircle className="w-4 h-4" /> : l.lesson_type === 'pdf' ? <FileText className="w-4 h-4" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />

  // v2.40: prévia ÚNICA — a aula marcada is_preview no editor, ou (sem marca)
  // a PRIMEIRA aula do curso. Aulas gratuitas deixaram de ser prévias automáticas.
  const previewLesson = (course.lessons || []).find((l) => l.is_preview) || (course.lessons || [])[0]
  // v2.48: duração REAL = soma das aulas (minutos); a carga horária é o total de
  // horas declarado pelo formador/admin — dois conceitos distintos, mostrados em
  // separado (a duração passa a ser idêntica em toda a plataforma)
  const totalLessonMin = (course.lessons || []).reduce((s, l) => s + Number(l.duration || 0), 0)

  // v2.38: prévia de vídeo — YouTube/Vimeo via iframe, mp4/data-URL via <video>
  const previewEmbed = preview?.video_url ? youtubeEmbed(preview.video_url) : ''
  const previewIsFile = !!preview?.video_url && /^(https?:\/\/|data:video)/.test(preview.video_url) && !/youtube\.com|vimeo\.com/.test(preview.video_url)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-w-0" data-testid="course-detail">
      {/* v2.40: grid-cols-1 explícito (minmax(0,1fr)) + min-w-0 nas colunas —
          sem isto, a trilha implícita do grid cresce até ao min-content do
          currículo (badge + duração + título) e a página transborda no telemóvel */}
      {/* v2.135: rede externa — topo do detalhe do curso (antes da imagem) */}
      <ExternalAdSlot placement="course_top" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8 min-w-0">
          {/* v2.29: imagem inteira sobre fundo desfocado — já não é cortada */}
          <div className="relative rounded-2xl overflow-hidden aspect-video bg-secondary">
            <CourseThumb src={course.thumbnail_base64} alt={course.title} seed={course.id} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {course.category_name && <Badge variant="secondary">{course.category_name}</Badge>}
              <Badge variant="outline">{t(`lv.${course.level}`)}</Badge>
              <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-amber-400 text-amber-400" />{course.rating || '—'} ({course.reviews?.length || 0} {t('co.reviewsCount')})</span>
              <span className="flex items-center gap-1"><Users className="w-4 h-4" />{course.total_students || 0} {t('co.students')}</span>
            </div>
            <div className="flex items-start justify-between gap-3 mt-3">
              <h1 className="text-3xl font-bold carsai-mt">{course.title}</h1>
              {/* v2.26: favorito (wishlist) */}
              <button
                onClick={() => void toggleFav()}
                aria-label={faved ? t('co.unfaved') : t('co.faved')}
                className="shrink-0 p-2 rounded-full hover:bg-secondary transition-colors"
                data-testid="fav-toggle"
              >
                <Heart className={`w-5 h-5 transition-colors ${faved ? 'fill-rose-600 text-rose-600' : 'text-muted-foreground'}`} />
              </button>
            </div>
            <p className="text-muted-foreground mt-2">{course.short_description}</p>
          </div>

          <Card className="py-0">
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-3">{t('co.curriculum')}</h2>
              <div className="space-y-1.5" data-testid="course-curriculum">
                {(course.lessons || []).map((l, i) => {
                  // v2.40: prévia ÚNICA — a escolhida (is_preview) ou a primeira aula;
                  // visitantes e convidados podem assistir à prévia antes de se inscrever
                  const canPreview = !course.enrolled && !isOwner && previewLesson?.id === l.id
                  return (
                    <div key={l.id} onClick={canPreview ? () => setPreview(l) : undefined}
                      className={`flex flex-wrap items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-secondary/70 text-sm min-w-0 ${canPreview ? 'cursor-pointer' : ''}`}
                      data-testid={canPreview ? 'preview-lesson-row' : undefined}>
                      <span className="w-7 h-7 rounded-full bg-secondary text-xs flex items-center justify-center font-semibold shrink-0">{i + 1}</span>
                      <span className="text-primary shrink-0">{lessonIcon(l)}</span>
                      <span className="flex-1 min-w-0 truncate">{l.title}</span>
                      {canPreview
                        ? <Badge variant="outline" className="text-[10px] bg-orange-500/10 text-orange-600 border-orange-500/30 shrink-0">{t('ls.freePreview')}</Badge>
                        : l.is_free
                          ? <Badge variant="outline" className="text-[10px] shrink-0">{t('co.free')}</Badge>
                          : (course.enrolled || isOwner) && <Badge variant="outline" className="text-[10px] shrink-0">{t('c.view')}</Badge>}
                      {l.duration && <span className="text-xs text-muted-foreground shrink-0">{l.duration} min</span>}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {course.description && (
            <Card className="py-0">
              <CardContent className="p-6">
                <h2 className="font-semibold text-lg mb-3">{t('in.fullDesc')}</h2>
                {/* v2.45: descrição manual → tradução instantânea (carsai-mt) */}
                <RichContent html={course.description} className="carsai-mt" />
              </CardContent>
            </Card>
          )}

          {/* Avaliações */}
          <Card className="py-0">
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-3">{t('n.reviews')}</h2>
              {(course.reviews || []).length === 0 && <p className="text-sm text-muted-foreground">{t('co.noReviews')}</p>}
              <div className="space-y-4">
                {(course.reviews || []).map((r) => (
                  <div key={r.id} className="flex gap-3">
                    {/* v2.93: avaliador com AVATAR real + clique para o perfil social */}
                    <ProfileLink userId={r.user_id} username={r.user_username} className="shrink-0">
                      <UserAvatar src={r.user_avatar || undefined} name={r.user_name || 'A'} className="w-9 h-9 text-sm" />
                    </ProfileLink>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm"><ProfileLink userId={r.user_id} username={r.user_username}>{r.user_name}</ProfileLink></p>
                        <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}</div>
                      </div>
                      <p className="text-sm text-muted-foreground">{r.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-5 border-t">
                <p className="text-sm font-medium mb-2">{t('co.writeReview')}</p>
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setMyRating(n)} aria-label={`${n} ⭐`}>
                      <Star className={`w-6 h-6 ${n <= myRating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={myComment} onChange={(e) => setMyComment(e.target.value)} placeholder={t('co.yourComment')} data-testid="review-comment" />
                  <Button onClick={submitReview} data-testid="review-submit">{t('c.send')}</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-5 min-w-0">
          <Card className="sticky top-24 py-0">
            <CardContent className="p-6">
              <div className="text-center">
                {shopVip && !course.is_free && !course.enrolled && (
                  <Badge className="mb-2 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" data-testid="premium-included">
                    <Crown className="w-3.5 h-3.5 mr-1" /> {t('co.vipIncluded')}
                  </Badge>
                )}
                {hasQuota && !shopVip && !course.is_free && !course.enrolled && (
                  <Badge className="mb-2 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" data-testid="quota-included">
                    <Crown className="w-3.5 h-3.5 mr-1" /> {String(t('co.quotaCovered')).replace('{n}', String(quotaLeft))}
                  </Badge>
                )}
                {meritFree && !course.is_free && !course.enrolled && (
                  <Badge className="mb-2 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" data-testid="merit-free">
                    <GraduationCap className="w-3.5 h-3.5 mr-1" /> {t('co.meritFree')}
                  </Badge>
                )}
                <p className="text-4xl font-extrabold text-primary" data-testid="course-price">
                  {freeAccess ? t('co.free') : fmtMoney(finalPrice, course.currency)}
                </p>
                {((course.discount_price && !course.is_free) || meritPct > 0) && (
                  <p className="text-muted-foreground line-through text-sm" dir="ltr">
                    {fmtMoney(course.discount_price || course.price, course.currency)}
                    {meritPct > 0 && !freeAccess ? <span className="no-underline text-emerald-600 ml-1.5">−{meritPct}%</span> : null}
                  </p>
                )}
                {meritPct > 0 && !freeAccess && !meritFree && (
                  <p className="text-xs text-emerald-600 mt-1" data-testid="merit-badge">{t('co.meritApplied').replace('{name}', merit?.rule_name || '')}</p>
                )}
              </div>
              <Button className="w-full mt-5 h-12 text-base" onClick={goLearn}
                data-testid={course.enrolled ? 'continue-course' : 'enroll-btn'}>
                {course.enrolled ? t('co.continueLearning') : course.is_free ? t('co.enrollFree') : t('co.enrollNow')}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              {/* v2.156 (CH): partilhar o curso — WhatsApp primeiro (Web Share API),
                  igual ao certificado: telemóvel abre a folha nativa, computador copia
                  e abre o WhatsApp Web com a mensagem pronta */}
              <Button variant="outline" className="w-full mt-2" onClick={() => void shareCourse()}
                data-testid="course-share">
                <Share2 className="w-4 h-4 mr-2" /> {t('co.shareCourse')}
              </Button>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  { icon: BookOpen, label: `${course.lessons?.length || 0} ${t('co.lessonsCount')}` },
                  {
                    // v2.48: duração = tempo do conteúdo (soma das aulas); sem aulas medidas,
                    // mantém as horas declaradas como fallback
                    icon: Clock,
                    label: totalLessonMin > 0
                      ? `${t('co.duration')}: ${fmtMin(totalLessonMin)}`
                      : `${t('co.duration')}: ${course.duration || '—'}h`,
                  },
                  ...(totalLessonMin > 0 && Number(course.duration || 0) > 0
                    ? [{ icon: Hourglass, label: `${t('co.workload')}: ${course.duration}h` }]
                    : []),
                  { icon: CheckCircle2, label: t('co.lifetime') },
                  { icon: Award, label: t('co.certIncluded') },
                  { icon: HelpCircle, label: t('co.quizIncluded') },
                  { icon: Smartphone, label: t('co.mobile') },
                ].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground">
                    <f.icon className="w-4 h-4 text-orange-600" /> {f.label}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {course.instructor && (
            <Card className="py-0">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">{t('co.aboutInstructor')}</h3>
                {/* v2.25: clicar no formador abre o perfil público */}
                <button className="w-full flex items-center gap-3 text-left group" data-testid="course-instructor-link"
                  onClick={() => { if (course.instructor) navigate('instructor-profile', { id: course.instructor.id }) }}>
                  <UserAvatar src={course.instructor.avatar_base64} name={course.instructor.full_name} className="w-12 h-12 text-lg" frame={(course.instructor as unknown as { frame?: AvatarFrame | null }).frame || null} />
                  <div className="min-w-0">
                    <p className="font-medium group-hover:text-primary transition-colors truncate flex items-center gap-1.5">{course.instructor.full_name} {course.instructor.verified && <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />}</p>
                    <p className="text-xs text-muted-foreground">{t('r.instructor')}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
                {course.instructor.bio && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{course.instructor.bio}</p>}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* v2.40: cursos relacionados — partilham categoria ou trilha com o curso actual */}
      {(course.related || []).length > 0 && (
        <section className="mt-12" data-testid="related-courses">
          <h2 className="text-2xl font-bold mb-6">{t('co.related')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(course.related || []).map((rc) => <CourseCard key={rc.id} course={rc} onOpen={(id) => navigate(`course/${id}`)} />)}
          </div>
        </section>
      )}

      {/* v2.38: diálogo da aula prévia — aberto a visitantes, sem inscrição */}
      <Dialog open={!!preview} onOpenChange={(o) => { if (!o) setPreview(null) }}>
        <DialogContent className="max-w-2xl" data-testid="preview-lesson-dialog">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">
              <span>{preview?.title}</span>
              <Badge variant="outline" className="text-[10px] bg-orange-500/10 text-orange-600 border-orange-500/30">{t('ls.freePreview')}</Badge>
            </DialogTitle>
            <DialogDescription className="text-xs">
              {preview?.duration ? `${preview.duration} min · ` : ''}{course.title}
            </DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="space-y-4">
              {preview.lesson_type === 'video' && preview.video_url && (
                previewIsFile ? (
                  <video src={preview.video_url} controls playsInline className="w-full rounded-xl bg-black aspect-video" data-testid="preview-video" />
                ) : (
                  <div className="w-full rounded-xl overflow-hidden aspect-video bg-black">
                    <iframe src={previewEmbed} title={preview.title} className="w-full h-full" allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                  </div>
                )
              )}
              {preview.lesson_type === 'text' && preview.content && <RichContent html={preview.content} />}
              {preview.lesson_type === 'pdf' && (
                <p className="text-sm text-muted-foreground flex items-center gap-2"><FileText className="w-4 h-4" /> {t('co.pdfInCourse')}</p>
              )}
              {preview.lesson_type === 'quiz' && (
                <p className="text-sm text-muted-foreground flex items-center gap-2"><HelpCircle className="w-4 h-4" /> {t('co.quizInCourse')}</p>
              )}
              {preview.description && <p className="text-sm text-muted-foreground">{preview.description}</p>}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button className="flex-1" onClick={() => { setPreview(null); goLearn() }} data-testid="preview-enroll">
                  {course.enrolled ? t('co.continueLearning') : course.is_free ? t('co.enrollFree') : t('co.enrollNow')} <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                {!profile && <Button variant="outline" className="flex-1" onClick={() => { setPreview(null); navigate('auth', { tab: 'register' }) }}>{t('h.cta2')}</Button>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Perfil público do formador (v2.25)
// ─────────────────────────────────────────────────────────────
export function InstructorProfilePage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [data, setData] = useState<{
    instructor: { id: string; full_name: string; bio: string; avatar_base64: string | null; role: string; verified?: boolean; verification_doc?: string; institution?: { name: string; verified: boolean } | null; created_at: string }
    courses: (Course & { instructor_id?: string; category_name?: string; total_students?: number; total_lessons?: number; rating?: number })[]
    total_courses: number; total_students: number; total_lessons: number; rating: number
  } | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    api.view<NonNullable<typeof data>>('instructor_public', { id }).then((r) => setData(r.data)).catch(() => setNotFound(true))
  }, [id])

  if (!id || notFound) return <div className="max-w-7xl mx-auto px-4 py-16"><Empty title={t('ip.notFound')} action={<Button onClick={() => navigate('courses')}>{t('c.back')}</Button>} /></div>
  if (!data) return <Loading label={t('c.loading')} />

  const ins = data.instructor
  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="instructor-profile">
      {/* cabeçalho do perfil */}
      <Card className="py-0 overflow-hidden mb-8">
        <div className="h-28 bg-gradient-to-r from-orange-500 via-rose-500 to-rose-600" />
        <CardContent className="p-6">
          <div className="flex flex-col items-start sm:flex-row sm:items-end gap-4 -mt-14">
            <UserAvatar src={ins.avatar_base64} name={ins.full_name} rounded="rounded-2xl" className="w-24 h-24 text-3xl ring-4 ring-background" frame={(ins as unknown as { frame?: AvatarFrame | null }).frame || null} />
            <div className="flex-1 min-w-0 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold" data-testid="instructor-name">{ins.full_name}</h1>
                <Badge variant="secondary" className="gap-1"><GraduationCap className="w-3.5 h-3.5" /> {t('r.instructor')}</Badge>
                {/* v2.31: selo de verificação + instituição */}
                <VerifiedBadge verified={ins.verified} />
                {ins.institution && (
                  <Badge variant="secondary" className="gap-1 max-w-56"><Building2 className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{ins.institution.name}</span>{ins.institution.verified && <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />}</Badge>
                )}
              </div>
              {ins.created_at && <p className="text-xs text-muted-foreground mt-0.5">{t('ip.joinedOn')} {fmtDate(ins.created_at)}</p>}
            </div>
          </div>
          {ins.bio && <p className="text-muted-foreground mt-4 leading-relaxed max-w-3xl">{ins.bio}</p>}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {[
              { icon: BookOpen, label: t('ip.courses'), value: data.total_courses },
              { icon: Users, label: t('ip.students'), value: data.total_students },
              { icon: PlayCircle, label: t('ip.lessons'), value: data.total_lessons },
              { icon: Star, label: t('ip.rating'), value: data.rating || '—' },
            ].map((s, i) => (
              <div key={i} className="rounded-xl border p-4 flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0"><s.icon className="w-5 h-5" /></div>
                <div className="min-w-0"><p className="text-lg font-bold leading-tight">{s.value}</p><p className="text-xs text-muted-foreground truncate">{s.label}</p></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* cursos do formador */}
      <h2 className="text-xl font-bold mb-4">{t('ip.coursesBy').replace('{name}', ins.full_name)}</h2>
      {data.courses.length === 0 ? (
        <Empty title={t('ip.noCourses')} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.courses.map((c) => <CourseCard key={c.id} course={c} onOpen={(cid) => navigate(`course/${cid}`)} />)}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Blog
// ─────────────────────────────────────────────────────────────
export function BlogPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [posts, setPosts] = useState<(Post & { author_name?: string; comments_count?: number })[] | null>(null)
  // v2.43: filtro por categoria do post
  const [cat, setCat] = useState('all')
  useEffect(() => { api.view<(Post & { author_name?: string; comments_count?: number })[]>('blog_list').then((r) => setPosts(r.data)).catch(() => setPosts([])) }, [])

  const cats = [...new Set((posts || []).map((p) => (p as unknown as { category?: string | null }).category).filter(Boolean) as string[])]
  const shown = cat === 'all' ? (posts || []) : (posts || []).filter((p) => (p as unknown as { category?: string | null }).category === cat)

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Reveal dir="left"><h1 className="text-3xl font-bold">{t('bl.title')}</h1></Reveal>
      <Reveal dir="right" delay={120}><p className="text-muted-foreground mt-1">{t('bl.sub')}</p></Reveal>
      {/* v2.18: anúncio no topo do blog (quando existir) — v2.66: segmentado pela categoria */}
      <AdSlot placement="blog_top" className="mt-6" category={cat === 'all' ? '' : cat} />
      {/* v2.43: chips de categoria */}
      {cats.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-5" data-testid="blog-cats">
          <button
            onClick={() => setCat('all')}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${cat === 'all' ? 'border-orange-500 bg-orange-500/10 text-orange-600 font-semibold' : 'text-muted-foreground hover:bg-secondary'}`}
          >
            {t('shop.all')}
          </button>
          {cats.map((c) => (
            <button key={c}
              onClick={() => setCat(c)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${cat === c ? 'border-orange-500 bg-orange-500/10 text-orange-600 font-semibold' : 'text-muted-foreground hover:bg-secondary'}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {!posts ? <Loading /> : shown.length === 0 ? <Empty title={t('c.noData')} /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {/* v2.60: anúncio in-feed após cada 4 posts (placement blog_between_posts) */}
          {shown.map((p, i) => (
            <React.Fragment key={p.id}>
              <Card className="cursor-pointer overflow-hidden py-0 hover:shadow-lg transition-shadow" onClick={() => navigate(`post/${p.slug || p.id}`)}>
                <div className="aspect-video overflow-hidden relative">
                  {/* v2.43: thumbnail própria do post; fallback: capa/gradiente de sempre — v2.157 (CU): lazy */}
                  <B64Image src={(p as unknown as { thumbnail_base64?: string | null }).thumbnail_base64 || p.cover_base64} alt={p.title} seed={p.id} loading="lazy" className="w-full h-full object-cover" />
                  {(p as unknown as { category?: string | null }).category && (
                    <Badge className="absolute top-3 left-3 bg-stone-950/80 text-white border-0" data-testid="blog-cat-badge">{(p as unknown as { category?: string | null }).category}</Badge>
                  )}
                </div>
                <CardContent className="p-5">
                  {/* v2.157 (CW): data relativa — «há 3 d» em vez de data crua */}
                  <p className="text-xs text-muted-foreground">{p.author_name} · <RelTime date={p.created_at} testid="blog-card-date" /></p>
                  <h3 className="font-semibold mt-1.5 line-clamp-2 carsai-mt">{p.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1 carsai-mt">{p.excerpt}</p>
                  {/* v2.157 (CQ): tempo de leitura estimado junto dos comentários */}
                  <p className="text-xs text-muted-foreground mt-3">{p.comments_count || 0} {t('bl.comments').toLowerCase()}{readMins(p.content) > 0 && <> · {t('bl.minRead').replace('{n}', String(readMins(p.content)))}</>}</p>
                </CardContent>
              </Card>
              {(i + 1) % 4 === 0 && i + 1 < shown.length && (
                <div className="col-span-full sm:col-span-2 lg:col-span-3">
                  <AdSlot placement="blog_between_posts" testid="ad-blog-between" category={cat === 'all' ? '' : cat} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * v2.157 (CW): carimbo de tempo relativo — «há 3 d» até aos 30 dias, data
 * absoluta depois (e em <time dateTime> para machines + title com a data cheia).
 */
function RelTime({ date, className, testid }: { date: string | number; className?: string; testid?: string }) {
  const { t } = useI18n()
  const iso = new Date(date).toISOString()
  const abs = new Date(date).toLocaleDateString('pt-PT')
  const p = relParts(date)
  const key = p.unit === 'now' ? 'bl.relNow' : p.unit === 'min' ? 'bl.relMin' : p.unit === 'h' ? 'bl.relH' : 'bl.relD'
  const label = p.unit === 'abs' ? abs : p.unit === 'now' ? t(key) : t(key).replace('{n}', String(p.n))
  return <time dateTime={iso} title={abs} className={className} data-testid={testid}>{label}</time>
}

/**
 * v2.60: conteúdo do post com anúncios in-feed — sanitiza como o RichContent
 * (hardenRichHtml desde a v2.137), divide em blocos de parágrafos (</p>) e
 * insere um AdSlot após o 2.º e o 5.º bloco (apenas quando existe conteúdo
 * posterior). Conteúdo com <table> NÃO é dividido (o corte partia tabelas ao
 * meio) — renderiza inteiro num único bloco com o mesmo confinamento.
 */
function PostContentWithAds({ html, className }: { html?: string | null; className?: string }) {
  // v2.157 (CT): botão «Copiar código» nos blocos <pre> do conteúdo rico —
  // injetado client-side (o HTML vem sanitizado); o clone evita copiar o próprio botão.
  const { t } = useI18n()
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const btns: HTMLButtonElement[] = []
    root.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.carsai-copy-btn')) return
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'carsai-copy-btn'
      b.textContent = t('c.copyCode')
      b.setAttribute('aria-label', t('c.copyCode'))
      b.style.cssText = 'position:absolute;inset-inline-end:.5rem;top:.5rem;font-size:11px;padding:.2rem .55rem;border-radius:.5rem;border:1px solid rgba(120,113,108,.45);background:rgba(255,255,255,.9);color:#44403c;cursor:pointer;font-weight:600;line-height:1.4'
      b.addEventListener('click', async () => {
        try {
          const clone = pre.cloneNode(true) as HTMLElement
          clone.querySelectorAll('.carsai-copy-btn').forEach((x) => x.remove())
          await navigator.clipboard.writeText((clone.innerText || '').replace(/\n+$/, ''))
          b.textContent = t('c.copied')
          setTimeout(() => { b.textContent = t('c.copyCode') }, 1600)
        } catch { /* clipboard indisponível — silencioso */ }
      })
      pre.style.position = pre.style.position || 'relative'
      pre.appendChild(b)
      btns.push(b)
    })
    return () => { btns.forEach((b) => b.remove()) }
  }, [html, t])
  if (!html) return null
  // v2.137: hardenRichHtml (tabelas embrulhadas com profundidade segura);
  // conteúdo COM tabela deixa de ser cortado ao meio pela divisão de parágrafos
  // (o corte partia <td><p>…</p>…</table> em fragmentos sem fecho — layout
  // partido). Com tabela: um único bloco com o mesmo confinamento rich-html.
  const clean = hardenRichHtml(html)
  if (/<table/i.test(clean)) {
    return (
      <div
        ref={rootRef}
        className={`rich-html prose prose-sm dark:prose-invert max-w-none ${className || ''}`}
        data-testid="post-content"
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    )
  }
  const chunks = clean.split(/<\/p>/i)
  return (
    <div ref={rootRef} className={className} data-testid="post-content">
      {chunks.map((chunk, i) => (
        <React.Fragment key={i}>
          <div
            className="rich-html prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: chunk + (i < chunks.length - 1 ? '</p>' : '') }}
          />
          {(i === 1 || i === 4) && i < chunks.length - 1 && (
            <AdSlot placement="blog_in_post" className="my-6" testid="ad-blog-in-post" />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

export function PostDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { profile } = useApp()
  const [post, setPost] = useState<(Post & { author_name?: string; comments?: (Comment & { user_name?: string; user_avatar?: string | null; user_username?: string | null })[] }) | null>(null)
  const [comment, setComment] = useState('')

  const load = useCallback(() => {
    api.view<NonNullable<typeof post>>('post_detail', { id }).then((r) => setPost(r.data)).catch(() => setPost(null))
  }, [id])
  useEffect(() => { load() }, [load])

  const submit = async () => {
    if (!profile || !post || !comment.trim()) return
    try {
      await api.data({ op: 'insert', table: 'comments', payload: { post_id: post.id, user_id: profile.id, body: comment } })
      setComment('')
      toast.success(t('c.saved'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.157 (CR): partilhar o post — Web Share API primeiro (WhatsApp logo ali nos
  // telefones), fallback copia o link E abre o WhatsApp Web com a mensagem pronta
  const sharePost = async () => {
    if (!post) return
    // v2.160 (DU): O RELATO — «se o link verdadeiro é /post/bem-vindo, o link
    // partilhado fica /nbem-vindo e via app vira https://localhost/nbem-vindo».
    // Duas falhas numa linha: o prefixo /n (rota antiga) e window.location.
    // origin (localhost na app). Agora: /post/<slug> + siteOrigin().
    const url = `${siteOrigin()}/post/${encodeURIComponent(post.slug || post.id)}`
    const text = t('bl.shareText').replace('{title}', post.title || '').replace('{url}', url)
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: post.title || 'Carsai LMS', text, url })
      } else {
        await navigator.clipboard.writeText(url)
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
        toast.success(t('st.shareCopied'))
      }
    } catch { /* cancelado pelo utilizador — silencioso */ }
  }

  // v2.157 (CY): JSON-LD Article no <head> — os motores leem o schema mesmo em
  // SPA (injetado quando o post carrega, removido ao sair da rota)
  useEffect(() => {
    if (!post) return
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = 'carsai-jsonld-post'
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      datePublished: post.created_at,
      dateModified: (post as unknown as { updated_at?: string }).updated_at || post.created_at,
      author: { '@type': 'Person', name: post.author_name || 'Carsai LMS' },
      publisher: { '@type': 'Organization', name: 'Carsai Mozambique' },
      // v2.160 (DU): /n<slug> era a rota antiga — o JSON-LD apontava para uma
      // página que não existe; /post/<slug> + siteOrigin() como no share
      mainEntityOfPage: `${siteOrigin()}/post/${encodeURIComponent(post.slug || post.id)}`,
    })
    document.head.appendChild(el)
    return () => { document.getElementById('carsai-jsonld-post')?.remove() }
  }, [post])

  if (!post) return <Loading />
  const mins = readMins(post.content)
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold carsai-mt">{post.title}</h1>
      {/* v2.157 (CW+CQ): data relativa + tempo de leitura; (CR): partilhar EMPILHADO abaixo */}
      <p className="text-sm text-muted-foreground mt-2" data-testid="post-meta">
        {post.author_name} · <RelTime date={post.created_at} testid="post-date" />
        {mins > 0 && <> · {t('bl.minRead').replace('{n}', String(mins))}</>}
      </p>
      <div className="mt-3">
        <Button variant="outline" size="sm" onClick={() => void sharePost()} data-testid="post-share" className="gap-1.5">
          <Share2 className="w-4 h-4" /> {t('bl.share')}
        </Button>
      </div>
      {/* v2.86.1: miniatura/capa do post na própria postagem (thumbnail_base64 || cover_base64) */}
      <div className="aspect-video rounded-2xl overflow-hidden mt-6">
        <B64Image src={post.thumbnail_base64 || post.cover_base64} alt={post.title} seed={post.id} className="w-full h-full object-cover" />
      </div>
      {/* v2.45: conteúdo manual do post → tradução instantânea (carsai-mt); v2.60: com anúncios in-feed */}
      <PostContentWithAds html={post.content} className="mt-6 carsai-mt" />

      <div className="mt-10 pt-6 border-t">
        <h2 className="font-semibold text-lg">{t('bl.comments')} ({post.comments?.length || 0})</h2>
        <div className="space-y-4 mt-4">
          {(post.comments || []).map((c) => (
            <div key={c.id} className="flex gap-3">
              {/* v2.93: comentador com AVATAR real + clique para o perfil social */}
              <ProfileLink userId={c.user_id} username={c.user_username} className="shrink-0">
                <UserAvatar src={c.user_avatar || undefined} name={c.user_name || 'A'} className="w-9 h-9 text-sm" />
              </ProfileLink>
              <div className="flex-1 bg-secondary/50 rounded-xl px-4 py-3">
                <p className="text-sm font-medium"><ProfileLink userId={c.user_id} username={c.user_username}>{c.user_name}</ProfileLink> · <RelTime date={c.created_at} className="text-xs font-normal text-muted-foreground" /></p>
                <p className="text-sm text-muted-foreground">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          {profile ? (
            <>
              <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('bl.writeComment')} data-testid="comment-input" />
              <Button onClick={submit} data-testid="comment-submit">{t('bl.postComment')}</Button>
            </>
          ) : <p className="text-sm text-muted-foreground">{t('bl.loginToComment')}</p>}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Sobre / Contacto / Termos / Privacidade / Virar formador
// ─────────────────────────────────────────────────────────────
// ─── v2.68 (W-2): Equipa do projecto (secção pública na página Sobre) ──
// v2.150 (BP): a conta ASSOCIADA ao membro liga ao perfil público — o cartão
// ganha o atalho /u/<username> junto das redes sociais
interface TeamMember {
  id: string; name: string; role_title: string; bio: string
  photo_base64?: string | null; email: string; website: string
  linkedin: string; github: string; x_url: string; instagram: string
  user_id?: string | null
  sort_order: number; is_active: boolean
}

export function TeamSection() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [team, setTeam] = useState<TeamMember[] | null>(null)
  const [usernames, setUsernames] = useState<Record<string, string>>({})
  useEffect(() => {
    api.data<TeamMember[]>({ op: 'select', table: 'team_members', order: { col: 'sort_order', ascending: true }, limit: 50 })
      .then((r) => setTeam((r.data || []).filter((x) => x.is_active))).catch(() => setTeam([]))
  }, [])
  // v2.150 (BP): usernames das contas associadas (perfis públicos) — best-effort
  useEffect(() => {
    const ids = (team || []).map((m) => String(m.user_id || '')).filter(Boolean)
    if (!ids.length) return
    api.data<{ id: string; username?: string | null }[]>({ op: 'select', table: 'profiles', filters: [{ op: 'in', col: 'id', val: ids }] })
      .then((r) => {
        const map: Record<string, string> = {}
        for (const p of r.data || []) { if (p.username) map[p.id] = p.username }
        setUsernames(map)
      }).catch(() => undefined)
  }, [team])
  if (team === null) {
    return <div className="mt-12 flex justify-center text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin" /></div>
  }
  if (!team.length) return null
  const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '?'
  const social = (m: TeamMember) => [
    { on: !!m.email, href: m.email.startsWith('mailto:') ? m.email : `mailto:${m.email}`, Icon: Mail, label: 'E-mail' },
    { on: !!m.website, href: m.website, Icon: Globe, label: 'Website' },
    { on: !!m.linkedin, href: m.linkedin, Icon: Linkedin, label: 'LinkedIn' },
    { on: !!m.github, href: m.github, Icon: GithubIcon, label: 'GitHub' },
    { on: !!m.x_url, href: m.x_url, Icon: Twitter, label: 'X' },
    { on: !!m.instagram, href: m.instagram, Icon: Instagram, label: 'Instagram' },
  ].filter((s) => s.on)
  return (
    <div className="mt-12" data-testid="about-team">
      <h2 className="text-xl font-semibold mb-1.5">{t('team.title')}</h2>
      <p className="text-sm text-muted-foreground mb-5">{t('team.sub')}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {team.map((m) => (
          <Card key={m.id} className="py-0"><CardContent className="p-4">
            <div className="flex items-start gap-3">
              {m.photo_base64
                ? <img src={m.photo_base64} alt={m.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
                : <span className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white font-bold flex items-center justify-center shrink-0">{initials(m.name)}</span>}
              <div className="min-w-0">
                <p className="font-semibold text-sm">{m.name}</p>
                <p className="text-xs text-orange-600 font-medium">{m.role_title || t('team.member')}</p>
                {m.bio && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{m.bio}</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {/* v2.150 (BP): perfil público da conta associada — abre /u/<username> */}
              {m.user_id && usernames[String(m.user_id)] && (
                <button type="button" onClick={() => navigate(`/u/${usernames[String(m.user_id)]}`)}
                  aria-label={`${t('mc.qrTitle')} · ${m.name}`} title={`${t('mc.qrTitle')} · ${m.name}`}
                  className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:bg-orange-500/15 hover:text-orange-600 transition-colors">
                  <UserRound className="w-3.5 h-3.5" />
                </button>
              )}
              {social(m).map(({ href, Icon: I, label }, i) => (
                <a key={i} href={href} target="_blank" rel="noreferrer" aria-label={`${label} · ${m.name}`} title={label}
                  className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:bg-orange-500/15 hover:text-orange-600 transition-colors">
                  <I className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  )
}

export function AboutPage() {
  const { t } = useI18n()
  const { settings, navigate } = useApp()
  const payments = (settings.payment_methods as { name: string }[]) || []
  const [stats, setStats] = useState<{ published_courses: number; students: number; certificates: number } | null>(null)
  useEffect(() => {
    api.view<typeof stats>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null))
  }, [])
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto">
        <Reveal dir="zoom"><BrandMark variant="black" className="h-16 w-auto mx-auto" /></Reveal>
        <Reveal dir="down" delay={100}><Badge variant="secondary" className="mt-5">{t('ab.heroTag')}</Badge></Reveal>
        <Reveal dir="left" delay={180}><h1 className="text-3xl font-bold mt-4">{t('ab.title')}</h1></Reveal>
        <Reveal dir="right" delay={260}><p className="text-muted-foreground mt-4 leading-relaxed">{t('ab.p1')}</p></Reveal>
      </div>
      {/* História */}
      <div className="space-y-4 mt-8 leading-relaxed">
        <p>{t('ab.p2')}</p>
        <p>{t('ab.p3')}</p>
      </div>
      {/* Missão / Visão / Valores */}
      <div className="grid sm:grid-cols-3 gap-4 mt-10">
        {[
          { icon: Target, ti: t('ab.missionT'), de: t('ab.mission') },
          { icon: Eye, ti: t('ab.visionT'), de: t('ab.vision') },
          { icon: HeartHandshake, ti: t('ab.valuesT'), de: t('ab.values') },
        ].map((s, i) => (
          <Reveal key={i} dir={(['left', 'up', 'right'] as const)[i]} delay={i * 110} className="h-full [&>*]:h-full">
            <Card className="py-0"><CardContent className="p-6">
              <s.icon className="w-7 h-7 text-orange-600" />
              <h3 className="font-semibold mt-3">{s.ti}</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{s.de}</p>
            </CardContent></Card>
          </Reveal>
        ))}
      </div>
      {/* Estatísticas reais do banco de dados */}
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        {[
          { icon: GraduationCap, ti: 'h.statsCourses', v: stats ? String(stats.published_courses) : '…' },
          { icon: Users, ti: 'h.statsStudents', v: stats ? String(stats.students) : '…' },
          { icon: Award, ti: 'h.statsCert', v: stats ? String(stats.certificates) : '…' },
        ].map((s, i) => (
          <Reveal key={i} dir="up" delay={i * 100} className="h-full [&>*]:h-full">
            <Card className="py-0 bg-secondary/40 border-dashed"><CardContent className="p-6 text-center">
              <s.icon className="w-7 h-7 mx-auto text-orange-600" />
              <p className="text-2xl font-bold mt-2" data-testid={`stat-${i}`}>{s.v}</p>
              <p className="text-xs text-muted-foreground">{t(s.ti)}</p>
            </CardContent></Card>
          </Reveal>
        ))}
      </div>
      {/* Porquê escolher-nos */}
      <h2 className="text-xl font-semibold mt-12 mb-4">{t('ab.whyT')}</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Reveal key={i} dir="up" delay={(i % 2) * 90} className="flex items-start gap-3 rounded-xl border p-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm">{t(`ab.why${i}t`)}</h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t(`ab.why${i}d`)}</p>
            </div>
          </Reveal>
        ))}
      </div>
      {/* v2.68 (W-2): Equipa do projecto — cargos, bio e redes sociais */}
      <TeamSection />
      {/* Pagamentos */}
      <h2 className="text-xl font-semibold mt-12 mb-4">{t('ad.paymentMethods')}</h2>
      <div className="flex flex-wrap gap-2">
        {payments.map((p) => <Badge key={p.name} variant="secondary" className="text-sm px-3 py-1.5">{p.name}</Badge>)}
      </div>
      {/* CTA */}
      <Reveal dir="zoom" className="mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 p-8 text-center text-white">
          <h2 className="text-xl font-bold">{t('ab.ctaT')}</h2>
          <p className="text-white/85 mt-2 text-sm">{t('ab.ctaB')}</p>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            <Button variant="secondary" onClick={() => navigate('courses')}>{t('n.explore')}</Button>
            <Button variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={() => navigate('become-instructor')}>{t('n.becomeInstructor')}</Button>
          </div>
        </div>
      </Reveal>
      {/* v2.38: slider de patrocinadores no fundo da página */}
      <SponsorsStrip />
    </div>
  )
}

export function ContactPage() {
  const { t } = useI18n()
  const { settings, profile } = useApp()
  const [form, setForm] = useState({ subject: '', message: '' })
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!form.subject || !form.message) return toast.error(t('c.error'))
    setBusy(true)
    try {
      // v2.145 (BD): a MENSAGEM deixa de se perder — abre o ticket e acrescenta
      // o corpo como primeira resposta (a equipa recebe tudo por e-mail);
      // visitantes sem sessão passam a conseguir contactar (ticket anónimo)
      const r = await api.data<{ id: string }>({
        op: 'insert', table: 'tickets',
        payload: { user_id: profile?.id || null, subject: `[Contacto] ${form.subject}`, category: 'Contacto', priority: 'medium', status: 'open' },
      })
      const tid = r.data?.id
      if (tid) await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: tid, body: form.message } })
      toast.success(t('ct.sent'))
      setForm({ subject: '', message: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <h1 className="text-3xl font-bold">{t('ct.title')}</h1>
          <p className="text-muted-foreground mt-2">{t('ct.sub')}</p>
          <div className="space-y-4 mt-8">
            {[
              { icon: Mail, v: String(settings.contact_email || 'carsaimozambique@gmail.com') },
              { icon: Phone, v: String(settings.contact_phone || '+258 84 000 0000') },
              { icon: MapPin, v: String(settings.address || 'Maputo, Moçambique') },
            ].map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center"><c.icon className="w-5 h-5" /></div>
                <span className="text-sm">{c.v}</span>
              </div>
            ))}
          </div>
          {/* Horário de atendimento */}
          <div className="rounded-2xl border p-5 mt-8">
            <h2 className="font-semibold text-sm flex items-center gap-2"><Clock className="w-4 h-4 text-orange-600" /> {t('ct.hoursT')}</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              <li>{t('ct.hours1')}</li>
              <li>{t('ct.hours2')}</li>
              <li>{t('ct.hours3')}</li>
            </ul>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{t('ct.respNote')}</p>
          </div>
          <div className="flex gap-3 mt-8">
            {settings.facebook ? <a href={String(settings.facebook)} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/70"><Facebook className="w-5 h-5" /></a> : null}
            {settings.instagram ? <a href={String(settings.instagram)} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/70"><Instagram className="w-5 h-5" /></a> : null}
            {settings.youtube ? <a href={String(settings.youtube)} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/70"><Youtube className="w-5 h-5" /></a> : null}
          </div>
        </div>
        <Card className="py-0"><CardContent className="p-6 space-y-4">
          <div><Label>{t('ct.subject')}</Label>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1.5" data-testid="contact-subject" /></div>
          <div><Label>{t('ct.message')}</Label>
            <Textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" data-testid="contact-message" /></div>
          <Button className="w-full" onClick={submit} disabled={busy} data-testid="contact-send">
            <Send className="w-4 h-4 mr-2" /> {t('ct.sendMsg')}
          </Button>
        </CardContent></Card>
      </div>
      {/* FAQ */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2.5"><HelpCircle className="w-6 h-6 text-orange-600" /> {t('ct.faqT')}</h2>
        <Accordion type="single" collapsible className="mt-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-sm font-medium text-left">{t(`ct.q${i}`)}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                {t(`ct.a${i}`)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  )
}

function LegalSections({ prefix, count }: { prefix: 'lt' | 'pv'; count: number }) {
  const { t } = useI18n()
  return (
    <div className="space-y-7">
      {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
        <section key={n}>
          <h2 className="text-lg font-semibold flex items-start gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{n}</span>
            <span className="pt-0.5">{t(`${prefix}.t${n}`)}</span>
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground mt-2.5">{t(`${prefix}.b${n}`)}</p>
        </section>
      ))}
    </div>
  )
}

export function StaticPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const { t } = useI18n()
  const { settings, navigate } = useApp()
  const custom = (kind === 'terms' ? settings.terms_content : settings.privacy_content) as string | undefined
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold">{t(kind === 'terms' ? 'n.terms' : 'n.privacy')}</h1>
      </div>
      <p className="text-xs text-muted-foreground mt-3">{t(kind === 'terms' ? 'lt.updated' : 'pv.updated')}</p>
      {custom ? (
        <RichContent html={custom} className="text-base mt-6" />
      ) : (
        <div className="mt-8">
          <LegalSections prefix={kind === 'terms' ? 'lt' : 'pv'} count={kind === 'terms' ? 14 : 12} />
        </div>
      )}
      <div className="mt-10 rounded-2xl border bg-secondary/40 p-5">
        <p className="font-semibold text-sm">{t('lg.helpT')}</p>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t('lg.helpB')}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('contact')}>{t('n.contact')}</Button>
      </div>
    </div>
  )
}

export function BecomeInstructorPage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  // v2.20: logado → sem CTA de registo (formador → área do formador; aluno → explorar cursos)
  const biCta = profile
    ? profile.role === 'instructor'
      ? { label: t('h.goDashInstructor'), to: () => navigateToArea('instructor') }
      : { label: t('h.cta1'), to: () => navigate('courses') }
    : { label: t('bi.cta1'), to: () => navigate('auth', { tab: 'register' }) }
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-stone-950 flex items-center justify-center mx-auto shadow-xl shadow-orange-500/10 p-4">
          <BrandMark variant="red" className="h-full w-auto" />
        </div>
        <h1 className="text-3xl font-bold mt-6">{t('n.becomeInstructor')}</h1>
        <p className="text-muted-foreground mt-4 leading-relaxed">{t('bi.sub')}</p>
      </div>
      {/* Passos */}
      <h2 className="text-xl font-semibold mt-12 mb-6">{t('bi.howT')}</h2>
      <ol className="relative border-l-2 border-orange-500/30 ml-4 space-y-8">
        {[1, 2, 3, 4, 5].map((i) => (
          <li key={i} className="relative pl-8">
            <span className="absolute -left-[17px] w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white text-xs font-bold flex items-center justify-center shadow-md">{i}</span>
            <h3 className="font-semibold">{t(`bi.s${i}t`)}</h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t(`bi.s${i}d`)}</p>
          </li>
        ))}
      </ol>
      {/* Benefícios */}
      <h2 className="text-xl font-semibold mt-12 mb-4">{t('bi.benT')}</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: BookOpen, ti: t('bi.b1t'), de: t('bi.b1d') },
          { icon: Users, ti: t('bi.b2t'), de: t('bi.b2d') },
          { icon: Wallet, ti: t('bi.b3t'), de: t('bi.b3d') },
        ].map((s, i) => (
          <Card key={i} className="py-0"><CardContent className="p-6">
            <s.icon className="w-8 h-8 text-orange-600" />
            <h3 className="font-semibold mt-3">{s.ti}</h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{s.de}</p>
          </CardContent></Card>
        ))}
      </div>
      {/* Requisitos */}
      <h2 className="text-xl font-semibold mt-12 mb-4">{t('bi.reqT')}</h2>
      <ul className="space-y-2.5">
        {[1, 2, 3, 4].map((i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>{t(`bi.req${i}`)}</span>
          </li>
        ))}
      </ul>
      {/* Comissão */}
      <div className="mt-10 rounded-2xl border bg-secondary/40 p-5">
        <p className="font-semibold text-sm">{t('bi.comT')}</p>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t('bi.comB')}</p>
      </div>
      {/* CTA */}
      <div className="flex flex-wrap gap-3 justify-center mt-10">
        <Button size="lg" onClick={biCta.to}>{biCta.label}</Button>
        <Button size="lg" variant="outline" onClick={() => navigate('contact')}>{t('bi.cta2')}</Button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Autenticação
// ─────────────────────────────────────────────────────────────
/** v2.20: logótipos oficiais Google/GitHub para os botões OAuth */
function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

// ── v2.95: OAuth genérico via Supabase third-party («só quando activados») ──
// O endpoint /api/auth?providers=1 devolve os providers ACTIVOS na consola
// Supabase; esta lista define ordem, nome de exibição e ícone de cada um.
type OauthIconCmp = React.ComponentType<{ className?: string }>
const OAUTH_PROVIDERS: { key: string; name: string; Icon: OauthIconCmp }[] = [
  { key: 'google', name: 'Google', Icon: GoogleIcon },
  { key: 'github', name: 'GitHub', Icon: GithubIcon },
  { key: 'facebook', name: 'Facebook', Icon: Facebook as OauthIconCmp },
  { key: 'apple', name: 'Apple', Icon: Globe },
  { key: 'azure', name: 'Microsoft', Icon: Globe },
  { key: 'discord', name: 'Discord', Icon: Globe },
  { key: 'linkedin_oidc', name: 'LinkedIn', Icon: Linkedin as OauthIconCmp },
  { key: 'gitlab', name: 'GitLab', Icon: Globe },
  { key: 'bitbucket', name: 'Bitbucket', Icon: Globe },
  { key: 'keycloak', name: 'Keycloak', Icon: Globe },
  { key: 'twitter', name: 'X (Twitter)', Icon: Twitter as OauthIconCmp },
  { key: 'spotify', name: 'Spotify', Icon: Globe },
  { key: 'twitch', name: 'Twitch', Icon: Globe },
  { key: 'workos', name: 'WorkOS', Icon: Globe },
  { key: 'figma', name: 'Figma', Icon: Globe },
]
function oauthProviders(on: Record<string, boolean>, t: (k: string) => string): { key: string; label: string; Icon: OauthIconCmp }[] {
  return OAUTH_PROVIDERS.filter((p) => on[p.key]).map((p) => ({
    key: p.key,
    // Google/GitHub mantêm as labels traduzidas da v2.20; os restantes usam
    // «Continuar com» + nome próprio (nomes de marca não se traduzem)
    label: p.key === 'google' ? t('au.continueGoogle') : p.key === 'github' ? t('au.continueGithub') : `${t('au.ssoWith')} ${p.name}`,
    Icon: p.Icon,
  }))
}

export function AuthPage({ tab: initialTab, redirect: redirectParam }: { tab?: string; redirect?: string }) {
  const { t, lang } = useI18n()
  const { loadSession, refreshSession } = useApp()
  const { profile, sessionLoaded } = useApp()
  const [tab, setTab] = useState(initialTab === 'register' ? 'register' : 'login')
  const [mode, setMode] = useState<'form' | 'forgot' | 'forgotSent' | 'verifyEmail'>('form')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // v2.20: OAuth — botões só aparecem quando activados no Supabase
  // v2.95: genérico — TODOS os providers que o Supabase reporta (Google, GitHub,
  // Facebook, Apple, Microsoft…) aparecem sozinhos quando o requisito os activa
  const [oauth, setOauth] = useState<{ providers: Record<string, boolean>; authorize_base: string } | null>(null)
  const [oauthError, setOauthError] = useState('')
  // v2.24: 2.º passo do login — código TOTP quando a conta tem 2FA activo
  const [mfaStep, setMfaStep] = useState(false)
  const [mfaCode, setMfaCode] = useState('')
  const [mfaToken, setMfaToken] = useState('') // v2.27: pré-sessão da app nativa (sem cookies)
  // v2.138 (AG): modo «código de recuperação» — XXXX-XXXX de uso único quando o
  // telefone com a aplicação autenticadora não está disponível
  const [mfaRec, setMfaRec] = useState(false)

  const redirectTarget = redirectParam || useApp.getState().route.params.redirect || ''
  // v2.14: código de convite (programa de referências) — /auth?tab=register&ref=CRS-XXXXXX
  // v2.155 (CA): o registo ganhou CAMPO opcional — o código chega pré-preenchido
  // pela URL do convite OU é escrito à mão; validação em tempo real (check-ref)
  const [refCode, setRefCode] = useState(String(useApp.getState().route.params.ref || '').trim().toUpperCase())
  const [refState, setRefState] = useState<'idle' | 'checking' | 'ok' | 'bad'>('idle')
  const [refName, setRefName] = useState('')
  // v2.156 (CE): mostrar/esconder a palavra-passe + aviso de Caps Lock activo
  const [pwdShow, setPwdShow] = useState(false)
  const [capsOn, setCapsOn] = useState(false)
  const loggedIn = sessionLoaded && !!profile

  // Reforço de sessão: se o carregamento inicial falhou (rede, arranque), tenta
  // mais uma vez — garante o redirect "visitar /auth com sessão iniciada".
  useEffect(() => {
    if (sessionLoaded && !profile) refreshSession()
  }, [])  

  // v2.20: provedores activados no Supabase + erro do callback OAuth (se existir)
  // v2.114: setState diferido (timeout 0) — react-hooks v7 proíbe setState
  // síncrono no corpo do effect
  useEffect(() => {
    api.authProviders().then(setOauth).catch(() => setOauth({ providers: {}, authorize_base: '' }))
    const id = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem('carsai:oauth-error')
        if (saved) {
          setOauthError(saved === '1' ? t('au.oauthFailed') : saved)
          sessionStorage.removeItem('carsai:oauth-error')
        }
      } catch { /* ignore */ }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])  

  /** v2.20: inicia o fluxo OAuth do Supabase (redirect completo para o provedor).
   *  O retorno cai no useOAuthCallback (app-root) que conclui a sessão.
   *  v2.27: na app nativa abre numa janela nativa (InAppBrowser) com ponte de sessão. */
  const startOAuth = (provider: string) => {
    const supabaseUrl = oauth?.authorize_base || process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supabaseUrl) return
    try {
      if (redirectTarget) sessionStorage.setItem('carsai:oauth-redirect', redirectTarget)
    } catch { /* ignore */ }
    if (APP_BUNDLE) { void startAppOAuth(provider, supabaseUrl); return }
    window.location.assign(`${supabaseUrl}/auth/v1/authorize?provider=${provider}&redirect_to=${encodeURIComponent(window.location.origin + '/')}`)
  }

  /** v2.27 — OAuth na app nativa: o provedor devolve ao site com ?src=app-oauth;
   *  a página do site troca os tokens pela sessão assinada e guarda-a no localStorage
   *  do site; aqui lemos por executeScript, guardamos na app e fechamos a janela. */
  const startAppOAuth = (provider: string, supabaseUrl: string) => {
    type InAppRef = { close?: () => void; executeScript?: (o: { code: string }, cb: (r: unknown) => void) => void }
    const iab = (window as unknown as { cordova?: { InAppBrowser?: { open: (u: string, t: string, o: string) => InAppRef | null } } }).cordova?.InAppBrowser
    if (!iab) { toast.error(t('au.oauthFailed')); return }
    const redirect = encodeURIComponent(`${API_BASE}/auth?src=app-oauth`)
    const browser = iab.open(`${supabaseUrl}/auth/v1/authorize?provider=${provider}&redirect_to=${redirect}`, '_blank', 'location=yes,zoom=no,toolbar=yes')
    if (!browser) return
    let done = false
    const finish = (session: string) => {
      if (done) return
      done = true
      window.clearInterval(poll)
      try { browser.executeScript?.({ code: "window.localStorage.removeItem('carsai:app-oauth-session')" }, () => {}) } catch { /* ignore */ }
      setAppSession(session)
      try { browser.close?.() } catch { /* ignore */ }
      void (async () => {
        toast.success(t('au.sessionStarted'))
        await loadSession()
        const p = useApp.getState().profile
        if (p) navigateToArea(p.role, redirectTarget)
      })()
    }
    const poll = window.setInterval(() => {
      try {
        browser.executeScript?.({ code: "window.localStorage.getItem('carsai:app-oauth-session') || ''" }, (res) => {
          const val = Array.isArray(res) ? String(res[0] || '') : String(res || '')
          if (val && val.length > 10) finish(val)
        })
      } catch { /* janela fechada — o timeout limpa o polling */ }
    }, 900)
    window.setTimeout(() => { if (!done) window.clearInterval(poll) }, 5 * 60_000)
  }

  // Redirect automático: visitar /auth com sessão iniciada → área da conta
  useEffect(() => {
    if (sessionLoaded && profile) navigateToArea(profile.role, redirectTarget)
  }, [sessionLoaded, profile])

  // v2.155 (CA): valida o código de referência em tempo real (debounce 600 ms)
  // — confirma que o convite existe e mostra o primeiro nome de quem partilhou
  useEffect(() => {
    if (tab !== 'register') return
    const code = refCode.trim().toUpperCase()
    if (!code) { setRefState('idle'); setRefName(''); return }
    setRefState('checking')
    const id = window.setTimeout(async () => {
      try {
        const r = await api.auth('check-ref', { ref: code })
        setRefState(r.valid ? 'ok' : 'bad')
        setRefName(r.name || '')
      } catch { setRefState('idle') }
    }, 600)
    return () => window.clearTimeout(id)
  }, [refCode, tab])

  const submit = async () => {
    setError('')
    setBusy(true)
    try {
      const res = await api.auth(tab === 'login' ? 'login' : 'register', { ...form, lang, ...(tab === 'register' && refCode.trim() ? { ref: refCode.trim().toUpperCase() } : {}) })
      // v2.24: conta com 2FA activo → pede o código TOTP antes de abrir a sessão
      if (res.mfa_required) { setMfaToken(res.mfa_token || ''); setMfaStep(true); return }
      // registo com confirmação de e-mail activa: mostra aviso em vez de sessão
      if (res.needsConfirm) { setMode('verifyEmail'); return }
      let p: ProfileLite | null | undefined = res.profile
      if (!p) { // fallback: repõe a sessão pelo cookie
        await loadSession()
        p = useApp.getState().profile
      }
      if (!p) throw new Error(t('au.noSession'))
      // v2.111: MODO MANUTENÇÃO — login apenas para admin (regra)
      if (p.role !== 'admin' && maintenanceActive(useApp.getState().settings)) {
        try { await useApp.getState().logout() } catch { /* ignore */ }
        setError(t('maint.loginBlocked'))
        return
      }
      useApp.setState({ profile: p })
      toast.success(t('au.sessionStarted'))
      navigateToArea(p.role, redirectTarget)
      // v2.137: anúncios/scripts de terceiros já injectados no estado de
      // visitante continuavam a correr após o login (SPA, sem recarga) — um VIP
      // que entrasse via login via ads até fechar o separador. Recarrega: a
      // página nova re-avalia a audiência do zero com a sessão aberta.
      if (wasHeadInjection()) { window.location.reload(); return }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  // v2.24: verifica o código TOTP do 2.º passo e abre a sessão
  // v2.138 (AG): em modo recuperação envia o código XXXX-XXXX (o servidor
  // compara o hash com os códigos de uso único guardados na conta)
  const verifyMfa = async () => {
    setError('')
    if (!mfaRec && !/^\d{6}$/.test(mfaCode)) { setError(t('au.mfaHint')); return }
    if (mfaRec && mfaCode.trim().length < 6) { setError(t('au.mfaRecUse')); return }
    setBusy(true)
    try {
      const res = await api.auth('mfa_login_verify', { code: mfaCode.trim(), recovery: mfaRec, ...(mfaToken ? { mfa_token: mfaToken } : {}) })
      let p: ProfileLite | null | undefined = res.profile
      if (!p) { // fallback: repõe a sessão pelo cookie
        await loadSession()
        p = useApp.getState().profile
      }
      if (!p) throw new Error(t('au.noSession'))
      // v2.111: MODO MANUTENÇÃO — login apenas para admin (regra)
      if (p.role !== 'admin' && maintenanceActive(useApp.getState().settings)) {
        try { await useApp.getState().logout() } catch { /* ignore */ }
        setError(t('maint.loginBlocked'))
        return
      }
      useApp.setState({ profile: p })
      toast.success(t('au.sessionStarted'))
      navigateToArea(p.role, redirectTarget)
      if (wasHeadInjection()) { window.location.reload(); return } // v2.137: ver submit()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      // v2.39.3: causas reais em vez de códigos crus
      if (msg === 'MFA_INVALID_CODE' || /invalid/i.test(msg)) setError(t('au.mfaBadCode'))
      else if (msg.startsWith('MFA_UNAVAILABLE') || msg.startsWith('MFA_HTTP_404')) setError(t('mfa.unavailable'))
      else if (msg.startsWith('MFA_NETWORK')) setError(t('mfa.network'))
      else if (msg.startsWith('MFA_HTTP_401') || msg.startsWith('MFA_HTTP_403')) setError(t('mfa.sessionOld'))
      else setError(msg || t('c.error'))
    } finally { setBusy(false) }
  }

  const cancelMfa = async () => {
    setMfaStep(false); setMfaCode(''); setError('')
    try { await api.auth('mfa_cancel', {}) } catch { /* ignore */ }
  }

  const submitForgot = async () => {
    setError('')
    if (!form.email) { setError(t('au.resetNoToken')); return }
    setBusy(true)
    try {
      // v2.43: o servidor reporta se o correio está configurado/enviado —
      // antes o utilizador ficava à espera de um e-mail que nunca chegava
      const r = await api.auth('forgot', { email: form.email })
      const mail = r as unknown as { mailSent?: boolean; mailConfigured?: boolean }
      if (mail.mailConfigured === false) toast.warning(t('au.mailNotConfigured'))
      else if (mail.mailSent === false) toast.warning(t('au.mailFailed'))
      setMode('forgotSent')
    } catch (e) {
      setError(e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  return (
    <div className="flex items-center justify-center px-4 py-10 md:py-16 bg-gradient-to-b from-muted/40 to-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-stone-950 flex items-center justify-center mx-auto shadow-xl shadow-orange-500/10 p-2.5">
            <BrandMark variant="red" className="h-full w-auto" />
          </div>
        </div>
        {loggedIn ? (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300" data-testid="auth-logged-in">
            <span>{t('au.alreadyIn')}</span>
            <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigateToArea(profile!.role, redirectTarget)}>
              {t('au.goNow')}
            </Button>
          </div>
        ) : null}
        <Card className="py-0 border-border/60 shadow-2xl" data-testid="auth-card">
          <CardContent className="p-6 sm:p-8">
            {mode === 'verifyEmail' ? (
              <div className="space-y-4 text-center" data-testid="verify-email">
                <h2 className="text-lg font-bold">{t('au.verifyEmailTitle')}</h2>
                <p className="text-sm text-muted-foreground">{t('au.verifyEmailSub')}</p>
                <Button variant="outline" className="w-full h-11" onClick={() => { setMode('form'); setTab('login') }}>
                  {t('au.backToLogin')}
                </Button>
              </div>
            ) : mode === 'form' ? (
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">{t('c.login')}</TabsTrigger>
                  <TabsTrigger value="register">{t('c.register')}</TabsTrigger>
                </TabsList>
                <div className="mt-6 space-y-4">
                  {tab === 'register' && (
                    <div>
                      <Label>{t('c.name')}</Label>
                      <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" placeholder={t('au.fullName')} data-testid="register-name" />
                    </div>
                  )}
{mfaStep ? (
                    <div className="space-y-3" data-testid="mfa-step">
                      <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
                        <p className="font-semibold">{t('au.mfaTitle')}</p>
                        <p className="text-sm text-muted-foreground mt-1">{t('au.mfaHint')}</p>
                      </div>
                      <div>
                        <Label>{mfaRec ? t('au.mfaRecLabel') : t('au.mfaCode')}</Label>
                        <Input dir="ltr" inputMode={mfaRec ? 'text' : 'numeric'} autoComplete={mfaRec ? 'off' : 'one-time-code'} maxLength={mfaRec ? 12 : 6}
                          value={mfaCode} onChange={(e) => setMfaCode(mfaRec ? e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '') : e.target.value.replace(/[^0-9]/g, ''))}
                          onKeyDown={(e) => e.key === 'Enter' && verifyMfa()}
                          className="mt-1.5 text-center text-2xl tracking-[0.3em] font-mono" placeholder={mfaRec ? 'XXXX-XXXX' : '000000'} data-testid="auth-mfa-code" />
                      </div>
                      {error ? <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2" data-testid="auth-mfa-error">{error}</p> : null}
                      <Button className="w-full h-11" onClick={verifyMfa} disabled={busy || (mfaRec ? mfaCode.trim().length < 6 : mfaCode.length !== 6)} data-testid="auth-mfa-verify">
                        {busy ? t('c.loading') : t('au.mfaVerify')}
                      </Button>
                      {/* v2.138 (AG): alternar entre o código da app e o código de recuperação */}
                      <button type="button" className="text-sm text-primary hover:underline w-full text-center" onClick={() => { setMfaRec(!mfaRec); setMfaCode(''); setError('') }} data-testid="auth-mfa-rec-toggle">
                        {mfaRec ? t('au.mfaRecBack') : t('au.mfaRecUse')}
                      </button>
                      <button type="button" className="text-sm text-muted-foreground hover:text-foreground w-full text-center" onClick={cancelMfa} data-testid="auth-mfa-cancel">
                        ← {t('au.backToLogin')}
                      </button>
                    </div>
                  ) : (<>
                  <div>
                    <Label>{t('c.email')}</Label>
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" placeholder="voce@exemplo.co.mz" data-testid="auth-email" />
                  </div>
                  <div>
                    <Label>{t('c.password')}</Label>
                    <div className="relative">
                      <Input type={pwdShow ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1.5 pr-11"
                        onKeyDown={(e) => { setCapsOn(e.getModifierState?.('CapsLock') || false); if (e.key === 'Enter') submit() }}
                        onKeyUp={(e) => setCapsOn(e.getModifierState?.('CapsLock') || false)}
                        onBlur={() => setCapsOn(false)}
                        placeholder="••••••••" data-testid="auth-password" />
                      {/* v2.156 (CE): mostrar/esconder palavra-passe — um clique, sem perder o valor */}
                      <button type="button" onClick={() => setPwdShow(!pwdShow)}
                        className="absolute end-2.5 bottom-[7px] p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        aria-label={pwdShow ? t('au.pwdHide') : t('au.pwdShow')} tabIndex={-1} data-testid="pwd-toggle">
                        {pwdShow ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {/* v2.156 (CE): aviso de Caps Lock activo — evita logins falhados por maiúsculas */}
                    {capsOn ? (
                      <p className="mt-1 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5" data-testid="caps-warning">
                        <ArrowBigUpDash className="w-3.5 h-3.5" /> {t('au.capsLock')}
                      </p>
                    ) : null}
                    {/* v2.153 (BV): medidor de força (zxcvbn-inspirado, src/lib/pwd-strength.ts) —
                        só no REGISTO, com 4 segmentos, rótulo traduzido e pistas */}
                    {tab === 'register' && form.password ? (() => {
                      const v = pwdStrength(form.password)
                      const tone = ['bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'][v.score]
                      const lbl = [t('au.pwd0'), t('au.pwd1'), t('au.pwd2'), t('au.pwd3'), t('au.pwd4')][v.score]
                      const hint = v.hints[0] ? t(`au.pwdHint_${v.hints[0]}`) : ''
                      return (
                        <div className="mt-2" data-testid="pwd-meter">
                          <div className="flex gap-1" aria-hidden="true">
                            {[0, 1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < Math.max(v.score, 1) ? tone : 'bg-border'}`} />)}
                          </div>
                          <p className="mt-1 text-[11px] text-muted-foreground"><span className={`font-semibold ${v.score <= 1 ? 'text-rose-600' : v.score === 2 ? 'text-amber-600' : 'text-emerald-600'}`}>{lbl}</span>{hint ? ` · ${hint}` : ''}</p>
                        </div>
                      )
                    })() : null}
                  </div>
                  {/* v2.155 (CA): campo opcional de código de referência — chega
                      preenchido pelo link de convite (?ref=CRS-XXXXXX) ou é escrito
                      à mão; valida em tempo real e mostra quem convidou */}
                  {tab === 'register' && (
                    <div>
                      <Label>{t('au.refField')} <span className="font-normal text-muted-foreground">({t('c.optional')})</span></Label>
                      <Input dir="ltr" value={refCode} autoComplete="off"
                        onChange={(e) => setRefCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12))}
                        className="mt-1.5 font-mono" placeholder="CRS-XXXXXX" data-testid="register-ref" />
                      {refState === 'checking' ? (
                        <p className="mt-1 text-xs text-muted-foreground" data-testid="register-ref-checking">{t('au.refChecking')}</p>
                      ) : refState === 'ok' ? (
                        <p className="mt-1 text-xs rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 px-3 py-2" data-testid="register-ref-ok">
                          🎁 {t('au.refApplied')}{refName ? ` ${refName}` : ''}
                        </p>
                      ) : refState === 'bad' ? (
                        <p className="mt-1 text-xs rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 px-3 py-2" data-testid="register-ref-bad">{t('au.refBad')}</p>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">{t('au.refHint')}</p>
                      )}
                    </div>
                  )}
                  {error ? <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2" data-testid="auth-error">{error}</p> : null}
                  <Button className="w-full h-11" onClick={submit} disabled={busy} data-testid="auth-submit">
                    {busy ? t('c.loading') : tab === 'login' ? t('c.login') : t('c.register')}
                  </Button>
                  {tab === 'login' && (
                    <p className="text-center">
                      <button className="text-sm text-primary font-medium hover:underline" onClick={() => { setMode('forgot'); setError('') }} data-testid="auth-forgot">
                        {t('au.forgot')}
                      </button>
                    </p>
                  )}
                  {oauthError ? <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2" data-testid="auth-oauth-error">{oauthError}</p> : null}
                  {oauth && oauthProviders(oauth.providers, t).length > 0 ? (
                    <>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground" aria-hidden="true">
                        <span className="h-px flex-1 bg-border" />
                        {t('au.orContinue')}
                        <span className="h-px flex-1 bg-border" />
                      </div>
                      <div className="grid gap-2">
                        {oauthProviders(oauth.providers, t).map((p) => (
                          <Button key={p.key} type="button" variant="outline" className="w-full h-11" onClick={() => startOAuth(p.key)}
                            data-testid={p.key === 'google' ? 'auth-google' : p.key === 'github' ? 'auth-github' : `auth-oauth-${p.key}`}>
                            <p.Icon className="w-4 h-4 mr-2" /> {p.label}
                          </Button>
                        ))}
                      </div>
                    </>
                  ) : null}
                  </>)}
                  <p className="text-center text-sm text-muted-foreground">
                    {tab === 'login' ? t('au.noAccount') : t('au.haveAccount')}{' '}
                    <button className="text-primary font-medium hover:underline" onClick={() => setTab(tab === 'login' ? 'register' : 'login')}>
                      {tab === 'login' ? t('c.register') : t('c.login')}
                    </button>
                  </p>
                </div>
              </Tabs>
            ) : (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-center">{t('au.forgotTitle')}</h2>
                {mode === 'forgot' ? (
                  <>
                    <p className="text-sm text-muted-foreground text-center">{t('au.forgotSub')}</p>
                    <div>
                      <Label>{t('c.email')}</Label>
                      <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5"
                        onKeyDown={(e) => e.key === 'Enter' && submitForgot()} placeholder="voce@exemplo.co.mz" data-testid="forgot-email" />
                    </div>
                    {error ? <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p> : null}
                    <Button className="w-full h-11" onClick={submitForgot} disabled={busy} data-testid="forgot-submit">
                      {busy ? t('c.loading') : t('au.forgotSend')}
                    </Button>
                    <p className="text-center">
                      <button className="text-sm text-primary font-medium hover:underline" onClick={() => { setMode('form'); setError('') }}>
                        ← {t('au.backToLogin')}
                      </button>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-2" data-testid="forgot-sent">{t('au.forgotSent')}</p>
                    <Button className="w-full h-11" onClick={() => { setMode('form'); setError('') }}>
                      ← {t('au.backToLogin')}
                    </Button>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Página de redefinição de palavra-passe (/reset-password?token=…)
// ─────────────────────────────────────────────────────────────
export function ResetPasswordPage({ token }: { token?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  if (!token) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <Card className="py-0 border-border/60 shadow-xl max-w-md w-full" data-testid="reset-invalid">
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <h2 className="text-lg font-bold">{t('au.resetTitle')}</h2>
            <p className="text-sm text-muted-foreground">{t('au.resetNoToken')}</p>
            <Button className="w-full h-11" onClick={() => navigate('auth', { tab: 'login' })}>{t('c.login')}</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const submit = async () => {
    setError('')
    if (password !== confirm) { setError(t('au.resetMismatch')); return }
    setBusy(true)
    try {
      await api.auth('reset', { token, password })
      setDone(true)
      toast.success(t('au.resetOk'))
    } catch (e) {
      setError(e instanceof Error ? e.message : t('au.resetInvalid'))
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-stone-950 flex items-center justify-center mx-auto shadow-xl shadow-orange-500/10 p-2.5">
            <BrandMark variant="red" className="h-full w-auto" />
          </div>
        </div>
        <Card className="py-0 border-border/60 shadow-2xl" data-testid="reset-card">
          <CardContent className="p-6 sm:p-8">
            {done ? (
              <div className="space-y-4 text-center">
                <h2 className="text-lg font-bold">{t('au.resetTitle')}</h2>
                <p className="text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-2" data-testid="reset-ok">{t('au.resetOk')}</p>
                <Button className="w-full h-11" onClick={() => navigate('auth', { tab: 'login' })}>{t('c.login')}</Button>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-center">{t('au.resetTitle')}</h2>
                <div>
                  <Label>{t('au.resetNew')}</Label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" placeholder="••••••••" data-testid="reset-password" />
                </div>
                <div>
                  <Label>{t('au.resetConfirm')}</Label>
                  <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1.5"
                    onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="••••••••" data-testid="reset-confirm" />
                </div>
                {error ? <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2" data-testid="reset-error">{error}</p> : null}
                <Button className="w-full h-11" onClick={submit} disabled={busy} data-testid="reset-submit">
                  {busy ? t('c.loading') : t('au.resetSave')}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// v2.23: Assinatura Premium
// v2.26: benefícios em vez de acesso total — quota de cursos à escolha (3-5)
//        + cupão gerado automaticamente (3-5 usos) + estado VIP cosmético
// ─────────────────────────────────────────────────────────────
interface PremGrant {
  id: string
  plan: string
  course_quota: number
  courses_used: number
  coupon_code: string | null
  coupon_uses_left: number
  coupon_uses_total: number
  expires_at: string | null
}

export function PremiumPage() {
  const { t } = useI18n()
  const { settings, navigate, profile } = useApp()
  const [vipUntil, setVipUntil] = useState<string | null>(null)
  const [grant, setGrant] = useState<PremGrant | null>(null)
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly')
  const [method, setMethod] = useState('')
  const [reference, setReference] = useState('')
  const [proof, setProof] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [autoBusy, setAutoBusy] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const currency = String(settings.currency || 'MZN')
  const enabled = settings.prem_enabled === true
  const pMonthly = Number(settings.prem_price_monthly || 0)
  const pYearly = Number(settings.prem_price_yearly || 0)
  // v2.31: padrões dregra — 1 curso à escolha · cupão 5 usos · 50% de desconto
  const quotaCfg = Number(settings.prem_quota_courses ?? 1) || 1
  const couponCfg = Number(settings.prem_coupon_uses ?? 5) || 5
  const couponDiscount = Number(settings.prem_coupon_discount ?? 50) || 50
  const methods = (settings.payment_methods as { name: string; details?: string; currency?: string }[]) || []
  // v2.33: conversão MZN→USD para métodos/provedores que cobram em USD
  const usdRate = Math.max(0.01, Number(settings.usd_mzn_rate) || 64)
  const selMethod = methods.find((m) => m.name === (method || methods[0]?.name))
  const autoMethods = [
    { id: 'stripe', name: 'Stripe', on: settings.pm_stripe_enabled === true },
    { id: 'paypal', name: 'PayPal', on: settings.pm_paypal_enabled === true },
    { id: 'mpesa', name: 'M-Pesa', on: settings.pm_mpesa_enabled === true },
    { id: 'emola', name: 'e-Mola', on: settings.pm_emola_enabled === true },
  ].filter((m) => m.on)

  useEffect(() => {
    if (!profile) return
    api.view<{ vip_until: string | null }>('my_cosmetics', {})
      .then((r) => setVipUntil(r.data?.vip_until || null))
      .catch(() => setVipUntil(null))
    api.view<PremGrant | null>('prem_my_grant', {})
      .then((r) => setGrant(r.data || null))
      .catch(() => setGrant(null))
  }, [profile])

  const isVip = vipUntil ? new Date(vipUntil).getTime() > Date.now() : false
  const quotaLeft = grant ? Math.max(0, grant.course_quota - grant.courses_used) : 0

  const copyCoupon = async () => {
    if (!grant?.coupon_code) return
    try {
      await navigator.clipboard.writeText(grant.coupon_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard indisponível */ }
  }

  const payAuto = async (provider: string) => {
    setAutoBusy(provider)
    try {
      const r = await api.paymentsCheckout({ provider, kind: 'premium', plan, phone: '' })
      if (r.redirect_url) { window.location.assign(r.redirect_url); return }
      if (r.instruction) toast.success(r.instruction)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAutoBusy(null) }
  }

  const submitManual = async () => {
    if (!profile) return navigate('auth', { tab: 'login', redirect: 'premium' })
    if (!method && !methods.length) return toast.error(t('c.error'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'payments',
        payload: {
          user_id: profile.id, prem_plan: plan, method: method || methods[0]?.name || 'transferência',
          reference: reference.trim() || null, proof_base64: proof,
        },
      })
      toast.success(t('prem.sent'))
      setReference(''); setProof(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // benefícios dinâmicos: números reais da configuração (v2.31: cupão com desconto configurável)
  // v2.60: "sem anúncios" é agora o PRIMEIRO benefício (VIP não vê publicidade)
  const benefits = [
    t('prem.bNoAds'),
    String(t('prem.bQuota')).replace('{n}', String(quotaCfg)),
    String(t('prem.bCoupon')).replace('{n}', String(couponCfg)).replace('{d}', String(couponDiscount)),
    t('prem.bVipBadge'),
    t('prem.bCosmetics'),
    t('prem.bSupport'),
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-12" data-testid="premium-page">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="secondary" className="gap-1.5"><Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {t('n.premium')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('prem.title')}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">{t('prem.sub')}</p>
      </div>

      {/* v2.26: estado dos benefícios — quota + cupão gerado */}
      {(isVip || grant) && (
        <Card className="py-0 mt-8 border-emerald-500/30 bg-emerald-500/5" data-testid="premium-active">
          <CardContent className="p-5 space-y-4">
            <div className="text-center">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">{t('prem.activeTitle')}</p>
              {vipUntil && <p className="text-sm text-muted-foreground mt-1">{t('prem.activeUntil')}: {new Date(vipUntil).toLocaleDateString()}</p>}
            </div>
            {grant ? (
              <div className="grid sm:grid-cols-2 gap-3" data-testid="prem-grant">
                <div className="rounded-xl border bg-background p-4 text-center">
                  <p className="text-xs text-muted-foreground">{t('prem.quotaTitle')}</p>
                  <p className="text-2xl font-bold text-primary mt-1" dir="ltr">{quotaLeft} / {grant.course_quota}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{t('prem.quotaLeft')}</p>
                  <Button size="sm" variant="outline" className="mt-2.5" onClick={() => navigate('courses')}>
                    {t('prem.chooseCourses')} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </div>
                <div className="rounded-xl border bg-background p-4 text-center">
                  <p className="text-xs text-muted-foreground">{t('prem.couponTitle')}</p>
                  {grant.coupon_code ? (
                    <>
                      <p className="font-mono text-lg font-bold tracking-wider mt-1" dir="ltr" data-testid="prem-coupon-code">{grant.coupon_code}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{String(t('prem.couponUses')).replace('{n}', String(grant.coupon_uses_left))}</p>
                      <Button size="sm" variant="outline" className="mt-2.5" onClick={() => void copyCoupon()} data-testid="prem-copy-coupon">
                        {copied ? <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />} {copied ? t('prem.copied') : t('prem.copyCode')}
                      </Button>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-2">—</p>
                  )}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* benefícios */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-10">
        {benefits.map((b, i) => (
          <div key={i} className="rounded-xl border bg-card p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-sm">{b}</p>
          </div>
        ))}
      </div>

      {/* planos */}
      <div className="grid sm:grid-cols-2 gap-5 mt-10 max-w-2xl mx-auto">
        {(['monthly', 'yearly'] as const).map((pl) => {
          const price = pl === 'monthly' ? pMonthly : pYearly
          const selected = plan === pl
          return (
            <button key={pl} onClick={() => setPlan(pl)}
              className={`rounded-2xl border p-6 text-left transition-all ${selected ? 'border-primary ring-2 ring-primary/30 bg-primary/5' : 'bg-card hover:border-primary/40'}`}
              data-testid={`prem-plan-${pl}`}>
              <p className="font-semibold">{pl === 'monthly' ? t('prem.planMonthly') : t('prem.planYearly')}</p>
              <p className="text-3xl font-extrabold text-primary mt-2" dir="ltr">{fmtMoney(price, currency)}</p>
              <p className="text-xs text-muted-foreground mt-1">{pl === 'monthly' ? t('prem.perMonth') : t('prem.perYear')}</p>
              {/* v2.33: equivalente em USD quando existem provedores internacionais activos */}
              {(settings.pm_stripe_enabled === true || settings.pm_paypal_enabled === true) && (
                <p className="text-[11px] text-muted-foreground mt-0.5" dir="ltr">≈ {fmtUsd(toUsd(price, usdRate))} USD ({usdRate} MT/USD)</p>
              )}
            </button>
          )
        })}
      </div>

      {!enabled ? (
        <Card className="py-0 mt-10"><CardContent className="p-6 text-center text-sm text-muted-foreground">{t('prem.disabled')}</CardContent></Card>
      ) : (
        <div className="mt-10 grid md:grid-cols-2 gap-6">
          {/* métodos automáticos */}
          {autoMethods.length > 0 && (
            <Card className="py-0"><CardContent className="p-6 space-y-3">
              <p className="font-semibold flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> {t('prem.payAuto')}</p>
              {autoMethods.map((m) => (
                <Button key={m.id} variant="outline" className="w-full justify-between" disabled={!!autoBusy}
                  onClick={() => (profile ? payAuto(m.id) : navigate('auth', { tab: 'login', redirect: 'premium' }))}>
                  <span>{m.name}</span>
                  {autoBusy === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                </Button>
              ))}
            </CardContent></Card>
          )}
          {/* transferência manual */}
          <Card className="py-0"><CardContent className="p-6 space-y-3">
            <p className="font-semibold flex items-center gap-2"><Landmark className="w-4 h-4" /> {t('prem.payManual')}</p>
            <p className="text-xs text-muted-foreground">{t('prem.manualHint')}</p>
            {methods.length > 0 && (
              <div className="min-w-0">
                <Label>{t('prem.method')}</Label>
                <Select value={method || methods[0]?.name} onValueChange={setMethod}>
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {/* v2.33: só o NOME no item — detalhes/nº de conta vão para a dica
                        abaixo (nomes longos não esticam mais a página lateralmente) */}
                    {methods.map((m, i) => <SelectItem key={i} value={m.name} className="max-w-full">{m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {selMethod?.details && (
                  <p className="mt-2 text-xs bg-orange-500/10 text-orange-700 dark:text-orange-400 rounded-lg px-3 py-2 break-words whitespace-normal" data-testid="prem-method-details">
                    💡 {selMethod.details}
                  </p>
                )}
                {selMethod?.currency === 'USD' && (
                  <p className="mt-2 text-xs bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg px-3 py-2">
                    {t('ck.usdManual').replace('{usd}', fmtUsd(toUsd(plan === 'monthly' ? pMonthly : pYearly, usdRate))).replace('{rate}', String(usdRate))}
                  </p>
                )}
              </div>
            )}
            <div>
              <Label>{t('st.reference')}</Label>
              <Input value={reference} onChange={(e) => setReference(e.target.value)} className="mt-1.5" placeholder={t('prem.refPlaceholder')} />
            </div>
            <div>
              <Label>{t('prem.proof')}</Label>
              <Input type="file" accept="image/*,application/pdf" className="mt-1.5"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) setProof(await fileToBase64(f)) }} />
              {proof && <Button variant="ghost" size="sm" className="mt-1 text-rose-600" onClick={() => setProof(null)}>{t('c.remove')}</Button>}
            </div>
            <Button className="w-full" onClick={submitManual} disabled={busy} data-testid="prem-submit">
              {busy ? t('c.loading') : t('prem.submit')}
            </Button>
          </CardContent></Card>
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center mt-8 max-w-xl mx-auto">{t('prem.note')}</p>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// v2.26: Ranking público — top 50 alunos por pontos (cosméticos visíveis)
// ─────────────────────────────────────────────────────────────
interface RankRow {
  user_id: string
  points: number
  full_name: string
  avatar_base64: string | null
  streak: number
  is_vip: boolean
  tag: { name: string; icon?: string; color_from: string; color_to: string; shape?: string | null; animation?: string | null; media_url?: string | null; text_color?: string | null } | null
  frame: { color_from: string; color_to: string; shape?: string | null; animation?: string | null; media_url?: string | null } | null
  badges: { name: string; icon: string }[] | null
}

const MEDALS = ['🥇', '🥈', '🥉']

export function RankingPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<RankRow[] | null>(null)
  const { profile } = useApp()
  // v2.50 — Backlog: ranking por categoria (além do global)
  const [cats, setCats] = useState<{ id: string; name: string }[]>([])
  const [catId, setCatId] = useState('global')
  const [catRows, setCatRows] = useState<{ user_id: string; full_name: string; avatar_base64: string | null; completed_courses: number; completed_lessons: number; score: number }[] | null>(null)
  const [catTitle, setCatTitle] = useState<string | null>(null)

  useEffect(() => {
    api.view<RankRow[]>('leaderboard', {})
      .then((r) => setRows(r.data || []))
      .catch(() => setRows([]))
    api.data<{ id: string; name: string }[]>({ op: 'select', table: 'categories', order: { col: 'name' } })
      .then((r) => setCats((r.data as unknown as { id: string; name: string }[]) || [])).catch(() => setCats([]))
  }, [])

  useEffect(() => {
    // setState diferido dentro do timeout — evita renders em cascata no efeito
    const id = setTimeout(() => {
      if (catId === 'global') { setCatRows(null); setCatTitle(null); return }
      setCatRows(null)
      api.view<{ user_id: string; full_name: string; avatar_base64: string | null; completed_courses: number; completed_lessons: number; score: number }[]>('leaderboard_category', { category_id: catId })
        .then((r) => { setCatRows(r.data || []); setCatTitle((r as { category?: string | null }).category || null) })
        .catch(() => setCatRows([]))
    }, 0)
    return () => clearTimeout(id)
  }, [catId])

  if (!rows) return <Loading label={t('c.loading')} />

  const top3 = rows.slice(0, 3)
  const rest = rows.slice(3)

  return (
    <div className="max-w-3xl mx-auto px-4 py-12" data-testid="ranking-page">
      <div className="text-center">
        <Badge variant="secondary" className="gap-1.5"><Trophy className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {t('n.ranking')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('rank.title')}</h1>
        <p className="text-muted-foreground mt-2">{t('rank.sub')}</p>
      </div>

      {rows.length === 0 ? (
        <Empty icon={Trophy} title={t('rank.empty')} />
      ) : (
        <>
          {/* pódio */}
          <div className="grid grid-cols-3 gap-3 mt-8" data-testid="ranking-podium">
            {top3.map((r, i) => (
              <div key={r.user_id} className={`rounded-2xl border p-4 text-center ${i === 0 ? 'border-amber-400/60 bg-amber-500/5 sm:order-2' : i === 1 ? 'bg-card sm:order-1' : 'bg-card sm:order-3'}`}>
                <p className="text-2xl" aria-hidden>{MEDALS[i]}</p>
                <div className="flex justify-center mt-2">
                  <UserAvatar src={r.avatar_base64} name={r.full_name} className="w-14 h-14 text-lg" frame={r.frame} />
                </div>
                <p className="font-semibold truncate mt-2 text-sm">{r.full_name}</p>
                {r.tag && <div className="flex justify-center mt-1.5"><TagChip tag={r.tag} /></div>}
                <p className="text-lg font-bold text-primary mt-1.5" dir="ltr">{r.points}</p>
                {r.streak > 1 && <p className="text-xs text-orange-600 mt-0.5">🔥 {r.streak}</p>}
              </div>
            ))}
          </div>

          {/* restantes */}
          <div className="mt-6 rounded-2xl border divide-y overflow-hidden bg-card" data-testid="ranking-list">
            {rest.map((r, i) => (
              <div key={r.user_id} className={`flex items-center gap-3 px-4 py-3 ${profile?.id === r.user_id ? 'bg-primary/5' : ''}`}>
                <span className="w-7 text-center font-bold text-muted-foreground text-sm shrink-0">{i + 4}</span>
                <UserAvatar src={r.avatar_base64} name={r.full_name} className="w-9 h-9 text-sm" frame={r.frame} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate flex items-center gap-2">
                    <span className="truncate">{r.full_name}</span>
                    {r.tag && <TagChip tag={r.tag} />}
                    {r.is_vip && <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                  </p>
                </div>
                {r.streak > 1 && <span className="text-xs text-orange-600 shrink-0" dir="ltr">🔥 {r.streak}</span>}
                <span className="font-bold text-primary text-sm shrink-0" dir="ltr">{r.points} pts</span>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground text-center mt-8">{t('rank.hint')}</p>

      {/* v2.50 — Backlog: ranking por CATEGORIA (100 pts/curso concluído + 10 pts/aula) */}
      <div className="mt-10" data-testid="ranking-category">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
          <h2 className="font-semibold">{t('rank.byCategory')}</h2>
          <Select value={catId} onValueChange={setCatId}>
            <SelectTrigger className="w-full sm:w-64" data-testid="ranking-cat-select"><SelectValue placeholder={t('rank.pickCategory')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="global">{t('rank.global')}</SelectItem>
              {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {catId !== 'global' && (
          !catRows ? <Loading label={t('c.loading')} /> : catRows.length === 0 ? (
            <Empty icon={Trophy} title={t('rank.catEmpty')} />
          ) : (
            <div className="rounded-2xl border divide-y overflow-hidden bg-card max-w-2xl mx-auto">
              {catTitle && <p className="px-4 py-2.5 text-sm font-medium bg-secondary/40">{catTitle}</p>}
              {catRows.map((r, i) => (
                <div key={r.user_id} className={`flex items-center gap-3 px-4 py-3 ${profile?.id === r.user_id ? 'bg-primary/5' : ''}`} data-testid="rank-cat-row">
                  <span className={`w-7 text-center font-bold text-sm shrink-0 ${i < 3 ? 'text-amber-500' : 'text-muted-foreground'}`}>{i + 1}</span>
                  <UserAvatar src={r.avatar_base64} name={r.full_name} className="w-9 h-9 text-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.full_name}</p>
                    <p className="text-[11px] text-muted-foreground">{t('rank.catCourses')}: {r.completed_courses} · {t('rank.catLessons')}: {r.completed_lessons}</p>
                  </div>
                  <span className="font-bold text-primary text-sm shrink-0" dir="ltr">{r.score}</span>
                </div>
              ))}
              <p className="px-4 py-2.5 text-[11px] text-muted-foreground">{t('rank.catFormula')}</p>
            </div>
          )
        )}
      </div>

      {/* v2.59 (N-4): histórico PÚBLICO do pódio por categoria — todos os períodos fechados */}
      <PodiumHistory />
    </div>
  )
}

// ─── v2.59 (N-4): pódio fechado por categoria, com TODOS os períodos (mensais + anuais) ───
// v2.60 (O-3): filtro de categoria (+ deep-link ?cat=<id> — ligação "Ver histórico
// público" do pódio dentro da app pré-selecciona a categoria à montagem)
type PodRow = { id: string; period_ym: string; category_id: string; rank: number; points: number; user_name: string; user_avatar: string | null; category_name: string }
function PodiumHistory() {
  const { t } = useI18n()
  const { route } = useApp()
  const [rows, setRows] = useState<PodRow[] | null>(null)
  const [periods, setPeriods] = useState<string[]>([])
  const [period, setPeriod] = useState('')
  const [cats, setCats] = useState<{ id: string; name: string }[]>([])
  const [catFilter, setCatFilter] = useState(route.params.cat || 'all')
  useEffect(() => {
    // v2.98: FIX duplo-embrulho — «api.view» já devolve o CORPO { data, periods };
    // «r.data.data» era undefined e o pódio ficava sempre escondido
    api.view<{ data: PodRow[]; periods: string[] }>('category_champions')
      .then((res) => {
        const body = res as unknown as { data?: PodRow[] | { data?: PodRow[] }; periods?: string[] }
        const d = body?.data
        const rows = Array.isArray(d) ? d : Array.isArray((d as { data?: PodRow[] } | undefined)?.data) ? (d as { data: PodRow[] }).data : []
        const periods = body?.periods || (d as { periods?: string[] } | undefined)?.periods || []
        setPeriods(periods)
        setPeriod(periods[0] || '')
        setRows(rows)
      })
      .catch(() => setRows([]))
    // mesmas categorias usadas pelo ranking (tabela categories, por nome)
    api.data<{ id: string; name: string }[]>({ op: 'select', table: 'categories', order: { col: 'name' } })
      .then((r) => setCats((r.data as unknown as { id: string; name: string }[]) || [])).catch(() => setCats([]))
  }, [])
  if (rows === null || rows.length === 0) return null // ainda sem pódios fechados — secção escondida
  // filtro de categoria CLIENTE (a vista devolve category_id em cada linha)
  const activeRows = catFilter && catFilter !== 'all' ? rows.filter((r) => String(r.category_id) === String(catFilter)) : rows
  const byCat = new Map<string, PodRow[]>()
  for (const r of activeRows.filter((x) => x.period_ym === period)) {
    if (!byCat.has(r.category_name)) byCat.set(r.category_name, [])
    byCat.get(r.category_name)!.push(r)
  }
  return (
    <div className="mt-10" data-testid="podium-history">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-6">
        <h2 className="font-semibold text-lg flex items-center gap-2"><Crown className="w-5 h-5 text-amber-500" /> {t('rank.podHistory')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:inline">{t('pod.filterCategory')}</span>
          <Select value={catFilter} onValueChange={setCatFilter}>
            <SelectTrigger className="w-full sm:w-52 h-8 text-xs" data-testid="podium-history-cat"><SelectValue placeholder={t('pod.filterCategory')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('rank.global')}</SelectItem>
              {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {periods.length > 1 && (
            <select value={period} onChange={(e) => setPeriod(e.target.value)}
              className="text-xs rounded-lg border bg-background px-2 py-1.5" data-testid="podium-history-period">
              {periods.map((p) => <option key={p} value={p}>{/^\d{4}$/.test(p) ? `${p} · ${t('pod.year')}` : p}</option>)}
            </select>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-1">{t('pod.hint')}</p>
      {byCat.size === 0 ? (
        <p className="text-sm text-muted-foreground mt-4" data-testid="podium-history-empty">{t('c.noData')}</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {[...byCat.entries()].map(([catName, list]) => (
            <Card key={catName} className="py-0" data-testid={`podium-history-${catName}`}>
              <CardContent className="p-4 space-y-2.5">
                <p className="font-semibold text-sm flex items-center gap-1.5"><Star className="w-4 h-4 text-orange-500" /> {catName}</p>
                {list.sort((a, b) => a.rank - b.rank).map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-sm">
                    <span className="w-6 text-center">{MEDALS[r.rank - 1] || '·'}</span>
                    <UserAvatar src={r.user_avatar} name={r.user_name} className="w-6 h-6 text-[10px]" />
                    <span className="truncate flex-1 font-medium">{r.user_name}</span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{r.points} {t('gm.ptsShort')}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// v2.26: Verificar certificado — página pública por número de série
// ─────────────────────────────────────────────────────────────
interface VerifyResult {
  serial: string
  issued_at: string
  student: string
  course: string
  course_slug: string | null
  kind?: 'course' | 'path'
  // v2.65 (T-5): dados do curso (opt-in do formador) — carga horária em horas
  // e nota final (média das melhores tentativas de quiz); null = não mostrado
  workload?: number | null
  final_grade?: number | null
}

export function VerifyPage({ initialSerial }: { initialSerial?: string }) {
  const { t } = useI18n()
  const { route } = useApp()
  const [serial, setSerial] = useState(initialSerial || route.params.serial || '')
  const [res, setRes] = useState<VerifyResult | null | undefined>(undefined) // undefined = ainda não pesquisou
  const [busy, setBusy] = useState(false)

  const check = useCallback((s: string) => {
    const code = s.trim()
    if (!code) return
    setBusy(true)
    api.view<VerifyResult | null>('verify_certificate', { serial: code })
      .then((r) => setRes(r.data || null))
      .catch(() => setRes(null))
      .finally(() => setBusy(false))
  }, [])

  // v2.26: verificação automática quando chega com ?serial= (deferida fora do efeito)
  // v2.50 — S-5: também via deep-link /verify/<serial> (QR dos certificados)
  const autoSerial = initialSerial || route.params.serial
  useEffect(() => {
    const s = autoSerial
    if (!s) return
    const id = setTimeout(() => check(s), 0)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="max-w-xl mx-auto px-4 py-14" data-testid="verify-page">
      <div className="text-center">
        <Badge variant="secondary" className="gap-1.5"><BadgeCheck className="w-3.5 h-3.5 text-emerald-600" /> {t('n.verify')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('verify.title')}</h1>
        <p className="text-muted-foreground mt-2">{t('verify.sub')}</p>
      </div>

      <div className="flex gap-2 mt-8">
        <Input
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') check(serial) }}
          placeholder={t('verify.placeholder')}
          className="font-mono"
          dir="ltr"
          data-testid="verify-input"
        />
        <Button onClick={() => check(serial)} disabled={busy || !serial.trim()} data-testid="verify-btn">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('verify.btn')}
        </Button>
      </div>

      {res === null && (
        <Card className="py-0 mt-6 border-rose-500/40 bg-rose-500/5" data-testid="verify-invalid">
          <CardContent className="p-5 flex items-start gap-3">
            <ShieldX className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <p className="font-semibold text-rose-700 dark:text-rose-400">{t('verify.notFoundTitle')}</p>
              <p className="text-sm text-muted-foreground mt-1">{t('verify.notFound')}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {res && (
        <Card className="py-0 mt-6 border-emerald-500/40 bg-emerald-500/5" data-testid="verify-valid">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <BadgeCheck className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-emerald-700 dark:text-emerald-400">{t('verify.valid')}</p>
                <p className="text-xs text-muted-foreground font-mono" dir="ltr">{res.serial}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.issuedTo')}</span><span className="font-semibold text-right">{res.student}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.course')}</span><span className="font-semibold text-right">{res.course}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.kind')}</span><span className="font-semibold">{res.kind === 'path' ? t('verify.kindPath') : t('verify.kindCourse')}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.date')}</span><span className="font-semibold">{new Date(res.issued_at).toLocaleDateString()}</span></div>
              {/* v2.65 (T-5): carga horária e nota final (opt-in do formador/admin) */}
              {res.workload ? (
                <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.workload')}</span><span className="font-semibold">{res.workload}h</span></div>
              ) : null}
              {res.final_grade !== null && res.final_grade !== undefined ? (
                <div className="flex justify-between gap-3"><span className="text-muted-foreground">{t('verify.finalGrade')}</span><span className="font-semibold">{String(res.final_grade).replace('.', ',')}%</span></div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
