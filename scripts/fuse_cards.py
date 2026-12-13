#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fuse_cards.py — fusão v3.0.0 (100% do projeto)
Percorre todos os .tsx de src/components e garante que TODO <Card> carrega
a assinatura do redesign:
  - carsai-card-lift  → cartões clicáveis (onClick no próprio tag, cursor-pointer,
                        ou embrulhados em <Link>/<a>/<button>)
  - carsai-card-glow  → cartões estáticos (apresentação, gestão, formulário)
Regras: só FORMA — zero cores novas, zero font-family, zero seletores globais.
Cartões que já têm carsai-card-* ficam intocados.
"""
import os
import re
import sys

ROOT = '/home/z/my-project'
TARGET_DIRS = ['src/components']
EXCLUDE_FILES = {'src/components/ui/card.tsx'}
CLICKABLE_RE = re.compile(r'\bonClick\s*=|cursor-pointer')

def find_tag_end(src, start):
    """Dado o índice de '<Card' (ou <Link/<a/<button), devolve (end_index_exclusive, tag_text)
    parando no '>' que fecha o tag de abertura, respeitando strings e aninhamento.
    Backticks: `${...}` empurra/estoura a profundidade contra a base do backtick —
    um '}' literal dentro do template nunca engole o fim do tag."""
    i = start
    n = len(src)
    depth = 0
    state = None  # None | "'" | '"' | '`'
    bt_base = []  # profundidade na entrada de cada backtick
    while i < n:
        c = src[i]
        if state == "'":
            if c == '\\':
                i += 2
                continue
            if c == "'":
                state = None
        elif state == '"':
            if c == '\\':
                i += 2
                continue
            if c == '"':
                state = None
        elif state == '`':
            if c == '\\':
                i += 2
                continue
            if c == '`':
                state = None
                if bt_base:
                    bt_base.pop()
            elif c == '$' and i + 1 < n and src[i + 1] == '{':
                depth += 1
                i += 1
            elif c == '}' and bt_base and depth > bt_base[-1]:
                depth -= 1  # fecha a interpolação ${...}
        else:
            if c == "'":
                state = "'"
            elif c == '"':
                state = '"'
            elif c == '`':
                state = '`'
                bt_base.append(depth)
            elif c == '{' or c == '(':
                depth += 1
            elif c == '}' or c == ')':
                depth -= 1
            elif c == '=' and i + 1 < n and src[i + 1] == '>':
                i += 1  # seta => não fecha tag
            elif c == '>' and depth <= 0:
                return i + 1, src[start:i + 1]
        i += 1
    return n, src[start:n]

def insert_class(tag_text, cls):
    """Insere cls dentro do className do tag de abertura. Devolve novo texto ou None."""
    if cls in tag_text:
        return None
    m = re.search(r'className\s*=\s*"', tag_text)
    if m:
        qpos = m.end()
        end = tag_text.index('"', qpos)
        return tag_text[:end] + ' ' + cls + tag_text[end:]
    m = re.search(r'className\s*=\s*\{`', tag_text)
    if m:
        bpos = m.end()
        end = tag_text.index('`', bpos)
        return tag_text[:end] + ' ' + cls + tag_text[end:]
    m = re.search(r'className\s*=\s*\{', tag_text)
    if m:
        rest = tag_text[m.end():]
        q = rest.find('"')
        if q != -1:
            end = rest.index('"', q + 1)
            return tag_text[:m.end() + end] + ' ' + cls + tag_text[m.end() + end:]
    return None

def collect_wrapper_spans(src):
    """Devolve lista de (start, end) de blocos <Link>/<a>/<button> ... </…> cujo
    conteúdo pode embrulhar um Card (tornando-o clicável)."""
    open_re = re.compile(r'<(Link|a|button)(?=[\s>/])')
    spans = []
    stack = []  # (tagname, start)
    for m in open_re.finditer(src):
        name = m.group(1)
        tag_end, _ = find_tag_end(src, m.start())
        self_closing = src[tag_end - 2:tag_end] == '/>'
        if self_closing:
            spans.append((m.start(), tag_end))
            continue
        stack.append((name, m.start()))
        # fechar blocos já terminados antes deste (varredura simplificada abaixo)
    # fechar por ocorrência de </name> em ordem
    close_re = re.compile(r'</(Link|a|button)>')
    closes = [(m.start(), m.group(1)) for m in close_re.finditer(src)]
    ci = 0
    spans2 = []
    stack = []
    events = []
    for m in open_re.finditer(src):
        events.append((m.start(), 'open', m.group(1)))
    for pos, name in closes:
        events.append((pos, 'close', name))
    events.sort(key=lambda e: (e[0], 0 if e[1] == 'open' else 1))
    for pos, kind, name in events:
        if kind == 'open':
            stack.append((name, pos))
        else:
            for j in range(len(stack) - 1, -1, -1):
                if stack[j][0] == name:
                    spans2.append((stack[j][1], pos))
                    del stack[j:]
                    break
    return spans2

def process(path):
    with open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    if '<Card' not in src or re.search(r'<Card(?![a-zA-Z])', src) is None:
        return (0, 0, 0)
    wrappers = collect_wrapper_spans(src)
    card_re = re.compile(r'<Card(?![a-zA-Z])')
    out = []
    last = 0
    lift_n = glow_n = skip_n = 0
    for m in card_re.finditer(src):
        start = m.start()
        if start < last:
            continue  # dentro de tag já processado
        tag_end, tag_text = find_tag_end(src, start)
        out.append(src[last:start])
        if 'carsai-card-lift' in tag_text or 'carsai-card-glow' in tag_text:
            skip_n += 1
            out.append(tag_text)
            last = tag_end
            continue
        clickable = bool(CLICKABLE_RE.search(tag_text)) or any(
            w[0] <= start < w[1] for w in wrappers)
        cls = 'carsai-card-lift' if clickable else 'carsai-card-glow'
        new_tag = insert_class(tag_text, cls)
        if new_tag is None:
            # sem className no tag — injeta um
            new_tag = tag_text.replace('<Card', '<Card className="' + cls + '"', 1)
        if clickable:
            lift_n += 1
        else:
            glow_n += 1
        out.append(new_tag)
        last = tag_end
    out.append(src[last:])
    with open(path, 'w', encoding='utf-8') as f:
        f.write(''.join(out))
    return (lift_n, glow_n, skip_n)

def main():
    total_lift = total_glow = total_skip = 0
    for d in TARGET_DIRS:
        for dirpath, dirnames, filenames in os.walk(os.path.join(ROOT, d)):
            dirnames[:] = [x for x in dirnames if x != 'node_modules']
            for fn in sorted(filenames):
                if not fn.endswith('.tsx'):
                    continue
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, ROOT)
                if rel in EXCLUDE_FILES:
                    continue
                lift, glow, skip = process(full)
                if lift or glow:
                    print(f'{rel}: +{lift} lift, +{glow} glow, {skip} já fusionados')
                total_lift += lift
                total_glow += glow
                total_skip += skip
    print(f'\nTOTAL: {total_lift} lift, {total_glow} glow, {total_skip} já existiam')

if __name__ == '__main__':
    main()
