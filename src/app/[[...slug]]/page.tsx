// Carsai LMS — rota catch-all opcional: serve TODAS as URLs reais (/courses,
// /admin, /student/..., ...) sem quebrar as rotas específicas /c/[slug] (Next
// dá prioridade às rotas estáticas/dinâmicas).
// v2.120.0: METADATA DINÂMICA (regra: «imagem OG dinâmico: se for URL de curso
// (ou post), mostrar imagem/thumbnail e descrição, cada página com título e
// descrição, incluindo áreas autenticadas») — generateMetadata resolve curso/
// post/trilha/perfil/tópico REAIS do banco e títulos próprios para todas as
// páginas (áreas autenticadas ficam noindex). Ver src/lib/route-meta.ts.
import type { Metadata } from 'next'
import AppRoot from '@/components/app-root'
import { resolveRouteMetadata } from '@/lib/route-meta'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const q: Record<string, string> = {}
  for (const [k, v] of Object.entries(sp || {})) if (typeof v === 'string') q[k] = v
  try {
    return await resolveRouteMetadata((slug || []).join('/'), q)
  } catch {
    return {}
  }
}

export default function Page() {
  return <AppRoot />
}
