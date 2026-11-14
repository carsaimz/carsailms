# -*- coding: utf-8 -*-
"""Remove attribution-style phrases from changelogs/roadmaps/guides (wording hygiene rule)."""
import re, io, sys

FILES = [
    '/home/z/my-project/CHANGELOG.pt.md',
    '/home/z/my-project/ROADMAP.md',
    '/home/z/my-project/ROADMAP.pt.md',
    '/home/z/my-project/docs/FIREBASE-GUIDE.md',
]

def apply(path, rules):
    with io.open(path, encoding='utf-8') as f:
        text = f.read()
    orig = text
    counts = []
    for pat, rep, desc in rules:
        new, n = re.subn(pat, rep, text, flags=re.S)
        counts.append((desc, n))
        text = new
    if text != orig:
        with io.open(path, 'w', encoding='utf-8') as f:
            f.write(text)
    return counts

pt_rules = [
    (r'- \*\*ia: EE — o bot ganha um cérebro NO APARELHO, LFM2\.5-230M\.\*\* O dono perguntou:[^\n]*a resposta à preocupação com o servidor é a própria arquitectura: o modelo \*\*corre 100% no aparelho do utilizador\*\*, dentro do browser/WebView, via llama\.cpp compilado para WebAssembly \(`@wllama/wllama` 3\.13\.0\)\. O servidor nunca gera um token — um novo endpoint',
     '- **ia: EE — o bot ganha um cérebro NO APARELHO, LFM2.5-230M.** Um modelo leve (LFM2.5-230M Heretic, quantização Q4_K_M) passa a ser o cérebro de recurso do chatbot, e **corre 100% no aparelho do utilizador**, dentro do browser/WebView, via llama.cpp compilado para WebAssembly (`@wllama/wllama` 3.13.0) — o servidor nunca gera um token. Um novo endpoint', 'pt: ia EE opener'),
    (r'- \*\*ui: EF — design fluido premium substitui o three\.js\.\*\* O dono pediu para «[^»]*»\. O enxame',
     '- **ui: EF — design fluido premium substitui o three.js.** O enxame', 'pt: ui EF opener'),
    (r'- \*\*ui: EF — animações decorativas saíram, o feedback de carregamento fica\.\*\* Regra do dono: «[^»]*»\. O sistema',
     '- **ui: EF — animações decorativas saíram, o feedback de carregamento fica.** O sistema', 'pt: ui EF changed'),
    (r'- \*\*android: DW — as notificações push ficam SEMPRE ACTIVAS\.\*\* Regra do dono: o push',
     '- **android: DW — as notificações push ficam SEMPRE ACTIVAS.** O push', 'pt: android DW'),
    (r'saíram a pedido do produto \([^)]*\): o rodapé começa',
     'saíram: o rodapé começa', 'pt: footer waves'),
    (r'\(incl\. Maputo \+ Coral do dono\)', '(incl. Maputo + Coral)', 'pt: badge header'),
    (r'\(contribuição do dono, commit (e3c4cb5|0334108)\)', r'(commit \1)', 'pt: contribuição'),
    (r'\*\*«Coral»\*\* \(contribuição do dono\) — cabeçalho', '**«Coral»** — cabeçalho', 'pt: coral'),
    (r"o dono pode \(dono =", r"o dono pode (dono =", 'noop-guard'),
]

en_roadmap_rules = [
    (r"\(the owner's call: «[^»]*»\)", '(the decision when the roadmap was closed: clear every queued item at once and move to the testing phase)', 'en: owner call'),
]

pt_roadmap_rules = [
    (r"\(decisão do dono: «[^»]*»\)", '(decisão no fecho do roadmap: acabar com tudo o que estava em fila de uma só vez e entrar na fase de testes)', 'pt: decisao dono'),
    (r"saíram a pedido do produto", 'saíram', 'pt: roadmap waves'),
]

fb_rules = [
    (r"The owner asked: «[^»]*»\. Done:", 'VAPID and other push keys live in the database. Done:', 'fb: owner asked'),
]

total = 0
for path, rules in [
    (FILES[0], pt_rules),
    (FILES[1], en_roadmap_rules),
    (FILES[2], pt_roadmap_rules),
    (FILES[3], fb_rules),
]:
    res = apply(path, rules)
    for desc, n in res:
        if desc == 'noop-guard':
            continue
        print(f"{path.split('/')[-1]:24s} {desc:22s} {n}")
        total += n
print('TOTAL replacements:', total)

# Report what still matches attribution patterns (role usages are OK)
import subprocess
