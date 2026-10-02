# -*- coding: utf-8 -*-
# v2.79.0 — chaves th.customize* / th.font* / th.look_<xcoder…> ×8 línguas
# (tela «Personalizar aparência»: visual inteiro + fonte do texto; 6 temas do xcoder/Acode)
# Âncora: prefixo "'th.look_sand': '...', 'th.look_lavender': '...', 'th.look_mint': '...', 'th.look_slate': '...'"
# (único por secção de língua). Idempotente POR SECÇÃO.
import io

BASE = '/home/z/my-project/src/lib/i18n/'

# (ficheiro, valor de th.look_slate, customize, customizeHint, font, fontDefault, fontHint)
ENTRIES = [
    ('dicts-1.ts', 'Ardósia',
     'Personalizar aparência',
     'Modo, ambiente, cor de destaque e fonte do texto — em todo o site.',
     'Fonte do texto',
     'Padrão do sistema',
     'Aplica-se a todo o site — letras, menus e botões. A fonte fica guardada neste dispositivo.'),
    ('dicts-1.ts', 'Slate',
     'Customize appearance',
     'Mode, theme, accent colour and text font — across the whole site.',
     'Text font',
     'System default',
     'Applies to the whole site — letters, menus and buttons. The font is saved on this device.'),
    ('dicts-1.ts', 'Pizarra',
     'Personalizar apariencia',
     'Modo, ambiente, color de acento y fuente del texto — en todo el sitio.',
     'Fuente del texto',
     'Predeterminada del sistema',
     'Se aplica a todo el sitio — letras, menús y botones. La fuente queda guardada en este dispositivo.'),
    ('dicts-2.ts', 'Ardoise',
     'Personnaliser le thème',
     'Mode, thème, couleur de mise en avant et police — partout sur le site.',
     'Police du texte',
     'Défaut du système',
     'Vaut pour tout le site — textes, menus et boutons. La police est enregistrée sur cet appareil.'),
    ('dicts-2.ts', 'Schiefer',
     'Aussehen anpassen',
     'Modus, Umgebung, Akzentfarbe und Textschrift — auf der ganzen Website.',
     'Textschrift',
     'Systemstandard',
     'Gilt für die ganze Website — Texte, Menüs und Schaltflächen. Die Schrift wird auf diesem Gerät gespeichert.'),
    ('dicts-2.ts', 'الأردواز',
     'تخصيص المظهر',
     'الوضع والبيئة ولون التمييز وخط النص — في الموقع كله.',
     'خط النص',
     'افتراضي النظام',
     'ينطبق على الموقع كله — النصوص والقوائم والأزرار. تُحفظ الخط على هذا الجهاز.'),
    ('dicts-3.ts', 'Mawe',
     'Pamba mwonekano',
     'Hali, mazingira, rangi ya kuzingatia na fonti ya maandishi — kwenye tovuti yote.',
     'Fonti ya maandishi',
     'Chaguo-msingi la mfumo',
     'Inatumika kwenye tovuti yote — maandishi, menyu na vitufe. Fonti huhifadhiwa kwenye kifaa hiki.'),
    ('dicts-3.ts', '石板',
     '自定义外观',
     '模式、环境、强调色和文本字体 — 适用于全站。',
     '文本字体',
     '系统默认',
     '适用于全站——文字、菜单和按钮。字体保存在此设备上。'),
]

# nomes próprios dos temas do xcoder — iguais nas 8 línguas
LOOK_NAMES = ", 'th.look_xcoder': 'Xcoder', 'th.look_aurora': 'Aurora', 'th.look_nord': 'Nord', 'th.look_matcha': 'Matcha', 'th.look_mocha': 'Mocha', 'th.look_sakura': 'Sakura',"

for fname, slate_v, k_cust, k_hint, k_font, k_fdef, k_fhint in ENTRIES:
    p = BASE + fname
    txt = io.open(p, encoding='utf-8').read()
    anchor = "'th.look_slate': '%s'," % slate_v
    if anchor not in txt:
        raise SystemExit('ANCORA NAO ENCONTRADA: %s [%s]' % (fname, slate_v))
    tail = txt.split(anchor, 1)[1]
    line_tail = tail.split('\n', 1)[0]
    if 'th.customize' in line_tail:
        print('SKIP (secção já tem th.customize):', fname, '[%s]' % slate_v); continue
    new_keys = (" 'th.customize': '%s', 'th.customizeHint': '%s', 'th.font': '%s',"
                " 'th.fontDefault': '%s', 'th.fontHint': '%s'%s"
                % (k_cust, k_hint, k_font, k_fdef, k_fhint, LOOK_NAMES))
    txt = txt.replace(anchor, anchor + new_keys, 1)
    io.open(p, 'w', encoding='utf-8').write(txt)
    print('OK %s [%s] +10 chaves' % (fname, slate_v))
print('DONE i18n appearance screen')
