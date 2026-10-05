#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.95.0: actualiza docs/FIREBASE-GUIA.md + docs/FIREBASE-GUIDE.md
# com a novidade central: as chaves agora vivem NA BASE DE DADOS (Admin →
# Definições), social login é automático via Supabase e o google-services.json
# está no repo. Idempotente: SKIP se «v2.95» já existir no ficheiro.
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GUIA_PT = """

## Novidade v2.95 — chaves na base de dados (sem redeploy)

O dono pediu: «VAPID e outras coisas vamos botar via banco de dados». Feito:

1. **Onde colar agora:** Admin → Definições → separador Discord/Firebase →
   secção Firebase. São 6 campos (`fb_apikey`, `fb_project_id`, `fb_sender_id`,
   `fb_app_id`, `fb_vapid`, `fb_storage_bucket`). Clica **Guardar** e fica a
   funcionar de imediato — **sem redeploy**.
2. **Continua a funcionar por env:** qualquer campo vazio na BD cai na
   `NEXT_PUBLIC_FIREBASE_*` correspondente (campo a campo). Podes misturar:
   p.ex. tudo na BD e o VAPID por env, ou o contrário.
3. **Segurança:** as chaves web do Firebase são PÚBLICAS por natureza
   (identificadores, não segredos) — por isso podem ir para a BD e chegar ao
   navegador. O que NÃO vai para o navegador: `push_fcm_key` (chave de servidor
   FCM) e o par `push_vapid_private` — esses continuam na lista de segredos do
   servidor e também aceitam BD (o admin grava-os nas Definições; o servidor
   lê-los-á sozinho).
4. **Onde buscar cada valor** (consola Firebase → Project settings):
   - API key, Project ID, Sender ID: separador **General**.
   - App ID: cuidado — o `google-services.json` traz só os **App ID Android**
     (`…:android:…`). Para o push no navegador precisas do App ID de uma **app
     Web**: na mesma página, carrega no ícone **Web (`</>`)** para registar
     `carsai-lms` web e copiar o `appId…:web:…`.
   - VAPID: **Cloud Messaging** → **Web Push certificates** → gera/copiar a
     chave pública (par `BB…`).
5. **APK:** o `google-services.json` (projecto `carsai-lms`, apps
   `com.carsailms` + `com.carsaimz.lms`) está agora no **raiz do repo**; o
   `cap-android-patch.mjs` copia-o para o build e liga o plugin Gradle
   `google-services` 4.4.2 quando o `applicationId` coincide — FCM nativo
   plug-and-play num futuro @capacitor-firebase/messaging.
6. **Login social = Supabase third-party OAuth** (decisão do dono: «só quando
   activados»). Não há nada para configurar no Carsai: activa o provedor na
   consola **Supabase** (Authentication → Providers) e o botão aparece sozinho
   na página de autenticação (Google, GitHub, Facebook, Apple, Microsoft,
   Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS,
   Figma). Desactivar → o botão desaparece. O retorno (fragmento `#access_token`
   → `/api/auth action=oauth`) já existia desde a v2.20 e é agnóstico.

## Perguntas rápidas
"""

GUIDE_EN = """

## What's new in v2.95 — keys in the database (no redeploy)

The owner asked: «VAPID and other things we'll put via database». Done:

1. **Where to paste now:** Admin → Settings → Discord/Firebase tab →
   Firebase section. Six fields (`fb_apikey`, `fb_project_id`, `fb_sender_id`,
   `fb_app_id`, `fb_vapid`, `fb_storage_bucket`). Click **Save** and it works
   immediately — **no redeploy needed**.
2. **Env still works:** any empty DB field falls back to the matching
   `NEXT_PUBLIC_FIREBASE_*` (field by field). You can mix: everything in the DB
   and VAPID via env, or the other way around.
3. **Security:** Firebase web keys are PUBLIC by design (identifiers, not
   secrets) — that's why they can live in the DB and reach the browser. What
   never reaches the browser: `push_fcm_key` (FCM server key) and the
   `push_vapid_private` pair — both stay on the server secret list and also
   accept DB values (the admin saves them in Settings; the server picks them up).
4. **Where each value comes from** (Firebase console → Project settings):
   - API key, Project ID, Sender ID: **General** tab.
   - App ID: careful — `google-services.json` only carries **Android App IDs**
     (`…:android:…`). For browser push you need the App ID of a **Web app**:
     on the same page click the **Web (`</>`)** icon to register the web app
     and copy the `appId…:web:…`.
   - VAPID: **Cloud Messaging** → **Web Push certificates** → generate/copy
     the public key (`BB…` pair).
5. **APK:** `google-services.json` (project `carsai-lms`, apps `com.carsailms`
   + `com.carsaimz.lms`) is now at the **repo root**; `cap-android-patch.mjs`
   copies it into the build and wires the `google-services` Gradle plugin
   (4.4.2) whenever the `applicationId` matches — native FCM becomes
   plug-and-play for a future @capacitor-firebase/messaging.
6. **Social login = Supabase third-party OAuth** (owner decision: «only when
   activated»). Nothing to configure on the Carsai side: enable the provider in
   the **Supabase** console (Authentication → Providers) and its button shows
   up on the auth page by itself (Google, GitHub, Facebook, Apple, Microsoft,
   Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS,
   Figma). Disable → the button disappears. The callback (token fragment →
   `/api/auth action=oauth`) has existed since v2.20 and is provider-agnostic.

## Quick questions
"""

JOBS = [
    ('docs/FIREBASE-GUIA.md', '## Perguntas rápidas', GUIA_PT),
    ('docs/FIREBASE-GUIDE.md', '## Quick questions', GUIDE_EN),
]

ok = True
for path, anchor, block in JOBS:
    full = os.path.join(ROOT, path)
    s = open(full, encoding='utf-8').read()
    if 'v2.95' in s:
        print(f'SKIP {path} (v2.95 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block, 1)
    open(full, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ guias Firebase v2.95' if ok else '\n❌ falhou')
