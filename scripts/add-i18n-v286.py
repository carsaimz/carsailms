#!/usr/bin/env python3
# v2.86.0 — chaves i18n dos 4 novos eventos do Discord (comentários, mensagens,
# trabalhos, quizzes) + rótulo do /chat (pedido: "Mais notificações … /chat").
# ×8 línguas. Âncora: 'dis.ev.courses' (presente nas 8 secções).
# Idempotente pela sentinela 'dis.ev.comments'.
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']
ANCHOR = "'dis.ev.courses'"
SENTINEL = "'dis.ev.comments'"
SECTION = re.compile(r'^export const ([A-Z]{2}): Dict = \{', re.M)
LANGMAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}

T = {
 'dis.ev.comments': {
  'pt': 'Comentários no blog', 'en': 'Blog comments', 'es': 'Comentarios del blog',
  'fr': 'Commentaires du blog', 'de': 'Blog-Kommentare', 'ar': 'تعليقات المدونة',
  'sw': 'Maoni ya blogu', 'zh': '博客评论'},
 'dis.ev.messages': {
  'pt': 'Mensagens directas', 'en': 'Direct messages', 'es': 'Mensajes directos',
  'fr': 'Messages directs', 'de': 'Direktnachrichten', 'ar': 'الرسائل المباشرة',
  'sw': 'Ujumbe wa moja kwa moja', 'zh': '私信'},
 'dis.ev.submissions': {
  'pt': 'Trabalhos submetidos', 'en': 'Assignment submissions', 'es': 'Entregas de trabajos',
  'fr': 'Devoirs soumis', 'de': 'Abgegebene Aufgaben', 'ar': 'تسليم الواجبات',
  'sw': 'Kazi zilizowasilishwa', 'zh': '作业提交'},
 'dis.ev.quiz': {
  'pt': 'Resultados de quiz', 'en': 'Quiz results', 'es': 'Resultados de quiz',
  'fr': 'Résultats de quiz', 'de': 'Quiz-Ergebnisse', 'ar': 'نتائج الاختبارات',
  'sw': 'Matokeo ya jaribio', 'zh': '测验成绩'},
}

def main():
    total = 0
    for path in FILES:
        full = os.path.join(BASE, path)
        src = open(full, encoding='utf-8').read()
        starts = [(m.start(), m.group(1)) for m in SECTION.finditer(src)]
        inserted = {}
        for idx, (start, exp) in enumerate(reversed(starts)):
            end = starts[len(starts) - idx][0] if idx > 0 else len(src)
            section = src[start:end]
            if ANCHOR not in section:
                print(f'AVISO: {path}:{exp} sem âncora'); continue
            if SENTINEL in section:
                print(f'SKIP {path}:{exp} (já inserido)')
                src = src[:start] + section + src[end:]
                continue
            lang = LANGMAP[exp]
            block = ['  // v2.86.0: novos eventos do Discord (formador / parceiro / equipa)']
            for key, tr in T.items():
                val = tr[lang].replace("'", "\\'")
                block.append(f"  '{key}': '{val}',")
            lines = section.splitlines(keepends=True)
            for i, ln in enumerate(lines):
                if ANCHOR in ln:
                    lines[i:i] = [x + '\n' for x in block]
                    break
            section = ''.join(lines)
            src = src[:start] + section + src[end:]
            inserted[exp] = len(block) - 1
        open(full, 'w', encoding='utf-8').write(src)
        total += sum(inserted.values())
        print(f'{os.path.basename(path)}: +{sum(inserted.values())} chaves em {sorted(inserted)}')
    print(f'TOTAL: +{total} chaves ({len(T)} × 8 línguas)')

if __name__ == '__main__':
    main()
