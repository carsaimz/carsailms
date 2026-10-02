#!/usr/bin/env python3
# v2.80.0 — chaves i18n do gestor de fontes (port do xcoder fontManager) + busca
# de ambientes + nomes dos 17 novos looks do xcoder. ×8 línguas.
# Âncora: 'th.fontHint' (bloco th.* da v2.79.0, presente nas 8 secções).
# Secções: export const PT/EN/ES/FR/DE/AR/SW/ZH: Dict = {
# Cada linha nova tem vírgula FINAL; o bloco entra ANTES da linha da âncora.
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']
ANCHOR = "'th.fontHint'"
SECTION = re.compile(r'^export const ([A-Z]{2}): Dict = \{', re.M)
LANGMAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}

LOOK_NAMES = {
    'dark': 'Acode Dark', 'light': 'Acode Light', 'glass': 'Glass', 'glass-dark': 'Glass Dark',
    'bump': 'Bump', 'bling': 'Bling', 'moon': 'Moon', 'atticus': 'Atticus', 'tomyris': 'Tomyris',
    'menes': 'Menes', 'obsidian': 'Obsidian', 'ember': 'Ember', 'dusk': 'Dusk', 'carbon': 'Carbon',
    'sandstone': 'Sandstone', 'blossom': 'Blossom', 'legacy': 'Legacy',
}

