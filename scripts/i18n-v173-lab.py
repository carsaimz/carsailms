#!/usr/bin/env python3
# v2.173 (EQ): injecção i18n — chaves do Laboratório (lab.*, n.lab) + kicker
# institucional (h.eyebrow) nas 8 línguas. Ancora em 'n.tools' e 'h.ctaTitle'.
import pathlib

D = pathlib.Path('src/lib/i18n')

NAV = {  # n.lab — junto de n.tools
 'pt': 'Laboratório', 'en': 'Lab', 'es': 'Laboratorio', 'fr': 'Laboratoire',
 'de': 'Labor', 'ar': 'المختبر', 'sw': 'Maabara', 'zh': '实验室',
}
EYEBROW = {
 'pt': 'Plataforma académica de Moçambique', 'en': 'Mozambique’s academic platform',
 'es': 'Plataforma académica de Mozambique', 'fr': 'La plateforme académique du Mozambique',
 'de': 'Die akademische Plattform Mosambiks', 'ar': 'المنصة الأكاديمية لموزمبيق',
 'sw': 'Jukwaa la kitaaluma la Msumbiji', 'zh': '莫桑比克学术平台',
}
K = {
 'pt': {
  'lab.title': 'Laboratório de prática',
  'lab.sub': 'Experimenta, escreve código e testa ideias num espaço seguro — editor de código CodeMirror com pré-visualização ao vivo, terminal Alpine Linux simulado e ferramentas do dia-a-dia. Tudo corre no teu navegador: nada é enviado para o servidor.',
  'lab.tab.playground': 'Editor de código', 'lab.tab.terminal': 'Terminal Alpine', 'lab.tab.tools': 'Ferramentas',
  'lab.run': 'Executar', 'lab.reset': 'Repor', 'lab.download': 'Descarregar .html', 'lab.autoRun': 'Execução automática',
  'lab.example': 'Exemplo pronto', 'lab.preview': 'Pré-visualização', 'lab.pg.hint': 'Dica: altera o código à esquerda e vê o resultado à direita em tempo real. Com a execução automática ligada não precisas de clicar em «Executar».',
  'ex.welcome': 'Primeiro programa (cumprimentar)', 'ex.counter': 'Contador interativo', 'ex.clock': 'Relógio digital',
  'lab.term.title': 'Terminal Alpine simulado', 'lab.term.input': 'Comando', 'lab.term.clear': 'Limpar',
  'lab.term.hint': 'Sistema de ficheiros simulado em memória — experimenta «ajuda», «ls», «cat leiame.txt», «mkdir projetos» ou «neofetch». Usa ↑/↓ para navegar no histórico.',
  'lab.json.title': 'Formatador de JSON', 'lab.json.in': 'JSON de entrada', 'lab.json.out': 'Resultado', 'lab.json.fmt': 'Formatar', 'lab.json.min': 'Minificar',
  'lab.regex.title': 'Testador de expressões regulares', 'lab.regex.pat': 'Padrão', 'lab.regex.flags': 'Flags', 'lab.regex.txt': 'Texto de teste', 'lab.regex.hits': 'Correspondências',
  'lab.b64.title': 'Codificador Base64', 'lab.b64.in': 'Texto (ou Base64 — decodifica automaticamente)', 'lab.b64.enc': 'Codificado', 'lab.b64.dec': 'Decodificado',
  'lab.color.title': 'Conversor de cores', 'lab.color.pick': 'Escolher cor', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'Gerador de UUID', 'lab.uuid.new': 'Gerar novo', 'lab.uuid.hint': 'UUID v4 via Web Crypto — adequado para IDs de testes e sementes de dados.',
  'lab.copy': 'Copiar', 'lab.copied': 'Copiado!',
 },
 'en': {
  'lab.title': 'Practice Lab',
  'lab.sub': 'Experiment, write code and test ideas in a safe space — a CodeMirror editor with live preview, a simulated Alpine Linux terminal and everyday tools. Everything runs in your browser: nothing is sent to the server.',
  'lab.tab.playground': 'Code editor', 'lab.tab.terminal': 'Alpine terminal', 'lab.tab.tools': 'Tools',
  'lab.run': 'Run', 'lab.reset': 'Reset', 'lab.download': 'Download .html', 'lab.autoRun': 'Auto-run',
  'lab.example': 'Starter example', 'lab.preview': 'Preview', 'lab.pg.hint': 'Tip: edit the code on the left and watch the result on the right in real time. With auto-run on, you never need to press «Run».',
  'ex.welcome': 'First program (greeting)', 'ex.counter': 'Interactive counter', 'ex.clock': 'Digital clock',
  'lab.term.title': 'Simulated Alpine terminal', 'lab.term.input': 'Command', 'lab.term.clear': 'Clear',
  'lab.term.hint': 'In-memory simulated file system — try «help», «ls», «cat leiame.txt», «mkdir projetos» or «neofetch». Use ↑/↓ to browse the history.',
  'lab.json.title': 'JSON formatter', 'lab.json.in': 'JSON input', 'lab.json.out': 'Result', 'lab.json.fmt': 'Format', 'lab.json.min': 'Minify',
  'lab.regex.title': 'Regular expression tester', 'lab.regex.pat': 'Pattern', 'lab.regex.flags': 'Flags', 'lab.regex.txt': 'Test text', 'lab.regex.hits': 'Matches',
  'lab.b64.title': 'Base64 encoder', 'lab.b64.in': 'Text (or Base64 — decodes automatically)', 'lab.b64.enc': 'Encoded', 'lab.b64.dec': 'Decoded',
  'lab.color.title': 'Color converter', 'lab.color.pick': 'Pick a color', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'UUID generator', 'lab.uuid.new': 'Generate new', 'lab.uuid.hint': 'UUID v4 via Web Crypto — good for test IDs and data seeds.',
  'lab.copy': 'Copy', 'lab.copied': 'Copied!',
 },
 'es': {
  'lab.title': 'Laboratorio de práctica',
  'lab.sub': 'Experimenta, escribe código y prueba ideas en un espacio seguro — editor CodeMirror con vista previa en vivo, terminal Alpine Linux simulado y herramientas del día a día. Todo corre en tu navegador: nada se envía al servidor.',
  'lab.tab.playground': 'Editor de código', 'lab.tab.terminal': 'Terminal Alpine', 'lab.tab.tools': 'Herramientas',
  'lab.run': 'Ejecutar', 'lab.reset': 'Restablecer', 'lab.download': 'Descargar .html', 'lab.autoRun': 'Ejecución automática',
  'lab.example': 'Ejemplo inicial', 'lab.preview': 'Vista previa', 'lab.pg.hint': 'Consejo: edita el código a la izquierda y mira el resultado a la derecha en tiempo real. Con la ejecución automática activada no necesitas pulsar «Ejecutar».',
  'ex.welcome': 'Primer programa (saludo)', 'ex.counter': 'Contador interactivo', 'ex.clock': 'Reloj digital',
  'lab.term.title': 'Terminal Alpine simulado', 'lab.term.input': 'Comando', 'lab.term.clear': 'Limpiar',
  'lab.term.hint': 'Sistema de archivos simulado en memoria — prueba «help», «ls», «cat leiame.txt», «mkdir projetos» o «neofetch». Usa ↑/↓ para navegar por el historial.',
  'lab.json.title': 'Formateador de JSON', 'lab.json.in': 'JSON de entrada', 'lab.json.out': 'Resultado', 'lab.json.fmt': 'Formatear', 'lab.json.min': 'Minificar',
  'lab.regex.title': 'Probador de expresiones regulares', 'lab.regex.pat': 'Patrón', 'lab.regex.flags': 'Flags', 'lab.regex.txt': 'Texto de prueba', 'lab.regex.hits': 'Coincidencias',
  'lab.b64.title': 'Codificador Base64', 'lab.b64.in': 'Texto (o Base64 — decodifica automáticamente)', 'lab.b64.enc': 'Codificado', 'lab.b64.dec': 'Decodificado',
  'lab.color.title': 'Conversor de colores', 'lab.color.pick': 'Elegir color', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'Generador de UUID', 'lab.uuid.new': 'Generar nuevo', 'lab.uuid.hint': 'UUID v4 vía Web Crypto — ideal para IDs de prueba y semillas de datos.',
  'lab.copy': 'Copiar', 'lab.copied': '¡Copiado!',
 },
 'fr': {
  'lab.title': 'Laboratoire de pratique',
  'lab.sub': 'Expérimentez, écrivez du code et testez vos idées dans un espace sûr — un éditeur CodeMirror avec aperçu en direct, un terminal Alpine Linux simulé et des outils du quotidien. Tout s’exécute dans votre navigateur : rien n’est envoyé au serveur.',
  'lab.tab.playground': 'Éditeur de code', 'lab.tab.terminal': 'Terminal Alpine', 'lab.tab.tools': 'Outils',
  'lab.run': 'Exécuter', 'lab.reset': 'Réinitialiser', 'lab.download': 'Télécharger .html', 'lab.autoRun': 'Exécution automatique',
  'lab.example': 'Exemple de départ', 'lab.preview': 'Aperçu', 'lab.pg.hint': 'Astuce : modifiez le code à gauche et voyez le résultat à droite en temps réel. Avec l’exécution automatique activée, inutile d’appuyer sur « Exécuter ».',
  'ex.welcome': 'Premier programme (salutation)', 'ex.counter': 'Compteur interactif', 'ex.clock': 'Horloge numérique',
  'lab.term.title': 'Terminal Alpine simulé', 'lab.term.input': 'Commande', 'lab.term.clear': 'Effacer',
  'lab.term.hint': 'Système de fichiers simulé en mémoire — essayez « help », « ls », « cat leiame.txt », « mkdir projetos » ou « neofetch ». Utilisez ↑/↓ pour parcourir l’historique.',
  'lab.json.title': 'Formateur JSON', 'lab.json.in': 'JSON d’entrée', 'lab.json.out': 'Résultat', 'lab.json.fmt': 'Formater', 'lab.json.min': 'Minifier',
  'lab.regex.title': 'Testeur d’expressions régulières', 'lab.regex.pat': 'Motif', 'lab.regex.flags': 'Drapeaux', 'lab.regex.txt': 'Texte de test', 'lab.regex.hits': 'Correspondances',
  'lab.b64.title': 'Encodeur Base64', 'lab.b64.in': 'Texte (ou Base64 — décodage automatique)', 'lab.b64.enc': 'Encodé', 'lab.b64.dec': 'Décodé',
  'lab.color.title': 'Convertisseur de couleurs', 'lab.color.pick': 'Choisir une couleur', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'Générateur d’UUID', 'lab.uuid.new': 'Générer un nouveau', 'lab.uuid.hint': 'UUID v4 via Web Crypto — idéal pour des IDs de test et des amorces de données.',
  'lab.copy': 'Copier', 'lab.copied': 'Copié !',
 },
 'de': {
  'lab.title': 'Übungslabor',
  'lab.sub': 'Experimentiere, schreibe Code und teste Ideen in einem sicheren Raum — ein CodeMirror-Editor mit Live-Vorschau, ein simuliertes Alpine-Linux-Terminal und Werkzeuge für den Alltag. Alles läuft im Browser: nichts wird an den Server gesendet.',
  'lab.tab.playground': 'Code-Editor', 'lab.tab.terminal': 'Alpine-Terminal', 'lab.tab.tools': 'Werkzeuge',
  'lab.run': 'Ausführen', 'lab.reset': 'Zurücksetzen', 'lab.download': '.html herunterladen', 'lab.autoRun': 'Auto-Ausführung',
  'lab.example': 'Startbeispiel', 'lab.preview': 'Vorschau', 'lab.pg.hint': 'Tipp: Bearbeite den Code links und sieh das Ergebnis rechts in Echtzeit. Mit eingeschalteter Auto-Ausführung musst du nie auf „Ausführen“ klicken.',
  'ex.welcome': 'Erstes Programm (Begrüßung)', 'ex.counter': 'Interaktiver Zähler', 'ex.clock': 'Digitale Uhr',
  'lab.term.title': 'Simuliertes Alpine-Terminal', 'lab.term.input': 'Befehl', 'lab.term.clear': 'Leeren',
  'lab.term.hint': 'In-Memory-Simulierte Dateisystem — probiere „help“, „ls“, „cat leiame.txt“, „mkdir projetos“ oder „neofetch“. Mit ↑/↓ durch die Historie blättern.',
  'lab.json.title': 'JSON-Formatierer', 'lab.json.in': 'JSON-Eingabe', 'lab.json.out': 'Ergebnis', 'lab.json.fmt': 'Formatieren', 'lab.json.min': 'Minimieren',
  'lab.regex.title': 'Regex-Tester', 'lab.regex.pat': 'Muster', 'lab.regex.flags': 'Flags', 'lab.regex.txt': 'Testtext', 'lab.regex.hits': 'Treffer',
  'lab.b64.title': 'Base64-Kodierer', 'lab.b64.in': 'Text (oder Base64 — wird automatisch dekodiert)', 'lab.b64.enc': 'Kodiert', 'lab.b64.dec': 'Dekodiert',
  'lab.color.title': 'Farbkonverter', 'lab.color.pick': 'Farbe wählen', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'UUID-Generator', 'lab.uuid.new': 'Neu generieren', 'lab.uuid.hint': 'UUID v4 über Web Crypto — gut für Test-IDs und Datensaat.',
  'lab.copy': 'Kopieren', 'lab.copied': 'Kopiert!',
 },
 'ar': {
  'lab.title': 'مختبر التدريب',
  'lab.sub': 'جرّب واكتب الشيفرات واختبر أفكارك في مساحة آمنة — محرر CodeMirror مع معاينة مباشرة، وطرفية Alpine Linux محاكاة، وأدوات يومية. كل شيء يعمل في متصفحك: لا يُرسل شيء إلى الخادم.',
  'lab.tab.playground': 'محرر الشيفرات', 'lab.tab.terminal': 'طرفية Alpine', 'lab.tab.tools': 'الأدوات',
  'lab.run': 'تشغيل', 'lab.reset': 'إعادة تعيين', 'lab.download': 'تنزيل .html', 'lab.autoRun': 'تشغيل تلقائي',
  'lab.example': 'مثال للبداية', 'lab.preview': 'معاينة', 'lab.pg.hint': 'نصيحة: عدّل الشيفرات على اليسار وشاهد النتيجة على اليمين مباشرة. مع التشغيل التلقائي لا تحتاج إلى الضغط على «تشغيل».',
  'ex.welcome': 'أول برنامج (تحية)', 'ex.counter': 'عدّاد تفاعلي', 'ex.clock': 'ساعة رقمية',
  'lab.term.title': 'طرفية Alpine محاكاة', 'lab.term.input': 'الأمر', 'lab.term.clear': 'مسح',
  'lab.term.hint': 'نظام ملفات محاكى في الذاكرة — جرّب «help» و«ls» و«cat leiame.txt» و«mkdir projetos» أو «neofetch». استخدم ↑/↓ للتنقل في السجل.',
  'lab.json.title': 'منسّق JSON', 'lab.json.in': 'JSON المُدخل', 'lab.json.out': 'النتيجة', 'lab.json.fmt': 'تنسيق', 'lab.json.min': 'ضغط',
  'lab.regex.title': 'اختبار التعابير النمطية', 'lab.regex.pat': 'النمط', 'lab.regex.flags': 'الأعلام', 'lab.regex.txt': 'نص الاختبار', 'lab.regex.hits': 'المطابقات',
  'lab.b64.title': 'مرمّز Base64', 'lab.b64.in': 'النص (أو Base64 — يُفك تلقائيًا)', 'lab.b64.enc': 'مرمّز', 'lab.b64.dec': 'مفكوك',
  'lab.color.title': 'محوّل الألوان', 'lab.color.pick': 'اختيار لون', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'مولّد UUID', 'lab.uuid.new': 'توليد جديد', 'lab.uuid.hint': 'UUID v4 عبر Web Crypto — مناسب لمعرّفات الاختبار وبذور البيانات.',
  'lab.copy': 'نسخ', 'lab.copied': 'تم النسخ!',
 },
 'sw': {
  'lab.title': 'Maabara ya mazoezi',
  'lab.sub': 'Fanya majaribio, andika misimbo na ujaribu mawazo katika eneo salama — mhariri wa CodeMirror na uhakiki wa papo hapo, terminali ya Alpine Linux iliyosimuliwa na zana za kila siku. Kila kitu hufanya kazi kwenye kivinjari chako: hakuna kinachotumwa kwa seva.',
  'lab.tab.playground': 'Mhariri wa misimbo', 'lab.tab.terminal': 'Terminali ya Alpine', 'lab.tab.tools': 'Zana',
  'lab.run': 'Endesha', 'lab.reset': 'Anza upya', 'lab.download': 'Pakua .html', 'lab.autoRun': 'Kuendesha kiotomatiki',
  'lab.example': 'Mfano wa mwanzo', 'lab.preview': 'Uhakiki', 'lab.pg.hint': 'Kidokezo: hariri misimbo kushoto na uone matokeo kulia papo hapo. Ukiwasha kuendesha kiotomatiki huhitaji kubofya «Endesha».',
  'ex.welcome': 'Programu ya kwanza (salamu)', 'ex.counter': 'Kipimaanga cha mwingiliano', 'ex.clock': 'Saa ya kidijitali',
  'lab.term.title': 'Terminali ya Alpine iliyosimuliwa', 'lab.term.input': 'Amri', 'lab.term.clear': 'Futa',
  'lab.term.hint': 'Mfumo wa faili uliosimuliwa kwenye kumbakumbu — jaribu «help», «ls», «cat leiame.txt», «mkdir projetos» au «neofetch». Tumia ↑/↓ kupitia historia.',
  'lab.json.title': 'Kipanga cha JSON', 'lab.json.in': 'JSON ya ingizo', 'lab.json.out': 'Matokeo', 'lab.json.fmt': 'Panga', 'lab.json.min': 'Vunda',
  'lab.regex.title': 'Kipima cha misemo ya kawaida', 'lab.regex.pat': 'Muundo', 'lab.regex.flags': 'Alama', 'lab.regex.txt': 'Maandishi ya jaribio', 'lab.regex.hits': 'Milinganisho',
  'lab.b64.title': 'Kisimbaji cha Base64', 'lab.b64.in': 'Maandishi (au Base64 — hutafsiriwa kiotomatiki)', 'lab.b64.enc': 'Yaliyosimbwa', 'lab.b64.dec': 'Yaliyotafsiriwa',
  'lab.color.title': 'Kibadilishaji cha rangi', 'lab.color.pick': 'Chagua rangi', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'Kizalishi cha UUID', 'lab.uuid.new': 'Zalisha mpya', 'lab.uuid.hint': 'UUID v4 kupitia Web Crypto — nzuri kwa vitambulisho vya majaribio.',
  'lab.copy': 'Nakili', 'lab.copied': 'Imenakiliwa!',
 },
 'zh': {
  'lab.title': '实践实验室',
  'lab.sub': '在一个安全的空间里实验、编写代码并测试想法 —— 带实时预览的 CodeMirror 编辑器、模拟的 Alpine Linux 终端以及日常工具。一切都在浏览器中运行：不会向服务器发送任何内容。',
  'lab.tab.playground': '代码编辑器', 'lab.tab.terminal': 'Alpine 终端', 'lab.tab.tools': '工具',
  'lab.run': '运行', 'lab.reset': '重置', 'lab.download': '下载 .html', 'lab.autoRun': '自动运行',
  'lab.example': '入门示例', 'lab.preview': '预览', 'lab.pg.hint': '提示：在左侧编辑代码，实时查看右侧结果。开启自动运行后无需点击「运行」。',
  'ex.welcome': '第一个程序（打招呼）', 'ex.counter': '互动计数器', 'ex.clock': '数字时钟',
  'lab.term.title': '模拟的 Alpine 终端', 'lab.term.input': '命令', 'lab.term.clear': '清空',
  'lab.term.hint': '内存中模拟的文件系统 —— 试试「help」、「ls」、「cat leiame.txt」、「mkdir projetos」或「neofetch」。使用 ↑/↓ 浏览历史。',
  'lab.json.title': 'JSON 格式化器', 'lab.json.in': 'JSON 输入', 'lab.json.out': '结果', 'lab.json.fmt': '格式化', 'lab.json.min': '压缩',
  'lab.regex.title': '正则表达式测试器', 'lab.regex.pat': '模式', 'lab.regex.flags': '标志', 'lab.regex.txt': '测试文本', 'lab.regex.hits': '匹配数',
  'lab.b64.title': 'Base64 编码器', 'lab.b64.in': '文本（或 Base64 —— 自动解码）', 'lab.b64.enc': '已编码', 'lab.b64.dec': '已解码',
  'lab.color.title': '颜色转换器', 'lab.color.pick': '选择颜色', 'lab.color.hex': 'HEX',
  'lab.uuid.title': 'UUID 生成器', 'lab.uuid.new': '生成新的', 'lab.uuid.hint': '通过 Web Crypto 生成 UUID v4 —— 适合测试 ID 与数据种子。',
  'lab.copy': '复制', 'lab.copied': '已复制！',
 },
}

for lang, pairs in K.items():
    p = D / f'dict-{lang}.ts'
    s = p.read_text()
    # 1) n.lab junto de n.tools
    anchor = s.index("'n.tools': ")
    line_end = s.index('\n', anchor)
    s = s[:line_end] + f", 'n.lab': '{NAV[lang]}'" + s[line_end:]
    # 2) lab.* + ex.* depois de 'h.ctaTitle...' (fim da linha)
    a2 = s.index("'h.ctaTitle': ")
    le2 = s.index('\n', a2)
    block = ', '.join(f"'{k}': {v!r}" for k, v in pairs.items())
    s = s[:le2] + '\n  ' + block + ',' + s[le2:]
    # 3) h.eyebrow antes de h.ctaTitle
    a3 = s.index("'h.ctaTitle': ")
    s = s[:a3] + f"'h.eyebrow': {EYEBROW[lang]!r}, " + s[a3:]
    p.write_text(s)
    print('OK', lang)
