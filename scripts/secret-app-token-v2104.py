#!/usr/bin/env python3
# v2.104.0 — cria o segredo GitHub APP_GITHUB_TOKEN (PAT do repo) para o
# vercel-env-sync propagar à Vercel como GITHUB_TOKEN (a rota /api/app-version
# precisa de autenticação: o repositório é PRIVADO).
import sys, json, base64, glob, urllib.request

sys.path.insert(0, glob.glob('/home/z/.local/lib/python3*/site-packages')[0])
from nacl import encoding, public

REPO = 'carsaimz/carsailms'
SECRET_NAME = 'APP_GITHUB_TOKEN'

# PAT a partir do remote (mesma usada para push)
remote = urllib.request.urlretrieve  # noqa (não usado)
import subprocess
pat = subprocess.check_output(
    ['git', '-C', '/home/z/my-project', 'remote', 'get-url', 'origin'], text=True)
pat = pat.strip().split('https://carsaimz:')[1].split('@github.com')[0]
assert len(pat) > 20

def api(path, data=None, headers=None, method=None):
    req = urllib.request.Request(
        f'https://api.github.com/repos/{REPO}/{path}',
        data=json.dumps(data).encode() if data is not None else None,
        headers={'Accept': 'application/vnd.github+json',
                 'Authorization': f'Bearer {pat}', **(headers or {})},
        method=method)
    with urllib.request.urlopen(req) as r:
        return json.load(r)

# 1. chave pública do repo
pk = api('actions/secrets/public-key')
pk_obj = public.PublicKey(pk['key'].encode(), encoding.Base64Encoder())
sealed = public.SealedBox(pk_obj)
enc = sealed.encrypt(pat.encode())

# 2. criar/actualizar o segredo
req = urllib.request.Request(
    f'https://api.github.com/repos/{REPO}/actions/secrets/{SECRET_NAME}',
    data=json.dumps({'encrypted_value': base64.b64encode(enc).decode(),
                     'key_id': pk['key_id']}).encode(),
    headers={'Accept': 'application/vnd.github+json',
             'Authorization': f'Bearer {pat}',
             'Content-Type': 'application/json'},
    method='PUT')
with urllib.request.urlopen(req) as r:
    print('HTTP', r.status, '— segredo', SECRET_NAME, 'gravado' if r.status in (201, 204) else '')
