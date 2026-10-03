#!/usr/bin/env python3
# v2.88.0 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.87.2])
# e no ROADMAP (.md/.pt.md, âncora ### v2.87.2). Idempotente.
import sys

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.88.0' in s:
        print(f'SKIP {path} (v2.88.0 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.88.0] — {today}

### Fixed / Improved (admin analytics)
- **"Enrollment & revenue charts show nothing" — the charts were working, the WINDOWS were empty.** Production audit (public stats API) showed a young platform: total enrollments can fit in a few rows, so the fixed "last 30 days" / "last 6 months" windows genuinely hold zero events and the charts drew a flat zero line / no bars — indistinguishable from a broken chart. Three changes turn "looks broken" into "explains itself":
  - **Auto-extending windows (server):** when the 30-day window is all zeros but the platform HAS history, the activity series switches to MONTHLY buckets since the first event (max 12 months) and the card title changes to "Activity — full history (monthly)". Same idea for revenue: if the 6-month window is all zeros but approved payments exist, it extends to 12 months ("Revenue by month (12 months)"). New fields `series_window` / `revenue_window` tell the UI which title to use.
  - **Honest empty state (UI):** when a chart's period truly has no records (and no history to extend to), the chart area now shows a clear dashed note — "No records in this period — historical totals remain in the cards above" — with the historical totals (users · enrollments, or total revenue), instead of a silent blank box with axes.
  - **Tiny data made visible:** bars got `minPointSize={3}` (even a small payment shows a sliver) and the monthly activity series draws r=3 dots on each point, so 1-3 events read clearly at chart scale; X-axis label density adapts (every point when ≤ 15 buckets).
- **Silent 1000-row cap removed (server, `views` API):** the shared `all()` helper fetched `select('*')` without pagination — hosted Supabase/PostgREST truncates at 1000 rows per request WITHOUT any error, and physical (heap) order puts the OLDEST rows first, so once a table grew past 1000 rows the analytics would silently lose all recent records (KPIs capped, charts empty). `all()` now paginates with `.range()` up to 5,000 rows/table and keeps the resilience contract (error → whatever was fetched, missing table → empty list).
- i18n: 3 new keys × 8 languages (`an.activityAll`, `an.revenue12`, `an.noDataPeriod`) = 24 insertions. Auth chain re-verified end-to-end (app Bearer header → `sessionFromRequest` → admin check) — no changes needed; chart rendering fixes from v2.87.1 (ResizeObserver polyfill + ChartGuard) remain.

""".replace("{today}", TODAY)

CL_PT = """## [v2.88.0] — {today}

### Corrigido / Melhorado (analíticas do admin)
- **«Gráficos de inscrições e receita não mostram nada» — os gráficos estavam a funcionar; as JANELAS é que estavam vazias.** Auditoria à produção (API de stats públicas) mostrou uma plataforma jovem: as inscrições totais cabem em poucas linhas, por isso as janelas fixas «últimos 30 dias» / «últimos 6 meses» não tinham mesmo eventos e os gráficos desenhavam uma linha plana a zero / nenhumas barras — indistinguível de um gráfico partido. Três mudanças transformam «parece partido» em «explica-se a si próprio»:
  - **Janelas auto-expansíveis (servidor):** quando os 30 dias estão todos a zero MAS existe histórico, a série de atividade passa a buckets MENSAIS desde o 1.º evento (máx. 12 meses) e o título muda para «Atividade — histórico completo (por mês)». Na receita, se os 6 meses estão a zero mas há pagamentos aprovados, estende para 12 meses («Receita por mês (12 meses)»). Novos campos `series_window` / `revenue_window` dizem à UI que título usar.
  - **Estado vazio honesto (UI):** quando o período não tem registos a sério (e não há histórico para estender), a área do gráfico mostra uma nota tracejada clara — «Sem registos neste período — os totais históricos continuam nos cartões acima» — com os totais (utilizador · inscrições, ou receita total), em vez de uma caixa silenciosa com eixos.
  - **Dados minúsculos visíveis:** as barras ganharam `minPointSize={3}` (até um pagamento pequeno mostra um filete) e a série mensal desenha pontos r=3, para 1-3 eventos lerem-se bem; a densidade dos rótulos do eixo X adapta-se (todos os pontos quando ≤ 15 buckets).
- **Tecto silencioso de 1000 linhas removido (servidor, API `views`):** o helper `all()` fazia `select('*')` sem paginação — o PostgREST alojado do Supabase corta em silêncio a 1000 linhas/pedido (SEM erro!) e a ordem física (heap) põe as linhas MAIS ANTIGAS primeiro: bastava uma tabela passar 1000 linhas para as analíticas perderem todos os registos recentes (KPIs limitados, gráficos vazios). `all()` agora pagina com `.range()` até 5.000 linhas/tabela e mantém o contrato de resiliência (erro → o que conseguiu; tabela em falta → lista vazia).
- i18n: 3 chaves novas × 8 idiomas (`an.activityAll`, `an.revenue12`, `an.noDataPeriod`) = 24 inserções. Cadeia de autenticação reverificada ponta a ponta (header Bearer da app → `sessionFromRequest` → verificação admin) — sem alterações necessárias; as correcções de renderização da v2.87.1 (polyfill ResizeObserver + ChartGuard) mantêm-se.

""".replace("{today}", TODAY)

RM_EN = """### v2.88.0 — 2026-10-03
- [x] Admin analytics: auto-extending windows (monthly history / 12-month revenue) + honest empty state + visible tiny data
- [x] Views API: paginate `all()` — removes silent PostgREST 1000-row cap (analytics correctness as data grows)
- [ ] Linux desktop packaging (Electron AppImage/deb) — pending
- [ ] Announcement "Reportar" button + denúncias management page — pending

"""

RM_PT = """### v2.88.0 — 2026-10-03
- [x] Analíticas do admin: janelas auto-expansíveis (histórico mensal / receita 12 meses) + estado vazio honesto + dados pequenos visíveis
- [x] API views: `all()` paginado — remove o tecto silencioso de 1000 linhas do PostgREST (correctez das analíticas com o crescimento)
- [ ] Empacotamento desktop Linux (Electron AppImage/deb) — pendente
- [ ] Botão "Reportar" nos anúncios + página de gestão de denúncias — pendente

"""

insert_before('CHANGELOG.md',    '## [v2.87.2]', CL_EN, '## [v2.87.2]')
insert_before('CHANGELOG.pt.md', '## [v2.87.2]', CL_PT, '## [v2.87.2]')
insert_before('ROADMAP.md',      '### v2.87.2',  RM_EN, '### v2.87.2')
insert_before('ROADMAP.pt.md',   '### v2.87.2',  RM_PT, '### v2.87.2')

sys.exit(0 if OK else 1)
