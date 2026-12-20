# DESIGN.md — Regras de gosto do projecto (fonte: decisões do dono)

> Antes de construir ou alterar UI, lê este ficheiro. Cada regra traz o «porquê»
> e a citação/decisão do dono que a originou. Regras novas só entram aqui por
> decisão explícita do dono — nunca por gosto do agente.

## Motion & 3D

- **Nunca usar cubos 3D.** Cubos cobriam conteúdo e roubavam atenção.
  Porquê: o dono rejeitou-os explicitamente — «Os cubos só estão atrapalhar, não precisaremos de cubo.»
  <!-- 2026-12: decisão após ver a v3.0 com cubos no «Porquê» -->

- **Elementos 3D/interactivos vivem no FUNDO ou em pontos específicos — NUNCA sobre o conteúdo.**
  Têm sempre `pointer-events` transparente (ou nenhum) e ficam por baixo do conteúdo.
  Porquê: elementos decorativos não podem tapar nem bloquear texto/CTAs.
  <!-- 2026-12: «os elementos 3D e interativos não podem cobrir conteúdo» -->

- **Os elementos 3D contam a história do próprio site (EDUCAÇÃO UNIVERSAL).**
  A plataforma é aberta a TODO o tipo de curso — a cena usa aula em progresso,
  certificado, turma activa, luz abstrata e o logotipo oficial. NUNCA objetos
  ou símbolos de programação (terminal, editores, glifos «</>», «fn», «git»).  
  Porquê: «não é só plataforma voltada á programação… é uma plataforma aberta
  para todo tipo de curso» + como um site de cafeteria teria chávenas, aqui há
  aulas e certificados.
  <!-- 2026-12-20: correção ao ambiente de glifos de código -->

- **3D/parallax só onde há rato fino.** Gate:
  `(min-width: 1024px) and (hover: hover) and (pointer: fine)` — no telemóvel
  NENHUM DOM 3D é renderizado.
  Porquê: «no celular ficaria mais pesado… manteria design leve e minimalista
  e exibiria no desktop.»
  <!-- 2026-12: hero-scene.tsx e logo-3d.tsx -->

- **O logotipo oficial (`/brand/logo.png`) é a peça 3D central do herói no DESKTOP**
  — extrusão em camadas (translateZ), rotação que segue o cursor do herói
  (contida, 12°), flutuação idle (WAAPI). No telemóvel o herói mantém o cartão
  editorial com `/home/hero-stage.png` (estático, leve).
  Porquê: pedido directo do dono — «leve logotipo oficial e transforme em 3D
  para utilizar como um dos elementos 3D… girar seguindo mouse».
  <!-- 2026-12: src/components/home/logo-3d.tsx -->

- **Ambiente 3D (three.js) no FUNDO das áreas autenticadas.** O conteúdo das
  áreas (student/instructor/admin/organisation/partner) tem uma camada WebGL
  de LUZ ABSTRATA — orbes difusos e anéis finos pintados com o acento da
  ÁREA — ATRÁS do conteúdo (z-0 + pointer-events-none, densidade afastada do
  centro de leitura), opacidade ≤0.18. Nada de glifos/símbolos. Telemóvel:
  NENHUM DOM e NENHUM chunk (o three é `import()` dinâmico só quando o gate
  desktop passa); reduced-motion → UM frame estático; modo leve → nada em
  absoluto. Vive no app-root, fora do switch de rotas: navegar dentro da
  área NÃO re-inicia o WebGL.
  Porquê: pedido do dono ao levar o design às restantes páginas — «pode usar
  tree.js» — combinado com as regras de 3D no fundo/mobile-off e com a
  correção de 2026-12-20 (nada de linguagem de código).
  <!-- 2026-12: src/components/motion/ambient-three.tsx -->

- **Números reais contam ao entrar (CountUp opt-in).** StatCard ganhou
  `animate` + `prefix`/`suffix` — páginas de estatísticas REAIS e raras
  (gamificação, knowledge admin) contam de 0 ao valor; SSR desenha o valor
  final (sem layout shift). Relatórios e dados que o utilizador LÊ ficam
  ESTÁTICOS — dados não se movem por estilo.
  Porquê: delight budget só em momentos raros (regra Emil/skills).
  <!-- 2026-12: src/components/lms/shared.tsx, views gamification/community/… -->

- **Entradas de página por BLOCO, não por lista.** Cada view autenticada ganhou
  UMA entrada por contentor (cabeçalho, grelha); busca/filtros/relatórios/listas
  funcionais ficam estáticos — controlo funcional nunca espera por animação.
  Porquê: choreograph — «one entrance per container» + gate de frequência.
  <!-- 2026-12: views forum/social/paths/reports/knowledge/community -->

