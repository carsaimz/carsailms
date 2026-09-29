#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.64 (Lote S): 22 chaves novas ×8 línguas
#   S-1 segmentação: ads.targetTitle/targetLangs*/targetCountries* (5)
#   S-2 cap intersticial: ads.freqCap/freqCapHint (2)
#   S-3 CSV: ads.exportCsv/csvDay (2)
#   S-4 A/B multi: ads.abHintMulti/abWeightA/abWeight/abWeightHint/
#       abWeightsNote/abVariantN ({n})/abAdd/abRemove/declareWinner/
#       winnerIs/winnerClear (11)
#   S-5 certificado curso: pc.printSubtitleCourse/printBodyCourse (2)
# Mapeamento (ficheiro, ocorrência) → língua:
#   dicts-1: 1=pt 2=en 3=es · dicts-2: 1=fr 2=de 3=ar · dicts-3: 1=sw 2=zh
# Âncoras em cadeia:
#   ads.repFreqOff   → ads.* (20 chaves do Lote S)
#   pc.printVerifyHint → pc.print*Course (2 chaves)

D1 = 'src/lib/i18n/dicts-1.ts'
D2 = 'src/lib/i18n/dicts-2.ts'
D3 = 'src/lib/i18n/dicts-3.ts'
FILES = [D1, D2, D3]
LANG_OF = {
    D1: {1: 'pt', 2: 'en', 3: 'es'},
    D2: {1: 'fr', 2: 'de', 3: 'ar'},
    D3: {1: 'sw', 2: 'zh'},
}

def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

