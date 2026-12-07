#!/usr/bin/env python3
# Carsai LMS — v2.176 (ET): injeta as chaves novas do Laboratório (Python, Base
# de Dados, catálogo de ferramentas /tools-style, editor compacto) nas 8 línguas.
import re, sys

LANGS = {
    'pt': 'src/lib/i18n/dict-pt.ts',
    'en': 'src/lib/i18n/dict-en.ts',
    'es': 'src/lib/i18n/dict-es.ts',
    'fr': 'src/lib/i18n/dict-fr.ts',
    'de': 'src/lib/i18n/dict-de.ts',
    'ar': 'src/lib/i18n/dict-ar.ts',
    'sw': 'src/lib/i18n/dict-sw.ts',
    'zh': 'src/lib/i18n/dict-zh.ts',
}

# chave → { língua → texto }
K = {
    'lab.ed.view': {
        'pt': 'Ver', 'en': 'View', 'es': 'Ver', 'fr': 'Voir', 'de': 'Ansicht',
        'ar': 'عرض', 'sw': 'Angalia', 'zh': '视图',
    },
    'lab.ed.code': {
        'pt': 'Editor', 'en': 'Editor', 'es': 'Editor', 'fr': 'Éditeur', 'de': 'Editor',
        'ar': 'المحرر', 'sw': 'Kihariri', 'zh': '编辑器',
    },
    'lab.area.python.name': {
        'pt': 'Python', 'en': 'Python', 'es': 'Python', 'fr': 'Python', 'de': 'Python',
        'ar': 'Python', 'sw': 'Python', 'zh': 'Python',
    },
    'lab.area.python.desc': {
        'pt': 'Editor Python com autocompletar e snippets — na app, corre Python REAL com «apk add python3» no terminal Alpine (fica guardado no dispositivo).',
        'en': 'Python editor with autocomplete and snippets — in the app, run REAL Python with «apk add python3» in the Alpine terminal (saved on your device).',
        'es': 'Editor de Python con autocompletado y snippets — en la app, ejecuta Python REAL con «apk add python3» en la terminal Alpine (se guarda en el dispositivo).',
        'fr': 'Éditeur Python avec autocomplétion et snippets — dans l\'app, exécute du VRAI Python avec « apk add python3 » dans le terminal Alpine (enregistré sur l\'appareil).',
        'de': 'Python-Editor mit Autovervollständigung und Snippets — in der App läuft ECHTES Python per «apk add python3» im Alpine-Terminal (auf dem Gerät gespeichert).',
        'ar': 'محرر بايثون مع الإكمال التلقائي والمقاطع — داخل التطبيق، شغّل بايثون حقيقية عبر «apk add python3» في طرفية Alpine (تُحفظ على الجهاز).',
        'sw': 'Kihariri cha Python na ukamilishi wa kiotomatiki na vipande — ndani ya app, endesha Python HALISI kwa «apk add python3» kwenye terminali ya Alpine (inahifadhiwa kwenye kifaa).',
        'zh': 'Python 编辑器，带自动补全与代码片段 — 在应用内通过 Alpine 终端运行「apk add python3」即可使用真正的 Python（保存在设备上）。',
    },
    'lab.area.db.name': {
        'pt': 'Base de Dados', 'en': 'Databases', 'es': 'Bases de datos', 'fr': 'Bases de données',
        'de': 'Datenbanken', 'ar': 'قواعد البيانات', 'sw': 'Hifadhidata', 'zh': '数据库',
    },
    'lab.area.db.desc': {
        'pt': 'SQL num motor leve do próprio laboratório (miniSQL, 0 download) — na app, SQLite real com «apk add sqlite» no terminal Alpine.',
        'en': 'SQL on a light engine built into the Lab (miniSQL, 0 download) — in the app, real SQLite via «apk add sqlite» in the Alpine terminal.',
        'es': 'SQL sobre un motor ligero del propio laboratorio (miniSQL, 0 descargas) — en la app, SQLite real con «apk add sqlite» en la terminal Alpine.',
        'fr': 'SQL sur un moteur léger du laboratoire (miniSQL, 0 téléchargement) — dans l\'app, du vrai SQLite via « apk add sqlite » dans le terminal Alpine.',
        'de': 'SQL mit einer leichten eigenen Engine des Labors (miniSQL, 0 Download) — in der App echtes SQLite per «apk add sqlite» im Alpine-Terminal.',
        'ar': 'SQL بمحرك خفيف داخل المختبر نفسه (miniSQL، تنزيل 0) — داخل التطبيق، SQLite حقيقية عبر «apk add sqlite» في طرفية Alpine.',
        'sw': 'SQL kwa injini nyepesi ya ndani ya Maabara (miniSQL, kupakua 0) — ndani ya app, SQLite halisi kwa «apk add sqlite» kwenye terminali ya Alpine.',
        'zh': '使用实验室自带的轻量 SQL 引擎（miniSQL，0 下载）— 应用内可通过 Alpine 终端「apk add sqlite」获得真正的 SQLite。',
    },
    'lab.py.download': {
        'pt': 'Descarregar .py', 'en': 'Download .py', 'es': 'Descargar .py', 'fr': 'Télécharger .py',
        'de': '.py herunterladen', 'ar': 'تنزيل .py', 'sw': 'Pakua .py', 'zh': '下载 .py',
    },
    'lab.py.output': {
        'pt': 'Saída do Python', 'en': 'Python output', 'es': 'Salida de Python', 'fr': 'Sortie Python',
        'de': 'Python-Ausgabe', 'ar': 'مخرجات بايثون', 'sw': 'Matokeo ya Python', 'zh': 'Python 输出',
    },
    'lab.py.webNote': {
        'pt': 'O Python real (dezenas de MB) corre dentro da app: instala o terminal Alpine real, toca em «Instalar Python» e o apk descarrega o runtime para o dispositivo — fica guardado e disponível offline. Aqui no navegador podes escrever, copiar e descarregar o teu .py.',
        'en': 'Real Python (tens of MB) runs inside the app: install the real Alpine terminal, tap «Install Python» and apk downloads the runtime to your device — saved and available offline. In the browser you can write, copy and download your .py.',
        'es': 'El Python real (decenas de MB) corre dentro de la app: instala la terminal Alpine real, toca «Instalar Python» y apk descarga el runtime al dispositivo — queda guardado y disponible sin conexión. En el navegador puedes escribir, copiar y descargar tu .py.',
        'fr': 'Le vrai Python (dizaines de Mo) tourne dans l\'app : installe le terminal Alpine réel, touche « Installer Python » et apk télécharge le runtime sur l\'appareil — enregistré et disponible hors ligne. Dans le navigateur, tu peux écrire, copier et télécharger ton .py.',
        'de': 'Echtes Python (zig MB) läuft in der App: installiere das echte Alpine-Terminal, tippe auf «Python installieren» und apk lädt die Runtime aufs Gerät — gespeichert und offline verfügbar. Im Browser kannst du dein .py schreiben, kopieren und herunterladen.',
        'ar': 'بايثون الحقيقية (عشرات الميغابايت) تعمل داخل التطبيق: ثبّت طرفية Alpine الحقيقية، ثم اضغط «تثبيت بايثون» وسيُنزّل apk بيئة التشغيل إلى الجهاز — تُحفظ وتتاح دون اتصال. في المتصفح يمكنك كتابة ملف .py ونسخه وتنزيله.',
        'sw': 'Python halisi (Mabiti kumi kadhaa) hufanya kazi ndani ya app: sakinisha terminali halisi ya Alpine, gusa «Sakinisha Python» na apk itapakua runtime kwenye kifaa — inahifadhiwa na inapatikana bila mtandao. Kwenye kivinjari unaweza kuandika, kunakili na kupakua .py yako.',
        'zh': '真正的 Python（数十 MB）在应用内运行：安装真实的 Alpine 终端，点按「安装 Python」，apk 会把运行时下载到设备——保存后可离线使用。在浏览器中你可以编写、复制并下载 .py 文件。',
    },
    'lab.py.installDesc': {
        'pt': 'Instala primeiro o Alpine real (um clique, ~4 MB) — depois «Instalar Python» descarrega o runtime para o dispositivo.',
        'en': 'First install the real Alpine (one tap, ~4 MB) — then «Install Python» downloads the runtime to your device.',
        'es': 'Primero instala el Alpine real (un toque, ~4 MB) — luego «Instalar Python» descarga el runtime al dispositivo.',
        'fr': 'Installe d\'abord le vrai Alpine (une touche, ~4 Mo) — puis « Installer Python » télécharge le runtime sur l\'appareil.',
        'de': 'Installiere zuerst das echte Alpine (ein Tipp, ~4 MB) — danach lädt «Python installieren» die Runtime aufs Gerät.',
        'ar': 'ثبّت Alpine الحقيقية أولاً (نقرة واحدة، ~4 ميغابايت) — ثم «تثبيت بايثون» يُنزّل بيئة التشغيل إلى الجهاز.',
        'sw': 'Kwanza sakinisha Alpine halisi (gusa moja, ~4 MB) — kisha «Sakinisha Python» itapakua runtime kwenye kifaa.',
        'zh': '先安装真实的 Alpine（一键，约 4 MB）— 然后点「安装 Python」把运行时下载到设备。',
    },
    'lab.py.installPy': {
        'pt': 'Instalar Python (apk add python3)', 'en': 'Install Python (apk add python3)',
        'es': 'Instalar Python (apk add python3)', 'fr': 'Installer Python (apk add python3)',
        'de': 'Python installieren (apk add python3)', 'ar': 'تثبيت بايثون (apk add python3)',
        'sw': 'Sakinisha Python (apk add python3)', 'zh': '安装 Python (apk add python3)',
    },
    'lab.py.runScript': {
        'pt': 'Executar script', 'en': 'Run script', 'es': 'Ejecutar script', 'fr': 'Exécuter le script',
        'de': 'Skript ausführen', 'ar': 'تشغيل السكربت', 'sw': 'Endesha script', 'zh': '运行脚本',
    },
    'lab.py.hint': {
        'pt': 'Escreve Python com autocompletar e snippets (escreve «def», «for», «class»…). «Executar script» só existe dentro da app — é lá que o Python real corre, guardado no dispositivo.',
        'en': 'Write Python with autocomplete and snippets (type «def», «for», «class»…). «Run script» only exists inside the app — that\'s where real Python runs, saved on the device.',
        'es': 'Escribe Python con autocompletado y snippets (escribe «def», «for», «class»…). «Ejecutar script» solo existe dentro de la app — ahí corre el Python real, guardado en el dispositivo.',
        'fr': 'Écris du Python avec autocomplétion et snippets (tape « def », « for », « class »…). « Exécuter le script » n\'existe que dans l\'app — c\'est là que tourne le vrai Python, enregistré sur l\'appareil.',
        'de': 'Schreibe Python mit Autovervollständigung und Snippets (tippe «def», «for», «class»…). «Skript ausführen» gibt es nur in der App — dort läuft echtes Python, auf dem Gerät gespeichert.',
        'ar': 'اكتب بايثون مع الإكمال التلقائي والمقاطع (اكتب «def»، «for»، «class»…). «تشغيل السكربت» موجود داخل التطبيق فقط — هناك تعمل بايثون الحقيقية، محفوظة على الجهاز.',
        'sw': 'Andika Python na ukamilishi na vipande (andika «def», «for», «class»…). «Endesha script» ipo ndani ya app tu — hapo Python halisi inaendeshwa, imehifadhiwa kwenye kifaa.',
        'zh': '编写 Python，享受自动补全与代码片段（输入「def」「for」「class」…）。「运行脚本」仅存在于应用内——真正的 Python 在那里运行并保存在设备上。',
    },
    'lab.py.runningHint': {
        'pt': 'Sessão activa — a saída do python3 chega aqui em directo.',
        'en': 'Session running — python3 output streams here live.',
        'es': 'Sesión activa — la salida de python3 llega aquí en directo.',
        'fr': 'Session active — la sortie de python3 arrive ici en direct.',
        'de': 'Sitzung läuft — die Ausgabe von python3 kommt hier live an.',
        'ar': 'الجلسة نشطة — تصل مخرجات python3 هنا مباشرة.',
        'sw': 'Kipindi kikiwa hai — matokeo ya python3 yanafika hapa moja kwa moja.',
        'zh': '会话运行中——python3 输出实时显示在这里。',
    },
    'lab.py.stoppedHint': {
        'pt': 'Sessão parada — toca em «Executar script» para ligar e correr.',
        'en': 'Session stopped — tap «Run script» to start and run.',
        'es': 'Sesión parada — toca «Ejecutar script» para iniciar y correr.',
        'fr': 'Session arrêtée — touche « Exécuter le script » pour démarrer et exécuter.',
        'de': 'Sitzung gestoppt — tippe auf «Skript ausführen», um zu starten und zu laufen.',
        'ar': 'الجلسة متوقفة — اضغط «تشغيل السكربت» للتشغيل والتنفيذ.',
        'sw': 'Kipindi kimesimama — gusa «Endesha script» kuanza na kuendesha.',
        'zh': '会话已停止——点按「运行脚本」即可启动并运行。',
    },
    'lab.db.reset': {
        'pt': 'Reiniciar base de dados', 'en': 'Reset database', 'es': 'Reiniciar base de datos',
        'fr': 'Réinitialiser la base', 'de': 'Datenbank zurücksetzen', 'ar': 'إعادة تعيين قاعدة البيانات',
        'sw': 'Anzisha upya hifadhidata', 'zh': '重置数据库',
    },
    'lab.db.download': {
        'pt': 'Descarregar .sql', 'en': 'Download .sql', 'es': 'Descargar .sql', 'fr': 'Télécharger .sql',
        'de': '.sql herunterladen', 'ar': 'تنزيل .sql', 'sw': 'Pakua .sql', 'zh': '下载 .sql',
    },
    'lab.db.output': {
        'pt': 'Resultados', 'en': 'Results', 'es': 'Resultados', 'fr': 'Résultats',
        'de': 'Ergebnisse', 'ar': 'النتائج', 'sw': 'Matokeo', 'zh': '结果',
    },
    'lab.db.hint': {
        'pt': 'miniSQL: CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — erros a vermelho. Ctrl+Enter executa.',
        'en': 'miniSQL: CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — errors in red. Ctrl+Enter runs.',
        'es': 'miniSQL: CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — errores en rojo. Ctrl+Enter ejecuta.',
        'fr': 'miniSQL : CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — erreurs en rouge. Ctrl+Entrée exécute.',
        'de': 'miniSQL: CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — Fehler rot. Strg+Enter führt aus.',
        'ar': 'miniSQL: CREATE، INSERT، SELECT (WHERE، ORDER BY، LIMIT)، UPDATE، DELETE، DROP — الأخطاء بالأحمر. Ctrl+Enter للتشغيل.',
        'sw': 'miniSQL: CREATE, INSERT, SELECT (WHERE, ORDER BY, LIMIT), UPDATE, DELETE, DROP — makosa kwa nyekundu. Ctrl+Enter huendesha.',
        'zh': 'miniSQL：CREATE、INSERT、SELECT（WHERE、ORDER BY、LIMIT）、UPDATE、DELETE、DROP——错误以红色显示。Ctrl+Enter 运行。',
    },
    'lab.db.appNote': {
        'pt': 'SQLite REAL na app: no terminal Alpine real corre «apk add sqlite» — o pacote descarrega dentro da app e fica guardado no dispositivo.',
        'en': 'REAL SQLite in the app: in the real Alpine terminal run «apk add sqlite» — the package downloads inside the app and is saved on your device.',
        'es': 'SQLite REAL en la app: en la terminal Alpine real ejecuta «apk add sqlite» — el paquete se descarga dentro de la app y se guarda en el dispositivo.',
        'fr': 'VRAI SQLite dans l\'app : dans le terminal Alpine réel, lance « apk add sqlite » — le paquet se télécharge dans l\'app et reste sur l\'appareil.',
        'de': 'ECHTES SQLite in der App: im echten Alpine-Terminal «apk add sqlite» ausführen — das Paket lädt in der App herunter und bleibt auf dem Gerät.',
        'ar': 'SQLite حقيقية داخل التطبيق: في طرفية Alpine الحقيقية شغّل «apk add sqlite» — تُنزّل الحزمة داخل التطبيق وتُحفظ على الجهاز.',
        'sw': 'SQLite HALISI ndani ya app: kwenye terminali halisi ya Alpine endesha «apk add sqlite» — kifurushi kitapakuliwa ndani ya app na kuhifadhiwa kwenye kifaa.',
        'zh': '应用内的真正 SQLite：在真实 Alpine 终端中运行「apk add sqlite」——软件包会在应用内下载并保存到设备。',
    },
    'ex.py.soma': {
        'pt': 'Funções e listas', 'en': 'Functions and lists', 'es': 'Funciones y listas',
        'fr': 'Fonctions et listes', 'de': 'Funktionen und Listen', 'ar': 'الدوال والقوائم',
        'sw': 'Funktioni na orodha', 'zh': '函数与列表',
    },
    'ex.py.loop': {
        'pt': 'Ciclos: FizzBuzz', 'en': 'Loops: FizzBuzz', 'es': 'Bucles: FizzBuzz',
        'fr': 'Boucles : FizzBuzz', 'de': 'Schleifen: FizzBuzz', 'ar': 'الحلقات: FizzBuzz',
        'sw': 'Mizunguko: FizzBuzz', 'zh': '循环：FizzBuzz',
    },
    'ex.py.class': {
        'pt': 'Classes em Python', 'en': 'Classes in Python', 'es': 'Clases en Python',
        'fr': 'Classes en Python', 'de': 'Klassen in Python', 'ar': 'الفئات في بايثون',
        'sw': 'Madarasa katika Python', 'zh': 'Python 类',
    },
    'ex.sql.basics': {
        'pt': 'SELECT básico', 'en': 'Basic SELECT', 'es': 'SELECT básico',
        'fr': 'SELECT de base', 'de': 'Einfaches SELECT', 'ar': 'SELECT أساسي',
        'sw': 'SELECT ya kawaida', 'zh': '基础 SELECT',
    },
    'ex.sql.where': {
        'pt': 'Filtrar com WHERE', 'en': 'Filtering with WHERE', 'es': 'Filtrar con WHERE',
        'fr': 'Filtrer avec WHERE', 'de': 'Filtern mit WHERE', 'ar': 'التصفية بـ WHERE',
        'sw': 'Kuchuja kwa WHERE', 'zh': '用 WHERE 筛选',
    },
    'ex.sql.crud': {
        'pt': 'INSERT, UPDATE e DELETE', 'en': 'INSERT, UPDATE and DELETE', 'es': 'INSERT, UPDATE y DELETE',
        'fr': 'INSERT, UPDATE et DELETE', 'de': 'INSERT, UPDATE und DELETE', 'ar': 'INSERT وUPDATE وDELETE',
        'sw': 'INSERT, UPDATE na DELETE', 'zh': 'INSERT、UPDATE 与 DELETE',
    },
    'lab.json.desc': {
        'pt': 'Formata, minifica e valida JSON num clique.', 'en': 'Format, minify and validate JSON in one click.',
        'es': 'Formatea, minifica y valida JSON en un clic.', 'fr': 'Formate, minifie et valide le JSON en un clic.',
        'de': 'JSON mit einem Klick formatieren, minimieren und prüfen.', 'ar': 'نسّق وصغّر وتحقق من JSON بنقرة واحدة.',
        'sw': 'Panga, punguza na thibitisha JSON kwa mbofyo mmoja.', 'zh': '一键格式化、压缩并校验 JSON。',
    },
    'lab.b64.desc': {
        'pt': 'Codifica e descodifica Base64 com acentos e emoji seguros.', 'en': 'Encode and decode Base64 with safe accents and emoji.',
        'es': 'Codifica y decodifica Base64 con acentos y emoji seguros.', 'fr': 'Encode et décode du Base64 avec accents et emoji sûrs.',
        'de': 'Base64 kodieren und dekodieren — sicher mit Akzenten und Emoji.', 'ar': 'ترميز وفك Base64 بأمان مع الحروف والرموز التعبيرية.',
        'sw': 'Kodisha na kukodua Base64 kwa usalama wa sauti na emoji.', 'zh': '安全地编解码 Base64（支持重音符号与表情）。',
    },
    'lab.uuid.desc': {
        'pt': 'Gera identificadores únicos (UUID v4) para testes.', 'en': 'Generate unique identifiers (UUID v4) for tests.',
        'es': 'Genera identificadores únicos (UUID v4) para pruebas.', 'fr': 'Génère des identifiants uniques (UUID v4) pour les tests.',
        'de': 'Eindeutige Kennungen (UUID v4) für Tests erzeugen.', 'ar': 'توليد معرّفات فريدة (UUID v4) للاختبارات.',
        'sw': 'Tengeneza vitambulishi vya kipekee (UUID v4) kwa majaribio.', 'zh': '生成用于测试的唯一标识符（UUID v4）。',
    },
    'lab.regex.desc': {
        'pt': 'Testa expressões regulares em texto real, ao vivo.', 'en': 'Test regular expressions on real text, live.',
        'es': 'Prueba expresiones regulares sobre texto real, en vivo.', 'fr': 'Teste des expressions régulières sur du vrai texte, en direct.',
        'de': 'Reguläre Ausdrücke an echtem Text live testen.', 'ar': 'اختبر التعبيرات النمطية على نص حقيقي مباشرة.',
        'sw': 'Jaribu misema ya kawaida kwenye maandishi halisi, papo hapo.', 'zh': '在真实文本上实时测试正则表达式。',
    },
    'lab.color.desc': {
        'pt': 'Converte HEX, RGB, HSL e vê a cor ao vivo.', 'en': 'Convert HEX, RGB, HSL and see the color live.',
        'es': 'Convierte HEX, RGB, HSL y ve el color en vivo.', 'fr': 'Convertis HEX, RGB, HSL et vois la couleur en direct.',
        'de': 'HEX, RGB, HSL umrechnen und die Farbe live sehen.', 'ar': 'حوّل HEX وRGB وHSL وشاهد اللون مباشرة.',
        'sw': 'Badilisha HEX, RGB, HSL na uone rangi papo hapo.', 'zh': '转换 HEX、RGB、HSL 并实时预览颜色。',
    },
    'lab.tool.hash': {
        'pt': 'Hashes SHA', 'en': 'SHA hashes', 'es': 'Hashes SHA', 'fr': 'Hachage SHA',
        'de': 'SHA-Prüfsummen', 'ar': 'هاشات SHA', 'sw': 'Hashi za SHA', 'zh': 'SHA 哈希',
    },
    'lab.tool.hashDesc': {
        'pt': 'SHA-1/256/384/512 com WebCrypto — hashes de senhas e ficheiros, ao vivo.',
        'en': 'SHA-1/256/384/512 via WebCrypto — live hashes for passwords and files.',
        'es': 'SHA-1/256/384/512 con WebCrypto — hashes de contraseñas y archivos, en vivo.',
        'fr': 'SHA-1/256/384/512 via WebCrypto — hachages en direct de mots de passe et fichiers.',
        'de': 'SHA-1/256/384/512 mit WebCrypto — Live-Hashes für Passwörter und Dateien.',
        'ar': 'SHA-1/256/384/512 عبر WebCrypto — هاشات مباشرة لكلمات السر والملفات.',
        'sw': 'SHA-1/256/384/512 kwa WebCrypto — hashi za papo hapo kwa maneno ya siri na faili.',
        'zh': '通过 WebCrypto 计算 SHA-1/256/384/512——实时生成密码与文件的哈希。',
    },
    'lab.tool.jwt': {
        'pt': 'Decodificador JWT', 'en': 'JWT decoder', 'es': 'Decodificador JWT', 'fr': 'Décodeur JWT',
        'de': 'JWT-Dekodierer', 'ar': 'فك ترميز JWT', 'sw': 'Kikodishi cha JWT', 'zh': 'JWT 解码器',
    },
    'lab.tool.jwtDesc': {
        'pt': 'Lê o header e o payload de um JWT e mostra o exp em data legível.',
        'en': 'Reads a JWT header and payload and shows exp as a readable date.',
        'es': 'Lee el header y el payload de un JWT y muestra exp como fecha legible.',
        'fr': 'Lit le header et le payload d\'un JWT et affiche exp en date lisible.',
        'de': 'Liest Header und Payload eines JWT und zeigt exp als lesbares Datum.',
        'ar': 'يقرأ ترويسة JWT وحمولته ويعرض exp بتاريخ مقروء.',
        'sw': 'Husoma header na payload ya JWT na kuonyesha exp kama tarehe inayosomeka.',
        'zh': '读取 JWT 的 header 与 payload，并把 exp 显示为可读日期。',
    },
    'lab.tool.url': {
        'pt': 'URL encode/decode', 'en': 'URL encode/decode', 'es': 'Codificar/decodificar URL',
        'fr': 'Encodage/décodage d\'URL', 'de': 'URL kodieren/dekodieren', 'ar': 'ترميز/فك روابط URL',
        'sw': 'Kodisha/kukodua URL', 'zh': 'URL 编解码',
    },
    'lab.tool.urlDesc': {
        'pt': 'Prepara texto para URLs (query strings) e descodifica links estranhos.',
        'en': 'Prepares text for URLs (query strings) and decodes odd links.',
        'es': 'Prepara texto para URLs (query strings) y decodifica enlaces raros.',
        'fr': 'Prépare du texte pour les URL (query strings) et décode les liens étranges.',
        'de': 'Bereitet Text für URLs (Query-Strings) vor und dekodiert seltsame Links.',
        'ar': 'يجهّز النص للروابط (سلاسل الاستعلام) ويفك الروابط الغريبة.',
        'sw': 'Huandalisha maandishi kwa URL (mistari ya maswali) na kukodua viungo vyenye shida.',
        'zh': '为 URL（查询字符串）准备文本，并解码异常链接。',
    },
    'lab.tool.entities': {
        'pt': 'Entidades HTML', 'en': 'HTML entities', 'es': 'Entidades HTML', 'fr': 'Entités HTML',
        'de': 'HTML-Entitäten', 'ar': 'كيانات HTML', 'sw': 'HTML entities', 'zh': 'HTML 实体',
    },
    'lab.tool.entitiesDesc': {
        'pt': 'Transforma <, > e & em entidades para mostrar código como texto.',
        'en': 'Turns <, > and & into entities so code shows as text.',
        'es': 'Convierte <, > y & en entidades para mostrar código como texto.',
        'fr': 'Transforme <, > et & en entités pour afficher du code en texte.',
        'de': 'Wandelt <, > und & in Entitäten, damit Code als Text erscheint.',
        'ar': 'يحوّل < و> و& إلى كيانات لعرض الشيفرة كنص.',
        'sw': 'Hubadilisha <, > na & kuwa vyombo ili msimbo uonekane kama maandishi.',
        'zh': '把 <、> 和 & 转为实体，让代码以文本显示。',
    },
    'lab.tool.diff': {
        'pt': 'Comparador (diff)', 'en': 'Diff checker', 'es': 'Comparador (diff)', 'fr': 'Comparateur (diff)',
        'de': 'Diff-Vergleicher', 'ar': 'مقارن (diff)', 'sw': 'Kikaguzi cha tofauti', 'zh': '文本对比（diff）',
    },
    'lab.tool.diffDesc': {
        'pt': 'Compara dois textos linha a linha e marca o que mudou (+ e −).',
        'en': 'Compares two texts line by line and marks what changed (+ and −).',
        'es': 'Compara dos textos línea a línea y marca lo que cambió (+ y −).',
        'fr': 'Compare deux textes ligne par ligne et marque ce qui a changé (+ et −).',
        'de': 'Vergleicht zwei Texte zeilenweise und markiert Änderungen (+ und −).',
        'ar': 'يقارن نصين سطراً بسطر ويحدد ما تغيّر (+ و−).',
        'sw': 'Hulinganisha maandishi mawili mstari kwa mstari na kuweka alama yaliyobadilika (+ na −).',
        'zh': '逐行比较两段文本并标出差异（+ 与 −）。',
    },
    'lab.tool.csvjson': {
        'pt': 'CSV ⇄ JSON', 'en': 'CSV ⇄ JSON', 'es': 'CSV ⇄ JSON', 'fr': 'CSV ⇄ JSON',
        'de': 'CSV ⇄ JSON', 'ar': 'CSV ⇄ JSON', 'sw': 'CSV ⇄ JSON', 'zh': 'CSV ⇄ JSON',
    },
    'lab.tool.csvjsonDesc': {
        'pt': 'Converte tabelas CSV em JSON e o contrário, com aspas seguras.',
        'en': 'Converts CSV tables to JSON and back, with safe quoting.',
        'es': 'Convierte tablas CSV a JSON y al revés, con comillas seguras.',
        'fr': 'Convertit des tableaux CSV en JSON et l\'inverse, avec guillemets sûrs.',
        'de': 'Wandelt CSV-Tabellen in JSON um und zurück, mit sicherer Anführung.',
        'ar': 'يحوّل جداول CSV إلى JSON والعكس، بعلامات اقتباس آمنة.',
        'sw': 'Hubadilisha majedwali ya CSV kuwa JSON na kinyume, kwa alama za nukuu salama.',
        'zh': '在 CSV 表格与 JSON 之间互转，安全处理引号。',
    },
    'lab.tool.time': {
        'pt': 'Timestamp', 'en': 'Timestamp', 'es': 'Marca de tiempo', 'fr': 'Horodatage',
        'de': 'Zeitstempel', 'ar': 'طابع زمني', 'sw': 'Muhuri wa wakati', 'zh': '时间戳',
    },
    'lab.tool.timeDesc': {
        'pt': 'Converte unix (segundos ou ms) em datas legíveis — e o contrário.',
        'en': 'Converts unix (seconds or ms) into readable dates — and back.',
        'es': 'Convierte unix (segundos o ms) en fechas legibles — y al revés.',
        'fr': 'Convertit unix (secondes ou ms) en dates lisibles — et l\'inverse.',
        'de': 'Rechnet Unix (Sekunden oder ms) in lesbare Daten um — und zurück.',
        'ar': 'يحوّل يونكس (ثوانٍ أو ميلي ثانية) إلى تواريخ مقروءة — والعكس.',
        'sw': 'Hubadilisha unix (sekunde au ms) kuwa tarehe zinazosomeka — na kinyume.',
        'zh': '将 Unix 时间戳（秒或毫秒）转换为可读日期——反之亦然。',
    },
    'lab.tool.case': {
        'pt': 'Caixas de texto', 'en': 'Text cases', 'es': 'Cajas de texto', 'fr': 'Casses de texte',
        'de': 'Textschreibweisen', 'ar': 'حالات النص', 'sw': 'Hali za maandishi', 'zh': '文本大小写',
    },
    'lab.tool.caseDesc': {
        'pt': 'UPPER, lower, Title, camelCase, snake_case e kebab-case num clique.',
        'en': 'UPPER, lower, Title, camelCase, snake_case and kebab-case in one click.',
        'es': 'UPPER, lower, Title, camelCase, snake_case y kebab-case en un clic.',
        'fr': 'UPPER, lower, Title, camelCase, snake_case et kebab-case en un clic.',
        'de': 'UPPER, lower, Title, camelCase, snake_case und kebab-case mit einem Klick.',
        'ar': 'UPPER وlower وTitle وcamelCase وsnake_case وkebab-case بنقرة واحدة.',
        'sw': 'UPPER, lower, Title, camelCase, snake_case na kebab-case kwa mbofyo mmoja.',
        'zh': '一键转换 UPPER、lower、Title、camelCase、snake_case 与 kebab-case。',
    },
    'lab.tool.enc': {
        'pt': 'Codificar', 'en': 'Encode', 'es': 'Codificar', 'fr': 'Encoder',
        'de': 'Kodieren', 'ar': 'ترميز', 'sw': 'Kodisha', 'zh': '编码',
    },
    'lab.tool.dec': {
        'pt': 'Descodificar', 'en': 'Decode', 'es': 'Decodificar', 'fr': 'Décoder',
        'de': 'Dekodieren', 'ar': 'فك الترميز', 'sw': 'Kodua', 'zh': '解码',
    },
    'lab.tool.now': {
        'pt': 'Agora', 'en': 'Now', 'es': 'Ahora', 'fr': 'Maintenant',
        'de': 'Jetzt', 'ar': 'الآن', 'sw': 'Sasa', 'zh': '现在',
    },
    'lab.tools.all': {
        'pt': 'Todas as ferramentas', 'en': 'All tools', 'es': 'Todas las herramientas',
        'fr': 'Tous les outils', 'de': 'Alle Werkzeuge', 'ar': 'كل الأدوات',
        'sw': 'Zana zote', 'zh': '全部工具',
    },
}

ANCHOR = "'lab.tools.g.design':"

def js_str(s: str) -> str:
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

def main():
    fail = 0
    for lang, path in LANGS.items():
        with open(path, encoding='utf-8') as f:
            src = f.read()
        if ANCHOR not in src:
            print(f'ERRO: âncora não encontrada em {path}'); fail += 1; continue
        # já injetado? (idempotente)
        if "'lab.area.python.name':" in src:
            print(f'· {lang}: chaves já presentes — salto'); continue
        missing = [k for k in K if lang not in K[k]]
        if missing:
            print(f'ERRO: {lang} sem tradução para {missing}'); fail += 1; continue
        chunk = ',\n  '.join(f"{js_str(k)}: {js_str(K[k][lang])}" for k in K)
        # insere depois do FIM da linha que contém a âncora
        idx = src.index(ANCHOR)
        eol = src.index('\n', idx)
        new = src[:eol + 1] + '  ' + chunk + ',\n' + src[eol + 1:]
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new)
        print(f'· {lang}: +{len(K)} chaves')
    sys.exit(1 if fail else 0)

main()
