#!/usr/bin/env python3
# v2.114.0 — Dono: «adicionar um botão, opção, ou secção para baixar o
# aplicativo (só deve aparecer no site)» + «arquivo com variáveis para usar
# localmente» (a parte resolvível: push nativo FCM + CTA de descarga).
# Adiciona 7 chaves × 8 idiomas a seguir da linha 'h.phrases' (âncora própria,
# uma por bloco de idioma desde v2.112). Idempotente: SKIP se já existir.
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

NEW = {
    'pt': {
        'h.appBtn': 'Baixar aplicativo',
        'appdl.title': 'O Carsai LMS no teu dispositivo',
        'appdl.sub': 'Baixa a app e aprende em qualquer lugar — funciona offline, avisa com notificações push e usa o mesmo login do site.',
        'appdl.dAndroid': 'APK release e beta — recebe notificações mesmo com a app fechada',
        'appdl.dWindows': 'Instalável e portátil (.exe) — instala no PC ou leva no bolso',
        'appdl.dLinux': 'AppImage e .deb — roda sem instalar ou integra no sistema',
        'appdl.go': 'Ver downloads',
    },
    'en': {
        'h.appBtn': 'Get the app',
        'appdl.title': 'Carsai LMS on your device',
        'appdl.sub': 'Download the app and learn anywhere — works offline, sends push notifications and uses the same login as the website.',
        'appdl.dAndroid': 'Release and beta APK — get notifications even with the app closed',
        'appdl.dWindows': 'Installer and portable (.exe) — set up on your PC or carry it with you',
        'appdl.dLinux': 'AppImage and .deb — run without installing or integrate into the system',
        'appdl.go': 'See downloads',
    },
    'es': {
        'h.appBtn': 'Descargar la aplicación',
        'appdl.title': 'Carsai LMS en tu dispositivo',
        'appdl.sub': 'Descarga la app y aprende en cualquier lugar — funciona sin conexión, envía notificaciones push y usa el mismo inicio de sesión del sitio.',
        'appdl.dAndroid': 'APK release y beta — recibe notificaciones incluso con la app cerrada',
        'appdl.dWindows': 'Instalable y portátil (.exe) — instálalo en tu PC o llévalo contigo',
        'appdl.dLinux': 'AppImage y .deb — ejecuta sin instalar o intégralo en el sistema',
        'appdl.go': 'Ver descargas',
    },
    'fr': {
        'h.appBtn': 'Télécharger l’application',
        'appdl.title': 'Carsai LMS sur ton appareil',
        'appdl.sub': 'Télécharge l’app et apprends partout — fonctionne hors ligne, envoie des notifications push et utilise la même connexion que le site.',
        'appdl.dAndroid': 'APK release et bêta — reçois des notifications même avec l’app fermée',
        'appdl.dWindows': 'Installable et portable (.exe) — installe sur PC ou garde-le avec toi',
        'appdl.dLinux': 'AppImage et .deb — lance sans installer ou intègre au système',
        'appdl.go': 'Voir les téléchargements',
    },
    'de': {
        'h.appBtn': 'App herunterladen',
        'appdl.title': 'Carsai LMS auf deinem Gerät',
        'appdl.sub': 'Lade die App herunter und lerne überall — funktioniert offline, sendet Push-Benachrichtigungen und nutzt dieselbe Anmeldung wie die Website.',
        'appdl.dAndroid': 'Release- und Beta-APK — erhalte Benachrichtigungen, selbst wenn die App geschlossen ist',
        'appdl.dWindows': 'Installer und portabel (.exe) — auf dem PC installieren oder unterwegs dabei',
        'appdl.dLinux': 'AppImage und .deb — ohne Installation starten oder ins System integrieren',
        'appdl.go': 'Downloads ansehen',
    },
    'ar': {
        'h.appBtn': 'تحميل التطبيق',
        'appdl.title': 'Carsai LMS على جهازك',
        'appdl.sub': 'حمّل التطبيق وتعلّم في أي مكان — يعمل دون اتصال، ويرسل إشعارات فورية، وبنفس تسجيل الدخول للموقع.',
        'appdl.dAndroid': 'APK إصدار رسمي وبيتا — تستقبل الإشعارات حتى مع التطبيق مغلق',
        'appdl.dWindows': 'نسخة قابلة للتثبيت ونسخة محمولة (.exe) — ثبّتها على الحاسوب أو خذها معك',
        'appdl.dLinux': 'AppImage و .deb — شغّله دون تثبيت أو ادمجه في النظام',
        'appdl.go': 'عرض التنزيلات',
    },
    'sw': {
        'h.appBtn': 'Pakua programu',
        'appdl.title': 'Carsai LMS kwenye kifaa chako',
        'appdl.sub': 'Pakua programu ujifunze popote — inafanya kazi bila mtandao, inatuma arifa za papo hapo na inatumia login ileile ya tovuti.',
        'appdl.dAndroid': 'APK release na beta —pokea arifa hata programu ikiwa imefungwa',
        'appdl.dWindows': 'Kisakinishi na cha kubeba (.exe) — sakinisha kwenye PC au uibebe nayo',
        'appdl.dLinux': 'AppImage na .deb — endesha bila kusakinisha au ujumuishe kwenye mfumo',
        'appdl.go': 'Angalia vipakuliwa',
    },
    'zh': {
        'h.appBtn': '下载应用',
        'appdl.title': '在你的设备上使用 Carsai LMS',
        'appdl.sub': '下载应用，随时随地学习 — 支持离线使用、即时推送通知，并使用与网站相同的登录。',
        'appdl.dAndroid': 'Release 与 Beta APK — 即使应用未打开也能收到通知',
        'appdl.dWindows': '安装版与便携版 (.exe) — 装在电脑上或随身携带',
        'appdl.dLinux': 'AppImage 和 .deb — 免安装直接运行，或集成到系统',
        'appdl.go': '查看下载',
    },
}

FILES = {
    'src/lib/i18n/dicts-1.ts': ['pt', 'en', 'es'],
    'src/lib/i18n/dicts-2.ts': ['fr', 'de', 'ar'],
    'src/lib/i18n/dicts-3.ts': ['sw', 'zh'],
}

def block(lang: str) -> str:
    return ''.join(f"  '{k}': '{v}',\n" for k, v in NEW[lang].items())

for rel, langs in FILES.items():
    p = ROOT / rel
    src = p.read_text(encoding='utf-8')
    if "'appdl.title':" in src:
        print(f'{rel}: SKIP (appdl.* já existe)')
        continue
    pat = re.compile(r"^  'h\.phrases': '[^']*',\s*$", re.M)
    matches = list(pat.finditer(src))
    if len(matches) != len(langs):
        print(f'{rel}: ERRO — esperado {len(langs)} âncoras h.phrases, encontrei {len(matches)}')
        sys.exit(1)
    out, last = [], 0
    for m, lang in zip(matches, langs):
        out.append(src[last:m.end()])
        out.append('\n' + block(lang).rstrip('\n'))
        last = m.end()
    out.append(src[last:])
    p.write_text(''.join(out), encoding='utf-8')
    print(f'{rel}: {len(langs)} idioma(s) — +{len(NEW["pt"])} chaves cada')

print('Feito — h.appBtn + appdl.* ×8 (CTA de descarga só no site)')
