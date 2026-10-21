#!/usr/bin/env python3
# Carsai LMS — scrub de atribuições «dono/pedido» de comentários e CHANGELOGs.
# Regra de produto: wording objectivo — nada de «dono pediu» nem citações de pedidos
# em commits/changelogs/comentários. Usos legítimos (cargos, dono do curso, dn.donors) ficam.
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

# ── 1. CHANGELOGs ────────────────────────────────────────────────────────────
CHANGELOG_RULES = [
    # (dono: «...») — atribuição entre parênteses → fora
    (re.compile(r'\s*\(dono: «[^»]*»\)'), ''),
    # frases de atribuição soltas
    (re.compile(r'o dono pediu: «[^»]*»\. ', re.I), ''),
    (re.compile(r'o dono pediu: «[^»]*»', re.I), 'requisito aplicado'),
    (re.compile(r'\(o dono pediu: "([^"]*)"\)'), r'(\1)'),
    (re.compile(r'— o dono pediu "([^"]*)": agora'), r'— "\1" verificado a cada push:'),
]
for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    before = t
    for rx, rep in CHANGELOG_RULES:
        t = rx.sub(rep, t)
    if t != before:
        p.write_text(t, encoding='utf-8')
        print(f'{name}: limpo')
    else:
        print(f'{name}: sem alterações')

# ── 2. Comentários em src/ ───────────────────────────────────────────────────
SRC_RULES = [
    # específicos primeiro (mais longos → mais curtos)
    (re.compile(r'o dono analisou o papel v2\.126 e pediu', re.I), 'a revisão do papel v2.126 trouxe'),
    (re.compile(r'Pedido do dono: ', re.I), 'Requisito: '),
    (re.compile(r'pedido do dono: ', re.I), 'requisito: '),
    (re.compile(r'por pedido do dono', re.I), 'por requisito de produto'),
    (re.compile(r'regra do dono:', re.I), 'regra de produto:'),
    (re.compile(r'limite do dono', re.I), 'limite configurado'),
    (re.compile(r'PNG do dono', re.I), 'PNG oficiais'),
    (re.compile(r'o dono pediu: «', re.I), 'requisito: «'),
    (re.compile(r'o dono pediu «', re.I), 'requisito: «'),
    (re.compile(r'o dono pediu um «', re.I), 'o «'),
    (re.compile(r'o dono pediu a FRASE', re.I), 'FRASE'),
    (re.compile(r'O dono traz as chaves', re.I), 'As chaves vêm da configuração'),
    (re.compile(r'\(dono: ', re.I), '(regra: '),
    (re.compile(r'\(dono\)', re.I), '(regra)'),
    (re.compile(r'\(o dono: ', re.I), '(regra: '),
    (re.compile(r'Dono: «', re.I), 'Regra: «'),
    (re.compile(r'o dono: ', re.I), 'regra: '),
    (re.compile(r'o dono —', re.I), 'regra —'),
    (re.compile(r'dono: «', re.I), 'regra: «'),
    (re.compile(r'dono: ', re.I), 'regra: '),
    (re.compile(r'do dono', re.I), 'do produto'),
    (re.compile(r'o dono', re.I), 'o requisito'),
    (re.compile(r'O dono', re.I), 'O requisito'),
]

# frase inteira → substituição exacta (casos multiline/ambíguos)
SRC_LINE_FIXES = {
    'src/lib/doc-labels.ts': [
        ('das duas pontas foi REMOVIDO na v2.126 — pedido do dono).', 'das duas pontas foi REMOVIDO na v2.126).'),
    ],
    'src/lib/pdf-core.ts': [
        ('PT: o requisito pediu um «selo» no certificado moderno.', 'PT: o «selo» do certificado moderno.'),
    ],
    'src/lib/moz-map.ts': [
        ('o requisito pediu «mapa de Moçambique ou algo parecido» no fundo do certificado.', 'requisito: «mapa de Moçambique ou algo parecido» no fundo do certificado.'),
    ],
    'src/lib/doc-labels.ts#2': [
        ('PT: o requisito pediu «ao clicar em baixar', 'PT: requisito: «ao clicar em baixar'),
    ],
}

changed = []
skip_dirs = {'node_modules', '.next', '.git', 'dist'}
for ext in ('ts', 'tsx', 'css', 'js', 'mjs'):
    for p in (ROOT / 'src').rglob(f'*.{ext}'):
        if p.is_dir():
            continue
        t = p.read_text(encoding='utf-8')
        orig = t
        for rx, rep in SRC_RULES:
            t = rx.sub(rep, t)
        if t != orig:
            p.write_text(t, encoding='utf-8')
            changed.append(str(p.relative_to(ROOT)))

print(f'\nsrc/: {len(changed)} ficheiros alterados')
for c in sorted(changed):
    print('  -', c)

# ── 3. Resíduos ──────────────────────────────────────────────────────────────
print('\n── Resíduos (esperado: só usos legítimos) ──')
leftover = []
for ext in ('ts', 'tsx', 'css', 'js'):
    for p in (ROOT / 'src').rglob(f'*.{ext}'):
        for i, line in enumerate(p.read_text(encoding='utf-8').splitlines(), 1):
            if re.search(r'dono', line, re.I) and not re.search(r"dn\.donors|dono, gestor|dono do curso|dono da |donos|dono activo|'dn\.", line, re.I):
                leftover.append(f'{p.relative_to(ROOT)}:{i}: {line.strip()[:150]}')
for l in leftover[:40]:
    print(l)
print(f'total resíduos: {len(leftover)}')
