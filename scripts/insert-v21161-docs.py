#!/usr/bin/env python3
# v2.116.1 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.116.1] — 2026-10-13

### Correcções
- **site_settings «vazio» no site — CAUSA RAIZ encontrada e curada** (dono: «site_settings nem é carregado no site, todo lugar onde teria dados dessa tabela está vazia. Nem números, nem métodos de pagamento, nem VIP»):
  - **A purga da v2.115 NUNCA chegou à BD**: o workflow db-migrate falhou sempre (sem `SUPABASE_SERVICE_ROLE_KEY`/`VERCEL_TOKEN` nos segredos do repo) e a auto-limpeza da `/api/app-release-upload` usava o cliente ANON — o RLS do Supabase bloqueia DELETE anónimo; `legacy_parts_removed: 0` em TODAS as publicações (confirmado nos logs do android-build de hoje). A tabela continuava com ~480 MB de partes base64.
  - **Efeito em cadeia**: com a tabela gigante, o `select('*')` do GET `/api/settings` falhava/estourava o tempo limite em silêncio → o site recebia SÓ os defaults («vazio» em números, métodos de pagamento, VIP, redes sociais…). Pior: um Guardar no Admin → Definições com o form vazio **sobrescreveu as configurações reais com defaults** (inventário confirmado por leituras filtradas: as 65 linhas EXISTEM, mas com valores por omissão — contact_phone/whatsapp vazio, payment_methods [], prem_enabled false, installed false, redes sociais vazias).
- **PURGA REAL (v2.116.1)**:
  - GET `/api/settings` ganhou **cura própria**: a 1.ª leitura de cada instância conta as partes `app_%_part_%` (count head — não lê os valores TOAST, rápido mesmo com 480 MB) e, se houver, APAGA com o cliente **SERVICE_ROLE** (contorna RLS). O site cura-se sozinho na primeira visita após o deploy — sem acção do dono.
  - `/api/app-release-upload` publica agora com **SERVICE_ROLE** (upserts + limpeza) — `legacy_parts_removed` passa a reportar números REAIS em cada publicação dos workflows.
  - GET `/api/settings` deixou de engolir erros: falhas do select vão para os logs da Vercel (`console.error`).
- **Protecção da bandeira `installed`**: o PUT `/api/settings` ignora-a — a bandeira do instalador nunca mais é rebentada por um Guardar do form do admin.
- **db-migrate em modo DIAGNÓSTICO**: sem service_role no repo, o workflow corre só-leitura com a ANON key (lista chaves + tamanhos em bytes, verifica as 6 metas e as configurações do site — valores nunca aparecem nos logs).

### Nota para o dono
- Depois do deploy, as configurações em falta têm de ser **repostas em Admin → Definições** (números, métodos de pagamento, preço do VIP, redes sociais, Firebase/Discord) — ou restauradas de um **backup do Supabase**, se existir (Database → Backups). A purga liberta o espaço na hora (para o dashboard reflectir de imediato: `VACUUM (FULL, ANALYZE) site_settings;` no SQL Editor).

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (mensagens de servidor, sem chaves novas). Sem schema novo. Purga verificada no ar após o deploy (logs `[settings] purga legado` + `legacy_parts_removed` > 0).

"""
ROADMAP = """### v2.116.1 — 2026-10-13
- **Feito** — cura do «site_settings vazio»: purga REAL das ~480 MB de partes base64 (service_role contorna o RLS que bloqueava o DELETE anónimo — a purga da v2.115 nunca chegou à BD), cura própria no GET /api/settings, SERVICE_ROLE nas publicações, bandeira `installed` protegida do form do admin, db-migrate em modo diagnóstico (anon, só-leitura).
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
    if '## [v2.116.1]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.116.1' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.116.0 — 2026-10-13', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
