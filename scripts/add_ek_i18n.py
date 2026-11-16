#!/usr/bin/env python3
# v2.167 (EK): injeta as chaves i18n novas ×8 + reescreve set.inactDesc
# (cadência 7-em-7-dias) + remove set.inactTh / set.inactHint (limiares mortos)
import re, pathlib

ROOT = pathlib.Path('/home/z/my-project/src/lib/i18n')

# (chave, valor) por idioma — \\' vira \' no ficheiro TS
DATA = {
 'pt': {
  'set.inactDesc': 'Aviso automático a contas sem entrar: «7 em 7 dias» de inatividade (cron diário, no idioma de cada utilizador). Requer SMTP activo; administradores nunca recebem.',
  'set.inactWeekly': 'Cadência fixa «7 em 7 dias»: quem está inactivo recebe um e-mail de reengajamento aos 7, 14, 21, 28 … dias (até 90). Ao voltar a entrar, a contagem recomeça do zero.',
  'n.collapseSidebar': 'Encolher barra lateral', 'n.expandSidebar': 'Abrir barra lateral',
  'db.truncate': 'Esvaziar tabela', 'db.truncateQ': 'Esvaziar a tabela?',
  'db.truncateWarn': 'Isto apaga TODOS os {n} registos de {t}. A acção não pode ser desfeita.',
  'db.truncateOk': 'Tabela esvaziada ({n} registos)',
  'db.delSelected': 'Eliminar seleccionados',
  'db.delSelectedWarn': 'Apaga {n} registo(s) seleccionado(s) de {t}. Não pode ser desfeito.',
  'db.selAll': 'Seleccionar todos nesta página', 'db.selClear': 'Limpar selecção', 'db.selRow': 'Seleccionar registo',
  'db.deletedMany': '{n} registo(s) eliminado(s)',
  'db.sqlDiag': 'Diagnóstico SQL', 'db.sqlExecFn': 'Função exec_sql', 'db.sqlSvcKey': 'Chave de serviço',
  'db.sqlPg': 'Ligação pg directa', 'db.sqlMgmt': 'Management API',
  'db.sqlAutoHint': 'A função exec_sql falta — a 1.ª consulta cria-a automaticamente (auto-reparação).',
  'db.sqlAutoFixed': 'Função exec_sql criada automaticamente agora', 'db.sqlVia': 'Executado via',
  'dn.approx': 'equivalente em MZN (câmbio aproximado)',
  'ap.title': 'Use a plataforma na aplicação',
  'ap.sub': 'A aplicação é mais rápida, funciona offline e avisa-o das novidades.',
  'ap.adv1': 'Aulas disponíveis offline', 'ap.adv2': 'Notificações push das novidades',
  'ap.adv3': 'Mais rápida e leve que o navegador', 'ap.adv4': 'Gratuita — Android e computador',
  'ap.open': 'Abrir a aplicação', 'ap.download': 'Baixar a aplicação', 'ap.continue': 'Continuar no navegador',
  'ap.fail': 'A aplicação não abriu? Baixe-a e entre por lá.',
  'st.resumedAt': 'Retomado de {t}',
 },
 'en': {
  'set.inactDesc': 'Automatic notice to inactive accounts: every 7 days away (daily cron, in each user\'s language). Requires active SMTP; administrators never receive them.',
  'set.inactWeekly': 'Fixed weekly cadence: inactive accounts get a re-engagement email every 7 days (7, 14, 21, 28 … up to 90). Once they return, the counter resets.',
  'n.collapseSidebar': 'Collapse sidebar', 'n.expandSidebar': 'Expand sidebar',
  'db.truncate': 'Truncate table', 'db.truncateQ': 'Truncate this table?',
  'db.truncateWarn': 'This deletes ALL {n} rows of {t}. This action cannot be undone.',
  'db.truncateOk': 'Table truncated ({n} rows)',
  'db.delSelected': 'Delete selected',
  'db.delSelectedWarn': 'Deletes {n} selected row(s) from {t}. This cannot be undone.',
  'db.selAll': 'Select all on this page', 'db.selClear': 'Clear selection', 'db.selRow': 'Select row',
  'db.deletedMany': '{n} row(s) deleted',
  'db.sqlDiag': 'SQL diagnostics', 'db.sqlExecFn': 'exec_sql function', 'db.sqlSvcKey': 'Service key',
  'db.sqlPg': 'Direct pg connection', 'db.sqlMgmt': 'Management API',
  'db.sqlAutoHint': 'The exec_sql function is missing — the first query creates it automatically (self-healing).',
  'db.sqlAutoFixed': 'exec_sql function created automatically just now', 'db.sqlVia': 'Executed via',
  'dn.approx': 'equivalent in MZN (approximate rate)',
  'ap.title': 'Use the platform in the app',
  'ap.sub': 'The app is faster, works offline and keeps you posted.',
  'ap.adv1': 'Lessons available offline', 'ap.adv2': 'Push notifications for updates',
  'ap.adv3': 'Faster and lighter than the browser', 'ap.adv4': 'Free — Android and desktop',
  'ap.open': 'Open the app', 'ap.download': 'Download the app', 'ap.continue': 'Continue in the browser',
  'ap.fail': 'The app didn\'t open? Download it and sign in there.',
  'st.resumedAt': 'Resumed from {t}',
 },
 'es': {
  'set.inactDesc': 'Aviso automático a cuentas inactivas: «cada 7 días» de inactividad (cron diario, en el idioma de cada usuario). Requiere SMTP activo; los administradores nunca las reciben.',
  'set.inactWeekly': 'Cadencia fija «cada 7 días»: las cuentas inactivas reciben un correo cada 7 días (7, 14, 21, 28 … hasta 90). Al volver, el contador se reinicia.',
  'n.collapseSidebar': 'Contraer barra lateral', 'n.expandSidebar': 'Expandir barra lateral',
  'db.truncate': 'Vaciar tabla', 'db.truncateQ': '¿Vaciar la tabla?',
  'db.truncateWarn': 'Esto borra TODOS los {n} registros de {t}. La acción no se puede deshacer.',
  'db.truncateOk': 'Tabla vaciada ({n} registros)',
  'db.delSelected': 'Eliminar seleccionados',
  'db.delSelectedWarn': 'Borra {n} registro(s) seleccionado(s) de {t}. No se puede deshacer.',
  'db.selAll': 'Seleccionar todos en esta página', 'db.selClear': 'Quitar selección', 'db.selRow': 'Seleccionar registro',
  'db.deletedMany': '{n} registro(s) eliminado(s)',
  'db.sqlDiag': 'Diagnóstico SQL', 'db.sqlExecFn': 'Función exec_sql', 'db.sqlSvcKey': 'Clave de servicio',
  'db.sqlPg': 'Conexión pg directa', 'db.sqlMgmt': 'Management API',
  'db.sqlAutoHint': 'Falta la función exec_sql — la primera consulta la crea automáticamente (autorreparación).',
  'db.sqlAutoFixed': 'Función exec_sql creada automáticamente ahora', 'db.sqlVia': 'Ejecutado vía',
  'dn.approx': 'equivalente en MZN (cambio aproximado)',
  'ap.title': 'Usa la plataforma en la app',
  'ap.sub': 'La app es más rápida, funciona sin conexión y te avisa de las novedades.',
  'ap.adv1': 'Lecciones disponibles sin conexión', 'ap.adv2': 'Notificaciones push de novedades',
  'ap.adv3': 'Más rápida y ligera que el navegador', 'ap.adv4': 'Gratuita — Android y ordenador',
  'ap.open': 'Abrir la app', 'ap.download': 'Descargar la app', 'ap.continue': 'Continuar en el navegador',
  'ap.fail': '¿La app no abrió? Descárgala y entra desde allí.',
  'st.resumedAt': 'Reanudado desde {t}',
 },
 'fr': {
  'set.inactDesc': 'Avis automatique aux comptes inactifs : « tous les 7 jours » (cron quotidien, dans la langue de chacun). Requiert un SMTP actif ; les administrateurs ne les reçoivent jamais.',
  'set.inactWeekly': 'Cadence fixe « tous les 7 jours » : les comptes inactifs reçoivent un courriel tous les 7 jours (7, 14, 21, 28 … jusqu\'à 90). Au retour, le compteur repart de zéro.',
  'n.collapseSidebar': 'Réduire la barre latérale', 'n.expandSidebar': 'Développer la barre latérale',
  'db.truncate': 'Vider la table', 'db.truncateQ': 'Vider la table ?',
  'db.truncateWarn': 'Ceci supprime TOUTES les {n} lignes de {t}. Action irréversible.',
  'db.truncateOk': 'Table vidée ({n} lignes)',
  'db.delSelected': 'Supprimer la sélection',
  'db.delSelectedWarn': 'Supprime {n} ligne(s) sélectionnée(s) de {t}. Irréversible.',
  'db.selAll': 'Tout sélectionner sur cette page', 'db.selClear': 'Effacer la sélection', 'db.selRow': 'Sélectionner la ligne',
  'db.deletedMany': '{n} ligne(s) supprimée(s)',
  'db.sqlDiag': 'Diagnostic SQL', 'db.sqlExecFn': 'Fonction exec_sql', 'db.sqlSvcKey': 'Clé de service',
  'db.sqlPg': 'Connexion pg directe', 'db.sqlMgmt': 'API de gestion',
  'db.sqlAutoHint': 'La fonction exec_sql manque — la première requête la crée automatiquement (auto-réparation).',
  'db.sqlAutoFixed': 'Fonction exec_sql créée automatiquement', 'db.sqlVia': 'Exécuté via',
  'dn.approx': 'équivalent en MZN (taux approximatif)',
  'ap.title': 'La plateforme dans l\'appli',
  'ap.sub': 'L\'appli est plus rapide, fonctionne hors ligne et vous prévient des nouveautés.',
  'ap.adv1': 'Leçons disponibles hors ligne', 'ap.adv2': 'Notifications push des nouveautés',
  'ap.adv3': 'Plus rapide et légère que le navigateur', 'ap.adv4': 'Gratuite — Android et ordinateur',
  'ap.open': 'Ouvrir l\'appli', 'ap.download': 'Télécharger l\'appli', 'ap.continue': 'Continuer dans le navigateur',
  'ap.fail': 'L\'appli ne s\'est pas ouverte ? Téléchargez-la et connectez-vous là-bas.',
  'st.resumedAt': 'Repris à {t}',
 },
 'de': {
  'set.inactDesc': 'Automatischer Hinweis an inaktive Konten: «alle 7 Tage» (tägliches Cron, in der Sprache jedes Nutzers). Erfordert aktives SMTP; Administratoren erhalten sie nie.',
  'set.inactWeekly': 'Fester Rhythmus «alle 7 Tage»: Inaktive erhalten alle 7 Tage eine E-Mail (7, 14, 21, 28 … bis 90). Nach der Rückkehr beginnt die Zählung von vorn.',
  'n.collapseSidebar': 'Seitenleiste einklappen', 'n.expandSidebar': 'Seitenleiste ausklappen',
  'db.truncate': 'Tabelle leeren', 'db.truncateQ': 'Tabelle leeren?',
  'db.truncateWarn': 'Dies löscht ALLE {n} Zeilen von {t}. Nicht rückgängig machbar.',
  'db.truncateOk': 'Tabelle geleert ({n} Zeilen)',
  'db.delSelected': 'Auswahl löschen',
  'db.delSelectedWarn': 'Löscht {n} ausgewählte Zeile(n) aus {t}. Nicht widerrufbar.',
  'db.selAll': 'Alle auf dieser Seite auswählen', 'db.selClear': 'Auswahl aufheben', 'db.selRow': 'Zeile auswählen',
  'db.deletedMany': '{n} Zeile(n) gelöscht',
  'db.sqlDiag': 'SQL-Diagnose', 'db.sqlExecFn': 'Funktion exec_sql', 'db.sqlSvcKey': 'Service-Schlüssel',
  'db.sqlPg': 'Direkte pg-Verbindung', 'db.sqlMgmt': 'Management-API',
  'db.sqlAutoHint': 'Die Funktion exec_sql fehlt — die erste Abfrage erstellt sie automatisch (Selbstheilung).',
  'db.sqlAutoFixed': 'Funktion exec_sql wurde automatisch erstellt', 'db.sqlVia': 'Ausgeführt über',
  'dn.approx': 'entspricht in MZN (ungefährer Kurs)',
  'ap.title': 'Die Plattform in der App',
  'ap.sub': 'Die App ist schneller, funktioniert offline und informiert dich über Neues.',
  'ap.adv1': 'Lektionen offline verfügbar', 'ap.adv2': 'Push-Benachrichtigungen bei Neuigkeiten',
  'ap.adv3': 'Schneller und leichter als der Browser', 'ap.adv4': 'Kostenlos — Android und Computer',
  'ap.open': 'App öffnen', 'ap.download': 'App herunterladen', 'ap.continue': 'Im Browser fortfahren',
  'ap.fail': 'App hat nicht geöffnet? Lade sie herunter und melde dich dort an.',
  'st.resumedAt': 'Fortgesetzt ab {t}',
 },
 'ar': {
  'set.inactDesc': 'تنبيه تلقائي للحسابات غير النشطة: «كل 7 أيام» (cron يومي، بلغة كل مستخدم). يتطلب SMTP نشطاً؛ المدراء لا يتلقونها أبداً.',
  'set.inactWeekly': 'وتيرة ثابتة «كل 7 أيام»: الحسابات غير النشطة تتلقى رسالة كل 7 أيام (7، 14، 21، 28 … حتى 90). عند العودة يبدأ العد من الصفر.',
  'n.collapseSidebar': 'تصغير الشريط الجانبي', 'n.expandSidebar': 'توسيع الشريط الجانبي',
  'db.truncate': 'تفريغ الجدول', 'db.truncateQ': 'تفريغ الجدول؟',
  'db.truncateWarn': 'هذا يحذف جميع السجلات {n} من {t}. لا يمكن التراجع عن هذا الإجراء.',
  'db.truncateOk': 'تم تفريغ الجدول ({n} سجلاً)',
  'db.delSelected': 'حذف المحدد',
  'db.delSelectedWarn': 'يحذف {n} السجلات المحددة من {t}. لا يمكن التراجع.',
  'db.selAll': 'تحديد الكل في هذه الصفحة', 'db.selClear': 'إلغاء التحديد', 'db.selRow': 'تحديد السجل',
  'db.deletedMany': 'تم حذف {n} سجلاً',
  'db.sqlDiag': 'تشخيص SQL', 'db.sqlExecFn': 'الدالة exec_sql', 'db.sqlSvcKey': 'مفتاح الخدمة',
  'db.sqlPg': 'اتصال pg مباشر', 'db.sqlMgmt': 'واجهة الإدارة',
  'db.sqlAutoHint': 'الدالة exec_sql مفقودة — الاستعلام الأول ينشئها تلقائياً (إصلاح ذاتي).',
  'db.sqlAutoFixed': 'تم إنشاء الدالة exec_sql تلقائياً الآن', 'db.sqlVia': 'تم التنفيذ عبر',
  'dn.approx': 'ما يعادل بالـ MZN (سعر تقريبي)',
  'ap.title': 'استخدم المنصة عبر التطبيق',
  'ap.sub': 'التطبيق أسرع، يعمل دون اتصال ويخبرك بكل جديد.',
  'ap.adv1': 'الدروس متاحة دون اتصال', 'ap.adv2': 'إشعارات فورية بالجديد',
  'ap.adv3': 'أسرع وأخف من المتصفح', 'ap.adv4': 'مجانية — أندرويد والكمبيوتر',
  'ap.open': 'فتح التطبيق', 'ap.download': 'تحميل التطبيق', 'ap.continue': 'المتابعة في المتصفح',
  'ap.fail': 'لم يفتح التطبيق؟ حمّله وادخل منه.',
  'st.resumedAt': 'استؤنف من {t}',
 },
 'sw': {
  'set.inactDesc': 'Arifa ya kiotomatiki kwa akaunti zisizo active: «kila siku 7» (cron ya kila siku, kwa lugha ya kila mtumiaji). Inahitaji SMTP hai; wasimamizi hawapokei.',
  'set.inactWeekly': 'Mfuatano wa kila siku 7: akaunti zisizo active zinapokea barua pepe kila siku 7 (7, 14, 21, 28 … hadi 90). Akirudi, kihesabu huanza upya.',
  'n.collapseSidebar': 'Vuta upau wa kando', 'n.expandSidebar': 'Panua upau wa kando',
  'db.truncate': 'Futa jedwali zima', 'db.truncateQ': 'Futa jedwali zima?',
  'db.truncateWarn': 'Hii hufuta REKODI ZOTE {n} za {t}. Hatua hii haiwezi kutenduliwa.',
  'db.truncateOk': 'Jedwali limefutwa ({n} rekodi)',
  'db.delSelected': 'Futa zilizochaguliwa',
  'db.delSelectedWarn': 'Hufuta rekodi {n} zilizochaguliwa kutoka {t. Haiwezi kutenduliwa.',
  'db.selAll': 'Chagua zote kwenye ukurasa huu', 'db.selClear': 'Futa uchaguzi', 'db.selRow': 'Chagua rekodi',
  'db.deletedMany': 'Rekodi {n} zimefutwa',
  'db.sqlDiag': 'Uchunguzi wa SQL', 'db.sqlExecFn': 'Function exec_sql', 'db.sqlSvcKey': 'Ufunguo wa huduma',
  'db.sqlPg': 'Muunganisho wa pg wa moja kwa moja', 'db.sqlMgmt': 'Management API',
  'db.sqlAutoHint': 'Function exec_sql haipo — hoja ya kwanza inaunda kiotomatiki (ujifutaji).',
  'db.sqlAutoFixed': 'Function exec_sql imeundwa kiotomatiki sasa', 'db.sqlVia': 'Imetekelezwa kupitia',
  'dn.approx': 'sawa na MZN (kiasi cha makadirio)',
  'ap.title': 'Tumia jukwaa kwenye programu',
  'ap.sub': 'Programu ni ya haraka, inafanya kazi bila mtandao na inakujulisha mambo mapya.',
  'ap.adv1': 'Masomo yanapatikana bila mtandao', 'ap.adv2': 'Arifa za papo hapo za mambo mapya',
  'ap.adv3': 'Haraka na hafifu zaidi kuliko kivinjari', 'ap.adv4': 'Bure — Android na kompyuta',
  'ap.open': 'Fungua programu', 'ap.download': 'Pakua programu', 'ap.continue': 'Endelea na kivinjari',
  'ap.fail': 'Programu haikufunguka? Pakua na uingie huko.',
  'st.resumedAt': 'Imeanza tena kutoka {t}',
 },
 'zh': {
  'set.inactDesc': '自动提醒不活跃账号：「每 7 天」（每日 cron，按每位用户的语言发送）。需要启用的 SMTP；管理员不会收到。',
  'set.inactWeekly': '固定节奏「每 7 天」：不活跃账号每 7 天收到一封唤回邮件（7、14、21、28……直到 90 天）。回来后重新计数。',
  'n.collapseSidebar': '收起侧栏', 'n.expandSidebar': '展开侧栏',
  'db.truncate': '清空表', 'db.truncateQ': '清空该表？',
  'db.truncateWarn': '这将删除 {t} 的全部 {n} 条记录。此操作无法撤销。',
  'db.truncateOk': '表已清空（{n} 条记录）',
  'db.delSelected': '删除所选',
  'db.delSelectedWarn': '将从 {t} 中删除所选的 {n} 条记录。无法撤销。',
  'db.selAll': '全选本页', 'db.selClear': '取消选择', 'db.selRow': '选择记录',
  'db.deletedMany': '已删除 {n} 条记录',
  'db.sqlDiag': 'SQL 诊断', 'db.sqlExecFn': 'exec_sql 函数', 'db.sqlSvcKey': '服务密钥',
  'db.sqlPg': 'pg 直连', 'db.sqlMgmt': '管理 API',
  'db.sqlAutoHint': '缺少 exec_sql 函数——首次查询会自动创建（自愈）。',
  'db.sqlAutoFixed': '已自动创建 exec_sql 函数', 'db.sqlVia': '执行方式',
  'dn.approx': '约合 MZN（汇率近似）',
  'ap.title': '在应用中使用平台',
  'ap.sub': '应用更快、可离线使用，并及时通知新内容。',
  'ap.adv1': '课程可离线学习', 'ap.adv2': '新内容推送通知',
  'ap.adv3': '比浏览器更快更轻', 'ap.adv4': '免费 — 安卓与电脑',
  'ap.open': '打开应用', 'ap.download': '下载应用', 'ap.continue': '继续使用浏览器',
  'ap.fail': '应用没有打开？下载后从应用进入。',
  'st.resumedAt': '已从 {t} 继续播放',
 },
}

