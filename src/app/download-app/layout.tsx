// Carsai Academy — v2.120.0: METADATA da página de download (regra: «cada página
// com título e descrição» — a página é 'use client', o metadata vive aqui).
// PT: layout server-only só para metadata; EN: server layout for metadata.
import type { Metadata } from 'next'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
const TITLE = 'Descarregar a app Carsai Academy — Android, Windows e Linux'
const DESC =
  'Instala a app oficial da Carsai Academy: APK para Android, instalador e versão portátil para Windows, AppImage e .deb para Linux. Cursos offline, certificados e actualizações automáticas.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${BASE}/download-app` },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: `${BASE}/download-app`,
    siteName: 'Carsai Academy',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Carsai Academy' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: ['/og.png'] },
}

export default function DownloadAppLayout({ children }: { children: React.ReactNode }) {
  return children
}
