#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.87.0: insere CHANGELOG (PT/EN) + ROADMAP (PT/EN).
Idempotente (SKIP se já existir). Âncora: secção v2.86.2.
"""
import re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VER = '2.87.0'
ANCHOR = '## [v2.86.2]'

CHANGELOG_PT = """## [v2.87.0] — 2026-10-03

### Alterado — App Android reconstruída com Capacitor (fim do «sem CSS e sem cliques»)

**A app Android foi reconstruída de raiz sobre o Capacitor** (sucessor oficial do Cordova, mantido pela Ionic) a pedido do dono, depois de 3 gerações de APKs Cordova (v2.27–v2.43 e v2.84–v2.86.2) abrirem «sem estilização e sem cliques».

- **Porquê Capacitor:** o WebViewAssetLoader do Cordova serve a app em `https://localhost/www/…` — qualquer descuido nos caminhos do export (`/_next/…` absoluto) dava 404 em TODOS os assets e abria HTML pelado. O Capacitor serve os assets no seu próprio servidor local **na raiz** de `https://localhost`, com MIME types correctos e caminhos relativos — a classe inteira de bugs desaparece.
- **App REAL:** o APK continua a embutir a UI completa (export estático webpack, 5,5 MB) e a buscar dados à API de produção com sessão Bearer (`carsai_app_session`); não é um webview do site.
- **Plugins nativos mantidos** pela camada de compatibilidade do Capacitor: statusbar (sincronia com o tema), device, network-information, inappbrowser (OAuth/links de anúncios) e file (PDF offline) + `@capacitor/splash-screen`.
- **Ícones adaptativos da marca** (foreground/background, 5 densidades) + splash escuro `#1c1917`; versão/versionCode aplicados ao build.gradle no CI; assinatura release via gradle (`CARSAI_*`, mesmos segredos do keystore).
- **🛟 Watchdog de hidratação (rede de segurança definitiva):** se a UI não arrancar em 7 s no dispositivo (WebView antigo, chunk falhado, o que for), aparece um banner com o botão **«Abrir versão web / Open web»** que abre a plataforma online DENTRO da app (`allowNavigation`), e o incidente é reportado a `/api/errors` — o dono passa a VER no admin se algum dispositivo ficou sem hidratação (com o user-agent). Se a hidratação chegar tarde, o banner desaparece sozinho.
- **Observabilidade do problema original:** os relatórios do watchdog (mensagem `app_no_hydration`) chegam à gestão de erros do admin com o user-agent do WebView — acaba o diagnóstico às cegas.
- `config.xml` (Cordova) removido; `bump-version.mjs` atualiza `capacitor.config.ts`; workflow `android-build` reescrito (`cap add android` → patch → `cap sync` → gradle assembleDebug/assembleRelease/bundleRelease).
- Desktop (Windows/Linux Electron) usa o mesmo export corrigido — sem alterações necessárias.

"""

CHANGELOG_EN = """## [v2.87.0] — 2026-10-03

### Changed — Android app rebuilt on Capacitor (end of the "no CSS, no clicks" era)