T = {
 'th.lookSearch': {
  'pt': 'Procurar ambiente…', 'en': 'Search theme…', 'fr': 'Rechercher un thème…', 'sw': 'Tafuta mandhari…',
  'ar': 'ابحث عن مظهر…', 'es': 'Buscar ambiente…', 'de': 'Design suchen…', 'zh': '搜索主题…'},
 'th.fontSearch': {
  'pt': 'Procurar fonte…', 'en': 'Search font…', 'fr': 'Rechercher une police…', 'sw': 'Tafuta fonti…',
  'ar': 'ابحث عن خط…', 'es': 'Buscar fuente…', 'de': 'Schriftart suchen…', 'zh': '搜索字体…'},
 'th.noResults': {
  'pt': 'Nada encontrado', 'en': 'Nothing found', 'fr': 'Aucun résultat', 'sw': 'Hakuna kilichopatikana',
  'ar': 'لا نتائج', 'es': 'Sin resultados', 'de': 'Nichts gefunden', 'zh': '没有找到'},
 'th.fontAdd': {
  'pt': 'Adicionar', 'en': 'Add font', 'fr': 'Ajouter', 'sw': 'Ongeza',
  'ar': 'إضافة', 'es': 'Añadir', 'de': 'Hinzufügen', 'zh': '添加'},
 'th.fontSubDefault': {
  'pt': 'Fonte padrão do site', 'en': 'Site default font', 'fr': 'Police par défaut du site', 'sw': 'Fonti chagu ya tovuti',
  'ar': 'الخط الافتراضي للموقع', 'es': 'Fuente predeterminada del sitio', 'de': 'Standardschrift der Website', 'zh': '网站默认字体'},
 'th.fontSubBuiltin': {
  'pt': 'Integrada', 'en': 'Built-in', 'fr': 'Intégrée', 'sw': 'Iliyojengwa ndani',
  'ar': 'مدمجة', 'es': 'Integrada', 'de': 'Eingebaut', 'zh': '内置'},
 'th.fontSubCustom': {
  'pt': 'Personalizada', 'en': 'Custom', 'fr': 'Personnalisée', 'sw': 'Ya kibinafsi',
  'ar': 'مخصصة', 'es': 'Personalizada', 'de': 'Benutzerdefiniert', 'zh': '自定义'},
 'th.fontSubApplied': {
  'pt': 'Aplicada', 'en': 'Applied', 'fr': 'Appliquée', 'sw': 'Imetumika',
  'ar': 'مطبقة', 'es': 'Aplicada', 'de': 'Angewendet', 'zh': '已应用'},
 'th.fontPreview': {
  'pt': 'AaBbCc 123 — A raposa marrom rápida salta sobre o cão preguiçoso',
  'en': 'AaBbCc 123 — The quick brown fox jumps over the lazy dog',
  'fr': 'AaBbCc 123 — Le renard brun rapide saute par-dessus le chien paresseux',
  'sw': 'AaBbCc 123 — Nywele nyeupe za mimba huepuka mito mirefu',
  'ar': 'AaBbCc 123 — الثعلب البني السريع يقفز فوق الكلب الكسول',
  'es': 'AaBbCc 123 — El zorro marrón rápido salta sobre el perro perezoso',
  'de': 'AaBbCc 123 — Der schnelle braune Fuchs springt über den faulen Hund',
  'zh': 'AaBbCc 123 — 敏捷的棕色狐狸跳过懒惰的狗'},
 'th.badgeSite': {
  'pt': 'Site', 'en': 'Site', 'fr': 'Site', 'sw': 'Tovuti',
  'ar': 'الموقع', 'es': 'Sitio', 'de': 'Website', 'zh': '网站'},
 'th.badgeEditor': {
  'pt': 'Editor', 'en': 'Editor', 'fr': 'Éditeur', 'sw': 'Kihariri',
  'ar': 'المحرر', 'es': 'Editor', 'de': 'Editor', 'zh': '编辑器'},
 'th.fontApplyHint': {
  'pt': 'Onde quer aplicar esta fonte?', 'en': 'Where do you want to apply this font?', 'fr': 'Où appliquer cette police ?', 'sw': 'Unataka kutumia fonti hii wapi?',
  'ar': 'أين تريد تطبيق هذا الخط؟', 'es': '¿Dónde quieres aplicar esta fuente?', 'de': 'Wo möchten Sie diese Schriftart anwenden?', 'zh': '要在哪里应用此字体？'},
 'th.fontResetHint': {
  'pt': 'Que fontes quer restaurar?', 'en': 'Which fonts do you want to restore?', 'fr': 'Quelles polices restaurer ?', 'sw': 'Fonti zipi unataka kurejesha?',
  'ar': 'أي الخطوط تريد استعادتها؟', 'es': '¿Qué fuentes quieres restaurar?', 'de': 'Welche Schriften möchten Sie wiederherstellen?', 'zh': '要恢复哪些字体？'},
 'th.fontTargetSite': {
  'pt': 'Todo o site', 'en': 'Whole site', 'fr': 'Tout le site', 'sw': 'Tovuti yote',
  'ar': 'الموقع بالكامل', 'es': 'Todo el sitio', 'de': 'Ganze Website', 'zh': '整个网站'},
 'th.fontTargetEditor': {
  'pt': 'Apenas editores de conteúdo', 'en': 'Content editors only', 'fr': 'Uniquement les éditeurs de contenu', 'sw': 'Wahariri wa maudhui tu',
  'ar': 'محررات المحتوى فقط', 'es': 'Solo editores de contenido', 'de': 'Nur Inhaltseditoren', 'zh': '仅内容编辑器'},
 'th.fontTargetAll': {
  'pt': 'Todo o site e editores', 'en': 'Whole site and editors', 'fr': 'Tout le site et les éditeurs', 'sw': 'Tovuti yote na wahariri',
  'ar': 'الموقع بالكامل والمحررات', 'es': 'Todo el sitio y editores', 'de': 'Ganze Website und Editoren', 'zh': '整个网站和编辑器'},
 'th.fontResetSite': {
  'pt': 'Restaurar fonte do site', 'en': 'Restore site font', 'fr': 'Restaurer la police du site', 'sw': 'Rejesha fonti ya tovuti',
  'ar': 'استعادة خط الموقع', 'es': 'Restaurar fuente del sitio', 'de': 'Website-Schriftart wiederherstellen', 'zh': '恢复网站字体'},
 'th.fontResetEditor': {
  'pt': 'Restaurar fonte dos editores', 'en': 'Restore editor font', 'fr': 'Restaurer la police des éditeurs', 'sw': 'Rejesha fonti ya wahariri',
  'ar': 'استعادة خط المحررات', 'es': 'Restaurar fuente de los editores', 'de': 'Editor-Schriftart wiederherstellen', 'zh': '恢复编辑器字体'},
 'th.fontResetAll': {
  'pt': 'Restaurar tudo', 'en': 'Restore all', 'fr': 'Tout restaurer', 'sw': 'Rejesha zote',
  'ar': 'استعادة الكل', 'es': 'Restaurar todo', 'de': 'Alles wiederherstellen', 'zh': '全部恢复'},
 'th.toastAppliedSite': {
  'pt': 'aplicada ao site', 'en': 'applied to the site', 'fr': 'appliquée au site', 'sw': 'imetumika kwa tovuti',
  'ar': 'تم تطبيقها على الموقع', 'es': 'aplicada al sitio', 'de': 'auf die Website angewendet', 'zh': '已应用到网站'},
 'th.toastAppliedEditor': {
  'pt': 'aplicada aos editores', 'en': 'applied to the editors', 'fr': 'appliquée aux éditeurs', 'sw': 'imetumika kwa wahariri',
  'ar': 'تم تطبيقها على المحررات', 'es': 'aplicada a los editores', 'de': 'auf die Editoren angewendet', 'zh': '已应用到编辑器'},
 'th.toastAppliedAll': {
  'pt': 'aplicada ao site e aos editores', 'en': 'applied to the site and editors', 'fr': 'appliquée au site et aux éditeurs', 'sw': 'imetumika kwa tovuti na wahariri',
  'ar': 'تم تطبيقها على الموقع والمحررات', 'es': 'aplicada al sitio y a los editores', 'de': 'auf Website und Editoren angewendet', 'zh': '已应用到网站和编辑器'},
 'th.toastResetSite': {
  'pt': 'Fonte do site restaurada ao padrão', 'en': 'Site font restored to default', 'fr': 'Police du site restaurée', 'sw': 'Fonti ya tovuti imerejeshwa',
  'ar': 'تمت استعادة خط الموقع الافتراضي', 'es': 'Fuente del sitio restaurada', 'de': 'Website-Schriftart zurückgesetzt', 'zh': '网站字体已恢复默认'},
 'th.toastResetEditor': {
  'pt': 'Fonte dos editores restaurada ao padrão', 'en': 'Editor font restored to default', 'fr': 'Police des éditeurs restaurée', 'sw': 'Fonti ya wahariri imerejeshwa',
  'ar': 'تمت استعادة خط المحررات الافتراضي', 'es': 'Fuente de los editores restaurada', 'de': 'Editor-Schriftart zurückgesetzt', 'zh': '编辑器字体已恢复默认'},
 'th.toastResetAll': {
  'pt': 'Fontes restauradas ao padrão', 'en': 'Fonts restored to default', 'fr': 'Polices restaurées', 'sw': 'Fonti zote zime Rejeshwa',
  'ar': 'تمت استعادة جميع الخطوط', 'es': 'Fuentes restauradas', 'de': 'Schriftarten zurückgesetzt', 'zh': '字体已恢复默认'},
 'th.fontNameTitle': {
  'pt': 'Nome da fonte', 'en': 'Font name', 'fr': 'Nom de la police', 'sw': 'Jina la fonti',
  'ar': 'اسم الخط', 'es': 'Nombre de la fuente', 'de': 'Name der Schriftart', 'zh': '字体名称'},
 'th.fontNamePh': {
  'pt': 'Ex.: Minha fonte', 'en': 'E.g.: My font', 'fr': 'Ex. : Ma police', 'sw': 'Mf.: Fonti yangu',
  'ar': 'مثال: خطي', 'es': 'Ej.: Mi fuente', 'de': 'z. B.: Meine Schrift', 'zh': '例如：我的字体'},
 'th.fontNameRequired': {
  'pt': 'Escreva um nome para a fonte', 'en': 'Enter a name for the font', 'fr': 'Saisissez un nom pour la police', 'sw': 'Weka jina la fonti',
  'ar': 'أدخل اسمًا للخط', 'es': 'Escribe un nombre para la fuente', 'de': 'Geben Sie einen Namen ein', 'zh': '请输入字体名称'},
 'th.fontInvalid': {
  'pt': 'Escolha um ficheiro de fonte válido (.ttf, .otf, .woff, .woff2)', 'en': 'Choose a valid font file (.ttf, .otf, .woff, .woff2)', 'fr': 'Choisissez un fichier de police valide (.ttf, .otf, .woff, .woff2)', 'sw': 'Chagua faili sahihi ya fonti (.ttf, .otf, .woff, .woff2)',
  'ar': 'اختر ملف خط صالح (.ttf, .otf, .woff, .woff2)', 'es': 'Elige un archivo de fuente válido (.ttf, .otf, .woff, .woff2)', 'de': 'Wählen Sie eine gültige Schriftdatei (.ttf, .otf, .woff, .woff2)', 'zh': '请选择有效的字体文件（.ttf、.otf、.woff、.woff2）'},
 'th.fontExists': {
  'pt': 'Já existe uma fonte com este nome', 'en': 'A font with this name already exists', 'fr': 'Une police portant ce nom existe déjà', 'sw': 'Fonti yenye jina hili ipo tayari',
  'ar': 'يوجد خط بهذا الاسم بالفعل', 'es': 'Ya existe una fuente con este nombre', 'de': 'Eine Schriftart mit diesem Namen existiert bereits', 'zh': '已存在同名字体'},
 'th.fontAdded': {
  'pt': 'adicionada com sucesso', 'en': 'added successfully', 'fr': 'ajoutée avec succès', 'sw': 'imeongezwa kwa mafanikio',
  'ar': 'تمت الإضافة بنجاح', 'es': 'añadida con éxito', 'de': 'erfolgreich hinzugefügt', 'zh': '添加成功'},
 'th.fontAddFailed': {
  'pt': 'Não foi possível adicionar a fonte', 'en': 'Could not add the font', 'fr': "Impossible d'ajouter la police", 'sw': 'Imeshindikana kuongeza fonti',
  'ar': 'تعذر إضافة الخط', 'es': 'No se pudo añadir la fuente', 'de': 'Schriftart konnte nicht hinzugefügt werden', 'zh': '无法添加字体'},
 'th.fontDeleteTitle': {
  'pt': 'Apagar fonte', 'en': 'Delete font', 'fr': 'Supprimer la police', 'sw': 'Futa fonti',
  'ar': 'حذف الخط', 'es': 'Eliminar fuente', 'de': 'Schriftart löschen', 'zh': '删除字体'},
 'th.fontDeleteConfirm': {
  'pt': 'Quer mesmo apagar a fonte', 'en': 'Do you really want to delete the font', 'fr': 'Voulez-vous vraiment supprimer la police', 'sw': 'Je, unataka kufuta fonti',
  'ar': 'هل تريد حقًا حذف الخط', 'es': '¿Seguro que quieres eliminar la fuente', 'de': 'Möchten Sie die Schriftart wirklich löschen', 'zh': '确实要删除字体'},
 'th.fontDeleted': {
  'pt': 'apagada', 'en': 'deleted', 'fr': 'supprimée', 'sw': 'imefutwa',
  'ar': 'تم حذفه', 'es': 'eliminada', 'de': 'gelöscht', 'zh': '已删除'},
 'th.toastRestored': {
  'pt': 'alvos restaurados ao padrão', 'en': 'targets restored to default', 'fr': 'cibles restaurées', 'sw': 'malengo yamerejeshwa',
  'ar': 'تمت استعادة الأهداف للوضع الافتراضي', 'es': 'destinos restaurados al patrón', 'de': 'Ziele auf Standard zurückgesetzt', 'zh': '目标已恢复默认'},
 'th.fontDeleteFailed': {
  'pt': 'Não foi possível apagar a fonte', 'en': 'Could not delete the font', 'fr': 'Impossible de supprimer la police', 'sw': 'Imeshindikana kufuta fonti',
  'ar': 'تعذر حذف الخط', 'es': 'No se pudo eliminar la fuente', 'de': 'Schriftart konnte nicht gelöscht werden', 'zh': '无法删除字体'},
}

