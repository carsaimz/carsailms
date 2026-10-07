#!/usr/bin/env python3
# v2.105 — docs 4/4 (CHANGELOG.md, CHANGELOG.pt.md, ROADMAP.md, ROADMAP.pt.md)
# Âncora actual: ## [v2.104.0] — 2026-10-07 / ### v2.104.0 — 2026-10-07
import re, sys

DATA = {
    'CHANGELOG.md': ("""## [v2.105.0] — 2026-10-07

### Landing & animações
- **Badge do herói removido** — «🇲🇿 Plataforma de formação online de Moçambique» saiu do topo da página inicial (pedido do dono); chave morta `h.badge` eliminada dos 8 idiomas.
- **Animações de scroll** — novo componente `Reveal` (IO partilhado único): os textos aparecem ao entrar no ecrã e desaparecem ao sair, em DIREÇÕES diferentes (esquerda/direita/cima/baixo/zoom), com escadinha de atrasos no herói.
- Aplicado no herói (logo ↓, título ←, subtítulo →, CTAs ↑), estatísticas, cursos em destaque, posts, «Porquê», CTA final, e nas páginas Cursos, Blog e Sobre (hero, missão/visão/valores, estatísticas, 6 razões, CTA).
- **Desempenho guardado** — só `transform`+`opacity` (GPU), UM IntersectionObserver para todo o site, durações ≤550 ms, `prefers-reduced-motion` desliga tudo.

### Herói mais rico
- Desenhos espalhados por diferentes lados/lugares: grelhas de pontos, círculos concêntricos (guilhoché leve), rabiscos ondulados, estrelinhas de 4 pontas e cruzinhas.
- Ícones de categorias (GraduationCap, Code2, Palette, Briefcase, Monitor, BookOpen, Trophy, Globe) em flutuação lenta, tamanho REDUZIDO (w-4/w-5), discretos e `pointer-events-none`.

### Certificado (PDF + HTML)
- **Mais ícones, menores e espalhados** — 2 medalhões pequenos (r=13, escala ½ via matriz `cm`) ANINHADOS no centro dos arcos guilhoché das laterais, com o MESMO motivo dinâmico da categoria.
- **Rabiscos novos** — 8 estrelinhas/losangos espelhados nos vazios laterais (topo 52/190/206/418/432/452), nos tons claríssimos de fundo; zero colisões (QA visual pdftoppm em curso e trilha).
- Fallback HTML em paridade: medalhões principais w-20→w-16, medalhões pequenos laterais, 6 estrelinhas + 6 losangos espelhados.

### Verificação
- test-cert-pdf.mjs +8 checks v2.105 (matriz ½ ×2, medalhões pequenos 57.00/810.89, rabiscos em 4 eixos) — todos verdes; invoice 21/21 intacto.
- i18n: 2.682 usadas, 0 em falta; tsc 0; eslint 0 erros (1 aviso pré-existente); build OK. Android build dispara em TODO push (v2.104).

""", '## [v2.104.0]'),
    'CHANGELOG.pt.md': ("""## [v2.105.0] — 2026-10-07

### Landing & animações
- **Badge do herói removido** — «🇲🇿 Plataforma de formação online de Moçambique» saiu do topo da página inicial; chave morta `h.badge` eliminada dos 8 idiomas.
- **Animações de scroll** — novo componente `Reveal` (IO partilhado único): textos aparecem ao entrar e desaparecem ao sair do ecrã, em DIREÇÕES diferentes, com escadinha no herói.
- Aplicado no herói, estatísticas, destaques, posts, «Porquê», CTA final, Cursos, Blog e Sobre.
- **Desempenho guardado** — só `transform`+`opacity` (GPU), UM observer para todo o site, `prefers-reduced-motion` respeitado.

### Herói mais rico
- Desenhos espalhados (grelhas de pontos, círculos, rabiscos, estrelinhas, cruzinhas) + ícones de categorias em flutuação lenta, tamanho reduzido (w-4/w-5).

### Certificado (PDF + HTML)
- **Mais ícones, menores e espalhados** — 2 medalhões pequenos (r=13, escala ½) aninhados nos arcos guilhoché laterais, com o motivo dinâmico da categoria.
- **Rabiscos novos** — 8 estrelinhas/losangos espelhados nos vazios laterais, tons claríssimos; QA visual sem colisões.
- Fallback HTML em paridade (w-16 + medalhões pequenos + estrelinhas/losangos).

### Verificação
- test-cert-pdf.mjs +8 checks v2.105 verdes; invoice 21/21; i18n 2.682 usadas, 0 em falta; tsc 0; eslint 0 erros; build OK. Android em TODO push.

""", '## [v2.104.0]'),
    'ROADMAP.md': ("""### v2.105.0 — 2026-10-07
- **Feito** — badge do herói removido; animações de aparecer/desaparecer ao rolar (direções diferentes, IO partilhado, GPU-only); desenhos e ícones pequenos espalhados no herói; certificado com medalhões pequenos aninhados nos guilhochés + rabiscos espelhados; `h.badge` morta removida ×8; QA visual sem colisões.
- **Próximo** — animações de página-a-página (transições de rota); parallax suave no herói; variações de motivo por sub-categoria.

""", '### v2.104.0'),
    'ROADMAP.pt.md': ("""### v2.105.0 — 2026-10-07
- **Feito** — badge do herói removido; animações de scroll em direções diferentes (rápidas — só GPU); herói com desenhos e ícones espalhados; certificado com medalhões pequenos nos guilhochés + rabiscos; chave `h.badge` removida ×8.
- **Próximo** — transições entre páginas; parallax suave no herói; mais variações de motivos.

""", '### v2.104.0'),
}

ok = True
for f, (block, anchor) in DATA.items():
    src = open(f, encoding='utf-8').read()
    if 'v2.105.0' in src:
        print(f'{f}: SKIP (já tem v2.105.0)'); continue
    idx = src.find(anchor)
    if idx < 0:
        print(f'{f}: ANCORRA NÃO ENCONTRADA ({anchor})'); ok = False; continue
    open(f, 'w', encoding='utf-8').write(src[:idx] + block + src[idx:])
    print(f'{f}: inserido antes de {anchor}')
sys.exit(0 if ok else 1)
