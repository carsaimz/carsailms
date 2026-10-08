#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.108 — adiciona chaves i18n 'in.lessonDesc' + 'in.lessonDescPh' ×8 idiomas.
Idempotente: se a chave já existir no ficheiro, SKIP.
Inserção: imediatamente ANTES da linha '  'in.module':' de cada secção de idioma
(dicts-1: pt,en,es · dicts-2: fr,de,ar · dicts-3: sw,zh)."""
import re, sys

BASE = '/home/z/my-project/src/lib/i18n'
KEYS = {
    'pt': ("Descrição da aula", "Resumo curto que o aluno vê por baixo do título (opcional)"),
    'en': ("Lesson description", "Short summary shown to students under the title (optional)"),
    'es': ("Descripción de la lección", "Resumen breve que el alumno ve bajo el título (opcional)"),
    'fr': ("Description de la leçon", "Résumé court affiché sous le titre (facultatif)"),
    'de': ("Lektionsbeschreibung", "Kurze Zusammenfassung, die Studierende unter dem Titel sehen (optional)"),
    'ar': ("وصف الدرس", "ملخص قصير يظهر للطالب تحت العنوان (اختياري)"),
    'sw': ("Maelezo ya somo", "Muhtasari mfupi unaonekana na mwanafunzi chini ya kichwa (hiari)"),
    'zh': ("课程简介", "显示在标题下方的简短摘要（可选）"),
}
FILES = {
    'dicts-1.ts': ['pt', 'en', 'es'],
    'dicts-2.ts': ['fr', 'de', 'ar'],
    'dicts-3.ts': ['sw', 'zh'],
}
# apóstrofos escapados à moda do repo (\' dentro de strings com plicas)
def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'")

total = 0
for fname, langs in FILES.items():
    path = f'{BASE}/{fname}'
    src = open(path, encoding='utf-8').read()
    if "in.lessonDesc" in src:
        print(f'SKIP {fname} (in.lessonDesc já existe)')
        continue
    it = iter(langs)
    def repl(m):
        lang = next(it)
        d, ph = KEYS[lang]
        return (f"  'in.lessonDesc': '{esc(d)}', 'in.lessonDescPh': '{esc(ph)}',\n"
                f"  'in.module':")
    new, n = re.subn(r"^  'in\.module':", repl, src, flags=re.M)
    if n != len(langs):
        print(f'ERRO {fname}: esperava {len(langs)} âncoras, achei {n}'); sys.exit(1)
    open(path, 'w', encoding='utf-8').write(new)
    total += n
    print(f'OK {fname}: +in.lessonDesc ×{n}')
print(f'CONCLUÍDO — {total} secções actualizadas')
