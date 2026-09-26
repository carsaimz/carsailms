#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.52 (Lote U): adiciona as 10 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (o correcto, como no v250/v251):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncora única: cal.noItems (contagem esperada [3,3,2])

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

NEW = {
    'cal.noItems': [
        # cal.* — exportação do calendário em .ics (U-1)
        ('cal.exportIcs', {'pt': 'Adicionar ao calendário (.ics)', 'en': 'Add to calendar (.ics)', 'es': 'Añadir al calendario (.ics)', 'fr': 'Ajouter au calendrier (.ics)', 'de': 'Zum Kalender hinzufügen (.ics)', 'ar': 'أضف إلى التقويم (.ics)', 'sw': 'Ongeza kwa kalenda (.ics)', 'zh': '添加到日历（.ics）'}),
        ('cal.exportIcsOk', {'pt': 'Calendário exportado — abre o ficheiro no Google/Apple/Outlook', 'en': 'Calendar exported — open the file in Google/Apple/Outlook', 'es': 'Calendario exportado — abre el archivo en Google/Apple/Outlook', 'fr': 'Calendrier exporté — ouvre le fichier dans Google/Apple/Outlook', 'de': 'Kalender exportiert — öffne die Datei in Google/Apple/Outlook', 'ar': 'تم تصدير التقويم — افتح الملف في Google/Apple/Outlook', 'sw': 'Kalenda imehamishwa — fungua faili kwa Google/Apple/Outlook', 'zh': '日历已导出 — 在 Google/Apple/Outlook 中打开该文件'}),
        # lr.* — avaliação rápida por aula (U-3)
        ('lr.title', {'pt': 'Esta aula foi útil?', 'en': 'Was this lesson useful?', 'es': '¿Fue útil esta lección?', 'fr': 'Cette leçon a-t-elle été utile ?', 'de': 'War diese Lektion nützlich?', 'ar': 'هل كانت هذه الحصة مفيدة؟', 'sw': 'Somo hili lilikuwa na manufaa?', 'zh': '这节课有帮助吗？'}),
        ('lr.thanks', {'pt': 'Obrigado pelo voto!', 'en': 'Thanks for your vote!', 'es': '¡Gracias por tu voto!', 'fr': 'Merci pour ton vote !', 'de': 'Danke für deine Stimme!', 'ar': 'شكراً لتصويتك!', 'sw': 'Asante kwa kura yako!', 'zh': '感谢你的投票！'}),
        # hm.* — mapa de calor de estudo (U-4)
        ('hm.title', {'pt': 'Mapa de calor de estudo', 'en': 'Study heatmap', 'es': 'Mapa de calor de estudio', 'fr': 'Carte thermique d\u2019étude', 'de': 'Lern-Heatmap', 'ar': 'خريطة حرارية للدراسة', 'sw': 'Ramani ya joto ya masomo', 'zh': '学习热力图'}),
        ('hm.hint', {'pt': '{n} dias activos nos últimos 35', 'en': '{n} active days in the last 35', 'es': '{n} días activos en los últimos 35', 'fr': '{n} jours actifs sur les 35 derniers', 'de': '{n} aktive Tage in den letzten 35', 'ar': '{n} يوماً نشطاً في آخر 35 يوماً', 'sw': 'Siku {n} zinazofanya kazi katika siku 35 zilizopita', 'zh': '最近 35 天中有 {n} 天活跃'}),
        ('hm.less', {'pt': 'Menos', 'en': 'Less', 'es': 'Menos', 'fr': 'Moins', 'de': 'Weniger', 'ar': 'أقل', 'sw': 'Chini', 'zh': '少'}),
        ('hm.more', {'pt': 'Mais', 'en': 'More', 'es': 'Más', 'fr': 'Plus', 'de': 'Mehr', 'ar': 'أكثر', 'sw': 'Zaidi', 'zh': '多'}),
        # rp.* — satisfação nos relatórios do formador (U-3)
        ('rp.thSatisfaction', {'pt': 'Satisfação (👍/👎)', 'en': 'Satisfaction (👍/👎)', 'es': 'Satisfacción (👍/👎)', 'fr': 'Satisfaction (👍/👎)', 'de': 'Zufriedenheit (👍/👎)', 'ar': 'الرضا (👍/👎)', 'sw': 'Kuridhika (👍/👎)', 'zh': '满意度（👍/👎）'}),
    ],
}

def insert_after(path, anchor_key, pairs):
    """Insere os pares numa linha nova após CADA ocorrência da âncora, com a
    língua certa para (ficheiro, ocorrência) segundo LANG_OF."""
    src = open(path, encoding='utf-8').read()
    anchor = f"'{anchor_key}'"
    occ = 0
    out = src
    idx = 0
    while True:
        pos = out.find(anchor, idx)
        if pos == -1:
            break
        occ += 1
        line_end = out.find('\n', pos)
        if line_end == -1:
            line_end = len(out)
        lang = LANG_OF[path].get(occ)
        if lang:
            chunk = ', '.join(f"{q(k)}: {q(tr[lang])}" for k, tr in pairs)
            ins = '\n  ' + chunk + ','
            out = out[:line_end] + ins + out[line_end:]
            idx = line_end + len(ins)
        else:
            idx = line_end
    open(path, 'w', encoding='utf-8').write(out)
    return occ

print('=== v2.52: inserção das chaves do Lote U ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

# verificação rápida: cada chave nova deve ter 8 ocorrências NO TOTAL
# (3 em dicts-1 [pt/en/es] + 3 em dicts-2 [fr/de/ar] + 2 em dicts-3 [sw/zh])
import re
all_keys = [k for pairs in NEW.values() for k, _ in pairs]
ok = True
for k in all_keys:
    total = sum(len(re.findall(re.escape(q(k)) + ':', open(f, encoding='utf-8').read())) for f in FILES)
    if total != 8:
        print(f"ERRO: {k} tem {total} ocorrências no total (esperado 8)")
        ok = False
if ok:
    print('OK: todas as chaves presentes ×8 línguas (3+3+2)')
