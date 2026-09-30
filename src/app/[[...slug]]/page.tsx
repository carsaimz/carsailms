import type { Metadata } from 'next'
import AppRoot from '@/components/app-root'
import { getAdminClient } from '@/lib/server-db'

// Rota catch-all opcional: serve TODAS as URLs reais (/courses, /admin, /student/..., ...)
// sem quebrar as rotas específicas /c/[slug] (Next dá prioridade às rotas estáticas/dinâmicas).
export default function Page() {
  return <AppRoot />
}

// ─── v2.37: SEO por página ────────────────────────────────────────────────
// Cada URL público passa a ter título/descrição próprios (aba do navegador,
// Google e prévias sociais). Detalhes de curso/post vão buscar-se ao banco —
// com imagem real (thumb/cover servidas por /api/thumb e /api/cover).

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

const STATIC_META: Record<string, { title: string; description: string }> = {
  '': {
    title: 'Carsai LMS — Aprende hoje, lidera amanhã',
    description: 'Plataforma moçambicana de formação online: cursos com certificado, trilhas de aprendizagem, pagamentos por M-Pesa e e-Mola, e comunidade de formadores.',
  },
  courses: {
    title: 'Cursos online — Carsai LMS',
    description: 'Explora o catálogo de cursos publicados: informática, línguas, negócios e mais. Filtra por categoria, nível e avaliação, e inscreve-te em segundos.',
  },
  paths: {
    title: 'Trilhas de aprendizagem — Carsai LMS',
    description: 'Trilhas que juntam vários cursos por ordem pedagógica — conclui todos e recebe o certificado da trilha.',
  },
  blog: {
    title: 'Blog — Carsai LMS',
    description: 'Artigos, guias e novidades sobre educação, carreira e tecnologia escritos pela equipa e formadores da Carsai Mozambique.',
  },
  tools: {
    title: 'Ferramentas de estudo — Carsai LMS',
    description: 'Pomodoro, flashcards, notas, conversor MZN↔USD, calculadora de notas e checklist de estudos — ferramentas gratuitas para estudar melhor.',
  },
  docs: {
    title: 'Documentação — Carsai LMS',
    description: 'Guias completos da plataforma: para o público, estudantes, formadores, instituições, patrocinadores e parceiros — doações, ferramentas, funcionalidades e tudo o que a Carsai LMS oferece.',
  },
  premium: {
    title: 'Premium — Carsai LMS',
    description: 'Assinatura Premium: um curso gratuito por mês, cupões de desconto e benefícios exclusivos na plataforma.',
  },
  ranking: {
    title: 'Ranking de estudantes — Carsai LMS',
    description: 'Classificação por pontos de mérito: sequências de estudo, medalhas e posições da comunidade Carsai.',
  },
  verify: {
    title: 'Verificar certificado — Carsai LMS',
    description: 'Introduz o serial do certificado (CAR-… ou CARSP-…) para confirmar a autenticidade de um certificado de curso ou trilha.',
  },
  about: {
    title: 'Sobre nós — Carsai LMS',
    description: 'Conhece a Carsai Mozambique — a missão, a equipa e a história por trás da plataforma de formação online.',
  },
  faq: {
    title: 'Perguntas frequentes — Carsai LMS',
    description: 'FAQ pesquisável: conta e login, cursos, pagamentos M-Pesa e e-Mola, certificados, comunidade, parceiros, apps e suporte — respostas rápidas para tudo.',
  },
  contact: {
    title: 'Contacto — Carsai LMS',
    description: 'Fala connosco: suporte, parcerias e imprensa. Respondemos em português, inglês e outras línguas da plataforma.',
  },
  'become-instructor': {
    title: 'Sê formador — Carsai LMS',
    description: 'Publica os teus cursos, ensina milhares de estudantes e recebe o teu rendimento com saques por M-Pesa, e-Mola ou banco.',
  },
  testimonials: {
    title: 'Depoimentos — Carsai LMS',
    description: 'O que dizem estudantes e formadores da plataforma Carsai LMS em Moçambique e além.',
  },
  partners: {
    title: 'Parceiros — Carsai LMS',
    description: 'Empresas e organizações que colaboram com a Carsai LMS para levar formação online a mais moçambicanos.',
  },
  donate: {
    title: 'Apoiar o projecto — Carsai LMS',
    description: 'Apoia a missão da Carsai LMS — doações mantêm a plataforma acessível a estudantes de todo o país.',
  },
  terms: { title: 'Termos e condições — Carsai LMS', description: 'Termos de utilização da plataforma Carsai LMS.' },
  privacy: { title: 'Privacidade — Carsai LMS', description: 'Política de privacidade e protecção de dados da Carsai LMS.' },
  auth: { title: 'Entrar ou criar conta — Carsai LMS', description: 'Entra na tua conta ou cria uma nova para começares a aprender na Carsai LMS.' },
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface DetailMeta { title: string; description: string; image: string | null }

async function courseMeta(slugOrId: string): Promise<DetailMeta | null> {
  try {
    const client = getAdminClient()
    if (!client) return null
    let q = client.from('courses').select('id, title, slug, short_description, description, thumbnail_base64').eq('slug', slugOrId).eq('status', 'published').limit(1)
    if (UUID_RE.test(slugOrId)) q = client.from('courses').select('id, title, slug, short_description, description, thumbnail_base64').eq('id', slugOrId).eq('status', 'published').limit(1)
    const { data } = await q
    const c = (data || [])[0] as { id?: string; title?: string; short_description?: string | null; description?: string | null; thumbnail_base64?: string | null } | undefined
    if (!c?.title) return null
    return {
      title: `${c.title} — Carsai LMS`,
      description: c.short_description || (c.description || '').replace(/<[^>]*>/g, '').slice(0, 160) || 'Curso online da Carsai LMS',
      image: c.id && c.thumbnail_base64 ? `${BASE}/api/thumb/${c.id}` : null,
    }
  } catch { return null }
}

async function postMeta(slugOrId: string): Promise<DetailMeta | null> {
  try {
    const client = getAdminClient()
    if (!client) return null
    let q = client.from('posts').select('id, title, slug, excerpt, content, cover_base64').eq('slug', slugOrId).eq('status', 'published').limit(1)
    if (UUID_RE.test(slugOrId)) q = client.from('posts').select('id, title, slug, excerpt, content, cover_base64').eq('id', slugOrId).eq('status', 'published').limit(1)
    const { data } = await q
    const p = (data || [])[0] as { id?: string; title?: string; excerpt?: string | null; content?: string | null; cover_base64?: string | null } | undefined
    if (!p?.title) return null
    return {
      title: `${p.title} — Blog Carsai LMS`,
      description: p.excerpt || (p.content || '').replace(/<[^>]*>/g, '').slice(0, 160) || 'Artigo do blog da Carsai LMS',
      image: p.id && p.cover_base64 ? `${BASE}/api/cover/${p.id}` : null,
    }
  } catch { return null }
}

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug } = await params
  const path = (slug || []).join('/')

  // Detalhe por slug — metadados reais do banco + canonical na página SSR
  if (path.startsWith('course/') && path.length > 'course/'.length) {
    const m = await courseMeta(decodeURIComponent(path.slice('course/'.length)))
    if (m) {
      return {
        title: m.title,
        description: m.description,
        alternates: { canonical: `${BASE}/c/${encodeURIComponent(path.slice('course/'.length))}` },
        openGraph: { title: m.title, description: m.description, siteName: 'Carsai LMS', type: 'website', images: [{ url: m.image || '/og.png', width: 1200, height: 630 }] },
        twitter: { card: 'summary_large_image', title: m.title, description: m.description },
      }
    }
    return { title: 'Curso — Carsai LMS' }
  }
  if (path.startsWith('post/') && path.length > 'post/'.length) {
    const raw = path.slice('post/'.length)
    const m = await postMeta(decodeURIComponent(raw))
    if (m) {
      return {
        title: m.title,
        description: m.description,
        alternates: { canonical: `${BASE}/b/${encodeURIComponent(raw)}` },
        openGraph: { title: m.title, description: m.description, siteName: 'Carsai LMS', type: 'article', images: [{ url: m.image || '/og.png', width: 1200, height: 630 }] },
        twitter: { card: 'summary_large_image', title: m.title, description: m.description },
      }
    }
    return { title: 'Artigo — Carsai LMS' }
  }
  if (path.startsWith('student/') || path.startsWith('instructor/') || path.startsWith('admin/')
    || path.startsWith('organisation/') || path.startsWith('partner/') || path === 'profile') {
    // áreas autenticadas: sem indexação
    return { title: 'A minha área — Carsai LMS', robots: { index: false, follow: false } }
  }
  // v2.39: perfil público por @username — título real do banco, sem indexação de dados pessoais
  if (path.startsWith('u/') && path.length > 'u/'.length) {
    const uname = decodeURIComponent(path.slice('u/'.length)).replace(/^@/, '')
    return { title: `@${uname} — Carsai LMS`, robots: { index: false, follow: true } }
  }

  const meta = STATIC_META[path] || STATIC_META['']
  const url = path ? `${BASE}/${path}` : BASE
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url },
    openGraph: { title: meta.title, description: meta.description, url, siteName: 'Carsai LMS', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description },
  }
}
