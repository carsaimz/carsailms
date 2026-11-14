# -*- coding: utf-8 -*-
"""i18n pass: remove cb.local* (on-device mode gone), add ad.local* (server brain UI)."""
import io, re

REMOVE = ['cb.localEnable', 'cb.localDisable', 'cb.localOffer', 'cb.localLoading', 'cb.localFail', 'cb.localEngine']

NEW = {
    'pt': [
        ('ad.localProvider', 'IA local no servidor (GGUF, sem API)'),
        ('ad.localUrl', 'Modelo do chatbot (GGUF)'),
        ('ad.localUrlHint', 'Vazio = LFM2.5-230M Heretic oficial (Q4_K_M, ≈146 MB). Podes colar outro «repo:quant» da HuggingFace ou um URL https directo a um .gguf — o backend descarrega UMA vez para o cache do servidor e gere-o sozinho: o utilizador não descarrega nada e nenhuma API externa de IA é chamada. A 1.ª resposta pode demorar mais (download + montagem em memória).'),
    ],
    'en': [
        ('ad.localProvider', 'Server-side local AI (GGUF, no API)'),
        ('ad.localUrl', 'Chatbot model (GGUF)'),
        ('ad.localUrlHint', 'Empty = the official LFM2.5-230M Heretic (Q4_K_M, ≈146 MB). Paste another HuggingFace «repo:quant» or a direct https URL to a .gguf — the backend downloads it ONCE to the server cache and manages it by itself: the user downloads nothing and no external AI API is called. The first answer may take longer (download + load).'),
    ],
    'es': [
        ('ad.localProvider', 'IA local en el servidor (GGUF, sin API)'),
        ('ad.localUrl', 'Modelo del chatbot (GGUF)'),
        ('ad.localUrlHint', 'Vacío = LFM2.5-230M Heretic oficial (Q4_K_M, ≈146 MB). Pega otro «repo:quant» de HuggingFace o un URL https directo a un .gguf — el backend lo descarga UNA vez a la caché del servidor y lo gestiona solo: el usuario no descarga nada y no se llama a ninguna API de IA externa. La primera respuesta puede tardar más (descarga + carga).'),
    ],
    'fr': [
        ('ad.localProvider', 'IA locale sur le serveur (GGUF, sans API)'),
        ('ad.localUrl', 'Modèle du chatbot (GGUF)'),
        ('ad.localUrlHint', 'Vide = LFM2.5-230M Heretic officiel (Q4_K_M, ≈146 MB). Colle un autre « repo:quant » HuggingFace ou une URL https directe vers un .gguf — le backend le télécharge UNE fois dans le cache du serveur et le gère seul : aucun téléchargement côté utilisateur et aucune API d\\\'IA externe n\\\'est appelée. La première réponse peut être plus longue (téléchargement + chargement).'),
    ],
    'de': [
        ('ad.localProvider', 'Lokale KI auf dem Server (GGUF, ohne API)'),
        ('ad.localUrl', 'Chatbot-Modell (GGUF)'),
        ('ad.localUrlHint', 'Leer = das offizielle LFM2.5-230M Heretic (Q4_K_M, ≈146 MB). Einfach ein anderes «repo:quant» von HuggingFace oder eine direkte https-URL zu einer .gguf-Datei einfügen — das Backend lädt sie EINMAL in den Server-Cache und verwaltet sie selbst: der Nutzer lädt nichts herunter und es wird keine externe KI-API aufgerufen. Die erste Antwort kann länger dauern (Download + Laden).'),
    ],
    'ar': [
        ('ad.localProvider', 'ذكاء محلي على الخادم (GGUF، بدون واجهة برمجية)'),
        ('ad.localUrl', 'نموذج المساعد (GGUF)'),
        ('ad.localUrlHint', 'فارغ = LFM2.5-230M Heretic الرسمي (Q4_K_M، ≈146 ميغابايت). يمكن لصق «repo:quant» آخر من HuggingFace أو رابط https مباشر لملف gguf — يقوم الخادم بتنزيله مرة واحدة إلى ذاكرة الخادم المؤقتة ويديره تلقائياً: المستخدم لا يُنزّل شيئاً ولا تُستدعى أي واجهة برمجية خارجية للذكاء الاصطناعي. قد تستغرق الإجابة الأولى وقتاً أطول (تنزيل + تحميل).'),
    ],
    'sw': [
        ('ad.localProvider', 'AI ya ndani kwenye seva (GGUF, bila API)'),
        ('ad.localUrl', 'Modeli ya chatbot (GGUF)'),
        ('ad.localUrlHint', 'Wazi = LFM2.5-230M Heretic rasmi (Q4_K_M, ≈146 MB). Weka «repo:quant» nyingine kutoka HuggingFace au URL ya https moja kwa moja kwa faili la .gguf — seva hupakua mara MOJA kwenye cache yake na kuisimamia yenyewe: mtumiaji hapakui chochote wala API ya nje ya AI haitumiki. Jibu la kwanza linaweza kuchukua muda mrefu (upakuaji + upakiaji).'),
    ],
    'zh': [
        ('ad.localProvider', '服务器本地大模型（GGUF，无需外部 API）'),
        ('ad.localUrl', '聊天机器人模型（GGUF）'),
        ('ad.localUrlHint', '留空 = 官方 LFM2.5-230M Heretic（Q4_K_M，约 146 MB）。可粘贴 HuggingFace 的其他 «repo:quant» 或直接指向 .gguf 的 https 链接——后端只下载一次到服务器缓存并自行管理：用户无需下载任何东西，也不调用任何外部 AI API。首次回答可能较慢（下载 + 加载）。'),
    ],
}

LANG_FILE = {
    'pt': '/home/z/my-project/src/lib/i18n/dict-pt.ts',
    'en': '/home/z/my-project/src/lib/i18n/dict-en.ts',
    'es': '/home/z/my-project/src/lib/i18n/dict-es.ts',
    'fr': '/home/z/my-project/src/lib/i18n/dict-fr.ts',
    'de': '/home/z/my-project/src/lib/i18n/dict-de.ts',
    'ar': '/home/z/my-project/src/lib/i18n/dict-ar.ts',
    'sw': '/home/z/my-project/src/lib/i18n/dict-sw.ts',
    'zh': '/home/z/my-project/src/lib/i18n/dict-zh.ts',
}

for lang, path in LANG_FILE.items():
    text = io.open(path, encoding='utf-8').read()
    removed = 0
    for key in REMOVE:
        text, n = re.subn(r"^\s*'" + re.escape(key) + r"':\s*'.*?',?\s*\n", '', text, flags=re.M)
        removed += n
    # insert new keys after ad.providerHint entry
    lines = []
    inserted = 0
    for line in text.split('\n'):
        lines.append(line)
        m = re.match(r"^\s*'ad\.providerHint':\s*'(?:[^']|\\')*'", line)
        if m:
            for key, val in NEW[lang]:
                lines.append(f"  '{key}': '{val}',")
                inserted += 1
    new_text = '\n'.join(lines)
    io.open(path, 'w', encoding='utf-8').write(new_text)
    print(f"{lang}: removed={removed} inserted={inserted}")
