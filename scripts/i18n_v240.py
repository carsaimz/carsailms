#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.40 (lote P): chaves i18n novas para cursos relacionados, interruptor
"Gratuita" do editor de aulas e capas (banners) de perfil (loja + upload VIP).
co.* (relacionados + interruptor) · shop.kind_cover · pf.cover* (capa)."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

# ── chaves NOVAS: [pt, en, es, fr, de, ar, sw, zh] ────────────────────────────
K = {
 # cursos relacionados + editor de aulas
 'co.related': ['Cursos relacionados', 'Related courses', 'Cursos relacionados', 'Cours associés', 'Verwandte Kurse', 'دورات ذات صلة', 'Kozi zinazohusiana', '相关课程'],
 'co.freeSwitch': ['Gratuita', 'Free', 'Gratuita', 'Gratuite', 'Kostenlos', 'مجانية', 'Bure', '免费'],
 # loja — capas
 'shop.kind_cover': ['Capas', 'Covers', 'Portadas', 'Couvertures', 'Cover-Banner', 'أغطية', 'Vipendwa', '封面'],
 # capa do perfil
 'pf.cover': ['Capa do perfil', 'Profile cover', 'Portada del perfil', 'Couverture du profil', 'Profil-Cover', 'غلاف الملف الشخصي', 'Jalada la wasifu', '个人主页封面'],
 'pf.coverUpload': ['Carregar imagem ou GIF', 'Upload image or GIF', 'Subir imagen o GIF', 'Télécharger image ou GIF', 'Bild oder GIF hochladen', 'تحميل صورة أو GIF', 'Pakia picha au GIF', '上传图片或 GIF'],
 'pf.coverRemove': ['Remover capa', 'Remove cover', 'Quitar portada', 'Retirer la couverture', 'Cover entfernen', 'إزالة الغلاف', 'Ondoa jalada', '移除封面'],
 'pf.coverHint': ['Capas personalizadas são exclusivas de membros VIP e formadores verificados — escolhe ou compra uma capa na loja:', 'Custom covers are exclusive to VIP members and verified instructors — pick or buy one in the shop:', 'Las portadas personalizadas son exclusivas de miembros VIP y formadores verificados — elige o compra una en la tienda:', 'Les couvertures personnalisées sont réservées aux membres VIP et formateurs vérifiés — choisis ou achète une couverture dans la boutique :', 'Eigene Cover sind VIP-Mitgliedern und verifizierten Trainern vorbehalten — wähle oder kaufe eines im Shop:', 'الأغطية المخصصة حصرية لأعضاء VIP والمدرسين الموثّقين — اختر أو اشترِ غلافاً من المتجر:', 'Jalada maalum ni kwa wanachama wa VIP na wakufunzi walioidhinishwa — chagua au nunua duka:', '自定义封面仅限 VIP 会员和认证讲师 — 请在商店挑选或购买：'],
 'pf.coverVipOnly': ['Capas personalizadas são exclusivas de membros VIP e formadores verificados', 'Custom covers are exclusive to VIP members and verified instructors', 'Las portadas personalizadas son exclusivas de miembros VIP y formadores verificados', 'Les couvertures personnalisées sont réservées aux membres VIP et formateurs vérifiés', 'Eigene Cover sind VIP-Mitgliedern und verifizierten Trainern vorbehalten', 'الأغطية المخصصة حصرية لأعضاء VIP والمدرسين الموثّقين', 'Jalada maalum ni kwa wanachama wa VIP na wakufunzi walioidhinishwa', '自定义封面仅限 VIP 会员和认证讲师'],
 'pf.coverVipHint': ['Imagem ou GIF até 1,5 MB — aplicada no teu perfil e perfil público.', 'Image or GIF up to 1.5 MB — applied to your profile and public profile.', 'Imagen o GIF de hasta 1,5 MB — se aplica a tu perfil y perfil público.', 'Image ou GIF jusqu’à 1,5 Mo — appliquée à ton profil et profil public.', 'Bild oder GIF bis 1,5 MB — gilt für dein Profil und öffentliches Profil.', 'صورة أو GIF حتى 1.5 ميغابايت — تُطبق على ملفك الشخصي والعام.', 'Picha au GIF hadi MB 1.5 — hutumika kwenye wasifu wako na wa umma.', '图片或 GIF 最大 1.5 MB — 应用于你的个人主页和公开主页。'],
 'pf.coverInvalid': ['Ficheiro inválido — usa PNG, JPG, WebP ou GIF', 'Invalid file — use PNG, JPG, WebP or GIF', 'Archivo inválido — usa PNG, JPG, WebP o GIF', 'Fichier invalide — utilise PNG, JPG, WebP ou GIF', 'Ungültige Datei — verwende PNG, JPG, WebP oder GIF', 'ملف غير صالح — استخدم PNG أو JPG أو WebP أو GIF', 'Faili batili — tumia PNG, JPG, WebP au GIF', '文件无效 — 请使用 PNG、JPG、WebP 或 GIF'],
 'pf.coverTooBig': ['Ficheiro demasiado grande (máx. 1,5 MB)', 'File too large (max. 1.5 MB)', 'Archivo demasiado grande (máx. 1,5 MB)', 'Fichier trop volumineux (max 1,5 Mo)', 'Datei zu groß (max. 1,5 MB)', 'الملف كبير جداً (الحد 1.5 ميغابايت)', 'Faili ni kubwa mno (hadi MB 1.5)', '文件过大（最大 1.5 MB）'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
                2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
                3: [('SW', 'sw'), ('ZH', 'zh')]}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added_count = 0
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
            if f"'{key}':" not in seg:
                new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.40\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added_count += len(new_entries)

        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print(f'chaves novas adicionadas: {added_count} (esperado {len(K) * 8})')
ok = added_count == len(K) * 8
print('OK' if ok else '⚠️ VERIFICAR')
sys.exit(0 if ok else 1)
