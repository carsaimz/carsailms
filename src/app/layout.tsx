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

/** Aplica o tema guardado antes da hidratação (evita flash de tema errado).
 *  v2.80.0: fontes PERSONALIZADAS — se a escolha não for integrada, o nome vem
 *  do registo carsai_custom_fonts (a pilha inline é aplicada até o
 *  ThemeProvider re-aplicar tudo após o @font-face sair da IndexedDB). */
const themeInit = `(function(){try{
var m=localStorage.getItem('carsai_theme_mode')||'system';
var a=localStorage.getItem('carsai_theme_accent');
var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
var e=document.documentElement;
if(d){e.classList.add('dark');e.style.colorScheme='dark'}
if(a&&a!=='carsai'){e.setAttribute('data-theme',a)}
var l=localStorage.getItem('carsai_theme_look');
if(l&&l!=='classic'){e.setAttribute('data-look',l)}
var B={inter:1,roboto:1,poppins:1,montserrat:1,nunito:1,opensans:1,merriweather:1,lora:1,firacode:1,jetbrains:1,robotomono:1};
function pick(id){var R;try{R=JSON.parse(localStorage.getItem('carsai_custom_fonts')||'[]')}catch(_){return null}
for(var i=0;i<R.length;i++){if(R[i].id===id)return R[i]}return null}
function stack(cf){return "'"+String(cf.name).replace(/'/g,'')+"', ui-sans-serif, system-ui, sans-serif"}
var f=localStorage.getItem('carsai_theme_font');
if(f&&f!=='default'){if(B[f]){e.setAttribute('data-font',f)}else{var cf=pick(f);e.removeAttribute('data-font');if(cf){e.style.setProperty('--font-app',stack(cf))}}}
var ef=localStorage.getItem('carsai_editor_font');
if(ef&&ef!=='default'){if(B[ef]){e.setAttribute('data-editor-font',ef)}else{var cf2=pick(ef);e.setAttribute('data-editor-font','custom');if(cf2){e.style.setProperty('--font-editor-custom',stack(cf2))}}}
}catch(_){}})()`;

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
  // v2.79.0: fontes da tela «Personalizar aparência» — carregadas de uma vez só (display=swap;
  // quando o visitante não escolhe nenhuma, a pilha do sistema continua a ser usada)
  // v2.80.0: +3 fontes mono do bundle do xcoder (Fira Code, JetBrains Mono, Roboto Mono)
  const fontsHref = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Merriweather:wght@400;700&family=Lora:wght@400;500;600;700&family=Fira+Code:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600;700&display=swap";
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <Script id="carsai-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={fontsHref} />
        <Script id="ld-org" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }} />
        <Script id="ld-site" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSite) }} />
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
