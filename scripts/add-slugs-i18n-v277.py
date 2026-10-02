# -*- coding: utf-8 -*-
# v2.77 — chaves sl.label / sl.ph / sl.hint ×8 línguas (slug editável em cursos e posts)
# Âncora: par 'in.courseTitle': '...' (único por secção de língua). Idempotente.
import io

BASE = '/home/z/my-project/src/lib/i18n/'

# (ficheiro, valor existente de in.courseTitle, label, ph, hint)
ENTRIES = [
    ('dicts-1.ts', 'Título do curso',
     'Endereço público (slug)', 'ex.: meu-curso',
     'Aparece no link público do conteúdo. Vazio = gerado a partir do título. Atenção: alterar o slug muda o link partilhado.'),
    ('dicts-1.ts', 'Course title',
     'Public address (slug)', 'e.g. my-course',
     'Shown in the public link. Empty = generated from the title. Note: changing the slug changes the shared link.'),
    ('dicts-1.ts', 'Título del curso',
     'Dirección pública (slug)', 'p. ej. mi-curso',
     'Aparece en el enlace público. Vacío = se genera a partir del título. Ojo: cambiar el slug cambia el enlace compartido.'),
    ('dicts-2.ts', 'Titre du cours',
     'Adresse publique (slug)', 'ex. mon-cours',
     'Apparaît dans le lien public. Vide = généré à partir du titre. Attention : changer le slug change le lien partagé.'),
    ('dicts-2.ts', 'Kurstitel',
     'Öffentliche Adresse (Slug)', 'z. B. mein-kurs',
     'Erscheint im öffentlichen Link. Leer = aus dem Titel erzeugt. Hinweis: ändert sich der Slug, ändert sich auch der geteilte Link.'),
    ('dicts-2.ts', 'عنوان الدورة',
     'العنوان العام (الرابط)', 'مثال: دورتي',
     'يظهر في الرابط العام. فارغ = يُنشأ من العنوان. تنبيه: تغيير الرابط يغيّر الرابط المُشارَك.'),
    ('dicts-3.ts', 'Kichwa cha kozi',
     'Anwani ya umma (slug)', 'mfano: kozi-yangu',
     'Inaonekana kwenye kiungo cha umma. Wazi = inatengenezwa kutoka kichwa. Tahadhari: kubadilisha slug kunabadilisha kiungo cha kushiriki.'),
    ('dicts-3.ts', '课程标题',
     '公开地址（slug）', '例如：我的课程',
     '显示在公开链接中。留空 = 根据标题生成。注意：修改 slug 会改变分享链接。'),
]

for fname, anchor_val, label, ph, hint in ENTRIES:
    p = BASE + fname
    txt = io.open(p, encoding='utf-8').read()
    anchor = "'in.courseTitle': '%s'," % anchor_val
    if anchor not in txt:
        if "'in.courseTitle': '%s', 'sl.label':" % anchor_val in txt:
            print('SKIP (já tem sl.*):', fname, '[%s]' % anchor_val); continue
        raise SystemExit('ANCORA NAO ENCONTRADA: %s [%s]' % (fname, anchor_val))
    if "'sl.label':" in txt.split(anchor)[1].split("\n")[0]:
        print('SKIP (secção já tem sl.*):', fname, '[%s]' % anchor_val); continue
    new_keys = " 'sl.label': '%s', 'sl.ph': '%s', 'sl.hint': '%s'," % (label, ph, hint)
    txt = txt.replace(anchor, anchor + new_keys, 1)
    io.open(p, 'w', encoding='utf-8').write(txt)
    print('OK %s [%s] +3 chaves' % (fname, anchor_val))
print('DONE i18n sl.*')
