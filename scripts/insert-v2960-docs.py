#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.96.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.95.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.96.0] — {today}

### Fixed / Improved
- Firebase FINALLY visible: it had its own TAB in Admin → Settings (owner report: «I don't see anything about firebase in the settings, I only see tabs: Overview / Payment methods / Email / AI Chatbot / Discord»). The Firebase panel was buried at the BOTTOM of the Discord tab since v2.95 — now there is a dedicated «Firebase» tab (flame icon, label in all 8 languages) with the 6 database fields (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket), origin badges (DB/env/missing), the step-by-step guide AND its own Save button (it previously depended on the Discord tab's Save, easy to miss)
- i18n: 1 new key ×8 languages (ad.tabFirebase) — audit clean: 2,650 keys, 0 missing

"""

CHANGELOG_PT = """## [v2.96.0] — {today}

### Corrigido / Melhorado
- Firebase FINALMENTE visível: ganhou ABA PRÓPRIA em Admin → Definições (relato do dono: «Não vejo nada sobre firebase nas configurações, só vejo abas: Visão geral / Métodos de pagamento / E-mail / Chatbot IA / Discord»). O painel Firebase estava enterrado no FUNDO da aba Discord desde a v2.95 — agora existe uma aba «Firebase» dedicada (ícone de chama, rótulo nos 8 idiomas) com os 6 campos da base de dados (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket), badges de origem (BD/env/em falta), o guia passo a passo E o próprio botão Guardar (antes dependia do Guardar da aba Discord — fácil de perder)
- i18n: 1 chave nova ×8 idiomas (ad.tabFirebase) — auditoria limpa: 2 650 chaves, 0 em falta

"""

ROADMAP_EN = """### v2.96.0 — {today}
- [x] Firebase gets its own TAB in Admin → Settings (was buried at the bottom of the Discord tab): 6 DB fields + origin badges + steps + dedicated Save button
- [x] 1 i18n key ×8 languages (ad.tabFirebase), audit 0 missing

"""

ROADMAP_PT = """### v2.96.0 — {today}
- [x] Firebase ganha ABA PRÓPRIA em Admin → Definições (estava enterrado no fundo da aba Discord): 6 campos da BD + badges de origem + passos + botão Guardar dedicado
- [x] 1 chave i18n ×8 idiomas (ad.tabFirebase), auditoria 0 em falta

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.95.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.95.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.95.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.95.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.96.0' in s:
        print(f'SKIP {path} (v2.96.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.96.0' if ok else '\n❌ falhou')
