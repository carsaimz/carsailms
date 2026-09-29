#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.65 (Lote T): 22 chaves novas ×8 línguas + actualização de 2 valores
#   T-1 dispositivo: ads.targetDevice/targetDeviceHint/deviceAll/deviceNative/
#       deviceWeb (5)
#   T-3 pré-visualização segmentada: ads.segPrevTitle/segPrevLang/segPrevCountry/
#       segPrevDevice/segPrevAny/segPrevSee/segPrevHide (7)
#   T-2 relatório mensal: ads.monthlyTitle/monthlyHint/monthlyPrint/monthlySub/
#       monthlyEmpty/monthlyValue (6)
#   T-5 verificação com dados do curso: co.showGradesOnVerify/showGradesHint +
#       verify.workload/finalGrade (4)
#   Valor actualizado (T-4): ads.freqCap + ads.freqCapHint passam a aplicar-se
#       ao formato do próprio anúncio (banner/nativo também)
# Mapeamento (ficheiro, ocorrência) → língua:
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras em cadeia:
#   ads.winnerClear   → ads.* (18 chaves do Lote T)
#   co.workloadHours  → co.showGrades* (2 chaves)
#   verify.kindPath   → verify.workload/finalGrade (2 chaves)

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

# ── T-1: segmentação por dispositivo ─────────────────────────────────────
DEVICE = [
    ('ads.targetDevice', {'pt': 'Dispositivo (opcional)', 'en': 'Device (optional)', 'es': 'Dispositivo (opcional)', 'fr': 'Appareil (facultatif)', 'de': 'Gerät (optional)', 'ar': 'الجهاز (اختياري)', 'sw': 'Kifaa (hiari)', 'zh': '设备（可选）'}),
    ('ads.targetDeviceHint', {'pt': "Vazio = todos os dispositivos; 'native' = só na app Android; 'web' = só no navegador", 'en': "Empty = all devices; 'native' = Android app only; 'web' = browser only", 'es': "Vacío = todos los dispositivos; 'native' = solo la app Android; 'web' = solo el navegador", 'fr': "Vide = tous les appareils ; « native » = uniquement l'appli Android ; « web » = uniquement le navigateur", 'de': "Leer = alle Geräte; 'native' = nur Android-App; 'web' = nur Browser", 'ar': "فارغ = كل الأجهزة؛ 'native' = تطبيق أندرويد فقط؛ 'web' = المتصفح فقط", 'sw': "Tupu = vifaa vyote; 'native' = programu ya Android pekee; 'web' = kivinjari pekee", 'zh': "留空 = 所有设备；'native' = 仅安卓应用；'web' = 仅浏览器"}),
    ('ads.deviceAll', {'pt': 'Todos os dispositivos', 'en': 'All devices', 'es': 'Todos los dispositivos', 'fr': 'Tous les appareils', 'de': 'Alle Geräte', 'ar': 'كل الأجهزة', 'sw': 'Vifaa vyote', 'zh': '所有设备'}),
    ('ads.deviceNative', {'pt': 'Só na app nativa', 'en': 'Native app only', 'es': 'Solo en la app nativa', 'fr': "Uniquement l'appli native", 'de': 'Nur native App', 'ar': 'التطبيق الأصلي فقط', 'sw': 'Programu asili pekee', 'zh': '仅原生应用'}),
    ('ads.deviceWeb', {'pt': 'Só no navegador', 'en': 'Browser only', 'es': 'Solo en el navegador', 'fr': 'Uniquement le navigateur', 'de': 'Nur Browser', 'ar': 'المتصفح فقط', 'sw': 'Kivinjari pekee', 'zh': '仅浏览器'}),
]
# ── T-3: pré-visualização segmentada ─────────────────────────────────────
SEGSIM = [
    ('ads.segPrevTitle', {'pt': 'Pré-visualização segmentada', 'en': 'Segmented preview', 'es': 'Vista previa segmentada', 'fr': 'Aperçu segmenté', 'de': 'Segmentierte Vorschau', 'ar': 'معاينة مجزأة', 'sw': 'Onyesho la segimenti', 'zh': '分段预览'}),
    ('ads.segPrevLang', {'pt': 'Idioma do visitante', 'en': "Visitor's language", 'es': 'Idioma del visitante', 'fr': 'Langue du visiteur', 'de': 'Sprache des Besuchers', 'ar': 'لغة الزائر', 'sw': 'Lugha ya mtumiaji', 'zh': '访客语言'}),
    ('ads.segPrevCountry', {'pt': 'País do visitante', 'en': "Visitor's country", 'es': 'País del visitante', 'fr': 'Pays du visiteur', 'de': 'Land des Besuchers', 'ar': 'بلد الزائر', 'sw': 'Nchi ya mtumiaji', 'zh': '访客国家/地区'}),
    ('ads.segPrevDevice', {'pt': 'Dispositivo do visitante', 'en': "Visitor's device", 'es': 'Dispositivo del visitante', 'fr': 'Appareil du visiteur', 'de': 'Gerät des Besuchers', 'ar': 'جهاز الزائر', 'sw': 'Kifaa cha mtumiaji', 'zh': '访客设备'}),
    ('ads.segPrevAny', {'pt': 'Qualquer', 'en': 'Any', 'es': 'Cualquiera', 'fr': "N'importe lequel", 'de': 'Beliebig', 'ar': 'أي واحد', 'sw': 'Yoyote', 'zh': '任意'}),
    ('ads.segPrevSee', {'pt': 'Este visitante VERIA o anúncio', 'en': 'This visitor WOULD see the ad', 'es': 'Este visitante SÍ vería el anuncio', 'fr': 'Ce visiteur VERRAIT la publicité', 'de': 'Dieser Besucher WÜRDE die Anzeige sehen', 'ar': 'سيرى هذا الزائر الإعلان', 'sw': 'Mtumiaji huyo ANGEONA tangazo', 'zh': '该访客会看到此广告'}),
    ('ads.segPrevHide', {'pt': 'Este visitante NÃO veria o anúncio (fora da segmentação)', 'en': 'This visitor would NOT see the ad (outside targeting)', 'es': 'Este visitante NO vería el anuncio (fuera de la segmentación)', 'fr': 'Ce visiteur ne verrait PAS la publicité (hors ciblage)', 'de': 'Dieser Besucher würde die Anzeige NICHT sehen (außerhalb des Targetings)', 'ar': 'لن يرى هذا الزائر الإعلان (خارج الاستهداف)', 'sw': 'Mtumiaji huyo ASINGEONA tangazo (nje ya uchaguzi)', 'zh': '该访客不会看到此广告（不在定向范围内）'}),
]
# ── T-2: relatório mensal em PDF ─────────────────────────────────────────
MONTHLY = [
    ('ads.monthlyTitle', {'pt': 'Relatório mensal (PDF)', 'en': 'Monthly report (PDF)', 'es': 'Informe mensual (PDF)', 'fr': 'Rapport mensuel (PDF)', 'de': 'Monatsbericht (PDF)', 'ar': 'تقرير شهري (PDF)', 'sw': 'Ripoti ya mwezi (PDF)', 'zh': '月度报告（PDF）'}),
    ('ads.monthlyHint', {'pt': 'Resumo do mês escolhido — totais, CTR, gráfico diário e valor simulado; imprima ou guarde como PDF', 'en': 'Summary of the chosen month — totals, CTR, daily chart and simulated value; print or save as PDF', 'es': 'Resumen del mes elegido — totales, CTR, gráfico diario y valor simulado; imprime o guarda como PDF', 'fr': 'Résumé du mois choisi — totaux, CTR, graphique quotidien et valeur simulée ; imprimez ou enregistrez en PDF', 'de': 'Zusammenfassung des gewählten Monats — Gesamtsummen, CTR, Tagesdiagramm und simulierter Wert; drucken oder als PDF speichern', 'ar': 'ملخص الشهر المختار — الإجماليات ومعدل النقر ومخطط يومي وقيمة تقديرية؛ اطبع أو احفظ كملف PDF', 'sw': 'Muhtasari wa mwezi uliochaguliwa — jumla, CTR, chati ya kila siku na thamani iliyosimuliwa; chapisha au hifadhi kama PDF', 'zh': '所选月份的摘要——总计、CTR、每日图表和模拟价值；打印或保存为 PDF'}),
    ('ads.monthlyPrint', {'pt': 'Imprimir / Guardar PDF', 'en': 'Print / Save PDF', 'es': 'Imprimir / Guardar PDF', 'fr': 'Imprimer / Enregistrer en PDF', 'de': 'Drucken / Als PDF speichern', 'ar': 'طباعة / حفظ PDF', 'sw': 'Chapisha / Hifadhi PDF', 'zh': '打印 / 保存 PDF'}),
    ('ads.monthlySub', {'pt': 'Relatório mensal de campanha (simulado)', 'en': 'Monthly campaign report (simulated)', 'es': 'Informe mensal de campaña (simulado)', 'fr': 'Rapport mensuel de campagne (simulé)', 'de': 'Monatlicher Kampagnenbericht (simuliert)', 'ar': 'تقرير شهري للحملة (محاكى)', 'sw': 'Ripoti ya kila mwezi ya kampeni (iliyosimuliwa)', 'zh': '月度广告活动报告（模拟）'}),
    ('ads.monthlyEmpty', {'pt': 'Sem impressões registadas neste mês', 'en': 'No impressions recorded this month', 'es': 'Sin impresiones registradas este mes', 'fr': 'Aucune impression enregistrée ce mois-ci', 'de': 'Keine Impressionen in diesem Monat erfasst', 'ar': 'لا ظهور مسجل هذا الشهر', 'sw': 'Hakuna maonyesho yaliyorekodiwa mwezi huu', 'zh': '本月没有记录展示'}),
    ('ads.monthlyValue', {'pt': 'Valor simulado do mês: {value} (CPM {cpm} — nada é cobrado)', 'en': 'Simulated value for the month: {value} (CPM {cpm} — nothing is charged)', 'es': 'Valor simulado del mes: {value} (CPM {cpm} — no se cobra nada)', 'fr': 'Valeur simulée du mois : {value} (CPM {cpm} — rien n’est facturé)', 'de': 'Simulierter Monatswert: {value} (CPM {cpm} — es wird nichts berechnet)', 'ar': 'القيمة المُحاكاة للشهر: {value} (CPM {cpm} — لا يتم تحصيل أي شيء)', 'sw': 'Thamani iliyosimuliwa ya mwezi: {value} (CPM {cpm} — hakuna malipo)', 'zh': '本月模拟价值：{value}（CPM {cpm}——不收取任何费用）'}),
]
# ── T-5: verificação pública com dados do curso ─────────────────────────
CERTVERIFY = [
    ('co.showGradesOnVerify', {'pt': 'Mostrar carga horária e nota na verificação pública', 'en': 'Show workload and grade on public verification', 'es': 'Mostrar carga horaria y nota en la verificación pública', 'fr': 'Afficher la charge horaire et la note sur la vérification publique', 'de': 'Stundenumfang und Note in der öffentlichen Verifizierung anzeigen', 'ar': 'إظهار العبء الساعي والدرجة في التحقق العام', 'sw': 'Onyesha mzigo wa saa na alama kwenye uthibitisho wa umma', 'zh': '在公开验证中显示学时和成绩'}),
    ('co.showGradesHint', {'pt': 'Ao activar, /verify/<serial> mostra a carga horária do curso e a nota final do estudante (média dos quizzes)', 'en': 'When enabled, /verify/<serial> shows the course workload and the student final grade (quiz average)', 'es': 'Al activarlo, /verify/<serial> muestra la carga horaria del curso y la nota final del estudiante (promedio de quizzes)', 'fr': 'Une fois activé, /verify/<serial> affiche la charge horaire du cours et la note finale de l’étudiant (moyenne des quiz)', 'de': 'Wenn aktiviert, zeigt /verify/<serial> den Stundenumfang des Kurses und die Endnote des Studenten (Quiz-Durchschnitt)', 'ar': 'عند التفعيل، تعرض /verify/<serial> العبء الساعي للدورة والدرجة النهائية للطالب (متوسط الاختبارات)', 'sw': 'Inapowashwa, /verify/<serial> inaonyesha mzigo wa saa wa kozi na alama za mwisho za mwanafunzi (wastani wa maswali)', 'zh': '启用后，/verify/<serial> 会显示课程学时和学生最终成绩（测验平均分）'}),
]
VERIFYROWS = [
    ('verify.workload', {'pt': 'Carga horária', 'en': 'Workload', 'es': 'Carga horaria', 'fr': 'Charge horaire', 'de': 'Stundenumfang', 'ar': 'العبء الساعي', 'sw': 'Mzigo wa saa', 'zh': '学时'}),
    ('verify.finalGrade', {'pt': 'Nota final', 'en': 'Final grade', 'es': 'Nota final', 'fr': 'Note finale', 'de': 'Endnote', 'ar': 'الدرجة النهائية', 'sw': 'Alama za mwisho', 'zh': '最终成绩'}),
]

