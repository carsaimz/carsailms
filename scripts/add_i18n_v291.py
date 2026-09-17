# -*- coding: utf-8 -*-
# v2.9.1 — chaves de autenticação (redirect por role + sessão) nos 8 idiomas
# v2: insere por secção de idioma (export const XX: Dict = {) — sem duplicações
import io, re

NEW = {
    'PT': [
        ("'au.alreadyIn'", 'Já tem sessão iniciada.'),
        ("'au.goNow'", 'Ir para a minha área'),
        ("'au.verifyEmailTitle'", 'Confirme o seu e-mail'),
        ("'au.verifyEmailSub'", 'Enviámos um link de confirmação para o seu e-mail. Confirme a conta e inicie sessão.'),
        ("'au.noSession'", 'Não foi possível iniciar a sessão. Tente novamente.'),
        ("'au.sessionStarted'", 'Sessão iniciada ✓'),
    ],
    'EN': [
        ("'au.alreadyIn'", 'You are already signed in.'),
        ("'au.goNow'", 'Go to my area'),
        ("'au.verifyEmailTitle'", 'Confirm your e-mail'),
        ("'au.verifyEmailSub'", "We've sent a confirmation link to your e-mail. Confirm your account and sign in."),
        ("'au.noSession'", 'Could not start the session. Please try again.'),
        ("'au.sessionStarted'", 'Signed in ✓'),
    ],
    'ES': [
        ("'au.alreadyIn'", 'Ya tienes la sesión iniciada.'),
        ("'au.goNow'", 'Ir a mi área'),
        ("'au.verifyEmailTitle'", 'Confirma tu correo electrónico'),
        ("'au.verifyEmailSub'", 'Hemos enviado un enlace de confirmación a tu correo. Confirma la cuenta e inicia sesión.'),
        ("'au.noSession'", 'No se pudo iniciar la sesión. Inténtalo de nuevo.'),
        ("'au.sessionStarted'", 'Sesión iniciada ✓'),
    ],
    'FR': [
        ("'au.alreadyIn'", 'Vous êtes déjà connecté.'),
        ("'au.goNow'", 'Aller à mon espace'),
        ("'au.verifyEmailTitle'", 'Confirmez votre e-mail'),
        ("'au.verifyEmailSub'", "Nous avons envoyé un lien de confirmation à votre e-mail. Confirmez votre compte puis connectez-vous."),
        ("'au.noSession'", "Impossible de démarrer la session. Veuillez réessayer."),
        ("'au.sessionStarted'", 'Session démarrée ✓'),
    ],
    'DE': [
        ("'au.alreadyIn'", 'Sie sind bereits angemeldet.'),
        ("'au.goNow'", 'Zu meinem Bereich'),
        ("'au.verifyEmailTitle'", 'Bestätigen Sie Ihre E-Mail'),
        ("'au.verifyEmailSub'", 'Wir haben einen Bestätigungslink an Ihre E-Mail gesendet. Bestätigen Sie Ihr Konto und melden Sie sich an.'),
        ("'au.noSession'", 'Sitzung konnte nicht gestartet werden. Bitte erneut versuchen.'),
        ("'au.sessionStarted'", 'Angemeldet ✓'),
    ],
    'AR': [
        ("'au.alreadyIn'", 'أنت مسجل الدخول بالفعل.'),
        ("'au.goNow'", 'الذهاب إلى منطقتي'),
        ("'au.verifyEmailTitle'", 'أكّد بريدك الإلكتروني'),
        ("'au.verifyEmailSub'", 'أرسلنا رابط تأكيد إلى بريدك الإلكتروني. أكّد حسابك ثم سجّل الدخول.'),
        ("'au.noSession'", 'تعذر بدء الجلسة. حاول مرة أخرى.'),
        ("'au.sessionStarted'", 'تم تسجيل الدخول ✓'),
    ],
    'SW': [
        ("'au.alreadyIn'", 'Umeisha kuingia kikao.'),
        ("'au.goNow'", 'Nenda eneo langu'),
        ("'au.verifyEmailTitle'", 'Thibitisha barua pepe yako'),
        ("'au.verifyEmailSub'", 'Tumetuma kiungo cha uthibitisho kwa barua pepe yako. Thibitisha akaunti yako kisha ingia.'),
        ("'au.noSession'", 'Imeshindikana kuanza kikao. Tafadhali jaribu tena.'),
        ("'au.sessionStarted'", 'Umeingia ✓'),
    ],
    'ZH': [
        ("'au.alreadyIn'", '您已登录。'),
        ("'au.goNow'", '进入我的区域'),
        ("'au.verifyEmailTitle'", '请确认您的电子邮箱'),
        ("'au.verifyEmailSub'", '我们已向您的邮箱发送确认链接。请确认账户后登录。'),
        ("'au.noSession'", '无法启动会话，请重试。'),
        ("'au.sessionStarted'", '登录成功 ✓'),
    ],
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

def block(lang):
    lines = []
    for k, v in NEW[lang]:
        val = v.replace('\\', '\\\\').replace("'", "\\'")
        lines.append(f"  {k}: '{val}',")
    return '\n'.join(lines)

ok = True
for path, langs in TARGETS:
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for lang in langs:
        # localiza a secção do idioma
        m = re.search(r'export const %s: Dict = \{' % lang, src)
        if not m:
            print(f'ERRO: secção {lang} não encontrada em {path}'); ok = False; continue
        sec_start = m.end()
        # dentro da secção, procura a âncora au.forgotSent e o fim dessa linha
        a = src.find("'au.forgotSent':", sec_start)
        # limita a busca ao fim da secção (próximo export const ou EOF)
        nxt = src.find('export const', sec_start + 5)
        sec_end = nxt if nxt > 0 else len(src)
        if a < 0 or a > sec_end:
            print(f'ERRO: âncora au.forgotSent não encontrada na secção {lang} de {path}'); ok = False; continue
        j = src.find('\n', a)
        src = src[:j] + '\n' + block(lang) + src[j:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'{path}: chaves inseridas para {", ".join(langs)}')

print('Concluído.' if ok else 'COM ERROS')
