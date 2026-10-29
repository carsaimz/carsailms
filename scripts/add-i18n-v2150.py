#!/usr/bin/env python3
# v2.150.0 (lote BP): insere as chaves i18n novas nos 3 ficheiros de dicionários.
#   team.accountHint  — pista do seletor «Conta associada» (Equipa)
#   set.previewCargo  — cargo de AMOSTRA na pré-visualização «em grande»
# Ordem de idiomas por ficheiro: dicts-1 = pt,en,es · dicts-2 = fr,de,ar · dicts-3 = sw,zh
import re, io

HINT = {
    'pt': 'Quando associada, o crachá usa o e-mail da conta quando o membro não tem e a página Sobre liga ao perfil público.',
    'en': 'When linked, the badge falls back to the account e-mail and the About page links to the public profile.',
    'es': 'Cuando está asociada, el carné usa el correo de la cuenta si el miembro no tiene y la página Acerca de enlaza al perfil público.',
    'fr': 'Une fois le compte lié, la carte utilise son e-mail en secours et la page À propos mène au profil public.',
    'de': 'Ist ein Konto verknüpft, nutzt der Ausweis dessen E-Mail als Ersatz und die Über-uns-Seite verweist auf das öffentliche Profil.',
    'ar': 'عند الربط، تستخدم البطاقة البريد الإلكتروني للحساب عندما لا يملكه العضو، وتؤدي صفحة «من نحن» إلى الملف العام.',
    'sw': 'Akaunti ikiwa imeunganishwa, kadi inatumia barua pepe ya akaunti kama mwanachama hana na ukurasa wa Kuhusu unaelekeza kwenye wasifu wa umma.',
    'zh': '关联账号后，成员没有邮箱时证章会使用该账号的电子邮箱，“关于”页面会链接到其公开资料。',
}
CARGO = {
    'pt': 'Coordenadora Pedagógica',
    'en': 'Academic Coordinator',
    'es': 'Coordinadora Pedagógica',
    'fr': 'Coordinatrice pédagogique',
    'de': 'Pädagogische Koordinatorin',
    'ar': 'منسّقة تربوية',
    'sw': 'Mratibu wa Elimu',
    'zh': '教学协调员',
}

FILES = [
    ('src/lib/i18n/dicts-1.ts', ['pt', 'en', 'es']),
    ('src/lib/i18n/dicts-2.ts', ['fr', 'de', 'ar']),
    ('src/lib/i18n/dicts-3.ts', ['sw', 'zh']),
]

for path, langs in FILES:
    with io.open(path, encoding='utf-8') as f:
        src = f.read()
    # âncoras: uma ocorrência POR IDIOMA, pela ordem dos blocos no ficheiro
    anchors = [m.start() for m in re.finditer(r"^  'team\.active':", src, re.M)]
    assert len(anchors) == len(langs), f"{path}: team.active x{len(anchors)} != {len(langs)}"
    # insere de trás para frente para não invalidar offsets
    for pos, lang in zip(reversed(anchors), reversed(langs)):
        line_end = src.index('\n', pos)
        add = f"\n  'team.accountHint': '{HINT[lang]}',"
        src = src[:line_end] + add + src[line_end:]
    # 'set.previewIdHint' vive EM LINHA (mesma linha de outras chaves set.*) —
    # insere uma linha NOVA após a linha que contém a âncora
    anchors = [src.index(0, 0) for _ in ()]  # noop
    line_starts = []
    for m in re.finditer(r"'set\.previewIdHint':", src):
        line_starts.append(src.rfind('\n', 0, m.start()) + 1)
    assert len(line_starts) == len(langs), f"{path}: set.previewIdHint x{len(line_starts)} != {len(langs)}"
    for pos, lang in zip(reversed(line_starts), reversed(langs)):
        line_end = src.index('\n', pos)
        add = f"\n  'set.previewCargo': '{CARGO[lang]}',"
        src = src[:line_end] + add + src[line_end:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f"OK {path}")
print('feito — team.accountHint + set.previewCargo ×8')
