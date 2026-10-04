#!/usr/bin/env python3
# v2.93.0 — i18n: u.viewProfile + ad.fb.* (11 chaves x 8 idiomas = 88 inserções)
# Âncora: linha standalone 'u.notFound' (1 por idioma). Idempotência POR BLOCO
# (lição v2.91.1): compara o bloco completo antes de SKIPar.
import pathlib, sys

BLOCKS = {
    'pt': """  'u.viewProfile': 'Ver perfil',
  'ad.fbTitle': 'Firebase (notifica\u00e7\u00f5es push e anal\u00edtica)',
  'ad.fbDesc': 'Pronto a activar: cole as chaves do seu projecto Firebase e este painel fica verde \u2014 sem novo deploy de c\u00f3digo. O SDK s\u00f3 carrega quando as chaves existem.',
  'ad.fbOk': 'OK',
  'ad.fbMissing': 'Em falta',
  'ad.fbStepsTitle': 'Como activar (4 passos)',
  'ad.fbStep1': 'Crie um projecto em console.firebase.google.com e registe uma \u00abWeb App\u00bb (\u00edcone </>).',
  'ad.fbStep2': 'Copie as 4 chaves (apiKey, projectId, messagingSenderId, appId) e, para push no navegador, a chave VAPID (Defini\u00e7\u00f5es do projecto \u2192 Cloud Messaging).',
  'ad.fbStep3': 'Cole-as na Vercel (Settings \u2192 Environment Variables) com os nomes NEXT_PUBLIC_FIREBASE_* exactos e fa\u00e7a redeploy \u2014 ou em .env.local para testar localmente.',
  'ad.fbStep4': 'Volte aqui: as etiquetas ficam verdes e as notifica\u00e7\u00f5es push/anal\u00edtica ficam activas (o wizard, Passo 5, tamb\u00e9m guarda estas chaves).',
  'ad.fbNote': 'As chaves NEXT_PUBLIC_* s\u00e3o p\u00fablicas por design (o SDK do Firebase corre no navegador). A seguran\u00e7a fica nas regras do Firebase e no servidor.',
""",
    'en': """  'u.viewProfile': 'View profile',
  'ad.fbTitle': 'Firebase (push notifications & analytics)',
  'ad.fbDesc': 'Ready to activate: paste your Firebase project keys and this panel turns green \u2014 no code redeploy needed. The SDK only loads when the keys exist.',
  'ad.fbOk': 'OK',
  'ad.fbMissing': 'Missing',
  'ad.fbStepsTitle': 'How to activate (4 steps)',
  'ad.fbStep1': 'Create a project at console.firebase.google.com and register a "Web App" (the </> icon).',
  'ad.fbStep2': 'Copy the 4 keys (apiKey, projectId, messagingSenderId, appId) and, for web push, the VAPID key (Project settings \u2192 Cloud Messaging).',
  'ad.fbStep3': 'Paste them into Vercel (Settings \u2192 Environment Variables) with the exact NEXT_PUBLIC_FIREBASE_* names and redeploy \u2014 or into .env.local for local testing.',
  'ad.fbStep4': 'Come back here: the chips turn green and push notifications/analytics become active (wizard step 5 also saves these keys).',
  'ad.fbNote': 'NEXT_PUBLIC_* keys are public by design (the Firebase SDK runs in the browser). Security lives in Firebase rules and your server.',
""",
    'es': """  'u.viewProfile': 'Ver perfil',
  'ad.fbTitle': 'Firebase (notificaciones push y anal\u00edtica)',
  'ad.fbDesc': 'Listo para activar: pega las claves de tu proyecto Firebase y este panel se pone verde \u2014 sin nuevo deploy de c\u00f3digo. El SDK s\u00f3lo carga cuando existen las claves.',
  'ad.fbOk': 'OK',
  'ad.fbMissing': 'Falta',
  'ad.fbStepsTitle': 'C\u00f3mo activar (4 pasos)',
  'ad.fbStep1': 'Crea un proyecto en console.firebase.google.com y registra una \u00abWeb App\u00bb (icono </>).',
  'ad.fbStep2': 'Copia las 4 claves (apiKey, projectId, messagingSenderId, appId) y, para push web, la clave VAPID (Configuraci\u00f3n \u2192 Cloud Messaging).',
  'ad.fbStep3': 'P\u00e9galas en Vercel (Settings \u2192 Environment Variables) con los nombres NEXT_PUBLIC_FIREBASE_* exactos y haz redeploy \u2014 o en .env.local para probar localmente.',
  'ad.fbStep4': 'Vuelve aqu\u00ed: las etiquetas se ponen verdes y las notificaciones push/anal\u00edtica quedan activas (el wizard, Paso 5, tambi\u00e9n guarda estas claves).',
  'ad.fbNote': 'Las claves NEXT_PUBLIC_* son p\u00fablicas por dise\u00f1o (el SDK de Firebase corre en el navegador). La seguridad vive en las reglas de Firebase y tu servidor.',
""",
    'fr': """  'u.viewProfile': 'Voir le profil',
  'ad.fbTitle': 'Firebase (notifications push et analytique)',
  'ad.fbDesc': 'Pr\u00eat \u00e0 activer : collez les cl\u00e9s de votre projet Firebase et ce panneau passe au vert \u2014 sans nouveau d\u00e9ploy de code. Le SDK ne se charge que si les cl\u00e9s existent.',
  'ad.fbOk': 'OK',
  'ad.fbMissing': 'Manquant',
  'ad.fbStepsTitle': 'Comment activer (4 \u00e9tapes)',
  'ad.fbStep1': 'Cr\u00e9ez un projet sur console.firebase.google.com et enregistrez une \u00ab Web App \u00bb (ic\u00f4ne </>).',
  'ad.fbStep2': 'Copiez les 4 cl\u00e9s (apiKey, projectId, messagingSenderId, appId) et, pour le push web, la cl\u00e9 VAPID (Param\u00e8tres \u2192 Cloud Messaging).',
  'ad.fbStep3': 'Collez-les dans Vercel (Settings \u2192 Environment Variables) avec les noms exacts NEXT_PUBLIC_FIREBASE_* et red\u00e9ployez \u2014 ou dans .env.local pour tester localement.',
  'ad.fbStep4': 'Revenez ici : les \u00e9tiquettes passent au vert et les push/analytique s\u2019activent (l\u2019assistant, \u00e9tape 5, enregistre aussi ces cl\u00e9s).',
  'ad.fbNote': 'Les cl\u00e9s NEXT_PUBLIC_* sont publiques par conception (le SDK Firebase tourne dans le navigateur). La s\u00e9curit\u00e9 vit dans les r\u00e8gles Firebase et votre serveur.',
""",
    'de': """  'u.viewProfile': 'Profil ansehen',
  'ad.fbTitle': 'Firebase (Push-Benachrichtigungen & Analytics)',
  'ad.fbDesc': 'Bereit zur Aktivierung: Firebase-Projektschl\u00fcssel einf\u00fcgen und dieses Panel wird gr\u00fcn \u2014 ohne neuen Code-Deploy. Das SDK l\u00e4dt nur, wenn die Schl\u00fcssel existieren.',
  'ad.fbOk': 'OK',
  'ad.fbMissing': 'Fehlt',
  'ad.fbStepsTitle': 'So aktivierst du (4 Schritte)',
  'ad.fbStep1': 'Erstelle ein Projekt auf console.firebase.google.com und registriere eine \u201eWeb App\u201c (Symbol </>).',
  'ad.fbStep2': 'Kopiere die 4 Schl\u00fcssel (apiKey, projectId, messagingSenderId, appId) und f\u00fcr Web-Push den VAPID-Schl\u00fcssel (Projekteinstellungen \u2192 Cloud Messaging).',
  'ad.fbStep3': 'F\u00fcge sie in Vercel (Settings \u2192 Environment Variables) mit den exakten NEXT_PUBLIC_FIREBASE_* Namen ein und deploye neu \u2014 oder in .env.local zum lokalen Testen.',
  'ad.fbStep4': 'Komm hierher zur\u00fcck: die Chips werden gr\u00fcn und Push/Analytics werden aktiv (der Wizard, Schritt 5, speichert diese Schl\u00fcssel ebenfalls).',
  'ad.fbNote': 'NEXT_PUBLIC_* Schl\u00fcssel sind von Design \u00f6ffentlich (das Firebase-SDK l\u00e4uft im Browser). Sicherheit liegt in den Firebase-Regeln und deinem Server.',
""",
    'ar': """  'u.viewProfile': '\u0639\u0631\u0636 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a',
  'ad.fbTitle': 'Firebase (\u0625\u0634\u0639\u0627\u0631\u0627\u062a push \u0648\u062a\u062d\u0644\u064a\u0644\u0627\u062a)',
  'ad.fbDesc': '\u062c\u0627\u0647\u0632 \u0644\u0644\u062a\u0641\u0639\u064a\u0644: \u0627\u0644\u0635\u0642 \u0645\u0641\u0627\u062a\u064a\u062d \u0645\u0634\u0631\u0648\u0639 Firebase \u0648\u0633\u0648\u0641 \u064a\u0635\u0628\u062d \u0647\u0630\u0627 \u0627\u0644\u0644\u0648\u062d \u0623\u062e\u0636\u0631 \u2014 \u062f\u0648\u0646 \u0646\u0634\u0631 \u0643\u0648\u062f \u062c\u062f\u064a\u062f. \u0644\u0627 \u064a\u062a\u0645 \u062a\u062d\u0645\u064a\u0644 SDK \u0625\u0644\u0627 \u0639\u0646\u062f\u0645\u0627 \u062a\u0648\u062c\u062f \u0627\u0644\u0645\u0641\u0627\u062a\u064a\u062d.',
  'ad.fbOk': '\u0645\u0648\u062c\u0648\u062f',
  'ad.fbMissing': '\u0645\u0641\u0642\u0648\u062f',
  'ad.fbStepsTitle': '\u0643\u064a\u0641\u064a\u0629 \u0627\u0644\u062a\u0641\u0639\u064a\u0644 (4 \u062e\u0637\u0648\u0627\u062a)',
  'ad.fbStep1': '\u0623\u0646\u0634\u0626 \u0645\u0634\u0631\u0648\u0639\u0627 \u0641\u064a console.firebase.google.com \u0648\u0633\u062c\u0651\u0644 \u00ab\u062a\u0637\u0628\u064a\u0642 \u0648\u064a\u0628\u00bb (\u0623\u064a\u0642\u0648\u0646\u0629 </>).',
  'ad.fbStep2': '\u0627\u0646\u0633\u062e \u0627\u0644\u0645\u0641\u0627\u062a\u064a\u062d \u0627\u0644\u0623\u0631\u0628\u0639\u0629 (apiKey\u060c projectId\u060c messagingSenderId\u060c appId) \u0648\u0644\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a \u0641\u064a \u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0645\u0641\u062a\u0627\u062d VAPID (\u0625\u0639\u062f\u0627\u062f\u0627\u062a \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u2192 Cloud Messaging).',
  'ad.fbStep3': '\u0627\u0644\u0635\u0642\u0647\u0627 \u0641\u064a Vercel (Settings \u2192 Environment Variables) \u0628\u0623\u0633\u0645\u0627\u0621 NEXT_PUBLIC_FIREBASE_* \u0627\u0644\u062f\u0642\u064a\u0642\u0629 \u062b\u0645 \u0623\u0639\u062f \u0627\u0644\u0646\u0634\u0631 \u2014 \u0623\u0648 \u0641\u064a .env.local \u0644\u0644\u0627\u062e\u062a\u0628\u0627\u0631 \u0627\u0644\u0645\u062d\u0644\u064a.',
  'ad.fbStep4': '\u0639\u062f \u0625\u0644\u0649 \u0647\u0646\u0627: \u0633\u062a\u0635\u0628\u062d \u0627\u0644\u0634\u0639\u0627\u0631\u0627\u062a \u062e\u0636\u0631\u0627\u0621 \u0648\u0633\u062a\u0643\u0648\u0646 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a/\u0627\u0644\u062a\u062d\u0644\u064a\u0644\u0627\u062a \u0645\u0641\u0639\u0644\u0629 (\u0627\u0644\u0645\u0631\u0634\u062f\u060c \u0627\u0644\u062e\u0637\u0648\u0629 5\u060c \u064a\u062d\u0641\u0638 \u0647\u0630\u0647 \u0627\u0644\u0645\u0641\u0627\u062a\u064a\u062d \u0623\u064a\u0636\u0627).',
  'ad.fbNote': '\u0645\u0641\u0627\u062a\u064a\u062d NEXT_PUBLIC_* \u0639\u0627\u0645\u0629 \u0628\u0627\u0644\u062a\u0635\u0645\u064a\u0645 (SDK \u0627\u0644\u0641\u064a\u0631\u0628\u0627\u064a\u0632 \u064a\u0639\u0645\u0644 \u0641\u064a \u0627\u0644\u0645\u062a\u0635\u0641\u062d). \u0627\u0644\u0623\u0645\u0627\u0646 \u0641\u064a \u0642\u0648\u0627\u0639\u062f Firebase \u0648\u062e\u0627\u062f\u0645\u0643.',
""",
    'sw': """  'u.viewProfile': 'Tazama wasifu',
  'ad.fbTitle': 'Firebase (arifa za push na uchambuzi)',
  'ad.fbDesc': 'Iko tayari kuwasha: weka funguo za mradi wako wa Firebase na jopo hili linakuwa kijani \u2014 bila kutuma kodi mpya. SDK inapakiwa tu funguo zikipatikana.',
  'ad.fbOk': 'Sawa',
  'ad.fbMissing': 'Inakosekana',
  'ad.fbStepsTitle': 'Jinsi ya kuwasha (hatua 4)',
  'ad.fbStep1': 'Fungua mradi kwenye console.firebase.google.com na sajili \u00abWeb App\u00bb (aikoni </>).',
  'ad.fbStep2': 'Nakili funguo 4 (apiKey, projectId, messagingSenderId, appId) na, kwa push ya kivinjari, funguo ya VAPID (Mipangilio \u2192 Cloud Messaging).',
  'ad.fbStep3': 'Weka kwenye Vercel (Settings \u2192 Environment Variables) kwa majina kamili ya NEXT_PUBLIC_FIREBASE_* kisha utume tena \u2014 au kwenye .env.local kwa majaribio ya mitaa.',
  'ad.fbStep4': 'Rudi hapa: lebo zinakuwa kijani na arifa/uchambuzi huwaka (mchawi, hatua ya 5, pia huhifadhi funguo hizi).',
  'ad.fbNote': 'Funguo za NEXT_PUBLIC_* ni za umma kwa muundo (SDK ya Firebase inaendeshwa kwenye kivinjari). Usalama uko kwenye kanuni za Firebase na seva yako.',
""",
    'zh': """  'u.viewProfile': '\u67e5\u770b\u4e2a\u4eba\u8d44\u6599',
  'ad.fbTitle': 'Firebase\uff08\u63a8\u9001\u901a\u77e5\u4e0e\u5206\u6790\uff09',
  'ad.fbDesc': '\u968f\u65f6\u53ef\u542f\u7528\uff1a\u7c98\u8d34\u4f60\u7684 Firebase \u9879\u76ee\u5bc6\u94a5\uff0c\u6b64\u9762\u677f\u5373\u53d8\u7eff \u2014 \u65e0\u9700\u91cd\u65b0\u90e8\u7f72\u4ee3\u7801\u3002\u53ea\u6709\u5bc6\u94a5\u5b58\u5728\u65f6\u624d\u4f1a\u52a0\u8f7d SDK\u3002',
  'ad.fbOk': '\u6b63\u5e38',
  'ad.fbMissing': '\u7f3a\u5931',
  'ad.fbStepsTitle': '\u5982\u4f55\u542f\u7528\uff084 \u6b65\uff09',
  'ad.fbStep1': '\u5728 console.firebase.google.com \u521b\u5efa\u9879\u76ee\u5e76\u6ce8\u518c\u4e00\u4e2a\u300cWeb \u5e94\u7528\u300d\uff08</> \u56fe\u6807\uff09\u3002',
  'ad.fbStep2': '\u590d\u5236 4 \u4e2a\u5bc6\u94a5\uff08apiKey\u3001projectId\u3001messagingSenderId\u3001appId\uff09\uff1b\u5982\u9700\u6d4f\u89c8\u5668\u63a8\u9001\uff0c\u518d\u52a0 VAPID \u5bc6\u94a5\uff08\u9879\u76ee\u8bbe\u7f6e \u2192 Cloud Messaging\uff09\u3002',
  'ad.fbStep3': '\u7c98\u8d34\u5230 Vercel\uff08Settings \u2192 Environment Variables\uff09\uff0c\u540d\u79f0\u5fc5\u987b\u4e0e NEXT_PUBLIC_FIREBASE_* \u5b8c\u5168\u4e00\u81f4\uff0c\u7136\u540e\u91cd\u65b0\u90e8\u7f72 \u2014 \u6216\u653e\u5165 .env.local \u672c\u5730\u6d4b\u8bd5\u3002',
  'ad.fbStep4': '\u56de\u5230\u8fd9\u91cc\uff1a\u6807\u7b7e\u53d8\u7eff\uff0c\u63a8\u9001/\u5206\u6790\u5373\u5df2\u542f\u7528\uff08\u5411\u5bfc\u7b2c 5 \u6b65\u4e5f\u4f1a\u4fdd\u5b58\u8fd9\u4e9b\u5bc6\u94a5\uff09\u3002',
  'ad.fbNote': 'NEXT_PUBLIC_* \u5bc6\u94a5\u672c\u5c31\u662f\u516c\u5f00\u7684\uff08Firebase SDK \u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\uff09\u3002\u5b89\u5168\u9760 Firebase \u89c4\u5219\u548c\u4f60\u7684\u670d\u52a1\u5668\u3002',
""",
}

