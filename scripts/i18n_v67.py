# -*- coding: utf-8 -*-
# v2.67 — insere as chaves novas (Lote V + documentação profunda + tour + guia
# por curso + repFreq mensal) nos 3 ficheiros de dicionário, no FIM de cada
# objecto de língua. Idempotente: ignora chaves já presentes.
import sys

sys.path.insert(0, '/home/z/my-project/scripts')
from i18n_v67_data1 import PT, EN
from i18n_v67_data2 import ES, FR
from i18n_v67_data3 import DE, AR
from i18n_v67_data4 import SW, ZH

PARTS = {'pt': PT, 'en': EN, 'es': ES, 'fr': FR, 'de': DE, 'ar': AR, 'sw': SW, 'zh': ZH}
FILES = {
    'src/lib/i18n/dicts-1.ts': {'pt': 'PT', 'en': 'EN', 'es': 'ES'},
    'src/lib/i18n/dicts-2.ts': {'fr': 'FR', 'de': 'DE', 'ar': 'AR'},
    'src/lib/i18n/dicts-3.ts': {'sw': 'SW', 'zh': 'ZH'},
}

def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')

def ts_block(pairs):
    lines = ["", "  // v2.67 — Lote V (mensal/checkboxes/A-B admin/tour/guia por curso) + documentação profunda"]
    for k, v in pairs:
        lines.append(f"  '{k}': '{esc(v)}',")
    return "\n".join(lines) + "\n"

total = {}
all_keys = set(k for k, _ in PT)
for path, langs in FILES.items():
    src = open(path, encoding='utf-8').read()
    for lang, const in langs.items():
        pairs = PARTS[lang]
        # sanidade: todas as línguas devem ter exactamente as mesmas chaves
        keys_here = set(k for k, _ in pairs)
        if keys_here != all_keys:
            missing = all_keys - keys_here
            extra = keys_here - all_keys
            raise SystemExit(f"[{lang}] chaves em falta: {sorted(missing)[:8]} · a mais: {sorted(extra)[:8]}")
        marker = f"export const {const}: Dict = {{"
        mi = src.index(marker)
        end = src.index("\n}", mi)  # fim do objecto flat da língua
        seg = src[mi:end]
        new = [(k, v) for (k, v) in pairs if f"'{k}':" not in seg]
        if not new:
            total[lang] = 0
            continue
        block = ts_block(new)
        src = src[:end] + block + src[end:]
        total[lang] = len(new)
    open(path, 'w', encoding='utf-8').write(src)

print("Inseridas por língua:", total)
print("Total de chaves novas:", len(all_keys))
