#!/usr/bin/env node
// Carsai LMS — v2.115: gera public/app-config.json (configuração LOCAL da app)
// ═══════════════════════════════════════════════════════════════════════════
// PT: Pedido do dono — «arquivo para algumas configurações locais… pelo menos
//     Firebase e outros dados que podem ser processados localmente». Este
//     script corre no INÍCIO de cada build (hook prebuild do npm + build de
//     export da app nativa) e cozinha as env NEXT_PUBLIC_* num JSON estático
//     que viaja DENTRO do pacote: na app (Capacitor/Electron) o ficheiro é
//     servido do DISCO — Firebase/Supabase arrancam SEM rede e SEM BD.
//     Resolução em runtime (src/lib/firebase.ts): BD (fb_*) → ESTE ficheiro → env.
//
// ⚠️  SÓ valores PÚBLICOS POR DESIGN entram aqui:
//       • ids web do Firebase (apiKey/projectId/senderId/appId) — identificadores,
//         não segredos (a segurança vive nas regras do Firebase + SHA da app)
//       • URL + chave ANON do Supabase — pública, a proteção é RLS
//       • chave pública VAPID — pública por natureza
//     Segredos (service_role, SMTP, pagamentos, FCM server) NUNCA passam por
//     aqui — vivem só no servidor (env da Vercel / site_settings sensíveis).
//
// EN: Bakes NEXT_PUBLIC_* into a static JSON bundled with the app, so the app
//     boots with Firebase/Supabase config OFFLINE. Public-by-design values only.
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const e = process.env
const cfg = {
  _note: 'Gerado no build por scripts/gen-app-config.mjs — NÃO editar à mão. Valores PÚBLICOS por design (ids Firebase, Supabase anon); segredos nunca entram aqui.',
  generated_at: new Date().toISOString(),
  supabase: {
    url: e.NEXT_PUBLIC_SUPABASE_URL || e.SUPABASE_URL || '',
    anonKey: e.NEXT_PUBLIC_SUPABASE_ANON_KEY || e.SUPABASE_ANON_KEY || '',
    publishableKey: e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_PUBLISHABLE_KEY || '',
  },
  firebase: {
    apiKey: e.NEXT_PUBLIC_FIREBASE_API_KEY || '',
    projectId: e.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    messagingSenderId: e.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: e.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    storageBucket: e.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    vapidKey: e.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '',
  },
}

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '..', 'public', 'app-config.json')
writeFileSync(out, JSON.stringify(cfg, null, 2) + '\n')
const has = (v) => (v ? 'definido' : 'vazio')
console.log(`[app-config] public/app-config.json gerado — supabase.url: ${has(cfg.supabase.url)} · firebase.apiKey: ${has(cfg.firebase.apiKey)}`)
