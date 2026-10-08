#!/usr/bin/env python3
# v2.110 — windows-build.yml: (1) trigger push main; (2) attach=true em push;
# (3) publicar Setup.exe (kind=windows) e AppImage (kind=linux) na plataforma;
# (4) limpeza de artefactos 24h→6h + continue-on-error no upload (cota).
# O ficheiro contém bytes ESC (\x1b[main) nos workflow_run — edições por string
# pura do Edit tool não casam; este script trabalha ao nível de texto unicode.
import sys

P = '.github/workflows/windows-build.yml'
src = open(P, encoding='utf-8').read()
orig = src

# ── 1. trigger: push também em main ──────────────────────────────────────────
old_trig = "on:\n  push:\n    tags: ['v*.*.*']"
new_trig = ("on:\n  push:\n    branches: [main]\n    tags: ['v*.*.*']"
            "\n    # v2.110: build desktop em TODO push (dono: «todos app com botões"
            "\n    # categorizados (Android, Windows e Linux)» — as descargas da página"
            "\n    # /download-app têm de acompanhar cada versão publicada)")
assert src.count(old_trig) == 1, 'trigger'
src = src.replace(old_trig, new_trig)

# ── 2. vars: push em main → attach=true (2 jobs: windows + linux) ────────────
old_vars = (
    "          elif [[ $GITHUB_REF == refs/tags/v* ]]; then\n"
    "            VERSION=\"${GITHUB_REF_NAME#v}\"\n"
    "            echo \"attach=true\" >> $GITHUB_OUTPUT\n"
    "          else\n"
)
new_vars = (
    "          elif [[ $GITHUB_REF == refs/tags/v* ]]; then\n"
    "            VERSION=\"${GITHUB_REF_NAME#v}\"\n"
    "            echo \"attach=true\" >> $GITHUB_OUTPUT\n"
    "          elif [ \"$GITHUB_EVENT_NAME\" = \"push\" ]; then\n"
    "            # v2.110: push em main → versão do package.json e ANEXA à release\n"
    "            VERSION=\"$PKG_VERSION\"\n"
    "            echo \"attach=true\" >> $GITHUB_OUTPUT\n"
    "          else\n"
)
n_vars = src.count(old_vars)
assert n_vars == 2, f'vars casos={n_vars}'
src = src.replace(old_vars, new_vars)

# ── 3. limpeza de artefactos 24h→6h (cota, igual ao android) ────────────────
old_cut = "const cut=Date.now()-24*3600*1000"
new_cut = "const cut=Date.now()-6*3600*1000"
assert src.count(old_cut) == 2, f'cut={src.count(old_cut)}'
src = src.replace(old_cut, new_cut)

# ── 4. passo python de publicação (partes base64 com kind) ───────────────────
PY_BODY = '''          python__PYBIN__ - "$F" <<'PYEOF'
          import base64, json, os, sys, urllib.request
          path = sys.argv[1]
          raw = open(path, 'rb').read()
          b64 = base64.b64encode(raw).decode()
          n = max(1, -(-len(b64) // 3_000_000))  # partes de ~3 MB (limite Vercel 4,5 MB/POST)
          chunk = (-(-len(b64) // n) + 3) // 4 * 4  # múltiplo de 4 (padding «=» garantido)
          filename = os.path.basename(path)
          for i in range(n):
              body = json.dumps({'kind': os.environ['KIND'], 'version': os.environ['APP_VERSION'],
                                 'filename': filename, 'size': len(raw),
                                 'part': i + 1, 'parts': n,
                                 'data': b64[i * chunk:(i + 1) * chunk]}).encode()
              req = urllib.request.Request(os.environ['UPLOAD_URL'], data=body,
                                           headers={{'Content-Type': 'application/json',
                                                     'Authorization': 'Bearer ' + os.environ['APP_GH_TOKEN']}},
                                           method='POST')
              with urllib.request.urlopen(req, timeout=60) as r:
                  out = r.read().decode()
              print(f'parte {{i + 1}}/{{n}} -> HTTP {{r.status}} {{out}}')
          print('INSTALADOR publicado na plataforma — /download-app já o mostra.')
          PYEOF
'''

