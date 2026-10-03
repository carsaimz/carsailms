# Carsai LMS — v2.91.1: inserir chave forum.empty (faltava em TODOS os idiomas;
# t() devolve a chave crua → «forum.empty» visível na lista vazia do fórum).
# Padrão do projecto: idempotente (SKIP se já existir), .replace() (nunca .format()).
import sys

TODAY = ''

FIXES = [
    ('src/lib/i18n/dicts-1.ts', "'forum.noHidden': 'Sem tópicos ocultos.'",
     "'forum.noHidden': 'Sem tópicos ocultos.', 'forum.empty': 'Ainda não há tópicos — publica o primeiro!'"),
    ('src/lib/i18n/dicts-1.ts', "'forum.noHidden': 'No hidden topics.'",
     "'forum.noHidden': 'No hidden topics.', 'forum.empty': 'No topics yet — start the first one!'"),
    ('src/lib/i18n/dicts-1.ts', "'forum.noHidden': 'Sin temas ocultos.'",
     "'forum.noHidden': 'Sin temas ocultos.', 'forum.empty': 'Aún no hay temas — ¡publica el primero!'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.noHidden': 'Aucun sujet masqué.'",
     "'forum.noHidden': 'Aucun sujet masqué.', 'forum.empty': 'Aucun sujet pour le moment — publie le premier !'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.noHidden': 'Keine ausgeblendeten Themen.'",
     "'forum.noHidden': 'Keine ausgeblendeten Themen.', 'forum.empty': 'Noch keine Themen — eröffne das erste!'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.noHidden': 'لا مواضيع مخفية.'",
     "'forum.noHidden': 'لا مواضيع مخفية.', 'forum.empty': 'لا توجد مواضيع بعد — انشر الموضوع الأول!'"),
    ('src/lib/i18n/dicts-3.ts', "'forum.noHidden': 'Hakuna mada iliyofichwa.'",
     "'forum.noHidden': 'Hakuna mada iliyofichwa.', 'forum.empty': 'Hakuna mada bado — anza ya kwanza!'"),
    ('src/lib/i18n/dicts-3.ts', "'forum.noHidden': '没有隐藏的主题。'",
     "'forum.noHidden': '没有隐藏的主题。', 'forum.empty': '还没有主题——来发第一个吧！'"),
]

ok = True
for path, anchor, block in FIXES:
    s = open(path, encoding='utf-8').read()
    if block in s:
        print(f'SKIP {path}: {anchor[:44]}… (já inserida)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path}: {anchor[:44]}… → +forum.empty')

if not ok:
    sys.exit(1)
print('Concluído — forum.empty nos 8 idiomas')
