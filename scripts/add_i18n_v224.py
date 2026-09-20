#!/usr/bin/env python3
# Carsai LMS v2.24 — adiciona chaves i18n novas (MFA/2FA, backup BD, sugestões com prazos) aos 8 idiomas
import re

BLOCKS = {
"PT": """
  // v2.24 — MFA (2.º passo do login)
  'au.mfaTitle': 'Verificação em dois passos', 'au.mfaHint': 'Introduz o código de 6 dígitos da tua aplicação autenticadora.',
  'au.mfaCode': 'Código de 6 dígitos', 'au.mfaVerify': 'Verificar código', 'au.mfaBadCode': 'Código inválido — verifica e tenta novamente.',
  // v2.24 — Segurança (2FA)
  'mfa.tab': 'Segurança', 'mfa.title': 'Autenticação em dois factores (TOTP)',
  'mfa.sub': 'Protecção extra: cada login pede um código da tua aplicação autenticadora (Google Authenticator, Authy, …).',
  'mfa.statusOn': 'Activo', 'mfa.statusOff': 'Inactivo', 'mfa.enable': 'Activar 2FA', 'mfa.disable': 'Desactivar 2FA',
  'mfa.qrHint': 'Abre a aplicação autenticadora e lê este código QR (ou introduz a chave manual), depois escreve o código de 6 dígitos para confirmar.',
  'mfa.secret': 'Chave manual (se não conseguires ler o QR)', 'mfa.code': 'Código da aplicação',
  'mfa.enabledOk': '2FA activado — a partir de agora o login pede o código.', 'mfa.disabledOk': '2FA desactivado.',
  'mfa.enforcedNote': 'Com o 2FA activo, operações administrativas sensíveis (editor SQL, alterações à base de dados) só funcionam depois de entrares com o código.',
  'mfa.enforcedLogin': 'O 2FA está activo na tua conta — sai e volta a entrar com o código da aplicação autenticadora para continuar.',
  'mfa.badCode': 'Código inválido — verifica e tenta novamente.',
  // v2.24 — Backup completo
  'db.backupTitle': 'Backup completo', 'db.backupBtn': 'Exportar backup (JSON)',
  'db.backupHint': 'Todas as tabelas da plataforma em JSON (até 1000 registos por tabela) — guarda num local seguro.',
  'db.backupDone': 'Backup exportado',
  // v2.24 — sugestões com prazos
  'st.sugDue': 'Entrega a chegar', 'st.sugLive': 'Aula ao vivo a chegar',
""",
"EN": """
  // v2.24 — MFA (login second step)
  'au.mfaTitle': 'Two-step verification', 'au.mfaHint': 'Enter the 6-digit code from your authenticator app.',
  'au.mfaCode': '6-digit code', 'au.mfaVerify': 'Verify code', 'au.mfaBadCode': 'Invalid code — check it and try again.',
  // v2.24 — Security (2FA)
  'mfa.tab': 'Security', 'mfa.title': 'Two-factor authentication (TOTP)',
  'mfa.sub': 'Extra protection: every login asks for a code from your authenticator app (Google Authenticator, Authy, …).',
  'mfa.statusOn': 'On', 'mfa.statusOff': 'Off', 'mfa.enable': 'Enable 2FA', 'mfa.disable': 'Disable 2FA',
  'mfa.qrHint': 'Open your authenticator app and scan this QR code (or enter the manual key), then type the 6-digit code to confirm.',
  'mfa.secret': 'Manual key (if you cannot scan the QR)', 'mfa.code': 'App code',
  'mfa.enabledOk': '2FA enabled — from now on login asks for the code.', 'mfa.disabledOk': '2FA disabled.',
  'mfa.enforcedNote': 'With 2FA on, sensitive admin operations (SQL editor, database changes) only work after signing in with the code.',
  'mfa.enforcedLogin': '2FA is active on your account — sign out and sign in again with your authenticator code to continue.',
  'mfa.badCode': 'Invalid code — check it and try again.',
  // v2.24 — Full backup
  'db.backupTitle': 'Full backup', 'db.backupBtn': 'Export backup (JSON)',
  'db.backupHint': 'All platform tables as JSON (up to 1000 rows per table) — keep it somewhere safe.',
  'db.backupDone': 'Backup exported',
  // v2.24 — deadline suggestions
  'st.sugDue': 'Deadline coming up', 'st.sugLive': 'Live class coming up',
""",
"ES": """
  // v2.24 — MFA (2.º paso del login)
  'au.mfaTitle': 'Verificación en dos pasos', 'au.mfaHint': 'Introduce el código de 6 dígitos de tu aplicación autenticadora.',
  'au.mfaCode': 'Código de 6 dígitos', 'au.mfaVerify': 'Verificar código', 'au.mfaBadCode': 'Código inválido — comprueba e inténtalo de nuevo.',
  // v2.24 — Seguridad (2FA)
  'mfa.tab': 'Seguridad', 'mfa.title': 'Autenticación en dos pasos (TOTP)',
  'mfa.sub': 'Protección extra: cada inicio de sesión pide un código de tu aplicación autenticadora (Google Authenticator, Authy, …).',
  'mfa.statusOn': 'Activo', 'mfa.statusOff': 'Inactivo', 'mfa.enable': 'Activar 2FA', 'mfa.disable': 'Desactivar 2FA',
  'mfa.qrHint': 'Abre la aplicación autenticadora y escanea este código QR (o introduce la clave manual), después escribe el código de 6 dígitos para confirmar.',
  'mfa.secret': 'Clave manual (si no puedes leer el QR)', 'mfa.code': 'Código de la aplicación',
  'mfa.enabledOk': '2FA activado — a partir de ahora el login pedirá el código.', 'mfa.disabledOk': '2FA desactivado.',
  'mfa.enforcedNote': 'Con el 2FA activo, las operaciones administrativas sensibles (editor SQL, cambios en la base de datos) sólo funcionan tras entrar con el código.',
  'mfa.enforcedLogin': 'El 2FA está activo en tu cuenta — sal y vuelve a entrar con el código de la aplicación autenticadora para continuar.',
  'mfa.badCode': 'Código inválido — comprueba e inténtalo de nuevo.',
  // v2.24 — Copia de seguridad completa
  'db.backupTitle': 'Copia de seguridad completa', 'db.backupBtn': 'Exportar backup (JSON)',
  'db.backupHint': 'Todas las tablas de la plataforma en JSON (hasta 1000 filas por tabla) — guárdalo en un lugar seguro.',
  'db.backupDone': 'Backup exportado',
  // v2.24 — sugerencias con plazos
  'st.sugDue': 'Entrega próxima', 'st.sugLive': 'Clase en vivo próxima',
""",
"FR": """
  // v2.24 — MFA (2e étape de connexion)
  'au.mfaTitle': 'Vérification en deux étapes', 'au.mfaHint': 'Saisis le code à 6 chiffres de ton application d\\'authentification.',
  'au.mfaCode': 'Code à 6 chiffres', 'au.mfaVerify': 'Vérifier le code', 'au.mfaBadCode': 'Code invalide — vérifie et réessaie.',
  // v2.24 — Sécurité (2FA)
  'mfa.tab': 'Sécurité', 'mfa.title': 'Authentification à deux facteurs (TOTP)',
  'mfa.sub': 'Protection supplémentaire : chaque connexion demande un code de ton application d\\'authentification (Google Authenticator, Authy, …).',
  'mfa.statusOn': 'Actif', 'mfa.statusOff': 'Inactif', 'mfa.enable': 'Activer la 2FA', 'mfa.disable': 'Désactiver la 2FA',
  'mfa.qrHint': 'Ouvre ton application d\\'authentification et scanne ce QR (ou saisis la clé manuelle), puis tape le code à 6 chiffres pour confirmer.',
  'mfa.secret': 'Clé manuelle (si tu ne peux pas scanner le QR)', 'mfa.code': 'Code de l\\'application',
  'mfa.enabledOk': '2FA activée — désormais la connexion demande le code.', 'mfa.disabledOk': '2FA désactivée.',
  'mfa.enforcedNote': 'Avec la 2FA active, les opérations d\\'administration sensibles (éditeur SQL, modifications de la base) ne fonctionnent qu\\'après connexion avec le code.',
  'mfa.enforcedLogin': 'La 2FA est active sur ton compte — déconnecte-toi et reconnecte-toi avec le code de l\\'application pour continuer.',
  'mfa.badCode': 'Code invalide — vérifie et réessaie.',
  // v2.24 — Sauvegarde complète
  'db.backupTitle': 'Sauvegarde complète', 'db.backupBtn': 'Exporter la sauvegarde (JSON)',
  'db.backupHint': 'Toutes les tables de la plateforme en JSON (jusqu\\'à 1000 lignes par table) — garde-la en lieu sûr.',
  'db.backupDone': 'Sauvegarde exportée',
  // v2.24 — suggestions avec échéances
  'st.sugDue': 'Échéance proche', 'st.sugLive': 'Classe en direct bientôt',
""",
"DE": """
  // v2.24 — MFA (zweiter Login-Schritt)
  'au.mfaTitle': 'Bestätigung in zwei Schritten', 'au.mfaHint': 'Gib den 6-stelligen Code aus deiner Authenticator-App ein.',
  'au.mfaCode': '6-stelliger Code', 'au.mfaVerify': 'Code prüfen', 'au.mfaBadCode': 'Ungültiger Code — prüfe ihn und versuche es erneut.',
  // v2.24 — Sicherheit (2FA)
  'mfa.tab': 'Sicherheit', 'mfa.title': 'Zwei-Faktor-Authentifizierung (TOTP)',
  'mfa.sub': 'Zusatzschutz: Bei jeder Anmeldung wird ein Code aus deiner Authenticator-App abgefragt (Google Authenticator, Authy, …).',
  'mfa.statusOn': 'Aktiv', 'mfa.statusOff': 'Inaktiv', 'mfa.enable': '2FA aktivieren', 'mfa.disable': '2FA deaktivieren',
  'mfa.qrHint': 'Öffne deine Authenticator-App und scanne diesen QR-Code (oder gib den manuellen Schlüssel ein), dann tippe den 6-stelligen Code zur Bestätigung.',
  'mfa.secret': 'Manueller Schlüssel (falls QR nicht scannbar)', 'mfa.code': 'App-Code',
  'mfa.enabledOk': '2FA aktiviert — die Anmeldung fragt ab jetzt den Code ab.', 'mfa.disabledOk': '2FA deaktiviert.',
  'mfa.enforcedNote': 'Mit aktivierter 2FA funktionieren sensible Admin-Vorgänge (SQL-Editor, Datenbankänderungen) erst nach Anmeldung mit dem Code.',
  'mfa.enforcedLogin': '2FA ist auf deinem Konto aktiv — melde dich mit dem Code der Authenticator-App neu an, um fortzufahren.',
  'mfa.badCode': 'Ungültiger Code — prüfe ihn und versuche es erneut.',
  // v2.24 — Vollständiges Backup
  'db.backupTitle': 'Vollständiges Backup', 'db.backupBtn': 'Backup exportieren (JSON)',
  'db.backupHint': 'Alle Plattform-Tabellen als JSON (bis 1000 Zeilen pro Tabelle) — sicher aufbewahren.',
  'db.backupDone': 'Backup exportiert',
  // v2.24 — Vorschläge mit Fristen
  'st.sugDue': 'Abgabe steht bevor', 'st.sugLive': 'Live-Unterricht bevorstehend',
""",
"AR": """
  // v2.24 — MFA (الخطوة الثانية للدخول)
  'au.mfaTitle': 'التحقق بخطوتين', 'au.mfaHint': 'أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة.',
  'au.mfaCode': 'رمز من 6 أرقام', 'au.mfaVerify': 'تحقق من الرمز', 'au.mfaBadCode': 'رمز غير صالح — تحقق منه وحاول مرة أخرى.',
  // v2.24 — الأمان (2FA)
  'mfa.tab': 'الأمان', 'mfa.title': 'المصادقة الثنائية (TOTP)',
  'mfa.sub': 'حماية إضافية: يتطلب كل تسجيل دخول رمزاً من تطبيق المصادقة (Google Authenticator وAuthy وغيرها).',
  'mfa.statusOn': 'مفعّل', 'mfa.statusOff': 'غير مفعّل', 'mfa.enable': 'تفعيل المصادقة الثنائية', 'mfa.disable': 'تعطيل المصادقة الثنائية',
  'mfa.qrHint': 'افتح تطبيق المصادقة وامسح رمز QR هذا (أو أدخل المفتاح اليدوي)، ثم اكتب الرمز المكوّن من 6 أرقام للتأكيد.',
  'mfa.secret': 'المفتاح اليدوي (إذا تعذر مسح QR)', 'mfa.code': 'رمز التطبيق',
  'mfa.enabledOk': 'تم تفعيل المصادقة الثنائية — من الآن سيطلب تسجيل الدخول الرمز.', 'mfa.disabledOk': 'تم تعطيل المصادقة الثنائية.',
  'mfa.enforcedNote': 'مع تفعيل المصادقة الثنائية، تعمل العمليات الإدارية الحساسة (محرر SQL وتعديلات قاعدة البيانات) فقط بعد الدخول بالرمز.',
  'mfa.enforcedLogin': 'المصادقة الثنائية مفعّلة في حسابك — سجّل الخروج ثم الدخول مجدداً برمز التطبيق للمتابعة.',
  'mfa.badCode': 'رمز غير صالح — تحقق منه وحاول مرة أخرى.',
  // v2.24 — نسخة احتياطية كاملة
  'db.backupTitle': 'نسخة احتياطية كاملة', 'db.backupBtn': 'تصدير النسخة الاحتياطية (JSON)',
  'db.backupHint': 'جميع جداول المنصة بصيغة JSON (حتى 1000 صف للجدول) — احتفظ بها في مكان آمن.',
  'db.backupDone': 'تم تصدير النسخة الاحتياطية',
  // v2.24 — اقتراحات بالمواعيد
  'st.sugDue': 'موعد تسليم قريب', 'st.sugLive': 'درس مباشر قريباً',
""",
"SW": """
  // v2.24 — MFA (hatua ya pili ya kuingia)
  'au.mfaTitle': 'Uthibitisho wa hatua mbili', 'au.mfaHint': 'Weka msimbo wa tarakimu 6 kutoka kwa programu yako ya uthibitisho.',
  'au.mfaCode': 'Msimbo wa tarakimu 6', 'au.mfaVerify': 'Thibitisha msimbo', 'au.mfaBadCode': 'Msimbo si sahihi — uangalie na ujaribu tena.',
  // v2.24 — Usalama (2FA)
  'mfa.tab': 'Usalama', 'mfa.title': 'Uthibitisho wa mambo mawili (TOTP)',
  'mfa.sub': 'Ulinzi wa ziada: kila uingiaji unahitaji msimbo kutoka kwa programu yako ya uthibitisho (Google Authenticator, Authy, n.k.).',
  'mfa.statusOn': 'Imewashwa', 'mfa.statusOff': 'Imezimwa', 'mfa.enable': 'Washa 2FA', 'mfa.disable': 'Zima 2FA',
  'mfa.qrHint': 'Fungua programu yako ya uthibitisho na usome msimbo huu wa QR (au weka ufunguo wa mkono), kisha andika msimbo wa tarakimu 6 kuthibitisha.',
  'mfa.secret': 'Ufunguo wa mkono (ikiwa huwezi kusoma QR)', 'mfa.code': 'Msimbo wa programu',
  'mfa.enabledOk': '2FA imewashwa — kuanzia sasa kuingia kunahitaji msimbo.', 'mfa.disabledOk': '2FA imezimwa.',
  'mfa.enforcedNote': '2FA ikiwa imewashwa, shughuli nyeti za msimamizi (mhariri wa SQL, mabadiliko ya hifadhidata) hufanya kazi tu baada ya kuingia kwa msimbo.',
  'mfa.enforcedLogin': '2FA imewashwa kwenye akaunti yako — toka na uingie tena kwa msimbo wa programu ili kuendelea.',
  'mfa.badCode': 'Msimbo si sahihi — uangalie na ujaribu tena.',
  // v2.24 — Chelezo kamili
  'db.backupTitle': 'Chelezo kamili', 'db.backupBtn': 'Hamisha chelezo (JSON)',
  'db.backupHint': 'Majedwali yote ya jukwaa kwa JSON (hadi safu 1000 kwa jedwali) — hifadhi mahali salama.',
  'db.backupDone': 'Chelezo kimetoka',
  // v2.24 — mapendekezo na nyakati za mwisho
  'st.sugDue': 'Mwisho wa kuwasilisha unakaribia', 'st.sugLive': 'Somo la moja kwa moja linakaribia',
""",
"ZH": """
  // v2.24 — MFA（登录第二步）
  'au.mfaTitle': '两步验证', 'au.mfaHint': '输入验证器应用中的 6 位数字代码。',
  'au.mfaCode': '6 位数字代码', 'au.mfaVerify': '验证代码', 'au.mfaBadCode': '代码无效——请核对后重试。',
  // v2.24 — 安全（2FA）
  'mfa.tab': '安全', 'mfa.title': '双因素认证 (TOTP)',
  'mfa.sub': '额外保护：每次登录都需要验证器应用中的代码（Google Authenticator、Authy 等）。',
  'mfa.statusOn': '已启用', 'mfa.statusOff': '未启用', 'mfa.enable': '启用 2FA', 'mfa.disable': '停用 2FA',
  'mfa.qrHint': '打开验证器应用扫描此二维码（或手动输入密钥），然后输入 6 位数字代码确认。',
  'mfa.secret': '手动密钥（无法扫描二维码时）', 'mfa.code': '应用代码',
  'mfa.enabledOk': '双因素认证已启用——今后登录需要输入代码。', 'mfa.disabledOk': '双因素认证已停用。',
  'mfa.enforcedNote': '启用双因素认证后，敏感的管理操作（SQL 编辑器、数据库更改）只有用代码登录后才能使用。',
  'mfa.enforcedLogin': '您的账号已启用双因素认证——请退出并使用验证器代码重新登录以继续。',
  'mfa.badCode': '代码无效——请核对后重试。',
  // v2.24 — 完整备份
  'db.backupTitle': '完整备份', 'db.backupBtn': '导出备份 (JSON)',
  'db.backupHint': '平台所有数据表为 JSON（每表最多 1000 行）——请妥善保存。',
  'db.backupDone': '备份已导出',
  // v2.24 — 带截止日期的建议
  'st.sugDue': '截止日期临近', 'st.sugLive': '直播课即将开始',
""",
}

# (file, export const NAME, ordem no BLOCKS)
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
for lang, block in BLOCKS.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas:', ', '.join(NEW_KEYS))

for path, const, lang in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'{path}: marker {const} em falta'
    # idempotência: a chave já existe NESTE bloco de idioma (até ao próximo export const)?
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    seg = src[start:nxt if nxt > 0 else len(src)]
    if "'mfa.title'" in seg:
        print(f'{path} [{const}]: chaves já presentes — a saltar')
        continue
    src = src.replace(marker, marker + BLOCKS[lang], 1)
    open(path, 'w').write(src)
    print(f'{path} [{const}]: +{len(NEW_KEYS)} chaves')

print('Concluído.')
