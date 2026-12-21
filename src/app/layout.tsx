import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import NativeBridge from "@/components/native-bridge";
import AnalyticsScripts from "@/components/analytics-scripts";
import AdsNetworkScripts from "@/components/ads-network-scripts"; // v2.134: redes de monetização (nunca a premium/admin)
import SwRegister from "@/components/sw-register"; // v2.51: offline shell + push em todas as páginas
import { FontsLink } from "@/components/layout/fonts-link"; // v2.158 (DC): fontes não-bloqueantes
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { db } from "@/lib/server-db";
import { headTagsFromHtml } from "@/lib/head-tags";
import { connection } from "next/server";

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
if(localStorage.getItem('carsai_lite_mode')==='1'){e.classList.add('lite')}
if(a&&a!=='carsai'){e.setAttribute('data-theme',a)}
var l=localStorage.getItem('carsai_theme_look');
if(l&&l!=='classic'){e.setAttribute('data-look',l)}
var B={inter:1,roboto:1,poppins:1,montserrat:1,nunito:1,opensans:1,merriweather:1,lora:1,fraunces:1,firacode:1,jetbrains:1,robotomono:1};
function pick(id){var R;try{R=JSON.parse(localStorage.getItem('carsai_custom_fonts')||'[]')}catch(_){return null}
for(var i=0;i<R.length;i++){if(R[i].id===id)return R[i]}return null}
function stack(cf){return "'"+String(cf.name).replace(/'/g,'')+"', ui-sans-serif, system-ui, sans-serif"}
var f=localStorage.getItem('carsai_theme_font');
if(f&&f!=='default'){if(B[f]){e.setAttribute('data-font',f)}else{var cf=pick(f);e.removeAttribute('data-font');if(cf){e.style.setProperty('--font-app',stack(cf))}}}
var ef=localStorage.getItem('carsai_editor_font');
if(ef&&ef!=='default'){if(B[ef]){e.setAttribute('data-editor-font',ef)}else{var cf2=pick(ef);e.setAttribute('data-editor-font','custom');if(cf2){e.style.setProperty('--font-editor-custom',stack(cf2))}}}
}catch(_){}})()`;

/** v2.87.1: polyfill MINÚSCULO de ResizeObserver (ES5, só instala se faltar).
 *  WebViews Android antigos (Chrome < 64) não têm ResizeObserver e o
 *  ResponsiveContainer do recharts faz `new ResizeObserver(...)` SEM guarda —
 *  o useEffect lançava e os gráficos do admin morriam silenciosamente. A
 *  sondagem por interval corre apenas enquanto houver elementos observados. */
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
var r=el.getBoundingClientRect();this._m.set(el,{w:r.width,h:r.height});
if(!this._s){this._s=true;var self=this;setTimeout(function(){self._fire(true)},60);this._loop()}};
RO.prototype.unobserve=function(el){this._m.delete(el)};
RO.prototype.disconnect=function(){this._m.clear()};
window.ResizeObserver=RO})();`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://carsailms.vercel.app"),
  title: "Carsai LMS — Aprende hoje, lidera amanhã",
  description:
    "A escola digital da Carsai Mozambique: formação online com certificado para Moçambique, a comunidade PALOP e o mundo — no navegador e na aplicação Android.",
  keywords: ["Carsai", "LMS", "cursos online", "Moçambique", "PALOP", "formação", "educação digital"],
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

// v2.134: o layout lê site_settings a cada pedido no SITE (tags de verificação
// do admin têm de sair no HTML — crawlers não executam JS). `connection()`
// torna as páginas dinâmicas no deploy web sem a config `dynamic`, que quebraria
// o export estático do bundle nativo (NEXT_PUBLIC_APP_BUNDLE=1 salta aqui e
// o export prerrenderiza com head vazio — a app não precisa das tags).
export const viewport: Viewport = {
  themeColor: "#c4162f",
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // v2.134: tags de verificação (Monetag, AdSense, Search Console…) servidas
  // SERVER-SIDE — crawlers não executam JavaScript. connection() garante
  // pedido-a-pedido no site; no bundle nativo o salto permite o export estático.
  if (process.env.NEXT_PUBLIC_APP_BUNDLE !== "1") await connection();
  let adminHeadTags: React.ReactNode[] = [];
  // v2.135: ads_html_tags entra na mesma lista — tags HTML de monetização
  // adicionais do admin também são servidas no HTML bruto (crawlers incluem
  // as de verificação); os <script> de TODOS estes snippets continuam a ser
  // executados no cliente por AdsNetworkScripts (nunca a premium/admin).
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
  // v2.27: bundle da app nativa — cordova.js (plugins) + ponte nativa
  const isAppBundle = process.env.NEXT_PUBLIC_APP_BUNDLE === "1";
  // v2.79.0: fontes da tela «Personalizar aparência» — carregadas de uma vez só (display=swap;
  // quando o visitante não escolhe nenhuma, a pilha do sistema continua a ser usada)
  // v2.80.0: +3 fontes mono do bundle do xcoder (Fira Code, JetBrains Mono, Roboto Mono)
  const fontsHref = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700;9..144,900&family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Merriweather:wght@400;700&family=Lora:wght@400;500;600;700&family=Fira+Code:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600;700&display=swap";
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <Script id="carsai-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} />
        <Script id="carsai-ro-polyfill" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: roPolyfill }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* v2.158 (DC): folha das 11 famílias NÃO bloqueia o primeiro paint no
            telemóvel (preload + media=print → all quando chega; noscript fallback) */}
        <FontsLink href={fontsHref} />
        <Script id="ld-org" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }} />
        <Script id="ld-site" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSite) }} />
        {/* v2.136 (AD): feed RSS do blog descoberto pelos leitores/motores */}
        <link rel="alternate" type="application/rss+xml" title="RSS" href="/feed.xml" />
        {/* v2.134: meta/link de verificação do admin — servidos no HTML bruto */}
        {adminHeadTags}
      </head>
      <body className="antialiased bg-background text-foreground min-h-screen">
        <ThemeProvider>
          {children}
          {isAppBundle ? <NativeBridge /> : null}
          {isAppBundle ? <Script src="cordova.js" strategy="beforeInteractive" /> : null}
          {/* v2.44: scripts de terceiros (GA/Google Tag/Firebase…) definidos pelo admin */}
          <AnalyticsScripts />
          {/* v2.134: scripts das redes de monetização — nunca a premium (VIP) nem admin */}
          <AdsNetworkScripts />
          {!isAppBundle ? <SwRegister /> : null}
          <Toaster />
          {/* v2.93: toasts NUNCA cortados por cima — as margens respeitam a
              safe-area (barra de estado edge-to-edge da app Android / notch do
              iPhone). Antes o offset fixo deixava o topo do toast atrás da
              barra de estado no APK. */}
          <Sonner
            position="top-right"
            richColors
            closeButton
            offset={{
              top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
              right: 'calc(env(safe-area-inset-right, 0px) + 16px)',
              bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
              left: 'calc(env(safe-area-inset-left, 0px) + 16px)',
            }}
            mobileOffset={{
              top: 'calc(env(safe-area-inset-top, 0px) + 12px)',
              right: 'calc(env(safe-area-inset-right, 0px) + 12px)',
              bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
              left: 'calc(env(safe-area-inset-left, 0px) + 12px)',
            }}
          />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
