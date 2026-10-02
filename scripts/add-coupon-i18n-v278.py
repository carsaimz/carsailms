# -*- coding: utf-8 -*-
# v2.78.0 — chaves ad.couponType* / ad.couponPickCourse ×8 línguas (cupões em 2 tipos: geral e curso específico)
# Âncora: prefixo "'ad.couponCode': '...', 'ad.discount': '...'" (único por secção de língua). Idempotente POR SECÇÃO.
import io

BASE = '/home/z/my-project/src/lib/i18n/'

# (ficheiro, valor couponCode, valor discount, tipo, geral, curso, pick)
ENTRIES = [
    ('dicts-1.ts', 'Código', 'Desconto (%)',
     'Tipo de cupom', 'Geral (todos os cursos)', 'Curso específico', 'Escolher o curso'),
    ('dicts-1.ts', 'Code', 'Discount (%)',
     'Coupon type', 'General (all courses)', 'Specific course', 'Pick the course'),
    ('dicts-1.ts', 'Código', 'Descuento (%)',
     'Tipo de cupón', 'General (todos los cursos)', 'Curso específico', 'Elegir el curso'),
    ('dicts-2.ts', 'Code', 'Remise (%)',
     'Type de coupon', 'Général (tous les cours)', 'Cours spécifique', 'Choisir le cours'),
    ('dicts-2.ts', 'Code', 'Rabatt (%)',
     'Gutschein-Typ', 'Allgemein (alle Kurse)', 'Spezifischer Kurs', 'Kurs auswählen'),
    ('dicts-2.ts', 'الرمز', 'الخصم (%)',
     'نوع القسيمة', 'عام (جميع الدورات)', 'دورة محددة', 'اختر الدورة'),
    ('dicts-3.ts', 'Msimbo', 'Punguzo (%)',
     'Aina ya kuponí', 'Wa jumla (kozi zote)', 'Kozi mahususi', 'Chagua kozi'),
    ('dicts-3.ts', '代码', '折扣（%）',
     '优惠券类型', '通用（所有课程）', '指定课程', '选择课程'),
]

for fname, code_v, disc_v, k_type, k_gen, k_course, k_pick in ENTRIES:
    p = BASE + fname
    txt = io.open(p, encoding='utf-8').read()
    anchor = "'ad.couponCode': '%s', 'ad.discount': '%s'" % (code_v, disc_v)
    if anchor not in txt:
        raise SystemExit('ANCORA NAO ENCONTRADA: %s [%s | %s]' % (fname, code_v, disc_v))
    # guard POR SECÇÃO: a parte seguinte à âncora até ao fim da linha não pode já ter couponType
    tail = txt.split(anchor, 1)[1]
    line_tail = tail.split('\n', 1)[0]
    if 'couponType' in line_tail:
        print('SKIP (secção já tem couponType):', fname, '[%s]' % disc_v); continue
    new_keys = (", 'ad.couponType': '%s', 'ad.couponTypeGeneral': '%s',"
                " 'ad.couponTypeCourse': '%s', 'ad.couponPickCourse': '%s'"
                % (k_type, k_gen, k_course, k_pick))
    txt = txt.replace(anchor, anchor + new_keys, 1)
    io.open(p, 'w', encoding='utf-8').write(txt)
    print('OK %s [%s] +4 chaves' % (fname, disc_v))
print('DONE i18n coupon 2 tipos')
