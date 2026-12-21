# Carsai LMS — Decisões de design do novo front-end

Front-end 100% novo, escrito do zero sobre o mesmo backend (rotas API, Supabase, lógica de dados intactas). Nada de código, classes, estruturas ou composições da versão anterior foi reaproveitado.

## Conceito — «Selo & Arco»

A escola como **editorial impresso africano**: papel creme quente, tinta preta profunda, vermelhão da marca aplicado como **selos** (carimbos circulares) e **arcos** (portais — a porta de entrada do saber) como assinatura geométrica. Títulos e números em serif (Fraunces); corpo em Inter. Tátil, generoso, digno — sem degradês, sem glass, sem símbolos de programação, sem numeração decorativa.

## Porquê estas decisões

- **Paleta**: vermelho é a cor primária da marca (exigência do dono), preto a secundária. O fundo nunca é branco clínico: papel creme quente (`oklch 0.965 0.014 84`) com tinta quente (`oklch 0.175`) — no escuro, tinta profunda com texto creme. Cores de apoio (dourado, verde-floresta) só em pontos específicos (selos de área, estados).
- **Contraste não negociável**: nenhuma superfície clara tem texto claro. As bandas escuras (`ink-band`, `carsai-strip`, rodapé, sidebar de área) são **sempre** tinta nos dois modos, com texto creme explícito — o erro histórico de "branco sobre claro" é impossível por construção.
- **Arcos**: substituem as hairlines sharp do design anterior pela forma oposta — cartões com topo em portal (`arch-card`), janelas de imagem em arco (`arch-frame`), arcos flutuantes de fundo. Diferença estrutural visível à primeira vista.
- **Selos**: substituem réguas e quadrados por carimbos circulares (marca, contadores, ícones de pilares) — assinatura de identidade repetida com ritmo.
- **Tipografia**: Fraunces (opsz 9..144) nos títulos/números dá voz editorial e acadêmica; Inter mantém a UI legível. Hierarquia por tamanho/peso/serif, nunca por decoração.
- **Catálogo, não vitrine**: a home mostra **todos** os cursos em grelha com janelas em arco — fim de carris de 3.
- **Sidebar de área sempre em tinta**: contrasta com o papel do conteúdo e resolve a legibilidade em ambos os modos; identidade de cada área por selo com tinta própria (vermelho=admin, dourado=formador, verde=estudante, ardósia=organização, turquesa=parceiro).
- **3D**: mantido apenas como ambiente de luz abstrata (orbes/anéis) no fundo das áreas, só desktop com rato fino, `pointer-events: none`, oculto no telemóvel e no modo leve; o herói passou a composição CSS/SVG (nicho em arco + selo) — mais leve e sem dependência de imagem.
- **Ritmo da home**: portal (herói) → números em banda de tinta → catálogo completo → pilares em arco → artigos → portal final de tinta → patrocinadores, com slots de anúncio nos mesmos pontos (monetização intacta).

## Arquitetura

- `src/app/globals.css` — sistema único de estilo (tokens + base + classes da casa). Nenhuma camada externa.
- `src/components/layout/header-footer.tsx` — chrome público novo (faixa de tinta + barra de papel + gaveta em secções + rodapé com arcos).
- `src/components/layout/area-shell.tsx` — shell de áreas novo (sidebar em tinta + header de papel com selo).
- `src/components/home/*` — landing nova (hero, stats, catálogo, pilares, artigos, CTA).
- Views (`src/components/views/*`) — templates reescritos; lógica, i18n, testids e dados preservados.
- Limpesa: screenshots antigos, `supabase/schema.sql` + migrações e imagens de palco removidos; `unique-design-3.css` e 3D do herói (`logo-3d.tsx`, `hero-scene.tsx`) eliminados.
