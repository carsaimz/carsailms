#!/usr/bin/env python3
# v2.85.0 — chaves i18n da integração Discord v2 (bot integrado + 8 eventos novos)
# (pedido do dono: "Vamos focar na integração com Discord. Tem como adicionar mais
#  funcionalidades e tipos de notificações? … ajustar comandos para usar '/lms...'")
# ×8 línguas. Âncora: 'dis.invalidUrl' (presente nas 8 secções).
# Remove 'dis.botTitle'/'dis.botHint' (caixa do bot externo deixou de existir).
# Idempotente pela sentinela 'dis.botIntegratedTitle'.
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']
ANCHOR = "'dis.invalidUrl'"
SENTINEL = "'dis.botIntegratedTitle'"
REMOVE = ["'dis.botTitle'", "'dis.botHint'"]
SECTION = re.compile(r'^export const ([A-Z]{2}): Dict = \{', re.M)
LANGMAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}

T = {
 'dis.botIntegratedTitle': {
  'pt': 'Bot integrado (sem servidor externo)', 'en': 'Built-in bot (no external server)',
  'es': 'Bot integrado (sin servidor externo)', 'fr': 'Bot intégré (sans serveur externe)',
  'de': 'Integrierter Bot (ohne externen Server)', 'ar': 'بوت مدمج (بدون سيرفر خارجي)',
  'sw': 'Boti iliyounganishwa (bila seva ya nje)', 'zh': '内置机器人（无需外部服务器）'},
 'dis.botIntegratedHint': {
  'pt': 'Os comandos /lms respondem directamente deste site: cola os dados da aplicação (discord.com/developers), guarda, clica «Registar comandos /lms» e cola o endpoint abaixo no portal (Definições → Interactions Endpoint URL).',
  'en': 'The /lms commands answer directly from this site: paste the app credentials (discord.com/developers), save, click "Register /lms commands" and paste the endpoint below in the portal (Settings → Interactions Endpoint URL).',
  'es': 'Los comandos /lms responden directamente desde el sitio: pega los datos de la aplicación (discord.com/developers), guarda, pulsa «Registrar comandos /lms» y pega el endpoint abajo en el portal (Configuración → Interactions Endpoint URL).',
  'fr': 'Les commandes /lms répondent directement depuis le site : colle les identifiants de l’application (discord.com/developers), enregistre, clique « Enregistrer les commandes /lms » puis colle l’endpoint ci-dessous dans le portail (Paramètres → Interactions Endpoint URL).',
  'de': 'Die /lms-Befehle antworten direkt von dieser Website: Anwendungsdaten einfügen (discord.com/developers), speichern, «/lms-Befehle registrieren» klicken und den Endpunkt unten im Portal einfügen (Einstellungen → Interactions Endpoint URL).',
  'ar': 'أوامر /lms ترد مباشرة من الموقع: الصق بيانات التطبيق (discord.com/developers)، احفظ، اضغط «تسجيل أوامر /lms» ثم الصق نقطة النهاية أدناه في البوابة (الإعدادات → Interactions Endpoint URL).',
  'sw': 'Amri za /lms zinajibu moja kwa moja kutoka tovuti hii: weka taarifa za programu (discord.com/developers), hifadhi, bofya «Sajili amri za /lms» kisha weka endpoint hapa chini kwenye portal (Settings → Interactions Endpoint URL).',
  'zh': '/lms 命令直接由本网站响应：粘贴应用凭据（discord.com/developers），保存，点击「注册 /lms 命令」，再把下面的端点粘贴到开发者门户（设置 → Interactions Endpoint URL）。'},
 'dis.appId': {
  'pt': 'Application ID', 'en': 'Application ID', 'es': 'Application ID', 'fr': 'Application ID',
  'de': 'Application ID', 'ar': 'معرّف التطبيق (Application ID)', 'sw': 'Application ID', 'zh': 'Application ID（应用 ID）'},
 'dis.publicKey': {
  'pt': 'Chave pública', 'en': 'Public key', 'es': 'Clave pública', 'fr': 'Clé publique',
  'de': 'Öffentlicher Schlüssel', 'ar': 'المفتاح العام', 'sw': 'Ufunguo wa umma', 'zh': '公钥'},
 'dis.botToken': {
  'pt': 'Token do bot', 'en': 'Bot token', 'es': 'Token del bot', 'fr': 'Token du bot',
  'de': 'Bot-Token', 'ar': 'رمز البوت', 'sw': 'Tokeni ya boti', 'zh': '机器人令牌'},
 'dis.botTokenHint': {
  'pt': 'Página Bot → Reset Token. Fica só no servidor — nunca sai daqui.',
  'en': 'Bot page → Reset Token. Stays on the server — never leaves here.',
  'es': 'Página Bot → Reset Token. Se queda en el servidor — nunca sale de aquí.',
  'fr': 'Page Bot → Reset Token. Reste sur le serveur — ne sort jamais d’ici.',
  'de': 'Bot-Seite → Reset Token. Bleibt auf dem Server — verlässt diese Seite nie.',
  'ar': 'صفحة Bot → Reset Token. يبقى على السيرفر — لا يخرج من هنا أبداً.',
  'sw': 'Ukurasa wa Bot → Reset Token. Unabaki kwenye seva — hatoki hapa nje kabisa.',
  'zh': 'Bot 页 → Reset Token。仅保存在服务器上 — 绝不外传。'},
 'dis.guildId': {
  'pt': 'ID do servidor (opcional)', 'en': 'Server ID (optional)', 'es': 'ID del servidor (opcional)',
  'fr': 'ID du serveur (facultatif)', 'de': 'Server-ID (optional)', 'ar': 'معرّف السيرفر (اختياري)',
  'sw': 'ID ya seva (hiari)', 'zh': '服务器 ID（可选）'},
 'dis.guildIdHint': {
  'pt': 'Com ID, os comandos aparecem de imediato nesse servidor; sem ID, registo global (pode demorar ~1 hora).',
  'en': 'With an ID, commands appear instantly in that server; without, global registration (may take ~1 hour).',
  'es': 'Con ID, los comandos aparecen al instante en ese servidor; sin ID, registro global (puede tardar ~1 hora).',
  'fr': 'Avec un ID, les commandes apparaissent aussitôt sur ce serveur ; sinon, enregistrement global (~1 h).',
  'de': 'Mit ID erscheinen die Befehle sofort auf diesem Server; ohne, globale Registrierung (~1 Stunde).',
  'ar': 'مع المعرّف تظهر الأوامر فوراً في ذلك السيرفر؛ بدونه التسجيل عام (قد يستغرق ~ساعة).',
  'sw': 'Ukiweka ID, amri huonekana mara moja kwenye seva hiyo; bila ID, usajili wa jumla (inaweza kuchukua ~saa 1).',
  'zh': '填写 ID 后命令立即在该服务器生效；不填则全局注册（约需 1 小时）。'},
 'dis.adminIds': {
  'pt': 'IDs Discord do staff (opcional)', 'en': 'Staff Discord IDs (optional)', 'es': 'IDs de Discord del staff (opcional)',
  'fr': 'IDs Discord de l’équipe (facultatif)', 'de': 'Discord-IDs des Teams (optional)', 'ar': 'معرّفات ديسكورد للفريق (اختياري)',
  'sw': 'ID za Discord za wafanyakazi (hiari)', 'zh': '管理团队的 Discord ID（可选）'},
 'dis.adminIdsHint': {
  'pt': 'Utilizadores autorizados a usar /lms anuncio (ex.: 123456789, 987654321).',
  'en': 'Users allowed to use /lms anuncio (e.g. 123456789, 987654321).',
  'es': 'Usuarios autorizados a usar /lms anuncio (ej.: 123456789, 987654321).',
  'fr': 'Utilisateurs autorisés à utiliser /lms anuncio (ex. : 123456789, 987654321).',
  'de': 'Nutzer, die /lms anuncio nutzen dürfen (z. B. 123456789, 987654321).',
  'ar': 'المستخدمون المصرّح لهم باستخدام /lms anuncio (مثال: 123456789، 987654321).',
  'sw': 'Watumiaji wanaoruhusiwa kutumia /lms anuncio (kwa mfano: 123456789, 987654321).',
  'zh': '允许使用 /lms anuncio 的用户（如：123456789, 987654321）。'},
 'dis.registerCmds': {
  'pt': 'Registar comandos /lms', 'en': 'Register /lms commands', 'es': 'Registrar comandos /lms',
  'fr': 'Enregistrer les commandes /lms', 'de': '/lms-Befehle registrieren', 'ar': 'تسجيل أوامر /lms',
  'sw': 'Sajili amri za /lms', 'zh': '注册 /lms 命令'},
 'dis.registerOk': {
  'pt': 'Comandos /lms registados no Discord!', 'en': '/lms commands registered on Discord!',
  'es': '¡Comandos /lms registrados en Discord!', 'fr': 'Commandes /lms enregistrées sur Discord !',
  'de': '/lms-Befehle bei Discord registriert!', 'ar': 'تم تسجيل أوامر /lms في ديسكورد!',
  'sw': 'Amri za /lms zimesajiliwa Discord!', 'zh': '/lms 命令已在 Discord 注册！'},
 'dis.registerFail': {
  'pt': 'Falha ao registar — confirma o Application ID e o Token',
  'en': 'Registration failed — check the Application ID and Token',
  'es': 'Fallo al registrar — comprueba el Application ID y el Token',
  'fr': 'Échec de l’enregistrement — vérifie l’Application ID et le Token',
  'de': 'Registrierung fehlgeschlagen — Application ID und Token prüfen',
  'ar': 'فشل التسجيل — تحقق من معرّف التطبيق والرمز',
  'sw': 'Usajili umeshindikana — thibitisha Application ID na Tokeni',
  'zh': '注册失败 — 请检查 Application ID 和令牌'},
 'dis.registerNeed': {
  'pt': 'Preenche e guarda o Application ID e o Token do bot primeiro',
  'en': 'Fill in and save the Application ID and Bot token first',
  'es': 'Rellena y guarda el Application ID y el Token del bot primero',
  'fr': 'Renseigne d’abord l’Application ID et le Token du bot, puis enregistre',
  'de': 'Zuerst Application ID und Bot-Token ausfüllen und speichern',
  'ar': 'أدخل واحفظ معرّف التطبيق ورمز البوت أولاً',
  'sw': 'Kwanza weka uhifadhi Application ID na Tokeni ya boti',
  'zh': '请先填写并保存 Application ID 和机器人令牌'},
 'dis.badToken': {
  'pt': 'Token inválido — gera outro na página Bot do portal',
  'en': 'Invalid token — reset it on the Bot page of the portal',
  'es': 'Token inválido — genera otro en la página Bot del portal',
  'fr': 'Token invalide — régénère-le sur la page Bot du portail',
  'de': 'Ungültiges Token — auf der Bot-Seite des Portals neu erzeugen',
  'ar': 'رمز غير صالح — أعد توليده من صفحة Bot في البوابة',
  'sw': 'Tokeni si sahihi — tengeneza nyingine kwenye ukurasa wa Bot wa portal',
  'zh': '令牌无效 — 请在门户的 Bot 页重新生成'},
 'dis.scopeGuild': {
  'pt': 'escopo do servidor (instantâneo)', 'en': 'guild scope (instant)', 'es': 'ámbito del servidor (instantáneo)',
  'fr': 'portée serveur (instantané)', 'de': 'Server-Bereich (sofort)', 'ar': 'نطاق السيرفر (فوري)',
  'sw': 'wigo wa seva (papo hapo)', 'zh': '服务器范围（即时生效）'},
 'dis.scopeGlobal': {
  'pt': 'escopo global (até ~1 h a propagar)', 'en': 'global scope (may take ~1 h to propagate)',
  'es': 'ámbito global (puede tardar ~1 h)', 'fr': 'portée globale (peut prendre ~1 h)',
  'de': 'globaler Bereich (kann ~1 Std. dauern)', 'ar': 'نطاق عام (قد يستغرق ~ساعة)',
  'sw': 'wigo wa jumla (inaweza kuchukua ~saa 1)', 'zh': '全局范围（约 1 小时内生效）'},
 'dis.endpointHint': {
  'pt': 'Depois de registar, cola o endpoint acima no portal do Discord (Definições da app → Interactions Endpoint URL) — o Discord envia um PING automático para validar.',
  'en': 'After registering, paste the endpoint above in the Discord portal (App settings → Interactions Endpoint URL) — Discord sends an automatic PING to validate.',
  'es': 'Tras registrar, pega el endpoint de arriba en el portal de Discord (Configuración de la app → Interactions Endpoint URL) — Discord envía un PING automático para validar.',
  'fr': 'Après l’enregistrement, colle l’endpoint ci-dessus dans le portail Discord (Paramètres de l’app → Interactions Endpoint URL) — Discord envoie un PING automatique pour valider.',
  'de': 'Nach der Registrierung den Endpunkt oben im Discord-Portal einfügen (App-Einstellungen → Interactions Endpoint URL) — Discord sendet ein automatisches PING zur Validierung.',
  'ar': 'بعد التسجيل، الصق نقطة النهاية أعلاه في بوابة ديسكورد (إعدادات التطبيق → Interactions Endpoint URL) — يرسل ديسكورد PING تلقائياً للتحقق.',
  'sw': 'Baada ya kusajili, weka endpoint hapo juu kwenye portal ya Discord (Mipangilio ya app → Interactions Endpoint URL) — Discord hutuma PING ya moja kwa moja kuthibitisha.',
  'zh': '注册后，把上面的端点粘贴到 Discord 门户（应用设置 → Interactions Endpoint URL）— Discord 会自动发送 PING 验证。'},
 'dis.ev.users': {
  'pt': 'Novos registos', 'en': 'New sign-ups', 'es': 'Nuevos registros', 'fr': 'Nouvelles inscriptions',
  'de': 'Neue Registrierungen', 'ar': 'التسجيلات الجديدة', 'sw': 'Usajili mpya', 'zh': '新注册用户'},
 'dis.ev.courses': {
  'pt': 'Cursos publicados', 'en': 'Published courses', 'es': 'Cursos publicados', 'fr': 'Cours publiés',
  'de': 'Veröffentlichte Kurse', 'ar': 'الدورات المنشورة', 'sw': 'Kozi zilizochapishwa', 'zh': '已发布课程'},
 'dis.ev.reviews': {
  'pt': 'Avaliações de cursos', 'en': 'Course reviews', 'es': 'Reseñas de cursos', 'fr': 'Avis sur les cours',
  'de': 'Kursbewertungen', 'ar': 'تقييمات الدورات', 'sw': 'Mapitio ya kozi', 'zh': '课程评价'},
 'dis.ev.tickets': {
  'pt': 'Tickets de suporte', 'en': 'Support tickets', 'es': 'Tickets de soporte', 'fr': 'Tickets de support',
  'de': 'Support-Tickets', 'ar': 'تذاكر الدعم', 'sw': 'Tikiti za msaada', 'zh': '支持工单'},
 'dis.ev.reports': {
  'pt': 'Denúncias de anúncios', 'en': 'Ad reports', 'es': 'Denuncias de anuncios', 'fr': 'Signalements d’annonces',
  'de': 'Anzeigen-Meldungen', 'ar': 'بلاغات الإعلانات', 'sw': 'Ripoti za matangazo', 'zh': '广告举报'},
 'dis.ev.ads': {
  'pt': 'Anúncios para aprovação', 'en': 'Ads awaiting approval', 'es': 'Anuncios por aprobar', 'fr': 'Publicités à approuver',
  'de': 'Anzeigen zur Freigabe', 'ar': 'إعلانات بانتظار الموافقة', 'sw': 'Matangazo yanayosubiri idhini', 'zh': '待审核广告'},
 'dis.ev.withdrawals': {
  'pt': 'Pedidos de levantamento', 'en': 'Withdrawal requests', 'es': 'Solicitudes de retiro', 'fr': 'Demandes de retrait',
  'de': 'Auszahlungsanträge', 'ar': 'طلبات السحب', 'sw': 'Maombi ya kutoa fedha', 'zh': '提现申请'},
 'dis.ev.digest': {
  'pt': 'Resumo semanal da plataforma', 'en': 'Weekly platform digest', 'es': 'Resumen semanal de la plataforma',
  'fr': 'Résumé hebdomadaire de la plateforme', 'de': 'Wöchentliche Plattform-Zusammenfassung', 'ar': 'الملخص الأسبوعي للمنصة',
  'sw': 'Muhtasari wa wiki wa jukwaa', 'zh': '平台每周摘要'},
}

