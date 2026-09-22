#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.37 (lote M): i18n — remove as chaves da IA on-device (cb.od*, funcionalidade
apagada por pedido do utilizador), adiciona cb.noProvider (erro claro quando não
há provedor de IA) e reescreve as dicas do admin (CarsaiBrain só é contexto)."""
import io, sys, pathlib, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

REMOVE_KEYS = [
    'cb.odTitle', 'cb.odDesc', 'cb.odMulti', 'cb.odSmall', 'cb.odLoad',
    'cb.odLoading', 'cb.odReady', 'cb.odOff', 'cb.odError', 'cb.odUnsupported',
]

# k: [pt, en, es, fr, de, ar, sw, zh]
ADD = {
 'cb.noProvider': [
   'Nenhum provedor de IA está configurado — o administrador deve escolher um provedor e uma chave em Admin → Definições → Chatbot.',
   'No AI provider is configured — the administrator must pick a provider and key in Admin → Settings → Chatbot.',
   'No hay proveedor de IA configurado — el administrador debe elegir un proveedor y una clave en Admin → Ajustes → Chatbot.',
   'Aucun fournisseur d’IA n’est configuré — l’administrateur doit choisir un fournisseur et une clé dans Admin → Paramètres → Chatbot.',
   'Kein KI-Anbieter konfiguriert — der Administrator muss unter Admin → Einstellungen → Chatbot Anbieter und Schlüssel festlegen.',
   'لا يوجد مزود ذكاء اصطناعي مُهيَّأ — على المسؤول اختيار مزود ومفتاح في الإدارة ← الإعدادات ← روبوت المحادثة.',
   'Hakuna mtoa huduma wa AI aliyeusanidi — msimamizi lazima achague mtoa huduma na ufunguo katika Admin → Mipangilio → Chatbot.',
   '未配置任何 AI 服务商 — 管理员需在“管理后台 → 设置 → 聊天机器人”中选择服务商并填入密钥。',
 ],
}

REPLACE = {
 'ad.aiHint': [
   'Escolhe um provedor abaixo e cola a chave — ex.: o OpenRouter tem modelos gratuitos (meta-llama/llama-3.3-70b-instruct:free) com qualidade total. Também funcionam sozinhas as chaves por variáveis de ambiente no Vercel (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). O CarsaiBrain envia contexto (catálogo, aulas, página actual) à IA — só a IA responde.',
   'Pick a provider below and paste the key — e.g. OpenRouter has free models (meta-llama/llama-3.3-70b-instruct:free) with full quality. Environment keys on Vercel also work automatically (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). CarsaiBrain only feeds context (catalogue, lessons, current page) to the AI — only the AI answers.',
   'Elige un proveedor abajo y pega la clave — p. ej., OpenRouter tiene modelos gratuitos (meta-llama/llama-3.3-70b-instruct:free) con calidad total. Las claves por variables de entorno en Vercel también funcionan solas (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). CarsaiBrain solo envía contexto (catálogo, lecciones, página actual) a la IA — solo responde la IA.',
   'Choisissez un fournisseur ci-dessous et collez la clé — ex. : OpenRouter propose des modèles gratuits (meta-llama/llama-3.3-70b-instruct:free) avec une qualité totale. Les clés via variables d’environnement sur Vercel fonctionnent aussi automatiquement (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). CarsaiBrain ne fournit que le contexte (catalogue, leçons, page actuelle) à l’IA — seule l’IA répond.',
   'Wähle unten einen Anbieter und füge den Schlüssel ein — z. B. hat OpenRouter kostenlose Modelle (meta-llama/llama-3.3-70b-instruct:free) mit voller Qualität. Auch Umgebungsvariablen auf Vercel wirken automatisch (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). CarsaiBrain liefert der KI nur Kontext (Katalog, Lektionen, aktuelle Seite) — nur die KI antwortet.',
   'اختر مزودًا أدناه والصق المفتاح — مثلاً يوفر OpenRouter نماذج مجانية (meta-llama/llama-3.3-70b-instruct:free) بجودة كاملة. تعمل المفاتيح عبر متغيرات البيئة على Vercel تلقائيًا أيضًا (OPENROUTER_API_KEY، GROQ_API_KEY، OPENAI_API_KEY، GEMINI_API_KEY، ZAI_BASE_URL). يرسل CarsaiBrain السياق فقط (الكتالوج، الدروس، الصفحة الحالية) إلى الذكاء الاصطناعي — وهو وحده من يجيب.',
   'Chagua mtoa huduma hapa chini na weka ufunguo — kwa mfano OpenRouter ina modeli za bure (meta-llama/llama-3.3-70b-instruct:free) zenye ubora kamili. Ufunguo kwa vigezo vya mazingira kwenye Vercel unafanya kiotomatiki pia (OPENROUTER_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, ZAI_BASE_URL). CarsaiBrain hupeleka muktadha tu (katalogi, masomo, ukurasa uliopo) kwa AI — AI pekee ndiye hujibu.',
   '在下方选择服务商并粘贴密钥——例如 OpenRouter 提供免费模型（meta-llama/llama-3.3-70b-instruct:free），质量完整。Vercel 上的环境变量密钥也会自动生效（OPENROUTER_API_KEY、GROQ_API_KEY、OPENAI_API_KEY、GEMINI_API_KEY、ZAI_BASE_URL）。CarsaiBrain 只向 AI 提供上下文（目录、课时、当前页面）——只有 AI 负责回答。',
 ],
 'ad.providerHint': [
   'Z.ai funciona sem chave (SDK integrada; no Vercel define ZAI_BASE_URL e ZAI_API_KEY). Se o provedor escolhido falhar, o CarsaiBot tenta automaticamente qualquer provedor com chave em variáveis de ambiente. Sem nenhum, devolve um erro claro — não há respostas locais.',
   'Z.ai works without a key (built-in SDK; on Vercel set ZAI_BASE_URL and ZAI_API_KEY). If the chosen provider fails, CarsaiBot automatically tries any provider with an environment key. With none available it returns a clear error — there are no local answers.',
   'Z.ai funciona sin clave (SDK integrada; en Vercel define ZAI_BASE_URL y ZAI_API_KEY). Si el proveedor elegido falla, CarsaiBot prueba automáticamente cualquier proveedor con clave en variables de entorno. Sin ninguno, devuelve un error claro — no hay respuestas locales.',
   'Z.ai fonctionne sans clé (SDK intégré ; sur Vercel, définissez ZAI_BASE_URL et ZAI_API_KEY). Si le fournisseur choisi échoue, CarsaiBot essaie automatiquement tout fournisseur ayant une clé d’environnement. Sans aucun, il renvoie une erreur claire — pas de réponses locales.',
   'Z.ai funktioniert ohne Schlüssel (integriertes SDK; auf Vercel ZAI_BASE_URL und ZAI_API_KEY setzen). Schlägt der gewählte Anbieter fehl, probiert CarsaiBot automatisch jeden Anbieter mit Umgebungsschlüssel. Ohne einen davon gibt es eine klare Fehlermeldung — keine lokalen Antworten.',
   'يعمل Z.ai بدون مفتاح (SDK مدمجة؛ على Vercel عرّف ZAI_BASE_URL و ZAI_API_KEY). إذا فشل المزود المختار، يجرب CarsaiBot تلقائيًا أي مزود لديه مفتاح في متغيرات البيئة. دون أي منها يُعاد خطأ واضح — لا توجد ردود محلية.',
   'Z.ai inafanya kazi bila ufunguo (SDK iliyojengwa; kwenye Vercel weka ZAI_BASE_URL na ZAI_API_KEY). Ikiwa mtoa huduma aliyechaguliwa faili, CarsaiBot hu jaribu kiotomatiki mtoa huduma yeyote aliye na ufunguo wa vigezo vya mazingira. Bila yeyote, inarudisha kosa wazi — hakuna majibu ya ndani.',
   'Z.ai 无需密钥即可工作（内置 SDK；在 Vercel 上设置 ZAI_BASE_URL 和 ZAI_API_KEY）。若所选服务商失败，CarsaiBot 会自动尝试任何在环境变量中配置了密钥的服务商。若都没有，则返回明确错误——没有本地回答。',
 ],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {
    1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
    2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
    3: [('SW', 'sw'), ('ZH', 'zh')],
}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    # 1) remover chaves cb.od* (todas as línguas do ficheiro)
    for key in REMOVE_KEYS:
        src, n = re.subn(rf"  '{re.escape(key)}': .*,\n", '', src)
        if n == 0:
            print(f'AVISO: {key} não encontrada em dicts-{fi}')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]
        # separar o fecho '}' do dicionário (as inserções têm de ficar ANTES dele)
        stripped = seg.rstrip()
        idx = stripped.rfind('\n}')
        if idx < 0:
            print(f'ERRO: fecho do objecto {obj_name} não encontrado'); sys.exit(1)
        seg = stripped[:idx + 1] + '\n'  # corpo até ao '\n' antes do '}'
        # 2) substituir dicas do admin (adicionar se ainda não existir na língua)
        for key, vals in REPLACE.items():
            seg, n = re.subn(rf"  '{re.escape(key)}': .*,\n", f"  '{key}': '{esc(vals[li])}',\n", seg, count=1)
            if n == 0:
                print(f'nota: {key} inexistente em {obj_name} — adicionada')
                seg = seg.rstrip() + f"\n  '{key}': '{esc(vals[li])}',\n"
        # 3) acrescentar chaves novas
        new_entries = [f"'{key}': '{esc(vals[li])}'" for key, vals in ADD.items() if f"'{key}':" not in seg]
        if new_entries:
            inject = '\n  // v2.37\n  ' + ',\n  '.join(new_entries) + ',\n'
            seg = seg.rstrip() + inject
        src = src[:start] + seg + '\n}' + src[seg_end:]
    path.write_text(src, encoding='utf-8')
    print(f'dicts-{fi}.ts actualizado')

print('OK — i18n v2.37')

# ── PONTO 2 (rev2): ad.chatTestAllFail / ad.chatTestLocal já não prometem fallback local ──
REPLACE2 = {
 'ad.chatTestAllFail': [
   'Nenhum provedor respondeu — sem IA configurada o CarsaiBot devolve um erro claro aos utilizadores. Corrija a configuração acima (ou defina chaves por variáveis de ambiente no Vercel).',
   'No provider responded — with no AI configured the CarsaiBot returns a clear error to users. Fix the configuration above (or set env keys on Vercel).',
   'Ningún proveedor respondió — sin IA configurada, CarsaiBot devuelve un error claro a los usuarios. Corrige la configuración de arriba (o define claves por variables de entorno en Vercel).',
   'Aucun fournisseur n\'a répondu — sans IA configurée, CarsaiBot renvoie une erreur claire aux utilisateurs. Corrigez la configuration ci-dessus (ou définissez des clés d\'environnement sur Vercel).',
   'Kein Anbieter hat geantwortet — ohne konfigurierte KI gibt der CarsaiBot den Nutzern eine klare Fehlermeldung. Korrigiere die Konfiguration oben (oder setze Umgebungsvariablen auf Vercel).',
   'لم يرد أي مزود — بدون ذكاء اصطناعي مُهيَّأ، يعيد CarsaiBot خطأً واضحاً للمستخدمين. صحّح الإعدادات أعلاه (أو عيّن المفاتيح في متغيرات البيئة على Vercel).',
   'Hakuna mtoa huduma aliyejibu — bila AI iliyosanidiwa, CarsaiBot inarudisha kosa wazi kwa watumiaji. Rekebisha usanidi hapo juu (au weka funguo za vigezo vya mazingira kwenye Vercel).',
   '没有任何服务商响应——未配置 AI 时，CarsaiBot 会向用户返回明确错误。请修正上方配置（或在 Vercel 上设置环境变量密钥）。',
 ],
 'ad.chatTestLocal': [
   'Sem motor local: o CarsaiBrain fornece apenas contexto (catálogo, aulas, página actual) à IA — só os provedores respondem.',
   'No local engine: CarsaiBrain only feeds context (catalogue, lessons, current page) to the AI — only providers answer.',
   'Sin motor local: CarsaiBrain solo envía contexto (catálogo, lecciones, página actual) a la IA — solo responden los proveedores.',
   'Pas de moteur local : CarsaiBrain ne fournit que le contexte (catalogue, leçons, page actuelle) à l\'IA — seuls les fournisseurs répondent.',
   'Keine lokale Engine: CarsaiBrain liefert der KI nur Kontext (Katalog, Lektionen, aktuelle Seite) — nur Anbieter antworten.',
   'لا يوجد محرك محلي: يرسل CarsaiBrain السياق فقط (الكتالوج، الدروس، الصفحة الحالية) إلى الذكاء الاصطناعي — المزودون وحدهم يجيبون.',
   'Hakuna injini ya ndani: CarsaiBrain hupeleka muktadha tu (katalogi, masomo, ukurasa uliopo) kwa AI — watoa huduma pekee ndio hujibu.',
   '没有本地引擎：CarsaiBrain 只向 AI 提供上下文（目录、课时、当前页面）——只有服务商负责回答。',
 ],
}

for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado (rev2)'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]
        for key, vals in REPLACE2.items():
            seg, n = re.subn(rf"  '{re.escape(key)}': .*,\n", f"  '{key}': '{esc(vals[li])}',\n", seg, count=1)
            if n == 0:
                print(f'AVISO rev2: {key} não encontrada em {obj_name}')
        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print('OK — rev2 chatTest strings')
