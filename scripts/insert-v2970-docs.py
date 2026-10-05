#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.97.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.96.1,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.97.0] — {today}

### Added / Improved
- PUSH IS NOW CONFIGURABLE IN 2 CLICKS — owner asked «why does notifications say push not configured?»: the answer was that the SERVER-side keys were never pasted (the google-services.json only teaches the APP to RECEIVE; the server needs its own keys to SEND) AND the push settings block was buried in the middle of the huge "Overview" tab since v2.35. The whole push block (VAPID public/private + one-click generator + FCM key) MOVED into the Firebase tab — one obvious home for everything push
- FCM HTTP v1 (service account) added — the CURRENT Google path for new projects (the legacy server-key API is shut off for projects like carsai-lms): paste the service-account JSON in the Firebase tab and native-app push tokens (push_tokens provider=fcm) receive real push via https://fcm.googleapis.com/v1/projects/<id>/messages:send, authenticated with a JWT RS256 signed in-process (node:crypto, no new dependencies) with an OAuth2 access-token cache (1 h)
- Status/hints fixed: the notifications composer now considers push "configured" when VAPID public OR service account OR legacy key exists (previously only the legacy key counted); sending order is VAPID (browsers) + service account v1 (Android), legacy key as fallback
- fcm_service_account stored in site_settings, added to the SENSITIVE list (contains a private key — never leaves the server, admins only)
- i18n: 3 new keys ×8 languages (set.pushSaLabel/set.pushSaHint/set.pushFcmLegacyNote) — audit clean: 2,653 keys, 0 missing

"""

CHANGELOG_PT = """## [v2.97.0] — {today}

### Adicionado / Melhorado
- O PUSH FICA CONFIGURÁVEL EM 2 CLIQUES — o dono perguntou «porque diz as notificações 'push não configurado'?»: a resposta era que as chaves do LADO DO SERVIDOR nunca foram coladas (o google-services.json só ensina a APP a RECEBER; o servidor precisa das dele para ENVIAR) e o bloco de configuração de push estava enterrado no meio da enorme aba «Visão geral» desde a v2.35. O bloco completo (VAPID pública/privada + gerador de 1 clique + chave FCM) MOVEU-SE para a aba Firebase — uma casa óbvia para tudo o que é push
- FCM HTTP v1 (conta de serviço) acrescentado — o caminho ACTUAL da Google para projectos novos (a API legada de chave de servidor foi desligada para projectos como o carsai-lms): cola-se o JSON da conta de serviço na aba Firebase e os tokens das apps nativas (push_tokens provider=fcm) recebem push real via https://fcm.googleapis.com/v1/projects/<id>/messages:send, autenticado com JWT RS256 assinado no próprio servidor (node:crypto, zero dependências novas) com cache do access token OAuth2 (1 h)
- Estado/avisos corrigidos: o compositor de notificações passa a considerar o push «configurado» quando existir VAPID pública OU conta de serviço OU chave legada (antes só a legada contava); a ordem de envio é VAPID (navegadores) + conta de serviço v1 (Android), com a chave legada como fallback
- fcm_service_account guardado em site_settings e acrescentado à lista SENSITIVE (contém uma private_key — nunca sai do servidor, só admins)
- i18n: 3 chaves novas ×8 idiomas (set.pushSaLabel/set.pushSaHint/set.pushFcmLegacyNote) — auditoria limpa: 2 653 chaves, 0 em falta

"""

ROADMAP_EN = """### v2.97.0 — {today}
- [x] Push settings (VAPID + generator + FCM keys) moved into the Firebase tab — no longer buried in the Overview tab
- [x] FCM HTTP v1 via service-account JSON (JWT RS256 in-process + OAuth2 token cache) — the current path for new Firebase projects; legacy key demoted to fallback
- [x] Push status now counts VAPID / service account / legacy key; SENSITIVE list guards the service account
- [x] 3 i18n keys ×8 languages, audit 0 missing

"""

ROADMAP_PT = """### v2.97.0 — {today}
- [x] Bloco de push (VAPID + gerador + chaves FCM) movido para a aba Firebase — deixou de estar enterrado na Visão geral
- [x] FCM HTTP v1 via JSON de conta de serviço (JWT RS256 no próprio servidor + cache do token OAuth2) — o caminho actual para projectos Firebase novos; chave legada rebaixada a fallback
- [x] Estado do push conta VAPID / conta de serviço / chave legada; lista SENSITIVE protege a conta de serviço
- [x] 3 chaves i18n ×8 idiomas, auditoria 0 em falta

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.96.1]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.96.1]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.96.1', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.96.1', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.97.0' in s:
        print(f'SKIP {path} (v2.97.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.97.0' if ok else '\n❌ falhou')
