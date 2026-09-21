#!/usr/bin/env python3
# Carsai LMS v2.30 — chaves i18n novas:
#  - Perfil POR ÁREA (pedido: "páginas diferentes por área"): pf.adminStats/adminTools/teaching/recentEnroll/security/mfaHint/avgRating
#  - Tipos de notificação sem tradução (pedido: "nf.type.shop aparece cru"): nf.type.shop/referral/gamification
#  - Tipos de anúncio sem tradução (lista de anúncios mostrava a chave): ads.kind_html/kind_js
import re

NEW = {
"PT": """
  // v2.30 — Perfil por área
  'pf.adminStats': 'A plataforma em números', 'pf.adminTools': 'Ferramentas de administração',
  'pf.teaching': 'Docência', 'pf.recentEnroll': 'Inscrições recentes',
  'pf.security': 'Segurança', 'pf.mfaHint': 'Para mais segurança, activa a autenticação em dois factores em Configurações → Segurança.',
  'pf.avgRating': 'Avaliação média',
  // v2.30 — Tipos de notificação e de anúncio que faltavam
  'nf.type.shop': 'Loja', 'nf.type.referral': 'Convite', 'nf.type.gamification': 'Gamificação',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"EN": """
  // v2.30 — Profile per area
  'pf.adminStats': 'The platform at a glance', 'pf.adminTools': 'Administration tools',
  'pf.teaching': 'Teaching', 'pf.recentEnroll': 'Recent enrollments',
  'pf.security': 'Security', 'pf.mfaHint': 'For extra safety, enable two-factor authentication in Settings → Security.',
  'pf.avgRating': 'Average rating',
  // v2.30 — Missing notification/ad types
  'nf.type.shop': 'Shop', 'nf.type.referral': 'Referral', 'nf.type.gamification': 'Gamification',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"ES": """
  // v2.30 — Perfil por área
  'pf.adminStats': 'La plataforma en números', 'pf.adminTools': 'Herramientas de administración',
  'pf.teaching': 'Docencia', 'pf.recentEnroll': 'Inscripciones recientes',
  'pf.security': 'Seguridad', 'pf.mfaHint': 'Para más seguridad, activa la autenticación en dos pasos en Configuración → Seguridad.',
  'pf.avgRating': 'Valoración media',
  // v2.30 — Tipos de notificación y anuncio que faltaban
  'nf.type.shop': 'Tienda', 'nf.type.referral': 'Referido', 'nf.type.gamification': 'Gamificación',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"FR": """
  // v2.30 — Profil par espace
  'pf.adminStats': 'La plateforme en chiffres', 'pf.adminTools': "Outils d'administration",
  'pf.teaching': 'Enseignement', 'pf.recentEnroll': 'Inscriptions récentes',
  'pf.security': 'Sécurité', 'pf.mfaHint': "Pour plus de sécurité, activez l'authentification à deux facteurs dans Paramètres → Sécurité.",
  'pf.avgRating': 'Note moyenne',
  // v2.30 — Types de notification et d'annonce manquants
  'nf.type.shop': 'Boutique', 'nf.type.referral': 'Parrainage', 'nf.type.gamification': 'Gamification',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"DE": """
  // v2.30 — Profil pro Bereich
  'pf.adminStats': 'Die Plattform in Zahlen', 'pf.adminTools': 'Verwaltungswerkzeuge',
  'pf.teaching': 'Lehrtätigkeit', 'pf.recentEnroll': 'Neue Einschreibungen',
  'pf.security': 'Sicherheit', 'pf.mfaHint': 'Für mehr Sicherheit: Zwei-Faktor-Authentifizierung unter Einstellungen → Sicherheit aktivieren.',
  'pf.avgRating': 'Durchschnittsbewertung',
  // v2.30 — Fehlende Benachrichtigungs-/Anzeigentypen
  'nf.type.shop': 'Shop', 'nf.type.referral': 'Empfehlung', 'nf.type.gamification': 'Gamification',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"AR": """
  // v2.30 — الملف الشخصي حسب المجال
  'pf.adminStats': 'المنصة بالأرقام', 'pf.adminTools': 'أدوات الإدارة',
  'pf.teaching': 'التدريس', 'pf.recentEnroll': 'التسجيلات الأخيرة',
  'pf.security': 'الأمان', 'pf.mfaHint': 'لمزيد من الأمان، فعّل المصادقة الثنائية في الإعدادات ← الأمان.',
  'pf.avgRating': 'متوسط التقييم',
  // v2.30 — أنواع الإشعارات والإعلانات الناقصة
  'nf.type.shop': 'المتجر', 'nf.type.referral': 'دعوة', 'nf.type.gamification': 'التعزيز اللعبي',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"SW": """
  // v2.30 — Wasifu kwa eneo
  'pf.adminStats': 'Jukwaa kwa namba', 'pf.adminTools': 'Zana za utawala',
  'pf.teaching': 'Ufundishaji', 'pf.recentEnroll': 'Usajili wa hivi karibuni',
  'pf.security': 'Usalama', 'pf.mfaHint': 'Kwa usalama zaidi, wasa uthibitisho wa hatua mbili kwenye Mipangilio → Usalama.',
  'pf.avgRating': 'Wastani wa tathmini',
  // v2.30 — Aina za arifa na tangazo zilizokosekana
  'nf.type.shop': 'Duka', 'nf.type.referral': 'Mwaliko', 'nf.type.gamification': 'Gamification',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
"ZH": """
  // v2.30 — 分区个人资料
  'pf.adminStats': '平台数据一览', 'pf.adminTools': '管理工具',
  'pf.teaching': '教学', 'pf.recentEnroll': '最近报名',
  'pf.security': '安全', 'pf.mfaHint': '如需更高安全性，请在“设置 → 安全”中启用两步验证。',
  'pf.avgRating': '平均评分',
  // v2.30 — 缺失的通知/广告类型
  'nf.type.shop': '商店', 'nf.type.referral': '推荐', 'nf.type.gamification': '游戏化',
  'ads.kind_html': 'HTML', 'ads.kind_js': 'JavaScript',
""",
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', 'PT', 'PT'),
    ('src/lib/i18n/dicts-1.ts', 'EN', 'EN'),
    ('src/lib/i18n/dicts-1.ts', 'ES', 'ES'),
    ('src/lib/i18n/dicts-2.ts', 'FR', 'FR'),
    ('src/lib/i18n/dicts-2.ts', 'DE', 'DE'),
    ('src/lib/i18n/dicts-2.ts', 'AR', 'AR'),
    ('src/lib/i18n/dicts-3.ts', 'SW', 'SW'),
    ('src/lib/i18n/dicts-3.ts', 'ZH', 'ZH'),
]

NEW_KEYS = []
for lang, block in NEW.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas')

for path, const, lang in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'{path}: marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    seg = src[start:end]

    if "'pf.adminStats'" in seg:
        print(f'{path} [{const}]: nada a fazer')
        continue

    seg = marker + NEW[lang] + seg[len(marker):]
    src = src[:start] + seg + src[end:]
    open(path, 'w').write(src)
    print(f'{path} [{const}]: actualizado')

print('Concluído.')
