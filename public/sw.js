/* Carsai Academy — v2.51: Service Worker de push (v2.35) + PWA offline shell (Lote T-1)
   • Push Web (VAPID): recebe push, mostra notificação; clicar abre o link.
   • Offline shell: memoriza as páginas já visitadas (stale-while-revalidate),
     cache-first para ficheiros estáticos imutáveis (_next/static, icons, fonts)
     e serve /offline.html quando a rede falha e não há cópia guardada.
     Sem telemetria. As respostas da API NUNCA são cacheadas (dados vivos).
   v2.72 (Z): caches v2 → v3 — ao actualizar, TODAS as páginas antigas em
   cache são apagadas (limpa conteúdo velho do dispositivo do utilizador).
   v2.128.1: caches v3 → v4 — os caches v3 acumularam HTML e chunks de MUITAS
   versões (os nomes não mudavam desde a v2.72, o «activate» só apaga caches
   com OUTRO nome). HTML velho servido pelo SW referenciava chunks antigos que
   a Vercel já podou → «module factory is not available» (next/dist/compiled/
   buffer exigido por pdf-core) no arranque. A virada de versão força uma
   limpeza total; as navegações deixam de casar com ?query (o match
   ignoreSearch podia devolver o HTML de OUTRO idioma/variante da mesma rota).
   v3.0.0 (rebrand Carsai Academy): caches v4 → v5 — os assets da MARCA
   (logo.png, logo-black.png, icons, og.png) estavam presos na cache v4
   cache-first para sempre: o dispositivo do dono continuava a mostrar o
   logótipo ANTIGO depois do rebrand. Além do bump, os assets da marca agora
   usam stale-while-revalidate (resposta instantânea da cache + actualização
   em segundo-plano) — uma futura mudança de logo propaga-se sozinha,
   sem precisar de novo bump. */

const SHELL_CACHE = 'carsai-shell-v5'
const STATIC_CACHE = 'carsai-static-v5'
const FONT_CACHE = 'carsai-fonts-v1'
const OFFLINE_URL = '/offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SHELL_CACHE)
      await cache.addAll([OFFLINE_URL])
    } catch { /* primeiro carregamento offline falha graciosamente */ }
    self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // limpa caches de versões antigas
    const names = await caches.keys()
    await Promise.all(names.filter((n) => n !== SHELL_CACHE && n !== STATIC_CACHE && n !== FONT_CACHE).map((n) => caches.delete(n)))
    await self.clients.claim()
  })())
})

/* ─── Push (v2.35) ─────────────────────────────────────────── */

self.addEventListener('push', (event) => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch {
    try { payload = { title: 'Carsai Academy', body: event.data ? event.data.text() : '' } } catch { payload = {} }
  }
  const title = String(payload.title || 'Carsai Academy')
  const body = String(payload.body || '')
  const link = String(payload.link || '/')
  const url = link.startsWith('http') ? link : `${self.location.origin}/#/${String(link).replace(/^\//, '')}`
  const options = {
    body,
    icon: `${self.location.origin}/icon-192.png`,
    badge: `${self.location.origin}/icon-192.png`,
    tag: 'carsai-lms-' + Date.now(),
    data: { url },
    vibrate: [80, 40, 80],
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || self.location.origin
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(url).catch(() => {})
          return client.focus()
        }
      }
      return self.clients.openWindow(url)
    }),
  )
})

/* ─── Offline shell (v2.51) ────────────────────────────────── */

const isStaticAsset = (url) =>
  url.pathname.startsWith('/_next/static/') ||
  url.pathname.startsWith('/icons/') ||
  url.pathname === '/manifest.json' ||
  url.pathname === '/icon.svg' ||
  url.pathname === '/icon-192.png' ||
  url.pathname === '/icon-512.png' ||
  url.pathname === '/apple-touch-icon.png' ||
  /\.(woff2?|ttf|css|js|png|jpe?g|webp|svg|gif|ico)$/.test(url.pathname)

/* v3.0.0 rebrand: assets da marca mudam com o tempo → SWR, nunca cache-first.
   NOTA: /icon.svg, /icon-192.png, /icon-512.png e /apple-touch-icon.png
   pertencem TAMBÉM a isStaticAsset; este conjunto é verificado ANTES, por
   isso prevalece o SWR para eles. */
const BRAND_ASSETS = new Set([
  '/logo.png',
  '/logo-black.png',
  '/logo-white.png',
  '/og.png',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/manifest.json',
])

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // v2.158 (DH): fontes do Google (CSS + woff2) — cache-first num cache próprio.
  // No telemóvel eram re-descarregadas a cada visita fria (CSS bloqueante da
  // home); com a cache do SW a 2.ª visita é INSTANTÂNEA e funciona offline.
  const isFontHost = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'
  if (isFontHost) {
    event.respondWith((async () => {
      const cache = await caches.open(FONT_CACHE)
      const cached = await cache.match(req)
      if (cached) return cached
      try {
        const res = await fetch(req)
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone())
        return res
      } catch {
        return cached || Response.error()
      }
    })())
    return
  }
  if (url.origin !== self.location.origin) return
  // dados vivos: nunca cachear (APIs, uploads, health)
  if (url.pathname.startsWith('/api/')) return

  // 0) assets da MARCA — stale-while-revalidate (v3.0.0 rebrand)
  //    Não são imutáveis: mudam quando o logótipo muda. Cache-first eterno
  //    mostrava o logo antigo no dispositivo mesmo depois do rebrand.
  //    Resposta: cache (instantânea) + rede em segundo-plano actualiza a cache.
  if (BRAND_ASSETS.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE)
      const cached = await cache.match(req)
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone())
        return res
      }).catch(() => null)
      // cache presente → devolve já e deixa a rede actualizar em segundo-plano
      if (cached) { event.waitUntil(network); return cached }
      try { return (await network) || Response.error() } catch { return Response.error() }
    })())
    return
  }

  // 1) estáticos imutáveis — cache-first
  if (isStaticAsset(url)) {
    event.respondWith((async () => {
      const cached = await caches.match(req)
      if (cached) return cached
      try {
        const res = await fetch(req)
        if (res && res.ok) {
          const cache = await caches.open(STATIC_CACHE)
          cache.put(req, res.clone())
        }
        return res
      } catch {
        return cached || Response.error()
      }
    })())
    return
  }

  // 2) navegações (HTML da SPA) — stale-while-revalidate + fallback offline
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE)
      // v2.128.1: SEM ignoreSearch — /t/abc?lang=pt e /t/abc?lang=de são HTML
      // diferentes; casar por caminho servia o idioma antigo guardado primeiro.
      const cached = await cache.match(req)
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone())
        return res
      }).catch(() => null)
      try {
        const fresh = await Promise.race([network, new Promise((r) => setTimeout(() => r(null), 3000))])
        if (fresh) return fresh
      } catch { /* segue para cache */ }
      if (cached) return cached
      try { return await network } catch { /* sem rede e sem cópia */ }
      const offline = await cache.match(OFFLINE_URL)
      return offline || Response.error()
    })())
    return
  }

  // 3) restantes recursos same-origin (imagens de BD base64 não, mas thumbs sim) — network-first
  event.respondWith((async () => {
    try {
      const res = await fetch(req)
      if (res && res.ok && (res.headers.get('content-type') || '').startsWith('image/')) {
        const cache = await caches.open(STATIC_CACHE)
        cache.put(req, res.clone())
      }
      return res
    } catch {
      const cached = await caches.match(req)
      return cached || Response.error()
    }
  })())
})
