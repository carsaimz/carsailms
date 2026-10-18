#!/usr/bin/env python3
# v2.122.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.122.0] — 2026-10-19

### Correcções e novidades
- **Página de download com botão «Voltar ao início» e logo SEM FUNDO (dono: «adicione botão para voltar para home ou header e footer na página de download (e logo deve ser sem fundo)»)**: a página de download é standalone (fora do header/footer do site) — agora tem um **botão fixo «Voltar ao início»** no canto superior (funciona em RTL/árabe) e o **rodapé ganhou link para a home**. O logótipo trocou o JPG de caixa branca por um **PNG transparente** novo (`/brand/logo.png`, gerado do logo oficial por `scripts/make-transparent-logo.py` com «unmixing» sobre branco — o vermelho fica opaco, o fundo desaparece e as bordas anti-aliased ficam suaves); no modo escuro o logo deixa de ter o rectângulo branco à volta.
- **Micro-animações em TODOS os botões, cartões e campos (dono: «queria aumentar animações nos botões, cards e inputs — hover, ao clicar, cores, sombras, etc.»)**: os primitivos da plataforma ganharam vida — **botões** levantam ao passar o rato (sombra crescida + brilho suave) e ENCOLHEM ao clicar (escala 97%); variantes `ghost` encolhem sem levantar; **cartões** elevam 2px com sombra difusa e borda que acorda; **inputs/areas de texto** acendem o contorno ao passar o rato e fazem a transição do anel de foco sem «saltos» de layout; **badges** dentro de links respondem ao rato. Tudo desligado automaticamente com `prefers-reduced-motion` (acessibilidade) e novos utilitários `.carsai-press`/`.carsai-press-sm` no globals.css para elementos avulsos.
- **Moldura do certificado REPAGINADA — dourado clássico, rosetas e setas duplas (dono: «melhore a moldura de certificado (setas, pinturas, cores, etc.)»)**: o PDF (e o cartão HTML de fallback, com paridade) saiu da moldura simples para uma **moldura TRIPLA** — linha laranja cheia por fora, **anel dourado pontilhado** (clássico de diploma, desenhado com `setdash`) e fio creme por dentro. Os cantos ganharam **nó dourado no vértice, ROSETA** (2 círculos concêntricos + 4 pétalas douradas a ancorar o losango) e **SETA DUPLA** (dois chevrons, laranja + dourado); os **meios das margens** (topo/fundo) ganharam losango laranja com pontos dourados — a moldura deixa de ser «vazia» entre os cantos. Paleta enriquecida com dourado `#C9962E`/`#EDD9A3` em harmonia com o laranja/creme. O cartão HTML (fallback sem iframe) recebe o mesmo desenho via novo componente `CertFrameOverlay` (student + trilhas), com o selo reacomodado para não colidir com a roseta.

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 1 chave `home` nova apenas nos dicionários inline ×8 da página de download, fora do alcance da auditoria); 100% dos checks do PDF passam (`node scripts/test-cert-pdf.mjs`) com a nova moldura renderizada e verificada visualmente (A4 paisagem, sem colisões).

"""
ROADMAP = """### v2.122.0 — 2026-10-19
- **Feito** — página de download com botão «Voltar ao início» (RTL-aware) + link home no rodapé e logo transparente novo (`/brand/logo.png`); micro-animações nos primitivos (botões levantam/encolhem, cartões elevam com sombra, inputs acendem o contorno — tudo com `prefers-reduced-motion`); moldura do certificado repaginada: moldura TRIPLA com anel dourado pontilhado, rosetas de canto, setas duplas e losangos nos meios das margens (PDF + cartão HTML em paridade).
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
    if '## [v2.122.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.122.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.121.0 — 2026-10-18', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
