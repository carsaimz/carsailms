#!/usr/bin/env python3
# Carsai LMS — v2.166 (EJ): i18n do multi-provedor
# 1) remove ad.localProvider / ad.localUrl / ad.localUrlHint (motor GGUF retirado)
# 2) actualiza ad.providerHint / ad.aiHint / ad.chatTestHint / ad.chatTestLocal
# 3) insere as chaves ad.prov* (editor multi-provedor)
import io, os, re

BASE = os.path.join(os.path.join(os.path.dirname(__file__), '..'), 'src', 'lib', 'i18n')
FILES = ['dict-pt.ts', 'dict-en.ts', 'dict-es.ts', 'dict-fr.ts', 'dict-de.ts', 'dict-ar.ts', 'dict-sw.ts', 'dict-zh.ts']

REMOVE = ['ad.localProvider', 'ad.localUrl', 'ad.localUrlHint']

NEW_KEYS = {
    'ad.provFallbackHint': {
        'dict-pt.ts': 'O provedor PRIORITÁRIO responde primeiro; se falhar, os outros ACTIVOS com chave preenchida entram por esta ordem (fallback). Cada um traz endpoint/modelo por omissão do seu tipo — edita à vontade.',
        'dict-en.ts': 'The PRIORITY provider answers first; if it fails, the other ACTIVE providers with a key filled in try in this order (fallback). Each comes with its kind’s default endpoint/model — edit freely.',
        'dict-es.ts': 'El proveedor PRIORITARIO responde primero; si falla, los otros ACTIVOS con clave entran en este orden (fallback). Cada uno trae endpoint/modelo por defecto de su tipo — edita a voluntad.',
        'dict-fr.ts': 'Le fournisseur PRIORITAIRE répond en premier ; s’il échoue, les autres ACTIFS avec une clé entrent dans cet ordre (fallback). Chacun arrive avec l’endpoint/modèle par défaut de son type — modifiables.',
        'dict-de.ts': 'Der PRIORITÄRE Anbieter antwortet zuerst; schlägt er fehl, versuchen die anderen AKTIVEN mit Schlüssel in dieser Reihenfolge (Fallback). Jeder kommt mit Standard-Endpunkt/Modell seines Typs — frei editierbar.',
        'dict-ar.ts': 'المزوّد ذو الأولوية يجيب أولاً؛ إذا فشل، يدخل المزودون الآخرون النشطون الذين لديهم مفتاح بهذا الترتيب (احتياطي). كل واحد يأتي بنقطة النهاية/النموذج الافتراضيين لنوعه — عدّلهما بحرية.',
        'dict-sw.ts': 'Mtoa huduma WA KWANZA hujibu kwanza; ikifeli, wengine WANAOTUMIKA wenye ufunguo huingia kwa mpangilio huu (fallback). Kila mmoja huja na endpoint/modeli chaguo-msingi za aina yake — badilisha kwa uhuru.',
        'dict-zh.ts': '优先服务商先应答；若失败，其他已启用且填了密钥的服务商按此顺序进入（回退）。每个都自带其类型的默认端点/模型——可自由修改。',
    },
    'ad.provEmpty': {
        'dict-pt.ts': 'Nenhum provedor configurado — adiciona o primeiro abaixo, cola a chave e testa.',
        'dict-en.ts': 'No providers configured — add the first one below, paste the key and test.',
        'dict-es.ts': 'Ningún proveedor configurado — añade el primero abajo, pega la clave y prueba.',
        'dict-fr.ts': 'Aucun fournisseur configuré — ajoute le premier ci-dessous, colle la clé et teste.',
        'dict-de.ts': 'Kein Anbieter konfiguriert — füge unten den ersten hinzu, füge den Schlüssel ein und teste.',
        'dict-ar.ts': 'لا يوجد مزود مُهيَّأ — أضف الأول أدناه، الصق المفتاح واختبر.',
        'dict-sw.ts': 'Hakuna mtoa huduma aliyesanidiwa — ongeza wa kwanza hapa chini, weka ufunguo kisha jaribu.',
        'dict-zh.ts': '尚未配置服务商——在下方添加第一个，粘贴密钥并测试。',
    },
    'ad.provName': {
        'dict-pt.ts': 'Nome', 'dict-en.ts': 'Name', 'dict-es.ts': 'Nombre', 'dict-fr.ts': 'Nom',
        'dict-de.ts': 'Name', 'dict-ar.ts': 'الاسم', 'dict-sw.ts': 'Jina', 'dict-zh.ts': '名称',
    },
    'ad.provAddKind': {
        'dict-pt.ts': 'Tipo de provedor', 'dict-en.ts': 'Provider type', 'dict-es.ts': 'Tipo de proveedor', 'dict-fr.ts': 'Type de fournisseur',
        'dict-de.ts': 'Anbietertyp', 'dict-ar.ts': 'نوع المزود', 'dict-sw.ts': 'Aina ya mtoa huduma', 'dict-zh.ts': '服务商类型',
    },
    'ad.provAdd': {
        'dict-pt.ts': 'Adicionar provedor', 'dict-en.ts': 'Add provider', 'dict-es.ts': 'Añadir proveedor', 'dict-fr.ts': 'Ajouter un fournisseur',
        'dict-de.ts': 'Anbieter hinzufügen', 'dict-ar.ts': 'إضافة مزود', 'dict-sw.ts': 'Ongeza mtoa huduma', 'dict-zh.ts': '添加服务商',
    },
    'ad.provTest': {
        'dict-pt.ts': 'Testar este provedor', 'dict-en.ts': 'Test this provider', 'dict-es.ts': 'Probar este proveedor', 'dict-fr.ts': 'Tester ce fournisseur',
        'dict-de.ts': 'Diesen Anbieter testen', 'dict-ar.ts': 'اختبار هذا المزود', 'dict-sw.ts': 'Jaribu mtoa huduma huu', 'dict-zh.ts': '测试此服务商',
    },
    'ad.provTesting': {
        'dict-pt.ts': 'A testar…', 'dict-en.ts': 'Testing…', 'dict-es.ts': 'Probando…', 'dict-fr.ts': 'Test en cours…',
        'dict-de.ts': 'Teste…', 'dict-ar.ts': 'جارٍ الاختبار…', 'dict-sw.ts': 'Inajaribu…', 'dict-zh.ts': '测试中…',
    },
    'ad.provPriority': {
        'dict-pt.ts': 'Definir como prioritário', 'dict-en.ts': 'Set as priority', 'dict-es.ts': 'Definir como prioritario', 'dict-fr.ts': 'Définir comme prioritaire',
        'dict-de.ts': 'Als prioritär festlegen', 'dict-ar.ts': 'تعيين كذو أولوية', 'dict-sw.ts': 'Weka kama wa kwanza', 'dict-zh.ts': '设为优先',
    },
    'ad.provPriorityBadge': {
        'dict-pt.ts': 'Prioritário', 'dict-en.ts': 'Priority', 'dict-es.ts': 'Prioritario', 'dict-fr.ts': 'Prioritaire',
        'dict-de.ts': 'Prioritär', 'dict-ar.ts': 'أولوية', 'dict-sw.ts': 'Wa kwanza', 'dict-zh.ts': '优先',
    },
    'ad.provUp': {
        'dict-pt.ts': 'Mover para cima', 'dict-en.ts': 'Move up', 'dict-es.ts': 'Subir', 'dict-fr.ts': 'Monter',
        'dict-de.ts': 'Nach oben', 'dict-ar.ts': 'نقل لأعلى', 'dict-sw.ts': 'Hamisha juu', 'dict-zh.ts': '上移',
    },
    'ad.provDown': {
        'dict-pt.ts': 'Mover para baixo', 'dict-en.ts': 'Move down', 'dict-es.ts': 'Bajar', 'dict-fr.ts': 'Descendre',
        'dict-de.ts': 'Nach unten', 'dict-ar.ts': 'نقل لأسفل', 'dict-sw.ts': 'Hamisha chini', 'dict-zh.ts': '下移',
    },
    'ad.provRemove': {
        'dict-pt.ts': 'Remover', 'dict-en.ts': 'Remove', 'dict-es.ts': 'Quitar', 'dict-fr.ts': 'Retirer',
        'dict-de.ts': 'Entfernen', 'dict-ar.ts': 'إزالة', 'dict-sw.ts': 'Ondoa', 'dict-zh.ts': '移除',
    },
    'ad.provEnabled': {
        'dict-pt.ts': 'Activo', 'dict-en.ts': 'Active', 'dict-es.ts': 'Activo', 'dict-fr.ts': 'Actif',
        'dict-de.ts': 'Aktiv', 'dict-ar.ts': 'نشط', 'dict-sw.ts': 'Inatumika', 'dict-zh.ts': '启用',
    },
}

