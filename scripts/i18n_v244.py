#!/usr/bin/env python3
# Carsai LMS — v2.44: chaves i18n do lote T (scripts de terceiros / analytics)
# 4 chaves × 8 idiomas = 32 inserções, ancoradas em 'ad.generalSettings' de cada
# objecto de idioma (padrão i18n_v241/v243: âncora pela N-ésima ocorrência).
import re, sys

FILES = {
    'pt': 'src/lib/i18n/dicts-1.ts',
    'en': 'src/lib/i18n/dicts-1.ts',
    'es': 'src/lib/i18n/dicts-1.ts',
    'fr': 'src/lib/i18n/dicts-2.ts',
    'de': 'src/lib/i18n/dicts-2.ts',
    'ar': 'src/lib/i18n/dicts-2.ts',
    'sw': 'src/lib/i18n/dicts-3.ts',
    'zh': 'src/lib/i18n/dicts-3.ts',
}

T = {
    'pt': {
        'ad.analyticsT': 'Analytics e integrações',
        'ad.analyticsDesc': 'Cole aqui scripts de terceiros (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). São injectados no cabeçalho de todas as páginas, sem editar o HTML directamente.',
        'ad.analyticsPh': '<!-- Exemplo: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Atenção: cole apenas código de confiança — é executado em todas as páginas para todos os utilizadores. A alteração fica activa de imediato (basta recarregar a página).',
    },
    'en': {
        'ad.analyticsT': 'Analytics & integrations',
        'ad.analyticsDesc': 'Paste third-party scripts here (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). They are injected into the header of every page, without editing the HTML directly.',
        'ad.analyticsPh': '<!-- Example: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Warning: only paste trusted code — it runs on every page for every user. Changes take effect immediately (just reload the page).',
    },
    'es': {
        'ad.analyticsT': 'Analítica e integraciones',
        'ad.analyticsDesc': 'Pega aquí scripts de terceros (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). Se inyectan en el encabezado de todas las páginas, sin editar el HTML directamente.',
        'ad.analyticsPh': '<!-- Ejemplo: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Atención: pega solo código de confianza — se ejecuta en todas las páginas para todos los usuarios. El cambio se activa de inmediato (basta recargar la página).',
    },
    'fr': {
        'ad.analyticsT': 'Analytique et intégrations',
        'ad.analyticsDesc': 'Collez ici les scripts tiers (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). Ils sont injectés dans l\u2019en-tête de toutes les pages, sans modifier le HTML directement.',
        'ad.analyticsPh': '<!-- Exemple : Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Attention : ne collez que du code de confiance — il s\u2019exécute sur toutes les pages pour tous les utilisateurs. Le changement est actif immédiatement (rechargez simplement la page).',
    },
    'de': {
        'ad.analyticsT': 'Analytics & Integrationen',
        'ad.analyticsDesc': 'Fügen Sie hier Skripte von Drittanbietern ein (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). Sie werden in den Kopf jeder Seite eingefügt, ohne den HTML-Code direkt zu bearbeiten.',
        'ad.analyticsPh': '<!-- Beispiel: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Achtung: nur vertrauenswürdigen Code einfügen — er wird auf allen Seiten für alle Benutzer ausgeführt. Die Änderung ist sofort aktiv (Seite einfach neu laden).',
    },
    'ar': {
        'ad.analyticsT': 'التحليلات والتكاملات',
        'ad.analyticsDesc': 'الصق هنا نصوص الأطراف الثالثة البرمجية (Google Analytics أو Google Tag Manager أو Firebase أو Facebook Pixel…). تُدرَج في رأس جميع الصفحات دون تعديل HTML مباشرة.',
        'ad.analyticsPh': '<!-- مثال: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'تنبيه: الصق الكود الموثوق به فقط — فهو يعمل في جميع الصفحات لجميع المستخدمين. يسري التغيير فوراً (يكفي إعادة تحميل الصفحة).',
    },
    'sw': {
        'ad.analyticsT': 'Uchambuzi na muunganisho',
        'ad.analyticsDesc': 'Bandika hapa skripti za wahusika wengine (Google Analytics, Google Tag Manager, Firebase, Facebook Pixel…). Zinaingizwa katika kichwa cha kila ukurasa bila kuhariri HTML moja kwa moja.',
        'ad.analyticsPh': '<!-- Mfano: Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': 'Tahadhari: bandika msimbo wa kuaminika tu — unatekelezwa kwenye kurasa zote kwa watumiaji wote. Mabadiliko hufanya kazi mara moja (pakia upya ukurasa tu).',
    },
    'zh': {
        'ad.analyticsT': '统计与集成',
        'ad.analyticsDesc': '在此粘贴第三方脚本（Google Analytics、Google Tag Manager、Firebase、Facebook Pixel…），它们会注入到所有页面的头部，无需直接修改 HTML。',
        'ad.analyticsPh': '<!-- 示例：Google Analytics (GA4) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXX\');\n</script>',
        'ad.analyticsHint': '注意：只粘贴可信代码——它会在所有页面上为所有用户执行。更改立即生效（刷新页面即可）。',
    },
}

ANCHOR = "'ad.generalSettings'"

def insert(lang: str, path: str) -> None:
    s = open(path, encoding='utf-8').read()
    keys = list(T[lang].items())
    # âncora: N-ésima ocorrência de 'ad.generalSettings' (1-based pela ordem dos idiomas no ficheiro)
    langs_in_file = [l for l, p in FILES.items() if p == path]
    nth = langs_in_file.index(lang)
    idx = -1
    for _ in range(nth + 1):
        idx = s.find(ANCHOR, idx + 1)
        if idx < 0:
            sys.exit(f'âncora não encontrada para {lang} em {path}')
    line_start = s.rfind('\n', 0, idx) + 1
    indent = s[line_start:idx]
    block = ''.join(f"{indent}'{k}': {json_value(v)},\n" for k, v in keys)
    s = s[:line_start] + block + s[line_start:]
    open(path, 'w', encoding='utf-8').write(s)
    print(f'{lang}: +{len(keys)} chaves em {path}')


def json_value(v: str) -> str:
    """String TS com aspas simples escapadas (estilo do ficheiro) e \n literais."""
    return "'" + v.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n') + "'"


for lang, path in FILES.items():
    if f"'ad.analyticsT'" in open(path, encoding='utf-8').read():
        # já existe nalgum idioma deste ficheiro? verifica por idioma via contagem de âncoras
        pass
    insert(lang, path)
print('ok')
