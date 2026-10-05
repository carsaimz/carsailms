#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.94.0: insere as chaves i18n novas (3 × 8 idiomas = 24 entradas):
  boot.loading      — texto do overlay de arranque (cobre a página até a BD carregar)
  boot.slow         — mensagem alternativa quando a rede demora >4 s
  msgs.savedDevice  — anexo gravado no dispositivo (app nativa, cordova-plugin-file)
Âncora: 'u.notFound' (uma ocorrência por idioma). Idempotência POR BLOCO
(lição v2.91.1): só SKIPa a entrada se a linha EXATA já existir.
Uso: python3 scripts/insert-i18n-v2940.py
Depois: node scripts/i18n-audit.mjs (recria scripts/tmp-i18n on-demand)
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (ficheiro, idioma, boot.loading, boot.slow, msgs.savedDevice)
LANGS = [
    ('src/lib/i18n/dicts-1.ts', 'PT',
     'A carregar…',
     'Ainda a carregar… a rede parece lenta.',
     'Ficheiro guardado no dispositivo'),
    ('src/lib/i18n/dicts-1.ts', 'EN',
     'Loading…',
     'Still loading… the network seems slow.',
     'File saved to device'),
    ('src/lib/i18n/dicts-1.ts', 'ES',
     'Cargando…',
     'Todavía cargando… la red parece lenta.',
     'Archivo guardado en el dispositivo'),
    ('src/lib/i18n/dicts-2.ts', 'FR',
     'Chargement…',
     'Toujours en chargement… le réseau semble lent.',
     'Fichier enregistré sur l\u2019appareil'),
    ('src/lib/i18n/dicts-2.ts', 'DE',
     'Wird geladen…',
     'Lädt noch … das Netzwerk wirkt langsam.',
     'Datei auf dem Gerät gespeichert'),
    ('src/lib/i18n/dicts-2.ts', 'AR',
     'جارٍ التحميل…',
     'لا يزال التحميل جارياً… تبدو الشبكة بطيئة.',
     'تم حفظ الملف على الجهاز'),
    ('src/lib/i18n/dicts-3.ts', 'SW',
     'Inapakia…',
     'Bado inapakia… mtandao unaonekana mwende.',
     'Faili imehifadhiwa kwenye kifaa'),
    ('src/lib/i18n/dicts-3.ts', 'ZH',
     '加载中…',
     '仍在加载…网络似乎较慢。',
     '文件已保存到设备'),
]

def block(lang: str, loading: str, slow: str, saved: str) -> str:
    return (
        f"  'boot.loading': '{loading}',\n"
        f"  'boot.slow': '{slow}',\n"
        f"  // v2.94.0: anexo gravado nativamente na app (cordova-plugin-file)\n"
        f"  'msgs.savedDevice': '{saved}',\n"
    )

FILES = {}
for path, lang, loading, slow, saved in LANGS:
    FILES.setdefault(path, []).append((lang, block(lang, loading, slow, saved)))

total = 0
for path, entries in FILES.items():
    full = os.path.join(ROOT, path)
    with open(full, 'r', encoding='utf-8') as f:
        s = f.read()
    anchor = "'u.notFound'"
    if anchor not in s:
        print(f'ERRO: âncora {anchor} não encontrada em {path}')
        continue
    # a âncora aparece 1× POR IDIOMA no ficheiro (dicts-1 = PT/EN/ES …) —
    # a procura avança: cada língua consome a SUA ocorrência, por ordem
    search_from = 0
    for lang, blk in entries:
        first_line = blk.splitlines()[0].strip()
        idx = s.find(anchor, search_from)
        if idx == -1:
            print(f'ERRO {path} [{lang}]: âncora esgotada (ordem das línguas?)')
            break
        search_from = idx + len(anchor)
        if first_line in s:
            print(f'SKIP {path} [{lang}]: {first_line}')
            continue
        s = s[:idx] + blk + s[idx:]
        search_from += len(blk)
        total += 1
        print(f'OK   {path} [{lang}]: 3 chaves inseridas antes de {anchor}')
    with open(full, 'w', encoding='utf-8') as f:
        f.write(s)

print(f'\n✅ {total} blocos inseridos (esperados 8 — o resto SKIPa em reexecuções)')
