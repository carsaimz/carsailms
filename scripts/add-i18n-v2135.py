#!/usr/bin/env python3
# v2.135: chaves de monetização avançada (tags HTML, JS, integrações, pontos específicos)
# + e-mails de inatividade — inseridas após 'ad.monetAdmobInter' em cada idioma.
import io

BLOCKS = {
    ('pt', 'src/lib/i18n/dicts-1.ts'): """
  // v2.135: monetização avançada — tags HTML, JS, integrações e pontos específicos
  'ad.monetHtml': 'Tags HTML de monetização',
  'ad.monetHtmlHint': 'Meta/link/HTML extra das plataformas (além do snippet acima). As meta/link são servidas no HTML pelo servidor; os scripts correm no navegador — nunca a premium nem a admin.',
  'ad.monetJs': 'Script JS de anúncios',
  'ad.monetJsHint': 'JavaScript livre (com ou sem tags <script>) executado no navegador para SDKs que o snippet não cobre — nunca a premium nem a admin.',
  'ad.monetIntegrT': 'Integrações (Unity, AppLovin, etc.)',
  'ad.monetIntegrHint': 'Integrações nomeadas: nome, código (JS/HTML) da plataforma e interruptor. O código de cada integração activa corre no site e na app — nunca a premium nem a admin.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Código (JS/HTML)',
  'ad.monetAddIntegr': 'Adicionar integração',
  'ad.monetSlotsT': 'Anúncios em pontos específicos',
  'ad.monetSlotsHint': 'Em vez do padrão da rede (ex.: Monetag injeta em qualquer lugar), cada anúncio só aparece NO ponto escolhido. Ponto sem configuração fica limpo, sem espaço vazio.',
  'ad.monetAddSlot': 'Adicionar ponto',
  'ad.monetSlotCode': 'Código do anúncio (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Iframe isolado',
  'ad.placeHomeTop': 'Início — depois do herói',
  'ad.placeHomeBottom': 'Início — rodapé',
  'ad.placeCoursesTop': 'Catálogo de cursos — topo',
  'ad.placeCourseTop': 'Detalhe do curso — topo',
  'ad.placeLessonBottom': 'Sala de aula — fim da aula',
  'ad.placeForumTop': 'Fórum — topo',
  // v2.135: e-mails de inatividade (cron diário)
  'set.inactT': 'E-mails de inatividade',
  'set.inactDesc': 'Aviso automático a contas sem entrar há X dias (cron diário, no idioma de cada utilizador). Requer SMTP activo; administradores nunca recebem.',
  'set.inactTh': 'Limites de dias',
  'set.inactHint': 'Separados por vírgula (ex.: 7, 14, 30, 60, 90). Cada limite avisa 1× por janela de inatividade; ao voltar a entrar, a contagem recomeça.',
  'set.inactRun': 'Corre diariamente às 03:20 UTC via /api/cron/inactivity, como os restantes crons da plataforma.',
""",
    ('en', 'src/lib/i18n/dicts-1.ts'): """
  // v2.135: advanced monetization — HTML tags, JS, integrations and specific points
  'ad.monetHtml': 'Monetization HTML tags',
  'ad.monetHtmlHint': 'Extra platform meta/link/HTML (on top of the snippet above). Meta/link tags are served in the HTML by the server; scripts run in the browser — never for premium or admin.',
  'ad.monetJs': 'Ad JS script',
  'ad.monetJsHint': 'Free-form JavaScript (with or without <script> tags) executed in the browser for SDKs the snippet does not cover — never for premium or admin.',
  'ad.monetIntegrT': 'Integrations (Unity, AppLovin, etc.)',
  'ad.monetIntegrHint': 'Named integrations: a name, the platform code (JS/HTML) and a switch. Each active integration runs on the site and in the app — never for premium or admin.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Code (JS/HTML)',
  'ad.monetAddIntegr': 'Add integration',
  'ad.monetSlotsT': 'Ads in specific points',
  'ad.monetSlotsHint': 'Instead of the network default (e.g. Monetag injecting anywhere), each ad below appears ONLY at the chosen page point. An unconfigured point stays clean — no empty space.',
  'ad.monetAddSlot': 'Add point',
  'ad.monetSlotCode': 'Ad code (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Sandboxed iframe',
  'ad.placeHomeTop': 'Home — after the hero',
  'ad.placeHomeBottom': 'Home — footer',
  'ad.placeCoursesTop': 'Course catalogue — top',
  'ad.placeCourseTop': 'Course detail — top',
  'ad.placeLessonBottom': 'Classroom — end of lesson',
  'ad.placeForumTop': 'Forum — top',
  // v2.135: inactivity emails (daily cron)
  'set.inactT': 'Inactivity emails',
  'set.inactDesc': 'Automatic notice to accounts that have not signed in for X days (daily cron, in each user\\'s language). Requires active SMTP; administrators never receive them.',
  'set.inactTh': 'Day thresholds',
  'set.inactHint': 'Comma-separated (e.g. 7, 14, 30, 60, 90). Each threshold notifies once per inactivity window; signing in again restarts the count.',
  'set.inactRun': 'Runs daily at 03:20 UTC via /api/cron/inactivity, like the other platform crons.',
""",
    ('es', 'src/lib/i18n/dicts-1.ts'): """
  // v2.135: monetización avanzada — tags HTML, JS, integraciones y puntos específicos
  'ad.monetHtml': 'Tags HTML de monetización',
  'ad.monetHtmlHint': 'Meta/link/HTML extra de las plataformas (además del snippet de arriba). Las meta/link las sirve el servidor en el HTML; los scripts corren en el navegador — nunca a premium ni a admin.',
  'ad.monetJs': 'Script JS de anuncios',
  'ad.monetJsHint': 'JavaScript libre (con o sin tags <script>) ejecutado en el navegador para SDKs que el snippet no cubre — nunca a premium ni a admin.',
  'ad.monetIntegrT': 'Integraciones (Unity, AppLovin, etc.)',
  'ad.monetIntegrHint': 'Integraciones con nombre: nombre, código (JS/HTML) de la plataforma e interruptor. El código de cada integración activa corre en el sitio y en la app — nunca a premium ni a admin.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Código (JS/HTML)',
  'ad.monetAddIntegr': 'Añadir integración',
  'ad.monetSlotsT': 'Anuncios en puntos específicos',
  'ad.monetSlotsHint': 'En vez del patrón de la red (p. ej. Monetag inyecta en cualquier lugar), cada anuncio aparece SOLO en el punto elegido. Un punto sin configurar queda limpio, sin espacio vacío.',
  'ad.monetAddSlot': 'Añadir punto',
  'ad.monetSlotCode': 'Código del anuncio (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Iframe aislado',
  'ad.placeHomeTop': 'Inicio — tras el héroe',
  'ad.placeHomeBottom': 'Inicio — pie',
  'ad.placeCoursesTop': 'Catálogo de cursos — arriba',
  'ad.placeCourseTop': 'Detalle del curso — arriba',
  'ad.placeLessonBottom': 'Aula — fin de la lección',
  'ad.placeForumTop': 'Foro — arriba',
  // v2.135: correos de inactividad (cron diario)
  'set.inactT': 'Correos de inactividad',
  'set.inactDesc': 'Aviso automático a cuentas que no entran hace X días (cron diario, en el idioma de cada usuario). Requiere SMTP activo; los administradores nunca los reciben.',
  'set.inactTh': 'Límites de días',
  'set.inactHint': 'Separados por comas (p. ej. 7, 14, 30, 60, 90). Cada límite avisa 1× por ventana de inactividad; al volver a entrar, el conteo se reinicia.',
  'set.inactRun': 'Corre diariamente a las 03:20 UTC vía /api/cron/inactivity, como los demás crons de la plataforma.',
""",
    ('fr', 'src/lib/i18n/dicts-2.ts'): """
  // v2.135: monétisation avancée — balises HTML, JS, intégrations et points précis
  'ad.monetHtml': 'Balises HTML de monétisation',
  'ad.monetHtmlHint': 'Meta/link/HTML supplémentaires des plateformes (en plus du snippet ci-dessus). Les meta/link sont servies dans le HTML par le serveur ; les scripts tournent dans le navigateur — jamais pour premium ni admin.',
  'ad.monetJs': 'Script JS publicitaire',
  'ad.monetJsHint': 'JavaScript libre (avec ou sans balises <script>) exécuté dans le navigateur pour les SDK non couverts par le snippet — jamais pour premium ni admin.',
  'ad.monetIntegrT': 'Intégrations (Unity, AppLovin, etc.)',
  'ad.monetIntegrHint': 'Intégrations nommées : nom, code (JS/HTML) de la plateforme et interrupteur. Le code de chaque intégration active tourne sur le site et dans l\\'app — jamais pour premium ni admin.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Code (JS/HTML)',
  'ad.monetAddIntegr': 'Ajouter une intégration',
  'ad.monetSlotsT': 'Publicités à des points précis',
  'ad.monetSlotsHint': 'Au lieu du comportement par défaut du réseau (ex. Monetag injecte partout), chaque publicité n\\'apparaît QU\\'AU point choisi. Un point non configuré reste propre, sans espace vide.',
  'ad.monetAddSlot': 'Ajouter un point',
  'ad.monetSlotCode': 'Code de la publicité (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Iframe isolé',
  'ad.placeHomeTop': 'Accueil — après le héros',
  'ad.placeHomeBottom': 'Accueil — pied de page',
  'ad.placeCoursesTop': 'Catalogue de cours — haut',
  'ad.placeCourseTop': 'Détail du cours — haut',
  'ad.placeLessonBottom': 'Salle de classe — fin de la leçon',
  'ad.placeForumTop': 'Forum — haut',
  // v2.135: e-mails d'inactivité (cron quotidien)
  'set.inactT': 'E-mails d\\'inactivité',
  'set.inactDesc': 'Avis automatique aux comptes sans connexion depuis X jours (cron quotidien, dans la langue de chaque utilisateur). Nécessite un SMTP actif ; les administrateurs ne les reçoivent jamais.',
  'set.inactTh': 'Seuils en jours',
  'set.inactHint': 'Séparés par des virgules (ex. 7, 14, 30, 60, 90). Chaque seuil notifie 1× par fenêtre d\\'inactivité ; se reconnecter remet le compteur à zéro.',
  'set.inactRun': 'Tourne chaque jour à 03:20 UTC via /api/cron/inactivity, comme les autres crons de la plateforme.',
""",
    ('de', 'src/lib/i18n/dicts-2.ts'): """
  // v2.135: erweiterte Monetarisierung — HTML-Tags, JS, Integrationen und feste Punkte
  'ad.monetHtml': 'HTML-Tags für Monetarisierung',
  'ad.monetHtmlHint': 'Zusätzliche Meta/link/HTML der Plattformen (zusätzlich zum Snippet oben). Meta/link-Tags liefert der Server im HTML; Skripte laufen im Browser — nie für Premium oder Admin.',
  'ad.monetJs': 'Anzeigen-JS-Skript',
  'ad.monetJsHint': 'Freies JavaScript (mit oder ohne <script>-Tags), im Browser für SDKs ausgeführt, die das Snippet nicht abdeckt — nie für Premium oder Admin.',
  'ad.monetIntegrT': 'Integrationen (Unity, AppLovin usw.)',
  'ad.monetIntegrHint': 'Benannte Integrationen: Name, Plattform-Code (JS/HTML) und Schalter. Der Code jeder aktiven Integration läuft auf der Website und in der App — nie für Premium oder Admin.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Code (JS/HTML)',
  'ad.monetAddIntegr': 'Integration hinzufügen',
  'ad.monetSlotsT': 'Werbung an festen Punkten',
  'ad.monetSlotsHint': 'Statt des Netzwerk-Standards (z. B. Monetag injiziert überall) erscheint jede Werbung NUR am gewählten Seitenpunkt. Nicht konfigurierte Punkte bleiben leerfrei.',
  'ad.monetAddSlot': 'Punkt hinzufügen',
  'ad.monetSlotCode': 'Anzeigencode (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Isoliertes Iframe',
  'ad.placeHomeTop': 'Startseite — nach dem Hero',
  'ad.placeHomeBottom': 'Startseite — Fußbereich',
  'ad.placeCoursesTop': 'Kurskatalog — oben',
  'ad.placeCourseTop': 'Kursdetail — oben',
  'ad.placeLessonBottom': 'Klassenzimmer — Ende der Lektion',
  'ad.placeForumTop': 'Forum — oben',
  // v2.135: Inaktivitäts-E-Mails (täglicher Cron)
  'set.inactT': 'Inaktivitäts-E-Mails',
  'set.inactDesc': 'Automatischer Hinweis an Konten, die sich seit X Tagen nicht angemeldet haben (täglicher Cron, in der Sprache jedes Nutzers). Erfordert aktives SMTP; Administratoren erhalten sie nie.',
  'set.inactTh': 'Tagesschwellen',
  'set.inactHint': 'Kommagetrennt (z. B. 7, 14, 30, 60, 90). Jede Schwelle benachrichtigt 1× pro Inaktivitätsfenster; erneutes Anmelden setzt den Zähler zurück.',
  'set.inactRun': 'Läuft täglich um 03:20 UTC über /api/cron/inactivity, wie die anderen Crons der Plattform.',
""",
    ('ar', 'src/lib/i18n/dicts-2.ts'): """
  // v2.135: تحقيق الربح المتقدم — وسوم HTML و JS والتكاملات ونقاط محددة
  'ad.monetHtml': 'وسوم HTML للتحقيق',
  'ad.monetHtmlHint': 'وسوم meta/link/HTML إضافية من المنصات (فوق المقتطف أعلاه). تُقدَّم meta/link في HTML من الخادم؛ وتعمل السكربتات في المتصفح — أبداً للمميزين ولا للمشرفين.',
  'ad.monetJs': 'سكربت JS للإعلانات',
  'ad.monetJsHint': 'جافاسكربت حر (مع وسوم <script> أو بدونها) يُنفَّذ في المتصفح لحزم SDK التي لا يغطيها المقتطف — أبداً للمميزين ولا للمشرفين.',
  'ad.monetIntegrT': 'التكاملات (Unity وAppLovin وغيرها)',
  'ad.monetIntegrHint': 'تكاملات مسماة: اسم + كود المنصة (JS/HTML) + مفتاح تشغيل. كود كل تكامل مفعّل يعمل في الموقع والتطبيق — أبداً للمميزين ولا للمشرفين.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'الكود (JS/HTML)',
  'ad.monetAddIntegr': 'إضافة تكامل',
  'ad.monetSlotsT': 'إعلانات في نقاط محددة',
  'ad.monetSlotsHint': 'بدلاً من نمط الشبكة الافتراضي (مثل Monetag التي تظهر في أي مكان)، يظهر كل إعلان في النقطة المختارة فقط. النقطة غير المضبوطة تبقى نظيفة بلا فراغ.',
  'ad.monetAddSlot': 'إضافة نقطة',
  'ad.monetSlotCode': 'كود الإعلان (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'إطار معزول',
  'ad.placeHomeTop': 'الرئيسية — بعد الواجهة',
  'ad.placeHomeBottom': 'الرئيسية — الأسفل',
  'ad.placeCoursesTop': 'فهرس الدورات — الأعلى',
  'ad.placeCourseTop': 'تفاصيل الدورة — الأعلى',
  'ad.placeLessonBottom': 'الفصل الدراسي — نهاية الدرس',
  'ad.placeForumTop': 'المنتدى — الأعلى',
  // v2.135: رسائل البريد لعدم النشاط (مهمة يومية)
  'set.inactT': 'رسائل البريد لعدم النشاط',
  'set.inactDesc': 'تنبيه تلقائي للحسابات التي لم تدخل منذ X يوماً (مهمة يومية، بلغة كل مستخدم). يتطلب SMTP مفعّلاً؛ المشرفون لا يستلمونها أبداً.',
  'set.inactTh': 'حدود الأيام',
  'set.inactHint': 'مفصولة بفواصل (مثال: 7، 14، 30، 60، 90). كل حد ينبّه مرة واحدة لكل فترة عدم نشاط؛ وتسجيل الدخول من جديد يعيد العدّ.',
  'set.inactRun': 'تعمل يومياً الساعة 03:20 UTC عبر /api/cron/inactivity مثل باقي مهام المنصة.',
""",
    ('sw', 'src/lib/i18n/dicts-3.ts'): """
  // v2.135: utajirishi wa hali ya juu — lebo za HTML, JS, muunganisho na maeneo maalum
  'ad.monetHtml': 'Lebo za HTML za utajirishi',
  'ad.monetHtmlHint': 'Meta/link/HTML za ziada za majukwaa (pamoja na kipande hapo juu). Meta/link zinatumwa katika HTML na seva; skripti zinafanya kazi kwenye kivinjari — si kwa premium wala msimamizi.',
  'ad.monetJs': 'Skripti ya JS ya matangazo',
  'ad.monetJsHint': 'JavaScript huru (ikiwa au isiwe na lebo za <script>) inayotekelezwa kwenye kivinjari kwa SDK ambazo kipande hakisigawi — si kwa premium wala msimamizi.',
  'ad.monetIntegrT': 'Muunganisho (Unity, AppLovin, n.k.)',
  'ad.monetIntegrHint': 'Muunganisho wenye jina: jina, msimbo wa jukwaa (JS/HTML) na swichi. Msimbo wa kila muunganisho unaowezeshwa unaendelea kwenye tovuti na programu — si kwa premium wala msimamizi.',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': 'Msimbo (JS/HTML)',
  'ad.monetAddIntegr': 'Ongeza muunganisho',
  'ad.monetSlotsT': 'Matangazo katika maeneo maalum',
  'ad.monetSlotsHint': 'Badala ya mtindo wa mtandao (k.m. Monetag inaonekana popote), kila tangazo linaonekana TU katika eneo lililochaguliwa. Eneo lisilopangwa linabaki safi, bila nafasi tupu.',
  'ad.monetAddSlot': 'Ongeza eneo',
  'ad.monetSlotCode': 'Msimbo wa tangazo (HTML/JS)',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': 'Iframe iliyotengwa',
  'ad.placeHomeTop': 'Ukurasa wa mwanzo — baada ya hero',
  'ad.placeHomeBottom': 'Ukurasa wa mwanzo — chini',
  'ad.placeCoursesTop': 'Orodha ya kozi — juu',
  'ad.placeCourseTop': 'Maelezo ya kozi — juu',
  'ad.placeLessonBottom': 'Darasa — mwisho wa somo',
  'ad.placeForumTop': 'Foramu — juu',
  // v2.135: barua pepe za kukosa utendaji (cron ya kila siku)
  'set.inactT': 'Barua pepe za kukosa utendaji',
  'set.inactDesc': 'Taarifa ya kiotomatiki kwa akaunti zisizoingia kwa siku X (cron ya kila siku, kwa lugha ya kila mtumiaji). Inahitaji SMTP hai; wasimamizi hawapati kamwe.',
  'set.inactTh': 'Vikomo vya siku',
  'set.inactHint': 'Zinatenganishwa kwa koma (k.m. 7, 14, 30, 60, 90). Kikimo kila kimo taarifa mara 1 kwa kila kipindi cha utendaji; kuingia tena kunaanza upya kuhesabu.',
  'set.inactRun': 'Inaendelea kila siku saa 03:20 UTC kupitia /api/cron/inactivity, kama crons nyingine za jukwaa.',
""",
    ('zh', 'src/lib/i18n/dicts-3.ts'): """
  // v2.135: 高级变现 — HTML 标签、JS、集成与指定位置
  'ad.monetHtml': '变现用 HTML 标签',
  'ad.monetHtmlHint': '广告平台额外的 meta/link/HTML（除上方代码片段外）。meta/link 由服务器直接输出在 HTML 中；脚本在浏览器执行 — 高级会员和管理员永远不会看到。',
  'ad.monetJs': '广告 JS 脚本',
  'ad.monetJsHint': '自由 JavaScript（可含或不含 <script> 标签），在浏览器中执行，用于代码片段未覆盖的 SDK — 高级会员和管理员永远不会看到。',
  'ad.monetIntegrT': '集成（Unity、AppLovin 等）',
  'ad.monetIntegrHint': '命名集成：名称 + 平台代码（JS/HTML）+ 开关。每个启用集成的代码在网站和 App 中运行 — 高级会员和管理员永远不会看到。',
  'ad.monetIntegrNamePh': 'Unity Ads',
  'ad.monetIntegrCode': '代码（JS/HTML）',
  'ad.monetAddIntegr': '添加集成',
  'ad.monetSlotsT': '指定位置广告',
  'ad.monetSlotsHint': '不同于广告网络的默认模式（如 Monetag 在任意位置注入），下方每个广告只会出现在所选页面位置。未配置的位置保持干净，不留空白。',
  'ad.monetAddSlot': '添加位置',
  'ad.monetSlotCode': '广告代码（HTML/JS）',
  'ad.kindHtml': 'HTML',
  'ad.kindJs': 'JS',
  'ad.kindIframe': '隔离 Iframe',
  'ad.placeHomeTop': '首页 — 主视觉下方',
  'ad.placeHomeBottom': '首页 — 页脚',
  'ad.placeCoursesTop': '课程目录 — 顶部',
  'ad.placeCourseTop': '课程详情 — 顶部',
  'ad.placeLessonBottom': '课堂 — 课程末尾',
  'ad.placeForumTop': '论坛 — 顶部',
  // v2.135: 不活跃提醒邮件（每日定时任务）
  'set.inactT': '不活跃提醒邮件',
  'set.inactDesc': '自动通知 X 天未登录的账号（每日定时任务，使用每位用户的语言）。需要已启用的 SMTP；管理员永远不会收到。',
  'set.inactTh': '天数阈值',
  'set.inactHint': '用逗号分隔（如 7, 14, 30, 60, 90）。每个阈值在不活跃期内只提醒一次；重新登录后重新计数。',
  'set.inactRun': '每天 03:20 UTC 通过 /api/cron/inactivity 运行，与平台其他定时任务相同。',
""",
}