# ── S-1: segmentação por idioma/país ─────────────────────────────────────
TARGETING = [
    ('ads.targetTitle', {'pt': 'Segmentação de anúncios', 'en': 'Ad targeting', 'es': 'Segmentación de anuncios', 'fr': 'Ciblage des publicités', 'de': 'Anzeigen-Targeting', 'ar': 'استهداف الإعلانات', 'sw': 'Uchaguzi wa matangazo', 'zh': '广告定向'}),
    ('ads.targetLangs', {'pt': 'Idiomas (opcional)', 'en': 'Languages (optional)', 'es': 'Idiomas (opcional)', 'fr': 'Langues (facultatif)', 'de': 'Sprachen (optional)', 'ar': 'اللغات (اختياري)', 'sw': 'Lugha (hiari)', 'zh': '语言（可选）'}),
    ('ads.targetLangsHint', {'pt': 'Separados por vírgula, vazio = todos os idiomas', 'en': 'Comma-separated, empty = all languages', 'es': 'Separados por comas, vacío = todos los idiomas', 'fr': 'Séparés par des virgules, vide = toutes les langues', 'de': 'Kommagetrennt, leer = alle Sprachen', 'ar': 'مفصولة بفواصل، فارغ = كل اللغات', 'sw': 'Zinazotenganishwa kwa koma, tupu = lugha zote', 'zh': '逗号分隔，留空 = 所有语言'}),
    ('ads.targetCountries', {'pt': 'Países (opcional)', 'en': 'Countries (optional)', 'es': 'Países (opcional)', 'fr': 'Pays (facultatif)', 'de': 'Länder (optional)', 'ar': 'البلدان (اختياري)', 'sw': 'Nchi (hiari)', 'zh': '国家/地区（可选）'}),
    ('ads.targetCountriesHint', {'pt': 'Códigos ISO separados por vírgula (MZ, PT), vazio = todos os países', 'en': 'Comma-separated ISO codes (MZ, PT), empty = all countries', 'es': 'Códigos ISO separados por comas (MZ, PT), vacío = todos los países', 'fr': 'Codes ISO séparés par des virgules (MZ, PT), vide = tous les pays', 'de': 'Kommagetrennte ISO-Codes (MZ, PT), leer = alle Länder', 'ar': 'رموز ISO مفصولة بفواصل (MZ, PT)، فارغ = كل البلدان', 'sw': 'Codi za ISO zitenganishwa kwa koma (MZ, PT), tupu = nchi zote', 'zh': 'ISO 代码逗号分隔（MZ, PT），留空 = 所有国家/地区'}),
]
# ── S-2: limite de frequência da intersticial ────────────────────────────
FREQCAP = [
    ('ads.freqCap', {'pt': 'Limite diário da intersticial', 'en': 'Interstitial daily cap', 'es': 'Límite diario del intersticial', 'fr': "Plafond quotidien de l'interstitiel", 'de': 'Tägliches Interstitial-Limit', 'ar': 'الحد اليومي للإعلان البيني', 'sw': 'Kikomo cha kila siku cha interstitial', 'zh': '插页式广告每日上限'}),
    ('ads.freqCapHint', {'pt': 'Máximo por utilizador/dia (0 = sem limite; predefinição 3)', 'en': 'Max per user/day (0 = unlimited; default 3)', 'es': 'Máximo por usuario/día (0 = sin límite; predeterminado 3)', 'fr': 'Maximum par utilisateur/jour (0 = illimité ; par défaut 3)', 'de': 'Max. pro Benutzer/Tag (0 = unbegrenzt; Standard 3)', 'ar': 'الحد الأقصى لكل مستخدم/يوم (0 = بلا حد؛ الافتراضي 3)', 'sw': 'Kiwango cha juu kwa mtumiaji/siku (0 = bila kikomo; chaguo-msingi 3)', 'zh': '每用户/每天上限（0 = 无限制；默认 3）'}),
]
# ── S-3: exportação CSV ──────────────────────────────────────────────────
CSV = [
    ('ads.exportCsv', {'pt': 'Exportar CSV', 'en': 'Export CSV', 'es': 'Exportar CSV', 'fr': 'Exporter en CSV', 'de': 'CSV exportieren', 'ar': 'تصدير CSV', 'sw': 'Hamisha CSV', 'zh': '导出 CSV'}),
    ('ads.csvDay', {'pt': 'Dia', 'en': 'Day', 'es': 'Día', 'fr': 'Jour', 'de': 'Tag', 'ar': 'اليوم', 'sw': 'Siku', 'zh': '日期'}),
]
# ── S-4: teste A/B multi-variante ────────────────────────────────────────
ABMULTI = [
    ('ads.abHintMulti', {'pt': 'Adicione variantes (B, C, …) para testar criativos diferentes — a rotação segue os pesos e pode declarar o vencedor no ranking', 'en': 'Add variants (B, C, …) to test different creatives — rotation follows the weights and you can declare the winner in the ranking', 'es': 'Añade variantes (B, C, …) para probar creatividades diferentes — la rotación sigue los pesos y puedes declarar el ganador en el ranking', 'fr': 'Ajoutez des variantes (B, C, …) pour tester différentes créas — la rotation suit les poids et vous pouvez déclarer le gagnant dans le classement', 'de': 'Fügen Sie Varianten (B, C, …) hinzu, um verschiedene Kreatives zu testen — die Rotation folgt den Gewichten, der Gewinner kann im Ranking erklärt werden', 'ar': 'أضف بدائل (ب، ج، …) لتجربة تصاميم مختلفة — التبديل يتبع الأوزان ويمكن إعلان الفائز في الترتيب', 'sw': 'Ongeza badiliko (B, C, …) kujaribu tangazo tofauti — mzunguko unafuata uzito na unaweza kutangaza mshindi kwenye daraja', 'zh': '添加变体（B、C……）以测试不同创意——轮播按权重进行，并可在排名中宣布获胜者'}),
    ('ads.abWeightA', {'pt': 'Peso do criativo A', 'en': 'Creative A weight', 'es': 'Peso del creativo A', 'fr': 'Poids de la créa A', 'de': 'Gewicht von Kreativ A', 'ar': 'وزن التصميم أ', 'sw': 'Uzito wa tangazo A', 'zh': '创意 A 权重'}),
    ('ads.abWeight', {'pt': 'Peso', 'en': 'Weight', 'es': 'Peso', 'fr': 'Poids', 'de': 'Gewicht', 'ar': 'الوزن', 'sw': 'Uzito', 'zh': '权重'}),
    ('ads.abWeightHint', {'pt': 'Peso relativo na rotação (1 = igual às outras)', 'en': 'Relative weight in rotation (1 = same as others)', 'es': 'Peso relativo en la rotación (1 = igual que las demás)', 'fr': 'Poids relatif dans la rotation (1 = identique aux autres)', 'de': 'Relatives Gewicht in der Rotation (1 = wie die anderen)', 'ar': 'وزن نسبي في التبديل (1 = مثل البقية)', 'sw': 'Uzito wa jamaa kwenye mzunguko (1 = sawa na nyingine)', 'zh': '轮播中的相对权重（1 = 与其他相同）'}),
    ('ads.abWeightsNote', {'pt': 'A soma dos pesos define a distribuição — ex.: A=2, B=1 serve A 2× mais', 'en': 'The sum of weights defines the distribution — e.g. A=2, B=1 serves A 2× more', 'es': 'La suma de los pesos define la distribución — p. ej. A=2, B=1 muestra A 2 veces más', 'fr': 'La somme des poids définit la distribution — ex. A=2, B=1 sert A 2× plus', 'de': 'Die Summe der Gewichte definiert die Verteilung — z. B. A=2, B=1 zeigt A doppelt so oft', 'ar': 'مجموع الأوزان يحدد التوزيع — مثال: أ=2، ب=1 يعرض أ ضعفين', 'sw': 'Jumla ya uzito inaamua ugawaji — mf. A=2, B=1 inaonyesha A mara 2', 'zh': '权重之和决定分布——例如 A=2、B=1 时 A 的展示是 B 的两倍'}),
    ('ads.abVariantN', {'pt': 'Criativo {n} (variante)', 'en': 'Creative {n} (variant)', 'es': 'Creativo {n} (variante)', 'fr': 'Créa {n} (variante)', 'de': 'Kreativ {n} (Variante)', 'ar': 'التصميم {n} (البديل)', 'sw': 'Tangazo {n} (badiliko)', 'zh': '创意 {n}（变体）'}),
    ('ads.abAdd', {'pt': 'Adicionar variante', 'en': 'Add variant', 'es': 'Añadir variante', 'fr': 'Ajouter une variante', 'de': 'Variante hinzufügen', 'ar': 'إضافة بديل', 'sw': 'Ongeza badiliko', 'zh': '添加变体'}),
    ('ads.abRemove', {'pt': 'Remover variante', 'en': 'Remove variant', 'es': 'Quitar variante', 'fr': 'Retirer la variante', 'de': 'Variante entfernen', 'ar': 'إزالة البديل', 'sw': 'Ondoa badiliko', 'zh': '移除变体'}),
    ('ads.declareWinner', {'pt': 'Declarar vencedor', 'en': 'Declare winner', 'es': 'Declarar ganador', 'fr': 'Déclarer gagnant', 'de': 'Gewinner erklären', 'ar': 'إعلان الفائز', 'sw': 'Tangaza mshindi', 'zh': '宣布获胜者'}),
    ('ads.winnerIs', {'pt': 'Vencedor', 'en': 'Winner', 'es': 'Ganador', 'fr': 'Gagnant', 'de': 'Gewinner', 'ar': 'الفائز', 'sw': 'Mshindi', 'zh': '获胜者'}),
    ('ads.winnerClear', {'pt': 'Remover vencedor', 'en': 'Clear winner', 'es': 'Quitar ganador', 'fr': 'Retirer le gagnant', 'de': 'Gewinner zurücksetzen', 'ar': 'إزالة الفائز', 'sw': 'Ondoa mshindi', 'zh': '取消获胜者'}),
]
# ── S-5: certificado de curso em PDF ─────────────────────────────────────
CERTCOURSE = [
    ('pc.printSubtitleCourse', {'pt': 'Certificado de conclusão de curso', 'en': 'Course completion certificate', 'es': 'Certificado de finalización de curso', 'fr': 'Certificat de fin de cours', 'de': 'Kursabschluss-Zertifikat', 'ar': 'شهادة إتمام الدورة', 'sw': 'Cheti cha kumaliza kozi', 'zh': '课程结业证书'}),
    ('pc.printBodyCourse', {'pt': 'pela conclusão de todas as aulas do curso, com conclusão verificada pela plataforma.', 'en': 'for completing all lessons of the course, with completion verified by the platform.', 'es': 'por completar todas las lecciones del curso, con finalización verificada por la plataforma.', 'fr': "pour avoir suivi toutes les leçons du cours, l'achèvement étant vérifié par la plateforme.", 'de': 'für den Abschluss aller Lektionen des Kurses, die Fertigstellung wird von der Plattform bestätigt.', 'ar': 'لإتمام جميع دروس الدورة، مع التحقق من الإتمام بواسطة المنصة.', 'sw': 'kwa kukamilisha masomo yote ya kozi, ukamilishaji umethibitishwa na jukwaa.', 'zh': '因完成该课程的所有课时，完成情况已经平台验证。'}),
]

GROUPS = [
    ('ads.repFreqOff', TARGETING + FREQCAP + CSV + ABMULTI),
    ('pc.printVerifyHint', CERTCOURSE),
]

import sys

def process(path):
    with open(path, encoding='utf-8') as f:
        lines = f.readlines()
    langs = LANG_OF[path]
    for anchor, group in GROUPS:
        hits = [i for i, l in enumerate(lines) if f"'{anchor}':" in l]
        if len(hits) != len(langs):
            print(f'ERRO {path}: âncora {anchor} tem {len(hits)} ocorrências (esperadas {len(langs)})')
            sys.exit(1)
        hits.sort(reverse=True)  # insere de baixo para cima
        for n, i in zip(sorted(langs.keys(), reverse=True), hits):
            lang = langs[n]
            block = ' ' + ' '.join(f"{q(k)}: {q(v[lang])}," for k, v in group)
            lines.insert(i + 1, block + '\n')
    with open(path, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print(f'OK {path}: +{sum(len(g) for _, g in GROUPS)} chaves ×{len(langs)}')

for p in FILES:
    process(p)
print('i18n v2.64 concluído')
