// Carsai Academy — v2.93: Service Worker do FCM (Firebase Cloud Messaging) gerado
// dinamicamente para que as chaves (públicas por design) sejam injectadas NO
// SERVIDOR a cada pedido — nada de chaves hard-coded.
// v2.95: as chaves podem vir da BASE DE DADOS (site_settings.fb_*, coladas no
// Admin → Definições — Requisito: «via banco de dados») com fallback para
// as NEXT_PUBLIC_FIREBASE_*. Pedido por src/lib/firebase.ts requestFcmToken()
// quando o utilizador aceita notificações push. Sem chaves configuradas → 404.
import { NextResponse } from 'next/server'
import { db } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

/** Config efectiva: site_settings.fb_* primeiro, env como fallback. */
async function resolveCfg(): Promise<Record<string, string>> {
  const env = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    senderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  }
  try {
    const s = await db().from('site_settings').select('key, value').in('key', ['fb_apikey', 'fb_project_id', 'fb_sender_id', 'fb_app_id'])
    const m: Record<string, string> = {}
    for (const row of ((s.data || []) as { key: string; value: unknown }[])) m[row.key] = String(row.value ?? '').trim()
    return {
      apiKey: m.fb_apikey || env.apiKey,
      projectId: m.fb_project_id || env.projectId,
      senderId: m.fb_sender_id || env.senderId,
      appId: m.fb_app_id || env.appId,
    }
  } catch { /* BD indisponível → env */ }
  return env
}

export async function GET() {
  const cfg = await resolveCfg()
  if (!cfg.apiKey || !cfg.projectId || !cfg.senderId || !cfg.appId) {
    return new NextResponse('// Firebase não configurado (BD fb_* ou NEXT_PUBLIC_FIREBASE_*)\n', {
      status: 404,
      headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
    })
  }
  const apiKey = cfg.apiKey
  const projectId = cfg.projectId
  const senderId = cfg.senderId
  const appId = cfg.appId
  const js = `/* Carsai Academy — firebase-messaging-sw (gerado dinamicamente, v2.95) */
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
    const title = n.title || 'Carsai Academy';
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
