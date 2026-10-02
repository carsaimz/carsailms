#!/usr/bin/env python3
# v2.82.0 — chaves i18n da página «Configurações» nas áreas autenticadas
# (pedido do dono: "não há página de configurações nas áreas autenticadas").
# ×8 línguas. Âncora: 'th.fontHint' (bloco th.* presente nas 8 secções).
# Padrão do add-vip-i18n-v281.py: bloco autossuficiente em linha própria,
# inserido ANTES da linha da âncora, idempotente pela sentinela 'st.hint'.
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']
ANCHOR = "'th.fontHint'"
SENTINEL = "'st.hint'"
SECTION = re.compile(r'^export const ([A-Z]{2}): Dict = \{', re.M)
LANGMAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}

T = {
 'st.hint': {
  'pt': 'Preferências da conta, aparência e idioma.', 'en': 'Account, appearance and language preferences.',
  'fr': 'Préférences du compte, de l’apparence et de la langue.', 'sw': 'Mapendeleo ya akaunti, mwonekano na lugha.',
  'ar': 'تفضيلات الحساب والمظهر واللغة.', 'es': 'Preferencias de cuenta, apariencia e idioma.',
  'de': 'Konto-, Erscheinungs- und Spracheinstellungen.', 'zh': '账户、外观和语言偏好。'},
 'st.appearance': {
  'pt': 'Aparência', 'en': 'Appearance', 'fr': 'Apparence', 'sw': 'Mwonekano',
  'ar': 'المظهر', 'es': 'Apariencia', 'de': 'Erscheinungsbild', 'zh': '外观'},
 'st.appearanceHint': {
  'pt': 'Modo, ambiente, cor de destaque e fonte do texto — aplica-se a todo o site.',
  'en': 'Mode, theme, accent colour and text font — applies to the whole site.',
  'fr': 'Mode, thème, couleur d’accent et police du texte — s’applique à tout le site.',
  'sw': 'Hali, mandhari, rangi ya mstari na fonti ya maandishi — inatumika kwenye tovuti yote.',
  'ar': 'الوضع والمظهر ولون التمييز وخط النص — يُطبق على الموقع كله.',
  'es': 'Modo, ambiente, color de acento y fuente del texto — se aplica a todo el sitio.',
  'de': 'Modus, Design, Akzentfarbe und Textschrift — gilt für die gesamte Website.',
  'zh': '模式、主题、强调色和文本字体 — 适用于整个网站。'},
 'st.account': {
  'pt': 'Conta', 'en': 'Account', 'fr': 'Compte', 'sw': 'Akaunti',
  'ar': 'الحساب', 'es': 'Cuenta', 'de': 'Konto', 'zh': '账户'},
 'st.accountHint': {
  'pt': 'Perfil, notificações e sessão.', 'en': 'Profile, notifications and session.',
  'fr': 'Profil, notifications et session.', 'sw': 'Wasifu, arifa na kipindi.',
  'ar': 'الملف الشخصي والإشعارات والجلسة.', 'es': 'Perfil, notificaciones y sesión.',
  'de': 'Profil, Benachrichtigungen und Sitzung.', 'zh': '个人资料、通知和会话。'},
 'st.languageHint': {
  'pt': 'Idioma da interface — 8 línguas disponíveis.', 'en': 'Interface language — 8 languages available.',
  'fr': 'Langue de l’interface — 8 langues disponibles.', 'sw': 'Lugha ya kiolesura — lugha 8 zinapatikana.',
  'ar': 'لغة الواجهة — 8 لغات متاحة.', 'es': 'Idioma de la interfaz — 8 idiomas disponibles.',
  'de': 'Sprache der Benutzeroberfläche — 8 Sprachen verfügbar.', 'zh': '界面语言 — 提供 8 种语言。'},
 'st.about': {
  'pt': 'Sobre', 'en': 'About', 'fr': 'À propos', 'sw': 'Kuhusu',
  'ar': 'حول', 'es': 'Acerca de', 'de': 'Über', 'zh': '关于'},
 'st.version': {
  'pt': 'Versão', 'en': 'Version', 'fr': 'Version', 'sw': 'Toleo',
  'ar': 'الإصدار', 'es': 'Versión', 'de': 'Version', 'zh': '版本'},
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
            if SENTINEL in section:
                print(f'SKIP {path}:{exp} (já inserido)'); continue
            lang = LANGMAP[exp]
            block = ['  // v2.82.0: página Configurações das áreas autenticadas']
            for key, tr in T.items():
                val = tr[lang].replace("'", "\\'")
                block.append(f"  '{key}': '{val}',")
            lines = section.splitlines(keepends=True)
            for i, ln in enumerate(lines):
                if ANCHOR in ln:
                    lines[i:i] = [x + '\n' for x in block]
                    break
            src = src[:start] + ''.join(lines) + src[end:]
            inserted[exp] = len(block) - 1
        open(full, 'w', encoding='utf-8').write(src)
        print(f'{os.path.basename(path)}: +{sum(inserted.values())} chaves em {sorted(inserted)}')

if __name__ == '__main__':
    main()
