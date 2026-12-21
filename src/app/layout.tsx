import type { Metadata, Viewport } from "next";
import "@/ui/styles.css";
import NativeBridge from "@/platform/native-bridge";
import AnalyticsScripts from "@/platform/analytics-scripts";
import AdsNetworkScripts from "@/platform/ads-network-scripts"; // redes de monetização (nunca premium/admin)
import SwRegister from "@/platform/sw-register"; // offline shell + push em todas as páginas
import { Toaster } from "sonner";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { db } from "@/lib/server-db";
import { headTagsFromHtml } from "@/lib/head-tags";
import { connection } from "next/server";

/** Inicialização mínima: modo leve (performance) respeitado antes da hidratação.
 *  Tema: claro/escuro/systema (carsai_theme) aplicado ANTES do primeiro paint —
 *  sem flash de página branca no escuro. */
const bootInit = `(function(){try{
if(localStorage.getItem('carsai_lite_mode')==='1'){document.documentElement.classList.add('lite')}
var t=null;try{t=localStorage.getItem('carsai_theme')}catch(_){}
if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}
document.documentElement.setAttribute('data-theme',t);
} catch(_){document.documentElement.setAttribute('data-theme','light')}})()`;

/** Polyfill MINÚSCULO de ResizeObserver (ES5) — WebViews Android antigos sem
 *  ResizeObserver rebentavam os gráficos; sondagem por interval só com alvos. */
const roPolyfill = `(function(){
if(typeof window==='undefined'||window.ResizeObserver)return;
function RO(cb){this._cb=cb;this._m=new Map();this._t=null;this._s=false}
RO.prototype._fire=function(force){var self=this;var es=[];this._m.forEach(function(p,el){
var r=el.getBoundingClientRect();
if(force||Math.abs(r.width-p.w)>0.5||Math.abs(r.height-p.h)>0.5){p.w=r.width;p.h=r.height;this._m.set(el,p);
es.push({target:el,contentRect:{width:r.width,height:r.height,top:r.top,left:r.left,bottom:r.bottom,right:r.right,x:r.left,y:r.top}})}},this);
if(es.length&&typeof this._cb==='function'){try{this._cb(es,this)}catch(_){}}};
RO.prototype._loop=function(){var self=this;this._t=setTimeout(function(){self._fire();self._loop()},250)};
RO.prototype.observe=function(el){if(!el||this._m.has(el))return;
var r={w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height};this._m.set(el,r);
if(!this._s){this._s=true;var self=this;setTimeout(function(){self._fire(true)},60);this._loop()}};
RO.prototype.unobserve=function(el){this._m.delete(el)};
RO.prototype.disconnect=function(){this._m.clear()};
window.ResizeObserver=RO})();`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://carsailms.vercel.app"),
  title: "Carsai LMS — Aprende hoje, lidera amanhã",
  description:
    "A escola digital da Carsai Mozambique: formação online com certificado para Moçambique, a comunidade PALOP e o mundo — no navegador e na aplicação Android.",
  keywords: ["Carsai", "Carsai LMS", "cursos online", "Moçambique", "PALOP", "formação", "educação digital"],
  authors: [{ name: "Carsai Mozambique" }],
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Carsai LMS",
    description: "A escola digital da Carsai Mozambique — de Moçambique para a comunidade PALOP e o mundo",
    siteName: "Carsai LMS",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Carsai LMS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carsai LMS",
    description: "A escola digital da Carsai Mozambique — de Moçambique para a comunidade PALOP e o mundo",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F3EC" },
    { media: "(prefers-color-scheme: dark)", color: "#171410" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // tags de verificação do admin servidas SERVER-SIDE (crawlers não executam JS)
  if (process.env.NEXT_PUBLIC_APP_BUNDLE !== "1") await connection();
  let adminHeadTags: React.ReactNode[] = [];
  try {
    const { data } = await db()
      .from("site_settings")
      .select("key,value")
      .in("key", ["custom_head_html", "ads_network_head_html", "ads_html_tags"]);
    for (const row of (data || []) as { key: string; value: unknown }[]) {
      const prefix = row.key === "ads_network_head_html" ? "ads" : row.key === "ads_html_tags" ? "ah" : "an";
      adminHeadTags = adminHeadTags.concat(headTagsFromHtml(row.value, prefix));
    }
  } catch { /* head do admin é best-effort */ }
  const isAppBundle = process.env.NEXT_PUBLIC_APP_BUNDLE === "1";
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <Script id="carsai-boot-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: bootInit }} />
        <Script id="carsai-ro-polyfill" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: roPolyfill }} />
        <Script id="ld-org" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }} />
        <Script id="ld-site" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSite) }} />
        <link rel="alternate" type="application/rss+xml" title="RSS" href="/feed.xml" />
        {adminHeadTags}
      </head>
      <body>
        {children}
        {isAppBundle ? <NativeBridge /> : null}
        {isAppBundle ? <Script src="cordova.js" strategy="beforeInteractive" /> : null}
        <AnalyticsScripts />
        <AdsNetworkScripts />
        {!isAppBundle ? <SwRegister /> : null}
        <Toaster
          position="top-right"
          offset={{
            top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
            right: 'calc(env(safe-area-inset-right, 0px) + 16px)',
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            left: 'calc(env(safe-area-inset-left, 0px) + 16px)',
          }}
        />
        <SpeedInsights />
      </body>
    </html>
  );
}
