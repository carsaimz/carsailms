#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.36 (lote L): chaves i18n novas — rubricas de avaliação (asg.rubric*),
PDF offline na app (pdf.*) e etiquetas do player."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')
LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

# k: [pt, en, es, fr, de, ar, sw, zh]
K = {
 # ── rubricas de avaliação (v2.36) ──
 'asg.rubric': ['Rubrica (opcional)', 'Rubric (optional)', 'Rúbrica (opcional)', 'Grille d’évaluation (optionnelle)', 'Bewertungsraster (optional)', 'معايير التقييم (اختياري)', 'Rubriki (hiari)', '评分标准（可选）'],
 'asg.rubricHint': ['Divide a avaliação em critérios — na correcção atribuis pontos a cada critério e a nota é calculada automaticamente.', 'Split the grading into criteria — when grading you give points per criterion and the grade is computed automatically.', 'Divide la evaluación en criterios — al corregir asignas puntos por criterio y la nota se calcula automáticamente.', 'Découpez l’évaluation en critères — à la correction, vous attribuez des points par critère et la note est calculée automatiquement.', 'Gliedere die Bewertung in Kriterien — beim Korrigieren vergibst du Punkte pro Kriterium, die Note wird automatisch berechnet.', 'قسّم التقييم إلى معايير — عند التصحيح تمنح نقاطاً لكل معيار ويُحسب العدد تلقائياً.', 'Gawa tathmini katika vigezo — ukakaguzi unatoa alama kwa kigezo kila mmoja na alama inahesabiwa kiotomatiki.', '把评分拆分为多个标准 — 批改时按标准给分，总分自动计算。'],
 'asg.rubricAdd': ['Adicionar critério', 'Add criterion', 'Añadir criterio', 'Ajouter un critère', 'Kriterium hinzufügen', 'إضافة معيار', 'Ongeza kigezo', '添加标准'],
 'asg.rubricLabel': ['Critério', 'Criterion', 'Criterio', 'Critère', 'Kriterium', 'المعيار', 'Kigezo', '标准'],
 'asg.rubricTotalPts': ['{n} pontos no total', '{n} points in total', '{n} puntos en total', '{n} points au total', '{n} Punkte insgesamt', '{n} نقطة في المجموع', 'alama {n} kwa jumla', '共 {n} 分'],
 'asg.rubricScored': ['Pontos por critério', 'Points per criterion', 'Puntos por criterio', 'Points par critère', 'Punkte pro Kriterium', 'نقاط لكل معيار', 'Alama kwa kigezo', '各标准得分'],
 'asg.rubricSum': ['{s} de {m} pontos', '{s} of {m} points', '{s} de {m} puntos', '{s} sur {m} points', '{s} von {m} Punkten', '{s} من {m} نقطة', '{s} kati ya alama {m}', '{s}/{m} 分'],
 'asg.rubricBreakdown': ['Avaliação por critérios', 'Grading breakdown', 'Evaluación por criterios', 'Évaluation par critères', 'Bewertung nach Kriterien', 'التقييم حسب المعايير', 'Tathmini kwa vigezo', '分项评分'],
 # ── PDF: download na web + offline na app (v2.36) ──
 'pdf.download': ['Descarregar PDF', 'Download PDF', 'Descargar PDF', 'Télécharger le PDF', 'PDF herunterladen', 'تحميل PDF', 'Pakua PDF', '下载 PDF'],
 'pdf.saveOffline': ['Guardar no dispositivo', 'Save to device', 'Guardar en el dispositivo', 'Enregistrer sur l’appareil', 'Auf dem Gerät speichern', 'حفظ على الجهاز', 'Hifadhi kwenye kifaa', '保存到设备'],
 'pdf.saving': ['A guardar…', 'Saving…', 'Guardando…', 'Enregistrement…', 'Speichern…', 'جارٍ الحفظ…', 'Inahifadhi…', '保存中…'],
 'pdf.saved': ['PDF guardado no dispositivo', 'PDF saved to device', 'PDF guardado en el dispositivo', 'PDF enregistré sur l’appareil', 'PDF auf dem Gerät gespeichert', 'تم حفظ PDF على الجهاز', 'PDF imehifadhiwa kwenye kifaa', 'PDF 已保存到设备'],
 'pdf.saveErr': ['Não foi possível guardar o PDF', 'Could not save the PDF', 'No se pudo guardar el PDF', 'Impossible d’enregistrer le PDF', 'PDF konnte nicht gespeichert werden', 'تعذّر حفظ PDF', 'Imeshindikana kuhifadhi PDF', '无法保存 PDF'],
 'pdf.savedHint': ['Disponível offline no armazenamento da app.', 'Available offline in the app storage.', 'Disponible sin conexión en el almacenamiento de la app.', 'Disponible hors ligne dans le stockage de l’app.', 'Offline im App-Speicher verfügbar.', 'متاح دون اتصال في تخزين التطبيق.', 'Inapatikana nje ya mtandao kwenye hifadhi ya app.', '可在应用存储中离线查看。'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {
    1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
    2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
    3: [('SW', 'sw'), ('ZH', 'zh')],
}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added = {}
for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]
        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" in seg:
                continue  # já existe
            new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.36\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added[lang] = added.get(lang, [])
            added[lang].extend(new_entries)
        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

expected = len(K)
print(f'chaves novas no conjunto: {expected}')
ok = True
for lang in LANGS:
    n = len(added.get(lang, []))
    if n != expected:
        ok = False
        print(f'  ⚠️ {lang}: {n} (esperado {expected})')
    else:
        print(f'  {lang}: {n} OK')
print('TUDO OK' if ok else 'INCOMPLETO — verificar acima')
