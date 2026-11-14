#!/usr/bin/env python3
# Carsai LMS — v2.165 (EI): chave i18n cb.providerFail nas 8 línguas,
# inserida logo a seguir a cb.noProvider em cada dicionário.
import io, os, re

BASE = os.path.join(os.path.dirname(__file__), '..', 'src', 'lib', 'i18n')

TEXTS = {
    'dict-pt.ts': 'O modelo de IA configurado não respondeu neste momento (o administrador pode verificar em Admin → Definições → Chatbot).',
    'dict-en.ts': 'The configured AI provider did not respond just now (the administrator can check in Admin → Settings → Chatbot).',
    'dict-es.ts': 'El proveedor de IA configurado no respondió en este momento (el administrador puede verificarlo en Admin → Ajustes → Chatbot).',
    'dict-fr.ts': 'Le fournisseur d’IA configuré n’a pas répondu pour le moment (l’administrateur peut vérifier dans Admin → Paramètres → Chatbot).',
    'dict-de.ts': 'Der konfigurierte KI-Anbieter hat gerade nicht geantwortet (der Administrator kann dies unter Admin → Einstellungen → Chatbot prüfen).',
    'dict-ar.ts': 'لم يستجب مزود الذكاء الاصطناعي المُهيَّأ في هذه اللحظة (يمكن للمسؤول التحقق في الإدارة ← الإعدادات ← روبوت المحادثة).',
    'dict-sw.ts': 'Mtoa huduma wa AI aliyechaguliwa hakujibu kwa sasa (msimamizi anaweza kuhakiki katika Admin → Mipangilio → Chatbot).',
    'dict-zh.ts': '配置的 AI 服务商此刻没有响应（管理员可在“管理后台 → 设置 → 聊天机器人”中检查）。',
}

for name, text in TEXTS.items():
    path = os.path.join(BASE, name)
    with io.open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    if "'cb.providerFail'" in content:
        print(f'{name}: já tem a chave — salto')
        continue
    # inserir a seguir à linha de cb.noProvider (mantém o comentário // v2.37 se existir)
    lines = content.split('\n')
    out = []
    done = False
    for line in lines:
        out.append(line)
        m = re.search(r"'cb\.noProvider':", line)
        if m and not done:
            indent = re.match(r'\s*', line).group(0)
            out.append(f"{indent}// v2.165 (EI)\n{indent}'cb.providerFail': '{text}',")
            done = True
    if not done:
        raise SystemExit(f'ERRO: cb.noProvider não encontrada em {name}')
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(out))
    print(f'{name}: cb.providerFail inserida ✓')