def main():
    for path in FILES:
        full = os.path.join(BASE, path)
        src = open(full, encoding='utf-8').read()
        starts = [(m.start(), m.group(1)) for m in SECTION.finditer(src)]
        inserted = {}
        for idx, (start, exp) in enumerate(reversed(starts)):
            end = starts[len(starts) - idx][0] if idx > 0 else len(src)
            section = src[start:end]
            if ANCHOR not in section:
                print(f'AVISO: {path}:{exp} sem âncora'); continue
            if "'th.fontSearch'" in section:
                print(f'SKIP {path}:{exp} (já inserido)'); continue
            lang = LANGMAP[exp]
            block = ['  // v2.80.0: gestor de fontes do xcoder + busca de ambientes + 17 novos looks']
            for key, tr in T.items():
                val = tr[lang].replace("'", "\\'")
                block.append(f"  '{key}': '{val}',")
            for key, name in LOOK_NAMES.items():
                block.append(f"  'th.look_{key}': '{name}',")
            lines = section.splitlines(keepends=True)
            for i, ln in enumerate(lines):
                if ANCHOR in ln:
                    lines[i:i] = [x + '\n' for x in block]
                    break
            src = src[:start] + ''.join(lines) + src[end:]
            inserted[exp] = len(block) - 1
        open(full, 'w', encoding='utf-8').write(src)
        print(f'{os.path.basename(path)}: +{sum(inserted.values())} linhas em {sorted(inserted)}')

if __name__ == '__main__':
    main()
