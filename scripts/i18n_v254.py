#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.54 (Lote W): adiciona as 14 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v253):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   cal.exportIcs → cal.webcal* (W-1 WebCal)
#   pf.editProfile → pf.digest* (W-4 preferência de digest)
#   in.addLesson → in.syllabus* (W-2 importação de sílabas)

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
    'cal.exportIcs': [
        # cal.webcal* — URL de subscrição do calendário (W-1)
        ('cal.webcal', {'pt': 'Copiar URL WebCal', 'en': 'Copy WebCal URL', 'es': 'Copiar URL WebCal', 'fr': 'Copier l\u2019URL WebCal', 'de': 'WebCal-URL kopieren', 'ar': 'نسخ رابط WebCal', 'sw': 'Nakili URL ya WebCal', 'zh': '复制 WebCal 链接'}),
        ('cal.webcalOk', {'pt': 'URL de subscrição copiado — cola no Google/Apple Calendar', 'en': 'Subscription URL copied — paste it into Google/Apple Calendar', 'es': 'URL de suscripción copiado — pégalo en Google/Apple Calendar', 'fr': 'URL d\u2019abonnement copié — collez-le dans Google/Apple Agenda', 'de': 'Abo-URL kopiert — in Google/Apple Kalender einfügen', 'ar': 'تم نسخ رابط الاشتراك — الصقه في تقويم Google/Apple', 'sw': 'URL ya usajili imenakiliwa — weka kwenye Google/Apple Calendar', 'zh': '订阅链接已复制 — 粘贴到 Google/Apple 日历'}),
    ],
    'pf.editProfile': [
        # pf.digest* — preferência de digest (W-4)
        ('pf.digestPref', {'pt': 'Resumo automático', 'en': 'Automatic digest', 'es': 'Resumen automático', 'fr': 'Résumé automatique', 'de': 'Automatischer Digest', 'ar': 'الملخص التلقائي', 'sw': 'Muhtasari wa kiotomatiki', 'zh': '自动摘要'}),
        ('pf.digestWeekly', {'pt': 'Semanal', 'en': 'Weekly', 'es': 'Semanal', 'fr': 'Hebdomadaire', 'de': 'Wöchentlich', 'ar': 'أسبوعي', 'sw': 'Kila wiki', 'zh': '每周'}),
        ('pf.digestMonthly', {'pt': 'Mensal', 'en': 'Monthly', 'es': 'Mensual', 'fr': 'Mensuel', 'de': 'Monatlich', 'ar': 'شهري', 'sw': 'Kila mwezi', 'zh': '每月'}),
        ('pf.digestOff', {'pt': 'Desligado', 'en': 'Off', 'es': 'Apagado', 'fr': 'Désactivé', 'de': 'Aus', 'ar': 'إيقاف', 'sw': 'Imezimwa', 'zh': '关闭'}),
        ('pf.digestHint', {'pt': 'Notificação interna, push e e-mail (se o SMTP estiver activo). O cron respeita a tua escolha; sem escolha, fica semanal.', 'en': 'In-app notification, push and email (if SMTP is active). The cron respects your choice; default is weekly.', 'es': 'Notificación interna, push y correo (si el SMTP está activo). El cron respeta tu elección; por defecto, semanal.', 'fr': 'Notification interne, push et e-mail (si le SMTP est actif). Le cron respecte ton choix ; par défaut, hebdomadaire.', 'de': 'In-App-Benachrichtigung, Push und E-Mail (falls SMTP aktiv). Der Cron respektiert deine Wahl; Standard ist wöchentlich.', 'ar': 'إشعار داخلي ودفعة وبريد إلكتروني (إذا كان SMTP مفعلاً). يحترم النظام اختيارك؛ الافتراضي أسبوعي.', 'sw': 'Arifa ya ndani, push na barua pepe (ikiwa SMTP imewashwa). Cron inaheshimu chaguo lako; chaguo-msingi ni kila wiki.', 'zh': '应用内通知、推送和电子邮件（若 SMTP 已启用）。系统会尊重你的选择；默认为每周。'}),
    ],
    'in.addLesson': [
        # in.syllabus* — importação de sílabas sem IA (W-2)
        ('in.syllabusBtn', {'pt': 'Importar sílaba', 'en': 'Import syllabus', 'es': 'Importar temario', 'fr': 'Importer le programme', 'de': 'Lehrplan importieren', 'ar': 'استيراد المنهج', 'sw': 'Ingiza mtaala', 'zh': '导入大纲'}),
        ('in.syllabus', {'pt': 'Importar sílaba do curso', 'en': 'Import course syllabus', 'es': 'Importar el temario del curso', 'fr': 'Importer le programme du cours', 'de': 'Lehrplan des Kurses importieren', 'ar': 'استيراد منهج الدورة', 'sw': 'Ingiza mtaala wa kozi', 'zh': '导入课程大纲'}),
        ('in.syllabusHint', {'pt': 'Cola o plano do curso (uma aula por linha). A numeração (1., 1.2) e os marcadores (-, •) são removidos automaticamente; revê a lista antes de criar as aulas por ordem.', 'en': 'Paste the course plan (one lesson per line). Numbering (1., 1.2) and bullets (-, •) are stripped automatically; review the list before creating the lessons in order.', 'es': 'Pega el plan del curso (una lección por línea). La numeración (1., 1.2) y las viñetas (-, •) se quitan automáticamente; revisa la lista antes de crear las lecciones en orden.', 'fr': 'Colle le plan du cours (une leçon par ligne). La numérotation (1., 1.2) et les puces (-, •) sont retirées automatiquement ; vérifie la liste avant de créer les leçons dans l\u2019ordre.', 'de': 'Füge den Kursplan ein (eine Lektion pro Zeile). Nummerierung (1., 1.2) und Aufzählungszeichen (-, •) werden automatisch entfernt; prüfe die Liste, bevor du die Lektionen der Reihe nach erstellst.', 'ar': 'الصق خطة الدورة (درس واحد في كل سطر). تتم إزالة الترقيم (1.، 1.2) والنقاط (-، •) تلقائياً؛ راجع القائمة قبل إنشاء الدروس بالترتيب.', 'sw': 'Weka mpango wa kozi (somo moja kwa mstari). Nambari (1., 1.2) na alama (-, •) huondolewa kiotomatiki; kagua orodha kabla ya kuunda masomo kwa mpangilio.', 'zh': '粘贴课程计划（每行一节课）。编号（1.、1.2）和列表符号（-、•）会自动去除；创建前请检查列表顺序。'}),
        ('in.syllabusPh', {'pt': '1. Introdução\\n2. Instalação\\n3. Primeiros passos', 'en': '1. Introduction\\n2. Installation\\n3. Getting started', 'es': '1. Introducción\\n2. Instalación\\n3. Primeros pasos', 'fr': '1. Introduction\\n2. Installation\\n3. Premiers pas', 'de': '1. Einführung\\n2. Installation\\n3. Erste Schritte', 'ar': '1. مقدمة\\n2. التثبيت\\n3. الخطوات الأولى', 'sw': '1. Utangulizi\\n2. Usanidi\\n3. Hatua za kwanza', 'zh': '1. 介绍\\n2. 安装\\n3. 入门'}),
        ('in.syllabusParsed', {'pt': '{n} aulas detectadas — revê e confirma:', 'en': '{n} lessons detected — review and confirm:', 'es': '{n} lecciones detectadas — revisa y confirma:', 'fr': '{n} leçons détectées — vérifie et confirme :', 'de': '{n} Lektionen erkannt — prüfen und bestätigen:', 'ar': 'تم اكتشاف {n} درساً — راجع وأكد:', 'sw': 'Masomo {n} yamegunduliwa — kagua na uthibitishe:', 'zh': '已识别 {n} 节课 — 请检查并确认：'}),
        ('in.syllabusCreate', {'pt': 'Criar {n} aulas', 'en': 'Create {n} lessons', 'es': 'Crear {n} lecciones', 'fr': 'Créer {n} leçons', 'de': '{n} Lektionen erstellen', 'ar': 'إنشاء {n} درساً', 'sw': 'Unda masomo {n}', 'zh': '创建 {n} 节课'}),
        ('in.syllabusOk', {'pt': '{n} aulas criadas a partir da sílaba', 'en': '{n} lessons created from the syllabus', 'es': '{n} lecciones creadas a partir del temario', 'fr': '{n} leçons créées à partir du programme', 'de': '{n} Lektionen aus dem Lehrplan erstellt', 'ar': 'تم إنشاء {n} درساً من المنهج', 'sw': 'Masomo {n} yameundwa kutoka kwa mtaala', 'zh': '已从大纲创建 {n} 节课'}),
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

print('=== v2.54: inserção das chaves do Lote W ×8 línguas ===')
for anchor, pairs in NEW.items():
    counts = []
    for f in FILES:
        n = insert_after(f, anchor, pairs)
        counts.append(n)
    print(f"âncora {anchor}: inserções {counts} (esperado [3,3,2])")

# verificação: cada chave nova deve ter 8 ocorrências NO TOTAL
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
