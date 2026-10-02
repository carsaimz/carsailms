#!/usr/bin/env python3
# v2.86.0 — o botão de registo agora regista /lms E /chat — ajusta o texto em 8 línguas.
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['src/lib/i18n/dicts-1.ts', 'src/lib/i18n/dicts-2.ts', 'src/lib/i18n/dicts-3.ts']

OLD_NEW = [
    ("'Comandos /lms registados no Discord!'", "'Comandos /lms e /chat registados no Discord!'"),
    ("'/lms commands registered on Discord!'", "'/lms and /chat commands registered on Discord!'"),
    ("'¡Comandos /lms registrados en Discord!'", "'¡Comandos /lms y /chat registrados en Discord!'"),
    ("'Commandes /lms enregistrées sur Discord !'", "'Commandes /lms et /chat enregistrées sur Discord !'"),
    ("'/lms-Befehle bei Discord registriert!'", "'/lms- und /chat-Befehle bei Discord registriert!'"),
    ("'تم تسجيل أوامر /lms في ديسكورد!'", "'تم تسجيل أوامر /lms و /chat في ديسكورد!'"),
    ("'Amri za /lms zimesajiliwa Discord!'", "'Amri za /lms na /chat zimesajiliwa Discord!'"),
    ("'/lms 命令已在 Discord 注册！'", "'/lms 和 /chat 命令已在 Discord 注册！'"),
]

total = 0
for path in FILES:
    full = os.path.join(BASE, path)
    src = open(full, encoding='utf-8').read()
    n = 0
    for old, new in OLD_NEW:
        if old in src:
            src = src.replace(old, new)
            n += 1
    open(full, 'w', encoding='utf-8').write(src)
    total += n
    print(f'{os.path.basename(path)}: {n}/8 textos actualizados')
print(f'TOTAL: {total}/8')