ANCHOR = "'ad.monetAdmobInter':"

# cada idioma vive no seu objecto exportado (PT/EN/ES/FR/DE/AR/SW/ZH) —
# a âncora tem de ser procurada APÓS a linha `export const XX: Dict = {`
LANG_TO_OBJ = {'pt': 'PT', 'en': 'EN', 'es': 'ES', 'fr': 'FR', 'de': 'DE', 'ar': 'AR', 'sw': 'SW', 'zh': 'ZH'}

for (lang, path), block in BLOCKS.items():
    with io.open(path, encoding='utf-8') as f:
        lines = f.readlines()
    obj_line = next((i for i, l in enumerate(lines) if l.startswith(f'export const {LANG_TO_OBJ[lang]}:')), None)
    if obj_line is None:
        print(f'ERRO: objecto {LANG_TO_OBJ[lang]} não encontrado em {path}')
        continue
    idxs = [i for i, l in enumerate(lines) if ANCHOR in l and i > obj_line]
    if not idxs:
        print(f'ERRO: âncora não encontrada para {lang} em {path} (após linha {obj_line})')
        continue
    i = idxs[0]
    lines.insert(i + 1, block)
    with io.open(path, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print(f'{lang}: +{block.count(chr(39) + "ad.") + block.count(chr(39) + "set.")} chaves após linha {i + 1} de {path}')
print('OK')
