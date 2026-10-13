#!/usr/bin/env python3
# v2.116.3 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.116.3] — 2026-10-13

### Correcções
- **Página de manutenção mostrava «Materiais»** (dono: «Na página de manutenção, está escrito "Materiais" ao invés de algo como "Em manutenção"»): as chaves i18n da manutenção viviam sob o prefixo `mt.*` — o MESMO do módulo MATERIAIS — e `mt.title` = «Materiais» ganhava como título. Correcção: namespace PRÓPRIO `maint.*` (título novo «Em manutenção», 8 idiomas) em `maintenance.tsx` e nos avisos de login bloqueado; chaves antigas removidas dos dicionários (varredura completa 8/8).

### Novidades
- **Motivo do certificado ESCOLHIDO pelo admin/formador (roadmap — override por curso)**: novo campo `courses.certificate_motif` — Select «Motivo do certificado» no editor do formador e no diálogo de cursos do admin, com «Automático (categoria e título)» + os 18 motivos COM o mesmo ícone lucide do PDF (MOTIF_ICON exportado). A escolha fixa vale para o PDF e para o cartão HTML (paridade total): `certMotifFor(category, kind, course, override)` aceita o override; `verify_certificate` devolve `certificate_motif`; a API de dados aceita o campo novo.
- Schema idempotente: `alter table courses add column if not exists certificate_motif text not null default ''` + constraint com os 18 ids válidos (Reparar schema aplica sozinho).

### Verificação
- tsc 0 erros; eslint 0 erros (1 warning pré-existente); build OK; test-cert-pdf TODOS os checks (100/100); sanity do override: manual ganha, ''/inválido = automático, trilha mantém rota; auditoria i18n 0 em falta (2.745 usadas × 8 idiomas).

"""
ROADMAP = """### v2.116.3 — 2026-10-13
- **Feito** — página de manutenção com título próprio «Em manutenção» (chaves i18n `maint.*` — antes colidiam com MATERIAIS `mt.*` e mostravam «Materiais»); motivo do certificado ESCOLHIDO pelo admin/formador por curso (roadmap): `courses.certificate_motif` + Select com 18 motivos no editor do formador e no admin, paridade PDF↔HTML, schema idempotente.
- **Próximo** — pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA); moderação IA do Q&A.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.116.3]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.116.3' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.116.2 — 2026-10-13', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
