#!/usr/bin/env python3
# Carsai LMS — v2.172.0 (Lote EP): inserir entradas de CHANGELOG/ROADMAP ×2
# línguas e actualizar o destaque de Natal nos README ×2.
import re, sys

ROOT = '/home/z/my-project'

CHANGELOG_EN = '''## [v2.172.0] — 2026-12-06

*Lote EP: real THEMED FRAMES — complete snow rings around every card and button, chunky snow caps with icicles, whole landing sections framed; the lone corner snowflake is gone*

### Changed

- **ui: cards wear a COMPLETE snow frame.** The lone corner snowflake and the thin cap the owner read as «a snowflake and a line on top» are gone. Every card now gets a real FRAME: a 6 px snow ring around the whole card (CSS mask «content-box xor» technique — it follows any border-radius: rounded-xl cards, rounded-3xl boxes and pill shapes alike) textured with frost grain and a white→icy-blue gradient, plus a chunky SNOW CAP resting on the top edge — a snow bank with a wavy outlined silhouette and FIVE ICICLES of different lengths hanging 4–12 px inside the card. The ice-blue border and the frosty glow stay. All of it is pure CSS/SVG (one snow-cap SVG and one mini cap shared through CSS variables), pointer-events-none, and `overflow-hidden` cards keep the ring and the icicles.
- **ui: buttons get their own miniature frame.** Every button wears a 3 px frost ring (same mask technique, follows `rounded-md` and `rounded-full` alike) plus a tiny snow cap with three short icicles on its top edge, over the existing frosty halo. Ghost buttons included — the frame is what makes the season visible on every action.
- **ui: whole SECTIONS are framed.** The three full-width home bands (stats, «Why», sponsors strip) receive the wide snow shelf with icicles along their top edge, and the two highlighted home boxes — the app-download box and the orange CTA box — get the full frame treatment (7 px frost ring + snow cap with icicles; inside the clipped CTA box the icicles hang from the ceiling). Five landing sections now carry the season, marked with the dedicated `.carsai-frost` / `.carsai-snow-top` classes, so the decoration stays scoped and switches off when the theme ends.

### Quality

- tsc 0; eslint clean on the touched files (1 pre-existing warning elsewhere); i18n audit 0 missing (no new keys); deep-links 23/23; mail templates 1289/1289; production build OK; the full frame set verified in an isolated browser preview in light AND dark mode (cards, all button variants incl. pill and icon, full-width band, rounded box, overflow-hidden CTA).

'''

CHANGELOG_PT = '''## [v2.172.0] — 2026-12-06

*Lote EP: MOLDURAS TEMÁTICAS DE VERDADE — anéis de neve completos em todos os cards e botões, gorros de neve com estalactites e secções inteiras da home emolduradas; o floco solitário do canto saiu*

### Changed

- **ui: os cards usam uma MOLDURA COMPLETA de neve.** O floco solitário no canto e o gorro fino que o dono leu como «um cristal e uma linha por cima» saíram. Cada card agora ganha uma moldura de verdade: um ANEL de neve de 6 px em volta de todo o card (técnica de máscara CSS «content-box xor» — segue qualquer border-radius: cards rounded-xl, caixas rounded-3xl e formas de pílula) com grão de geada e gradiente branco→azul-gelo, mais um GORRO DE NEVE assente na borda superior — um banco de neve com silhueta ondulada contornada e CINCO ESTALACTITES de comprimentos diferentes penduradas 4–12 px para dentro do card. A borda azul-gelo e o brilho de geada continuam. Tudo é CSS/SVG puro (um SVG de gorro e um gorrinho partilhados por variáveis CSS), pointer-events-none, e cards com overflow-hidden mantêm o anel e as estalactites.
- **ui: os botões ganham a moldura em miniatura.** Cada botão veste um anel de geada de 3 px (a mesma técnica, segue rounded-md e rounded-full) mais um gorrinho de neve com três estalactites curtas na borda superior, sobre o halo gelado que já existia. Botões ghost incluídos — a moldura é o que torna a estação visível em cada acção.
- **ui: SECÇÕES inteiras emolduradas.** As três faixas de largura total da home (estatísticas, «Porquê», patrocinadores) recebem a banca de neve larga com estalactites ao longo da borda superior, e as duas caixas destacadas da home — a de download da aplicação e a CTA laranja — levam o tratamento completo (anel de geada de 7 px + gorro com estalactites; dentro da caixa CTA, que corta o conteúdo, as estalactites pendem do tecto). Cinco secções da landing carregam agora a estação, marcadas com as classes dedicadas `.carsai-frost` / `.carsai-snow-top`, para a decoração ficar confinada e desligar quando o tema acaba.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente noutro sítio); i18n audit 0 em falta (sem chaves novas); deep-links 23/23; templates de email 1289/1289; build de produção OK; o conjunto completo de molduras verificado numa pré-visualização isolada em modo claro E escuro (cards, todas as variantes de botão incl. pílula e ícone, faixa de largura total, caixa arredondada, CTA com overflow-hidden).

'''

