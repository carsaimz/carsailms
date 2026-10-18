#!/usr/bin/env python3
# v2.121.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.121.0] — 2026-10-18

### Correcções e novidades
- **Connection string com `#` na senha já não rebenta (dono: «quando colo connection string vem "DB_ERROR: Invalid URL", será que porque há símbolo # na senha de DB contida na string?»)**: sim, era isso — o parser de URL do `pg` trata `#`, `?`, espaços e `%` soltos como estrutura do URL e partia a string. Nova lib `src/lib/db-url.ts`: sempre que o URL tem credenciais, user+password são percent-encodados (regra do ÚLTIMO `@` — a senha pode conter `@`), com host e query intactos; idempotente (não codifica duas vezes, senhas já com `%XX` ficam intactas). Ligado a TODOS os pontos que ligam ao Postgres: **Reparar schema** (Admin → Base de dados), **editor SQL** (fallback pg) e **wizard de instalação** (testar ligação + aplicar schema). Validado com o parser real do `pg`: sem normalizar devolve «Invalid URL», normalizado a senha chega intacta (16 testes em `scripts/test-db-url.mjs`).
- **O botão «Reparar schema» já não diz «v2.34» (dono: «o botão aparece sempre com versão 2.34»)**: o rótulo e as mensagens tinham a versão cravada desde a v2.26 — o schema real já vai em 2.75. O rótulo ficou «Aplicar schema» e a versão REAL aplicada aparece no relatório da execução (fonte GitHub/bundle · v2.x) e no cartão (schema_info), sempre actualizada.
- **O relatório da reparação confirma o `exec_sql` (dono: «SQL diz que a função exec_sql não existe»)**: a cadeia inteira era esta — a reparação falhava no «Invalid URL» → o RPC `exec_sql` nunca era criado → o editor SQL continuava a avisar. Agora, além da reparação funcionar com a senha especial, o relatório termina com **exec_sql ✓/✗** (verificação directa em `pg_proc` — ou Management API) e o log de actividade guarda o estado. Com a função criada, o editor SQL volta a funcionar sem re-import manual.
- **Scroll ao abrir ferramentas (dono: «ao clicar na ferramenta, a página dá scroll até footer ao invés de voltar para cima»)**: abrir/fechar uma ferramenta em **/tools** é só estado local — o ecrã ficava onde o clique aconteceu (fundo da grelha, junto ao rodapé) e era preciso rolar à mão. Agora a página volta ao topo ao abrir a ferramenta e também ao voltar para «Todas as ferramentas».

### Verificação
- tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (sem chaves novas — 3 chaves `db.*` reescritas × 8 idiomas); 16/16 testes de connection string passam (`node scripts/test-db-url.mjs`, incluindo a prova com o parser real do `pg`).

"""
ROADMAP = """### v2.121.0 — 2026-10-18
- **Feito** — connection strings com caracteres especiais (`#` `@` espaços `%` solto) normalizadas antes do `pg` — Reparar schema, editor SQL e wizard deixam de dar «Invalid URL»; botão «Reparar schema» sem «v2.34» cravado (a versão real aplicada aparece no relatório); relatório de reparação confirma `exec_sql` ✓/✗; /tools volta ao topo ao abrir/fechar ferramenta.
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
    if '## [v2.121.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.121.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.120.0 — 2026-10-18', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
