# Carsai LMS — v2.91.1: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão do projecto: idempotente (SKIP se a versão já existir), âncoras v2.91.0,
# datas via .replace('{today}', TODAY) — NUNCA .format() (texto tem {n} literais).
import sys

TODAY = '2026-10-04'

CHANGELOG_EN = """## [v2.91.1] — {today}

### Fixed / Improved
- Forum i18n: missing `forum.empty` key added in all 8 languages (it rendered as the raw key on the empty list); full audit of every key used in code (2,628) across all 8 languages now reports zero gaps — new reusable script scripts/i18n-audit.mjs
- Forum mobile responsiveness: category chips scroll horizontally on phones (no more 3 wrapped rows), topic/reply action buttons move to a bottom row on small screens (no more squeezed titles), compact icon-only back button, adaptive paddings/typography, full-width primary buttons, scrollable new-topic dialog on short screens
- CI fix: reverted the eslint 10.11.0 bump (dependabot) back to 9.39.5 — eslint-plugin-react still crashes under ESLint 10 (context.getFilename removed) and broke the «bun run lint» quality job; `npm run lint` is green again (0 errors, 4 pre-existing warnings)
- Housekeeping: generated scripts/tmp-i18n/ dict copies untracked and gitignored

"""

CHANGELOG_PT = """## [v2.91.1] — {today}

### Corrigido / Melhorado
- i18n do fórum: chave `forum.empty` em falta adicionada nos 8 idiomas (aparecia crua na lista vazia); auditoria completa de todas as chaves usadas no código (2.628) × 8 idiomas fica com zero lacunas — novo script reutilizável scripts/i18n-audit.mjs
- Responsividade móvel do fórum: chips de categoria rodam horizontalmente no telemóvel (fim das 3 linhas embrulhadas), botões de acção de tópicos/respostas passam para uma linha inferior em ecrãs pequenos (fim dos títulos espremidos), botão «Voltar» compacto só com ícone, paddings/tipografia adaptativos, botões primários em largura total, diálogo de novo tópico com scroll em ecrãs baixos
- Correcção de CI: revertido o bump do eslint 10.11.0 (dependabot) para 9.39.5 — o eslint-plugin-react ainda crasha com ESLint 10 (context.getFilename removido) e partia o job de qualidade «bun run lint»; «npm run lint» volta ao verde (0 erros, 4 avisos pré-existentes)
- Limpeza: cópias geradas em scripts/tmp-i18n/ retiradas do git e ignoradas

"""

ROADMAP_EN = """### v2.91.1 — {today}
- [x] Forum i18n: missing `forum.empty` fixed in all 8 languages — full audit of 2,628 keys used in code × 8 languages with zero gaps (scripts/i18n-audit.mjs)
- [x] Forum mobile responsiveness: horizontal-scroll category chips, topic/reply actions on a bottom row, compact back button, adaptive paddings/typography, full-width primary buttons
- [x] CI: lint green again — eslint reverted 10.11.0 → 9.39.5 (eslint-plugin-react incompatible with ESLint 10; dependabot bump had broken the quality job)

"""

ROADMAP_PT = """### v2.91.1 — {today}
- [x] i18n do fórum: `forum.empty` em falta corrigida nos 8 idiomas — auditoria completa das 2.628 chaves usadas no código × 8 idiomas com zero lacunas (scripts/i18n-audit.mjs)
- [x] Responsividade móvel do fórum: chips com scroll horizontal, acções de tópicos/respostas em linha inferior, «Voltar» compacto, paddings/tipografia adaptativos, botões primários em largura total
- [x] CI: lint verde de novo — eslint revertido 10.11.0 → 9.39.5 (eslint-plugin-react incompatível com ESLint 10; o bump do dependabot tinha partido o job de qualidade)

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.91.0]', CHANGELOG_EN, '## [v2.91.0] — 2026-10-03'),
    ('CHANGELOG.pt.md', '## [v2.91.0]', CHANGELOG_PT, '## [v2.91.0] — 2026-10-03'),
    ('ROADMAP.md', '### v2.91.0', ROADMAP_EN, '### v2.91.0 — 2026-10-03'),
    ('ROADMAP.pt.md', '### v2.91.0', ROADMAP_PT, '### v2.91.0 — 2026-10-03'),
]

ok = True
for path, _, block, anchor in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.91.1' in s:
        print(f'SKIP {path} (v2.91.1 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} → v2.91.1 inserida antes de «{anchor}»')

if not ok:
    sys.exit(1)
print('Docs v2.91.1 concluídos')