ROADMAP_EN = '''### v2.172.0 — 2026-12-06 (Lote EP — real themed frames: complete snow rings around every card and button, chunky snow caps with icicles, whole landing sections framed; the lone corner snowflake is gone)
- [x] **EP — cards in full snow frames**: a 6 px snow ring around the whole card (CSS mask «content-box xor», follows any border-radius) with frost grain and a white→icy-blue gradient, plus a chunky snow cap on the top edge with a wavy outlined silhouette and five icicles of different lengths hanging inside; the lone corner snowflake and the thin cap are gone; pure CSS/SVG shared via CSS variables, `overflow-hidden` cards keep ring + icicles
- [x] **EP — buttons framed in miniature**: a 3 px frost ring (rounded-md and rounded-full alike) + a tiny snow cap with three short icicles on every button, ghost included
- [x] **EP — sections framed**: the three full-width home bands (stats, «Why», sponsors) wear the wide snow shelf with icicles; the app-download box and the orange CTA box get the full frame (7 px ring + cap; icicles hang from the ceiling inside the clipped CTA); dedicated `.carsai-frost` / `.carsai-snow-top` classes keep the decoration scoped
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; deep-links 23/23; mail 1289/1289; build OK; frames verified in an isolated preview (light + dark, all button variants, band, boxes, overflow-hidden)

'''

ROADMAP_PT = '''### v2.172.0 — 2026-12-06 (Lote EP — molduras temáticas de verdade: anéis de neve completos em todos os cards e botões, gorros de neve com estalactites, secções inteiras da home emolduradas; o floco solitário do canto saiu)
- [x] **EP — cards em molduras completas de neve**: um anel de neve de 6 px em volta de todo o card (máscara CSS «content-box xor», segue qualquer border-radius) com grão de geada e gradiente branco→azul-gelo, mais um gorro de neve assente na borda superior com silhueta ondulada contornada e cinco estalactites de comprimentos diferentes penduradas para dentro; o floco solitário e o gorro fino saíram; CSS/SVG puro partilhado por variáveis CSS, cards com overflow-hidden mantêm anel + estalactites
- [x] **EP — botões com moldura em miniatura**: anel de geada de 3 px (segue rounded-md e rounded-full) + gorrinho com três estalactites curtas em todos os botões, ghost incluído
- [x] **EP — secções emolduradas**: as três faixas de largura total da home (estatísticas, «Porquê», patrocinadores) usam a banca de neve larga com estalactites; a caixa de download e a CTA laranja levam a moldura completa (anel de 7 px + gorro; na CTA as estalactites pendem do tecto); classes dedicadas `.carsai-frost` / `.carsai-snow-top` confinam a decoração
- [x] **Quality** — tsc 0; eslint limpo; i18n 0 em falta; deep-links 23/23; email 1289/1289; build OK; molduras verificadas em pré-visualização isolada (claro + escuro, todas as variantes de botão, faixa, caixas, overflow-hidden)

'''

