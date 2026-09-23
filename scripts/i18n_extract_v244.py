#!/usr/bin/env python3
# Carsai LMS — v2.44 (lote T): extrai chaves i18n "não traduzidas"
# (valor idêntico ao PT) por idioma, excluindo casos legítimos (URLs,
# marcas, números, placeholders puros). Saída: scripts/i18n_missing_v244.json
import json, re, subprocess, sys

TSX = r"""
import { DICTS } from './src/lib/i18n/dicts'
const out: any = {}
const pt = DICTS.pt
for (const lang of ['en','es','fr','de','ar','sw','zh']) {
  const same: Record<string,string> = {}
  for (const k of Object.keys(pt)) {
    const v = String(pt[k] ?? '')
    if (DICTS[lang][k] === v && v.trim().length > 0) same[k] = v
  }
  out[lang] = same
}
console.log('__JSON__' + JSON.stringify(out))
"""
r = subprocess.run(['npx', 'tsx', '-e', TSX], capture_output=True, text=True, timeout=120)
line = [l for l in r.stdout.splitlines() if l.startswith('__JSON__')]
if not line:
    print(r.stdout[-2000:]); print(r.stderr[-2000:]); sys.exit('falha ao carregar dicts')
data = json.loads(line[0][8:])

# ── filtros: valores legitimamente iguais ao PT ──────────────────────────────
BRANDS = re.compile(
    r'^(https?://|www\.|\+258|@|\d[\d.,:%\s]*$)|'
    r'^(m-pesa|e-mola|m-kesh|mpesa|emola|mkesh|whatsapp|facebook|instagram|youtube|github|linkedin|tiktok|telegram|discord|'
    r'google|firebase|gmail|pdf|csv|api|url|seo|ssl|smtp|vip|otp|mfa|iva|usd|mzn|mt|cdn|dns|id|ok|ai|ia|app|web|push|vapid|'
    r'fcm|lms|suporte@carsaimz\.com|carsaimozambique@gmail\.com|carimosaidempinda@gmail\.com)$',
    re.IGNORECASE)

def needs_translation(v: str) -> bool:
    s = v.strip()
    if not s:
        return False
    if not re.search(r'[A-Za-zÀ-ÿ\u0600-\u06FF\u4e00-\u9fff]', s):
        return False  # só símbolos/números
    # remove URLs, e-mails, marcas isoladas, placeholders
    probe = re.sub(r'https?://\S+', '', s)
    probe = re.sub(r'[\w.+-]+@[\w-]+\.[\w.]+', '', probe)
    probe = re.sub(r'\{[a-z_0-9]+\}', '', probe, flags=re.IGNORECASE)
    probe = re.sub(r'<[^>]+>', '', probe)  # tags html
    probe = probe.strip(' .…:;!?·—–-|/\\()[]{}')
    if not probe:
        return False
    if BRANDS.match(probe):
        return False
    return True

out2 = {}
for lang, keys in data.items():
    kept = {k: v for k, v in keys.items() if needs_translation(v)}
    out2[lang] = kept
    print(f'{lang}: idênticas={len(keys)} precisam tradução={len(kept)}')

with open('scripts/i18n_missing_v244.json', 'w', encoding='utf-8') as f:
    json.dump(out2, f, ensure_ascii=False, indent=1)

# valores únicos (dedupe para o tradutor)
vals = {}
for lang, keys in out2.items():
    for k, v in keys.items():
        vals.setdefault(v, []).append(f'{lang}:{k}')
print('valores PT únicos a traduzir:', len(vals))
with open('scripts/i18n_unique_v244.json', 'w', encoding='utf-8') as f:
    json.dump(sorted(vals.keys()), f, ensure_ascii=False, indent=1)