# ── T-4: valores actualizados (freqCap passa a valer para banner/nativo) ─
VALUE_UPDATES = [
    # ads.freqCap
    ("'ads.freqCap': 'Limite diário da intersticial'",
     "'ads.freqCap': 'Limite diário por anúncio'"),
    ("'ads.freqCap': 'Interstitial daily cap'",
     "'ads.freqCap': 'Per-ad daily cap'"),
    ("'ads.freqCap': 'Límite diario del intersticial'",
     "'ads.freqCap': 'Límite diario por anuncio'"),
    ("'ads.freqCap': 'Plafond quotidien de l\\'interstitiel'",
     "'ads.freqCap': 'Plafond quotidien par annonce'"),
    ("'ads.freqCap': 'Tägliches Interstitial-Limit'",
     "'ads.freqCap': 'Tägliches Limit pro Anzeige'"),
    ("'ads.freqCap': 'الحد اليومي للإعلان البيني'",
     "'ads.freqCap': 'حد يومي لكل إعلان'"),
    ("'ads.freqCap': 'Kikomo cha kila siku cha interstitial'",
     "'ads.freqCap': 'Kikomo cha kila siku kwa tangazo'"),
    ("'ads.freqCap': '插页式广告每日上限'",
     "'ads.freqCap': '每广告每日上限'"),
    # ads.freqCapHint
    ("'ads.freqCapHint': 'Máximo por utilizador/dia (0 = sem limite; predefinição 3)'",
     "'ads.freqCapHint': 'Máximo de impressões/dia para o formato do anúncio (0 = sem limite; a intersticial continua 1× por sessão)'"),
    ("'ads.freqCapHint': 'Max per user/day (0 = unlimited; default 3)'",
     "'ads.freqCapHint': 'Max impressions/day for the ad format (0 = unlimited; interstitial still 1× per session)'"),
    ("'ads.freqCapHint': 'Máximo por usuario/día (0 = sin límite; predeterminado 3)'",
     "'ads.freqCapHint': 'Máximo de impresiones/día para el formato del anuncio (0 = sin límite; el intersticial sigue 1× por sesión)'"),
    ("'ads.freqCapHint': 'Maximum par utilisateur/jour (0 = illimité ; par défaut 3)'",
     "'ads.freqCapHint': \"Impressions maximum/jour pour le format de l'annonce (0 = illimité ; l'interstitiel reste 1× par session)\""),
    ("'ads.freqCapHint': 'Max. pro Benutzer/Tag (0 = unbegrenzt; Standard 3)'",
     "'ads.freqCapHint': 'Max. Impressionen/Tag für das Anzeigenformat (0 = unbegrenzt; Interstitial weiterhin 1× pro Sitzung)'"),
    ("'ads.freqCapHint': 'الحد الأقصى لكل مستخدم/يوم (0 = بلا حد؛ الافتراضي 3)'",
     "'ads.freqCapHint': 'الحد الأقصى للظهور/يوم لصيغة الإعلان (0 = بلا حد؛ البيني يبقى مرة واحدة لكل جلسة)'"),
    ("'ads.freqCapHint': 'Kiwango cha juu kwa mtumiaji/siku (0 = bila kikomo; chaguo-msingi 3)'",
     "'ads.freqCapHint': 'Upeo wa maonyesho/siku kwa umbizo la tangazo (0 = bila kikomo; interstitial bado mara 1 kwa kipindi)'"),
    ("'ads.freqCapHint': '每用户/每天上限（0 = 无限制；默认 3）'",
     "'ads.freqCapHint': '该广告格式每日展示上限（0 = 无限制；插页式仍为每次会话 1 次）'"),
]

