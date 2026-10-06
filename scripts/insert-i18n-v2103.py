#!/usr/bin/env python3
# v2.103.0 — i18n: VARREDURA COMPLETA das chaves dinâmicas (dono: «Vi
# "nf.type.message", faça varredura sempre completa»). O sino mostrava a chave
# crua porque t() devolve a própria chave quando falta. Varredura feita em TODAS
# as famílias dinâmicas (th.look_* 37/37 ✓, shop.kind_* ✓, lv.* ✓, s.* ✗ 1,
# lty.* ✗ 2, nf.type.* ✗ 5 — tipos inseridos em todo o código, incluindo
# mailer.ts message/comment/review, instructor.tsx assignment/live):
#   + nf.type.message / comment / review / assignment / live
#   + s.archived            — estado de curso arquivado no admin
#   + lty.multiple_choice / short_answer — tipos de lição/questão (defesa)
#   − nada (só adições)
# LIÇÕES respeitadas: âncora ÚNICA por idioma (pc.certSavedDevice),
# idempotência POR IDIOMA, contagem == 1 senão ABORTA.
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# (ficheiro, âncora pc.certSavedDevice, message, comment, review, assignment, live, s.archived, lty.mc, lty.sa)
LANGS = [
    ('dicts-1.ts', 'Certificado guardado no dispositivo',
     'Mensagem', 'Comentário', 'Avaliação', 'Trabalho', 'Aula ao vivo',
     'Arquivado', 'Escolha múltipla', 'Resposta curta'),
    ('dicts-1.ts', 'Certificate saved to device',
     'Message', 'Comment', 'Review', 'Assignment', 'Live lesson',
     'Archived', 'Multiple choice', 'Short answer'),
    ('dicts-1.ts', 'Certificado guardado en el dispositivo',
     'Mensaje', 'Comentario', 'Reseña', 'Tarea', 'Clase en vivo',
     'Archivado', 'Opción múltiple', 'Respuesta corta'),
    ('dicts-2.ts', "Certificat enregistré sur l\\'appareil",
     'Message', 'Commentaire', 'Avis', 'Devoir', 'Cours en direct',
     'Archivé', 'Choix multiple', 'Réponse courte'),
    ('dicts-2.ts', 'Zertifikat auf dem Gerät gespeichert',
     'Nachricht', 'Kommentar', 'Bewertung', 'Aufgabe', 'Live-Unterricht',
     'Archiviert', 'Mehrfachauswahl', 'Kurzantwort'),
    ('dicts-2.ts', 'تم حفظ الشهادة على الجهاز',
     'رسالة', 'تعليق', 'تقييم', 'واجب', 'درس مباشر',
     'مؤرشف', 'اختيار متعدد', 'إجابة قصيرة'),
    ('dicts-3.ts', 'Cheti kimehifadhiwa kwenye kifaa',
     'Ujumbe', 'Maoni', 'Tathmini', 'Kazi', 'Darasa la moja kwa moja',
     'Imehifadhiwa', 'Chaguo nyingi', 'Jibu fupi'),
    ('dicts-3.ts', '证书已保存到设备',
     '消息', '评论', '评价', '作业', '直播课',
     '已归档', '多选题', '简答题'),
]

fails = 0
for fname, anchor_val, msg, com, rev, asg, liv, arch, lmc, lsa in LANGS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if f"'nf.type.message': '{msg}'" in src:
        print(f'SKIP {fname} [{msg[:14]}…] — chaves já presentes neste idioma')
        continue
    anchor = f"'pc.certSavedDevice': '{anchor_val}'"
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora pc.certSavedDevice[{anchor_val[:14]}…] aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    repl = (
        f"{anchor}, 'nf.type.message': '{msg}', 'nf.type.comment': '{com}', "
        f"'nf.type.review': '{rev}', 'nf.type.assignment': '{asg}', 'nf.type.live': '{liv}', "
        f"'s.archived': '{arch}', 'lty.multiple_choice': '{lmc}', 'lty.short_answer': '{lsa}'"
    )
    src = src.replace(anchor, repl, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} [{msg[:14]}…] — 8 chaves inseridas')

sys.exit(1 if fails else 0)
