#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.96.1: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.96.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.96.1] — {today}

### Fixed
- APK/desktop export build broke since v2.93: the dynamic /firebase-messaging-sw.js route (reads Firebase keys from the DB on the server) uses force-dynamic, which is incompatible with the static export (output: export) used by build-app-export.mjs — «Failed to collect page data for /firebase-messaging-sw.js». The route is now in the script's MOVE_ASIDE server-only list (moved aside during the export build, restored afterwards, same pattern as /api, /b, /c, /t, robots, sitemap, proxy). The web/PWA site keeps serving the SW normally from Vercel; the native app uses NATIVE FCM (google-services Gradle plugin since v2.95), so nothing is lost
- Verified locally: node scripts/build-app-export.mjs passes end-to-end again (exit 0, UI complete, relative assets + fetch shim + watchdog injected)

"""

CHANGELOG_PT = """## [v2.96.1] — {today}

### Corrigido
- O build de export da app (APK/desktop) partia desde a v2.93: a rota dinâmica /firebase-messaging-sw.js (lê as chaves Firebase da BD no servidor) usa force-dynamic, incompatível com o export estático (output: export) do build-app-export.mjs — «Failed to collect page data for /firebase-messaging-sw.js». A rota entrou agora na lista server-only MOVE_ASIDE do script (movida à parte durante o build e restaurada no fim, o mesmo padrão de /api, /b, /c, /t, robots, sitemap e proxy). O site/PWA continua a servir o SW normalmente pela Vercel; a app nativa usa FCM NATIVO (plugin Gradle google-services desde a v2.95), por isso nada se perde
- Verificado localmente: node scripts/build-app-export.mjs passa de ponta a ponta outra vez (exit 0, UI completa, assets relativos + fetch shim + watchdog injectados)

"""

ROADMAP_EN = """### v2.96.1 — {today}
- [x] Export build fixed: /firebase-messaging-sw.js added to MOVE_ASIDE (force-dynamic × output: export); verified end-to-end locally

"""

ROADMAP_PT = """### v2.96.1 — {today}
- [x] Build de export corrigido: /firebase-messaging-sw.js entrou no MOVE_ASIDE (force-dynamic × output: export); verificado de ponta a ponta em local

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.96.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.96.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.96.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.96.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.96.1' in s:
        print(f'SKIP {path} (v2.96.1 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.96.1' if ok else '\n❌ falhou')