GROUPS = [
    ('ads.winnerClear', DEVICE + SEGSIM + MONTHLY),
    ('co.workloadHours', CERTVERIFY),
    ('verify.kindPath', VERIFYROWS),
]

import sys

def process(path):
    with open(path, encoding='utf-8') as f:
        lines = f.readlines()
    langs = LANG_OF[path]
    for anchor, group in GROUPS:
        hits = [i for i, l in enumerate(lines) if f"'{anchor}':" in l]
        if len(hits) != len(langs):
            print(f'ERRO {path}: âncora {anchor} tem {len(hits)} ocorrências (esperadas {len(langs)})')
            sys.exit(1)
        hits.sort(reverse=True)  # insere de baixo para cima
        for n, i in zip(sorted(langs.keys(), reverse=True), hits):
            lang = langs[n]
            block = ' ' + ' '.join(f"{q(k)}: {q(v[lang])}," for k, v in group)
            lines.insert(i + 1, block + '\n')
    # actualizações de valor (T-4) — substituição literal exacta
    nup = 0
    content = ''.join(lines)
    for old, new in VALUE_UPDATES:
        if old in content:
            content = content.replace(old, new)
            nup += 1
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'OK {path}: +{sum(len(g) for _, g in GROUPS)} chaves ×{len(langs)} · {nup} valores actualizados')

for p in FILES:
    process(p)
print('i18n v2.65 concluído')
