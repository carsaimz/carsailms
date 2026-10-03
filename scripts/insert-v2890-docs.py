#!/usr/bin/env python3
# v2.89.0 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.88.0])
# e no ROADMAP (.md/.pt.md, âncora ### v2.88.0). Idempotente.
import sys

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.89.0' in s:
        print(f'SKIP {path} (v2.89.0 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.89.0] — {today}

### Fixed (mobile layout — 4 reports from the owner)
- **Social profile name/text rendered almost vertically (one letter per line)** — root cause proven in a real browser at phone width: the header row is `flex flex-wrap`, and the text column used `flex-1` (flex-basis **0**). Flex-wrap line-packing only considers BASE sizes, so avatar (80px) + action buttons (161px) fit on ONE line and the text column inherited just the leftover — measured **13px wide × 252px tall (9 lines)** for "CarsaiDev". Giving the column `min-w-[10rem]` makes the buttons wrap to the next line instead (validated live: 13px → 190px, 9 lines → 1). Applied to the public profile (/u/…) AND the ProfileIdentityCard (own profile in all areas — same pattern).
- **Admin dashboard charts "only show some numbers"** — two stacked causes: (a) the API built month buckets ONLY from months that HAVE data (`Object.entries(...).slice(-6)`), so with no recent payments the revenue/enrollment mini-bars were empty or showed misleading scattered months; now it returns CONTIGUOUS months ending at the current one (6 → auto-extends to 12 when history exists, same policy as analytics v2.88.0); (b) with tiny values the CSS bars had 0px height (only the "0k"/count labels were visible) — bars now get `minHeight: 3px` when > 0, month labels show MM/YY (was MM only), small values print as raw numbers instead of "0k", and when a window is truly empty the card shows the honest dashed note with the historical total ("No records in this period — Total revenue: 0 MZN").
- **Users page search bar too long on phones** — fixed `w-64` (256px, ~70% of the screen) now `w-44 sm:w-64` (same on the Instructors page, which shared the pattern).
- **Trainer document window (KYC review) not responsive / too wide** — inline document images used `max-h-80 w-auto` with NO `max-w-full`, so a wide scanned document grew to its intrinsic width and overflowed the dialog on phones; now capped to the dialog width.
- Validation: fix mechanism proven live on the production page via style injection before coding; tsc 0; eslint — only pre-existing errors (baseline via git stash); build OK.

""".replace('{today}', TODAY)

CL_PT = """## [v2.89.0] — {today}

### Corrigido (layout móvel — 4 relatos do dono)
- **Nome e texto do perfil social quase em vertical (uma letra por linha)** — causa raiz provada em browser real à largura de telemóvel: a linha do cabeçalho é `flex flex-wrap` e a coluna de texto usava `flex-1` (flex-basis **0**). O empacotamento do flex-wrap só olha os tamaNHOS BASE, por isso avatar (80px) + botões (161px) cabiam na MESMA linha e a coluna de texto ficava só com o sobrante — medido: **13px de largura × 252px de altura (9 linhas)** para «CarsaiDev». Com `min-w-[10rem]` na coluna, os botões descem para a linha seguinte (validado em vivo: 13px → 190px, 9 linhas → 1). Aplicado ao perfil público (/u/…) E ao ProfileIdentityCard (perfil próprio em todas as áreas — mesmo padrão).
- **Gráficos do painel admin «só mostram números»** — duas causas somadas: (a) a API construía os meses SÓ com meses que tinham dados (`Object.entries(...).slice(-6)`), portanto sem pagamentos recentes as mini-barras ficavam vazias ou mostravam meses espalhados enganosos; agora devolve meses CONTÍNUOS terminando no mês corrente (6 → estende para 12 quando há histórico, mesma política das analíticas v2.88.0); (b) com valores pequenos as barras CSS tinham 0px de altura (só se via o rótulo «0k»/contagem) — barras agora têm `minHeight: 3px` quando > 0, rótulos MM/AA (antes só MM), valores pequenos aparecem como número em vez de «0k», e quando o período está vazio a sério o cartão mostra a nota tracejada honesta com o total histórico («Sem registos neste período — Receita total: 0 MT»).
- **Barra de pesquisa da página de utilizadores comprida no telemóvel** — `w-64` fixa (256px, ~70% do ecrã) passa a `w-44 sm:w-64` (igual na página de Formadores, que partilhava o padrão).
- **Janela de documentos do formador (revisão KYC) sem responsividade / comprida** — as imagens inline usavam `max-h-80 w-auto` SEM `max-w-full`, e um documento digitalizado largo crescia até à largura intrínseca e ultrapassava a janela no telemóvel; agora limitada à largura da janela.
- Validação: mecanismo da correcção provado EM VIVO na página de produção por injecção de estilo antes de codificar; tsc 0; eslint — só erros pré-existentes (baseline por git stash); build OK.

""".replace('{today}', TODAY)

RM_EN = """### v2.89.0 — 2026-10-03
- [x] Social profile vertical text (flex-basis 0 squeeze) — min-w on text column, public + own profile
- [x] Admin dashboard: contiguous month windows + auto-extend + min bar height + honest empty notes
- [x] Users/Instructors search bar responsive width; KYC document dialog no longer overflows
- [ ] Linux desktop packaging (Electron AppImage/deb) — pending
- [ ] Announcement "Reportar" button + denúncias management page — pending

""".replace('{today}', TODAY)

RM_PT = """### v2.89.0 — 2026-10-03
- [x] Texto vertical no perfil social (esmagamento por flex-basis 0) — min-w na coluna de texto, público + próprio
- [x] Painel admin: janelas mensais contínuas + auto-extensão + altura mínima das barras + notas honestas
- [x] Barra de pesquisa (Utilizadores/Formadores) responsiva; janela KYC sem overflow
- [ ] Empacotamento desktop Linux (Electron AppImage/deb) — pendente
- [ ] Botão "Reportar" nos anúncios + página de gestão de denúncias — pendente

""".replace('{today}', TODAY)

insert_before('CHANGELOG.md',    '## [v2.88.0]', CL_EN, '## [v2.88.0]')
insert_before('CHANGELOG.pt.md', '## [v2.88.0]', CL_PT, '## [v2.88.0]')
insert_before('ROADMAP.md',      '### v2.88.0',  RM_EN, '### v2.88.0')
insert_before('ROADMAP.pt.md',   '### v2.88.0',  RM_PT, '### v2.88.0')

sys.exit(0 if OK else 1)