- **Profundidade CONTIDA.** O redesign editorial (PR #73, dec. 2026) suavizou o
  3D: Tilt máx 4.5°, Scrub rotY −9°, Reveal3D sem rotações nos presets rise/
  left/right. Novo 3D deve seguir esta escala contida, não a antiga (22°+).
  Porquê: o dono rewrote o herói para «profundidade 3D contida» — edição
  silenciosa = gosto. Não re-agressivar.

- **Acessibilidade de motion é agora REQUISITO** (inverte a decisão antiga):
  todos os componentes de motion respeitam `prefers-reduced-motion` e o
  **modo leve** (`.lite`), ao vivo (matchMedia + MutationObserver/LITE_EVENT),
  e hover-effects só correm sob `@media (hover: hover) and (pointer: fine)`.
  Porquê: o próprio redesign do dono introduziu estes gates em Reveal3D/Scrub/
  Float/Tilt — qualquer componente novo segue o mesmo padrão.
  <!-- 2026-12: PR #73 redesign/academy-3d-refresh -->

- **Hero editorial: h1 estático.** A máquina de escrever (frases rotativas +
  dança de fontes) foi REMOVIDA pelo dono no redesign — não re-adicionar
  efeitos de texto animado no h1.
  Porquê: edição silenciosa do dono (PR #73) = gosto.

- **Motion segue a filosofia Emil Kowalski** (skills em `skills/carsai-skills/`):
  easing de entrada `cubic-bezier(0.22, 1, 0.36, 1)`, nunca `ease-in`; nunca
  `transition: all` (nomear propriedades); nunca `scale(0)`; entrada/saída pela
  MESMA aresta; stagger curto (≤80ms por item — o redesign usa 45–55ms); UI ≤300ms.
  Motor próprio em `src/components/motion/` — 1 rAF partilhado, só transform+opacity.

## CSS & Arquitectura

- **CSS nunca separado.** Toda a camada de design vive nos imports do
  `globals.css` (tailwindcss / tw-animate-css / unique-design-3) e em classes
  utilitárias Tailwind inline.
  Porquê: decisão estrutural do dono («mantenha as cores principais e não CSS separado»).

- **Zero hex novo.** Cores sempre por variáveis de tema (`--primary`, `--muted`,
  `oklch`, `color-mix(in oklab, …)`). O herói usa a paleta laranja/rosa sobre pedra.
  Porquê: coerência de tema claro/escuro sem forks de paleta.

## Estrutura

- **Elementos que não se removem:** landing com herói + secções do home,
  sidebar, footer com a ondulação (capulana/wave), slider de colaboradores,
  números reais das estatísticas.
  Porquê: assinatura visual do produto (pedido do dono na reestruturação v3.1).

- **Imagens: nunca placeholders.** Só imagens existentes do projecto ou novas
  imagens geradas especificamente (ex.: `/home/hero-stage.png`, `/brand/logo.png`).
  Porquê: regra do dono desde a v3.0.

## Editorial (v3.2 — correção do dono, substitui a linguagem «Console»)

- **A linguagem Console foi DESCARTADA.** Grelhas de blueprint, capítulos
  numerados (01/02…), etiquetas mono com travessões, códigos de canto que se
  acendem, painel de terminal no herói — TUDO saiu por inteiro.
  Porquê: «Passou a inumerar as partes que nem precisava, passou a colocar
  símbolos como "</palavra>" ou "// palavra" que nem precisava também».
  <!-- 2026-12-20 -->

- **ZERO símbolos de código na superfície.** Nada de «</palavra>», «//
  palavra», «~/», pseudo-terminais ou glifos de programação como decoração.
  A plataforma é aberta a TODO o tipo de curso — a linguagem visual é
  universal. Mono/caixa-alta mantêm-se SÓ onde são DADOS reais: kbd (⌘K),
  hashes de erro, códigos hex do press kit, códigos ISO, SQL/contedos de
  código no Lab (ferramenta real de programação).
  Porquê: «não é só plataforma voltada á programação ou algo do tipo, é uma
  plataforma aberta para todo tipo de curso, então me poupe dos detalhes».
  <!-- 2026-12-20 -->

- **Dignidade, não decoração.** «Não precisa ficar chamativo, só precisa ser
  profissional e avançado» — hierarquia pela tipografia (peso, tamanho,
  tracking negativo nos títulos), UMA nota escura no site (painel de CTA +
  rodapé com a onda), luzes suaves da própria paleta, cartões que se leem
  por sombra+borda. Sem grelhas, sem números gigantes contornados, sem
  efeitos que competem com o conteúdo.
  <!-- 2026-12-20 -->

- **Apresentação tipo «slides»/cinema.** «Há sites que até parecem um slide
  bem organizado quase um vídeo» — secções de respiração plena, UMA entrada
  orquestrada por secção (não efeitos dispersos em cada card), movimento que
  acompanha/some com o scroll (Scrub) só em pontos-chave (herói, palco 3D).
  <!-- 2026-12-20 -->

- **Método: página por página, arquivo por arquivo, CSS unificado.** «Refaça
  página por página, arquivo por arquivo, unifique CSS globais e refaça de
  acordo.» Toda a camada de design vive em UM sistema (unique-design-3.css,
  nos imports do globals.css — nunca CSS separado): carsai-hero (palco claro),
  carsai-panel (nota escura), carsai-surface/-hover (cartão editorial),
  carsai-stage (pedestal do logo 3D), carsai-label (etiqueta calma),
  carsai-figure (números), carsai-strip, carsai-rail, carsai-underline,
  carsai-pill(±--dark), carsai-wave-echo + camada capulana legada intacta.
  <!-- 2026-12-20 -->
