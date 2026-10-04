# Carsai LMS — v2.92.0: inserir chave forum.bodyTooLong (validação client-side do
# corpo do tópico em texto rico — HTML do Quill é mais longo que texto puro).
# Padrão: idempotente POR BLOCO (lição v2.91.1 — nunca SKIP por ficheiro, há 3
# idiomas por ficheiro), .replace() (nunca .format()).
import sys

FIXES = [
    ('src/lib/i18n/dicts-1.ts', "'forum.bodyPh': 'Escreve o conteúdo do tópico…'",
     "'forum.bodyPh': 'Escreve o conteúdo do tópico…', 'forum.bodyTooLong': 'O conteúdo é demasiado longo (máx. 20 000 caracteres).'"),
    ('src/lib/i18n/dicts-1.ts', "'forum.bodyPh': 'Write the topic content…'",
     "'forum.bodyPh': 'Write the topic content…', 'forum.bodyTooLong': 'The content is too long (max. 20,000 characters).'"),
    ('src/lib/i18n/dicts-1.ts', "'forum.bodyPh': 'Escribe el contenido del tema…'",
     "'forum.bodyPh': 'Escribe el contenido del tema…', 'forum.bodyTooLong': 'El contenido es demasiado largo (máx. 20 000 caracteres).'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.bodyPh': 'Écris le contenu du sujet…'",
     "'forum.bodyPh': 'Écris le contenu du sujet…', 'forum.bodyTooLong': 'Le contenu est trop long (max. 20 000 caractères).'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.bodyPh': 'Schreibe den Inhalt des Themas…'",
     "'forum.bodyPh': 'Schreibe den Inhalt des Themas…', 'forum.bodyTooLong': 'Der Inhalt ist zu lang (max. 20 000 Zeichen).'"),
    ('src/lib/i18n/dicts-2.ts', "'forum.bodyPh': 'اكتب محتوى الموضوع…'",
     "'forum.bodyPh': 'اكتب محتوى الموضوع…', 'forum.bodyTooLong': 'المحتوى طويل جداً (الحد الأقصى 20 000 حرف).'"),
    ('src/lib/i18n/dicts-3.ts', "'forum.bodyPh': 'Andika maudhui ya mada…'",
     "'forum.bodyPh': 'Andika maudhui ya mada…', 'forum.bodyTooLong': 'Maudhui ni marefu mno (kiwango cha juu: herufi 20 000).'"),
    ('src/lib/i18n/dicts-3.ts', "'forum.bodyPh': '写下主题内容…'",
     "'forum.bodyPh': '写下主题内容…', 'forum.bodyTooLong': '内容过长（最多 20 000 个字符）。'"),
]

ok = True
for path, anchor, block in FIXES:
    s = open(path, encoding='utf-8').read()
    if block in s:
        print(f'SKIP {path}: {anchor[:40]}… (já inserida)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path}: {anchor[:40]}… → +forum.bodyTooLong')

if not ok:
    sys.exit(1)
print('Concluído — forum.bodyTooLong nos 8 idiomas')
