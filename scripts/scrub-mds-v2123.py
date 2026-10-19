#!/usr/bin/env python3
# v2.123.0 — limpeza de MDs: fora «dono pediu / a pedido» — changelogs, roadmap e
# guias ficam FACTUAIS (só o que foi alterado/feito). Usos legítimos de «dono»
# (dono da instituição, dono do servidor Discord) ficam intactos.
import pathlib, re
ROOT = pathlib.Path('/home/z/my-project')

RULES = [
    # (dono: «...») e (dono: ...) — citações de pedidos
    (re.compile(r' ?\(dono: .*?»\)', re.S), ''),
    (re.compile(r' ?\(dono:[^)]*\)'), ''),
    # « — o dono: «Ficou ANIMAL, gostei»»
    (re.compile(r' — o dono: «[^»]*»'), ''),
    # (redacção do dono) / (redação do dono)
    (re.compile(r' ?\((?:redacção|redação) do dono\)'), ''),
    # imagens do dono → oficiais
    (re.compile(r'das imagens do dono'), 'das imagens oficiais'),
    # chaves pendentes do dono
    (re.compile(r'chaves pendentes do dono'), 'chaves pendentes de configuração'),
    # (pedido do dono) e a pedido do dono (...)
    (re.compile(r' ?\(pedido do dono\)'), ''),
    (re.compile(r'a pedido do dono \([^)]*\),? ?'), ''),
    # Android dele/do dono reportava reduce
    (re.compile(r'o Android do dono reportava'), 'o Android reportava'),
    (re.compile(r'o Android dele reporta'), 'o Android reporta'),
    # (exceção do dono)
    (re.compile(r' \(exceção do dono\)'), ''),
    # formador-dono → formador do curso
    (re.compile(r'formador-dono'), 'formador do curso'),
    # botão do dono (moderação Q&A) → botão do autor da dúvida
    (re.compile(r'botão do dono'), 'botão do autor da dúvida'),
    # FIREBASE-GUIA: «O dono pediu: «...». Feito:»
    (re.compile(r'O dono pediu: «[^»]*»\. Feito:'), 'Decisão: VAPID e outros valores ficam guardados na base de dados. Feito:'),
    # (decisão do dono: «...») → (...)
    (re.compile(r'\(decisão do dono: «([^»]*)»\)'), r'(\1)'),
    # cabeçalhos e notas antigos de changelog
    (re.compile(r'### Novidades & melhorias do dono'), '### Novidades & melhorias'),
    (re.compile(r'### Nota para o dono'), '### Nota operacional'),
    (re.compile(r'\*\*Nota para o dono\*\*'), '**Nota**'),
    (re.compile(r'sem acção do dono'), 'sem acção manual'),
    (re.compile(r'o dono cola'), 'colam-se'),
    (re.compile(r'\(roadmap, dono: .*?»\)', re.S), '(roadmap)'),
    (re.compile(r'### Correcções & ajustes do dono'), '### Correcções & ajustes'),
    (re.compile(r'### Melhorias do dono \(8 pedidos\)'), '### Melhorias'),
    (re.compile(r'o Android do dono reporta'), 'o Android reporta'),
]

FILES = ['CHANGELOG.md', 'CHANGELOG.pt.md', 'ROADMAP.md', 'ROADMAP.pt.md',
         'docs/FIREBASE-GUIA.md', 'docs/DISCORD-BOT-GUIA.md', 'README.md', 'README.pt.md',
         'INSTALACAO.md', 'INSTALLATION.md', 'CONTRIBUTING.md', 'CONTRIBUTING.pt.md',
         'CODE_OF_CONDUCT.md', 'CODE_OF_CONDUCT.pt.md']
for rel in FILES:
    p = ROOT / rel
    if not p.exists():
        continue
    t = p.read_text(encoding='utf-8')
    orig = t
    for rx, rep in RULES:
        t = rx.sub(rep, t)
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print(f'OK {rel}')
    else:
        print(f'--  {rel}')
