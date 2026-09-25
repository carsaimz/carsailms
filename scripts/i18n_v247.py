#!/usr/bin/env python3
# v2.47 (lote R): novas chaves i18n ×8 línguas
# - st.lessonDone, st.globalProgress, st.globalProgressHint  (âncora: 'st.markComplete')
# - th.look_sand, th.look_lavender, th.look_mint, th.look_slate (âncora: 'th.look_coffee')
import re, sys

# (pt, en, es, fr, de, sw, ar, zh)
ST_LESSON_DONE = ('Aula concluída', 'Lesson complete', 'Lección completada', 'Leçon terminée', 'Lektion abgeschlossen', 'Somo imekamilika', 'تم إكمال الدرس', '课程已完成')
ST_GLOBAL = ('Progresso global', 'Overall progress', 'Progreso global', 'Progression globale', 'Gesamtfortschritt', 'Maendeleo ya jumla', 'التقدم الإجمالي', '总体进度')
ST_GLOBAL_HINT = ('{done} de {total} aulas concluídas nos teus cursos', '{done} of {total} lessons completed across your courses', '{done} de {total} lecciones completadas en tus cursos', '{done} leçons terminées sur {total} dans vos cours', '{done} von {total} Lektionen in deinen Kursen abgeschlossen', '{done} kati ya {total} somo zimekamilika katika kozi zako', 'أكملت {done} من {total} دروس في دوراتك', '已完成课程中的 {done}/{total} 节课')
LOOK_SAND = ('Areia', 'Sand', 'Arena', 'Sable', 'Sand', 'Mchanga', 'الرمل', '沙色')
LOOK_LAVENDER = ('Lavanda', 'Lavender', 'Lavanda', 'Lavande', 'Lavendel', 'Lavenda', 'اللافندر', '薰衣草')
LOOK_MINT = ('Menta', 'Mint', 'Menta', 'Menthe', 'Minze', 'Nanasi', 'النعناع', '薄荷')
LOOK_SLATE = ('Ardósia', 'Slate', 'Pizarra', 'Ardoise', 'Schiefer', 'Mawe', 'الأردواز', '石板')

LANGS = ['pt', 'en', 'es', 'fr', 'de', 'sw', 'ar', 'zh']
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']

def add_keys_after(content, anchor, new_pairs):
    """Insere new_pairs (lista de tuplos 'chave': 'valor') após a N-ésima ocorrência
    da âncora — uma inserção por língua, por ordem pt,en,es,fr,de,sw,ar,zh."""
    idx = 0
    lang = 0
    out = content
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        end = out.find('\n', pos)
        line_end = end if end != -1 else len(out)
        if lang < len(LANGS):
            pairs = new_pairs[lang]  # string já pronta ('k1': 'v1', 'k2': 'v2')
            ins = '\n  ' + pairs + ','
            out = out[:line_end] + ins + out[line_end:]
            idx = line_end + len(ins)
            lang += 1
        else:
            idx = line_end
    return out, lang

def quoted(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

def build(anchor_key, per_lang):
    """per_lang: dict lang -> lista de (chave, valor)"""
    return [', '.join(f"{quoted(k)}: {quoted(v)}" for k, v in per_lang[l]) for l in LANGS]

st_langs = {l: [('st.lessonDone', ST_LESSON_DONE[i]), ('st.globalProgress', ST_GLOBAL[i]), ('st.globalProgressHint', ST_GLOBAL_HINT[i])] for i, l in enumerate(LANGS)}
look_langs = {l: [('th.look_sand', LOOK_SAND[i]), ('th.look_lavender', LOOK_LAVENDER[i]), ('th.look_mint', LOOK_MINT[i]), ('th.look_slate', LOOK_SLATE[i])] for i, l in enumerate(LANGS)}

total = 0
for f in FILES:
    src = open(f, encoding='utf-8').read()
    n_st_before = src.count("'st.lessonDone'")
    n_look_before = src.count("'th.look_sand'")
    src, c1 = add_keys_after(src, "'st.markComplete'", build('st.markComplete', st_langs))
    src, c2 = add_keys_after(src, "'th.look_coffee'", build('th.look_coffee', look_langs))
    open(f, 'w', encoding='utf-8').write(src)
    print(f"{f}: st +{c1} linhas, look +{c2} linhas")
    total += c1 + c2

# verificação: cada chave deve aparecer 8× no TOTAL (8 línguas divididas pelos 3 ficheiros)
KEYS = ['st.lessonDone', 'st.globalProgress', 'st.globalProgressHint', 'th.look_sand', 'th.look_lavender', 'th.look_mint', 'th.look_slate']
ok = True
for k in KEYS:
    total_k = sum(open(f, encoding='utf-8').read().count(f"'{k}'") for f in FILES)
    if total_k != 8:
        print(f"ERRO: '{k}' aparece {total_k}× no total (esperado 8)")
        ok = False
print('OK' if ok else 'FALHOU')
sys.exit(0 if ok else 1)
