#!/usr/bin/env python3
# v2.112.0 — Dono: «as palavras que ficam alterando no hero não fazem sentido
# (Learn skills that online). Melhor mudar TODA a frase.» — troca a chave
# 'h.hlWords' (fragmentos) por 'h.phrases' (FRASES COMPLETAS, cada uma autónoma)
# em linha própria, no mesmo sítio. Idempotente: SKIP se já tiver h.phrases.
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

# valor antigo exacto (para apagar) → nova frase completa por idioma
NEW = {
    'pt': 'Estuda online ao teu ritmo|Aprende de qualquer lugar|Ensino de qualidade para todos',
    'en': 'Study online at your own pace|Learn from anywhere|Quality education for everyone',
    'es': 'Estudia en línea a tu ritmo|Aprende desde cualquier lugar|Educación de calidad para todos',
    'fr': 'Étudiez en ligne à votre rythme|Apprenez depuis n’importe où|Une éducation de qualité pour tous',
    'de': 'Lernen Sie online in Ihrem eigenen Tempo|Lernen Sie von überall|Qualitätsbildung für alle',
    'ar': 'ادرس عبر الإنترنت وفق وتيرتك|تعلّم من أي مكان|تعليم جيّد للجميع',
    'sw': 'Soma mtandaoni kwa kasi yako mwenyewe|Jifunze kutoka mahali popote|Elimu bora kwa wote',
    'zh': '在线学习，随心进度|随时随地皆可学习|优质教育，人人共享',
}

FILES = {
    'src/lib/i18n/dicts-1.ts': ['pt', 'en', 'es'],
    'src/lib/i18n/dicts-2.ts': ['fr', 'de', 'ar'],
    'src/lib/i18n/dicts-3.ts': ['sw', 'zh'],
}

for rel, langs in FILES.items():
    p = ROOT / rel
    src = p.read_text(encoding='utf-8')
    if "'h.phrases':" in src:
        print(f'{rel}: SKIP (h.phrases já existe)')
        continue
    n = 0
    for lang in langs:
        # apaga a linha 'h.hlWords' e põe 'h.phrases' no mesmo sítio
        pat = re.compile(r"^  'h\.hlWords': '[^']*',\s*$", re.M)
        m = pat.search(src)
        if not m:
            print(f'{rel}: ERRO — h.hlWords não encontrado para {lang}')
            sys.exit(1)
        repl = "  'h.phrases': '" + NEW[lang] + "',"
        src = src[:m.start()] + repl + src[m.end():]
        n += 1
    p.write_text(src, encoding='utf-8')
    print(f'{rel}: {n} idioma(s) actualizados')

print('Feito — h.phrases ×8 (frases completas) no lugar de h.hlWords')
