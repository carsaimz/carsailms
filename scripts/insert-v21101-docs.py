#!/usr/bin/env python3
# v2.110.1 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.110.1] — 2026-10-09

### Correcções & ajustes do dono
- **HEADER PÚBLICO MAIS LIMPO NO DESKTOP** (dono: «Diminua opções no header público no modo desktop») — a barra de navegação desktop passou de 14 botões para **5 essenciais** (Início, Cursos, Trilhas, Premium, Ranking) + um menu **«Mais»** que agrupa as outras 9 páginas (Fórum, Verificar, Ferramentas, Testemunhos, Parceiros, Doar, FAQ, Sobre, Contacto) com ícones; a página activa dentro do menu deixa o «Mais» destacado. NADA foi retirado: todas as opções continuam na sidebar offcanvas pública (e o menu móvel não muda — já era só hambúrguer). Nova chave i18n `n.more` ×8 idiomas (pt/en/es/fr/de/sw/ar/zh).

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.687 usadas, 0 em falta (varredura completa ×8). Sem schema novo. Android + desktop builds disparam em TODO push.

"""

ROADMAP_ENTRY_EN = """### v2.110.1 — 2026-10-09
- **Feito** — header público desktop enxuto: 14 botões → 5 essenciais + menu «Mais» (9 páginas restantes com ícones, activo destacado); nada removido — tudo continua na sidebar pública; nova chave `n.more` ×8 idiomas.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = ROADMAP_ENTRY_EN

def insert_top(text: str, block: str) -> str:
    return block + text if block not in text else text

def insert_before(text: str, anchor: str, block: str) -> str:
    if block in text:
        return text
    i = text.find(anchor)
    if i < 0:
        raise SystemExit(f'âncora não encontrada: {anchor!r}')
    return text[:i] + block + text[i:]

changed = 0

# CHANGELOG ×2 — nova entrada no TOPO
for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '## [v2.110.1]' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_top(t, CHANGELOG_ENTRY), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

# ROADMAP ×2 — secção nova antes da v2.110.0
for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '### v2.110.1' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_before(t, '### v2.110.0 — 2026-10-08', entry), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

print(f'\n{changed}/4 ficheiros actualizados')
