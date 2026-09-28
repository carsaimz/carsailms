#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.60 (Lote O): 33 chaves novas ×8 línguas
#   O-1 anúncios: formatos/locais por plano + fechar/patrocinado (ads.*, prem.bNoAds, pt.*)
#   O-2 lote: duplicação de curso + reordenar módulos + pódio (co.*, pod.*)
#   O-3 mensagens: responder, anexos, download (msgs.*)
# Mapeamento (ficheiro, ocorrência) → língua (como no v250…v259):
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras (cada uma com contagem esperada [3,3,2]):
#   ads.tooBig         → ads.format* / ads.close / ads.sponsored / ads.plan*
#   prem.b5            → prem.bNoAds
#   pt.hasAccount      → pt.format / pt.planCapabilities / pt.adFormats / pt.adPlacements
#   in.copyTag         → co.dup* / co.dupDone / co.copyEnrollmentsSoon
#   in.noModule        → co.reorderModulesHint
#   pod.yearClosedToast→ pod.filterCategory / pod.viewPublicHistory
#   c.clear            → msgs.* (responder, anexos, download)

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
    'ads.tooBig': [
        # O-1: formatos e locais de anúncios por plano
        ('ads.formatBanner', {'pt': 'Banner', 'en': 'Banner', 'es': 'Banner', 'fr': 'Bannière', 'de': 'Banner', 'ar': 'بانر', 'sw': 'Bango', 'zh': '横幅'}),
        ('ads.formatInterstitial', {'pt': 'Intersticial (ecrã inteiro)', 'en': 'Interstitial (full screen)', 'es': 'Intersticial (pantalla completa)', 'fr': 'Interstitiel (plein écran)', 'de': 'Interstitial (Vollbild)', 'ar': 'إعلان بيني (ملء الشاشة)', 'sw': 'Interstitial (skrini kamili)', 'zh': '插页广告（全屏）'}),
        ('ads.formatNative', {'pt': 'Nativo (in-feed)', 'en': 'Native (in-feed)', 'es': 'Nativo (en el feed)', 'fr': 'Natif (dans le fil)', 'de': 'Nativ (im Feed)', 'ar': 'مدمج (داخل الخلاصة)', 'sw': 'Asilia (ndani ya feed)', 'zh': '原生（信息流内）'}),
        ('ads.close', {'pt': 'Fechar anúncio', 'en': 'Close ad', 'es': 'Cerrar anuncio', 'fr': 'Fermer la publicité', 'de': 'Anzeige schließen', 'ar': 'إغلاق الإعلان', 'sw': 'Funga tangazo', 'zh': '关闭广告'}),
        ('ads.sponsored', {'pt': 'Conteúdo patrocinado', 'en': 'Sponsored content', 'es': 'Contenido patrocinado', 'fr': 'Contenu sponsorisé', 'de': 'Gesponserter Inhalt', 'ar': 'محتوى مدعوم', 'sw': 'Maudhui yaliyofadhiliwa', 'zh': '赞助内容'}),
        ('ads.planFormats', {'pt': 'Formatos do teu plano', 'en': 'Formats in your plan', 'es': 'Formatos de tu plan', 'fr': 'Formats de votre formule', 'de': 'Formate deines Tarifs', 'ar': 'الصيغ المتاحة في خطتك', 'sw': 'Miundo ya mpango wako', 'zh': '你的方案支持的格式'}),
        ('ads.planPlacements', {'pt': 'Locais disponíveis no teu plano', 'en': 'Placements available in your plan', 'es': 'Ubicaciones disponibles en tu plan', 'fr': 'Emplacements disponibles dans votre formule', 'de': 'Verfügbare Platzierungen in deinem Tarif', 'ar': 'المواضع المتوفرة في خطتك', 'sw': 'Maeneo yanayopatikana kwenye mpango wako', 'zh': '你的方案可用的展示位置'}),
        ('ads.planLockedHint', {'pt': 'Disponível num plano superior', 'en': 'Available on a higher plan', 'es': 'Disponible en un plan superior', 'fr': 'Disponible dans une formule supérieure', 'de': 'In einem höheren Tarif verfügbar', 'ar': 'متاح في خطة أعلى', 'sw': 'Inapatikana kwenye mpango wa juu', 'zh': '更高方案可用'}),
    ],
    'prem.b5': [
        # O-1: benefício premium — sem anúncios
        ('prem.bNoAds', {'pt': 'Sem anúncios (experiência limpa)', 'en': 'No ads (clean experience)', 'es': 'Sin anuncios (experiencia limpia)', 'fr': 'Sans publicité (expérience épurée)', 'de': 'Keine Werbung (sauberes Erlebnis)', 'ar': 'بدون إعلانات (تجربة نظيفة)', 'sw': 'Bila matangazo (uzoefu safi)', 'zh': '无广告（清爽体验）'}),
    ],
    'pt.hasAccount': [
        # O-1: capacidades do plano de parceiro (formatos/locais)
        ('pt.format', {'pt': 'Formato', 'en': 'Format', 'es': 'Formato', 'fr': 'Format', 'de': 'Format', 'ar': 'الصيغة', 'sw': 'Muundo', 'zh': '格式'}),
        ('pt.planCapabilities', {'pt': 'O teu plano inclui', 'en': 'Included in your plan', 'es': 'Tu plan incluye', 'fr': 'Votre formule inclut', 'de': 'Dein Tarif enthält', 'ar': 'تتضمن خطتك', 'sw': 'Mpango wako unajumuisha', 'zh': '你的方案包含'}),
        ('pt.adFormats', {'pt': 'Formatos', 'en': 'Formats', 'es': 'Formatos', 'fr': 'Formats', 'de': 'Formate', 'ar': 'الصيغ', 'sw': 'Miundo', 'zh': '格式'}),
        ('pt.adPlacements', {'pt': 'Locais', 'en': 'Placements', 'es': 'Ubicaciones', 'fr': 'Emplacements', 'de': 'Platzierungen', 'ar': 'المواضع', 'sw': 'Maeneo', 'zh': '展示位置'}),
    ],
    'in.copyTag': [
        # O-2: duplicação de curso (passos de progresso)
        ('co.dupTitle', {'pt': 'A duplicar curso', 'en': 'Duplicating course', 'es': 'Duplicando curso', 'fr': 'Duplication du cours', 'de': 'Kurs wird dupliziert', 'ar': 'جارٍ تكرار الدورة', 'sw': 'Inatengeneza nakala ya kozi', 'zh': '正在复制课程'}),
        ('co.dupStepCourse', {'pt': 'A copiar curso', 'en': 'Copying course', 'es': 'Copiando curso', 'fr': 'Copie du cours', 'de': 'Kurs wird kopiert', 'ar': 'جارٍ نسخ الدورة', 'sw': 'Inanakili kozi', 'zh': '正在复制课程'}),
        ('co.dupStepModules', {'pt': 'A copiar módulos', 'en': 'Copying modules', 'es': 'Copiando módulos', 'fr': 'Copie des modules', 'de': 'Module werden kopiert', 'ar': 'جارٍ نسخ الوحدات', 'sw': 'Inanakili moduli', 'zh': '正在复制模块'}),
        ('co.dupStepLessons', {'pt': 'A copiar aulas', 'en': 'Copying lessons', 'es': 'Copiando lecciones', 'fr': 'Copie des leçons', 'de': 'Lektionen werden kopiert', 'ar': 'جارٍ نسخ الدروس', 'sw': 'Inanakili masomo', 'zh': '正在复制课时'}),
        ('co.dupStepQuizzes', {'pt': 'A copiar quizzes', 'en': 'Copying quizzes', 'es': 'Copiando quizzes', 'fr': 'Copie des quiz', 'de': 'Quiz werden kopiert', 'ar': 'جارٍ نسخ الاختبارات', 'sw': 'Inanakili majaribio', 'zh': '正在复制测验'}),
        ('co.dupDone', {'pt': 'Cópia concluída', 'en': 'Copy complete', 'es': 'Copia completada', 'fr': 'Copie terminée', 'de': 'Kopie abgeschlossen', 'ar': 'اكتمل النسخ', 'sw': 'Unakili imekamilika', 'zh': '复制完成'}),
        ('co.copyEnrollmentsSoon', {'pt': 'Copiar matrículas (em breve)', 'en': 'Copy enrollments (coming soon)', 'es': 'Copiar inscripciones (próximamente)', 'fr': 'Copier les inscriptions (bientôt)', 'de': 'Einschreibungen kopieren (demnächst)', 'ar': 'نسخ التسجيلات (قريبًا)', 'sw': 'Nakili usajili (hivi karibuni)', 'zh': '复制报名（即将推出）'}),
    ],
    'in.noModule': [
        # O-2: reordenar módulos — as aulas acompanham
        ('co.reorderModulesHint', {'pt': 'Arrasta o cabeçalho de um módulo para reordenar — as aulas vão todas em conjunto', 'en': 'Drag a module header to reorder — all its lessons move together', 'es': 'Arrastra el encabezado de un módulo para reordenarlo — las lecciones se mueven todas juntas', 'fr': 'Faites glisser l’en-tête d’un module pour le réordonner — les leçons se déplacent toutes ensemble', 'de': 'Ziehe den Titel eines Moduls, um die Reihenfolge zu ändern — alle Lektionen werden mitverschoben', 'ar': 'اسحب رأس الوحدة لإعادة ترتيبها — تنتقل كل الدروس معًا', 'sw': 'Buruta kichwa cha moduli kupanga upya — masomo yote huhamia pamoja', 'zh': '拖动模块标题即可重新排序 —— 所有课时会一起移动'}),
    ],
    'pod.yearClosedToast': [
        # O-2: pódio — filtro de categoria e histórico público
        ('pod.filterCategory', {'pt': 'Filtrar categoria', 'en': 'Filter category', 'es': 'Filtrar categoría', 'fr': 'Filtrer la catégorie', 'de': 'Kategorie filtern', 'ar': 'تصفية الفئة', 'sw': 'Chuja kategoria', 'zh': '筛选分类'}),
        ('pod.viewPublicHistory', {'pt': 'Ver histórico público', 'en': 'View public history', 'es': 'Ver historial público', 'fr': 'Voir l’historique public', 'de': 'Öffentlichen Verlauf ansehen', 'ar': 'عرض السجل العام', 'sw': 'Tazama historia ya umma', 'zh': '查看公开历史'}),
    ],
    'c.clear': [
        # O-3: mensagens — responder, anexos, download
        ('msgs.reply', {'pt': 'Responder', 'en': 'Reply', 'es': 'Responder', 'fr': 'Répondre', 'de': 'Antworten', 'ar': 'الرد', 'sw': 'Jibu', 'zh': '回复'}),
        ('msgs.replyingTo', {'pt': 'A responder a', 'en': 'Replying to', 'es': 'Respondiendo a', 'fr': 'En réponse à', 'de': 'Antwort an', 'ar': 'ردًا على', 'sw': 'Inajibu', 'zh': '正在回复'}),
        ('msgs.attach', {'pt': 'Anexar ficheiro', 'en': 'Attach file', 'es': 'Adjuntar archivo', 'fr': 'Joindre un fichier', 'de': 'Datei anhängen', 'ar': 'إرفاق ملف', 'sw': 'Ambatanisha faili', 'zh': '添加附件'}),
        ('msgs.attachTooBig', {'pt': 'Ficheiro demasiado grande (máx. ~1,5 MB)', 'en': 'File too large (max ~1.5 MB)', 'es': 'Archivo demasiado grande (máx. ~1,5 MB)', 'fr': 'Fichier trop volumineux (max ~1,5 Mo)', 'de': 'Datei zu groß (max. ~1,5 MB)', 'ar': 'الملف كبير جدًا (الحد الأقصى ~1.5 ميغابايت)', 'sw': 'Faili ni kubwa mno (hadi ~1.5 MB)', 'zh': '文件过大（最大约 1.5 MB）'}),
        ('msgs.removeAttach', {'pt': 'Remover anexo', 'en': 'Remove attachment', 'es': 'Quitar adjunto', 'fr': 'Retirer la pièce jointe', 'de': 'Anhang entfernen', 'ar': 'إزالة المرفق', 'sw': 'Ondoa kiambatisho', 'zh': '移除附件'}),
        ('msgs.download', {'pt': 'Descarregar', 'en': 'Download', 'es': 'Descargar', 'fr': 'Télécharger', 'de': 'Herunterladen', 'ar': 'تنزيل', 'sw': 'Pakua', 'zh': '下载'}),
        ('msgs.attachmentPreview', {'pt': 'Anexo', 'en': 'Attachment', 'es': 'Adjunto', 'fr': 'Pièce jointe', 'de': 'Anhang', 'ar': 'مرفق', 'sw': 'Kiambatisho', 'zh': '附件'}),
        ('msgs.quotedGone', {'pt': 'Mensagem original apagada', 'en': 'Original message deleted', 'es': 'Mensaje original eliminado', 'fr': 'Message original supprimé', 'de': 'Originalnachricht gelöscht', 'ar': 'تم حذف الرسالة الأصلية', 'sw': 'Jumbe asilia limefutwa', 'zh': '原消息已删除'}),
        ('msgs.imageMessage', {'pt': 'Imagem', 'en': 'Image', 'es': 'Imagen', 'fr': 'Image', 'de': 'Bild', 'ar': 'صورة', 'sw': 'Picha', 'zh': '图片'}),
        ('msgs.fileMessage', {'pt': 'Ficheiro', 'en': 'File', 'es': 'Archivo', 'fr': 'Fichier', 'de': 'Datei', 'ar': 'ملف', 'sw': 'Faili', 'zh': '文件'}),
    ],
}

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

print('=== v2.60: inserção das chaves do Lote O ×8 línguas ===')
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
        ok = False
        print(f"ERRO: {k} tem {total} ocorrências (esperado 8)")
print('verificação:', f"OK — {len(all_keys)} chaves ×8" if ok else 'FALHOU')
if not ok:
    raise SystemExit(1)