UPDATE_KEYS = {
    'ad.providerHint': {
        'dict-pt.ts': 'Cada provedor traz o endpoint e o modelo por omissão do seu tipo (editáveis). O PROVITÁRIO responde sempre primeiro; se falhar, os outros ACTIVOS com chave preenchida entram pela ordem da lista (fallback). Testa cada um antes de activar.',
        'dict-en.ts': 'Each provider comes with its kind’s default endpoint and model (both editable). The PRIORITY provider answers first; if it fails, the other ACTIVE providers with a key filled in try in list order (fallback). Test each one before enabling.',
        'dict-es.ts': 'Cada proveedor trae el endpoint y el modelo por defecto de su tipo (editables). El PROVEEDOR PRIORITARIO responde primero; si falla, los otros ACTIVOS con clave entran por orden de lista (fallback). Prueba cada uno antes de activar.',
        'dict-fr.ts': 'Chaque fournisseur arrive avec l’endpoint et le modèle par défaut de son type (modifiables). Le PRIORITAIRE répond en premier ; s’il échoue, les autres ACTIFS avec une clé entrent dans l’ordre de la liste (fallback). Teste chacun avant d’activer.',
        'dict-de.ts': 'Jeder Anbieter kommt mit dem Standard-Endpunkt und -Modell seines Typs (beides editierbar). Der PRIORITÄRE antwortet zuerst; schlägt er fehl, versuchen die anderen AKTIVEN mit Schlüssel in Listenreihenfolge (Fallback). Teste jeden vor der Aktivierung.',
        'dict-ar.ts': 'كل مزود يأتي بنقطة النهاية والنموذج الافتراضيين لنوعه (كلاهما قابل للتعديل). المزوّد ذو الأولوية يجيب أولاً؛ إذا فشل، يدخل المزودون الآخرون النشطون الذين لديهم مفتاح بالترتيب (احتياطي). اختبر كل واحد قبل التفعيل.',
        'dict-sw.ts': 'Kila mtoa huduma huja na endpoint na modeli chaguo-msingi za aina yake (zinazobadilishwa). Mtoa huduma WA KWANZA hujibu kwanza; ikifeli, wengine WANAOTUMIKA wenye ufunguo huingia kwa mpangilio wa orodha (fallback). Jaribu kila mmoja kabla ya kuwasha.',
        'dict-zh.ts': '每个服务商都自带其类型的默认端点和模型（均可修改）。优先服务商先应答；若失败，其他已启用且填了密钥的服务商按列表顺序依次尝试（回退）。激活前先逐个测试。',
    },
    'ad.aiHint': {
        'dict-pt.ts': 'Cola a chave de cada provedor e testa — ex.: o OpenRouter tem modelos gratuitos (meta-llama/llama-3.3-70b-instruct:free) com qualidade total. O CarsaiBrain envia contexto (catálogo, aulas, página actual) à IA — só a IA responde.',
        'dict-en.ts': 'Paste the key for each provider and test — e.g. OpenRouter has free models (meta-llama/llama-3.3-70b-instruct:free) with full quality. CarsaiBrain only feeds context (catalogue, lessons, current page) to the AI — only the AI answers.',
        'dict-es.ts': 'Pega la clave de cada proveedor y prueba — p. ej., OpenRouter tiene modelos gratuitos (meta-llama/llama-3.3-70b-instruct:free) con calidad total. CarsaiBrain solo envía contexto (catálogo, lecciones, página actual) a la IA — solo la IA responde.',
        'dict-fr.ts': 'Colle la clé de chaque fournisseur et teste — p. ex. OpenRouter propose des modèles gratuits (meta-llama/llama-3.3-70b-instruct:free) avec une qualité totale. CarsaiBrain n’envoie que du contexte (catalogue, leçons, page actuelle) à l’IA — seule l’IA répond.',
        'dict-de.ts': 'Füge den Schlüssel jedes Anbieters ein und teste — z. B. hat OpenRouter kostenlose Modelle (meta-llama/llama-3.3-70b-instruct:free) in voller Qualität. CarsaiBrain liefert nur Kontext (Katalog, Lektionen, aktuelle Seite) an die KI — nur die KI antwortet.',
        'dict-ar.ts': 'الصق مفتاح كل مزود واختبر — مثلاً OpenRouter لديه نماذج مجانية (meta-llama/llama-3.3-70b-instruct:free) بجودة كاملة. يرسل CarsaiBrain السياق فقط (الكتالوج، الدروس، الصفحة الحالية) إلى الذكاء الاصطناعي — الذكاء الاصطناعي وحده يجيب.',
        'dict-sw.ts': 'Weka ufunguo wa kila mtoa huduma kisha jaribu — mfano OpenRouter ina modeli za bure (meta-llama/llama-3.3-70b-instruct:free) zenye ubora kamili. CarsaiBrain hutuma muktadha tu (katalogi, masomo, ukurasa wa sasa) kwa AI — AI pekee hujibu.',
        'dict-zh.ts': '粘贴每个服务商的密钥并测试——例如 OpenRouter 有免费模型（meta-llama/llama-3.3-70b-instruct:free），质量完整。CarsaiBrain 只向 AI 提供上下文（目录、课程、当前页面）——只有 AI 作答。',
    },
    'ad.chatTestHint': {
        'dict-pt.ts': 'Testa todos os provedores configurados, prioritário primeiro — cada tentativa com a latência e o erro reais.',
        'dict-en.ts': 'Tests every configured provider, priority first — each attempt with real latency and the real error.',
        'dict-es.ts': 'Prueba todos los proveedores configurados, prioritario primero — cada intento con la latencia y el error reales.',
        'dict-fr.ts': 'Teste tous les fournisseurs configurés, prioritaire d’abord — chaque tentative avec la latence et l’erreur réelles.',
        'dict-de.ts': 'Testet alle konfigurierten Anbieter, Prioritärer zuerst — jeder Versuch mit echter Latenz und echtem Fehler.',
        'dict-ar.ts': 'يختبر جميع المزودين المُهيَّأين، ذو الأولوية أولاً — كل محاولة مع زمن الاستجابة والخطأ الحقيقيين.',
        'dict-sw.ts': 'Hujaribu watoa huduma wote waliyosanidiwa, wa kwanza kwanza — kila jaribio na ucheleweshaji na hitilafu halisi.',
        'dict-zh.ts': '测试所有已配置的服务商，优先级优先——每次尝试都显示真实延迟和真实错误。',
    },
    'ad.chatTestLocal': {
        'dict-pt.ts': 'O CarsaiBrain fornece apenas contexto (catálogo, aulas, página actual) à IA — só os provedores configurados respondem, prioritário primeiro e depois os fallbacks.',
        'dict-en.ts': 'CarsaiBrain only feeds context (catalogue, lessons, current page) to the AI — only the configured providers answer, priority first and then the fallbacks.',
        'dict-es.ts': 'CarsaiBrain solo envía contexto (catálogo, lecciones, página actual) a la IA — solo responden los proveedores configurados, prioritario primero y luego los fallbacks.',
        'dict-fr.ts': 'CarsaiBrain n’envoie que du contexte (catalogue, leçons, page actuelle) à l’IA — seuls les fournisseurs configurés répondent, prioritaire d’abord puis les fallbacks.',
        'dict-de.ts': 'CarsaiBrain liefert nur Kontext (Katalog, Lektionen, aktuelle Seite) an die KI — nur die konfigurierten Anbieter antworten, Prioritärer zuerst, dann die Fallbacks.',
        'dict-ar.ts': 'يرسل CarsaiBrain السياق فقط (الكتالوج، الدروس، الصفحة الحالية) إلى الذكاء الاصطناعي — يجيب المزودون المُهيَّأون فقط، ذو الأولوية أولاً ثم الاحتياطيون.',
        'dict-sw.ts': 'CarsaiBrain hutuma muktadha tu (katalogi, masomo, ukurasa wa sasa) kwa AI — watoa huduma waliyosanidiwa pekee hujibu, wa kwanza kwanza kisha wa akufuati.',
        'dict-zh.ts': 'CarsaiBrain 只向 AI 提供上下文（目录、课程、当前页面）——只有已配置的服务商作答，优先级优先，然后是回退。',
    },
}

