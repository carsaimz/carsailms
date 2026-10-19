#!/usr/bin/env python3
# v2.123.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente — entradas FACTUAIS
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.123.0] — 2026-10-19

### Correcções e novidades
- **Ferramenta de base de dados — falha de ligação postgres fica EXPLICADA**: connection strings que apontam ao host directo `db.<ref>.supabase.co` deixam de devolver um `DB_ERROR: getaddrinfo ENOTFOUND …` crú — as ligações directas do Supabase são apenas IPv6 e o ambiente serverless só resolve IPv4. A reparação agora explica o caso e orienta para a connection string do **SESSION POOLER** (painel do Supabase → Connect → Session pooler; porta 5432, utilizador `postgres.<ref>`); quando `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` estão configurados, a reparação passa AUTOMATICAMENTE para a Management API quando o host directo não responde. O fallback pg do editor SQL também passou a mostrar a falha de ligação real (`SQL_PG_FAIL:`) em vez de a mascarar como «função em falta».
- **Bootstrap do exec_sql SEM ligação postgres**: novo botão **«Copiar SQL do exec_sql»** (no cartão «Reparar schema» e na linha do editor SQL com a função em falta) copia o bloco EXACTO `CREATE FUNCTION public.exec_sql` do `supabase/schema.sql` para colar no SQL Editor do painel do Supabase — cria a função sem qualquer ligação postgres, desfazendo o impasse «a função não existe → reparar → ligação falha».
- **Pesquisa em tabelas com colunas jsonb**: a pesquisa de registos deixou de falhar com `operator does not exist: jsonb ~~* unknown` — os tipos reais das colunas vêm da definição OpenAPI do PostgREST (cache de 10 min); tabelas com colunas jsonb (ex.: `site_settings`) são pesquisadas por varredura em memória das 2 000 linhas mais recentes (texto + jsonb numa só passagem, com nota visível), e qualquer erro inesperado de ilike cai na mesma varredura em vez de devolver erro.
- **Gerador de palavras-passe corrigido**: o botão de regenerar calculava a senha nova e descartava-a (falta do `setPw`) — agora substitui de facto a palavra-passe apresentada.
- **Instalador (wizard)**: `test_db` e `apply_schema` devolvem a orientação do session pooler quando o host directo não responde — o assistente mostra a explicação completa em vez do erro crú.
- **README e documentação orientados a VISITANTES**: README (EN+PT) reescrito para quem vem baixar — sobre a plataforma, descargas (web/Android/Windows/Linux + auto-actualização), funcionalidades, idiomas, auto-hospedagem e links de documentação; changelog e roadmap passam a descrever apenas o que foi alterado; log de trabalho interno deixa de ser publicado (`.gitignore`).

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (5 chaves `db.*` novas × 8 idiomas); 19/19 testes da normalização de connection strings passam (incluindo a detecção do host directo só-IPv6); paridade do snippet `exec_sql` com o `schema.sql` confirmada byte a byte.

"""
ROADMAP = """### v2.123.0 — 2026-10-19
- **Feito** — ferramenta de BD: orientação do SESSION POOLER (e fallback automático à Management API) quando o host directo só-IPv6 não responde; botão «Copiar SQL do exec_sql» como bootstrap sem ligação postgres; pesquisa em colunas jsonb por varredura (fim do erro `jsonb ~~* unknown`); gerador de palavras-passe volta a gerar; README (EN+PT) reescrito para visitantes e changelogs factuais; log de trabalho interno fora do repositório.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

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
    if '## [v2.123.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.123.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.122.0 — 2026-10-19', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
