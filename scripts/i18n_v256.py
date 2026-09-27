#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.56 (Lote Y): adiciona as 20 chaves novas ×8 línguas.
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v255):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   in.syllabusOk → in.module*/syllabusGrouped/syllabusModules2/backup* (Y-1 módulos + Y-4 backup JSON)
#   pod.closedToast → pod.year/closeYearBtn/yearAlreadyClosed/yearClosedToast (Y-2 pódio anual)
#   orgAcc.noCohort → orgAcc.challenge*/noChallenge/activeShort/lessonsShort (Y-3 desafios de turma)
#   c.copy → c.refresh (botão actualizar do desafio)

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
    'in.syllabusOk': [
        # Y-1: módulos nas aulas (editor, player, sílaba)
        ('in.module', {'pt': 'Módulo', 'en': 'Module', 'es': 'Módulo', 'fr': 'Module', 'de': 'Modul', 'ar': 'الوحدة', 'sw': 'Moduli', 'zh': '模块'}),
        ('in.modulePh', {'pt': 'ex.: Módulo 1 — Fundamentos', 'en': 'e.g. Module 1 — Fundamentals', 'es': 'ej.: Módulo 1 — Fundamentos', 'fr': 'ex. : Module 1 — Bases', 'de': 'z. B. Modul 1 — Grundlagen', 'ar': 'مثال: الوحدة 1 — الأساسيات', 'sw': 'mf. Moduli 1 — Misingi', 'zh': '例如：模块 1 — 基础'}),
        ('in.moduleHint', {'pt': 'Etiqueta livre que agrupa aulas no editor, no player e na importação de sílabas.', 'en': 'Free label that groups lessons in the editor, the player and syllabus import.', 'es': 'Etiqueta libre que agrupa lecciones en el editor, el reproductor y la importación de temarios.', 'fr': 'Étiquette libre qui regroupe les leçons dans l\u2019éditeur, le lecteur et l\u2019import de syllabus.', 'de': 'Freies Label, das Lektionen im Editor, im Player und beim Lehrplan-Import gruppiert.', 'ar': 'تسمية حرة تجمع الدروس في المحرر والمشغل وعند استيراد المخطط.', 'sw': 'Lebo huru inayounganisha masomo kwenye kihariri, kicheza na uingizaji wa mtaala.', 'zh': '自由标签，用于在编辑器、播放器和教学大纲导入中对课程分组。'}),
        ('in.syllabusGrouped', {'pt': '{n} aula(s) em {m} módulo(s) — revê e confirma:', 'en': '{n} lesson(s) in {m} module(s) — review and confirm:', 'es': '{n} lección(es) en {m} módulo(s) — revisa y confirma:', 'fr': '{n} leçon(s) dans {m} module(s) — vérifie et confirme :', 'de': '{n} Lektion(en) in {m} Modul(en) — prüfen und bestätigen:', 'ar': '{n} درس(دروس) في {m} وحدة(وحدات) — راجع وأكد:', 'sw': 'Somo({n}) katika moduli({m}) — angalia na udhibiti:', 'zh': '{n} 节课分布在 {m} 个模块 — 请检查并确认：'}),
        ('in.syllabusModules2', {'pt': 'Os cabeçalhos de módulo agrupam as aulas seguintes.', 'en': 'Module headings group the lessons that follow.', 'es': 'Los encabezados de módulo agrupan las lecciones siguientes.', 'fr': 'Les en-têtes de module regroupent les leçons qui suivent.', 'de': 'Modul-Überschriften gruppieren die folgenden Lektionen.', 'ar': 'تجمّع عناوين الوحدات الدروس التالية.', 'sw': 'Vichwa vya moduli vinaunganisha somo zinazofuata.', 'zh': '模块标题会对后续课程进行分组。'}),
        # Y-4: backup do curso em JSON
        ('in.backupBtn', {'pt': 'Backup JSON', 'en': 'JSON backup', 'es': 'Copia JSON', 'fr': 'Sauvegarde JSON', 'de': 'JSON-Backup', 'ar': 'نسخة احتياطية JSON', 'sw': 'Hifadhi JSON', 'zh': 'JSON 备份'}),
        ('in.importBackupBtn', {'pt': 'Importar backup', 'en': 'Import backup', 'es': 'Importar copia', 'fr': 'Importer une sauvegarde', 'de': 'Backup importieren', 'ar': 'استيراد نسخة احتياطية', 'sw': 'Ingiza hifadhi', 'zh': '导入备份'}),
        ('in.backupOk', {'pt': 'Backup descarregado', 'en': 'Backup downloaded', 'es': 'Copia descargada', 'fr': 'Sauvegarde téléchargée', 'de': 'Backup heruntergeladen', 'ar': 'تم تنزيل النسخة الاحتياطية', 'sw': 'Hifadhi imepakuliwa', 'zh': '备份已下载'}),
        ('in.importOk', {'pt': 'Backup importado: {n} aula(s) criada(s)', 'en': 'Backup imported: {n} lesson(s) created', 'es': 'Copia importada: {n} lección(es) creada(s)', 'fr': 'Sauvegarde importée : {n} leçon(s) créée(s)', 'de': 'Backup importiert: {n} Lektion(en) erstellt', 'ar': 'تم استيراد النسخة: تم إنشاء {n} درس(دروس)', 'sw': 'Hifadhi imeingizwa: somo({n}) limetengenezwa', 'zh': '备份已导入：创建了 {n} 节课'}),
        ('in.importBad', {'pt': 'Ficheiro de backup inválido', 'en': 'Invalid backup file', 'es': 'Archivo de copia inválido', 'fr': 'Fichier de sauvegarde invalide', 'de': 'Ungültige Backup-Datei', 'ar': 'ملف النسخة الاحتياطية غير صالح', 'sw': 'Faili ya hifadhi si sahihi', 'zh': '备份文件无效'}),
    ],
    'pod.closedToast': [
        # Y-2: pódio anual por categoria
        ('pod.year', {'pt': 'ano', 'en': 'year', 'es': 'año', 'fr': 'année', 'de': 'Jahr', 'ar': 'سنة', 'sw': 'mwaka', 'zh': '年'}),
        ('pod.closeYearBtn', {'pt': 'Fechar ano anterior', 'en': 'Close previous year', 'es': 'Cerrar el año anterior', 'fr': 'Clôturer l\u2019année précédente', 'de': 'Vorheriges Jahr abschließen', 'ar': 'إغلاق السنة السابقة', 'sw': 'Funga mwaka uliopita', 'zh': '结算上一年度'}),
        ('pod.yearAlreadyClosed', {'pt': 'O ano anterior já estava fechado', 'en': 'Previous year was already closed', 'es': 'El año anterior ya estaba cerrado', 'fr': 'L\u2019année précédente était déjà clôturée', 'de': 'Das Vorjahr war bereits abgeschlossen', 'ar': 'السنة السابقة مُغلقة بالفعل', 'sw': 'Mwaka uliopita umefungwa tayari', 'zh': '上一年度已结算'}),
        ('pod.yearClosedToast', {'pt': 'Pódio anual fechado', 'en': 'Annual podium closed', 'es': 'Podio anual cerrado', 'fr': 'Podium annuel clôturé', 'de': 'Jahres-Podium abgeschlossen', 'ar': 'تم إغلاق منصة السنة', 'sw': 'Jukwaa la mwaka limefungwa', 'zh': '年度领奖台已结算'}),
    ],
    'orgAcc.noCohort': [
        # Y-3: desafio semanal entre turmas (cohort)
        ('orgAcc.challenge', {'pt': 'Desafio semanal de turmas', 'en': 'Weekly cohort challenge', 'es': 'Reto semanal de turmas', 'fr': 'Défi hebdomadaire des turmas', 'de': 'Wöchentlicher Kohorten-Wettbewerb', 'ar': 'تحدٍ أسبوعي بين الفصول', 'sw': 'Challenges za kila wiki za makundi', 'zh': '每周班级挑战'}),
        ('orgAcc.challengeHint', {'pt': 'Aulas concluídas desde a 2.ª-feira por turma — quem lidera esta semana?', 'en': 'Lessons completed since Monday by cohort — who is leading this week?', 'es': 'Lecciones completadas desde el lunes por turma — ¿quién lidera esta semana?', 'fr': 'Leçons terminées depuis lundi par turma — qui mène cette semaine ?', 'de': 'Seit Montag abgeschlossene Lektionen pro Kohorte — wer führt diese Woche?', 'ar': 'الدروس المكتملة منذ الاثنين لكل فصل — من يتصدّر هذا الأسبوع؟', 'sw': 'Masomo yaliyokamilika tangu Jumatatu kwa kundi — nani anaongoza wiki hii?', 'zh': '各班级自周一以来完成的课程 — 本周谁领先？'}),
        ('orgAcc.noChallenge', {'pt': 'Ainda sem actividade nesta semana — as aulas concluídas pelos membros das turmas aparecem aqui.', 'en': 'No activity this week yet — lessons completed by cohort members will appear here.', 'es': 'Aún sin actividad esta semana — las lecciones completadas por los miembros de las turmas aparecerán aquí.', 'fr': 'Pas encore d\u2019activité cette semaine — les leçons terminées par les membres des turmas apparaîtront ici.', 'de': 'Diese Woche noch keine Aktivität — abgeschlossene Lektionen der Kohortenmitglieder erscheinen hier.', 'ar': 'لا نشاط هذا الأسبوع بعد — ستظهر هنا الدروس المكتملة من أعضاء الفصول.', 'sw': 'Hakuna shughuli wiki hii bado — masomo yaliyokamilika na wanachama wa makundi yataonekana hapa.', 'zh': '本周暂无活动 — 班级成员完成的课程将显示在这里。'}),
        ('orgAcc.activeShort', {'pt': 'activos', 'en': 'active', 'es': 'activos', 'fr': 'actifs', 'de': 'aktiv', 'ar': 'نشط', 'sw': 'hai', 'zh': '活跃'}),
        ('orgAcc.lessonsShort', {'pt': 'aulas', 'en': 'lessons', 'es': 'lecciones', 'fr': 'leçons', 'de': 'Lektionen', 'ar': 'دروس', 'sw': 'masomo', 'zh': '节课'}),
    ],
    'c.copy': [
        ('c.refresh', {'pt': 'Actualizar', 'en': 'Refresh', 'es': 'Actualizar', 'fr': 'Actualiser', 'de': 'Aktualisieren', 'ar': 'تحديث', 'sw': 'Onyesha upya', 'zh': '刷新'}),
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

print('=== v2.56: inserção das chaves do Lote Y ×8 línguas ===')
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