README_EN_OLD = '- **A Christmas theme that finally looks like winter (v2.170–v2.171)** — the seasonal snowfall is rebuilt: real six-arm dendrite crystals that rotate as they fall, side by side with soft flakes, in three depth layers (far blurred, mid, near big and fast) with icy halos that stay visible on light and dark backgrounds — now ~54 flakes on desktop (fewer on small screens, cut by CSS) with SNOW ACCUMULATED along the bottom edge of the screen and a subtle frost vignette around the viewport; while the theme is active every card earns a lumpy SNOW CAP on its top edge, an ice-blue border, an inner frost glow and a corner snowflake, and every button a white top reflection with a frosty halo; nothing is drawn over the logo anymore.'
README_EN_NEW = '- **A Christmas theme that finally looks like winter (v2.170–v2.172)** — the seasonal snowfall is rebuilt: real six-arm dendrite crystals that rotate as they fall, side by side with soft flakes, in three depth layers (far blurred, mid, near big and fast) with icy halos that stay visible on light and dark backgrounds — now ~54 flakes on desktop (fewer on small screens, cut by CSS) with SNOW ACCUMULATED along the bottom edge of the screen and a subtle frost vignette around the viewport; while the theme is active every card wears a COMPLETE SNOW FRAME — a frosty ring around the whole card plus a snow cap with real ICICLES hanging from the top edge — every button gets a miniature frost ring with its own tiny cap, and whole home sections (stats, why, sponsors, download, CTA) are framed; nothing is drawn over the logo anymore.'

README_PT_OLD = '- **Um tema de Natal que finalmente parece inverno (v2.170–v2.171)** — a neve sazonal é refeita: cristais dendrite de 6 braços que rodam enquanto caem, ao lado de flocos suaves, em três camadas de profundidade (longe desfocada, meio, perto grande e rápida) com halos gelados que continuam visíveis em fundos claros e escuros — agora ~54 flocos no desktop (menos em ecrãs pequenos, cortados por CSS) com NEVE ACUMULADA na base do ecrã e uma vinheta subtil de geada à volta da janela; com o tema activo, cada card ganha um GORRO DE NEVE ondulado no topo, borda azul-gelo, brilho interior de geada e um floco no canto, e cada botão um reflexo branco no topo com halo gelado; nada é desenhado sobre o logo.'
README_PT_NEW = '- **Um tema de Natal que finalmente parece inverno (v2.170–v2.172)** — a neve sazonal é refeita: cristais dendrite de 6 braços que rodam enquanto caem, ao lado de flocos suaves, em três camadas de profundidade (longe desfocada, meio, perto grande e rápida) com halos gelados que continuam visíveis em fundos claros e escuros — agora ~54 flocos no desktop (menos em ecrãs pequenos, cortados por CSS) com NEVE ACUMULADA na base do ecrã e uma vinheta subtil de geada à volta da janela; com o tema activo, cada card usa uma MOLDURA DE NEVE COMPLETA — um anel gelado em volta de todo o card mais um gorro de neve com ESTALACTITES a pendurar da borda superior — cada botão recebe um anel de geada em miniatura com o seu gorrinho, e secções inteiras da home (estatísticas, porquê, patrocinadores, download, CTA) ficam emolduradas; nada é desenhado sobre o logo.'

def insert_before(path, marker, block):
    s = open(path, encoding='utf-8').read()
    if block.strip()[:40] in s:
        print(f'  {path}: já inserido — skip'); return
    assert marker in s, f'marker não encontrado em {path}'
    s = s.replace(marker, block + marker, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'  {path}: entrada inserida')

def swap(path, old, new):
    s = open(path, encoding='utf-8').read()
    assert old in s, f'texto antigo não encontrado em {path}'
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print(f'  {path}: destaque actualizado')

print('CHANGELOG:')
insert_before(f'{ROOT}/CHANGELOG.md',    '## [v2.171.0] — 2026-12-04', CHANGELOG_EN)
insert_before(f'{ROOT}/CHANGELOG.pt.md', '## [v2.171.0] — 2026-12-04', CHANGELOG_PT)
print('ROADMAP:')
insert_before(f'{ROOT}/ROADMAP.md',      '### v2.171.0 — 2026-12-04', ROADMAP_EN)
insert_before(f'{ROOT}/ROADMAP.pt.md',   '### v2.171.0 — 2026-12-04', ROADMAP_PT)
print('README:')
swap(f'{ROOT}/README.md',    README_EN_OLD, README_EN_NEW)
swap(f'{ROOT}/README.pt.md', README_PT_OLD, README_PT_NEW)
print('OK')
