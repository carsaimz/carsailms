# -*- coding: utf-8 -*-
"""Neutralise remaining attribution phrases in ROADMAP files."""
import io, re

def apply(path, rules):
    with io.open(path, encoding='utf-8') as f:
        text = f.read()
    orig = text
    for pat, rep, desc in rules:
        text, n = re.subn(pat, rep, text, flags=re.S)
        print(f"{path.split('/')[-1]:16s} {desc:26s} {n}")
    if text != orig:
        with io.open(path, 'w', encoding='utf-8') as f:
            f.write(text)

apply('/home/z/my-project/ROADMAP.md', [
    (r"\s*\((?:the owner|owner): «[^»]*»\)", '', 'en owner quote'),
    (r"\s*\(owner request\)", '', 'en owner request'),
    (r"\s*\(owner request: ([^)]+)\)", r' (\1)', 'en owner request detail'),
    (r"\s*\(owner contribution\)", '', 'en owner contribution'),
    (r"\s*— owner: «[^»]*»", '', 'en owner reaction'),
    (r"\s*\(the owner's (?:call|rule): «[^»]*»\)", '', 'en owner call/rule'),
])
apply('/home/z/my-project/ROADMAP.pt.md', [
    (r"\s*\(contribuição do dono\)", '', 'pt contribuição'),
    (r"\s*\(a pedido do dono\)", '', 'pt pedido dono'),
    (r"\s*— o dono: «[^»]*»", '', 'pt dono quote'),
    (r"\s*\(o dono: «[^»]*»\)", '', 'pt dono quote parens'),
])
print('done')
