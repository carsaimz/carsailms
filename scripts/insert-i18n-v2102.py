#!/usr/bin/env python3
# v2.102.0 — i18n: frase contínua do certificado («Certifica-se de que [Nome]
# concluiu com sucesso o curso [Curso]» — pedido do dono).
#   + pc.printCertifies        — abre a frase (era pc.printAwardedTo «Concede-se a»)
#   + pc.printCompletedCourse  — liga o nome à caixa do curso (substitui pc.printBodyCourse)
#   + pc.printCompletedPath    — liga o nome à caixa da trilha (substitui pc.printBody)
#   − pc.printAwardedTo / pc.printBody / pc.printBodyCourse — chaves mortas
#     (os únicos 3 usos estavam nos cartões HTML de fallback, reescritos na v2.102)
# LIÇÕES das versões anteriores respeitadas:
#   • âncora ÚNICA por idioma (pc.certSavedDevice — valor distinto nas 8 línguas);
#   • idempotência POR IDIOMA (par chave+valor completo);
#   • contagem de ocorrências da âncora == 1, senão ABORTA sem escrever;
#   • remoção com scanner que respeita \' escapado (francês) e consome «, » final;
#   • «pc.printBody» é PREFIXO de «pc.printBodyCourse» — o token procurado inclui
#     as aspas de fecho do nome ('pc.printBody':) para não colidir.
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# (ficheiro, âncora pc.certSavedDevice, printCertifies, printCompletedCourse, printCompletedPath,
#  awardedTo antigo, printBody antigo, printBodyCourse antigo — valores para REMOÇÃO verficada)
LANGS = [
    ('dicts-1.ts', 'Certificado guardado no dispositivo',
     'Certifica-se de que', 'concluiu com sucesso o curso', 'concluiu com sucesso a trilha de aprendizagem',
     'Concede-se a',
     'pela conclusão de todas as aulas da trilha de aprendizagem, com conclusão verificada pela plataforma.',
     'pela conclusão de todas as aulas do curso, com conclusão verificada pela plataforma.'),
    ('dicts-1.ts', 'Certificate saved to device',
     'This is to certify that', 'successfully completed the course', 'successfully completed the learning path',
     'Awarded to',
     'for completing all lessons of the learning path, with completion verified by the platform.',
     'for completing all lessons of the course, with completion verified by the platform.'),
    ('dicts-1.ts', 'Certificado guardado en el dispositivo',
     'Se certifica que', 'completó con éxito el curso', 'completó con éxito la trayectoria de aprendizaje',
     'Otorgado a',
     'por completar todas las lecciones de la ruta de aprendizaje, con finalización verificada por la plataforma.',
     'por completar todas las lecciones del curso, con finalización verificada por la plataforma.'),
    ('dicts-2.ts', "Certificat enregistré sur l\\'appareil",
     'Ce certificat atteste que', 'a terminé avec succès le cours',
     "a terminé avec succès le parcours d\\'apprentissage",
     'Décerné à',
     "pour avoir terminé toutes les leçons du parcours d\\'apprentissage, l\\'achèvement étant vérifié par la plateforme.",
     "pour avoir suivi toutes les leçons du cours, l\\'achèvement étant vérifié par la plateforme."),
    ('dicts-2.ts', 'Zertifikat auf dem Gerät gespeichert',
     'Hiermit wird bestätigt, dass', 'folgenden Kurs erfolgreich abgeschlossen hat:',
     'folgenden Lernpfad erfolgreich abgeschlossen hat:',
     'Verliehen an',
     'für den Abschluss aller Lektionen des Lernpfads. Die Echtheit wird von der Plattform bestätigt.',
     'für den Abschluss aller Lektionen des Kurses, die Fertigstellung wird von der Plattform bestätigt.'),
    ('dicts-2.ts', 'تم حفظ الشهادة على الجهاز',
     'تشهد المنصة بأن', 'لقد أتمّ بنجاح الدورة التالية', 'لقد أتمّ بنجاح المسار التعليمي التالي',
     'مُنح إلى',
     'لإتمام جميع دروس المسار التعليمي، مع تحقق المنصة من صحة الإتمام.',
     'لإتمام جميع دروس الدورة، مع التحقق من الإتمام بواسطة المنصة.'),
    ('dicts-3.ts', 'Cheti kimehifadhiwa kwenye kifaa',
     'Imethibitishwa kuwa', 'amekamilisha kwa mafanikio kozi ifuatayo',
     'amekamilisha kwa mafanikio njia ifuatayo ya kujifunza',
     'Imetunukiwa kwa',
     'kwa kukamilisha masomo yote ya njia ya kujifunza, ukamilifu umethibitishwa na jukwaa.',
     'kwa kukamilisha masomo yote ya kozi, ukamilishaji umethibitishwa na jukwaa.'),
    ('dicts-3.ts', '证书已保存到设备',
     '兹证明', '已成功完成下列课程', '已成功完成下列学习路径',
     '授予',
     '因完成学习路径的全部课时，完成情况已经平台验证。',
     '因完成该课程的所有课时，完成情况已经平台验证。'),
]

DEAD_KEYS = ['pc.printAwardedTo', 'pc.printBody', 'pc.printBodyCourse']


def scan_string_end(src, open_quote_idx):
    """Índice da aspa de FECHO da string começando em open_quote_idx (respeita \\' e \\\\)."""
    i = open_quote_idx + 1
    n = len(src)
    while i < n:
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if c == "'":
            return i
        i += 1
    return -1


def remove_key(src, key):
    """Remove «'key': '…'» (+ «, » final). Devolve (src, estado)."""
    needle = f"'{key}': '"
    s = src.find(needle)
    if s < 0:
        return src, 'MISS'
    open_q = s + len(f"'{key}': ")  # aponta para a aspa de abertura do valor
    close_q = scan_string_end(src, open_q)
    if close_q < 0:
        return src, 'UNTERM'
    end = close_q + 1
    # consome «,» e UM espaço seguinte (estilo do ficheiro: «..., 'chave'»)
    if end < len(src) and src[end] == ',':
        end += 1
        if end < len(src) and src[end] == ' ':
            end += 1
    return src[:s] + src[end:], 'OK'


fails = 0
for fname, anchor_val, certifies, comp_course, comp_path, old_aw, old_body, old_bodyc in LANGS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if f"'pc.printCertifies': '{certifies}'" in src:
        print(f'SKIP {fname} [{certifies[:18]}…] — chaves já presentes neste idioma')
        continue
    anchor = f"'pc.certSavedDevice': '{anchor_val}'"
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora pc.certSavedDevice[{anchor_val[:14]}…] aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    repl = (
        f"{anchor}, 'pc.printCertifies': '{certifies}', "
        f"'pc.printCompletedCourse': '{comp_course}', "
        f"'pc.printCompletedPath': '{comp_path}'"
    )
    src = src.replace(anchor, repl, 1)
    states = []
    ok = True
    for key in DEAD_KEYS:
        src, st = remove_key(src, key)
        states.append(f'{key.split(".", 1)[1]}={st}')
        if st != 'OK':
            ok = False
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} [{certifies[:18]}…] — 3 chaves inseridas; remoção: {", ".join(states)}')
    if not ok:
        fails += 1

sys.exit(1 if fails else 0)
