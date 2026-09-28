#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.61 (Lote P): 33 chaves novas ×8 línguas
#   P-1/P-3: estatísticas dos anúncios + pré-visualização (ads.stats*, ads.previewHint)
#   P-2: rotação/agendamento (ads.priorityHint, ads.periodHint)
#   P-4: copiar matrículas ao duplicar (co.copyEnrollments, co.enrollCopied, co.enrollShort)
#   P-5: denúncia de anúncios (ads.report*) + locais via i18n (ads.place*)
# Mapeamento (ficheiro, ocorrência) → língua:
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras em cadeia (cada grupo insere-se DEPOIS do anterior):
#   ads.planPlacements       → ads.place* (10)
#   ads.placeInstructorDash  → ads.stats* + legendas (6)
#   ads.legendClicks         → priorityHint/periodHint/previewHint (3)
#   ads.previewHint          → ads.report* (11)
#   co.reorderModulesHint    → co.copyEnrollments/enrollCopied/enrollShort (3)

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

# ── P-1: locais (ex-rótulos hardcoded em PT no marketing.tsx) ───────────
PLACE = [
    ('ads.placeHomeTop', {'pt': 'Home — topo', 'en': 'Home — top', 'es': 'Inicio — arriba', 'fr': 'Accueil — haut', 'de': 'Startseite — oben', 'ar': 'الرئيسية — أعلى', 'sw': 'Nyumbani — juu', 'zh': '首页 — 顶部'}),
    ('ads.placeHomeMid', {'pt': 'Home — meio', 'en': 'Home — middle', 'es': 'Inicio — medio', 'fr': 'Accueil — milieu', 'de': 'Startseite — Mitte', 'ar': 'الرئيسية — وسط', 'sw': 'Nyumbani — katikati', 'zh': '首页 — 中部'}),
    ('ads.placeHomeBottom', {'pt': 'Home — fundo', 'en': 'Home — bottom', 'es': 'Inicio — abajo', 'fr': 'Accueil — bas', 'de': 'Startseite — unten', 'ar': 'الرئيسية — أسفل', 'sw': 'Nyumbani — chini', 'zh': '首页 — 底部'}),
    ('ads.placeCoursesTop', {'pt': 'Cursos — topo', 'en': 'Courses — top', 'es': 'Cursos — arriba', 'fr': 'Cours — haut', 'de': 'Kurse — oben', 'ar': 'الدورات — أعلى', 'sw': 'Kozi — juu', 'zh': '课程 — 顶部'}),
    ('ads.placeCoursesBetween', {'pt': 'Cursos — entre cursos', 'en': 'Courses — between courses', 'es': 'Cursos — entre cursos', 'fr': 'Cours — entre les cours', 'de': 'Kurse — zwischen Kursen', 'ar': 'الدورات — بين الدورات', 'sw': 'Kozi — kati ya kozi', 'zh': '课程 — 课程之间'}),
    ('ads.placeBlogTop', {'pt': 'Blog — topo', 'en': 'Blog — top', 'es': 'Blog — arriba', 'fr': 'Blog — haut', 'de': 'Blog — oben', 'ar': 'المدونة — أعلى', 'sw': 'Blogu — juu', 'zh': '博客 — 顶部'}),
    ('ads.placeBlogBetween', {'pt': 'Blog — entre posts', 'en': 'Blog — between posts', 'es': 'Blog — entre entradas', 'fr': 'Blog — entre les articles', 'de': 'Blog — zwischen Beiträgen', 'ar': 'المدونة — بين المقالات', 'sw': 'Blogu — kati ya machapisho', 'zh': '博客 — 文章之间'}),
    ('ads.placeBlogInPost', {'pt': 'Blog — dentro do post', 'en': 'Blog — inside post', 'es': 'Blog — dentro de la entrada', 'fr': 'Blog — dans l’article', 'de': 'Blog — im Beitrag', 'ar': 'المدونة — داخل المقال', 'sw': 'Blogu — ndani ya chapisho', 'zh': '博客 — 文章内'}),
    ('ads.placeStudentDash', {'pt': 'Painel do estudante', 'en': 'Student dashboard', 'es': 'Panel del estudiante', 'fr': 'Tableau de bord élève', 'de': 'Schüler-Dashboard', 'ar': 'لوحة الطالب', 'sw': 'Dashibodi ya mwanafunzi', 'zh': '学生面板'}),
    ('ads.placeInstructorDash', {'pt': 'Painel do formador', 'en': 'Instructor dashboard', 'es': 'Panel del instructor', 'fr': 'Tableau de bord formateur', 'de': 'Kursleiter-Dashboard', 'ar': 'لوحة المدرب', 'sw': 'Dashibodi ya mkufunzi', 'zh': '讲师面板'}),
]
# ── P-1: estatísticas (série diária + CTR) ──────────────────────────────
STATS = [
    ('ads.statsTitle', {'pt': 'Estatísticas dos anúncios', 'en': 'Ad statistics', 'es': 'Estadísticas de anuncios', 'fr': 'Statistiques des publicités', 'de': 'Anzeigen-Statistiken', 'ar': 'إحصاءات الإعلانات', 'sw': 'Takwimu za matangazo', 'zh': '广告统计'}),
    ('ads.stats14', {'pt': 'Impressões e cliques por dia (últimos 14 dias)', 'en': 'Impressions and clicks per day (last 14 days)', 'es': 'Impresiones y clics por día (últimos 14 días)', 'fr': 'Impressions et clics par jour (14 derniers jours)', 'de': 'Impressionen und Klicks pro Tag (letzte 14 Tage)', 'ar': 'الظهور والنقرات يوميًا (آخر 14 يومًا)', 'sw': 'Maonekano na mibonyezo kwa siku (siku 14 zilizopita)', 'zh': '每日展示与点击（最近 14 天）'}),
    ('ads.statsEmpty', {'pt': 'Ainda sem impressões registadas', 'en': 'No impressions recorded yet', 'es': 'Aún sin impresiones registradas', 'fr': 'Aucune impression enregistrée pour le moment', 'de': 'Noch keine Impressionen aufgezeichnet', 'ar': 'لم يُسجَّل أي ظهور بعد', 'sw': 'Hakuna maonekano yaliyorekodiwa bado', 'zh': '尚未记录到展示'}),
    ('ads.legendImp', {'pt': 'Impressões', 'en': 'Impressions', 'es': 'Impresiones', 'fr': 'Impressions', 'de': 'Impressionen', 'ar': 'ظهور', 'sw': 'Maonekano', 'zh': '展示'}),
    ('ads.legendClicks', {'pt': 'Cliques', 'en': 'Clicks', 'es': 'Clics', 'fr': 'Clics', 'de': 'Klicks', 'ar': 'نقرات', 'sw': 'Mibonyezo', 'zh': '点击'}),
    ('ads.statsCtr', {'pt': 'Taxa de cliques (CTR)', 'en': 'Click-through rate (CTR)', 'es': 'Tasa de clics (CTR)', 'fr': 'Taux de clics (CTR)', 'de': 'Klickrate (CTR)', 'ar': 'معدل النقر (CTR)', 'sw': 'Kiwango cha mibonyezo (CTR)', 'zh': '点击率（CTR）'}),
]
# ── P-2: rotação e agendamento + P-3 pré-visualização ───────────────────
ROT = [
    ('ads.priorityHint', {'pt': 'Peso de rotação: maior = aparece mais vezes', 'en': 'Rotation weight: higher = shown more often', 'es': 'Peso de rotación: mayor = aparece más veces', 'fr': 'Poids de rotation : plus élevé = affiché plus souvent', 'de': 'Rotationsgewicht: höher = häufiger angezeigt', 'ar': 'وزن التدوير: أعلى = يظهر أكثر', 'sw': 'Uzito wa mzunguko: juu zaidi = huonekana mara nyingi', 'zh': '轮播权重：越高 = 展示越频繁'}),
    ('ads.periodHint', {'pt': 'Período opcional — vazio roda sempre que o anúncio estiver activo', 'en': 'Optional period — empty runs whenever the ad is active', 'es': 'Período opcional — vacío rota siempre que el anuncio esté activo', 'fr': 'Période facultative — vide = diffusé dès que la publicité est active', 'de': 'Optionaler Zeitraum — leer = läuft, solange die Anzeige aktiv ist', 'ar': 'فترة اختيارية — فارغة = يظهر طوال وقت نشاط الإعلان', 'sw': 'Kipindi cha hiari — tupu = huzunguka wakati tangazo liko hai', 'zh': '可选时间段 — 留空表示广告激活期间一直展示'}),
    ('ads.previewHint', {'pt': 'Pré-visualização em contexto real antes de submeter', 'en': 'Real-context preview before submitting', 'es': 'Vista previa en contexto real antes de enviar', 'fr': 'Aperçu en contexte réel avant de soumettre', 'de': 'Vorschau im echten Kontext vor dem Einreichen', 'ar': 'معاينة في سياق حقيقي قبل الإرسال', 'sw': 'Hakiki katika muktadha halisi kabla ya kuwasilisha', 'zh': '提交前在真实场景中预览'}),
]
# ── P-5: denúncia de anúncios (estilo AdSense) ──────────────────────────
REPORT = [
    ('ads.report', {'pt': 'Reportar', 'en': 'Report', 'es': 'Denunciar', 'fr': 'Signaler', 'de': 'Melden', 'ar': 'إبلاغ', 'sw': 'Ripoti', 'zh': '举报'}),
    ('ads.reportTitle', {'pt': 'Reportar anúncio', 'en': 'Report ad', 'es': 'Denunciar anuncio', 'fr': 'Signaler la publicité', 'de': 'Anzeige melden', 'ar': 'الإبلاغ عن إعلان', 'sw': 'Ripoti tangazo', 'zh': '举报广告'}),
    ('ads.reportReason', {'pt': 'Motivo', 'en': 'Reason', 'es': 'Motivo', 'fr': 'Motif', 'de': 'Grund', 'ar': 'السبب', 'sw': 'Sababu', 'zh': '原因'}),
    ('ads.reportNote', {'pt': 'Nota (opcional)', 'en': 'Note (optional)', 'es': 'Nota (opcional)', 'fr': 'Note (facultatif)', 'de': 'Hinweis (optional)', 'ar': 'ملاحظة (اختياري)', 'sw': 'Maelezo (hiari)', 'zh': '备注（可选）'}),
    ('ads.reportSend', {'pt': 'Enviar relatório', 'en': 'Send report', 'es': 'Enviar informe', 'fr': 'Envoyer le signalement', 'de': 'Bericht senden', 'ar': 'إرسال التقرير', 'sw': 'Tuma ripoti', 'zh': '提交举报'}),
    ('ads.reportSent', {'pt': 'Relatório enviado. Obrigado!', 'en': 'Report sent. Thank you!', 'es': 'Informe enviado. ¡Gracias!', 'fr': 'Signalement envoyé. Merci !', 'de': 'Bericht gesendet. Danke!', 'ar': 'تم إرسال التقرير. شكرًا!', 'sw': 'Ripoti imetumwa. Asante!', 'zh': '举报已提交。谢谢！'}),
    ('ads.reportInappropriate', {'pt': 'Conteúdo impróprio', 'en': 'Inappropriate content', 'es': 'Contenido inapropiado', 'fr': 'Contenu inapproprié', 'de': 'Unangemessener Inhalt', 'ar': 'محتوى غير لائق', 'sw': 'Maudhui yasiyofaa', 'zh': '不当内容'}),
    ('ads.reportMisleading', {'pt': 'Enganoso ou falso', 'en': 'Misleading or false', 'es': 'Engañoso o falso', 'fr': 'Trompeur ou faux', 'de': 'Irreführend oder falsch', 'ar': 'مضلل أو كاذب', 'sw': 'Danganyi au uongo', 'zh': '误导或虚假'}),
    ('ads.reportSpam', {'pt': 'Spam', 'en': 'Spam', 'es': 'Spam', 'fr': 'Spam', 'de': 'Spam', 'ar': 'رسائل مزعجة', 'sw': 'Taka', 'zh': '垃圾信息'}),
    ('ads.reportOther', {'pt': 'Outro', 'en': 'Other', 'es': 'Otro', 'fr': 'Autre', 'de': 'Sonstiges', 'ar': 'أخرى', 'sw': 'Nyingine', 'zh': '其他'}),
    ('ads.reportsAdmin', {'pt': 'Denúncias de anúncios', 'en': 'Ad reports', 'es': 'Denuncias de anuncios', 'fr': 'Signalements de publicités', 'de': 'Anzeigen-Meldungen', 'ar': 'الإبلاغات عن الإعلانات', 'sw': 'Ripoti za matangazo', 'zh': '广告举报'}),
]
# ── P-4: copiar matrículas ao duplicar curso ────────────────────────────
ENROLL = [
    ('co.copyEnrollments', {'pt': 'Copiar matrículas para o curso novo', 'en': 'Copy enrollments to the new course', 'es': 'Copiar inscripciones al curso nuevo', 'fr': 'Copier les inscriptions vers le nouveau cours', 'de': 'Einschreibungen in den neuen Kurs kopieren', 'ar': 'نسخ التسجيلات إلى الدورة الجديدة', 'sw': 'Nakili usajili kwenye kozi mpya', 'zh': '将报名复制到新课程'}),
    ('co.enrollCopied', {'pt': '{n} matrícula(s) copiada(s)', 'en': '{n} enrollment(s) copied', 'es': '{n} inscripción(es) copiada(s)', 'fr': '{n} inscription(s) copiée(s)', 'de': '{n} Einschreibung(en) kopiert', 'ar': 'تم نسخ {n} تسجيل/تسجيلات', 'sw': 'Usajili {n} umenakiliwa', 'zh': '已复制 {n} 条报名'}),
    ('co.enrollShort', {'pt': 'matrículas', 'en': 'enrollments', 'es': 'inscripciones', 'fr': 'inscriptions', 'de': 'Einschreibungen', 'ar': 'تسجيلات', 'sw': 'usajili', 'zh': '条报名'}),
]

PASSES = [
    ('ads.planPlacements', PLACE),
    ('ads.placeInstructorDash', STATS),
    ('ads.legendClicks', ROT),
    ('ads.previewHint', REPORT),
    ('co.reorderModulesHint', ENROLL),
]

def insert_after(path, anchor_key, pairs):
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

total = 0
for anchor, pairs in PASSES:
    occs = []
    for f in FILES:
        o = insert_after(f, anchor, pairs)
        occs.append(o)
    total += len(pairs)
    print(f"anchor {anchor}: ocorrências {occs} (esperado [3,3,2]) — {len(pairs)} chaves")

# verificação embutida: cada chave nova tem 8 ocorrências nos dicts
all_keys = [k for _, pairs in PASSES for k, _ in pairs]
blob = ''.join(open(f, encoding='utf-8').read() for f in FILES)
bad = [k for k in all_keys if blob.count(f"'{k}':") != 8]
print(f"\nVerificação: {len(all_keys)} chaves novas, {'TODAS ×8 OK' if not bad else 'FALHA: ' + ', '.join(bad)}")
