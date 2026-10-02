#!/usr/bin/env python3
# v2.86.2 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.86.1. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.86.2] — 2026-10-03

### Corrigido — App Android REAL a funcionar: CSS, dados e cliques (era «tudo plano e sem cliques»)
- TRÊS causas encadeadas, todas reproduzidas e validadas num simulacro do WebView Cordova (servido sob `https://localhost/www/`, como o WebViewAssetLoader do cordova-android 10+):
- (1) **CSS e JS 404** — o export Next gera caminhos ABSOLUTOS (`/_next/…`, `/logo.png`), mas o Cordova serve os assets em `https://localhost/www/…` (não na raiz): o WebView abria o HTML pelado, sem folhas de estilo e sem JavaScript. O export agora reescreve TODAS as refs `(src|href)="/…"` para relativas (`./…`) e injeta `TURBOPACK_CHUNK_BASE_PATH` absoluto derivado de `document.baseURI` — resolvese certo em `localhost/www`, `file://` e no Electron
- (2) **Dados 404** — os pedidos `/api/…` saíam para o origin local (o interceptor `app-fetch` depende da ordem de execução dos módulos e nem sempre corria a tempo); agora um shim de fetch NATIVO (API_BASE + Bearer de `carsai_app_session` + `X-Carsai-App`) é injetado no `<head>` ANTES de qualquer chunk
- (3) **Hidratação morta (zero cliques)** — com o Turbopack, o módulo arrancador do export estático (94553) nunca chegava a correr (a promise dos otherChunks não resolvia, em silêncio): o HTML ficava estático para sempre — nem um clique respondia. O export da app passa a usar **WEBPACK** (`next build --webpack`), que hidrata correctamente: validado com fibras React no DOM, `window.next` presente e cliques reais a navegar (`#/auth?tab=login`, email input)
- VALIDAÇÃO sob `/www/`: 4 stylesheets (747 regras), fundo do tema aplicado, React hidratado, navegação por hash a funcionar, fetch shim activo (o CORS de produção já permite `https://localhost`)
- `config.xml` ganhou `<allow-navigation href="https://localhost/*" />` — as navegações internas do WebView nunca saem da app
- Bónus: o Electron (Windows/Linux) usa o MESMO export — os desktops ganham a app real a funcionar também

'''

EN = '''## [v2.86.2] — 2026-10-03

### Fixed — REAL Android app working: CSS, data and clicks (was «all flat, no clicks»)
- THREE chained causes, all reproduced and validated in a Cordova WebView simulation (served under `https://localhost/www/`, matching cordova-android 10+ WebViewAssetLoader):
- (1) **CSS and JS 404** — the Next export emits ABSOLUTE paths (`/_next/…`, `/logo.png`), but Cordova serves assets under `https://localhost/www/…` (not the root): the WebView opened naked HTML, no stylesheets, no JavaScript. The export now rewrites ALL `(src|href)="/…"` refs to relative (`./…`) and injects an absolute `TURBOPACK_CHUNK_BASE_PATH` derived from `document.baseURI` — resolves correctly under `localhost/www`, `file://` and Electron
- (2) **Data 404** — `/api/…` requests went to the local origin (the `app-fetch` interceptor depends on module execution order and didn't always run in time); a NATIVE fetch shim (API_BASE + Bearer from `carsai_app_session` + `X-Carsai-App`) is now injected into `<head>` BEFORE any chunk
- (3) **Dead hydration (zero clicks)** — with Turbopack, the static export's bootstrap module (94553) never ran (the otherChunks promise never resolved, silently): the HTML stayed static forever — not a single click responded. The app export now uses **WEBPACK** (`next build --webpack`), which hydrates correctly: validated with React fibers on the DOM, `window.next` present and real clicks navigating (`#/auth?tab=login`, email input)
- VALIDATION under `/www/`: 4 stylesheets (747 rules), themed background applied, React hydrated, hash navigation working, fetch shim active (production CORS already allows `https://localhost`)
- `config.xml` gained `<allow-navigation href="https://localhost/*" />` — WebView internal navigations never leave the app
- Bonus: Electron (Windows/Linux) uses the SAME export — desktops get the real working app too

'''

ROAD_PT = '''### v2.86.2 — App Android real: CSS + dados + cliques a funcionar ✅
- Export com caminhos relativos + shim de fetch (API_BASE/Bearer) + WEBPACK em vez de Turbopack — o WebView Cordova (`localhost/www`) agora carrega estilos, hidrata React e navega por cliques; validado em simulacro `/www/`

'''

ROAD_EN = '''### v2.86.2 — Real Android app: CSS + data + clicks working ✅
- Export with relative paths + fetch shim (API_BASE/Bearer) + WEBPACK instead of Turbopack — the Cordova WebView (`localhost/www`) now loads styles, hydrates React and navigates on click; validated in a `/www/` simulation

'''

def prepend(path, text, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    open(p, 'w', encoding='utf-8').write(text + src)
    print(f'OK {path}')

def insert_before(path, text, anchor, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    idx = src.find(anchor)
    if idx < 0:
        print(f'AVISO: âncora {anchor} não achada em {path}'); return
    open(p, 'w', encoding='utf-8').write(src[:idx] + text + src[idx:])
    print(f'OK {path}')

if __name__ == '__main__':
    prepend('CHANGELOG.pt.md', PT, '[v2.86.2]')
    prepend('CHANGELOG.md', EN, '[v2.86.2]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.86.1', '### v2.86.2')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.86.1', '### v2.86.2')
