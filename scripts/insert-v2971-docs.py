#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.97.1: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.97.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.97.1] — {today}

### Fixed
- APK WORKFLOW FIXED — owner pasted the Gradle error «android.defaultConfig.versionCode is set to 0, but it should be a positive integer»: when the android-build workflow runs on a BRANCH (manual "Run workflow" or right after the release workflow), GITHUB_REF_NAME was the branch name («main») and the old awk converted text to 0, or `git describe` failed on the shallow checkout (fetch-depth=1) → 0.0.0 → CAP_VERSION_CODE=0 → the patch wrote versionCode 0 → Gradle refuses at configure time. NOW: the version always comes from package.json (kept in sync by bump-version.mjs), the tag is only used when the ref IS a tag, X.Y.Z sanitization is mandatory (a stray 0.0.0 is rejected too), and versionCode is computed with node and guaranteed >= 1 (fallback 10000)
- Defense in depth in cap-android-patch.mjs: it NEVER writes versionCode <= 0 — if CAP_VERSION_CODE arrives empty/0 it derives the code from the X.Y.Z version (major*10000+minor*100+patch, same formula as the workflow), and if even that is missing it keeps the template's versionCode 1 with an honest warning (0 would break the Gradle configure phase)
- windows-build.yml (both jobs) had the same disease — stale hardcoded versions 2.27.0/2.84.0 in the else branch and the 0.0.0 fallback: now gets the same package.json + sanitization treatment, so desktop artifacts never carry a wrong version either
- Verified locally: 6 trigger scenarios simulated (dispatch on branch, workflow_run with describe failing, 0.0.0 arriving anyway, tag push, empty ref) — all produce a valid version + positive versionCode; the patch script was exercised with 3 scenarios (vcode=0 derives, empty keeps template, normal path)
- No app code changes, no schema, no i18n — the site/PWA are untouched

"""

CHANGELOG_PT = """## [v2.97.1] — {today}

### Corrigido
- WORKFLOW DO APK CORRIGIDO — o dono colou o erro do Gradle «android.defaultConfig.versionCode is set to 0, but it should be a positive integer»: quando o android-build corre numa BRANCH («Run workflow» manual ou logo a seguir ao workflow release), o GITHUB_REF_NAME era o nome da branch («main») e o awk antigo convertia texto em 0, ou o `git describe` falhava no checkout raso (fetch-depth=1) → 0.0.0 → CAP_VERSION_CODE=0 → o patch escrevia versionCode 0 → o Gradle recusa em configure. AGORA: a versão vem sempre do package.json (mantido em sincronia pelo bump-version.mjs), a tag só é usada quando o ref É uma tag, sanitização X.Y.Z obrigatória (um 0.0.0 perdido também é rejeitado) e o versionCode é calculado com node e garantido >= 1 (fallback 10000)
- Defesa em profundidade no cap-android-patch.mjs: NUNCA escreve versionCode <= 0 — se o CAP_VERSION_CODE chegar vazio/0, deriva o código da versão X.Y.Z (major*10000+minor*100+patch, a mesma fórmula do workflow), e se nem isso existir mantém o versionCode 1 do template com um aviso honesto (0 partia o configure do Gradle)
- windows-build.yml (os dois jobs) tinha a mesma doença — versões hardcoded antigas 2.27.0/2.84.0 no ramo else e o fallback 0.0.0: agora recebe o mesmo tratamento package.json + sanitização, para os artefactos do desktop nunca levarem versão errada
- Verificado localmente: 6 cenários de gatilho simulados (dispatch em branch, workflow_run com describe a falhar, 0.0.0 a chegar mesmo assim, push de tag, ref vazia) — todos produzem versão válida + versionCode positivo; o script de patch foi exercitado com 3 cenários (vcode=0 deriva, vazio mantém template, caminho normal)
- Sem alterações no código da app, sem schema, sem i18n — o site/PWA fica intocado

"""

ROADMAP_EN = """### v2.97.1 — {today}
- [x] APK workflow: version always from package.json + mandatory X.Y.Z sanitization + versionCode guaranteed positive (the «versionCode is set to 0» Gradle error is dead)
- [x] cap-android-patch.mjs never writes versionCode <= 0 — derives from X.Y.Z or keeps the template's 1
- [x] windows-build.yml (both jobs): stale hardcoded versions replaced by the same package.json + sanitization logic
- [x] 6 trigger scenarios + 3 patch scenarios verified locally; site/PWA untouched

"""

ROADMAP_PT = """### v2.97.1 — {today}
- [x] Workflow do APK: versão sempre do package.json + sanitização X.Y.Z obrigatória + versionCode garantido positivo (o erro «versionCode is set to 0» do Gradle morreu)
- [x] cap-android-patch.mjs nunca escreve versionCode <= 0 — deriva da X.Y.Z ou mantém o 1 do template
- [x] windows-build.yml (os dois jobs): versões hardcoded antigas trocadas pela mesma lógica package.json + sanitização
- [x] 6 cenários de gatilho + 3 cenários de patch verificados localmente; site/PWA intocado

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.97.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.97.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.97.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.97.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.97.1' in s:
        print(f'SKIP {path} (v2.97.1 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.97.1' if ok else '\n❌ falhou')
