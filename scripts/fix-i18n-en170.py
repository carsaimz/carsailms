#!/usr/bin/env python3
# v2.170 (EN): set.seasonalDesc perde a referência ao gorro no logo
# (removido a pedido do produto) e descreve a neve real + molduras geladas.
import re, pathlib

ROOT = pathlib.Path('/home/z/my-project/src/lib/i18n')
NEW = {
    'pt': 'O site veste-se sozinho nas datas globais: Natal (1–31 de dezembro, com neve em 3 camadas e molduras geladas nos cards e botões), Ano Novo (1 de janeiro), Ramadan, Eid al-Fitr e Eid al-Adha.',
    'en': 'The site dresses up on its own on global dates: Christmas (December 1–31, with three-layer snowfall and frosty frames on cards and buttons), New Year (January 1), Ramadan, Eid al-Fitr and Eid al-Adha.',
    'es': 'El sitio se viste solo en las fechas globales: Navidad (1–31 de diciembre, con nieve en 3 capas y marcos helados en las tarjetas y botones), Año Nuevo (1 de enero), Ramadán, Eid al-Fitr y Eid al-Adha.',
    'fr': 'Le site se pare tout seul aux dates mondiales : Noël (1–31 décembre, avec neige en 3 couches et bordures givrées sur les cartes et boutons), Nouvel An (1er janvier), Ramadan, Aïd el-Fitr et Aïd el-Adha.',
    'de': 'Die Seite kleidet sich an globalen Daten selbst ein: Weihnachten (1.–31. Dezember, mit Schnee in 3 Ebenen und Frost-Rahmen auf Karten und Buttons), Neujahr (1. Januar), Ramadan, Eid al-Fitr und Eid al-Adha.',
    'ar': 'يتزيّن الموقع تلقائياً في المناسبات العالمية: عيد الميلاد (1–31 ديسمبر مع ثلج على ثلاث طبقات وإطارات جليدية على البطاقات والأزرار)، رأس السنة (1 يناير)، رمضان وعيد الفطر وعيد الأضحى.',
    'sw': 'Tovuti hujivika pekee katika tarehe za kimataifa: Krismasi (1–31 Desemba, lenye theluji ya tabaka matatu na mipinga ya barafu kwenye kadi na vitufe), Mwaka Mpya (1 Januari), Ramadhani, Eid al-Fitr na Eid al-Adha.',
    'zh': '网站在全球节日自动换装：圣诞节（12 月 1–31 日，三层飘雪、卡片与按钮覆上冰霜边框）、新年（1 月 1 日）、斋月、开斋节和宰牲节。',
}
pat = re.compile(r"'set\.seasonalDesc': '[^']*'")
for lang, val in NEW.items():
    f = ROOT / f'dict-{lang}.ts'
    src = f.read_text(encoding='utf-8')
    repl = f"'set.seasonalDesc': '{val}'"
    if not pat.search(src):
        print(f'[ERRO] chave não encontrada em {lang}')
        continue
    src, n = pat.subn(repl, src, count=1)
    if n == 0:
        print(f'[ERRO] substituição falhou em {lang}')
        continue
    f.write_text(src, encoding='utf-8')
    print(f'[ok] {lang}')
print('feito')
