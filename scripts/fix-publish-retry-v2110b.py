#!/usr/bin/env python3
# v2.110 fix-2b — publicaçõe s com RETRY por linhas (android 1×, windows 2×)
import pathlib

ROOT = pathlib.Path('/home/z/my-project')
BLOCK = """              # v2.110 fix-2: RETRY 5× com backoff — o publish pode correr
              # enquanto o deploy-vercel troca a versão (400 do código velho /
              # 500 no swap); o retry apanha o código novo e a parte grava.
              req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
                                           headers={'Content-Type': 'application/json',
                                                    'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']},
                                           method='POST')
              attempt, http, out = 0, None, ''
              while True:
                  try:
                      with urllib.request.urlopen(req, timeout=120) as r:
                          http, out = r.status, r.read().decode()[:120]
                      break
                  except Exception as e:
                      attempt += 1
                      if attempt >= 5:
                          raise
                      print(f'parte {i + 1} falhou ({e}) — tentativa {attempt}/5, espera…')
                      import time as _t
                      _t.sleep(6 * attempt)
                      req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
                                                   headers={'Content-Type': 'application/json',
                                                            'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']},
                                                   method='POST')
              print(f'parte {i + 1}/{n} -> HTTP {http} {out}')"""

for wf in ('.github/workflows/android-build.yml', '.github/workflows/windows-build.yml'):
    p = ROOT / wf
    lines = p.read_text(encoding='utf-8').split('\n')
    out, replaced = [], 0
    i = 0
    while i < len(lines):
        if "req = urllib.request.Request(os.environ['UPLOAD_URL']" in lines[i]:
            # procura a linha print(f'parte que fecha o bloco
            j = i
            while j < len(lines) and not lines[j].startswith("              print(f'parte "):
                j += 1
            assert j < len(lines), f'fecho não encontrado em {wf}'
            out.extend(BLOCK.split('\n'))
            replaced += 1
            i = j + 1
            continue
        out.append(lines[i])
        i += 1
    p.write_text('\n'.join(out), encoding='utf-8')
    print(f'OK {wf}: {replaced} bloco(s) com retry')

import yaml
for wf in ('.github/workflows/android-build.yml', '.github/workflows/windows-build.yml'):
    yaml.safe_load((ROOT / wf).read_text(encoding='utf-8'))
    print(f'YAML OK {wf}')