for name in FILES:
    path = os.path.join(BASE, name)
    lines = io.open(path, encoding='utf-8').read().split('\n')
    out = []
    removed = 0
    for line in lines:
        st = line.strip()
        if any(st.startswith(f"'{k}':") for k in REMOVE):
            removed += 1
            continue  # apagar a linha inteira (e o seu conteúdo)
        out.append(line)
    content = '\n'.join(out)
    # actualizações (substitui o valor da chave — tolera apóstrofos escapados \' )
    VAL = r"(?:[^'\\]|\\.)*"
    for key, per in UPDATE_KEYS.items():
        m = re.search(rf"^\s*'{re.escape(key)}':\s*'{VAL}',\s*$", content, re.M)
        assert m, f'{name}: chave {key} não encontrada'
        content = content[:m.start()] + f"  '{key}': '{per[name]}'," + content[m.end():]
    # novas chaves — inserir a seguir a ad.chatTestLocal (agora actualizada);
    # idempotente: se já existem, não insere de novo
    if "'ad.provFallbackHint'" not in content:
        anchor = re.search(rf"^\s*'ad\.chatTestLocal':\s*'{VAL}',\s*$", content, re.M)
        assert anchor, f'{name}: âncora ad.chatTestLocal ausente'
        block = '\n'.join(f"  '{k}': '{NEW_KEYS[k][name]}'," for k in NEW_KEYS)
        content = content[:anchor.end()] + '\n' + block + content[anchor.end():]
    io.open(path, 'w', encoding='utf-8').write(content)
    print(f'{name}: {removed} removidas · {len(UPDATE_KEYS)} actualizadas · {len(NEW_KEYS)} inseridas')
