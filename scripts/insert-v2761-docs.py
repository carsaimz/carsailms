# -*- coding: utf-8 -*-
"""v2.76.1 — insere entradas no topo dos CHANGELOGs e ROADMAPs (pt/en)."""
import io

PT_CL = """## [v2.76.1] — 2026-10-01

### Corrigido — chaves sem tradução no guia «Guia por curso» do hub /docs
- fix: **"Ainda há chaves sem traduções: docs.courses.t1/b1, docs.courses.t2/b2"** — o separador `courses` do hub de documentação declara 2 secções (`DOCS_TABS`), mas as 4 chaves `docs.courses.t1/b1/t2/b2` nunca foram criadas nos dicionários → o UI mostrava a chave crua; 4 chaves × 8 línguas = **32 entradas adicionadas** (t1: o que cada guia mostra · b1: categoria, carga horária, aulas, alunos, avaliação, preço, formador, nível e certificado · t2: como usar · b2: abrir, expandir o cartão, «Ver curso» e pesquisa)
- auditoria: **todas as 238 chaves do hub /docs verificadas nas 8 línguas** (`scripts/audit-docs-keys.py`) — estas 4 eram as ÚNICAS em falta; zero chaves mortas no dict
- feat: **auditoria dinâmica alargada** — `scripts/dynamic-key-audit.ts` agora gera candidatos a partir de `DOCS_TABS` + `TOUR_STEPS` de `docs.tsx` (família `docs.*` composta: secção × índice); uma secção nova sem traduções volta a ser apanhada a cada lote — o buraco nunca mais se repete
- chore: sem schema novo; «Reparar schema» NÃO é preciso

"""

EN_CL = """## [v2.76.1] — 2026-10-01

### Fixed — untranslated keys in the "Course guide" tab of the /docs hub
- fix: **"There are still keys without translations: docs.courses.t1/b1, docs.courses.t2/b2"** — the `courses` tab of the docs hub declares 2 sections (`DOCS_TABS`), but the 4 keys `docs.courses.t1/b1/t2/b2` were never created in the dictionaries → the UI showed the raw key; 4 keys × 8 languages = **32 entries added** (t1: what each guide shows · b1: category, workload, lessons, students, rating, price, instructor, level and certificate · t2: how to use it · b2: open, expand the card, "View course" and search)
- audit: **all 238 keys of the /docs hub verified across the 8 languages** (`scripts/audit-docs-keys.py`) — these 4 were the ONLY ones missing; zero dead keys in the dict
- feat: **dynamic audit extended** — `scripts/dynamic-key-audit.ts` now generates candidates from `DOCS_TABS` + `TOUR_STEPS` in `docs.tsx` (composite `docs.*` family: section × index); a new section without translations gets caught every batch again — this hole can never reopen
- chore: no schema change; "Reparar schema" is NOT needed

"""

PT_RM = """### v2.76.1 — Chaves sem tradução no guia «Guia por curso» (2026-10-01)
- [x] **"docs.courses.t1/b1, t2/b2 sem traduções"**: as 2 secções do separador cursos nunca tiveram entradas nos dicionários → 4 chaves × 8 línguas = 32 entradas criadas (o que o guia mostra + como usar, com passos reais da página)
- [x] **Verificação completa**: as 238 chaves do hub /docs cruartizadas nas 8 línguas — nenhuma outra em falta (script scripts/audit-docs-keys.py)
- [x] **dynamic-key-audit agora cobre a família docs.*** (DOCS_TABS × índices + tour + estáticas) — o buraco não pode repetir-se
- [x] bump 2.76.1 (27601); sem schema novo

"""

EN_RM = """### v2.76.1 — Untranslated keys in the "Course guide" tab (2026-10-01)
- [x] **"docs.courses.t1/b1, t2/b2 without translations"**: the 2 sections of the courses tab never had dictionary entries → 4 keys × 8 languages = 32 entries created (what the guide shows + how to use it, with the page's real steps)
- [x] **Full verification**: all 238 keys of the /docs hub cross-checked in the 8 languages — no other missing (script scripts/audit-docs-keys.py)
- [x] **dynamic-key-audit now covers the docs.*** family (DOCS_TABS × indexes + tour + statics) — the hole cannot reopen
- [x] bump 2.76.1 (27601); no schema change

"""

def prepend(path: str, block: str) -> None:
    with io.open(path, 'r', encoding='utf-8') as f:
        old = f.read()
    if old[:200].find('v2.76.1') >= 0:
        print(f'SKIP {path}')
        return
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(block + old)
    print(f'OK   {path}')

def insert_before(path: str, anchor: str, block: str) -> None:
    with io.open(path, 'r', encoding='utf-8') as f:
        old = f.read()
    if '### v2.76.1' in old:
        print(f'SKIP {path}')
        return
    idx = old.find(anchor)
    if idx < 0:
        raise SystemExit(f'ERRO {path}: âncora não encontrada')
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(old[:idx] + block + old[idx:])
    print(f'OK   {path}')

prepend('CHANGELOG.pt.md', PT_CL)
prepend('CHANGELOG.md', EN_CL)
insert_before('ROADMAP.pt.md', '### v2.76.0', PT_RM)
insert_before('ROADMAP.md', '### v2.76.0', EN_RM)
