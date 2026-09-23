#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.42: chaves i18n novas — atribuir/remover VIP no admin (ad.vip*).
Padrão do i18n_v240: actualiza src em memória e escreve 1× por ficheiro."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')

# ── chaves NOVAS: [pt, en, es, fr, de, ar, sw, zh] ────────────────────────────
K = {
 'ad.vipGrant': ['Dar VIP', 'Give VIP', 'Dar VIP', 'Donner VIP', 'VIP vergeben', 'منح VIP', 'Toa VIP', '赠送 VIP'],
 'ad.vipTitle': ['Atribuir VIP', 'Assign VIP', 'Asignar VIP', 'Attribuer VIP', 'VIP zuweisen', 'تعيين VIP', 'Weka VIP', '分配 VIP'],
 'ad.vipDuration': ['Duração do VIP', 'VIP duration', 'Duración del VIP', 'Durée du VIP', 'VIP-Dauer', 'مدة VIP', 'Muda wa VIP', 'VIP 时长'],
 'ad.vipDays': ['{d} dias', '{d} days', '{d} días', '{d} jours', '{d} Tage', '{d} أيام', 'siku {d}', '{d} 天'],
 'ad.vipGrantBtn': ['Atribuir VIP', 'Assign VIP', 'Asignar VIP', 'Attribuer VIP', 'VIP zuweisen', 'تعيين VIP', 'Weka VIP', '分配 VIP'],
 'ad.vipRemoveBtn': ['Remover VIP', 'Remove VIP', 'Quitar VIP', 'Retirer le VIP', 'VIP entfernen', 'إزالة VIP', 'Ondoa VIP', '移除 VIP'],
 'ad.vipGranted': ['VIP atribuído com sucesso', 'VIP granted successfully', 'VIP asignado con éxito', 'VIP attribué avec succès', 'VIP erfolgreich zugewiesen', 'تم منح VIP بنجاح', 'VIP imewekwa kwa mafanikio', 'VIP 分配成功'],
 'ad.vipRemoved': ['VIP removido', 'VIP removed', 'VIP eliminado', 'VIP retiré', 'VIP entfernt', 'تمت إزالة VIP', 'VIP imeshondwa', 'VIP 已移除'],
 'ad.vipNone': ['Sem VIP activo', 'No active VIP', 'Sin VIP activo', 'Aucun VIP actif', 'Kein aktiver VIP', 'لا يوجد VIP نشط', 'Hakuna VIP hai', '无有效 VIP'],
}

def esc(v: str) -> str:
    return v.replace('\\', '\\\\').replace("'", "\\'")

LANG_ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILE_OBJECTS = {1: [('PT', 'pt'), ('EN', 'en'), ('ES', 'es')],
                2: [('FR', 'fr'), ('DE', 'de'), ('AR', 'ar')],
                3: [('SW', 'sw'), ('ZH', 'zh')]}
FILES = {1: ROOT / 'src/lib/i18n/dicts-1.ts', 2: ROOT / 'src/lib/i18n/dicts-2.ts', 3: ROOT / 'src/lib/i18n/dicts-3.ts'}

added_count = 0
for fi, objects in FILE_OBJECTS.items():
    path = FILES[fi]
    src = path.read_text(encoding='utf-8')
    for obj_name, lang in objects:
        li = LANG_ORDER.index(lang)
        start = src.find(f'export const {obj_name}: Dict = {{')
        if start < 0:
            print(f'ERRO: objecto {obj_name} não encontrado'); sys.exit(1)
        nxt = src.find('\nexport const', start + 10)
        seg_end = nxt if nxt > 0 else len(src)
        seg = src[start:seg_end]

        new_entries = []
        for key, vals in K.items():
            if f"'{key}':" not in seg:
                new_entries.append(f"'{key}': '{esc(vals[li])}'")
        if new_entries:
            inject = '\n  // v2.42\n  ' + ',\n  '.join(new_entries) + ',\n'
            close = seg.rfind('}')
            seg = seg[:close] + inject + seg[close:]
            added_count += len(new_entries)
            print(f'dicts-{fi}.ts {obj_name} ({lang}): +{len(new_entries)}')
        else:
            print(f'dicts-{fi}.ts {obj_name} ({lang}): nada a inserir')

        src = src[:start] + seg + src[seg_end:]
    path.write_text(src, encoding='utf-8')

print(f'TOTAL: {added_count} inserções (esperado {len(K) * 8})')
sys.exit(0 if added_count == len(K) * 8 else 1)
