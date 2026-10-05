#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.95.0: insere as chaves i18n novas (11 × 8 idiomas = 88 entradas):
  au.ssoWith      — prefixo do botão OAuth genérico («Continuar com Facebook»)
  ad.fbFApi/fbFProject/fbFSender/fbFApp/fbFVapid/fbFBucket — campos Firebase na BD
  ad.fbViaDb/fbViaEnv — badges de origem da config (BD vs env)
  ad.fbWebNote    — App ID web ≠ google-services.json (Android)
  ad.fbDbHint     — guardar = grava na BD, sem redeploy
Âncora: 'u.notFound' (uma ocorrência por idioma, procura EM AVANÇO — lição v2.94).
Idempotência POR BLOCO (lição v2.91.1): só SKIPa a entrada se a 1.ª linha EXATA
já existir. Uso: python3 scripts/insert-i18n-v2950.py
Depois: node scripts/i18n-audit.mjs
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (ficheiro, idioma, ssoWith, fbFApi, fbFProject, fbFSender, fbFApp, fbFVapid, fbFBucket, fbViaDb, fbViaEnv, fbWebNote, fbDbHint)
LANGS = [
    ('src/lib/i18n/dicts-1.ts', 'PT',
     'Continuar com',
     'Chave de API (web)',
     'ID do projecto',
     'ID do remetente (messaging)',
     'ID da aplicação (web)',
     'VAPID (Web Push do FCM)',
     'Storage bucket (opcional)',
     'BD',
     'env',
     'As chaves web do Firebase são PÚBLICAS por natureza (identificadores, não segredos). O App ID aqui é o da app WEB da consola Firebase — o google-services.json só traz as apps Android.',
     'Guarda as Definições para gravar na base de dados — funciona logo, sem redeploy. Campos vazios caem nas variáveis de ambiente (Vercel), se existirem.'),
    ('src/lib/i18n/dicts-1.ts', 'EN',
     'Continue with',
     'API key (web)',
     'Project ID',
     'Sender ID (messaging)',
     'App ID (web)',
     'VAPID (FCM web push)',
     'Storage bucket (optional)',
     'DB',
     'env',
     'Firebase web keys are PUBLIC by design (identifiers, not secrets). The App ID here is the WEB app’s from the Firebase console — google-services.json only carries the Android apps.',
     'Save Settings to write to the database — works immediately, no redeploy needed. Empty fields fall back to environment variables (Vercel), if set.'),
    ('src/lib/i18n/dicts-1.ts', 'ES',
     'Continuar con',
     'Clave de API (web)',
     'ID del proyecto',
     'ID del remitente (messaging)',
     'ID de la aplicación (web)',
     'VAPID (Web Push de FCM)',
     'Storage bucket (opcional)',
     'BD',
     'env',
     'Las claves web de Firebase son PÚBLICAS por naturaleza (identificadores, no secretos). El App ID aquí es el de la app WEB de la consola Firebase — el google-services.json sólo trae las apps Android.',
     'Guarda las Definiciones para grabar en la base de datos — funciona de inmediato, sin redeploy. Los campos vacíos usan las variables de entorno (Vercel), si existen.'),
    ('src/lib/i18n/dicts-2.ts', 'FR',
     'Continuer avec',
     'Clé d’API (web)',
     'ID du projet',
     'ID de l’expéditeur (messaging)',
     'ID de l’application (web)',
     'VAPID (Web Push du FCM)',
     'Bucket de stockage (optionnel)',
     'BD',
     'env',
     'Les clés web Firebase sont PUBLIQUES par nature (identifiants, pas des secrets). L’App ID ici est celui de l’app WEB de la console Firebase — le google-services.json ne contient que les apps Android.',
     'Enregistrez les Paramètres pour écrire dans la base de données — fonctionne immédiatement, sans redéploiement. Les champs vides retombent sur les variables d’environnement (Vercel), si définies.'),
    ('src/lib/i18n/dicts-2.ts', 'DE',
     'Weiter mit',
     'API-Schlüssel (Web)',
     'Projekt-ID',
     'Absender-ID (Messaging)',
     'App-ID (Web)',
     'VAPID (Web-Push von FCM)',
     'Storage-Bucket (optional)',
     'DB',
     'env',
     'Firebase-Web-Keys sind von Natur aus ÖFFENTLICH (Kennungen, keine Geheimnisse). Die App-ID hier stammt aus der WEB-App der Firebase-Konsole — die google-services.json enthält nur die Android-Apps.',
     'Speichere die Einstellungen, um in die Datenbank zu schreiben — wirkt sofort, ohne Redeploy. Leere Felder greifen auf Umgebungsvariablen (Vercel) zurück, falls gesetzt.'),
    ('src/lib/i18n/dicts-2.ts', 'AR',
     'المتابعة باستخدام',
     'مفتاح API (الويب)',
     'معرّف المشروع',
     'معرّف المرسل (messaging)',
     'معرّف التطبيق (الويب)',
     'VAPID (إشعارات الويب من FCM)',
     'حافظة التخزين (اختياري)',
     'قاعدة البيانات',
     'متغيرات البيئة',
     'مفاتيح الويب في Firebase عامة بطبيعتها (معرّفات وليست أسراراً). معرّف التطبيق هنا هو الخاص بتطبيق الويب في لوحة Firebase — ملف google-services.json يخص تطبيقات أندرويد فقط.',
     'احفظ الإعدادات للكتابة في قاعدة البيانات — يعمل فوراً دون إعادة نشر. الحقول الفارغة ترجع إلى متغيرات البيئة (Vercel) إن وُجدت.'),
    ('src/lib/i18n/dicts-3.ts', 'SW',
     'Endelea na',
     'Ufunguo wa API (wavuti)',
     'Kitambulisho cha mradi',
     'Kitambulisho cha mtumaji (messaging)',
     'Kitambulisho cha programu (wavuti)',
     'VAPID (Web Push ya FCM)',
     'Sehemu ya hifadhi (hiari)',
     'Hifadhidata',
     'env',
     'Funguo za wavuti za Firebase ni ZA UMMA kwa asili (vitambulisho, si siri). Kitambulisho cha programu hapa ni cha programu ya WAVUTI katika console ya Firebase — google-services.json ina programu za Android pekee.',
     'Hifadhi Mipangilio kuandika kwenye hifadhidata — hufanya kazi mara moja, bila redeploy. Sehemu tupu zinatumia vigezo vya mazingira (Vercel), zikiwepo.'),
    ('src/lib/i18n/dicts-3.ts', 'ZH',
     '继续使用',
     'API 密钥（Web）',
     '项目 ID',
     '发送者 ID（Messaging）',
     '应用 ID（Web）',
     'VAPID（FCM 网页推送）',
     '存储桶（可选）',
     '数据库',
     '环境变量',
     'Firebase 网络密钥本质上是公开的（是标识符而非机密）。这里的 App ID 来自 Firebase 控制台中的 Web 应用——google-services.json 只包含 Android 应用。',
     '保存设置即可写入数据库——立即生效，无需重新部署。留空的字段将回退使用环境变量（Vercel，如已设置）。'),
]

