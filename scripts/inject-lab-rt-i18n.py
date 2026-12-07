#!/usr/bin/env python3
# Insere as chaves lab.rt.* (terminal Alpine REAL) nas 8 línguas, antes de 'lab.json.title':
import sys

BASE = '/home/z/my-project/src/lib/i18n'
KEYS = ['lab.rt.sim','lab.rt.real','lab.rt.badge','lab.rt.simDesc','lab.rt.realDesc',
        'lab.rt.title','lab.rt.webNote','lab.rt.getApp','lab.rt.simStill',
        'lab.rt.install','lab.rt.installDesc','lab.rt.installing','lab.rt.device',
        'lab.rt.start','lab.rt.stop','lab.rt.runningHint','lab.rt.stoppedHint']

T = {
 'pt': ['Simulado','Real','App',
   'Terminal de treino 100% no navegador — nada é instalado.',
   'Alpine Linux verdadeiro dentro da app Android (proot, sem root).',
   'Terminal real — Alpine Linux na app',
   'O terminal real corre apenas dentro da aplicação Android do Carsai LMS: instala o Alpine Linux (proot, sem root) e dá-te comandos verdadeiros — apk, gcc, python e mais. No navegador, continua a praticar no modo «Simulado».',
   'Obter a app Android',
   'O modo Simulado continua disponível no navegador.',
   'Instalar Alpine Linux',
   'Instala um Alpine Linux real dentro da app (≈4 MB, sem root, isolado na área privada da app). Depois abre o terminal e pratica comandos verdadeiros.',
   'A instalar…','Dispositivo','Abrir terminal','Terminar sessão',
   'Sessão activa — escreve comandos e prime Enter. «exit» fecha a sessão.',
   'Sessão fechada — toca em «Abrir terminal» para recomeçar.'],
 'en': ["Simulated","Real","App",
   "Training terminal 100% in the browser — nothing is installed.",
   "A true Alpine Linux inside the Android app (proot, no root).",
   "Real terminal — Alpine Linux in the app",
   "The real terminal runs only inside the Carsai LMS Android app: it installs Alpine Linux (proot, no root) and gives you real commands — apk, gcc, python and more. In the browser, keep practicing on the Simulated mode.",
   "Get the Android app",
   "The Simulated mode is still available in the browser.",
   "Install Alpine Linux",
   "Installs a real Alpine Linux inside the app (~4 MB, no root, isolated in the app's private storage). Then open the terminal and practice real commands.",
   "Installing…","Device","Open terminal","End session",
   'Session active — type commands and press Enter. "exit" closes the session.',
   'Session closed — tap "Open terminal" to start again.'],
 'es': ['Simulado','Real','App',
   'Terminal de práctica 100% en el navegador — no se instala nada.',
   'Alpine Linux verdadero dentro de la app Android (proot, sin root).',
   'Terminal real — Alpine Linux en la app',
   'El terminal real funciona solo dentro de la aplicación Android de Carsai LMS: instala Alpine Linux (proot, sin root) y da comandos reales — apk, gcc, python y más. En el navegador, sigue practicando en el modo «Simulado».',
   'Obtener la app Android',
   'El modo Simulado sigue disponible en el navegador.',
   'Instalar Alpine Linux',
   'Instala un Alpine Linux real dentro de la app (≈4 MB, sin root, aislado en el almacenamiento privado de la app). Después abre el terminal y practica comandos reales.',
   'Instalando…','Dispositivo','Abrir terminal','Terminar sesión',
   'Sesión activa — escribe comandos y pulsa Enter. «exit» cierra la sesión.',
   'Sesión cerrada — toca «Abrir terminal» para empezar de nuevo.'],
 'fr': ["Simulé","Réel","App",
   "Terminal d'entraînement 100 % dans le navigateur — rien n'est installé.",
   "Un vrai Alpine Linux dans l'application Android (proot, sans root).",
   "Terminal réel — Alpine Linux dans l'app",
   "Le terminal réel fonctionne uniquement dans l'application Android de Carsai LMS : il installe Alpine Linux (proot, sans root) et donne de vraies commandes — apk, gcc, python et plus. Dans le navigateur, continuez avec le mode « Simulé ».",
   "Obtenir l'application Android",
   "Le mode Simulé reste disponible dans le navigateur.",
   "Installer Alpine Linux",
   "Installe un vrai Alpine Linux dans l'application (~4 Mo, sans root, isolé dans le stockage privé de l'app). Ouvrez ensuite le terminal et pratiquez de vraies commandes.",
   "Installation…","Appareil","Ouvrir le terminal","Terminer la session",
   "Session active — tapez des commandes et appuyez sur Entrée. « exit » ferme la session.",
   "Session fermée — touchez « Ouvrir le terminal » pour recommencer."],
 'de': ['Simuliert','Echt','App',
   'Übungsterminal 100 % im Browser — nichts wird installiert.',
   'Ein echtes Alpine Linux in der Android-App (proot, ohne Root).',
   'Echtes Terminal — Alpine Linux in der App',
   'Das echte Terminal läuft nur in der Android-App von Carsai LMS: es installiert Alpine Linux (proot, ohne Root) und bietet echte Befehle — apk, gcc, python und mehr. Im Browser kannst du im Modus «Simuliert» weiterüben.',
   'Android-App holen',
   'Der Modus «Simuliert» bleibt im Browser verfügbar.',
   'Alpine Linux installieren',
   'Installiert ein echtes Alpine Linux in der App (≈4 MB, ohne Root, isoliert im privaten App-Speicher). Danach Terminal öffnen und echte Befehle üben.',
   'Wird installiert…','Gerät','Terminal öffnen','Sitzung beenden',
   'Sitzung aktiv — Befehle eingeben und Enter drücken. «exit» beendet die Sitzung.',
   'Sitzung beendet — tippe auf «Terminal öffnen», um neu zu starten.'],
 'ar': ['محاكى','حقيقي','تطبيق',
   'طرفية تدريب 100% في المتصفح — لا يُثبَّت شيء.',
   'Alpine Linux حقيقي داخل تطبيق أندرويد (proot، بدون root).',
   'الطرفية الحقيقية — Alpine Linux في التطبيق',
   'تعمل الطرفية الحقيقية فقط داخل تطبيق Carsai LMS لأندرويد: تثبت Alpine Linux (proot، بدون root) وتمنحك أوامر حقيقية — apk وgcc وpython وغيرها. في المتصفح تابع التدريب في وضع «محاكى».',
   'احصل على تطبيق أندرويد',
   'وضع المحاكاة لا يزال متاحاً في المتصفح.',
   'تثبيت Alpine Linux',
   'يثبت Alpine Linux حقيقياً داخل التطبيق (≈4 ميغابايت، بدون root، معزول في مساحة التطبيق الخاصة). بعد ذلك افتح الطرفية وتدرب على أوامر حقيقية.',
   'جارٍ التثبيت…','الجهاز','فتح الطرفية','إنهاء الجلسة',
   'الجلسة نشطة — اكتب الأوامر واضغط Enter. «exit» تُغلق الجلسة.',
   'انتهت الجلسة — انقر «فتح الطرفية» للبدء من جديد.'],
 'sw': ['Iliyofanana','Halisi','App',
   'Terminal ya mazoezi 100% kwenye kivinjari — hakuna kilichosakinishwa.',
   'Alpine Linux halisi ndani ya app ya Android (proot, bila root).',
   'Terminal halisi — Alpine Linux ndani ya app',
   'Terminal halisi hufanya kazi tu ndani ya app ya Android ya Carsai LMS: husakinisha Alpine Linux (proot, bila root) na kukupa amri halisi — apk, gcc, python na zaidi. Kwenye kivinjari, endelea kufanya mazoezi kwenye hali «Iliyofanana».',
   'Pata app ya Android',
   'Hali ya «Iliyofanana» bado inapatikana kwenye kivinjari.',
   'Sakinisha Alpine Linux',
   'Husakinisha Alpine Linux halisi ndani ya app (≈4 MB, bila root, imejitenga kwenye hifadhi binafsi ya app). Kisha fungua terminal na fanya mazoezi ya amri halisi.',
   'Inasakinishwa…','Kifaa','Fungua terminal','Maliza kikao',
   'Kikao kiko hai — andika amri na bonyeza Enter. «exit» hufunga kikao.',
   'Kikao kimefungwa — gusa «Fungua terminal» kuanza tena.'],
 'zh': ['模拟','真实','应用',
   '100% 浏览器内的练习终端——不安装任何东西。',
   'Android 应用内的真实 Alpine Linux（proot，无需 root）。',
   '真实终端——应用内的 Alpine Linux',
   '真实终端仅在 Carsai LMS 的 Android 应用内运行：它会安装 Alpine Linux（proot，无需 root），提供真实命令——apk、gcc、python 等。在浏览器中请继续使用「模拟」模式练习。',
   '获取 Android 应用',
   '浏览器中仍可使用「模拟」模式。',
   '安装 Alpine Linux',
   '在应用内安装真实的 Alpine Linux（约 4 MB，无需 root，与应用私有存储隔离）。安装后打开终端，练习真实命令。',
   '正在安装…','设备','打开终端','结束会话',
   '会话进行中——输入命令并按回车。输入「exit」结束会话。',
   '会话已结束——点击「打开终端」重新开始。'],
}

def jsquote(s):  # string JS com aspas simples
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

ok = True
for lang, vals in T.items():
    path = f'{BASE}/dict-{lang}.ts'
    with open(path, encoding='utf-8') as fh:
        src = fh.read()
    if 'lab.rt.sim' in src:
        print(f'{lang}: já tem lab.rt.* — salto')
        continue
    if len(vals) != len(KEYS):
        print(f'{lang}: {len(vals)} valores ≠ {len(KEYS)} chaves')
        ok = False
        continue
    entries = ', '.join(f"{jsquote(k)}: {jsquote(v)}" for k, v in zip(KEYS, vals))
    anchor = "'lab.json.title':"
    if anchor not in src:
        print(f'{lang}: âncora lab.json.title ausente')
        ok = False
        continue
    src = src.replace(anchor, entries + ', ' + anchor, 1)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(src)
    print(f'{lang}: +{len(KEYS)} chaves')
print('OK' if ok else 'FALHOU')
sys.exit(0 if ok else 1)
