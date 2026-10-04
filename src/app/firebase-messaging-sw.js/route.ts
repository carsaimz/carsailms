// Carsai LMS — v2.93: Service Worker do FCM (Firebase Cloud Messaging) gerado
// dinamicamente para que as chaves NEXT_PUBLIC_FIREBASE_* (públicas por design)
// sejam injectadas NO SERVIDOR a cada pedido — nada de chaves hard-coded.
// Pedido por src/lib/firebase.ts requestFcmToken() quando o utilizador aceita
// notificações push. Sem chaves configuradas → 404 (o cliente trata).
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const senderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  if (!apiKey || !projectId || !senderId || !appId) {
    return new NextResponse('// Firebase não configurado (NEXT_PUBLIC_FIREBASE_*)\n', {
      status: 404,
      headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
    })
  }
  const js = `/* Carsai LMS — firebase-messaging-sw (gerado dinamicamente, v2.93) */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: ${JSON.stringify(apiKey)},
  projectId: ${JSON.stringify(projectId)},
  messagingSenderId: ${JSON.stringify(senderId)},
  appId: ${JSON.stringify(appId)},
});

try {
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    const title = n.title || 'Carsai LMS';
    const opts = {
      body: n.body || '',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: payload.data || {},
      tag: (payload.data && payload.data.tag) || undefined,
    };
    self.registration.showNotification(title, opts);
  });
} catch (e) {
  // SDK indisponível (browser antigo) — SW continua válido e inofensivo
}
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
`
  return new NextResponse(js, {
    status: 200,
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store',
      'Service-Worker-Allowed': '/',
    },
  })
}
