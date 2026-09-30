import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import NativeBridge from "@/components/native-bridge";
import AnalyticsScripts from "@/components/analytics-scripts";
import SwRegister from "@/components/sw-register"; // v2.51: offline shell + push em todas as páginas
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Aplica o tema guardado antes da hidratação (evita flash de tema errado) */
const themeInit = `(function(){try{var m=localStorage.getItem('carsai_theme_mode')||'system';var a=localStorage.getItem('carsai_theme_accent');var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;if(d){e.classList.add('dark');e.style.colorScheme='dark'}if(a&&a!=='carsai'){e.setAttribute('data-theme',a)}}catch(_){}})()`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://carsailms.vercel.app"),
  title: "Carsai LMS — Aprende hoje, lidera amanhã",
  description:
    "Plataforma de formação online da Carsai Mozambique. Cursos em programação, marketing, negócios e mais, com certificado e pagamentos locais (M-Pesa, e-Mola, M-Kesh).",
  keywords: ["Carsai", "LMS", "cursos online", "Moçambique", "formação"],
  authors: [{ name: "Carsai Mozambique" }],
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Carsai LMS",
    description: "Aprende hoje, lidera amanhã — plataforma de formação online da Carsai Mozambique",
    siteName: "Carsai LMS",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Carsai LMS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carsai LMS",
    description: "Aprende hoje, lidera amanhã — plataforma de formação online da Carsai Mozambique",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // v2.70: permite env(safe-area-inset-*) — a app Android (edge-to-edge) e o
  // iPhone (notch/PWA) reportam os insets reais e o cabeçalho nunca fica
  // escondido atrás da barra de estado
  viewportFit: "cover",
};

/** JSON-LD institucional (SEO) */
const jsonLdOrg = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Carsai Mozambique',
  url: 'https://carsailms.vercel.app',
  logo: 'https://carsailms.vercel.app/icon-512.png',
  sameAs: [
    'https://facebook.com/carsaimz',
    'https://instagram.com/carsaimz',
    'https://youtube.com/@carsaimz',
    'https://github.com/carsaimz',
    'https://linkedin.com/company/carsaimz',
    'https://x.com/carsaimz',
    'https://tiktok.com/@carsaimz',
    'https://t.me/carsaimz',
  ],
}
const jsonLdSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Carsai LMS',
  url: 'https://carsailms.vercel.app',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://carsailms.vercel.app/courses?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // v2.27: bundle da app nativa — cordova.js (plugins) + ponte nativa
  const isAppBundle = process.env.NEXT_PUBLIC_APP_BUNDLE === "1";
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSite) }} />
      </head>
      <body className="antialiased bg-background text-foreground min-h-screen">
        <ThemeProvider>
          {children}
          {isAppBundle ? <NativeBridge /> : null}
          {isAppBundle ? <Script src="cordova.js" strategy="beforeInteractive" /> : null}
          {/* v2.44: scripts de terceiros (GA/Google Tag/Firebase…) definidos pelo admin */}
          <AnalyticsScripts />
          {!isAppBundle ? <SwRegister /> : null}
          <Toaster />
          <Sonner position="top-right" richColors closeButton />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
