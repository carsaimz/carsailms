#!/usr/bin/env python3
"""v2.171.0 (Lote EO) — docs sync: README/CHANGELOG/ROADMAP ×2 languages."""
import io

def patch(path, subs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in subs:
        assert old in s, f"{path}: anchor not found: {old[:60]!r}"
        assert s.count(old) == 1, f"{path}: anchor not unique: {old[:60]!r}"
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)
    print(f"ok {path}")

# ---------- README.md ----------
patch('README.md', [(
"- **A Christmas theme that finally looks like winter (v2.170)** — the seasonal snowfall is rebuilt: real six-arm dendrite crystals that rotate as they fall, side by side with soft flakes, in three depth layers (far blurred, mid, near big and fast) with icy halos that stay visible on light and dark backgrounds; while the theme is active every card earns a lumpy SNOW CAP on its top edge, an ice-blue border, an inner frost glow and a corner snowflake, and every button a white top reflection with a frosty halo; nothing is drawn over the logo anymore.",
"- **A Christmas theme that finally looks like winter (v2.170–v2.171)** — the seasonal snowfall is rebuilt: real six-arm dendrite crystals that rotate as they fall, side by side with soft flakes, in three depth layers (far blurred, mid, near big and fast) with icy halos that stay visible on light and dark backgrounds — now ~54 flakes on desktop (fewer on small screens, cut by CSS) with SNOW ACCUMULATED along the bottom edge of the screen and a subtle frost vignette around the viewport; while the theme is active every card earns a lumpy SNOW CAP on its top edge, an ice-blue border, an inner frost glow and a corner snowflake, and every button a white top reflection with a frosty halo; nothing is drawn over the logo anymore."
)])

# ---------- README.pt.md ----------
patch('README.pt.md', [(
"- **Um tema de Natal que finalmente parece inverno (v2.170)** — a neve sazonal é refeita: cristais dendrite de 6 braços que rodam enquanto caem, ao lado de flocos suaves, em três camadas de profundidade (longe desfocada, meio, perto grande e rápida) com halos gelados que continuam visíveis em fundos claros e escuros; com o tema activo, cada card ganha um GORRO DE NEVE ondulado no topo, borda azul-gelo, brilho interior de geada e um floco no canto, e cada botão um reflexo branco no topo com halo gelado; nada é desenhado sobre o logo.",
"- **Um tema de Natal que finalmente parece inverno (v2.170–v2.171)** — a neve sazonal é refeita: cristais dendrite de 6 braços que rodam enquanto caem, ao lado de flocos suaves, em três camadas de profundidade (longe desfocada, meio, perto grande e rápida) com halos gelados que continuam visíveis em fundos claros e escuros — agora ~54 flocos no desktop (menos em ecrãs pequenos, cortados por CSS) com NEVE ACUMULADA na base do ecrã e uma vinheta subtil de geada à volta da janela; com o tema activo, cada card ganha um GORRO DE NEVE ondulado no topo, borda azul-gelo, brilho interior de geada e um floco no canto, e cada botão um reflexo branco no topo com halo gelado; nada é desenhado sobre o logo."
)])

# ---------- CHANGELOG.pt.md ----------
PT_ENTRY = """## [Unreleased]
## [v2.171.0] — 2026-12-04

*Lote EO: o inverno assenta-se na página — a neve quase dobra de densidade (54 flocos no desktop, cortados por CSS no mobile), o fundo do ECRÃ ganha neve acumulada com montinhos, a janela veste uma vinheta de geada subtil e o gorro dos cards fica com a silhueta mais fina e ondulada*

### Alterado

- **ui: a neve ganha densidade e um CHÃO.** As três camadas passam de 34 para 54 partículas no desktop (24 ao longe, 18 ao meio, 12 de perto) — cada camada vive agora num div próprio e, em ecrãs ≤640 px, o próprio CSS corta parte dos flocos por camada (`display:none` por `:nth-child`), sem JavaScript, para o telemóvel não virar nevasca. Na base do ecrã nasce um CHÃO DE NEVE: duas carreiras de montinhos brancos (frente forte, fundo mais suave) sobre uma faixa contínua, com um halo azul-claro por cima — lê-se como neve acumulada no fundo da janela, em modo claro e escuro. As bordas do ecrã recebem uma VINHETA DE GEADA (gradiente radial muito subtil, centro intacto) — quase invisível no claro, um véu gelado no escuro. Tudo continua dentro da mesma sobreposição pointer-events-none, 100% CSS/SVG sem dependências, e `prefers-reduced-motion` continua a desligar tudo.
- **ui: o gorro dos cards fica mais fino e ondulado.** A faixa de neve no topo de cada card passa de uma carreira compacta para duas carreiras de montinhos com falhas à vista (raios 7 px/4,5 px em azulejos de 30/21 px sobre uma base de 5 px): a silhueta lê-se como neve pousada, não como uma barra branca.

### Qualidade

- tsc 0; eslint limpo no ficheiro tocado; auditoria i18n 0 em falta (nenhuma chave nova); deep-links 23/23; build de produção OK; chão de neve, vinheta e gorro verificados numa prévia isolada no navegador (claro + escuro) e a neve completa re-verificada no sítio em produção.
"""
patch('CHANGELOG.pt.md', [("## [Unreleased]\n", PT_ENTRY)])

