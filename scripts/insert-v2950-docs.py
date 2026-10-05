#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.95.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.94.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.95.0] — {today}

### Added / Improved
- Firebase configuration now lives in the DATABASE (owner request: «VAPID and other things we'll put via database»): new fields in Admin → Settings → Discord/Firebase (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket) are saved to site_settings with the regular Save button and work WITHOUT redeploy; the NEXT_PUBLIC_FIREBASE_* env vars remain as per-field fallback — new src/lib/firebase.ts resolver (BD first, env after) shared by the client SDK and the dynamic /firebase-messaging-sw.js
- FCM legacy server key also read from the database (site_settings.push_fcm_key — stays in the SENSITIVE list, never leaves the server) with FCM_SERVER_KEY env fallback (src/lib/push-send.ts); the VAPID web-push pair was already DB-based since v2.35
- Social login is now GENERIC (owner request: «social login via Supabase third-party OAuth, only when activated»): /api/auth?providers=1 returns EVERY provider activated in the Supabase console and the auth page renders a button for each automatically — Google, GitHub, Facebook, Apple, Microsoft, Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS, Figma (closed safe-list; unknown keys never pass). Activate in Supabase → button appears; deactivate → disappears; zero deploys. The callback flows (web fragment → /api/auth action=oauth; native InAppBrowser bridge) were already provider-agnostic
- google-services.json committed to the repo root (project carsai-lms — apps com.carsailms + com.carsaimz.lms); cap-android-patch.mjs copies it into the Android build and wires the google-services Gradle plugin (4.4.2) ONLY when the APK applicationId matches a package in the JSON (idempotent, defensive) — native FCM is now plug-and-play for the next APK
- Admin Firebase panel rewritten: inputs for all 6 database fields, per-field origin badges (DB / env / missing) and an honest note that the WEB App ID comes from a Web app in the Firebase console (google-services.json only carries Android apps)
- i18n: 11 new keys ×8 languages (au.ssoWith + ad.fbFApi/fbFProject/fbFSender/fbFApp/fbFVapid/fbFBucket/fbViaDb/fbViaEnv/fbWebNote/fbDbHint) — audit clean: 2,649 keys, 0 missing

"""

CHANGELOG_PT = """## [v2.95.0] — {today}

### Adicionado / Melhorado
- A configuração Firebase passa a viver na BASE DE DADOS (pedido do dono: «Vapid e outras coisas vamos botar via banco de dados»): novos campos em Admin → Definições → Discord/Firebase (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket) gravam no site_settings com o botão Guardar habitual e funcionam SEM redeploy; as env vars NEXT_PUBLIC_FIREBASE_* continuam como fallback campo a campo — novo resolvedor em src/lib/firebase.ts (BD primeiro, env depois) partilhado pelo SDK cliente e pelo /firebase-messaging-sw.js dinâmico
- A chave de servidor FCM legada também vem da base de dados (site_settings.push_fcm_key — continua na lista SENSITIVE, nunca sai do servidor) com fallback para a env FCM_SERVER_KEY (src/lib/push-send.ts); o par VAPID do Web Push já vinha da BD desde a v2.35
- O login social fica GENÉRICO (pedido do dono: «login social via Supabase third-party OAuth, só quando activados»): o /api/auth?providers=1 devolve TODOS os providers activados na consola Supabase e a página de autenticação desenha um botão para cada, sozinho — Google, GitHub, Facebook, Apple, Microsoft, Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS, Figma (lista fechada; chaves desconhecidas nunca passam). Activar no Supabase → o botão aparece; desactivar → desaparece; zero deploys. Os fluxos de retorno (fragmento web → /api/auth action=oauth; ponte InAppBrowser na app) já eram agnósticos de provider
- google-services.json no raiz do repo (projecto carsai-lms — apps com.carsailms + com.carsaimz.lms); o cap-android-patch.mjs copia-o para o build Android e liga o plugin Gradle google-services (4.4.2) SÓ quando o applicationId do APK existe no JSON (idempotente e defensivo) — o FCM nativo fica plug-and-play no próximo APK
- Painel Firebase do admin reescrito: inputs para os 6 campos da BD, badges de origem por campo (BD / env / em falta) e uma nota honesta: o App ID WEB vem de uma app Web na consola Firebase (o google-services.json só traz apps Android)
- i18n: 11 chaves novas ×8 idiomas (au.ssoWith + ad.fbFApi/fbFProject/fbFSender/fbFApp/fbFVapid/fbFBucket/fbViaDb/fbViaEnv/fbWebNote/fbDbHint) — auditoria limpa: 2 649 chaves, 0 em falta

"""

ROADMAP_EN = """### v2.95.0 — {today}
- [x] Firebase web config in the DATABASE (site_settings.fb_*): admin inputs + origin badges (DB/env/missing), works without redeploy, env fallback per field; shared resolver for SDK client + messaging SW
- [x] FCM server key from the DB too (push_fcm_key, secret, never leaves the server) with FCM_SERVER_KEY fallback
- [x] Generic social login: every provider activated in Supabase gets a button automatically (closed safe-list of 15; nothing to deploy)
- [x] google-services.json in the repo (carsai-lms, com.carsailms + com.carsaimz.lms) + google-services Gradle plugin wired by cap-android-patch.mjs when the package matches
- [x] 11 i18n keys ×8 languages (au.ssoWith + ad.fb*), audit 0 missing

"""

ROADMAP_PT = """### v2.95.0 — {today}
- [x] Configuração web do Firebase na BASE DE DADOS (site_settings.fb_*): inputs no admin + badges de origem (BD/env/em falta), funciona sem redeploy, fallback por campo nas env; resolvedor partilhado pelo SDK cliente e pelo SW de mensagens
- [x] Chave de servidor FCM também da BD (push_fcm_key, segredo, nunca sai do servidor) com fallback FCM_SERVER_KEY
- [x] Login social genérico: cada provider activado no Supabase ganha botão sozinho (lista fechada de 15; nada para deployar)
- [x] google-services.json no repo (carsai-lms, com.carsailms + com.carsaimz.lms) + plugin Gradle google-services ligado pelo cap-android-patch.mjs quando o pacote coincide
- [x] 11 chaves i18n ×8 idiomas (au.ssoWith + ad.fb*), auditoria 0 em falta

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.94.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.94.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.94.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.94.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.95.0' in s:
        print(f'SKIP {path} (v2.95.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.95.0' if ok else '\n❌ falhou')
