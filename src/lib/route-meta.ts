// Carsai Academy — v2.120.0: METADATA DINÂMICA por rota da SPA (regra: «imagem OG
// dinâmico: se for URL de curso (ou post), então mostrar imagem/thumbnail e
// descrição, cada página com título e descrição, incluindo áreas autenticadas»).
// ════════════════════════════════════════════════════════════════════════════
// A SPA vive na rota catch-all [[...slug]] — até esta versão TODAS as URLs da
// app partilhavam o OG estático do layout raiz. Agora o generateMetadata do
// catch-all chama resolveRouteMetadata: cursos/posts/trilhas/perfis/tópicos do
// fórum buscam os dados REAIS no banco (páginas /c/[slug], /b/[slug] e /t/[id]
// já tinham o seu próprio generateMetadata), áreas autenticadas e páginas
// públicas recebem título+descrição próprios e as áreas privadas ficam
// noindex (nada de «Área do Aluno» indexada no Google).
// PT/EN: dynamic OG metadata for every SPA route — real title/description/
// thumbnail for courses, posts, paths, profiles and forum threads; per-page
// titles everywhere, authenticated areas included (noindex).
import type { Metadata } from 'next'
import { getAdminClient } from '@/lib/server-db'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
const DEFAULT_OG = '/og.png'

interface MetaPiece {
  title?: string
  description?: string
  image?: string
  /** URL canónica absoluta (opcional) */
  canonical?: string
  /** true → robots noindex,nofollow (áreas autenticadas/pessoais) */
  noindex?: boolean
}

const SITE = 'Carsai Academy'

/** Monta o Metadata completo (openGraph + twitter) a partir da peça resolvida. */
function build(piece: MetaPiece): Metadata {
  const image = piece.image || DEFAULT_OG
  return {
    ...(piece.title ? { title: piece.title } : {}),
    ...(piece.description ? { description: piece.description } : {}),
    ...(piece.canonical ? { alternates: { canonical: piece.canonical } } : {}),
    ...(piece.noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      ...(piece.title ? { title: piece.title } : {}),
      ...(piece.description ? { description: piece.description } : {}),
      ...(piece.canonical ? { url: piece.canonical } : {}),
      siteName: SITE,
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: piece.title || SITE }],
    },
    twitter: {
      card: 'summary_large_image',
      ...(piece.title ? { title: piece.title } : {}),
      ...(piece.description ? { description: piece.description } : {}),
      images: [image],
    },
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** select tolerante — erro (coluna ausente/BD indisponível) devolve null */
async function q1(table: string, select: string, match: Record<string, string>): Promise<Record<string, unknown> | null> {
  try {
    const client = getAdminClient()
    if (!client) return null
    let query = client.from(table).select(select)
    for (const [col, val] of Object.entries(match)) query = query.eq(col, val)
    const { data } = await query.maybeSingle()
    return (data as Record<string, unknown> | null) || null
  } catch {
    return null
  }
}