FILES = [
    (pathlib.Path('/home/z/my-project/src/lib/i18n/dicts-1.ts'), ['pt', 'en', 'es']),
    (pathlib.Path('/home/z/my-project/src/lib/i18n/dicts-2.ts'), ['fr', 'de', 'ar']),
    (pathlib.Path('/home/z/my-project/src/lib/i18n/dicts-3.ts'), ['sw', 'zh']),
]

total = 0
for path, langs in FILES:
    s = path.read_text(encoding='utf-8')
    lines = s.split('\n')
    idxs = [i for i, ln in enumerate(lines) if ln.startswith("  'u.notFound': ")]
    if len(idxs) != len(langs):
        print(f'FAIL {path.name}: esperava {len(langs)} \u00e2ncoras u.notFound, achei {len(idxs)}')
        sys.exit(1)
    # percorrer por ordem (idiomas na ordem do ficheiro)
    for lang, i in zip(langs, idxs):
        block = BLOCKS[lang]
        if block in s:
            print(f'SKIP {path.name}:{lang} (bloco j\u00e1 presente)')
            continue
        lines.insert(i + 1, block.rstrip('\n'))
        s = '\n'.join(lines)
        lines = s.split('\n')  # re-split ap\u00f3s muta\u00e7\u00e3o (\u00edndices mudam)
        total += 11
        print(f'OK   {path.name}:{lang} (+11 chaves)')
    path.write_text(s, encoding='utf-8')

print(f'TOTAL: {total} inser\u00e7\u00f5es')
