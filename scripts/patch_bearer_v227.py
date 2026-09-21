#!/usr/bin/env python3
"""v2.27 — Adiciona suporte a sessão Bearer (app nativa) nas rotas de API.
Padrão: sessionFromRequest() (header Authorization) com fallback ao cookie.
Verifica cada âncora em processo antes/depois de editar."""
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')
API = ROOT / 'src/app/api'

OLD_IMPORT = "import { SESSION_COOKIE, decodeSession } from '@/lib/session'"
NEW_IMPORT = "import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'"
OLD_IMPORT_DB = "import { SESSION_COOKIE, decodeSession, type SessionPayload } from '@/lib/session'"
NEW_IMPORT_DB = "import { SESSION_COOKIE, decodeSession, sessionFromRequest, type SessionPayload } from '@/lib/session'"
OLD_READ = "const session = decodeSession(jar.get(SESSION_COOKIE)?.value)"
NEW_READ = "const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)"

files = sorted(p for p in API.rglob('route.ts'))
changed, skipped = [], []
for f in files:
    src = f.read_text(encoding='utf-8')
    if f == ROOT / 'src/app/api/auth/route.ts':
        skipped.append((str(f.relative_to(ROOT)), 'auth — patch manual'))
        continue
    if OLD_READ not in src and NEW_READ not in src:
        skipped.append((str(f.relative_to(ROOT)), 'sem padrão de sessão'))
        continue
    orig = src
    if OLD_IMPORT in src:
        src = src.replace(OLD_IMPORT, NEW_IMPORT, 1)
    elif OLD_IMPORT_DB in src:
        src = src.replace(OLD_IMPORT_DB, NEW_IMPORT_DB, 1)
    elif 'sessionFromRequest' not in src:
        print(f'!! {f}: import não encontrado'); sys.exit(1)
    n = src.count(OLD_READ)
    if n == 0 and NEW_READ in src:
        skipped.append((str(f.relative_to(ROOT)), 'já aplicado'))
        continue
    if n == 0:
        print(f'!! {f}: padrão de leitura não encontrado'); sys.exit(1)
    src = src.replace(OLD_READ, NEW_READ)
    # segurança: cada site de leitura deve estar em contexto async (jar vem de await cookies())
    f.write_text(src, encoding='utf-8')
    changed.append((str(f.relative_to(ROOT)), n))

print(f'— ficheiros alterados: {len(changed)}')
for name, n in changed:
    print(f'  {name}: {n} site(s)')
print(f'— ignorados: {len(skipped)}')
for name, why in skipped:
    print(f'  {name}: {why}')

# verificação global: nenhum OLD_READ fora do auth route
leftover = [str(p.relative_to(ROOT)) for p in API.rglob('route.ts')
            if OLD_READ in p.read_text(encoding='utf-8')]
print('leftover OLD_READ:', leftover or 'nenhum')
