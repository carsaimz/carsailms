#!/usr/bin/env python3
import sys
# Conformidade (v2.174 ER): «certificado reconhecido» → «verificável» (h.why2t)
# e «milhares de estudantes» → formululação sem número inflacionado (h.ctaSub).
PATHS = {l: f'/home/z/my-project/src/lib/i18n/dict-{l}.ts' for l in
         ['pt','en','es','fr','de','ar','sw','zh']}

WHY2T = {
 'pt': 'Certificado verificável',
 'en': 'Verifiable certificate',
 'es': 'Certificado verificable',
 'fr': 'Certificat vérifiable',
 'de': 'Überprüfbares Zertifikat',
 'ar': 'شهادة قابلة للتحقق',
 'sw': 'Cheti kinachothibitishwa',
 'zh': '可验证的证书',
}
OLD_WHY2T = {
 'pt': 'Certificado reconhecido', 'en': 'Recognised certificate',
 'es': 'Certificado reconocido', 'fr': 'Certificat reconnu',
 'de': 'Anerkanntes Zertifikat', 'ar': 'شهادة معترف بها',
 'sw': 'Cheti kinachotambulika', 'zh': '认可的证书',
}
# h.ctaSub: substituir a promessa «milhares» por uma frase honesta
CTA_OLD = {
 'pt': "junte-se a milhares de estudantes moçambicanos.",
 'en': "join thousands of Mozambican students.",
 'es': "únete a miles de estudiantes mozambiqueños.",
 'fr': "rejoignez des milliers d'étudiants mozambicains.",
 'de': "joinen Sie Tausenden mosambikanischen Studenten.",
 'ar': "وانضم إلى آلاف الطلاب الموزمبيقيين.",
 'sw': "jiunge na maelfu ya wanafunzi wa Msumbiji.",
 'zh': "加入数千名莫桑比克学员的行列。",
}
CTA_NEW = {
 'pt': "junte-se aos estudantes que já aprendem aqui.",
 'en': "join the students already learning here.",
 'es': "únete a los estudiantes que ya aprenden aquí.",
 'fr': "rejoignez les étudiants qui apprennent déjà ici.",
 'de': "schließen Sie sich den Studierenden an, die hier bereits lernen.",
 'ar': "وانضم إلى الطلاب الذين يتعلمون هنا بالفعل.",
 'sw': "jiunge na wanafunzi wanaojifunza hapa.",
 'zh': "加入已在这里学习的学员行列。",
}

ok = True
for lang, path in PATHS.items():
    src = open(path, encoding='utf-8').read()
    o1, n1 = OLD_WHY2T[lang], WHY2T[lang]
    o2, n2 = CTA_OLD[lang], CTA_NEW[lang]
    if o1 in src:
        src = src.replace(o1, n1, 1)
    elif o1 not in src and n1 in src:
        print(f'{lang}: why2t já corrigido')
    else:
        print(f'{lang}: why2t NÃO ENCONTRADO: {o1}')
        ok = False
    if o2 in src:
        src = src.replace(o2, n2, 1)
    elif n2 in src:
        print(f'{lang}: ctaSub já corrigido')
    else:
        print(f'{lang}: ctaSub NÃO ENCONTRADO: {o2}')
        ok = False
    open(path, 'w', encoding='utf-8').write(src)
print('OK' if ok else 'FALHOU')
sys.exit(0 if ok else 1)
