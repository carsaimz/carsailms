#!/usr/bin/env python3
# Insere as chaves em.* (Email/SMTP) nos 8 dicionários
import re, sys

BLOCKS = {
 'PT': """
  // v2.6 — Email (SMTP) e envio manual
  'em.title': 'E-mail', 'em.sub': 'Envio manual de e-mails para utilizadores seleccionados e teste do servidor SMTP',
  'em.notConfigured': 'SMTP não configurado', 'em.smtpHint': 'configure os dados no separador Email das Configurações ou as variáveis SMTP_* no servidor',
  'em.smtpNote': 'Para Gmail use smtp.gmail.com, porta 587 e uma Palavra-passe de Aplicação (não a palavra-passe normal). Também pode definir as variáveis de ambiente SMTP_HOST, SMTP_USER e SMTP_PASS na Vercel.',
  'em.smtpHost': 'Servidor SMTP', 'em.smtpPort': 'Porta', 'em.smtpUser': 'Utilizador (e-mail)', 'em.smtpPass': 'Palavra-passe',
  'em.smtpSecure': 'Ligação segura', 'em.smtpFromName': 'Nome do remetente', 'em.smtpFromEmail': 'E-mail do remetente',
  'em.supportEmail': 'E-mail de suporte',
  'em.testTo': 'Enviar teste para', 'em.test': 'Testar SMTP', 'em.testOk': 'E-mail de teste enviado com sucesso',
  'em.composeT': 'Escrever e-mail', 'em.recipients': 'Destinatários', 'em.allUsers': 'Todos os utilizadores',
  'em.byRole': 'Por perfil', 'em.customList': 'Lista personalizada', 'em.customPh': 'e-mails separados por vírgula, ponto e vírgula ou espaço',
  'em.subject': 'Assunto', 'em.message': 'Mensagem', 'em.send': 'Enviar e-mail', 'em.sending': 'A enviar...',
  'em.sentOk': 'E-mails enviados', 'em.failed': 'falhas', 'em.needFields': 'Preencha o assunto e a mensagem',
  'em.maxNote': 'Máximo de 500 destinatários por envio. As notificações automáticas (pagamentos, certificados, tickets, doações, boas-vindas) usam o mesmo servidor SMTP.',
""",
 'EN': """
  // v2.6 — Email (SMTP) and manual sending
  'em.title': 'Email', 'em.sub': 'Manually send emails to selected users and test the SMTP server',
  'em.notConfigured': 'SMTP not configured', 'em.smtpHint': 'configure it in Settings → Email tab or via SMTP_* variables on the server',
  'em.smtpNote': 'For Gmail use smtp.gmail.com, port 587 and an App Password (not your normal password). You can also set the SMTP_HOST, SMTP_USER and SMTP_PASS environment variables on Vercel.',
  'em.smtpHost': 'SMTP server', 'em.smtpPort': 'Port', 'em.smtpUser': 'User (email)', 'em.smtpPass': 'Password',
  'em.smtpSecure': 'Secure connection', 'em.smtpFromName': 'Sender name', 'em.smtpFromEmail': 'Sender email',
  'em.supportEmail': 'Support email',
  'em.testTo': 'Send test to', 'em.test': 'Test SMTP', 'em.testOk': 'Test email sent successfully',
  'em.composeT': 'Compose email', 'em.recipients': 'Recipients', 'em.allUsers': 'All users',
  'em.byRole': 'By role', 'em.customList': 'Custom list', 'em.customPh': 'emails separated by comma, semicolon or space',
  'em.subject': 'Subject', 'em.message': 'Message', 'em.send': 'Send email', 'em.sending': 'Sending...',
  'em.sentOk': 'Emails sent', 'em.failed': 'failures', 'em.needFields': 'Fill in the subject and message',
  'em.maxNote': 'Up to 500 recipients per send. Automatic notifications (payments, certificates, tickets, donations, welcome) use the same SMTP server.',
""",
 'ES': """
  // v2.6 — Correo (SMTP) y envío manual
  'em.title': 'Correo', 'em.sub': 'Envío manual de correos a usuarios seleccionados y prueba del servidor SMTP',
  'em.notConfigured': 'SMTP no configurado', 'em.smtpHint': 'configúralo en la pestaña Correo de Configuraciones o con las variables SMTP_* en el servidor',
  'em.smtpNote': 'Para Gmail usa smtp.gmail.com, puerto 587 y una Contraseña de Aplicación (no la normal). También puedes definir las variables de entorno SMTP_HOST, SMTP_USER y SMTP_PASS en Vercel.',
  'em.smtpHost': 'Servidor SMTP', 'em.smtpPort': 'Puerto', 'em.smtpUser': 'Usuario (correo)', 'em.smtpPass': 'Contraseña',
  'em.smtpSecure': 'Conexión segura', 'em.smtpFromName': 'Nombre del remitente', 'em.smtpFromEmail': 'Correo del remitente',
  'em.supportEmail': 'Correo de soporte',
  'em.testTo': 'Enviar prueba a', 'em.test': 'Probar SMTP', 'em.testOk': 'Correo de prueba enviado con éxito',
  'em.composeT': 'Redactar correo', 'em.recipients': 'Destinatarios', 'em.allUsers': 'Todos los usuarios',
  'em.byRole': 'Por perfil', 'em.customList': 'Lista personalizada', 'em.customPh': 'correos separados por coma, punto y coma o espacio',
  'em.subject': 'Asunto', 'em.message': 'Mensaje', 'em.send': 'Enviar correo', 'em.sending': 'Enviando...',
  'em.sentOk': 'Correos enviados', 'em.failed': 'fallos', 'em.needFields': 'Rellena el asunto y el mensaje',
  'em.maxNote': 'Máximo de 500 destinatarios por envío. Las notificaciones automáticas (pagos, certificados, tickets, donaciones, bienvenida) usan el mismo servidor SMTP.',
""",
 'FR': """
  // v2.6 — E-mail (SMTP) et envoi manuel
  'em.title': 'E-mail', 'em.sub': 'Envoi manuel d’e-mails aux utilisateurs sélectionnés et test du serveur SMTP',
  'em.notConfigured': 'SMTP non configuré', 'em.smtpHint': 'configurez-le dans l’onglet E-mail des Paramètres ou via les variables SMTP_* sur le serveur',
  'em.smtpNote': 'Pour Gmail : smtp.gmail.com, port 587 et un Mot de passe d’application (pas le mot de passe habituel). Vous pouvez aussi définir les variables d’environnement SMTP_HOST, SMTP_USER et SMTP_PASS sur Vercel.',
  'em.smtpHost': 'Serveur SMTP', 'em.smtpPort': 'Port', 'em.smtpUser': 'Utilisateur (e-mail)', 'em.smtpPass': 'Mot de passe',
  'em.smtpSecure': 'Connexion sécurisée', 'em.smtpFromName': 'Nom de l’expéditeur', 'em.smtpFromEmail': 'E-mail de l’expéditeur',
  'em.supportEmail': 'E-mail du support',
  'em.testTo': 'Envoyer un test à', 'em.test': 'Tester SMTP', 'em.testOk': 'E-mail de test envoyé avec succès',
  'em.composeT': 'Rédiger un e-mail', 'em.recipients': 'Destinataires', 'em.allUsers': 'Tous les utilisateurs',
  'em.byRole': 'Par profil', 'em.customList': 'Liste personnalisée', 'em.customPh': 'e-mails séparés par virgule, point-virgule ou espace',
  'em.subject': 'Objet', 'em.message': 'Message', 'em.send': 'Envoyer l’e-mail', 'em.sending': 'Envoi...',
  'em.sentOk': 'E-mails envoyés', 'em.failed': 'échecs', 'em.needFields': 'Remplissez l’objet et le message',
  'em.maxNote': '500 destinataires maximum par envoi. Les notifications automatiques (paiements, certificats, tickets, dons, bienvenue) utilisent le même serveur SMTP.',
""",
 'DE': """
  // v2.6 — E-Mail (SMTP) und manueller Versand
  'em.title': 'E-Mail', 'em.sub': 'E-Mails manuell an ausgewählte Nutzer senden und den SMTP-Server testen',
  'em.notConfigured': 'SMTP nicht konfiguriert', 'em.smtpHint': 'im Tab E-Mail der Einstellungen oder über SMTP_*-Variablen auf dem Server konfigurieren',
  'em.smtpNote': 'Für Gmail: smtp.gmail.com, Port 587 und ein App-Passwort (nicht das normale Passwort). Alternativ die Umgebungsvariablen SMTP_HOST, SMTP_USER und SMTP_PASS auf Vercel setzen.',
  'em.smtpHost': 'SMTP-Server', 'em.smtpPort': 'Port', 'em.smtpUser': 'Benutzer (E-Mail)', 'em.smtpPass': 'Passwort',
  'em.smtpSecure': 'Sichere Verbindung', 'em.smtpFromName': 'Absendername', 'em.smtpFromEmail': 'Absender-E-Mail',
  'em.supportEmail': 'Support-E-Mail',
  'em.testTo': 'Test senden an', 'em.test': 'SMTP testen', 'em.testOk': 'Test-E-Mail erfolgreich gesendet',
  'em.composeT': 'E-Mail schreiben', 'em.recipients': 'Empfänger', 'em.allUsers': 'Alle Nutzer',
  'em.byRole': 'Nach Rolle', 'em.customList': 'Eigene Liste', 'em.customPh': 'E-Mails getrennt durch Komma, Semikolon oder Leerzeichen',
  'em.subject': 'Betreff', 'em.message': 'Nachricht', 'em.send': 'E-Mail senden', 'em.sending': 'Wird gesendet...',
  'em.sentOk': 'E-Mails gesendet', 'em.failed': 'Fehler', 'em.needFields': 'Betreff und Nachricht ausfüllen',
  'em.maxNote': 'Maximal 500 Empfänger pro Sendung. Automatische Benachrichtigungen (Zahlungen, Zertifikate, Tickets, Spenden, Willkommen) nutzen denselben SMTP-Server.',
""",
 'AR': """
  // v2.6 — البريد الإلكتروني (SMTP) والإرسال اليدوي
  'em.title': 'البريد الإلكتروني', 'em.sub': 'إرسال رسائل يدوية إلى مستخدمين محددين واختبار خادم SMTP',
  'em.notConfigured': 'لم يتم تكوين SMTP', 'em.smtpHint': 'كوّنه في تبويب البريد ضمن الإعدادات أو عبر متغيرات SMTP_* على الخادم',
  'em.smtpNote': 'للـ Gmail استخدم smtp.gmail.com والمنفذ 587 وكلمة مرور تطبيق (وليس كلمة المرور العادية). يمكن أيضاً تعيين متغيرات البيئة SMTP_HOST وSMTP_USER وSMTP_PASS في Vercel.',
  'em.smtpHost': 'خادم SMTP', 'em.smtpPort': 'المنفذ', 'em.smtpUser': 'المستخدم (البريد)', 'em.smtpPass': 'كلمة المرور',
  'em.smtpSecure': 'اتصال آمن', 'em.smtpFromName': 'اسم المرسل', 'em.smtpFromEmail': 'بريد المرسل',
  'em.supportEmail': 'بريد الدعم',
  'em.testTo': 'إرسال اختبار إلى', 'em.test': 'اختبار SMTP', 'em.testOk': 'تم إرسال رسالة الاختبار بنجاح',
  'em.composeT': 'كتابة رسالة', 'em.recipients': 'المستلمون', 'em.allUsers': 'جميع المستخدمين',
  'em.byRole': 'حسب الدور', 'em.customList': 'قائمة مخصصة', 'em.customPh': 'العناوين مفصولة بفاصلة أو فاصلة منقوطة أو مسافة',
  'em.subject': 'الموضوع', 'em.message': 'الرسالة', 'em.send': 'إرسال الرسالة', 'em.sending': 'جارٍ الإرسال...',
  'em.sentOk': 'تم إرسال الرسائل', 'em.failed': 'فشل', 'em.needFields': 'املأ الموضوع والرسالة',
  'em.maxNote': 'الحد الأقصى 500 مستلم لكل إرسال. الإشعارات التلقائية (المدفوعات، الشهادات، التذاكر، التبرعات، الترحيب) تستخدم نفس خادم SMTP.',
""",
 'SW': """
  // v2.6 — Barua pepe (SMTP) na utumaji wa mikono
  'em.title': 'Barua pepe', 'em.sub': 'Tuma barua kwa watumiaji waliochaguliwa na jaribu seva ya SMTP',
  'em.notConfigured': 'SMTP haijawekwa', 'em.smtpHint': 'isanidi kwenye kichupo cha Barua cha Mipangilio au kupitia vigezo vya SMTP_* kwenye seva',
  'em.smtpNote': 'Kwa Gmail tumia smtp.gmail.com, bandari 587 na Nenosiri la Programu (si la kawaida). Unaweza pia kuweka vigezo vya SMTP_HOST, SMTP_USER na SMTP_PASS kwenye Vercel.',
  'em.smtpHost': 'Seva ya SMTP', 'em.smtpPort': 'Bandari', 'em.smtpUser': 'Mtumiaji (barua)', 'em.smtpPass': 'Nenosiri',
  'em.smtpSecure': 'Muunganisho salama', 'em.smtpFromName': 'Jina la mtumaji', 'em.smtpFromEmail': 'Barua ya mtumaji',
  'em.supportEmail': 'Barua ya usaidizi',
  'em.testTo': 'Tuma jaribio kwa', 'em.test': 'Jaribu SMTP', 'em.testOk': 'Barua ya jaribio imetumwa kwa mafanikio',
  'em.composeT': 'Andika barua', 'em.recipients': 'Wapokeaji', 'em.allUsers': 'Watumiaji wote',
  'em.byRole': 'Kwa wadhifa', 'em.customList': 'Orodha maalum', 'em.customPh': 'barua zikitenganishwa na koma, nukta-nukta au nafasi',
  'em.subject': 'Mada', 'em.message': 'Ujumbe', 'em.send': 'Tuma barua', 'em.sending': 'Inatuma...',
  'em.sentOk': 'Barua zimetumwa', 'em.failed': 'makosa', 'em.needFields': 'Jaza mada na ujumbe',
  'em.maxNote': 'Wapokeaji hadi 500 kwa utumaji. Arifa za kiotomatiki (malipo, cheti, tiketi, michango, karibu) hutumia seva ileile ya SMTP.',
""",
 'ZH': """
  // v2.6 — 邮件（SMTP）与手动发送
  'em.title': '邮件', 'em.sub': '向选定的用户手动发送邮件并测试 SMTP 服务器',
  'em.notConfigured': 'SMTP 未配置', 'em.smtpHint': '请在设置的“邮件”标签页配置，或在服务器上设置 SMTP_* 环境变量',
  'em.smtpNote': 'Gmail 用户请使用 smtp.gmail.com、端口 587 和“应用专用密码”（不是常用密码）。也可以在 Vercel 上设置 SMTP_HOST、SMTP_USER 和 SMTP_PASS 环境变量。',
  'em.smtpHost': 'SMTP 服务器', 'em.smtpPort': '端口', 'em.smtpUser': '用户（邮箱）', 'em.smtpPass': '密码',
  'em.smtpSecure': '安全连接', 'em.smtpFromName': '发件人名称', 'em.smtpFromEmail': '发件人邮箱',
  'em.supportEmail': '支持邮箱',
  'em.testTo': '发送测试至', 'em.test': '测试 SMTP', 'em.testOk': '测试邮件发送成功',
  'em.composeT': '撰写邮件', 'em.recipients': '收件人', 'em.allUsers': '所有用户',
  'em.byRole': '按角色', 'em.customList': '自定义列表', 'em.customPh': '邮箱地址以逗号、分号或空格分隔',
  'em.subject': '主题', 'em.message': '正文', 'em.send': '发送邮件', 'em.sending': '发送中...',
  'em.sentOk': '邮件已发送', 'em.failed': '失败', 'em.needFields': '请填写主题和正文',
  'em.maxNote': '每次最多发送给 500 位收件人。自动通知（付款、证书、工单、捐款、欢迎）使用同一 SMTP 服务器。',
""",
}

FILES = {
 'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
 'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
 'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}

for fname, langs in FILES.items():
    s = open(fname).read()
    for lang in langs:
        m = re.search(r'export const ' + lang + r': Dict = \{', s)
        if not m:
            print(f'FAIL: {lang} not found in {fname}'); sys.exit(1)
        close = s.find('\n}', m.end())
        block = BLOCKS[lang]
        s = s[:close] + block + s[close:]
        print(f'{fname}: {lang} +{block.count("em.")} lines inserted')
    open(fname, 'w').write(s)
print('done')