def main():
    total = 0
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
            # 1) remove chaves antigas (uma linha cada)
            lines0 = [ln for ln in section.splitlines(keepends=True) if not any(r in ln for r in REMOVE)]
            section = ''.join(lines0)
            if SENTINEL in section:
                print(f'SKIP {path}:{exp} (já inserido)')
                src = src[:start] + section + src[end:]
                continue
            lang = LANGMAP[exp]
            block = ['  // v2.85.0: bot integrado + novos eventos do Discord']
            for key, tr in T.items():
                val = tr[lang].replace("'", "\\'")
                block.append(f"  '{key}': '{val}',")
            lines = section.splitlines(keepends=True)
            for i, ln in enumerate(lines):
                if ANCHOR in ln:
                    lines[i:i] = [x + '\n' for x in block]
                    break
            section = ''.join(lines)
            src = src[:start] + section + src[end:]
            inserted[exp] = len(block) - 1
        open(full, 'w', encoding='utf-8').write(src)
        total += sum(inserted.values())
        print(f'{os.path.basename(path)}: +{sum(inserted.values())} chaves em {sorted(inserted)}')
    print(f'TOTAL: +{total} chaves ({len(T)} × 8 línguas) e removidas 2 antigas ×8')

if __name__ == '__main__':
    main()
