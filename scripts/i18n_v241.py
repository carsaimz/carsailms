#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.41: chave i18n nova para o botão "ler mais" dos últimos posts na home.
(Cursos reutilizam h.cta1 = "Explorar cursos", já existente nas 8 línguas.)"""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

# ── chaves NOVAS: [pt, en, es, fr, de, ar, sw, zh] ────────────────────────────
K = {
 'h.morePosts': ['Ler mais posts', 'Read more posts', 'Leer más publicaciones', "Lire plus d'articles", 'Mehr Beiträge lesen', 'اقرأ المزيد من المقالات', 'Soma machapisho zaidi', '阅读更多文章'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
                2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
                3: [('SW', 'sw'), ('ZH', 'zh')]}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added_count = 0
for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]

        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" not in seg:
                new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.41\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added_count += len(new_entries)
            print(f'dicts-{fi}.ts {obj_name} ({lang}): +{len(new_entries)}')
        else:
            print(f'dicts-{fi}.ts {obj_name} ({lang}): nada a inserir')

        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print(f'TOTAL: {added_count} inserções (esperado 8)')
sys.exit(0 if added_count == 8 else 1)
