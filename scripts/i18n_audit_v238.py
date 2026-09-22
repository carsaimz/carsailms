#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.38: auditoria de contaminação entre idiomas nos dicionários.
Detecta valores que contêm palavras-marca de OUTRA língua (ex.: espanhol no
dicionário pt, português no sw, etc.). Só marca — não altera ficheiros."""
import io, sys, pathlib, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')
FILES = {1: ('dicts-1.ts', [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')]),
         2: ('dicts-2.ts', [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')]),
         3: ('dicts-3.ts', [('SW', 'sw'), ('ZH', 'zh')])}

# marcadores claríssimos de língua estranha (evitam falsos positivos)
MARKERS = {
  'pt': [r'\btasa\b', r'lección', r'lecciones', r'inscripci[oó]n', r'inscripciones', r'\bbienvenid[oa]s?\b', r'\bgracias\b',
         r'aprendizaje', r'\bestudiante\b', r'estudiantes', r'\bañad', r'\bdescarg', r'\bselecciona\b', r'\bempezar\b',
         r'\bpulsa\b', r'\bbuscar\b', r'\bclic\b', r'\bpantalla\b', r'enseñanza', r'\bhasta\b', r'\btambién\b', r'\baños?\b'],
  'en': [r'\bcurso\b', r'\bestudante\b', r'\binscriç', r'\bobrigad', r'\bbem-vind', r'\bmatrícula\b', r'\bformador\b', r'\btaxa\b', r'\baprender\b', r'\bprofessor\b'],
  'es': [r'\btaxa\b', r'\butilizador\b', r'\binscriç', r'\bobrigad[oa]\b', r'\bbem-vindo\b', r'Moçambique', r'\bconhecimentos?\b', r'\baula\b(?!s)', r'\bestudante\b', r'\baproveitar\b', r'\bhorário\b'],
  'fr': [r'\btaxa\b', r'\bcurso\b', r'\bestudante\b', r'\binscriç', r'\bobrigad', r'\butilisateur\b.*(?:taxa)'],  # fr usa utilisateur — ok
  'de': [r'\btaxa\b', r'\bcurso\b', r'\bestudante\b', r'\binscriç', r'\bobrigad'],
  'sw': [r'\bcurso\b', r'\baula\b', r'\bestudante\b', r'\bobrigado\b', r'\binscrever\b', r'\bbem-vindo\b', r'\baprender\b', r'\bpor favor\b', r'\baluno\b', r'\bconcluir\b', r'\bprofessor\b', r'\bplataforma\b', r'\bcertificado\b', r'\bmatrícula\b', r'\bsenha\b', r'\be-mail\b', r'\bpágina\b', r'\bperfil\b'],
  'ar': None,  # tratado à parte (palavras latinas dentro de texto árabe)
  'zh': [r'\bcurso\b', r'\bestudante\b', r'\binscriç', r'\bobrigad'],
}

# palavras latinas permitidas em valores árabe/chinês (marcas, HTML, siglas)
LATIN_OK = re.compile(r'^(?:https?://|www\.|Carsai|LMS|MZN|USD|MT|ID|PDF|VTT|CSV|FCM|API|OK|OTP|SMS|PDFs?|UTC|e-mail|email|@|\{[a-z_]+\}|[A-Z]{2,6})', re.I)
WORD_RE = re.compile(r"[A-Za-zÀ-ÿ']{3,}")

def parse_entries(src: str):
    """extrai pares chave-valor do segmento TS (aprox. suficiente para auditoria)"""
    out = {}
    for m in re.finditer(r"'((?:[^'\\]|\\.)+)':\s*'((?:[^'\\]|\\.)*)'", src):
        k, v = m.group(1), m.group(2)
        out[k] = v.replace("\\'", "'").replace('\\\\', '\\')
    return out

dicts = {}
for fi, (fname, objects) in FILES.items():
    src = (ROOT / 'src/lib/i18n' / fname).read_text(encoding='utf-8')
    for obj, lang in objects:
        start = src.find(f'export const {obj}: Dict = {{')
        nxt = src.find('\nexport const', start + 10)
        seg = src[start:(nxt if nxt > 0 else len(src))]
        dicts[lang] = parse_entries(seg)

print(f'chaves por língua: ' + ', '.join(f'{k}={len(v)}' for k, v in dicts.items()))

total_hits = 0
report = {}
for lang, markers in MARKERS.items():
    if markers is None:
        # árabe: palavras latinas > 3 chars não permitidas
        hits = []
        for k, v in dicts.get(lang, {}).items():
            if re.search(r'[\u0600-\u06FF]', v):
                words = [w for w in WORD_RE.findall(v) if not LATIN_OK.search(w)]
                if words:
                    hits.append((k, v[:90], ','.join(words[:6])))
    else:
        rx = re.compile('|'.join(markers))
        hits = []
        for k, v in dicts.get(lang, {}).items():
            m = rx.search(v)
            if m:
                hits.append((k, v[:90], m.group(0)))
    report[lang] = hits
    total_hits += len(hits)
    print(f'\n=== {lang}: {len(hits)} suspeitas ===')
    for k, v, why in hits[:400]:
        print(f'  [{k}] «{why}» → {v}')

# duplicados exactos pt→outras (possíveis copy-paste não traduzidos)
pt = dicts.get('pt', {})
for lang in ('en', 'es', 'fr', 'de', 'sw', 'zh'):
    dups = [k for k, v in dicts.get(lang, {}).items()
            if k in pt and v == pt[k] and len(v) > 14 and ' ' in v and not re.match(r'^[A-Z0-9 .\-–—·/]+$', v)]
    print(f'\n=== {lang}: {len(dups)} valores idênticos ao pt (>14 chars) ===')
    for k in dups[:120]:
        print(f'  [{k}] {pt[k][:80]}')

print(f'\nTOTAL suspeitas por marcadores: {total_hits}')
