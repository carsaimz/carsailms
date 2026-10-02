#!/usr/bin/env python3
# v2.81.0 — chaves i18n do VIP (ambientes/fontes exclusivos; pedido: "selecione
# algumas fontes e temas só para VIP (pelo menos 2 podem ser free)"). ×8 línguas.
# Âncora: 'th.fontHint' (bloco th.* presente nas 8 secções).
# Secções: export const PT/EN/ES/FR/DE/AR/SW/ZH: Dict = {
# Cada linha nova tem vírgula FINAL; o bloco entra ANTES da linha da âncora.
# Lição do Task 89 aplicada: bloco autossuficiente em linha própria (nunca
# injectar a meio de uma linha existente).
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']
ANCHOR = "'th.fontHint'"
SENTINEL = "'th.vipCta'"
SECTION = re.compile(r'^export const ([A-Z]{2}): Dict = \{', re.M)
LANGMAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}

T = {
 'th.vipCta': {
  'pt': 'Tornar-se VIP', 'en': 'Become a VIP', 'fr': 'Devenir VIP', 'sw': 'Kuwa VIP',
  'ar': 'كن عضو VIP', 'es': 'Hazte VIP', 'de': 'VIP werden', 'zh': '成为 VIP'},
 'th.vipCtaHint': {
  'pt': 'Sem anúncios, distintivo no perfil, catálogo alargado de cosméticos — e estes ambientes e fontes exclusivos.',
  'en': 'No ads, a profile badge, an expanded cosmetics catalogue — and these exclusive themes and fonts.',
  'fr': 'Sans publicité, badge sur le profil, catalogue élargi de cosmétiques — et ces thèmes et polices exclusifs.',
  'sw': 'Bila matangazo, beji kwenye wasifu, katalogi pana ya vito — na mandhari na fonti hizi za kipekee.',
  'ar': 'بدون إعلانات، شارة على الملف الشخصي، فهرس أوسع للزينات — وهذه المظاهر والخطوط الحصرية.',
  'es': 'Sin anuncios, distintivo en el perfil, catálogo ampliado de cosméticos — y estos ambientes y fuentes exclusivos.',
  'de': 'Werbefrei, Profil-Abzeichen, erweiterter Kosmetik-Katalog — und diese exklusiven Designs und Schriftarten.',
  'zh': '无广告、个人资料徽章、更丰富的装扮目录 — 以及这些专属主题和字体。'},
 'th.vipLookLockHint': {
  'pt': 'O ambiente «{name}» é exclusivo para membros VIP — torna-te VIP para o desbloquear.',
  'en': 'The theme «{name}» is exclusive to VIP members — become a VIP to unlock it.',
  'fr': "Le thème «{name}» est exclusif aux membres VIP — devenez VIP pour le débloquer.",
  'sw': 'Mandhari «{name}» ni ya kipekee kwa wanachama wa VIP — kuwa VIP kuifungua.',
  'ar': 'المظهر «{name}» حصري لأعضاء VIP — كن عضو VIP لفتحه.',
  'es': 'El ambiente «{name}» es exclusivo para miembros VIP — hazte VIP para desbloquearlo.',
  'de': 'Das Design «{name}» ist VIP-Mitgliedern vorbehalten — werde VIP, um es freizuschalten.',
  'zh': '主题「{name}」为 VIP 会员专属 — 成为 VIP 即可解锁。'},
 'th.vipFontLockHint': {
  'pt': 'A fonte «{name}» é exclusiva para membros VIP — torna-te VIP para a desbloquear.',
  'en': 'The font «{name}» is exclusive to VIP members — become a VIP to unlock it.',
  'fr': "La police «{name}» est exclusive aux membres VIP — devenez VIP pour la débloquer.",
  'sw': 'Fonti «{name}» ni ya kipekee kwa wanachama wa VIP — kuwa VIP kuifungua.',
  'ar': 'الخط «{name}» حصري لأعضاء VIP — كن عضو VIP لفتحه.',
  'es': 'La fuente «{name}» es exclusiva para miembros VIP — hazte VIP para desbloquearla.',
  'de': 'Die Schriftart «{name}» ist VIP-Mitgliedern vorbehalten — werde VIP, um sie freizuschalten.',
  'zh': '字体「{name}」为 VIP 会员专属 — 成为 VIP 即可解锁。'},
 'th.vipResetToast': {
  'pt': 'O teu VIP expirou — as escolhas exclusivas voltaram às opções gratuitas.',
  'en': 'Your VIP has expired — exclusive choices went back to the free options.',
  'fr': 'Votre VIP a expiré — les choix exclusifs sont revenus aux options gratuites.',
  'sw': 'VIP yako imeisha — chaguo za kipekee zimerudi kwenye chaguo za bure.',
  'ar': 'انتهت عضويتك VIP — عادت الخيارات الحصرية إلى الخيارات المجانية.',
  'es': 'Tu VIP ha expirado — las elecciones exclusivas volvieron a las opciones gratuitas.',
  'de': 'Dein VIP ist abgelaufen — exklusive Auswahlèn wurden auf die kostenlosen Optionen zurückgesetzt.',
  'zh': '你的 VIP 已过期 — 专属选择已恢复为免费选项。'},
 'th.fontSubVip': {
  'pt': 'Exclusiva VIP', 'en': 'VIP only', 'fr': 'Exclusive VIP', 'sw': 'Ya VIP tu',
  'ar': 'حصري لـ VIP', 'es': 'Exclusiva VIP', 'de': 'Nur für VIP', 'zh': 'VIP 专属'},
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
            block = ['  // v2.81.0: VIP — ambientes e fontes exclusivos (pelo menos 2 continuam free)']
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