ANCHORS = {
  'set.inactDesc': None,          # reescreve o valor
  'n.backToSite': ['n.collapseSidebar', 'n.expandSidebar'],
  'db.sqlHint': ['db.truncate', 'db.truncateQ', 'db.truncateWarn', 'db.truncateOk', 'db.delSelected',
                 'db.delSelectedWarn', 'db.selAll', 'db.selClear', 'db.selRow', 'db.deletedMany',
                 'db.sqlDiag', 'db.sqlExecFn', 'db.sqlSvcKey', 'db.sqlPg', 'db.sqlMgmt',
                 'db.sqlAutoHint', 'db.sqlAutoFixed', 'db.sqlVia'],
  'dn.confirmNote': ['dn.approx', 'ap.title', 'ap.sub', 'ap.adv1', 'ap.adv2', 'ap.adv3', 'ap.adv4',
                     'ap.open', 'ap.download', 'ap.continue', 'ap.fail'],
  'st.skipBack': ['st.resumedAt'],
}

PAIR_RE = lambda key: re.compile(r"'%s': '(?:[^'\\]|\\.)*'" % re.escape(key))

def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'")

for lang, entries in DATA.items():
    f = ROOT / f'dict-{lang}.ts'
    src = f.read_text(encoding='utf-8')
    lines = src.split('\n')
    out = []
    inserted_any = False
    for line in lines:
        # 1. reescreve set.inactDesc
        if "'set.inactDesc':" in line:
            line = PAIR_RE('set.inactDesc').sub(f"'set.inactDesc': '{esc(entries['set.inactDesc'])}'", line)
        # 2. remove set.inactTh / set.inactHint (limiares mortos)
        line = PAIR_RE('set.inactTh').sub('', line)
        line = PAIR_RE('set.inactHint').sub('', line)
        out.append(line)
        # 3. inserções por âncora
        for anchor, keys in ANCHORS.items():
            if keys and f"'{anchor}':" in line:
                block = ', '.join(f"'{k}': '{esc(entries[k])}'" for k in keys) + ','
                out.append('  ' + block)
                inserted_any = True
    text = '\n'.join(out)
    # limpa vírgulas duplicadas / linhas vazias deixadas pelas remoções
    text = re.sub(r',\s*,', ',', text)
    text = re.sub(r'^\s*,\s*$', '', text, flags=re.M)
    # set.inactWeekly vai logo DEPOIS de set.inactDesc
    def add_weekly(m):
        return m.group(0) + '\n  ' + f"'set.inactWeekly': '{esc(entries['set.inactWeekly'])}',"
    if "'set.inactWeekly'" not in text:
        m = PAIR_RE('set.inactDesc').search(text)
        if m:
            end = text.index('\n', m.end())
            text = text[:end] + '\n  ' + f"'set.inactWeekly': '{esc(entries['set.inactWeekly'])}'," + text[end:]
    f.write_text(text, encoding='utf-8')
    print(f'{lang}: {"ok" if inserted_any else "SEM INSERÇÕES!"}')
print('feito')
