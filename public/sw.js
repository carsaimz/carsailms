/* Carsai LMS — v2.35: Service Worker de notificações push (Web Push / VAPID)
   Recebe eventos de push e mostra a notificação do sistema; clicar abre o link
   anexado (ou a app). Sem telemetria, sem cache de páginas. */

self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch {
    try { payload = { title: 'Carsai LMS', body: event.data ? event.data.text() : '' } } catch { payload = {} }
  }
  const title = String(payload.title || 'Carsai LMS')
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
