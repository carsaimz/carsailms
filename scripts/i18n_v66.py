# -*- coding: utf-8 -*-
# v2.66 — insere as chaves novas (ads Lote U + docs ×8) nos 3 ficheiros de dicionário
import re, sys

sys.path.insert(0, '/home/z/my-project/scripts')
from i18n_v66_data1 import ADS, DOCS1, DOCS2
from i18n_v66_data2 import DOCS_FR, DOCS_DE, DOCS_AR, DOCS_SW, DOCS_ZH
from i18n_v66_data3 import INST_SPON
from i18n_v66_data4 import PART_DON
from i18n_v66_data5 import TOOLS_FEAT

DOCS1_FULL = {'pt': DOCS1['pt'], 'en': DOCS1['en'], 'es': DOCS2['es'], 'fr': DOCS_FR, 'de': DOCS_DE, 'ar': DOCS_AR, 'sw': DOCS_SW, 'zh': DOCS_ZH}
PARTS = [ADS, DOCS1_FULL, INST_SPON, PART_DON, TOOLS_FEAT]
FILES = {
    'src/lib/i18n/dicts-1.ts': {'pt': 'PT', 'en': 'EN', 'es': 'ES'},
    'src/lib/i18n/dicts-2.ts': {'fr': 'FR', 'de': 'DE', 'ar': 'AR'},
    'src/lib/i18n/dicts-3.ts': {'sw': 'SW', 'zh': 'ZH'},
}

def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'")

def ts_block(pairs):
    lines = ["", "  // v2.66 — Lote U (anúncios) + documentação (/docs)"]
    for k, v in pairs:
        lines.append(f"  '{k}': '{esc(v)}',")
    return "\n".join(lines) + "\n"

total = {}
for path, langs in FILES.items():
    src = open(path, encoding='utf-8').read()
    for lang, const in langs.items():
        pairs = []
        for part in PARTS:
            pairs.extend(part[lang])
        marker = f"export const {const}: Dict = {{"
        mi = src.index(marker)
        end = src.index("\n}", mi)  # fim do objecto flat da língua (última pode não ter \n final)
        block = ts_block(pairs)
        # idempotência: saltar chaves já existentes neste objecto
        seg = src[mi:end]
        new = [(k, v) for (k, v) in pairs if f"'{k}':" not in seg]
        if not new:
            total[lang] = 0
            continue
        block = ts_block(new)
        src = src[:end] + block + src[end:]
        total[lang] = len(new)
    open(path, 'w', encoding='utf-8').write(src)

print("inseridas por língua:", total)
allc = sum(total.values())
print("TOTAL:", allc)
