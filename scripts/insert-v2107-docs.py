#!/usr/bin/env python3
# v2.107.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.107.0] — 2026-10-07

### Correcções do dono (4 relatórios)
- **SEM SCROLL HORIZONTAL** (dono: «a parte esquerda tem espaço vazio… scroll horizontal até acabar limites de layout»): `overflow-x: clip` no html+body — corta TODO o scroll horizontal sem criar scroll-container (sticky continua a funcionar); CULPRITO REAL corrigido — SelectTrigger era `w-fit`: títulos de cursos longos esticavam a grelha para FORA do cartão (Meus Pagamentos); grelhas com `[&>*]:min-w-0`, triggers `w-full`, linha do cupão `flex-wrap`; a animação de página deixou o fill-mode `both` (o transform persistente criava containing-block que desfocava elementos FIXED como o offcanvas).
- **TEXTOS NO IDIOMA ERRADO** (dono: «nas configurações > Discord tem texto de espanhol usando português»): 5 valores trocados corrigidos — `dis.step7` PT estava EM ESPANHOL, FR estava EM ÁRABE, SW estava EM CHINÊS; `dis.ev.courses` FR (árabe) e SW (chinês); + 2 homóglifos INVISÍVEIS encontrados por varredura de escritas (٪ árabe e а cirílico no SW); nova varredura anti-contaminação entre as 8 secções = 0 restantes.
- **LIMITE VIP APLICADO** (dono: «cada curso vem Premium activo, mesmo passando limite… é 1 curso, mas fiz 3»): o VIP da loja/admin/legado SALTAVA toda a verificação e podia inscrever-se ilimitadamente — agora TODOS os VIPs respeitam a quota (grant activo consome quota; sem grant, FALLBACK de 1 inscrição directa no total, contando cursos pagos sem pagamento aprovado); aplicado no SERVIDOR (guard /api/data) e no cliente (cartão «Premium activo» só aparece quando AINDA há inscrições, quota recarregada após cada inscrição, checkout deixa de prometer acesso grátis com limite esgotado); nova chave `st.vipLimitReached` ×8 e `st.premiumIncludedHint` ×8 com {n} restantes.
- **RESPONSIVIDADE Meus Pagamentos** (dono: «selector de cursos e inputs são longos e saem do card»): células da grelha podem encolher (`min-w-0`), SelectTrigger `w-full`, botões de métodos automáticos com `truncate`, linha do cupão `flex-wrap` — nada sai mais do cartão.

### Parallax lateral
- As camadas do herói movem-se TAMBÉM PARA OS LADOS (dono: «camadas podem se moverem para lados também»): `data-parallax-x` — brilho laranja +0.06, brilho rosa −0.06, desenhos −0.05; mesmo listener único + rAF, só GPU.

### Verificação
- tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); i18n 2.683 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

"""

ROADMAP_ENTRY_EN = """### v2.107.0 — 2026-10-07
- **Feito** — sem scroll horizontal (`overflow-x: clip` + grelhas `min-w-0` + SelectTrigger `w-full`); textos no idioma errado corrigidos (5 valores + 2 homóglifos; varredura = 0); LIMITE VIP aplicado a TODOS os VIPs no servidor e no cliente (sem grant = 1 inscrição directa; cartão/checkout respeitam o limite); responsividade do Meus Pagamentos; parallax com movimento lateral (`data-parallax-x`); README ×2 actualizado.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = """### v2.107.0 — 2026-10-07
- **Feito** — sem scroll horizontal (`overflow-x: clip` + grelhas `min-w-0` + SelectTrigger `w-full`); textos no idioma errado corrigidos (5 valores + 2 homóglifos; varredura = 0); LIMITE VIP aplicado a TODOS os VIPs no servidor e no cliente (sem grant = 1 inscrição directa; cartão/checkout respeitam o limite); responsividade do Meus Pagamentos; parallax com movimento lateral (`data-parallax-x`); README ×2 actualizado.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

def insert_top(t, b): return b + t if '## [v2.107.0]' not in t else t

def insert_before(t, anchor, b):
    if '### v2.107.0' in t: return t
    i = t.find(anchor)
    if i < 0: raise SystemExit(f'âncora não encontrada: {anchor!r}')
    return t[:i] + b + t[i:]

changed = 0
for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name; t = p.read_text(encoding='utf-8')
    nt = insert_top(t, CHANGELOG_ENTRY)
    print(('OK   ' if nt != t else 'SKIP ') + name); changed += nt != t
    p.write_text(nt, encoding='utf-8')
for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name; t = p.read_text(encoding='utf-8')
    nt = insert_before(t, '### v2.106.0 — 2026-10-07', entry)
    print(('OK   ' if nt != t else 'SKIP ') + name); changed += nt != t
    p.write_text(nt, encoding='utf-8')
print(f'\n{changed}/4')
