#!/usr/bin/env python3
# v2.87.1 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.87.0])
# e no ROADMAP (.md/.pt.md, âncora ### v2.87.0). Idempotente.
import sys, datetime

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.87.1' in s:
        print(f'SKIP {path} (v2.87.1 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.87.1] — {today}

### Fixed
- **Admin analytics: charts not rendering on some devices** — recharts' `ResponsiveContainer` calls `new ResizeObserver(...)` with no guard; on older Android WebViews (Chrome < 64) and embedded browsers it throws inside a `useEffect` and the analytics charts die silently.
  - Tiny ES5 `ResizeObserver` polyfill (≈25 lines) injected `beforeInteractive` in the root layout — installs itself ONLY when the API is missing, delivers initial + changed sizes, and drives `ResponsiveContainer` exactly like the native API (verified in a real Chromium run with the polyfill forced).
  - New `ChartGuard` error boundary wraps all three admin charts — if a chart ever fails on an unknown device, the page keeps working and shows a polite "charts unavailable" note instead of dying silently.
  - Chart animations disabled (`isAnimationActive={{false}}`): background tabs / slow WebViews throttle `requestAnimationFrame`, which could leave animated charts permanently invisible; charts now draw instantly.
- **Discord registration with server scope now explains 403/404**: when `discord_guild_id` is set but the bot is not in that server (or the ID is wrong), the panel shows a clear message ("invite the bot via OAuth2 → URL Generator and double-check the ID") instead of a raw Discord error.

### I18n
- New keys in all 8 languages: `an.chartsFail`, `an.chartsFailHint`, `dis.botNotInGuild`.

""".format(today=TODAY)

CL_PT = """## [v2.87.1] — {today}

### Corrigido
- **Analíticas do admin: gráficos não aparecem em alguns dispositivos** — o `ResponsiveContainer` do recharts faz `new ResizeObserver(...)` sem guarda; em WebViews Android antigos (Chrome < 64) e browsers embutidos isso lança dentro de um `useEffect` e os gráficos morrem em silêncio.
  - Polyfill minúsculo de `ResizeObserver` (≈25 linhas, ES5) injetado `beforeInteractive` no layout raiz — instala-se APENAS se a API faltar, entrega o tamanho inicial e as mudanças, e alimenta o `ResponsiveContainer` tal como a API nativa (validado em Chromium real com o polyfill forçado).
  - Nova barreira de erro `ChartGuard` envolve os três gráficos do admin — se um gráfico falhar num dispositivo desconhecido, a página continua viva e mostra uma nota discreta «gráficos indisponíveis» em vez de morrer calada.
  - Animações dos gráficos desligadas (`isAnimationActive={{false}}`): abas ao fundo / WebViews lentos suspendem o `requestAnimationFrame`, o que podia deixar gráficos animados invisíveis para sempre; agora desenham de imediato.
- **Registo Discord com escopo de servidor agora explica 403/404**: quando `discord_guild_id` está definido mas o bot não está nesse servidor (ou o ID está errado), o painel mostra uma mensagem clara («convide o bot via OAuth2 → URL Generator e confirme o ID») em vez do erro cru do Discord.

### I18n
- Chaves novas nos 8 idiomas: `an.chartsFail`, `an.chartsFailHint`, `dis.botNotInGuild`.

""".format(today=TODAY)

RM_EN = """### v2.87.1 — 2026-10-03
- [x] Admin analytics: ResizeObserver polyfill + ChartGuard + no-animation charts (charts render on old Android WebViews)
- [x] Discord register: clear message when the bot is not in the configured guild (403/404)
- [ ] Linux desktop packaging (Electron AppImage/deb) — pending
- [ ] Announcement "Reportar" button + denúncias management page — pending

"""

RM_PT = """### v2.87.1 — 2026-10-03
- [x] Analíticas do admin: polyfill de ResizeObserver + ChartGuard + gráficos sem animação (renderizam em WebViews Android antigos)
- [x] Registo Discord: mensagem clara quando o bot não está no servidor configurado (403/404)
- [ ] Empacotamento desktop Linux (Electron AppImage/deb) — pendente
- [ ] Botão "Reportar" nos anúncios + página de gestão de denúncias — pendente

"""

insert_before('CHANGELOG.md',   '## [v2.87.0]', CL_EN, '## [v2.87.0]')
insert_before('CHANGELOG.pt.md','## [v2.87.0]', CL_PT, '## [v2.87.0]')
insert_before('ROADMAP.md',     '### v2.87.0',  RM_EN, '### v2.87.0')
insert_before('ROADMAP.pt.md',  '### v2.87.0',  RM_PT, '### v2.87.0')

sys.exit(0 if OK else 1)