# ---------- CHANGELOG.md ----------
EN_ENTRY = """## [Unreleased]
## [v2.171.0] — 2026-12-04

*Lote EO: winter settles into the page — snowfall density nearly doubles (54 flakes on desktop, cut by CSS on mobile), the bottom of the SCREEN gains accumulated snow drifts, the window wears a subtle frost vignette and the card snow cap gets a finer, wavier silhouette*

### Changed

- **ui: the snow gains density and a GROUND.** The three depth layers go from 34 to 54 particles on desktop (24 far, 18 mid, 12 near) — each layer now lives in its own div and, on screens ≤640 px, CSS itself hides part of the flakes per layer (`display:none` via `:nth-child`), no JavaScript, so phones don't turn into a blizzard. The bottom edge of the screen grows a SNOW GROUND: two rows of white drifts (a strong front row, a softer back row) over a continuous base, with a light-blue halo on top — it reads as accumulated snow on the bottom of the window, in light and dark mode. The screen edges get a FROST VIGNETTE (a very subtle radial gradient, center untouched) — nearly invisible in light mode, an icy veil in dark. Everything stays inside the same pointer-events-none overlay, 100% CSS/SVG with zero dependencies, and `prefers-reduced-motion` still switches it all off.
- **ui: the card snow cap gets finer and wavier.** The snow strip on top of each card goes from one compact row to two rows of drifts with visible gaps (7 px/4.5 px bumps over 30/21 px tiles on a 5 px base): the silhouette now reads as settled snow, not a white bar.

### Quality

- tsc 0; eslint clean on the touched file; i18n audit 0 missing (no new keys); deep-links 23/23; production build OK; snow ground, vignette and cap verified in an isolated browser preview (light + dark) and the full snow re-verified on the production site.
"""
patch('CHANGELOG.md', [("## [Unreleased]\n", EN_ENTRY)])

# ---------- ROADMAP.pt.md ----------
PT_ROAD = """## ✅ Concluído / Completed
### v2.171.0 — 2026-12-04 (Lote EO — o inverno assenta-se: neve com ~54 flocos e densidade respondida no mobile, CHÃO DE NEVE acumulada na base do ecrã, vinheta de geada nas bordas, gorro dos cards mais fino e ondulado)
- [x] **EO — neve mais densa + chão + geada**: as três camadas passam de 34 para 54 partículas no desktop (24 longe / 18 meio / 12 perto), cada camada num div próprio para o CSS cortar densidade no mobile (≤640 px) sem JavaScript; o fundo do ecrã ganha neve acumulada (duas carreiras de montinhos sobre uma faixa contínua, com halo azul-claro) e as bordas da janela uma vinheta de geada subtil (centro intacto) — tudo pointer-events-none, 100% CSS, `prefers-reduced-motion` respeitado
- [x] **EO — gorro dos cards refinado**: de uma carreira compacta para duas carreiras de montinhos com falhas à vista (raios 7/4,5 px sobre uma base de 5 px) — silhueta de neve pousada, não uma barra branca
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; deep-links 23/23; build de produção OK; prévia isolada no navegador (claro + escuro) e re-verificação no sítio em produção

"""
patch('ROADMAP.pt.md', [("## ✅ Concluído / Completed\n", PT_ROAD)])

# ---------- ROADMAP.md ----------
EN_ROAD = """## ✅ Completed

### v2.171.0 — 2026-12-04 (Lote EO — winter settles in: snowfall up to ~54 flakes with responsive density, ACCUMULATED SNOW GROUND on the bottom of the screen, frost vignette on the edges, finer wavier card snow cap)
- [x] **EO — denser snow + ground + frost**: the three depth layers go from 34 to 54 particles on desktop (24 far / 18 mid / 12 near), each layer in its own div so CSS cuts density on mobile (≤640 px) without JavaScript; the bottom of the screen gains accumulated snow (two rows of drifts over a continuous base with a light-blue halo) and the window edges a subtle frost vignette (center untouched) — all pointer-events-none, 100% CSS, `prefers-reduced-motion` respected
- [x] **EO — card snow cap refined**: from one compact row to two rows of drifts with visible gaps (7/4.5 px bumps over a 5 px base) — a settled-snow silhouette, not a white bar
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; deep-links 23/23; production build OK; isolated browser preview (light + dark) and re-verification on the production site

"""
patch('ROADMAP.md', [("## ✅ Completed\n", EN_ROAD)])

print("ALL DOCS PATCHED")