function excerpt(text: unknown, fallback: string, max = 180): string {
  const s = String(text || '').replace(/[#*`>\[\]]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!s) return fallback
  return s.length > max ? `${s.slice(0, max - 1)}…` : s
}

async function courseMeta(idOrSlug: string): Promise<MetaPiece | null> {
  const row =
    (await q1('courses', 'id, title, slug, short_description, description', { slug: idOrSlug, status: 'published' })) ||
    (UUID_RE.test(idOrSlug) ? await q1('courses', 'id, title, slug, short_description, description', { id: idOrSlug, status: 'published' }) : null)
  if (!row) return null
  return {
    title: `${row.title} — curso online · ${SITE}`,
    description: excerpt(row.short_description ?? row.description, 'Curso online com certificado na plataforma Carsai Academy.'),
    image: `/api/thumb/${row.id}`,
    canonical: row.slug ? `${BASE}/c/${row.slug}` : undefined,
  }
}

async function postMeta(idOrSlug: string): Promise<MetaPiece | null> {
  const row =
    (await q1('posts', 'id, title, slug, excerpt, content', { slug: idOrSlug, status: 'published' })) ||
    (UUID_RE.test(idOrSlug) ? await q1('posts', 'id, title, slug, excerpt, content', { id: idOrSlug, status: 'published' }) : null)
  if (!row) return null
  return {
    title: `${row.title} — blog · ${SITE}`,
    description: excerpt(row.excerpt ?? row.content, 'Notícias e artigos da Carsai Academy.'),
    image: `/api/cover/${row.id}`,
    canonical: row.slug ? `${BASE}/b/${row.slug}` : undefined,
  }
}

async function pathMeta(idOrSlug: string): Promise<MetaPiece | null> {
  const row =
    (await q1('learning_paths', 'id, title, slug, description', { slug: idOrSlug, status: 'published' })) ||
    (UUID_RE.test(idOrSlug) ? await q1('learning_paths', 'id, title, slug, description', { id: idOrSlug, status: 'published' }) : null)
  if (!row) return null
  return {
    title: `${row.title} — trilha de aprendizagem · ${SITE}`,
    description: excerpt(row.description, 'Trilha de cursos sequenciais com certificado na Carsai Academy.'),
  }
}

async function profileByUsername(username: string): Promise<MetaPiece | null> {
  const row =
    (await q1('profiles', 'full_name, username, bio', { username })) ||
    (await q1('profiles', 'full_name, username', { username }))
  if (!row) return null
  const name = String(row.full_name || row.username || 'Membro')
  return {
    title: `${name} (@${row.username}) · ${SITE}`,
    description: excerpt(row.bio, `Perfil de ${name} na comunidade Carsai Academy.`),
    canonical: `${BASE}/u/${row.username}`,
  }
}

async function threadMeta(id: string): Promise<MetaPiece | null> {
  if (!UUID_RE.test(id)) return null
  const row = await q1('forum_threads', 'id, title, created_at', { id })
  if (!row) return null
  return {
    title: `${row.title} — fórum · ${SITE}`,
    description: excerpt(row.title, 'Tópico no fórum da comunidade Carsai Academy.'),
  }
}

// Páginas públicas estáticas — título + descrição próprios por rota
const STATIC_META: Record<string, MetaPiece> = {
  courses: { title: 'Cursos online com certificado — Moçambique · Carsai Academy', description: 'Explora cursos de programação, marketing, negócios e mais, com certificado e pagamentos locais (M-Pesa, e-Mola, M-Kesh).', canonical: `${BASE}/courses` },
  blog: { title: 'Blog — notícias e artigos · Carsai Academy', description: 'Artigos, dicas e novidades sobre formação online, tecnologia e empreendedorismo.', canonical: `${BASE}/blog` },
  paths: { title: 'Trilhas de aprendizagem · Carsai Academy', description: 'Sequências de cursos pensadas para te levarem do zero ao domínio, com certificado no fim de cada trilha.', canonical: `${BASE}/paths` },
  about: { title: 'Sobre a Carsai Academy', description: 'Conhece a plataforma de formação online da Carsai Mozambique — missão, visão e equipa.' },
  faq: { title: 'Perguntas frequentes · Carsai Academy', description: 'Respostas sobre inscrições, pagamentos, certificados, áreas de aluno e formador.' },
  contact: { title: 'Contacto · Carsai Academy', description: 'Fala connosco — suporte, parcerias e imprensa.' },
  terms: { title: 'Termos e condições · Carsai Academy', description: 'Regras de uso da plataforma Carsai Academy.' },
  privacy: { title: 'Política de privacidade · Carsai Academy', description: 'Como a Carsai Academy recolhe, usa e protege os teus dados.' },
  'become-instructor': { title: 'Torna-te formador · Carsai Academy', description: 'Cria cursos, publica testes e recebe pagamentos locais pelos teus cursos na Carsai Academy.' },
  testimonials: { title: 'Depoimentos de alunos · Carsai Academy', description: 'Histórias reais de quem aprende e certifica-se na Carsai Academy.' },
  partners: { title: 'Parceiros · Carsai Academy', description: 'Organizações e empresas que formam com a Carsai Academy.' },
  donate: { title: 'Apoiar a plataforma · Carsai Academy', description: 'Contribui para mantêr a formação online acessível em Moçambique.' },
  tools: { title: 'Ferramentas gratuitas · Carsai Academy', description: 'Utilitários online gratuitos: geradores, conversores e helpers do dia-a-dia.' },
  docs: { title: 'Documentação · Carsai Academy', description: 'Guias completos para alunos, formadores e administradores da plataforma.' },
  premium: { title: 'Carsai Academy Premium', description: 'Acesso VIP a mais cursos, recursos avançados e certificados ilimitados.' },
  ranking: { title: 'Ranking de alunos · Carsai Academy', description: 'Os alunos mais activos e dedicados da comunidade Carsai Academy.' },
  forum: { title: 'Fórum da comunidade · Carsai Academy', description: 'Pergunta, responde e partilha conhecimento com outros alunos e formadores.', canonical: `${BASE}/forum` },
  verify: { title: 'Verificar certificado · Carsai Academy', description: 'Confirma a autenticidade de qualquer certificado emitido pela plataforma pelo número de série.' },
  'reset-password': { title: 'Recuperar palavra-passe · Carsai Academy', noindex: true },
  wizard: { title: 'Assistente inicial · Carsai Academy', noindex: true },
  auth: { title: 'Entrar ou criar conta · Carsai Academy', description: 'Acede à tua conta ou cria uma nova — aprende hoje, lidera amanhã.', noindex: true },
  'instructor-profile': { title: 'Formador · Carsai Academy' },
  'reports/print': { title: 'Relatório imprimível · Carsai Academy', noindex: true },
  invoice: { title: 'Factura · Carsai Academy', noindex: true },
}

// Áreas autenticadas — título próprio + noindex (regra: «incluindo áreas autenticadas»)
const AREAS: { prefix: string; title: string; description: string }[] = [
  { prefix: 'student', title: 'Área do Aluno · Carsai Academy', description: 'Os teus cursos, aulas, testes, certificados e progresso — tudo num só lugar.' },
  { prefix: 'instructor', title: 'Painel do Formador · Carsai Academy', description: 'Gere cursos, aulas, avaliações, trabalhos e alunos do teu painel de formador.' },
  { prefix: 'admin', title: 'Administração · Carsai Academy', description: 'Gestão da plataforma: utilizadores, cursos, pagamentos, anúncios e configurações.' },
  { prefix: 'organisation', title: 'Área da Organização · Carsai Academy', description: 'Formação em grupo para organizações — matrículas, progresso e relatórios.' },
  { prefix: 'partner', title: 'Área de Parceiro · Carsai Academy', description: 'Painel do parceiro Carsai Academy — indicações, comissões e materiais.' },
  { prefix: 'profile', title: 'O teu perfil · Carsai Academy', description: 'Dados da tua conta, foto, palavra-passe e preferências.' },
]

export async function resolveRouteMetadata(path: string, q: Record<string, string> = {}): Promise<Metadata> {
  const p = path.replace(/^\/+|\/+$/g, '')
  // home → usa a metadata default do layout raiz (tal como está)
  if (!p || p === 'home') return build({})

  // detalhes com dados REAIS do banco (id ou slug — igual à SPA)
  const seg = p.split('/')
  if ((p === 'course' && q.id) || (seg[0] === 'course' && seg[1])) {
    const piece = await courseMeta(q.id || seg[1])
    if (piece) return build(piece)
  }
  if ((p === 'post' && q.id) || (seg[0] === 'post' && seg[1])) {
    const piece = await postMeta(q.id || seg[1])
    if (piece) return build(piece)
  }
  if ((p === 'path' && q.id) || (seg[0] === 'path' && seg[1])) {
    const piece = await pathMeta(q.id || seg[1])
    if (piece) return build(piece)
  }
  if (seg[0] === 'u' && seg[1]) {
    const piece = await profileByUsername(decodeURIComponent(seg[1]))
    if (piece) return build(piece)
  }
  if (seg[0] === 'forum' && seg[1]) {
    const piece = await threadMeta(seg[1])
    if (piece) return build(piece)
  }

  // áreas autenticadas (prefixo) — título + noindex
  for (const area of AREAS) {
    if (p === area.prefix || p.startsWith(`${area.prefix}/`)) return build({ ...area, noindex: true, canonical: `${BASE}/${p}` })
  }

  // páginas públicas estáticas
  const stat = STATIC_META[p]
  if (stat) return build(stat)

  // rota desconhecida (deep-link legado, QR, etc.) → default do layout
  return build({})
}
