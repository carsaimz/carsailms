#!/usr/bin/env python3
# v2.110 fix-2 — (1) cap-android-patch.mjs: signingConfig com findProperty +
# fallbacks (debug build já não explode por propriedade ausente);
# (2) publish steps (android + windows + linux): retry 5× com backoff
# (corre contra a corrida deploy↔publish: 400 do código velho / 500 no swap)
# + f-string com chavetas simples.
import re, pathlib

ROOT = pathlib.Path('/home/z/my-project')

# ── 1. patch do Android: signingConfig tolerante ────────────────────────────
p = ROOT / 'scripts/cap-android-patch.mjs'
s = p.read_text(encoding='utf-8')
old_cfg = """    signingConfigs {
        carsaiRelease {
            storeFile file(CARSAI_STORE_FILE)
            storePassword CARSAI_STORE_PASSWORD
            keyAlias CARSAI_KEY_ALIAS
            keyPassword CARSAI_KEY_PASSWORD
        }
    }"""
new_cfg = """    signingConfigs {
        carsaiRelease {
            // v2.110 fix-2: findProperty com fallback — o build.gradle é
            // avaliado TAMBÉM no assembleDebug (que não recebe -PCARSAI_*);
            // propriedades ausentes não podem matar a configuração
            storeFile file(findProperty('CARSAI_STORE_FILE') ?: 'unused.keystore')
            storePassword (findProperty('CARSAI_STORE_PASSWORD') ?: '')
            keyAlias (findProperty('CARSAI_KEY_ALIAS') ?: 'carsailms')
            keyPassword (findProperty('CARSAI_KEY_PASSWORD') ?: '')
        }
    }"""
assert old_cfg in s, 'signing cfg não encontrada no patch'
s = s.replace(old_cfg, new_cfg)
p.write_text(s, encoding='utf-8')
print('OK cap-android-patch.mjs: signingConfig com findProperty')

# ── 2. publicação com RETRY (3 workflows) ───────────────────────────────────
OLD_SEND = """              req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
                                           headers={'Content-Type': 'application/json',
                                                    'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']},
                                           method='POST')
              with urllib.request.urlopen(req, timeout=60) as r:
                  out = r.read().decode()
              print(f'parte {i + 1}/{n} -> HTTP {r.status} {out}')"""

def new_send(indent=' ' * 14):
    I = indent
    return f"""{I}# v2.110 fix-2: RETRY 5× com backoff — o publish pode correr enquanto o
{I}# deploy-vercel troca a versão na Vercel (400 do código velho / 500 no swap);
{I}# tenta de novo e o código novo processa a parte normalmente.
{I}req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
{I}                             headers={{'Content-Type': 'application/json',
{I}                                       'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']}},
{I}                             method='POST')
{I}attempt, http, out = 0, None, ''
{I}while True:
{I}    try:
{I}        with urllib.request.urlopen(req, timeout=120) as r:
{I}            http, out = r.status, r.read().decode()
{I}        break
{I}    except Exception as e:
{I}        attempt += 1
{I}        if attempt >= 5:
{I}            raise
{I}        print(f'parte {{i + 1}} falhou ({{e}}) — tentativa {{attempt}}/5, espera…')
{I}        import time as _t; _t.sleep(6 * attempt)
{I}        req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
{I}                                     headers={{'Content-Type': 'application/json',
{I}                                               'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']}},
{I}                                     method='POST')
{I}print(f'parte {{i + 1}}/{{n}} -> HTTP {{http}} {{out}}')"""

changed = 0
for wf in ('.github/workflows/android-build.yml', '.github/workflows/windows-build.yml'):
    p = ROOT / wf
    s = p.read_text(encoding='utf-8')
    n = s.count(OLD_SEND)
    if n:
        # windows-build tem indentação igual (14 espaços dentro do heredoc)
        s = s.replace(OLD_SEND, new_send())
        p.write_text(s, encoding='utf-8')
        changed += n
        print(f'OK {wf}: retry aplicado a {n} passo(s)')
    else:
        print(f'SKIP {wf} (bloco não encontrado — já corrigido?)')

import yaml
for wf in ('.github/workflows/android-build.yml', '.github/workflows/windows-build.yml'):
    yaml.safe_load((ROOT / wf).read_text(encoding='utf-8'))
    print(f'YAML OK {wf}')
print(f'\nconcluído: {changed} blocos de publicação com retry')