def publish_step(title, kind, glob1, glob2, pybin):
    return (
        f"\n      - name: {title}\n"
        "        if: steps.vars.outputs.attach == 'true'\n"
        "        shell: bash\n"
        "        env:\n"
        "          APP_GH_TOKEN: ${{ secrets.APP_GITHUB_TOKEN }}\n"
        "          UPLOAD_URL: https://carsailms.vercel.app/api/app-release-upload\n"
        "          APP_VERSION: ${{ steps.vars.outputs.version }}\n"
        f"          KIND: {kind}\n"
        "        run: |\n"
        "          # v2.110 (dono: «botões categorizados (Android, Windows e Linux)»):\n"
        "          # o repo é PRIVADO — o asset da release não abre num browser sem\n"
        "          # login. Publicamos o instalador NA PRÓPRIA PLATAFORMA (site_settings\n"
        "        #   em partes base64; leitura pública) para /download-app o oferecer.\n"
        "          if [ -z \"$APP_GH_TOKEN\" ]; then\n"
        "            echo \"::warning::APP_GITHUB_TOKEN ausente — publicação ignorada.\"; exit 0\n"
        "          fi\n"
        f"          F=$(ls {glob1} 2>/dev/null | head -1)\n"
        f"          [ -n \"$F\" ] || F=$(ls {glob2} 2>/dev/null | head -1)\n"
        "          [ -n \"$F\" ] || { echo \"::warning::Sem ficheiro para publicar.\"; exit 0; }\n"
        "          echo \"Publicando $(basename \"$F\") (v$APP_VERSION) na plataforma…\"\n"
        + PY_BODY.replace('__PYBIN__', pybin)
    )

# windows job — depois do Attach (files: desktop/dist/*.exe), antes do Upload
win_anchor = (
    "          files: desktop/dist/*.exe\n\n"
    "      - name: 📤 Upload artefactos / Upload artifacts\n"
)
assert src.count(win_anchor) == 1, 'win anchor'
win_pub = publish_step(
    '📦 Publicar Setup.exe na plataforma / Publish installer to platform',
    'windows',
    'desktop/dist/CarsaiLMS-Setup-v*.exe',
    'desktop/dist/*.exe',
    '',
).rstrip('\n')
src = src.replace(win_anchor, "          files: desktop/dist/*.exe\n" + win_pub + "\n\n      - name: 📤 Upload artefactos / Upload artifacts\n")

# linux job — depois do Attach (files: | .AppImage/.deb), antes do Upload
lin_anchor = (
    "            desktop/dist/*.deb\n\n"
    "      - name: 📤 Upload artefactos / Upload artifacts\n"
)
assert src.count(lin_anchor) == 1, 'lin anchor'
lin_pub = publish_step(
    '📦 Publicar AppImage na plataforma / Publish AppImage to platform',
    'linux',
    'desktop/dist/CarsaiLMS-*.AppImage',
    'desktop/dist/*.AppImage',
    '3',
).rstrip('\n')
src = src.replace(lin_anchor, "            desktop/dist/*.deb\n" + lin_pub + "\n\n      - name: 📤 Upload artefactos / Upload artifacts\n")

# ── 5. upload-artifact com continue-on-error (cota nunca falha o run) ───────
old_up = "      - name: 📤 Upload artefactos / Upload artifacts\n        uses: actions/upload-artifact@v7"
new_up = ("      - name: 📤 Upload artefactos / Upload artifacts\n"
          "        continue-on-error: true  # v2.110: artefactos são descartáveis; cota não falha o run\n"
          "        uses: actions/upload-artifact@v7")
assert src.count(old_up) == 2, f'up={src.count(old_up)}'
src = src.replace(old_up, new_up)

open(P, 'w', encoding='utf-8').write(src)
print(f'OK — {len(orig)} → {len(src)} bytes')

import yaml
d = yaml.safe_load(open(P, encoding='utf-8'))
trig = d.get(True, d.get('on', {}))
print('triggers:', {k: v for k, v in trig.items() if k in ('push', 'tags')})
PY_PUBLISHED = src.count('app-release-upload')
print('refs à rota de upload:', PY_PUBLISHED)
