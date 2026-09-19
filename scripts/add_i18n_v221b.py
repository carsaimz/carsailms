# -*- coding: utf-8 -*-
# v2.21b — chave asg.submittedOk em falta (apanhada pela auditoria de uso)
import io

KEYS = {
    'PT': 'Entrega enviada — o formador já a pode corrigir',
    'EN': 'Submission sent — the instructor can now grade it',
    'ES': 'Entrega enviada — el instructor ya puede corregirla',
    'FR': 'Devoir envoyé — le formateur peut maintenant le corriger',
    'DE': 'Abgabe gesendet — der Dozent kann sie jetzt bewerten',
    'AR': 'تم إرسال التسليم — يمكن للمدرّب تصحيحه الآن',
    'SW': 'Kazi imetumwa — mkufunzi sasa anaweza kuisahihisha',
    'ZH': '提交已发送——讲师现在可以批改了',
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

for path, langs in TARGETS:
    src = io.open(path, 'r', encoding='utf-8').read()
    for lang in langs:
        if "'asg.submittedOk'" in src:
            print(f'{lang}: já presente'); continue
        m = src.find("'asg.submittedOn':")
        if m < 0:
            m = src.find("'asg.due':")
        if m < 0:
            print(f'ERRO âncora {lang}'); continue
        j = src.find('\n', m)
        val = KEYS[lang].replace("'", "\\'")
        src = src[:j] + f"\n  'asg.submittedOk': '{val}'," + src[j:]
    io.open(path, 'w', encoding='utf-8').write(src)
    print(f'{path}: ok')
