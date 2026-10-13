#!/usr/bin/env python3
# v2.116.2 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.116.2] — 2026-10-13

### Correcções
- **A purga v2.116.1 não apagou nada — porquê e o fix definitivo**: o DELETE único de ~480 MB morria em silêncio (o pooler partilhado do Supabase cancela statements longos, statement_timeout ~8 s; e a função tinha maxDuration 10 s). Nova **purga em LOTES de 20 chaves** (`src/lib/settings-purge.ts`): lista as chaves (só a coluna key — os valores TOAST nunca são lidos) e apaga em statements pequenos que cabem no timeout, com SERVICE_ROLE.
- **Purga em SEGUNDO PLANO** (`after()` do next/server): a resposta do GET `/api/settings` nunca fica refém da purga; `maxDuration = 60` nas rotas de settings e de publicação.
- **Estado observável**: o GET `/api/settings` devolve o header `X-Settings-Purge` (state/found/deleted/errors — só contagens, nunca valores) e cada publicação dos workflows continua a devolver `legacy_parts_removed` com números REAIS.
- A auto-limpeza da `/api/app-release-upload` usa a mesma purga em lotes (por tipo).

### Nota para o dono
- O site cura-se sozinho nas visitas seguintes ao deploy (a 1.ª instância que receber um GET /api/settings apaga tudo em segundo plano). Atalho manual equivalente no SQL Editor do Supabase, se quiser ver o espaço libertado já: `DELETE FROM site_settings WHERE key LIKE 'app_%_part_%'; VACUUM (FULL, ANALYZE) site_settings;`

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta. Sem schema novo.

"""
ROADMAP = """### v2.116.2 — 2026-10-13
- **Feito** — purga definitiva das partes base64 legado: DELETE em lotes de 20 chaves (o DELETE único de ~480 MB morria no statement_timeout ~8 s do pooler), segundo plano via after(), maxDuration 60, header X-Settings-Purge observável; publicações usam a mesma purga em lotes.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso); repor configurações do site (números/pagamentos/VIP) em Admin → Definições.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.116.2]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.116.2' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.116.1 — 2026-10-13', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
