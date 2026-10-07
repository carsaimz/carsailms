#!/usr/bin/env python3
# v2.107.0 — correcções i18n:
#  (1) dis.step7 em PT (estava espanhol), FR (estava árabe), SW (estava chinês)
#  (2) dis.ev.courses em FR (árabe) e SW (chinês)
#  (3) homóglifos: ٪ (árabe U+066A) → % e а (cirílico U+0430) → a no SW
#  (4) st.premiumIncludedHint ×8 — novo texto com {n} (limite VIP)
#  (5) nova chave st.vipLimitReached ×8
# Idempotente: cada substituição só corre se o valor antigo existir / chave não existir.
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

NEW_STEP7 = {
    'pt': 'Opcional: cola o webhook do canal em «Webhook» e escolhe os eventos a reflectir (inclui o fórum).',
    'fr': 'Optionnel : colle le webhook de la chaîne dans «Webhook» et choisis les événements à refléter (forum inclus).',
    'sw': 'Hiari: bandika webhook ya chaneli kwenye «Webhook» uchague matukio yanayonakiliwa (pamoja na jukwaa).',
}
NEW_EV_COURSES = {'fr': 'Cours publiés', 'sw': 'Kozi zilizochapishwa'}
NEW_HINT = {
    'pt': 'VIP activo — inscreve-te sem pagar. Resta(m) {n} inscrição(ões) directa(s).',
    'en': 'VIP active — enrol without paying. {n} direct enrolment(s) left.',
    'es': 'VIP activo — inscríbete sin pagar. Queda(n) {n} inscripción(es) directa(s).',
    'fr': 'VIP actif — inscris-toi sans payer. Il reste {n} inscription(s) directe(s).',
    'de': 'VIP aktiv — schreibe dich ohne Zahlung ein. Noch {n} direkte(n) Einschreibung(en).',
    'ar': '‏VIP مفعّل — سجّل بدون دفع. بقي {n} تسجيل مباشر.',
    'sw': 'VIP hai — jiandikishe bila kulipa. Baki {n} usajili wa moja kwa moja.',
    'zh': 'VIP 已激活 — 免费报名。剩余 {n} 次直接报名机会。',
}
NEW_LIMIT = {
    'pt': 'Limite de inscrições directas do VIP atingido — paga este curso normalmente.',
    'en': 'VIP direct-enrolment limit reached — pay for this course as usual.',
    'es': 'Límite de inscripciones directas del VIP alcanzado — paga este curso con normalidad.',
    'fr': 'Limite d’inscriptions directes du VIP atteinte — paie ce cours normalement.',
    'de': 'VIP-Limit für direkte Einschreibungen erreicht — bezahle diesen Kurs normal.',
    'ar': 'بلغ الحد المسموح للتسجيل المباشر عبر VIP — ادفع لهذه الدورة كالمعتاد.',
    'sw': 'Upeo wa usajili wa moja kwa moja wa VIP umefikiwa — lipia kozi hii kama kawaida.',
    'zh': '已达到 VIP 直接报名上限 — 请照常购买此课程。',
}
# secções por ficheiro: (ficheiro, [(lang, início, fim)])
FILES = (
    ('src/lib/i18n/dicts-1.ts', [('pt', 'export const PT', 'export const EN'), ('en', 'export const EN', 'export const ES'), ('es', 'export const ES', None)]),
    ('src/lib/i18n/dicts-2.ts', [('fr', 'export const FR', 'export const DE'), ('de', 'export const DE', 'export const AR'), ('ar', 'export const AR', None)]),
    ('src/lib/i18n/dicts-3.ts', [('sw', 'export const SW', 'export const ZH'), ('zh', 'export const ZH', None)]),
)

KV = re.compile(r"('([a-zA-Z0-9_.]+)':\s*')((?:[^'\\]|\\.)*)(')")
changed = 0

for fn, secs in FILES:
    p = ROOT / fn
    src = p.read_text(encoding='utf-8')
    orig = src
    for lang, a, b in secs:
        i0 = src.index(a)
        i1 = src.index(b) if b else len(src)
        sec = src[i0:i1]
        new_sec = sec

        def repl_key(m):
            k = m.group(2)
            if k == 'dis.step7' and lang in NEW_STEP7:
                return m.group(1) + NEW_STEP7[lang] + m.group(4)
            if k == 'dis.ev.courses' and lang in NEW_EV_COURSES:
                return m.group(1) + NEW_EV_COURSES[lang] + m.group(4)
            if k == 'st.premiumIncludedHint' and lang in NEW_HINT:
                return m.group(1) + NEW_HINT[lang] + m.group(4)
            return m.group(0)

        new_sec = KV.sub(repl_key, new_sec)

        # homóglifos no SW
        if lang == 'sw':
            new_sec = new_sec.replace('\u066a', '%').replace('His\u0430 ', 'Hisa ')

        # inserir st.vipLimitReached a seguir a st.quotaIncludedHint (idempotente)
        if 'st.vipLimitReached' not in new_sec and lang in NEW_LIMIT:
            mm = re.search(r"('st\.quotaIncludedHint':\s*'(?:[^'\\]|\\.)*')(\s*,)", new_sec)
            if not mm:
                print(f'ERRO: âncora st.quotaIncludedHint não encontrada em {lang}', file=sys.stderr)
                sys.exit(1)
            new_sec = new_sec[:mm.end()] + f" 'st.vipLimitReached': '{NEW_LIMIT[lang]}'," + new_sec[mm.end():]

        if new_sec != sec:
            src = src[:i0] + new_sec + src[i1:]
    if src != orig:
        p.write_text(src, encoding='utf-8')
        print(f'OK   {fn}')
        changed += 1
    else:
        print(f'SKIP {fn} (nada a mudar)')

print(f'\n{changed}/3 ficheiros i18n alterados')