**The Android app was rebuilt from scratch on Capacitor** (Cordova's official successor, maintained by Ionic), at the owner's request, after 3 generations of Cordova APKs (v2.27–v2.43 and v2.84–v2.86.2) opened "without styling and without clicks".

- **Why Capacitor:** Cordova's WebViewAssetLoader serves the app under `https://localhost/www/…` — any slip in export paths (absolute `/_next/…`) made ALL assets 404 and opened bare HTML. Capacitor serves assets from its own local server **at the root** of `https://localhost` with correct MIME types and relative paths — the entire bug class is gone.
- **REAL app:** the APK still bundles the complete UI (webpack static export, 5.5 MB) and fetches data from the production API with a Bearer session (`carsai_app_session`); it is not a website webview.
- **Native plugins kept** through Capacitor's Cordova compatibility layer: statusbar (theme sync), device, network-information, inappbrowser (OAuth/ad links) and file (offline PDF) + `@capacitor/splash-screen`.
- **Brand adaptive icons** (foreground/background, 5 densities) + dark `#1c1917` splash; version/versionCode injected into build.gradle on CI; release signing via gradle (`CARSAI_*`, same keystore secrets).
- **🛟 Hydration watchdog (ultimate safety net):** if the UI fails to boot within 7 s on a device (old WebView, failed chunk, whatever), a banner appears with an **«Abrir versão web / Open web»** button that opens the online platform INSIDE the app (`allowNavigation`), and the incident is reported to `/api/errors` — the owner can now SEE in the admin panel when any device fails to hydrate (with its user-agent). If hydration arrives late, the banner removes itself.
- **Observability for the original problem:** watchdog reports (`app_no_hydration`) land in the admin error management with the WebView user-agent — no more blind debugging.
- `config.xml` (Cordova) removed; `bump-version.mjs` updates `capacitor.config.ts`; the `android-build` workflow rewritten (`cap add android` → patch → `cap sync` → gradle assembleDebug/assembleRelease/bundleRelease).
- Desktop (Windows/Linux Electron) uses the same fixed export — no changes needed.

"""

ROADMAP_PT = """### v2.87.0
- App Android reconstruída sobre **Capacitor 7.6.9** (servidor local na raiz de https://localhost — fim dos 404 de assets do WebViewAssetLoader do Cordova que deixavam a app «sem CSS e sem cliques» em v2.27–v2.43 e v2.84–v2.86.2)
- UI completa embutida (export webpack 5,5 MB) + dados da API de produção com sessão Bearer; plugins nativos (statusbar/device/network/inappbrowser/file + splash-screen) via camada de compatibilidade
- 🛟 **Watchdog de hidratação** nos APKs: UI sem arrancar aos 7 s → botão «Abrir versão web» dentro da app + relatório automático a /api/errors (diagnóstico remoto no admin, com user-agent)
- Ícones adaptativos da marca (5 densidades) + splash escuro; assinatura release via gradle com os mesmos segredos do keystore; workflow android-build reescrito (cap add → patch → cap sync → gradle)

"""

ROADMAP_EN = """### v2.87.0
- Android app rebuilt on **Capacitor 7.6.9** (local server at the root of https://localhost — ends the WebViewAssetLoader asset-404 era that left the app "without CSS and without clicks" in v2.27–v2.43 and v2.84–v2.86.2)
- Complete bundled UI (webpack export, 5.5 MB) + production API data with Bearer session; native plugins (statusbar/device/network/inappbrowser/file + splash-screen) via the compatibility layer
- 🛟 **Hydration watchdog** in APKs: UI not booted at 7 s → in-app "Open web version" button + automatic report to /api/errors (remote diagnosis in the admin, with user-agent)
- Brand adaptive icons (5 densities) + dark splash; release signing via gradle with the same keystore secrets; android-build workflow rewritten (cap add → patch → cap sync → gradle)

"""


def insert(path, block, anchor=ANCHOR):
    if not os.path.exists(path):
        print(f'SKIP (não existe): {path}')
        return
    s = open(path, encoding='utf-8').read()
    if f'### v{VER}' in s:
        print(f'SKIP (já existe v{VER}): {os.path.basename(path)}')
        return
    if anchor not in s:
        print(f'SKIP (âncora {anchor} ausente): {os.path.basename(path)}')
        return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'✅ {os.path.basename(path)}: v{VER} inserido antes de "{anchor}"')


def insert_roadmap(path, block):
    """ROADMAP: a entrada nova fica ANTES da secção anterior (âncora = secção anterior)."""
    insert(path, block, anchor='### v2.86.2')


insert(os.path.join(ROOT, 'CHANGELOG.pt.md'), CHANGELOG_PT)
insert(os.path.join(ROOT, 'CHANGELOG.md'), CHANGELOG_EN)
insert_roadmap(os.path.join(ROOT, 'ROADMAP.pt.md'), ROADMAP_PT)
insert_roadmap(os.path.join(ROOT, 'ROADMAP.md'), ROADMAP_EN)
print('Concluído.')
