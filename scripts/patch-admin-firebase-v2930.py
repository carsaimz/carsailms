#!/usr/bin/env python3
# v2.93.0 — FirebaseSection no admin (estado das chaves em tempo real)
import sys, pathlib

P = pathlib.Path('/home/z/my-project/src/components/views/admin.tsx')
s = P.read_text(encoding='utf-8')
orig = s
ok = True

COMPONENT = '''// v2.93: Firebase PREPARADO (plug-and-play) - estado REAL das chaves no cliente.
// O dono cola as chaves (Vercel env vars / .env.local + redeploy) e o painel
// passa a tudo verde sem novo deploy de codigo. Guia: docs/FIREBASE-GUIA.md.
function FirebaseSection() {
  const { t } = useI18n()
  const st = firebaseEnvStatus()
  const vars: { k: keyof ReturnType<typeof firebaseEnvStatus>; label: string }[] = [
    { k: 'apiKey', label: 'NEXT_PUBLIC_FIREBASE_API_KEY' },
    { k: 'projectId', label: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID' },
    { k: 'messagingSenderId', label: 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID' },
    { k: 'appId', label: 'NEXT_PUBLIC_FIREBASE_APP_ID' },
    { k: 'vapidKey', label: 'NEXT_PUBLIC_FIREBASE_VAPID_KEY' },
  ]
  return (
    <div className="rounded-xl border bg-muted/30 p-4 space-y-3" data-testid="firebase-status">
      <p className="text-sm font-semibold flex items-center gap-1.5"><Flame className="w-4 h-4 text-orange-600" /> {t('ad.fbTitle')}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.fbDesc')}</p>
      <div className="grid gap-1.5">
        {vars.map((v) => (
          <div key={v.k} className="flex items-center justify-between gap-2 rounded-lg border bg-background/60 px-2.5 py-1.5">
            <code className="text-[10px] sm:text-xs truncate" dir="ltr">{v.label}</code>
            <span className={`text-[10px] font-semibold shrink-0 px-1.5 py-0.5 rounded-full ${st[v.k] ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-700 dark:text-amber-500'}`}>
              {st[v.k] ? t('ad.fbOk') : t('ad.fbMissing')}
            </span>
          </div>
        ))}
      </div>
      <details className="rounded-lg border bg-background/60 px-3 py-2.5" data-testid="firebase-steps">
        <summary className="text-xs font-semibold cursor-pointer select-none">{t('ad.fbStepsTitle')}</summary>
        <ol className="mt-2 space-y-1.5">
          {(['fbStep1', 'fbStep2', 'fbStep3', 'fbStep4'] as const).map((k, i) => (
            <li key={k} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <span className="w-4 h-4 rounded bg-orange-500/10 text-orange-600 text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{t(`ad.${k}`)}</span>
            </li>
          ))}
        </ol>
        <p className="text-[11px] text-amber-600 dark:text-amber-500 mt-2 leading-relaxed">{t('ad.fbNote')}</p>
      </details>
    </div>
  )
}

'''

def repl(name, old, new):
    global s, ok
    if new in s:
        print(f'SKIP {name}')
        return
    if old not in s:
        print(f'FAIL {name}')
        ok = False
        return
    s = s.replace(old, new, 1)
    print(f'OK   {name}')

# 1) import do lib firebase (a seguir ao import do sonner) — âncora ASCII estável
if 'firebaseEnvStatus' in s:
    print('SKIP import (já presente)')
else:
    repl('import firebaseEnvStatus',
         "import { toast } from 'sonner'",
         "import { toast } from 'sonner'\nimport { firebaseEnvStatus } from '@/lib/firebase'")

# 2) componente antes de DiscordBotSection
repl('FirebaseSection component',
     'function DiscordBotSection(',
     COMPONENT + 'function DiscordBotSection(')

# 3) render depois do DiscordBotSection
repl('render FirebaseSection',
     '''            {/* v2.85: bot integrado — comandos /lms respondem directamente do site */}
            <DiscordBotSection form={form} upd={upd} siteUrl={siteUrl} />''',
     '''            {/* v2.85: bot integrado — comandos /lms respondem directamente do site */}
            <DiscordBotSection form={form} upd={upd} siteUrl={siteUrl} />
            {/* v2.93: Firebase pronto a activar — colar as chaves e fica verde */}
            <FirebaseSection />''')

if not ok:
    print('ABORTADO — nada gravado')
    sys.exit(1)
if s != orig:
    P.write_text(s, encoding='utf-8')
    print('Gravado admin.tsx')
else:
    print('Sem alterações')