def block(*v) -> str:
    sso, fapi, fproj, fsender, fapp, fvapid, fbucket, viadb, viaenv, webnote, dbhint = v
    return (
        f"  // v2.95: OAuth genérico — «Continuar com <Provider>» (só providers activos no Supabase)\n"
        f"  'au.ssoWith': '{sso}',\n"
        f"  // v2.95: Firebase NA BASE DE DADOS (site_settings.fb_*) — colar + guardar, sem redeploy\n"
        f"  'ad.fbFApi': '{fapi}',\n"
        f"  'ad.fbFProject': '{fproj}',\n"
        f"  'ad.fbFSender': '{fsender}',\n"
        f"  'ad.fbFApp': '{fapp}',\n"
        f"  'ad.fbFVapid': '{fvapid}',\n"
        f"  'ad.fbFBucket': '{fbucket}',\n"
        f"  'ad.fbViaDb': '{viadb}',\n"
        f"  'ad.fbViaEnv': '{viaenv}',\n"
        f"  'ad.fbWebNote': '{webnote}',\n"
        f"  'ad.fbDbHint': '{dbhint}',\n"
    )

FILES = {}
for row in LANGS:
    path, lang = row[0], row[1]
    FILES.setdefault(path, []).append((lang, block(*row[2:])))

total = 0
for path, entries in FILES.items():
    full = os.path.join(ROOT, path)
    with open(full, 'r', encoding='utf-8') as f:
        s = f.read()
    anchor = "'u.notFound'"
    if anchor not in s:
        print(f'ERRO: âncora {anchor} não encontrada em {path}')
        continue
    search_from = 0
    for lang, blk in entries:
        first_line = blk.splitlines()[1].strip()  # [0] é comentário — idempotência pela 1.ª chave
        idx = s.find(anchor, search_from)
        if idx == -1:
            print(f'ERRO {path} [{lang}]: âncora esgotada (ordem das línguas?)')
            break
        search_from = idx + len(anchor)
        if first_line in s:
            print(f'SKIP {path} [{lang}]: {first_line}')
            continue
        s = s[:idx] + blk + s[idx:]
        search_from += len(blk)
        total += 1
        print(f'OK   {path} [{lang}]: 11 chaves inseridas antes de {anchor}')
    with open(full, 'w', encoding='utf-8') as f:
        f.write(s)

print(f'\n✅ {total} blocos inseridos (esperados 8 — o resto SKIPa em reexecuções)')
