#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.111.0 — i18n: modo manutenção (mt.*), configurações (set.maint*), tipos de
gráfico (an.chart_*) e 3 ferramentas novas (tl.pw*/tl.word*/tl.units*) ×8 idiomas.
Idempotente: insere DEPOIS da linha 'n.more' de cada secção; chaves já presentes SKIP."""
import re, sys

BASE = '/home/z/my-project/src/lib/i18n'
K = {
 'mt.title':      {'pt':'Em manutenção','en':'Under maintenance','es':'En mantenimiento','fr':'En maintenance','de':'Wartungsmodus','sw':'Inarekebishwa','ar':'تحت الصيانة','zh':'维护中'},
 'mt.desc':       {'pt':'Estamos a fazer melhorias para te servir melhor. Voltamos muito breve!','en':'We are making improvements to serve you better. We will be back very soon!','es':'Estamos haciendo mejoras para servirte mejor. ¡Volvemos muy pronto!','fr':'Nous apportons des améliorations pour mieux vous servir. Nous revenons très vite !','de':'Wir verbessern die Plattform, um Ihnen besser zu dienen. Wir sind sehr bald zurück!','sw':'Tunaboresha huduma kwa niaba yako. Tutareudi hivi karibuni!','ar':'نقوم بتحسينات لخدمتك بشكل أفضل. سنعود قريباً جداً!','zh':'我们正在进行改进，以便更好地为您服务。很快就会回来！'},
 'mt.indefinite': {'pt':'Manutenção em curso — voltamos logo que possível.','en':'Maintenance in progress — we will be back as soon as possible.','es':'Mantenimiento en curso — volveremos lo antes posible.','fr':'Maintenance en cours — nous revenons dès que possible.','de':'Wartung läuft — wir sind so schnell wie möglich zurück.','sw':'Matengenezo yanaendelea — tutarudi haraka iwezekanavyo.','ar':'الصيانة جارية — سنعود في أقرب وقت ممكن.','zh':'维护进行中 — 我们会尽快恢复。'},
 'mt.adminHint':  {'pt':'Entrar como administrador','en':'Sign in as administrator','es':'Entrar como administrador','fr':'Se connecter en tant qu’administrateur','de':'Als Administrator anmelden','sw':'Ingia kama msimamizi','ar':'تسجيل الدخول كمسؤول','zh':'以管理员身份登录'},
 'mt.loginBlocked': {'pt':'Plataforma em manutenção — apenas o administrador pode entrar.','en':'Platform under maintenance — only the administrator can sign in.','es':'Plataforma en mantenimiento — solo el administrador puede entrar.','fr':'Plateforme en maintenance — seul l’administrateur peut se connecter.','de':'Plattform im Wartungsmodus — nur der Administrator kann sich anmelden.','sw':'Jukwaa liko katika matengenezo — ni msimamizi tu anaweza kuingia.','ar':'المنصة تحت الصيانة — يمكن للمسؤول فقط تسجيل الدخول.','zh':'平台维护中 — 仅管理员可以登录。'},
 'mt.active':     {'pt':'Manutenção activa','en':'Maintenance active','es':'Mantenimiento activo','fr':'Maintenance active','de':'Wartung aktiv','sw':'Matengenezo yanaendelea','ar':'الصيانة جارية','zh':'维护进行中'},
 'mt.endsIn':     {'pt':'termina em {time}','en':'ends in {time}','es':'termina en {time}','fr':'se termine dans {time}','de':'endet in {time}','sw':'inaisha baada ya {time}','ar':'تنتهي خلال {time}','zh':'{time}后结束'},
 'mt.endNow':     {'pt':'Terminar agora','en':'End now','es':'Terminar ahora','fr':'Terminer maintenant','de':'Jetzt beenden','sw':'Maliza sasa','ar':'إنهاء الآن','zh':'立即结束'},
 'set.maint':     {'pt':'Modo de manutenção','en':'Maintenance mode','es':'Modo de mantenimiento','fr':'Mode maintenance','de':'Wartungsmodus','sw':'Hali ya matengenezo','ar':'وضع الصيانة','zh':'维护模式'},
 'set.maintDesc': {'pt':'Mostra uma página de manutenção a todos — só o administrador entra. Define a duração; ao terminar, o site volta sozinho.','en':'Shows a maintenance page to everyone — only the administrator signs in. Set a duration; when it ends, the site comes back automatically.','es':'Muestra una página de mantenimiento a todos — solo el administrador entra. Define la duración; al terminar, el sitio vuelve solo.','fr':'Affiche une page de maintenance à tous — seul l’administrateur se connecte. Définis la durée ; à la fin, le site revient automatiquement.','de':'Zeigt allen eine Wartungsseite — nur der Administrator meldet sich an. Dauer festlegen; nach Ablauf kommt die Seite automatisch zurück.','sw':'Inaonyesha ukurasa wa matengenezo kwa wote — ni msimamizi tu anayeingia. Weka muda; ikipita, tovuti inarudi yenyewe.','ar':'يعرض صفحة صيانة للجميع — يدخل المسؤول فقط. حدّد المدة؛ عند انتهائها يعود الموقع تلقائياً.','zh':'向所有人显示维护页面 — 仅管理员可登录。设置时长；到期后网站自动恢复。'},
 'set.maintQuick': {'pt':'Duração rápida','en':'Quick duration','es':'Duración rápida','fr':'Durée rapide','de':'Schnelldauer','sw':'Muda wa haraka','ar':'مدة سريعة','zh':'快速时长'},
 'set.maintUntil': {'pt':'Termina em (data e hora)','en':'Ends at (date and time)','es':'Termina el (fecha y hora)','fr':'Se termine le (date et heure)','de':'Endet am (Datum und Uhrzeit)','sw':'Inaisha tarehe (saa na tarehe)','ar':'ينتهي في (التاريخ والوقت)','zh':'结束时间（日期和时间）'},
 'set.maintMsg':  {'pt':'Mensagem personalizada (opcional)','en':'Custom message (optional)','es':'Mensaje personalizado (opcional)','fr':'Message personnalisé (facultatif)','de':'Eigene Nachricht (optional)','sw':'Ujumbe wa kawaida (hiari)','ar':'رسالة مخصصة (اختياري)','zh':'自定义消息（可选）'},
 'set.maintMsgPh': {'pt':'Ex.: Voltamos às 15h com novidades!','en':'E.g. Back at 3pm with news!','es':'Ej.: ¡Volvemos a las 15h con novedades!','fr':'Ex. : de retour à 15h avec des nouveautés !','de':'z. B. Um 15 Uhr zurück — mit Neuigkeiten!','sw':'Mf.: Tutarudi saa 9 na habari mpya!','ar':'مثال: سنعود في الساعة 15:00 بأخبار!','zh':'例如：下午 3 点回来，有新功能！'},
 'set.maintNoEnd': {'pt':'Sem fim definido — até desligares manualmente.','en':'No end set — until you turn it off manually.','es':'Sin fin definido — hasta que lo apagues manualmente.','fr':'Pas de fin définie — jusqu’à ce que tu la désactivies manuellement.','de':'Kein Ende gesetzt — bis du es manuell beendest.','sw':'Hakuna mwisho uliowekwa — hadi uuzime mwenyewe.','ar':'بدون نهاية محددة — حتى تقوم بإيقافها يدوياً.','zh':'未设置结束时间 — 直到手动关闭。'},
 'set.maintEndsAt': {'pt':'Termina às {time}','en':'Ends at {time}','es':'Termina a las {time}','fr':'Se termine à {time}','de':'Endet um {time}','sw':'Inaisha saa {time}','ar':'ينتهي في {time}','zh':'{time} 结束'},
 'set.maintExpired': {'pt':'A hora já passou — desliga ou define um novo fim.','en':'That time has passed — turn it off or set a new end.','es':'Esa hora ya pasó — apágalo o define un nuevo fin.','fr':'Cette heure est passée — désactive ou définis une nouvelle fin.','de':'Diese Zeit ist vergangen — beenden oder neues Ende festlegen.','sw':'Muda huo umepita — uzime au weka mwisho mpya.','ar':'لقد مضى هذا الوقت — أوقفه أو حدّد نهاية جديدة.','zh':'该时间已过 — 请关闭或设置新的结束时间。'},
 'set.maintEndNow': {'pt':'Terminar agora','en':'End now','es':'Terminar ahora','fr':'Terminer maintenant','de':'Jetzt beenden','sw':'Maliza sasa','ar':'إنهاء الآن','zh':'立即结束'},
 'an.chart_area': {'pt':'Área','en':'Area','es':'Área','fr':'Aire','de':'Fläche','sw':'Eneo','ar':'منطقة','zh':'面积图'},
 'an.chart_line': {'pt':'Linha','en':'Line','es':'Línea','fr':'Ligne','de':'Linie','sw':'Mstari','ar':'خط','zh':'折线图'},
 'an.chart_bar':  {'pt':'Barras','en':'Bars','es':'Barras','fr':'Barres','de':'Balken','sw':'Sama','ar':'أعمدة','zh':'柱状图'},
 'an.chart_pie':  {'pt':'Pizza','en':'Pie','es':'Circular','fr':'Camembert','de':'Kuchen','sw':'Pai','ar':'دائري','zh':'饼图'},
 'tl.pw':         {'pt':'Gerador de palavras-passe','en':'Password generator','es':'Generador de contraseñas','fr':'Générateur de mots de passe','de':'Passwort-Generator','sw':'Kizalishi nywila','ar':'مولد كلمات المرور','zh':'密码生成器'},
 'tl.pwDesc':     {'pt':'Palavra-passe forte e aleatória — escolhe o tamanho e os caracteres.','en':'Strong random password — pick the length and characters.','es':'Contraseña fuerte y aleatoria — elige el tamaño y los caracteres.','fr':'Mot de passe fort et aléatoire — choisis la longueur et les caractères.','de':'Starkes Zufallspasswort — Länge und Zeichen wählen.','sw':'Nywila imara na ya bahati nasibu — chagua urefu na herufi.','ar':'كلمة مرور قوية وعشوائية — اختر الطول والأحرف.','zh':'强随机密码 — 选择长度和字符。'},
 'tl.pwLength':   {'pt':'Tamanho','en':'Length','es':'Tamaño','fr':'Longueur','de':'Länge','sw':'Urefu','ar':'الطول','zh':'长度'},
 'tl.pwUpper':    {'pt':'Maiúsculas (A-Z)','en':'Uppercase (A-Z)','es':'Mayúsculas (A-Z)','fr':'Majuscules (A-Z)','de':'Großbuchstaben (A-Z)','sw':'Herufi kubwa (A-Z)','ar':'أحرف كبيرة (A-Z)','zh':'大写 (A-Z)'},
 'tl.pwDigits':   {'pt':'Números (0-9)','en':'Digits (0-9)','es':'Números (0-9)','fr':'Chiffres (0-9)','de':'Ziffern (0-9)','sw':'Namba (0-9)','ar':'أرقام (0-9)','zh':'数字 (0-9)'},
 'tl.pwSymbols':  {'pt':'Símbolos (!@#)','en':'Symbols (!@#)','es':'Símbolos (!@#)','fr':'Symboles (!@#)','de':'Symbole (!@#)','sw':'Alama (!@#)','ar':'رموز (!@#)','zh':'符号 (!@#)'},
 'tl.pwStrength': {'pt':'Força','en':'Strength','es':'Fuerza','fr':'Force','de':'Stärke','sw':'Nguvu','ar':'القوة','zh':'强度'},
 'tl.pwWeak':     {'pt':'Fraca','en':'Weak','es':'Débil','fr':'Faible','de':'Schwach','sw':'Dhaifu','ar':'ضعيفة','zh':'弱'},
 'tl.pwMedium':   {'pt':'Média','en':'Medium','es':'Media','fr':'Moyenne','de':'Mittel','sw':'Wastani','ar':'متوسطة','zh':'中'},
 'tl.pwStrong':   {'pt':'Forte','en':'Strong','es':'Fuerte','fr':'Forte','de':'Stark','sw':'Imara','ar':'قوية','zh':'强'},
 'tl.pwCopy':     {'pt':'Copiar','en':'Copy','es':'Copiar','fr':'Copier','de':'Kopieren','sw':'Nakili','ar':'نسخ','zh':'复制'},
 'tl.pwRegen':    {'pt':'Gerar outra','en':'Generate another','es':'Generar otra','fr':'Générer un autre','de':'Neues erzeugen','sw':'Tengeneza mwingine','ar':'توليد أخرى','zh':'再生成一个'},
 'tl.word':       {'pt':'Contador de texto','en':'Text counter','es':'Contador de texto','fr':'Compteur de texte','de':'Textzähler','sw':'Kihesabu maandishi','ar':'عدّاد النص','zh':'文本统计'},
 'tl.wordDesc':   {'pt':'Palavras, caracteres, frases e tempo de leitura — em tempo real.','en':'Words, characters, sentences and reading time — live.','es':'Palabras, caracteres, frases y tiempo de lectura — en tiempo real.','fr':'Mots, caractères, phrases et temps de lecture — en direct.','de':'Wörter, Zeichen, Sätze und Lesezeit — in Echtzeit.','sw':'Maneno, herufi, sentensi na muda wa kusoma — moja kwa moja.','ar':'كلمات وأحرف وجمل ووقت القراءة — فوري.','zh':'词数、字符、句数和阅读时间 — 实时。'},
 'tl.wordWords':  {'pt':'Palavras','en':'Words','es':'Palabras','fr':'Mots','de':'Wörter','sw':'Maneno','ar':'كلمات','zh':'词数'},
 'tl.wordChars':  {'pt':'Caracteres','en':'Characters','es':'Caracteres','fr':'Caractères','de':'Zeichen','sw':'Herufi','ar':'أحرف','zh':'字符'},
 'tl.wordSentences': {'pt':'Frases','en':'Sentences','es':'Frases','fr':'Phrases','de':'Sätze','sw':'Sentensi','ar':'جمل','zh':'句数'},
 'tl.wordParas':  {'pt':'Parágrafos','en':'Paragraphs','es':'Párrafos','fr':'Paragraphes','de':'Absätze','sw':'Aya','ar':'فقرات','zh':'段落数'},
 'tl.wordRead':   {'pt':'Leitura ≈ {min} min','en':'Reading ≈ {min} min','es':'Lectura ≈ {min} min','fr':'Lecture ≈ {min} min','de':'Lesezeit ≈ {min} Min.','sw':'Kusoma ≈ {min} dak','ar':'القراءة ≈ {min} د','zh':'阅读 ≈ {min} 分钟'},
 'tl.wordPh':     {'pt':'Escreve ou cola o texto aqui…','en':'Type or paste your text here…','es':'Escribe o pega el texto aquí…','fr':'Écris ou colle ton texte ici…','de':'Text hier schreiben oder einfügen …','sw':'Andika au weka maandishi hapa…','ar':'اكتب أو الصق النص هنا…','zh':'在此输入或粘贴文本…'},
 'tl.units':      {'pt':'Conversor de unidades','en':'Unit converter','es':'Conversor de unidades','fr':'Convertisseur d’unités','de':'Einheiten-Umrechner','sw':'Kibadilishi vipimo','ar':'محول الوحدات','zh':'单位换算器'},
 'tl.unitsDesc':  {'pt':'Comprimento, peso, volume e temperatura — conversão instantânea.','en':'Length, weight, volume and temperature — instant conversion.','es':'Longitud, peso, volumen y temperatura — conversión instantánea.','fr':'Longueur, poids, volume et température — conversion instantanée.','de':'Länge, Gewicht, Volumen und Temperatur — sofortige Umrechnung.','sw':'Urefu, uzito, kiasi na joto — kubadilisha papo hapo.','ar':'الطول والوزن والحجم ودرجة الحرارة — تحويل فوري.','zh':'长度、重量、体积和温度 — 即时换算。'},
 'tl.unitsValue': {'pt':'Valor','en':'Value','es':'Valor','fr':'Valeur','de':'Wert','sw':'Thamani','ar':'القيمة','zh':'数值'},
 'tl.unitsFrom':  {'pt':'De','en':'From','es':'De','fr':'De','de':'Von','sw':'Kutoka','ar':'من','zh':'从'},
 'tl.unitsTo':    {'pt':'Para','en':'To','es':'A','fr':'Vers','de':'Nach','sw':'Kwa','ar':'إلى','zh':'到'},
 'tl.unitsLen':   {'pt':'Comprimento','en':'Length','es':'Longitud','fr':'Longueur','de':'Länge','sw':'Urefu','ar':'الطول','zh':'长度'},
 'tl.unitsWeight':{'pt':'Peso','en':'Weight','es':'Peso','fr':'Poids','de':'Gewicht','sw':'Uzito','ar':'الوزن','zh':'重量'},
 'tl.unitsTemp':  {'pt':'Temperatura','en':'Temperature','es':'Temperatura','fr':'Température','de':'Temperatur','sw':'Joto','ar':'درجة الحرارة','zh':'温度'},
 'tl.unitsVol':   {'pt':'Volume','en':'Volume','es':'Volumen','fr':'Volume','de':'Volumen','sw':'Kiasi','ar':'الحجم','zh':'体积'},
}
FILES = {'dicts-1.ts': ['pt','en','es'], 'dicts-2.ts': ['fr','de','ar'], 'dicts-3.ts': ['sw','zh']}

def esc(s): return s.replace('\\', '\\\\').replace("'", "\\'")

total_new, langs_done = 0, 0
for fname, langs in FILES.items():
    path = f'{BASE}/{fname}'
    src = open(path, encoding='utf-8').read()
    it = iter(langs)
    def repl(m):
        lang = next(it)
        lines = []
        for k in K:
            if f"'{k}':" in src:
                continue
            lines.append(f"  '{k}': '{esc(K[k][lang])}',")
        if not lines:
            return m.group(0)
        return m.group(0) + '\n' + '\n'.join(lines)
    new, n = re.subn(r"^  'n\.more': '.*',\s*$", repl, src, flags=re.M)
    if n != len(langs):
        print(f'ERRO {fname}: esperava {len(langs)} âncoras n.more, achei {n}'); sys.exit(1)
    added = sum(1 for ln in new.splitlines() if re.match(r"^  '(mt\.|set\.maint|an\.chart_|tl\.(pw|word|units))", ln)) - sum(1 for ln in src.splitlines() if re.match(r"^  '(mt\.|set\.maint|an\.chart_|tl\.(pw|word|units))", ln))
    open(path, 'w', encoding='utf-8').write(new)
    total_new += added
    langs_done += n
    print(f'OK {fname}: +{added} chaves × secção')
print(f'CONCLUÍDO — {total_new} chaves novas em {langs_done} secções')
