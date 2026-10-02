#!/usr/bin/env python3
# v2.84.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.83.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.84.0] — 2026-10-02

### Corrigido — o botão «Reportar» dos anúncios voltou a funcionar (e a página «Denúncias» apareceu)
- CAUSA-RAIZ descoberta em produção: o diálogo de denúncia (overlay e conteúdo a `z-50`) abria POR TRÁS da intersticial (`z-[60]`) — o utilizador carregava em «Reportar», o diálogo abria mesmo, mas INVISÍVEL atrás do anúncio; parece que «o botão não funciona». Diálogo e overlay passam a `z-[70]` (DialogContent ganhou prop `overlayClassName` para elevar os dois juntos)
- O erro da escrita da denúncia passou a ser VERIFICADO no servidor: antes devolvia `ok:true` mesmo quando o insert falhava (ex.: tabela ausente numa base de dados sem o schema novo) — «Relatório enviado» sem nada ficar gravado; agora devolve 500 com instrução (Configurações → Reparar schema)
- Secção «Denúncias de anúncios» (admin/ads) passou a estar SEMPRE visível — antes só aparecia quando já existiam denúncias; com zero denúncias mostra o estado vazio («Nenhuma denúncia para este filtro»), por isso o dono «não via página de denúncias»
- `supabase/schema.sql`: políticas RLS de `ad_reports` (a tabela vivia SEM políticas — só a chave de serviço acedia): público insere denúncias; admin vê/actualiza/apaga; parceiro vê as denúncias dos seus anúncios — defesa em profundidade, idempotente

### Corrigido — erro «Cannot read properties of undefined (reading 'filter')» e aviso de script
- `fontRows` (tela de aparência) recebeu guardas `Array.isArray` — no dev com cache Turbopack velho chegou a rebentar com FONTS/customs indefinidos; não reproduz com cache limpa, agora é à prova de bala
- O script anti-flash `themeInit` e os 2 blocos JSON-LD passaram de `<script>` cru para `next/script` (`strategy="beforeInteractive"`) — elimina o aviso «Encountered a script tag while rendering React component» na hidratação

### Adicionado — APK Android com a UI COMPLETA embutida (build real, não um shell)
- O APK volta a embutir a UI INTEIRA (export estático, como v2.27–2.43) em vez de redireccionar para o site: `scripts/build-app-export.mjs` restaurado da v2.43 + passo no `android-build.yml` antes do `cordova build` — o WebView serve a app localmente e os dados vêm da API de produção (HTTPS) com sessão Bearer (infra-estrutura da v2.27: CORS no `src/proxy.ts` para origens da app, `app-fetch` intercepta todos os fetch, `NEXT_PUBLIC_API_BASE` embutido no bundle)
- VALIDADO localmente: export gerado (5,2 MB), servido estático, app inicia com CSS (4 stylesheets) e camada de cartões da v2.83 intacta, interceptor de fetch activo (`window.__carsaiFetchPatched`) e base da API embutida nos chunks
- O próximo APK (a partir da tag v2.84.0) já é um build REAL com banco de dados via API do site

### Adicionado — suporte Linux (desktop)
- `desktop/package.json`: alvo Linux (AppImage + .deb x64, categoria Education, `icon.png` 512×512 gerado a partir do .ico) + script `dist:linux`
- `windows-build.yml` → `desktop-build`: NOVO job Linux (ubuntu) que gera `CarsaiLMS-<versão>-x86_64.AppImage` e `CarsaiLMS-<versão>-amd64.deb`, com upload de artefactos e anexo à Release como o Windows

'''

EN = '''## [v2.84.0] — 2026-10-02

### Fixed — the ad «Reportar» button works again (and the Reports page appeared)
- ROOT CAUSE found in production: the report dialog (overlay and content at `z-50`) opened BEHIND the interstitial (`z-[60]`) — the user tapped «Reportar», the dialog DID open but INVISIBLE behind the ad; it looked like a dead button. Dialog and overlay now use `z-[70]` (DialogContent gained an `overlayClassName` prop to raise both together)
- The report INSERT error is now CHECKED server-side: it used to return `ok:true` even when the write failed (e.g. missing table on a DB without the new schema) — «Report sent» with nothing saved; it now returns 500 with instructions (Settings → Repair schema)
- The «Ad reports» section (admin/ads) is now ALWAYS visible — it used to render only when reports already existed; with zero reports it shows the empty state, which is why the owner «didn't see a reports page»
- `supabase/schema.sql`: RLS policies for `ad_reports` (the table lived WITHOUT policies — only the service key could touch it): public inserts reports; admin views/updates/deletes; partners see reports on their own ads — defence in depth, idempotent

### Fixed — «Cannot read properties of undefined (reading 'filter')» error and script warning
- `fontRows` (appearance screen) got `Array.isArray` guards — with a stale Turbopack dev cache it crashed with undefined FONTS/customs; not reproducible with a clean cache, now bulletproof anyway
- The anti-flash `themeInit` script and the 2 JSON-LD blocks moved from raw `<script>` to `next/script` (`strategy="beforeInteractive"`) — removes the «Encountered a script tag while rendering React component» hydration warning

### Added — Android APK with the FULL UI bundled (real build, not a shell)
- The APK again embeds the ENTIRE UI (static export, like v2.27–2.43) instead of redirecting to the site: `scripts/build-app-export.mjs` restored from v2.43 + step in `android-build.yml` before `cordova build` — the WebView serves the app locally and data comes from the production API (HTTPS) with Bearer session (v2.27 infrastructure: CORS in `src/proxy.ts` for app origins, `app-fetch` intercepts every fetch, `NEXT_PUBLIC_API_BASE` baked into the bundle)
- LOCALLY VALIDATED: export generated (5.2 MB), served statically, app boots with CSS (4 stylesheets) and the v2.83 card layer intact, fetch interceptor active (`window.__carsaiFetchPatched`) and API base baked into the chunks
- The next APK (from tag v2.84.0 on) is a REAL build with database via the site API

### Added — Linux support (desktop)
- `desktop/package.json`: Linux target (AppImage + .deb x64, Education category, `icon.png` 512×512 generated from the .ico) + `dist:linux` script
- `windows-build.yml` → `desktop-build`: NEW Linux job (ubuntu) producing `CarsaiLMS-<version>-x86_64.AppImage` and `CarsaiLMS-<version>-amd64.deb`, with artifact upload and Release attachment like Windows

'''

ROAD_PT = '''### v2.84.0 — Reportar/Denúncias + APK real + Linux ✅
- Diálogo de denúncia já aparece sobre a intersticial (z-[70]); erro de gravação verificado; secção Denúncias sempre visível no admin; políticas RLS de ad_reports
- APK volta a embutir a UI completa (export estático + API de produção com Bearer) — build real, não shell
- Linux: AppImage + .deb gerados no workflow desktop-build

'''

ROAD_EN = '''### v2.84.0 — Reports + real APK + Linux ✅
- Report dialog now shows above the interstitial (z-[70]); insert error checked; Reports section always visible in admin; ad_reports RLS policies
- APK embeds the full UI again (static export + production API with Bearer) — real build, not a shell
- Linux: AppImage + .deb produced by the desktop-build workflow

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
    prepend('CHANGELOG.pt.md', PT, '[v2.84.0]')
    prepend('CHANGELOG.md', EN, '[v2.84.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.83.0', '### v2.84.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.83.0', '### v2.84.0')
