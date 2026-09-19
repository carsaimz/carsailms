#!/usr/bin/env python3
"""v2.15 — Auditoria profunda de i18n:
1) valores nos dicts que são a própria chave (corrupção por script)
2) valores vazios/truncados
3) chaves usadas no código (t('x') e t(`prefix.${var}`)) vs definidas
4) padrões dinâmicos: extrai prefixos e verifica se existem chaves com esse prefixo
"""
import re, json, sys
from pathlib import Path

ROOT = Path('/home/z/my-project')
DICTS = ROOT / 'src/lib/i18n'
SRC = ROOT / 'src'

# ── carregar dicts ──────────────────────────────────────────────
def load_dict(path):
    txt = path.read_text(encoding='utf-8')
    return txt

def extract_ts_object(txt):
    """Extrai pares chave: 'valor' do objecto TS (chaves entre aspas simples/duplas ou bare)."""
    # pares "key": 'value' | 'key': "value" | key: 'value'
    pairs = re.findall(r"""['"]?([A-Za-z][\w.]*)['"]?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", txt)
    out = {}
    for k, v1, v2 in pairs:
        v = v1 if v1 != '' or v2 == '' else v2
        v = v1 if (v1 or v2 == '') else v2
        if v1:
            v = v1.replace("\\'", "'").replace('\\\\', '\\')
        elif v2:
            v = v2.replace('\\"', '"').replace('\\\\', '\\')
        out[k] = v
    return out

lang_files = {
    'pt': 'dicts-1.ts', 'en': 'dicts-1.ts', 'es': 'dicts-2.ts', 'fr': 'dicts-2.ts',
    'de': 'dicts-2.ts', 'ar': 'dicts-3.ts', 'sw': 'dicts-3.ts', 'zh': 'dicts-3.ts',
}
# separar por "export const PT: Dict = {" (constantes por idioma)
DICTS_DATA = {}  # lang -> {key: value}
NAME_MAP = {'PT': 'pt', 'EN': 'en', 'ES': 'es', 'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'SW': 'sw', 'ZH': 'zh'}
for f in sorted(DICTS.glob('dicts-*.ts')):
    txt = f.read_text(encoding='utf-8')
    blocks = re.split(r"export const ([A-Z]{2}): Dict = \{", txt)
    for i in range(1, len(blocks) - 1, 2):
        const_name = blocks[i]
        body = blocks[i + 1]
        lang = NAME_MAP.get(const_name)
        if not lang:
            continue
        pairs = re.findall(r"""['"]?([A-Za-z][\w.]*)['"]?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", body)
        d = DICTS_DATA.setdefault(lang, {})
        for k, v1, v2 in pairs:
            v = v1 if v1 else v2
            d[k] = v

pt = DICTS_DATA.get('pt', {})
print(f"Chaves PT extraídas: {len(pt)}")

# ── 1) valores que são a própria chave ──────────────────────────
print("\n=== VALORES = CHAVE (corruptos) ===")
bad = 0
for lang, d in DICTS_DATA.items():
    for k, v in d.items():
        vv = v.strip()
        if vv == k or re.fullmatch(r'[a-z]{1,4}\.[A-Za-z0-9]+', vv or ''):
            # valor parece chave (ex: "ab.text") — suspeito
            print(f"  [{lang}] {k} => {vv!r}")
            bad += 1
if not bad:
    print("  (nenhum)")

# ── 2) valores truncados (terminam a meio) ─────────────────────
print("\n=== VALORES TRUNCADOS em PT (terminam sem pontuação, >40 chars) ===")
trunc = 0
for k, v in pt.items():
    vv = v.strip()
    if len(vv) > 40 and not re.search(r'[.!?…:»"\')\]]$', vv) and not vv.endswith('*'):
        print(f"  {k} => ...{vv[-50:]!r}")
        trunc += 1
if not trunc:
    print("  (nenhum)")

# ── 3) chaves usadas no código vs definidas ────────────────────
print("\n=== CHAVES USADAS (t('x')) EM FALTA ===")
used = set()
dyn_prefixes = {}
tcall = re.compile(r"""(?:^|[^.\w])t\(\s*['"]([A-Za-z][\w.]*)['"]""")
for f in SRC.rglob('*.tsx'):
    txt = f.read_text(encoding='utf-8', errors='ignore')
    for m in tcall.finditer(txt):
        used.add(m.group(1))
for f in SRC.rglob('*.ts'):
    if 'i18n' in str(f):
        continue
    txt = f.read_text(encoding='utf-8', errors='ignore')
    for m in tcall.finditer(txt):
        used.add(m.group(1))

missing = sorted(k for k in used if k not in pt)
for k in missing:
    print(f"  {k}")
print(f"  total: {len(missing)} em falta de {len(used)} usadas")

# ── 4) chaves dinâmicas: t(`prefix.${...}`) → verificar prefixo ─
print("\n=== DINÂMICAS t(`p.${v}`) — chaves existentes por prefixo ===")
dynp = re.compile(r"""t\(\s*`([A-Za-z][\w.]*)\.\$\{[^}]+\}`""")
pref_seen = {}
for f in list(SRC.rglob('*.tsx')) + list(SRC.rglob('*.ts')):
    txt = f.read_text(encoding='utf-8', errors='ignore')
    for m in dynp.finditer(txt):
        pref_seen.setdefault(m.group(1), set()).add(str(f.relative_to(ROOT)))
for pref, files in sorted(pref_seen.items()):
    n = sum(1 for k in pt if k.startswith(pref + '.'))
    status = 'OK' if n else '*** SEM CHAVES ***'
    print(f"  {pref}.* → {n} chaves [{status}] ({', '.join(sorted(files))})")
