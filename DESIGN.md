# Carsai LMS — Decisões de design do novo front-end

Front-end 100% novo, escrito do zero sobre o mesmo backend (rotas API, Supabase, lógica de dados intactas). Nenhum ficheiro, classe, árvore de componentes ou decisão visual da versão anterior sobreviveu — `src/components/` (138 ficheiros) e `src/hooks/` foram removidos do repositório.

## Conceito — «Papel & Coral»

A escola como **publicação impressa**: papel mineral quente como superfície, tinta escura para leitura, e **uma** cor de sinal — coral — reservada para acções, rotas e progresso. A linguagem segue o protótipo de referência (design fornecido pelo dono): serifa nos títulos e nos números de secção, eyebrows minúsculos em maiúsculas com espaçamento largo, fios de 1px a dividir secções, cartões planos com fio (sem sombra pesada), notas flutuantes sobre as imagens e numeração editorial (`01`, `02`) a ordenar a página.

## Porquê estas decisões

- **Paleta**: papel `#F7F3EC` (fundo) e `#F4F0E8` (sunken), tinta `#252A28`, coral `#F06A4E` como ÚNICA cor de acção; oliva `#A9B87A` (sucesso), lavanda `#C9BFEA` (equilíbrio) e âmbar só em reputação. Menos cores = mais hierarquia.
- **Tipografia**: Georgia/Iowan (serif de sistema, zero fontes remotas — a página abre com a pilha do dispositivo) nos títulos, números e citações; sans de sistema na interface. Sem webfonts = carregamento instantâneo em qualquer rede moçambicana.
- **Composição**: conteúdo num só eixo central; faixas full-width alternam papel/papel-sunken/tinta para criar ritmo sem caixas. Números de secção em serif cor de coral dão ordem de leitura.
- **Assinatura geométrica**: arcos concêntricos gerados (SVG) nas capas de curso e no herói — abstracto, sem símbolos de programação, sem placeholder; cada curso recebe uma variante de cor pela categoria.
- **Áreas autenticadas**: sidebar de papel (não tinta) com grupos editoriais (Principal / Formação / Comunidade / Recompensas / Conta), item activo marcado por régua coral à esquerda; cartões de estatística com filete de cor no topo.
- **Acessibilidade**: foco visível, `aria-label` em todo o controlo de ícone, contraste AA nos pares papel/tinta e coral/tinta.
- **Responsividade**: grelhas colapsam 3→2→1, sidebar vira empilhada com barra de topo, herói passa a coluna única — verificado em 1440px e 390px.

## Arquitectura

- `src/ui/` — a totalidade do novo front-end: `App.tsx` (router com URLs reais sobre History API), `shells.tsx` (cabeçalho/rodapé público + moldura de áreas + chatbot), `nav.tsx` (dados de navegação das 5 áreas), `pieces.tsx` (primitivas: Botão, Painel, Fio, Select, Tabs, Tabela…), `brand.tsx` (marca + símbolos), `course-bits.tsx` (capas geridas), `data.ts` (helpers de formatação), `screens/` (25 ecrãs: públicos, autenticação, aluno, formador, admin, organização, parceiro…).
- Code-splitting: aterragem + público no bundle inicial; cada área é chunk preguiçoso.
- i18n: todas as strings via `t()` — 628 chaves novas adicionadas a `dict-pt.ts` (incl. conteúdo real da documentação); as outras línguas caem no fallback pt.
- Backend intocado: `src/app/api/*`, `src/lib/server-db`, stores e plataformas mantidos; apenas o alvo `@/ui/App` substituiu o antigo `@/components/app-root`.

## Limpeza executada (registo)

- Removidos do repositório: `src/components/` (138 ficheiros — antigo front-end), `src/hooks/` (2), `assets/`, `desktop/`, `res/` (imagens/splash de builds nativas), `components.json`, logos antigos (`logo.png`, `logo-black.png`, `logo-white-orange.jpg`, SVGs antigos), `desktop/main.js` + `desktop/package.json`.
- Sem ficheiros `.sql` no repositório (referência a `supabase/schema.sql` no `next.config` é residuária e não existe).
- Imagens restantes: apenas as funcionais regeneradas na nova identidade (ícones PWA, favicon, og-image, carimbos oficiais de certificados e fonte de assinatura).

## Verificação

Ciclo git push → GitHub Actions → Vercel → capturas em 1440px e 390px após cada entrega. Rotas públicas, autenticação (registo + login), painel do estudante e documento de verificação testados ao vivo, sem erros de consola.

## Correcção do dono (v3.0.0 — 2026-12-21)

O dono apontou 7 falhas na ronda anterior. Correcções e decisões:

1. **Nome**: o produto é e continua a chamar-se **Carsai LMS** — a variante «Academy» foi eliminada de toda a UI, metadata (title/OG/Twitter/JSON-LD) e dicionários; título oficial restaurado («Carsai LMS — Aprende hoje, lidera amanhã»).
2. **Logotipo oficial**: os ficheiros de marca (`logo-black.png`, `logo-white.png`, `logo.png`) foram restaurados do histórico e o lockup usa a imagem real — preto em fundo claro, branco no modo escuro, vermelho sobre superfícies de tinta — sempre substituível pelo logo personalizado do admin (`site_settings.logo_base64`). O símbolo em SVG continua apenas como favicon/marca d'água secundária.
3. **Informação oficial**: o herói voltou às chaves institucionais (`h.title`, `h.sub`, `h.phrases` com rotação, `h.eyebrow`), a secção «Porquê o Carsai LMS?» usa `h.why1-3`, e o CTA final usa `h.ctaTitle/h.ctaSub`. Estatísticas reais da vista `public_stats` (campo `published_courses`) na home e no Sobre — nunca valores decorativos.
4. **Idioma**: o menu de idioma estava com dropdown vazio (o `Menu` ignorava `children`) — corrigido; as 577 chaves novas do front-end foram traduzidas para os 7 idiomas (en/es/fr/de/ar/sw/zh) e injectadas nos dicionários.
5. **Modo escuro**: paleta «tinta & coral» nocturna (carvão quente + texto creme + coral de sinal), alternação no cabeçalho e nas definições (claro/escuro/sistema), aplicada antes do primeiro paint, `theme-color` adaptativo, contraste corrigido em botões/chips/banner/avatar/bolha do assistente.
6. **Responsividade**: utilitário `.m-stack` colapsa as grelhas de duas colunas no telemóvel (≤980px, vence estilos inline); `.msg-split`/`.docs-grid` empilham; cabeçalho comprime sem overflow (acções de sessão vivem no hambúrguer); `overflow-wrap` global. Verificado: 0 overflow horizontal em 12 rotas públicas a 390px.
7. **Backend intocado** — todas as correcções são de front-end.
