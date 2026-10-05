#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.97.0: insere as chaves i18n novas (3 × 8 idiomas = 24 entradas):
  set.pushSaLabel       — rótulo do campo da conta de serviço FCM (HTTP v1)
  set.pushSaHint        — como obter/colar o JSON da conta de serviço
  set.pushFcmLegacyNote — aviso: chave legada descontinuada pela Google
Âncora: 'set.pushFcmHint' (uma ocorrência por idioma, procura EM AVANÇO — lição v2.94).
Idempotência POR BLOCO local (lição v2.96: teste nos ~250 caracteres antes da âncora).
Uso: python3 scripts/insert-i18n-v2970.py
Depois: node scripts/i18n-audit.mjs
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (ficheiro, idioma, saLabel, saHint, legacyNote)
LANGS = [
    ('src/lib/i18n/dicts-1.ts', 'PT',
     'Conta de serviço FCM (HTTP v1 — Android)',
     'Firebase → Configurações do projecto → Contas de serviço → Gerar nova chave privada → cola o JSON aqui. É o caminho ACTUAL para enviar push ao app Android (a Google desligou a API legada em projectos novos).',
     'Chave legada — descontinuada pela Google em projectos novos; prefere a conta de serviço acima.'),
    ('src/lib/i18n/dicts-1.ts', 'EN',
     'FCM service account (HTTP v1 — Android)',
     'Firebase → Project settings → Service accounts → Generate new private key → paste the JSON here. This is the CURRENT path for pushing to the Android app (Google shut the legacy API for new projects).',
     'Legacy key — deprecated by Google on new projects; prefer the service account above.'),
    ('src/lib/i18n/dicts-1.ts', 'ES',
     'Cuenta de servicio FCM (HTTP v1 — Android)',
     'Firebase → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada → pega el JSON aquí. Es el camino ACTUAL para enviar push a la app Android (Google apagó la API legada en proyectos nuevos).',
     'Clave legada — obsoleta en proyectos nuevos; prefiere la cuenta de servicio de arriba.'),
    ('src/lib/i18n/dicts-2.ts', 'FR',
     'Compte de service FCM (HTTP v1 — Android)',
     'Firebase → Paramètres du projet → Comptes de service → Générer une nouvelle clé privée → collez le JSON ici. C’est la voie ACTUELLE pour pousser vers l’app Android (Google a coupé l’API legacy pour les nouveaux projets).',
     'Clé legacy — obsolète pour les nouveaux projets ; préférez le compte de service ci-dessus.'),
    ('src/lib/i18n/dicts-2.ts', 'DE',
     'FCM-Dienstkonto (HTTP v1 — Android)',
     'Firebase → Projekteinstellungen → Dienstkonten → Neuen privaten Schlüssel generieren → JSON hier einfügen. Das ist der AKTUELLE Weg für Push an die Android-App (Google hat die Legacy-API für neue Projekte abgeschaltet).',
     'Legacy-Schlüssel — von Google für neue Projekte eingestellt; nutze lieber das Dienstkonto oben.'),
    ('src/lib/i18n/dicts-2.ts', 'AR',
     'حساب خدمة FCM (HTTP v1 — أندرويد)',
     'Firebase → إعدادات المشروع → حسابات الخدمة → إنشاء مفتاح خاص جديد → الصق JSON هنا. هذا هو المسار الحالي لإرسال الإشعارات إلى تطبيق أندرويد (أوقفت Google واجهة legacy للمشاريع الجديدة).',
     'مفتاح قديم — أوقفته Google في المشاريع الجديدة؛ استخدم حساب الخدمة أعلاه.'),
    ('src/lib/i18n/dicts-3.ts', 'SW',
     'Akaunti ya huduma ya FCM (HTTP v1 — Android)',
     'Firebase → Mipangilio ya mradi → Akaunti za huduma → Tengeneza ufunguo mpya wa kibinafsi → weka JSON hapa. Njia ya SASA ya kutuma push kwa programu ya Android (Google ilizima API ya legacy kwa miradi mipya).',
     'Ufunguo wa legacy — uliachwa na Google kwa miradi mipya; pendelea akaunti ya huduma hapo juu.'),
    ('src/lib/i18n/dicts-3.ts', 'ZH',
     'FCM 服务账号（HTTP v1 — Android）',
     'Firebase → 项目设置 → 服务账号 → 生成新的私钥 → 把 JSON 粘贴到这里。这是向 Android 应用发送推送的现行方式（Google 已在新项目中停用旧版 API）。',
     '旧版密钥 — Google 已在新项目中弃用；请优先使用上方的服务账号。'),
]

def block(v) -> str:
    sa_label, sa_hint, legacy = v
    return (
        "  // v2.97: push de verdade — conta de serviço FCM (HTTP v1) + nota da chave legada\n"
        f"  'set.pushSaLabel': '{sa_label}',\n"
        f"  'set.pushSaHint': '{sa_hint}',\n"
        f"  'set.pushFcmLegacyNote': '{legacy}',\n"
    )

FILES = {}
for row in LANGS:
    path, lang = row[0], row[1]
    FILES.setdefault(path, []).append((lang, block(row[2:])))

total = 0
for path, entries in FILES.items():
    full = os.path.join(ROOT, path)
    with open(full, 'r', encoding='utf-8') as f:
        s = f.read()
    anchor = "'set.pushFcmHint'"
    if anchor not in s:
        print(f'ERRO: âncora {anchor} não encontrada em {path}')
        continue
    search_from = 0
    for lang, blk in entries:
        idx = s.find(anchor, search_from)
        if idx == -1:
            print(f'ERRO {path} [{lang}]: âncora esgotada (ordem das línguas?)')
            break
        search_from = idx + len(anchor)
        # idempotência POR BLOCO COMPLETO: os textos DIFEREM por idioma, por isso
        # o bloco inteiro é único — check global é exacto (a janela de 250 chars
        # da v2.96 falhou aqui: os hints são maiores que a janela → duplicados)
        if blk in s:
            print(f'SKIP {path} [{lang}]')
            continue
        s = s[:idx] + blk + s[idx:]
        search_from += len(blk)
        total += 1
        print(f'OK   {path} [{lang}]: 3 chaves inseridas antes de {anchor}')
    with open(full, 'w', encoding='utf-8') as f:
        f.write(s)

print(f'\n✅ {total} blocos inseridos (esperados 8 — o resto SKIPa em reexecuções)')
