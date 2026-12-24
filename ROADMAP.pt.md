# 🗺️ Carsai Academy — ROADMAP

> **Este ficheiro é o TODO vivo do projecto.** Sempre que itens são concluídos, novos itens são adicionados.
> This file is the living TODO of the project. Whenever items are completed, new items are added.

- **Produção:** https://carsailms.vercel.app
- **Repositório:** https://github.com/carsaimz/carsailms (privado)
- **Pacote Android:** `com.carsaimz.lms`
- **Stack:** Next.js + React · Supabase · Firebase · Vercel · Capacitor (Android) · Electron (Windows) · CarsaiBot (IA)

---

## ✅ Concluído / Completed

### v2.178.0 — 2026-12-08 (Lote EV — as aulas ao vivo finalmente funcionam em qualquer instalação: em instâncias sem SUPABASE_DB_URL/credenciais da Management API a coluna courses.course_type nunca existiu e todos os cursos eram gravados como «padrão» em silêncio — agendar respondia «Ainda não tens cursos do tipo «ao vivo»» e o diálogo de aulas escondia a opção ao vivo; a auto-reparação agora cria a coluna pela via RPC universal exec_sql com a chave de serviço e corre pro-activamente antes das escritas e leituras que precisam dela)
- [x] **EV — a reparação ganha a via RPC**: `exec_sql` (SECURITY DEFINER, com grant para service_role, criada pelo wizard/editor SQL desde a v2.167) torna-se a PRIMEIRA via de DDL da auto-reparação do tipo de curso — não precisa de nada além da chave de serviço que toda a instalação tem; as 3 assinaturas históricas são tentadas (query / sql / query+max_rows), pg e a Management API ficam como alternativas, o DDL é um único bloco DO (o `execute` do plpgsql recusa strings com vários comandos) e as falhas ganham cooldown de 60 s.
- [x] **EV — o heal corre pro-activamente**: antes de qualquer insert/update de curso que traga um formato e nas leituras que o mostram (lista de cursos do staff, página «Ao vivo» do formador, catálogo público) — memoizado após o sucesso, para a primeira gravação depois do deploy levar o formato escolhido sem escrita falhada e sem SQL manual; a troca no editor para «Ao vivo» (permitida com zero aulas) agora fixa-se.
- [x] **EV — orientação honesta**: o estado vazio «sem cursos ao vivo» agora diz para abrir um curso existente, escolher o formato «Ao vivo» e gravar (ou criar um novo) — nas 8 línguas.
### v2.177.0 — 2026-12-08 (Lote EU — o APK Android volta a instalar em telemóveis de 32 bits: os binários proot do terminal real passam a vir em DUAS ABIs (arm64-v8a + armeabi-v7a, directamente do XCoder) e o rootfs Alpine segue a CPU do dispositivo — desde a v2.174 que o APK só trazia libs arm64 e o Android recusava-o em aparelhos armeabi-v7a com INSTALL_FAILED_NO_MATCHING_ABIS)
- [x] **EU — jniLibs em duas ABIs**: os binários arm32 comprovados do XCoder (`libproot.so`, `libproot-xed.so`, `libtalloc.so`) entram em `jniLibs/armeabi-v7a/` ao lado do conjunto arm64-v8a existente — as releases v2.174–v2.176 traziam `lib/arm64-v8a/` sózinho, por isso o Android recusava o APK inteiro em telemóveis de 32 bits («App não instalado» mesmo depois de desinstalar, exactamente o relato do dono sobre as três últimas versões); com as duas ABIs, qualquer telemóvel Android (arm64 ou armv7) volta a corresponder ao APK. O `libproot32.so` continua só em arm64 por desenho (loader de 32 bits usado pelo proot de 64 bits).
- [x] **EU — rootfs por CPU**: o plugin escolhe o asset do rootfs pela ABI primária do aparelho (`Build.SUPPORTED_ABIS[0]`) — `alpine.rootfs` (aarch64) em arm64, o novo `alpine-arm32.rootfs` (armv7, mesmo build do XCoder) em 32 bits — porque um rootfs aarch64 não corre numa CPU armv7; o registo da instalação grava o par escolhido e os aparelhos arm64 comportam-se exactamente como antes.
- [x] **EU — documentação**: o README do plugin documenta agora a embalagem em duas ABIs (jniLibs por ABI, rootfs por arquitectura, porque é que o `libproot32.so` é só arm64) para que nenhuma alteração futura ao terminal deixe cair uma ABI em silêncio.
### v2.176.0 — 2026-12-07 (Lote ET — o Laboratório responde a 5 pontos do produto: editor mais magro com uma só barra e alternância por separadores no móvel, ferramentas que espelham o catálogo da /tools com 8 novas utilidades (13 no total), autocompletar + snippets + guias de indentação + chips de cor do XCoder, e duas NOVAS ÁREAS — PYTHON (real, na app via apk) e BASE DE DADOS (miniSQL, 0 download))
- [x] **ET — o editor fica MAGRO**: as duas barras fundem-se numa ÚNICA linha compacta (inserção rápida + moldar + tamanho do tipo de letra); no móvel o editor e a saída/pré-visualização alternam por SEPARADORES (SplitPanes) em vez de se empilharem; alturas de 22–24 rem no móvel e 30 rem lado a lado no desktop — vale para Web, Programação, Python e Base de Dados
- [x] **ET — as ferramentas espelham a /tools**: catálogo de 13 cartões (ícone colorido, nome, descrição) que abre uma vista centrada com o ícone acima do título e botão de regresso; +8 ferramentas — hashes SHA (WebCrypto), decodificador JWT, URL encode/decode, entidades HTML, diff de linhas (LCS), CSV⇄JSON, conversor de timestamps, conversor de caixas de texto
- [x] **ET — o editor recebe MAIS do XCoder**: autocompletar explícita, snippets por linguagem (html/css/js/python/sql), palavras do próprio documento, guias de indentação e chips de cor CSS — os completamentos nativos continuam; a autocompletar do basicSetup é desligada para não duplicar
- [x] **ET — a área PYTHON**: linguagem python do CodeMirror + autocompletar + 3 exemplos (funções e listas, FizzBuzz, classes); web = portão honesto («o Python real descarrega dentro da app e fica no dispositivo»); na app = um toque «apk add python3» + «Executar script» que envia o código do editor via heredoc entre plicas, com saída em directo
- [x] **ET — a área BASE DE DADOS**: miniSQL (src/lib/mini-sql.ts) — motor leve, 0 download: CREATE/INSERT (várias linhas, lista de colunas)/SELECT (WHERE com AND/OR/NOT, LIKE, IS [NOT] NULL/ORDER BY/LIMIT)/UPDATE/DELETE/DROP [IF EXISTS] sobre tabelas de demonstração (estudantes, cursos) + 3 exemplos guiados; tabelas/mensagens/erros renderizados; suíte própria (scripts/test-mini-sql.mjs); nota na app: SQLite real via «apk add sqlite»
- [x] **ET — i18n**: 51 chaves novas × 8 línguas (0 em falta)
- [x] **Quality** — tsc 0; eslint limpo; mail 1289/1289; deep-links 23/23; suítes PDF OK; suíte miniSQL verde; build OK (Laboratório no seu chunk próprio); teste de fumo headless sem erros na consola

### v2.175.0 — 2026-12-07 (Lote ES — o Laboratório organiza-se por ÁREAS com grelha e botão de regresso, nova área de Programação com consola, Web +2 exemplos, ferramentas agrupadas por tema, o editor recebe funcionalidades do XCoder, o Laboratório vive dentro das áreas de estudante E de formador, os anúncios automáticos dão lugar a posts de blog escritos à mão)
- [x] **ES — o Laboratório abre numa GRELHA DE ÁREAS**: Desenvolvimento Web / Programação / Terminal & Linux / Ferramentas com descida à bancada e botão de regresso; a nova área de Programação corre JavaScript puro com a consola capturada num painel escuro (recursão, arrays, classes); exemplos Web 3→5 (galeria flexbox responsiva, formulário com validação); a bancada de ferramentas agrupa Dados / Texto e busca / Design; `lab.areas.*` + `lab.area.*` + `lab.prog.*` + `ex.*` + `lab.tools.g.*` ×27 ×8 línguas
- [x] **ES — funcionalidades do editor inspiradas no XCoder**: barra de inserção rápida para telemóvel com posicionamento entre pares (Tab, {}, (), [], <>, </>, aspas, ;, :, =, =>), Ctrl+Enter executa, Ctrl+S descarrega, painel de busca (Ctrl+F), alternância de moldar linhas, tamanho do tipo de letra A−/A+ (11–18 px), scroll-past-end
- [x] **ES — o Laboratório em AMBAS as áreas**: novas rotas `student/lab` + `instructor/lab` dentro da AreaShell de cada área (RoleGuard por cargo, o admin entra em todas); `/lab` continua público e deep-linkable; a sidebar do formador ganha a sua entrada «Laboratório»
- [x] **ES — anúncios tornam-se manuais**: o workflow diário `announce.yml` e a entrada `product-announce` dos crons do vercel.json foram removidos; a rota continua como ferramenta manual; um snippet de blog pronto a colar acompanha a release
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; mail 1289/1289; deep-links 23/23; suítes PDF OK; build OK (Laboratório no seu chunk preguiçoso de 240 KB)

### v2.174.0 — 2026-12-07 (Lote ER — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android: a arquitectura proot do XCoder com os binários no nativeLibraryDir e o rootfs no armazenamento privado, instalação opcional num toque; o modo simulado continua para todos; o anúncio do Laboratório é actualizado no blog + in-app + e-mail; correções de conformidade no texto)
- [x] **ER — o terminal Alpine REAL sai como plugin Capacitor local** (`native/capacitor-alpine-terminal`): binários proot como jniLibs → nativeLibraryDir (o único local executável com targetSdk 29+), rootfs Alpine arm64 (~4 MB, asset) extraído para o armazenamento privado da app por um extractor tar Java sem dependências (ustar + nomes longos GNU + symlinks + anti-traversal), proot com os binds essenciais e `libtalloc.so.2` via symlink no directório de libs; acções status/install/uninstall/start/write/stop, eventos progress/output/exit; DNS + MOTD + boas-vindas escritos na instalação; script de arranque adaptado do XCoder
- [x] **ER — o terminal do Laboratório ganha alternância Simulado ⇄ Real**: na web um cartão de convite (→ /download-app); na app um cartão de instalação num toque com progresso e depois a sessão REAL (output em stream, input por linha com eco local, terminar/limpar/exit, reconexão de sessão); `lab.rt.*` ×17 ×8 línguas
- [x] **ER — patch useLegacyPackaging** para os jniLibs chegarem ao nativeLibraryDir (sem isto o .so fica dentro do APK e o proot não corre)
- [x] **ER — o anúncio é actualizado**: o `product-announce` actualiza o post existente (slug estável) e re-dispara in-app + e-mail com o conteúdo do terminal real (`lb_li4` ×8)
- [x] **ER — conformidade no texto**: «certificado verificável» substitui «certificado reconhecido» nos cartões «Porquê» da home (×8) e a promessa «milhares de estudantes» do CTA torna-se «junte-se aos estudantes que já aprendem aqui» (×8)
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; mail 1289/1289; deep-links 23/23; suítes PDF OK; build OK

### v2.173.0 — 2026-12-07 (Lote EQ — os temas secretos saem, a plataforma veste o novo design institucional «Carsai Academy», a landing torna-se uma página institucional e abre o LABORATÓRIO DE PRÁTICA: editor CodeMirror + terminal Alpine simulado + ferramentas, anunciado no blog, in-app e por e-mail)
- [x] **EQ — temas sazonais removidos**: o motor (`seasonal.ts`), o overlay (neve, chão de neve, vinheta de geada, molduras geladas, decorações Ramadan/Eid), o interruptor de admin, a definição `seasonal_themes` e as três chaves i18n por língua saem da base de código — uma identidade consistente o ano todo
- [x] **EQ — camada de design «Carsai Academy»**: claro = papel académico, escuro = tinta tecnológica, raio 0.75 rem; novas utilidades CSS (`.carsai-display` títulos serifa, `.carsai-eyebrow`, `.carsai-rule`, `.carsai-panel` com fio de gradiente, `.carsai-panel-ink`, `.carsai-blueprint`, `.carsai-halo`, `.carsai-stat-num`, `.carsai-chip`, `.carsai-navlink`); botões/cards/selos/inputs refinados (rounded-lg + semibold + sombra primária em camadas, cards rounded-2xl, selos pílula); o header ganha o fio da marca
- [x] **EQ — landing institucional**: grelha blueprint + halo no herói, kicker institucional, título fluido (`clamp`), banda de estatísticas académica (divisores fio, numerais serifa tabulares), cabeçalhos kicker+regra, painéis «Porquê» numerados, painel CTA tinta com blueprint; espaçamentos fluidos e gaps afinados para telemóvel
- [x] **EQ — o LABORATÓRIO DE PRÁTICA (`/lab`)**: editor CodeMirror 6 (chunk próprio, ~0 custo ao bundle) com pré-visualização sandbox, execução automática, 3 exemplos e exportação .html; terminal Alpine Linux simulado com FS em memória e ~30 comandos (apk e neofetch incluídos); bancada de ferramentas (JSON, regex, Base64, cores, UUID); entradas no menu «Mais» do header, sidebar pública, sidebar do estudante e faixa na página de ferramentas
- [x] **EQ — pipeline de anúncios do produto**: `POST /api/cron/product-announce` (idempotente por versão) publica o post do blog, envia a notificação in-app e faz fan-out de e-mails por língua (`preferences.email_off` respeitado, lotes retomáveis de 250); novo workflow `announce.yml` conduz-o com o CRON_SECRET das envs da Vercel; novo template de e-mail ×8 línguas
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta (n.lab + lab.* ×34 + h.eyebrow ×8 línguas); deep-links 23/23; mail 1289/1289; suítes PDF OK; build OK com CodeMirror verificado no seu chunk

### v2.172.0 — 2026-12-06 (Lote EP — molduras temáticas de verdade: anéis de neve completos em todos os cards e botões, gorros de neve com estalactites, secções inteiras da home emolduradas; o floco solitário do canto saiu)
- [x] **EP — cards em molduras completas de neve**: um anel de neve de 6 px em volta de todo o card (máscara CSS «content-box xor», segue qualquer border-radius) com grão de geada e gradiente branco→azul-gelo, mais um gorro de neve assente na borda superior com silhueta ondulada contornada e cinco estalactites de comprimentos diferentes penduradas para dentro; o floco solitário e o gorro fino saíram; CSS/SVG puro partilhado por variáveis CSS, cards com overflow-hidden mantêm anel + estalactites
- [x] **EP — botões com moldura em miniatura**: anel de geada de 3 px (segue rounded-md e rounded-full) + gorrinho com três estalactites curtas em todos os botões, ghost incluído
- [x] **EP — secções emolduradas**: as três faixas de largura total da home (estatísticas, «Porquê», patrocinadores) usam a banca de neve larga com estalactites; a caixa de download e a CTA laranja levam a moldura completa (anel de 7 px + gorro; na CTA as estalactites pendem do tecto); classes dedicadas `.carsai-frost` / `.carsai-snow-top` confinam a decoração
- [x] **Quality** — tsc 0; eslint limpo; i18n 0 em falta; deep-links 23/23; email 1289/1289; build OK; molduras verificadas em pré-visualização isolada (claro + escuro, todas as variantes de botão, faixa, caixas, overflow-hidden)

### v2.171.0 — 2026-12-04 (Lote EO — o inverno assenta-se: neve com ~54 flocos e densidade respondida no mobile, CHÃO DE NEVE acumulada na base do ecrã, vinheta de geada nas bordas, gorro dos cards mais fino e ondulado)
- [x] **EO — neve mais densa + chão + geada**: as três camadas passam de 34 para 54 partículas no desktop (24 longe / 18 meio / 12 perto), cada camada num div próprio para o CSS cortar densidade no mobile (≤640 px) sem JavaScript; o fundo do ecrã ganha neve acumulada (duas carreiras de montinhos sobre uma faixa contínua, com halo azul-claro) e as bordas da janela uma vinheta de geada subtil (centro intacto) — tudo pointer-events-none, 100% CSS, `prefers-reduced-motion` respeitado
- [x] **EO — gorro dos cards refinado**: de uma carreira compacta para duas carreiras de montinhos com falhas à vista (raios 7/4,5 px sobre uma base de 5 px) — silhueta de neve pousada, não uma barra branca
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; deep-links 23/23; build de produção OK; prévia isolada no navegador (claro + escuro) e re-verificação no sítio em produção

### v2.170.0 — 2026-12-04 (Lote EN — o tema de Natal finalmente parece neve: cristais dendrite de verdade em três camadas de profundidade, cards com gorro de neve e molduras geladas, botões com brilho de geada; o gorro sai do logo)
- [x] **EN — a neve torna-se neve**: três camadas de profundidade — ao longe (pequena, lenta, desfocada), ao meio (flocos suaves + primeiros cristais pequenos), de perto (grandes cristais dendrite de 6 braços que rodam ao cair + flocos nítidos e rápidos); balanço próprio por floco e halos gelados visíveis em fundos claros E escuros; 34 partículas, continua 100% CSS/SVG, continua seguro com `prefers-reduced-motion`
- [x] **EN — UI com molduras de neve**: durante o Natal uma classe no body liga a camada gelada — os cards ganham borda azul-gelo, brilho interior de geada, um GORRO DE NEVE ondulado pousado no topo e um floco no canto; os botões ganham reflexo branco no topo + halo gelado; cards `overflow-hidden` mantêm a geada; os selectores miram os primitivos `data-slot` do shadcn (nenhuma classe de componente tocada)
- [x] **EN — o gorro sai do logo**: nada é desenhado sobre o logótipo (o produto terá o seu próprio logo temático); a descrição em Definições do admin já não promete o gorro (reescrita ×8)
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave reescrita ×8); deep-links 23/23; build de produção OK; molduras verificadas numa prévia isolada no navegador

### v2.169.0 — 2026-12-04 (Lote EM — cursos divididos em dois tipos claros: padrão (aulas fixas, sem ao vivo) e ao vivo (só sessões agendadas) com gerador de agenda recorrente; temas sazonais secretos vestem o site nas datas globais — Natal 1–31 de dezembro com neve e gorro no logo, Ano Novo, Ramadan e os dois Eid; separação garantida no servidor, tipo explicado em todo o lado, coluna auto-reparável)
- [x] **EM — dois TIPOS de curso**: `courses.course_type` — **padrão** (omissão/legado) = aulas fixas (vídeo/texto/pdf/quiz/trabalho), ritmo próprio, aulas ao vivo RECUSADAS; **live** = só aulas agendadas, o currículo É a agenda (por data), o progresso conta as sessões participadas (sem travas sequenciais, sem drip); a escolha fixa quando existem aulas e o editor mostra as duas opções explicadas
- [x] **EM — gerador de agenda recorrente**: dias da semana + hora + duração + nº → aulas «Sessão N» com as datas certas (≤60) num clique; a página Ao vivo e a página Aulas criam sessões nativamente, o seletor de cursos só oferece os live para NOVAS sessões (as lives antigas continuam editáveis)
- [x] **EM — o tipo explicado EM TODO O LADO**: selo violeta «Ao vivo» nos cartões (catálogo/home/os meus cursos/formador/admin), faixa ao vivo no detalhe com a data da PRÓXIMA SESSÃO, linhas do currículo com a data/hora de cada sessão, cabeçalho do classroom explica o formato, filtro Formato no catálogo (todos/padrão/ao vivo, persistido), lista de cursos do formador + seletor das Aulas marcam os live, seletor de tipo no diálogo de edição do admin
- [x] **EM — temas sazonais secretos**: Natal 1–31 dez (neve + gorro no logo), Ano Novo 1 jan (confetti), Ramadan (estrelas, crescente, lanternas), Eid al-Fitr + Eid al-Adha (faíscas + crescente) — 100% CSS/SVG, pointer-events-none, `prefers-reduced-motion` respeitado, reavaliado a cada 30 min, Umm al-Qura via Intl com recurso 2026–2030 (±1 dia); interruptor do admin em Definições (ligado por omissão)
- [x] **EM — garantia no servidor + coluna auto-reparável**: /api/data recusa aulas live em cursos padrão, aulas não agendadas em cursos live, trocas de tipo com aulas incompatíveis, e os cursos live ficam isentos dos portões de conclusão sequencial e de drip (as sessões portam-se pelo próprio horário; o recálculo do progresso conta TODAS as suas aulas); a primeira escrita com `course_type` cria a coluna por pg/Management API, o `supabase/schema.sql` traz-na idempotente
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (42 chaves novas ×8, `cty.*` + `set.seasonal*`); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf verde; build de produção OK

### v2.168.0 — 2026-11-29 (Lote EL — os números públicos dizem a verdade: estatísticas da página inicial partilham as contagens REAIS do «Sobre» via public_stats, «certificado verificável» substitui «certificado reconhecido» conforme os Termos, as promessas «milhares de estudantes» saem dos textos, os regex mutilados da prévia de vídeo restaurados)
- [x] **EL — estatísticas da página inicial = as do «Sobre»**: cursos / estudantes / certificados emitidos leem a mesma vista `public_stats` que a página Sobre e /status usam — o 4.º cartão imprimia um «100%» fixo (agora o total real: hoje 1); o cartão dos formadores conta nomes DISTINTOS sobre a lista COMPLETA de publicados, o que exigiu levantar o corte de 6 cursos (`slice(0, 6)`) que a home buscava para derivar os seus números — a secção de destaques escolhe agora sobre TODOS os cursos publicados
- [x] **EL — camada de correcções de texto do produto**: novo `src/lib/i18n/text-fixes.ts` aplica as regras de texto aos 8 idiomas nas três vias de leitura (PT eager + fallback, cada chunk lazy ao entrar, o agregador do servidor que alimenta as páginas SSR, /status, error/not-found e o chatbot); os 8 dicts ficam intactos, pelo que as correcções sobrevivem à regeneração dos dicionários — basta esvaziar `TEXT_FIXES` quando o pipeline incorporar os textos
- [x] **EL — «certificado verificável», não «reconhecido»**: o cartão «porquê» da página inicial alinha-se com os Termos (código único de verificação pública em `/verify/<serial>`; não é diploma académico nem credencial profissional regulada) e com a redação já usada na página Sobre, kit de imprensa, docs e e-mail de boas-vindas — reescrito ×8 pela camada
- [x] **EL — sem promessas inverificáveis**: «junte-se a milhares de estudantes moçambicanos» (CTA da página inicial) e «alcance milhares de estudantes» (Virar formador) reescritos para falarem da comunidade sem inventar escala ×8; o post de boas-vindas dos dados de demonstração perdeu o «capacitar milhares de moçambicanos»
- [x] **EL — os regex mutilados restaurados**: o push anterior perdera os escapes na detecção da prévia de vídeo e no divisor de parágrafos dos posts (`https?:\\/\\/`, `youtube\\.com`, `split(/<\\/p>/i)` — SyntaxError que partia o build); os regex correctos estão de volta, as prévias mp4/data-URL voltam a renderizar como `<video>`
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados; i18n 0 em falta (3 chaves reescritas ×8 pela camada, nenhuma chave nova); deep-links 23/23; build de produção OK

### v2.167.0 — 2026-11-17 (Lote EK — ferramenta de DADOS completa: esvaziar tabelas + apagar por selecção; editor SQL AUTO-REPARADO; sidebar FIXA e encolhível; sugestão da APLICAÇÃO no site; inatividade 7-em-7-dias; doações convertem para MZN; player retoma a aula)
- [x] **EK — esvaziar tabelas**: novo botão «Esvaziar tabela» na ferramenta de base de dados (não-só-leitura) apaga TODOS os registos com contagem real (ex.: notificações), confirmação própria com botões empilhados; `site_settings` bloqueado por segurança; tudo nos registos de actividade
- [x] **EK — apagar por SELECÇÃO**: coluna de escolha no browser de registos (quadrado por linha + seleccionar a página + contador ao vivo + realce das linhas escolhidas), botão «Eliminar seleccionados (N)» apaga em lote (≤300 por vez) via nova acção `delete_many` com confirmação empilhada
- [x] **EK — o editor SQL resolve-se SOZINHO**: quando o RPC `exec_sql` falta, a 1.ª consulta CRIA-O automaticamente (pg directo → Management API) e segue; assinaturas alternativas (`query+max_rows` / `query` / `sql`) tentadas e a boa memorizada; sem service key o editor não bloqueia — corre por pg ou Management API; nova acção `sql_status` alimenta uma faixa de diagnóstico (exec_sql / chave de serviço / pg / Management API) e a resposta de cada execução diz a via usada (`rpc`/`pg`/`mgmt`) — fim do «SQL_MISSING_FN» às cegas
- [x] **EK — sidebar das áreas FIXA + só-ícones**: no desktop a página inteira deixou de rolar — cabeçalho fixo no topo, sidebar com rolagem PRÓPRIA e só o conteúdo principal rola; botão na barra encolhe para modo SÓ-ÍCONES (68 px, ícones centrados com tooltip, separadores em vez de cabeçalhos de grupo), escolha persistida em localStorage; mobile mantém o offcanvas
- [x] **EK — o site sugere a APLICAÇÃO (em algumas visitas)**: diálogo ~4 s após abrir, ~50% das visitas elegíveis, máx. 1× por 72 h, nunca na app nem na página de descargas; vantagens à vista (offline, push, mais rápido, gratuita) e botões EMPILHADOS abrir (deep link `carsailms://open` + dica de baixar) / baixar / continuar no navegador (silencia 7 dias)
- [x] **EK — inatividade «7 em 7 dias» por e-mail**: o cron diário passou de avisos uma-vez-por-limiar (7/14/30/60/90) para cadência FIXA a cada 7 dias de inatividade (até 90), no idioma de cada utilizador; voltar a entrar zera a contagem (heartbeat limpa o marcador novo `inactivity_last_email` e migra os selos legados); o campo de limiares saiu das Configurações e o texto explica a cadência
- [x] **EK — doações em QUALQUER moeda convertidas para MZN**: selector de moeda no formulário (MZN/USD/EUR/ZAR/GBP/BRL, valor gravado na moeda escolhida + «≈ MZN» em tempo real); nova rota `/api/fx` (open.er-api.com, cache 12 h, tabela de socorro embebida); o total angariado público e o confirmado do admin somam cada doação CONVERTIDA para MZN (≈) — antes moedas estrangeiras somavam como se fossem MZN
- [x] **EK — player retoma a aula**: posição do vídeo guardada por aula (throttle ~5 s), retoma automática ao reabrir (≥15 s), aviso discreto «Retomado de 12:34», limpeza na conclusão aos 95%
- [x] **Quality** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (41 chaves novas ×8, `set.inactTh`/`set.inactHint` retiradas ×8); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf verdes; build de produção OK

### v2.166.0 — 2026-11-14 (Lote EJ — o chatbot fica MULTI-PROVEDOR: lista de provedores na BD com prioritário + fallback e teste por provedor, z.ai como provedor normal da BD, o cérebro GGUF no servidor sai)
- [x] **EJ — estrutura MULTI-PROVEDOR**: a configuração de provedores passou a ser uma LISTA na base de dados (`site_settings.chatbot_providers`): entradas de Z.ai, OpenAI, Groq, OpenRouter, Google Gemini ou um endpoint personalizado OpenAI-compatível, cada uma com nome, endpoint, chave da API, modelo e interruptor activo; cada tipo traz endpoint e modelo POR OMISSÃO (editáveis); UM provedor é o PRIORITÁRIO (`chatbot_active_provider`) — o chat responde por ele primeiro e, quando falha, os outros ACTIVOS com chave preenchida respondem pela ordem da lista (fallback); timeout por provedor (45 s) + orçamento global de tempo mantêm o chat responsivo; o provedor que respondeu dá o nome ao rodapé do widget, aos registos do chat e ao bot do Discord (mesma cadeia); o editor no painel empilha todas as acções (testar / prioritário / cima / baixo / remover) com um selector para adicionar provedor
- [x] **EJ — um teste para CADA provedor**: botão de teste por cartão com latência real e o erro real (falta de chave, estado HTTP, resposta vazia); a caixa de diagnóstico testa todos os provedores configurados em lote (prioritário primeiro) e só diz «a funcionar» após uma resposta real; o endpoint de diagnóstico aceita o id de um provedor para testes isolados
- [x] **EJ — z.ai passou a provedor normal**: base URL (`https://api.z.ai/api/paas/v4`) + chave na BASE DE DADOS como nos outros (modelo por omissão `glm-4.5-flash`); a cadeia por variáveis de ambiente (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) saiu do chat, das rotas de IA, da moderação e dos embeddings; a SDK integrada sem chave fica apenas como fallback de custo zero do z.ai
- [x] **EJ — o cérebro GGUF no servidor sai**: o provedor «local» (LFM2.5-230M via node-llama-cpp) deixou a plataforma após se mostrar instável em produção — demoras longas ou sem resposta; a dependência, a configuração de tracing serverless dele, os campos da UI do chatbot, as tentativas do diagnóstico e o rótulo do motor no widget saíram
- [x] **EJ — privacidade das definições**: as chaves das APIs viajam DENTRO do JSON da lista de provedores — o GET de definições remove-as para clientes não-admin (só fica a bandeira `has_key`); migração automática semeia a nova lista a partir da configuração legada «provedor + chave» na primeira leitura (o provedor «local» não é migrado)
- [x] **Quality** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (13 chaves novas `ad.prov*` + 4 reescritas + `ad.local*` retirado ×8); deep-links 23/23; mail-basic 1289/1289; build de produção OK

### v2.165.0 — 2026-11-14 (Lote EI — o cérebro do servidor CARREGA a sério: ficheiro de tracing em falta corrigido, binários CPU-only, erros honestos quando o provedor configurado falha)
- [x] **EI — o GGUF local carrega no runtime serverless (a correcção do ENOENT)**: a sonda em produção mostrava `Failed to load external module node-llama-cpp… ENOENT …/llama/binariesGithubRelease.json` — o dist do pacote lê esse JSON EM TOP-LEVEL no import e o ficheiro não viajava no tracing do serverless (só `dist/**` e o binário CPU iam), por isso TODO import morria: o chat caía no «Nenhum provedor de IA está configurado» mesmo com o modelo configurado, e o teste de ligação só mostrava a falha real na tentativa profunda. O ficheiro agora viaja com as seis rotas que podem chegar ao provedor local (`chat`, `chat-test`, `qa-suggest`, `quiz-gen`, `syllabus-import`, `discord/interactions`) através de uma lista de trace partilhada — verificado nos `.nft.json` construídos (JSON + `llama-addon.node` + o conjunto `.so` presentes, ≈41 MB por função)
- [x] **EI — CPU-only no servidor**: `getLlama({ gpu: false, build: 'never' })` — salta por completo a sonda CUDA/Vulkan (não há GPU no serverless) e recusa compilar o llama.cpp dentro do lambda (impossível) — um pré-compilado em falta dá agora um erro claro em vez de uma tentativa de build condenada
- [x] **EI — erro honesto quando o provedor configurado falha**: o stream do chat leva o motivo REAL da falha (`no_provider:<motivo>`) e o widget mostra-o traduzido nas 8 línguas (chave nova `cb.providerFail`) em vez do enganoso «Nenhum provedor de IA está configurado» — o administrador vê a causa real (ex.: o ENOENT) directamente no chat
- [x] **EI — o teste de ligação só reporta sucesso após uma GERAÇÃO real**: a sonda de estado deixou de contar como «a funcionar» com o modelo apenas idle — o «Ligação a funcionar via» do painel passa a reflectir uma resposta efectiva do modelo
- [x] **Quality** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave nova ×8); deep-links 23/23; mail-basic 1289/1289; o import do `node-llama-cpp` verificado contra o pacote real; build OK com o tracing das seis rotas confirmado nos `.nft.json`

### v2.164.0 — 2026-11-14 (Lote EG–EH — o cérebro do bot passa para o SERVIDOR: LFM2.5-230M corre no backend sem API externa de IA e sem descarregamentos para o utilizador; a estrutura legal completa-se com DMCA + Política de Cookies)
- [x] **EG — o cérebro do chatbot corre no SERVIDOR**: novo provedor «local» — llama.cpp nativo (`node-llama-cpp` 3.22.3) executa o GGUF (LFM2.5-230M Heretic, Q4_K_M, ≈146 MB) dentro do backend; NENHUMA API externa de IA e NADA para o utilizador descarregar; o admin define a fonte do modelo em Definições → Chatbot (vazio = o LFM2.5-230M Heretic Q4_K_M oficial, ou qualquer «repo:quant» da HuggingFace / URL https directo a .gguf); o modelo descarrega UMA vez para o cache tmp do servidor (salta quando o ficheiro já existe com o tamanho remoto), fica enquanto a instância estiver quente; a geração é limitada por construção — uma resposta de cada vez por instância (fila interna), max_tokens 240, temperature 0.1 + top_k 50 (recomendação da Liquid AI), contexto 4k, timeout de geração de 50 s; o streaming chega ao widget pelo mesmo caminho SSE, o rodapé nomeia o motor («IA local · servidor»), e o mesmo cérebro serve o bot do Discord e as rotas de geração assistida (quiz-gen, qa-suggest, syllabus-import) quando o provedor é o local; o diagnóstico do chatbot ganhou duas tentativas locais (estado do modelo com progresso + uma geração mínima real que aquece a instância); os binários viajam APENAS na variante CPU linux-x64 (CUDA/Vulkan/ARM ficam fora dos bundles serverless, ≈40 MB por função afectada); a moderação IA em `/api/data` salta deliberadamente o provedor local
- [x] **EG — o modo no aparelho foi reformado**: o caminho wllama da v2.163 saiu por completo — o botão Cpu, o progresso do download e a oferta do cérebro local sem provedor saíram do widget; `@wllama/wllama`, `src/lib/local-ai.ts` e `/api/chat-context` foram apagados; o widget fala só com `/api/chat`
- [x] **EH — página DMCA (`/dmca`)**: 8 secções seguindo a estrutura dos modelos General-Legal — compromisso com direitos de autor, agente designado (e-mail de contacto + ticket de suporte), elementos de uma notificação válida (identificação da obra, URL exacto, dados de contacto, declaração de boa-fé, declaração sob pena de perjúrio, assinatura), tratamento após notificação (remoção/desactivação + aviso ao responsável + registo para reincidentes), contra-notificação (elementos + reposição em 10-14 dias úteis salvo acção judicial), infractores reincidentes (fim de contas), responsabilidade por falsas notificações 512(f), contacto; substituível pelo admin via `site_settings.dmca_content`, em 8 idiomas
- [x] **EH — página de Política de Cookies (`/cookies`)**: 6 secções — o que são cookies (incl. localStorage), categorias essencial vs preferências, serviços de terceiros (Google Fonts, Firebase, processadores de pagamento, tradução temporária do Google), honestidade sobre publicidade/rastreamento (sem cookies de rastreamento próprios), controlo no navegador, alterações e contacto; substituível pelo admin via `site_settings.cookies_content`, em 8 idiomas
- [x] **EH — as páginas legais estão onde pertencem**: ligações no rodapé (lista empilhada), entradas no sitemap, e o CarsaiBot agora lê-nas — perguntas sobre direitos de autor/DMCA ou cookies mapeiam para as páginas novas e o bot responde a partir delas sob as regras de links clicáveis
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); auditoria i18n 0 em falta (3 frases de administração + 32 frases legais ×8; 6 frases `cb.local*` reformadas ×8); chatbot-engine 38/38; o cérebro do servidor verificado DE PONTA A PONTA em CPU real — o GGUF resolve/descarrega via resolvedor «repo:quant» da HF (146 MB), monta em ~1 s com contexto 4k, um prompt multilingue alicerçado responde correctamente a ≈50 chunks/s com os parâmetros exactos do servidor; build de produção OK com o tracing do llama confinado ao binário CPU linux-x64

### v2.163.0 — 2026-11-14 (Lote EE–EF — o bot ganha um cérebro no aparelho (LFM2.5-230M, zero carga no servidor) e o design fica premium: three.js sai, gradientes fluidos entram, animações decorativas reformadas)
- [x] **EE — o CarsaiBot corre LFM2.5-230M NO APARELHO**: llama.cpp compilado para WebAssembly (`@wllama/wllama` 3.13.0) corre o GGUF (`mradermacher/LFM2.5-230M-heretic`, Q4_K_M, ≈146 MB, multilingue incl. pt/ar/zh) inteiramente no browser/WebView — o servidor NUNCA gera um token; o novo endpoint `/api/chat-context` devolve apenas o contexto compacto (dados do utilizador + RAG + páginas institucionais + ferramentas + regras de LINKS/entrega + a página actual) medido para 4k; o modelo descarrega uma vez do CDN da HuggingFace e fica no cache do browser (nunca no repo — o GitHub bloqueia >100 MB; nunca no servidor); parâmetros oficiais da Liquid AI (temperature 0.1, top_k 50), `cache_prompt` entre turnos, respostas em streaming, download abortável; o botão Cpu no cabeçalho do widget liga/desliga, uma instalação sem nuvem recebe a oferta automática com UM botão empilhado e a pergunta pendente reenvia-se sozinha quando o modelo fica pronto; o modo persiste, o modelo sai da memória ao fechar, a escalação para humanos (ED) também corre no local; mensagens honestas para aparelhos sem suporte / arranques falhados (6 frases ×8)
- [x] **EF — design fluido premium, three.js reformado**: o enxame 3D do herói (three + @types/three + hero-scene.tsx) foi apagado — o novo `FluidBackdrop` 100% CSS (3 manchas de gradiente da marca + grão fino à la Linear/Vercel, tons ember + light) substitui-o com ZERO JavaScript e sem `filter:blur`; as manchas driftam só em ≥1024px, paradas no mobile/modo leve/reduced-motion; a camada de parallax, os ícones flutuantes, as bolhas, o guilhoché a girar e as estrelinhas saíram com a cena
- [x] **EF — «Remover animações desnecessárias (só deixar de carregamentos)»**: o sistema de reveal ao rolar (entrada/saída em todas as páginas) foi reformado — o conteúdo está simplesmente lá; o logótipo do herói deixou de flutuar; `framer-motion` e `tailwindcss-animate` saem das dependências; ficam de propósito: cursor da máquina de escrever, surgir em tabs/barras, skeletons, spinners, micro-feedback de hover/focus
- [x] **limpeza do repo — o entulho das sessões interrompidas saiu**: o motor de regras morto da v2.13 (`carsai-brain.ts`), o caminho transformers.js sem uso (`on-device-ai.ts`), o esquema Prisma à solta + `db.ts` (a importar uma dependência que nunca existiu, escondida à força do tsc até hoje), `test_brain.ts`, o `build-and-release.yml` partido (YAML inválido, duplicava Vercel/hub), e — a correcção de verdade — `src/app/page.tsx` + `src/app/sitemap.ts`, colisões de rota cometidas por acidente que partiam todo o build local com Next 16/Turbopack (a v2.162 só saiu porque ficaram untracked); builds locais agora NÃO precisam de nenhum gesto de contorno; o módulo `local-ai.ts` que faltava finalmente escrito; os dois lockfiles regenerados em sincronia
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); auditoria i18n 0 em falta (6 chaves ×8); deep-links 23/23; mail-basic 1.289; chatbot-engine 38; crachá 112/112; PDFs de certificado + factura verdes; build de produção OK sem gestos de contorno

### v2.162.0 — 2026-11-03 (Lote EA–ED — o CarsaiBot lê páginas reais, links clicam, escalação para humanos)
- [x] **EA — o bot lê as páginas REAIS**: uma pergunta sobre termos/privacidade/sobre/virar formador/suporte/apps é mapeada para a página institucional e o texto EXACTO que a página renderiza (a mesma fonte `site_settings`) entra no system prompt com ordens de dizer ONDE clicar e fechar com um link `[Clique aqui](URL)`; detecção de intenção ×8 idiomas, sem acentos e à prova de falsos positivos («sobre o meu curso» já não dispara), cache de 10 minutos, funciona mesmo sem o índice de conhecimento construído
- [x] **EB — a lista de ficheiros da base de conhecimento finalmente lista os anexos**: o GET fazia `select` só de `course_id, emb_model`, o filtro `source='file'`/`file_name` nunca encontrava nada e `files` voltava sempre vazio — os botões de remover existiam desde a v2.18 sem nada para remover; o select agora traz os dois campos (e o `pages_chunks` também conta certo)
- [x] **EC — links clicáveis, o padrão Markdown**: regra de LINKS obrigatória no system prompt dos DOIS canais (widget do site + Discord) — toda a menção a página/curso/trilha/publicação/recurso vira um `[Clique aqui](URL)` completo com o domínio real, nunca um `/caminho` solto, nunca localhost, nunca URLs inventados; o widget renderiza-os como âncoras laranja que abrem num novo separador
- [x] **ED — escalação para admin/suporte**: as DUAS coisas foram construídas — a pergunta pedindo um humano (×8 idiomas, acentos opcionais, frases de frustração incluídas) ou uma resposta que admite não conseguir disparam (1) um sino in-app para cada administrador com a pergunta + rota a ligar à área de tickets e (2) o e-mail brandido PT de suporte (quem/onde/quando/o quê), enquanto o bot responde com a entrega empática e os passos do ticket; limitado a 1 alerta/30 min por utilizador, import dinâmico para nunca bloquear nem partir o chat, corre no widget e no Discord
- [x] **Quality** — novo `test-chatbot-engine.mjs` com **38 verificações** (escalação ×8 idiomas incl. escrita sem acentos e a armadilha do artigo em «falar com o suporte», falsos positivos como «quero falar com o instrutor», varredura de respostas de entrega, textos de orientação, leitura de páginas com settings simuladas + cache + intenções negativas); tsc 0; eslint limpo nos ficheiros tocados; i18n 0 em falta (sem chaves novas); mail-basic 1.289; deep-links 23/23; PDFs de certificado + factura + crachá verdes; build de produção OK (os legados untracked `src/app/page.tsx` + `src/app/sitemap.ts` têm de sair do caminho durante builds locais com Next 16/Turbopack — restaurados depois, o Vercel nunca os vê)

### v2.161.0 — 2026-11-02 (Lote DV–DZ — aulas ao vivo independentes, push sempre activo, notificações importantes, passe de design)
- [x] **DV — as aulas ao vivo SAEM da lista de aulas, acesso independente**: o currículo do classroom, a progressão sequencial, anterior/próxima, o drip, o progresso por módulo e os portões de testes contam SÓ aulas normais — uma live agendada nunca mais bloqueia os 100% nem o teste final; a live continua a abrir DIRECTAMENTE quando navegada da página Ao vivo (o desbloqueio por deep link deixa de a expulsar), o lateral ganha um atalho «Ao vivo» (empilhado, com o nº de lives agendadas) que leva à página independente (contagem decrescente + Google Calendar + sala Jitsi), e o recálculo de progresso no SERVIDOR exclui lives do total — sem isso os 100% eram inatingíveis em cursos com lives
- [x] **DW — as notificações push ficam SEMPRE ACTIVAS**: o fan-out no servidor (`sendPushAll`) deixa de ler qualquer preferência — todos os dispositivos registados recebem push (eventos multicanal, digests, lembretes, envio do admin, anúncios de versão); o interruptor «Push» nas Definições virou uma linha fixa «Sempre activas» (a preferência de e-mail continua como estava); o cartão de push do perfil subscreve o dispositivo AUTOMATICAMENTE (sem botão, sem «desactivar» — o aviso único do navegador é do sistema, não da plataforma) e mostra um estado honesto quando o navegador bloqueia
- [x] **DY — notificações importantes para e-mail E Discord**: agendar uma AULA AO VIVO passa a enviar e-mail a todos os inscritos no curso, no idioma de cada um («aula ao vivo agendada» com curso, título e data — insert ou mudança de data, re-gravações nunca re-enviam, respeita o «E-mail de notificações», tecto de 300) E publica o anúncio no Discord («Aula ao vivo agendada» com curso + data, só cursos publicados, novo interruptor «Lives agendadas» em Definições → Discord, LIGADO por omissão em instalações novas); o certificado de TRILHA emitido passa a ter o e-mail brandido que os de curso têm desde o início
- [x] **DX — passe de design/responsividade/botões/animações**: em ecrãs de toque (pointer: coarse) botões, campos, selectores e textareas ganham o mínimo de 44px de alvo táctil (desktop intocado); os cartões do catálogo de cursos entram com o mesmo reveal animado + stagger da home (o lote do «carregar mais» anima ao chegar)
- [x] **DZ — links antigos resgatados**: os links partilhados entre a v2.157 e a v2.160 apontavam para o prefixo morto `/n<slug>`; a página 404 passa a redireccionar essa forma exacta para o post certo (`/nbem-vindo` → `/post/bem-vindo`) — todos os links já espalhados no mundo começam a funcionar
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); auditoria i18n 0 em falta (5 chaves novas ×8); `test-mail-basic` cresceu para **1.289 verificações** (os 2 eventos novos ×8 com paridade, variáveis e placeholders); deep-links 23/23; PDFs de cert + factura + crachás verdes; build OK

### v2.160.0 — 2026-10-31 (Lote DU — os links partilhados levam a rota e a origem reais)
- [x] **DU — o link partilhado é o link VERDADEIRO** (o relato: «se o link verdadeiro é /post/bem-vindo, o link partilhado fica /nbem-vindo e via app vira https://localhost/nbem-vindo»): duas falhas numa linha só — a partilha de posts construía `/n<slug>` (prefixo de rota antiga, que não leva a lado nenhum; o `mainEntityOfPage` do JSON-LD do post apontava para o mesmo endereço morto) e TODOS os URLs partilhados usavam `window.location.origin`, que dentro da WebView (Android Capacitor / Electron) é `localhost`, não a produção. A correcção é o `siteOrigin()` no `app-shell.ts` — bundle da app → base da API de produção, dev local → produção, site real → a origem actual, SSR → `NEXT_PUBLIC_SITE_URL` — e TODOS os pontos de partilha/QR passam por ele: partilha de post + JSON-LD do post (`/post/<slug>`), partilha de curso (`/c/<slug>`), partilha de certificado + o QR dos «meus certificados» + os QR das páginas imprimíveis + os QR das pré-visualizações de PDF (curso e trilha), o gerador web de PDFs (`cert-download`), a partilha da carteirinha + o seu QR (`/u/<handle>`), a pré-visualização de desenhos de certificado e o endpoint de interacções do Discord mostrado nas definições de admin; o ramo OAuth da web fica como estava (a origem dele é o próprio site; a app tem o fluxo próprio de InAppBrowser)
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados (o único aviso é o `location.assign` do OAuth pré-existente, intocado); i18n intocado (nenhuma cadeia nova); build OK

### v2.159.0 — 2026-10-31 (Lote DK–DT — notificações: e-mails para acções específicas + fim das duplicações + notícias no Discord)
- [x] **DK — quem convida recebe o e-mail «convite aceite»** — os +50 pontos chegavam com o sino mas nunca por e-mail; `notifyReferralBonus` dispara da rota de registo logo depois do bónus, brandido no idioma do convidante (quem entrou, +50, link para as referências), silencioso sem SMTP, nunca bloqueia o registo
- [x] **DL — o formador recebe a dúvida nova do aluno** — `lesson_qa:insert` envia e-mail ao formador do curso (quem perguntou, curso, link para a aula); o sino existia desde a v2.50, o e-mail era a metade que faltava; perguntas do próprio formador saltam
- [x] **DM — o aluno recebe o trabalho avaliado com a nota** — e-mail brandido com título + nota + link na transição de avaliação (re-gravações nunca reenviam), substituindo a cópia genérica do fan-out
- [x] **DN — o dono da instituição recebe o pedido de adesão** — insert pendente em `institution_members` envia e-mail ao dono (candidato, instituição, link para a gestão de membros); o sino existia, o e-mail agora acompanha-o
- [x] **DO — o FIM dos e-mails de notificação duplicados** — ~uma dúzia de eventos entregava DOIS e-mails à mesma pessoa (o brandido + a cópia genérica do sino): inscrições, certificados, mensagens, saques, trabalhos avaliados, KYC, membros de instituição, materiais, compras, anúncios, parcerias, equipa e trilhas; as tabelas com e-mail brandido próprio ficam de fora do fan-out genérico — UM e-mail por evento, sino + push como estavam
- [x] **DP — os e-mails de notificação respeitam o «E-mail de notificações» (preferência)** — a preferência da v2.136 passa a governar também os e-mails brandidos por evento (as 40 buscas de contacto no `notifyDataEvent` passam por `getNotifContact`); recuperar palavra-passe e boas-vindas chegam sempre
- [x] **DQ — o Discord anuncia trilhas publicadas** — a família pública cresce (regra v2.101 mantida): a transição para `published` publica o embed (descrição, nº de cursos, nível, nota de ordem sequencial) com interruptor em Definições → Discord ×8, LIGADO por omissão em instalações novas
- [x] **DR — o Discord anuncia materiais da loja** — a transição para `approved` publica a novidade (título, descrição, preço/grátis, tipo) com o seu interruptor ×8, LIGADO por omissão em instalações novas
- [x] **DS — o digest semanal conta os cursos publicados na semana** — `weekCourses` entra no embed do Discord E no e-mail semanal da equipa
- [x] **DT — `/lms trilhas` + `/lms materiais`** — dois novos subcomandos públicos do bot (últimas 5 trilhas publicadas / últimos 5 materiais aprovados), embed de ajuda + passo 6 do guia actualizados ×8, apanhados automaticamente pelo endpoint de interacções
- [x] **Qualidade** — novo `test-mail-basic` (1.193 verificações: paridade de chaves ×8, campos não vazios, consistência de placeholders, variáveis dos eventos novos, chavetas partidas); auditoria i18n 0 em falta (4 chaves ×8 + step6 reescrito ×8); tsc 0; eslint limpo nos ficheiros tocados; PDFs cert + factura passam; build OK

### v2.158.0 — 2026-10-30 (Lote CZ–DJ)
- [x] **CZ — links https partilhados abrem a app NA PÁGINA certa** — o `parseDeepLink` só aceitava os esquemas `carsailms://` e rejeitava a origem de produção, pelo que um link aberto na app (`appUrlOpen`/`getLaunchUrl`) dava null e caía no início (o relato do utilizador); o URL de produção converte-se agora na rota interna (pathname + query, fallback aninhado `?link=`), origens fora da allow-list fechada continuam rejeitadas, o arranque frio navega com `replace` (o voltar nativo cai no início em vez de reproduzir o link); 23 verificações no `scripts/test-deep-links.mjs`
- [x] **DA — Android App Links verificados** — `/.well-known/assetlinks.json` serve a impressão digital SHA-256 extraída do APK assinado publicado (keystore estável nos segredos do hub, válido até 2053) e o intent-filter https passa a `autoVerify="true"` no `cap-android-patch.mjs` — o Android abre links de `carsailms.vercel.app` directamente na app, sem chooser
- [x] **DB — chunks preguiçosos por área** — a raiz da app importava ~29k linhas de vistas eager (admin 5,7k, student, instructor, organização, parceiro…); aterragem/auth públicas + manutenção ficam eager, cada área vira um chunk `React.lazy` atrás de um único fallback `<Loading/>` em Suspense, e as constantes das barras laterais mudaram para o módulo leve `views/nav-config.tsx` (importá-las dos ficheiros de vistas puxava a área inteira)
- [x] **DJ — dicionários por idioma (o maior)** — as 8 línguas (~1,7 MB) entravam no JS inicial de todas as páginas; agora só o PT é eager, as outras 7 carregam a pedido via chunks por idioma com registo vivo + re-render, as páginas do servidor mantêm o agregador completo para SSR, os boundaries error/not-found da raiz leem o registo vivo e caem no PT; o arranque cedo corre dentro de um callback (uma chamada `import()` nua ao nível do módulo fazia o Turbopack emitir os chunks como scripts de first-load) — **JS inicial 3,18 → 1,72 MB (−46%)**, medido no HTML servido
- [x] **DC — a folha de fontes das 11 famílias deixa de bloquear o primeiro paint** — preload + troca `media="print"` → `all` ao chegar, fallback `<noscript>`
- [x] **DD — trabalho de arranque não-crítico ocioso** — registo do push nativo (FCM) e cosméticos via `requestIdleCallback` (fallback 1,5 s); os handlers de deep links continuam cedo
- [x] **DE — pollers de 30 s saltam ticks com a página escondida** — guarda `document.hidden` nos pollers de notificações do header e das áreas (bateria + dados)
- [x] **DF — failsafe do overlay de arranque** — tecto de 10 s faz o fade-out do overlay de ecrã inteiro mesmo sem resposta da BD; a UI segue reactiva
- [x] **DG — cache de leitura no `api.view`** — pedidos idênticos dentro de 8 s partilham a mesma promessa (dedupe in-flight incluído); qualquer mutação ou troca de sessão limpa; erros nunca em cache
- [x] **DH — fontes do Google cache-first no service worker** — cache própria `carsai-fonts-v1` para o CSS + woff2 (2.ª visita instantânea, texto offline), limpa na activação
- [x] **DI — Modo leve** — interruptor no diálogo de aparência que desliga as animações pesadas em toda a plataforma (cena three.js sai ao vivo, transições CSS colapsam, spinners continuam), aplicado pelo theme-init antes do primeiro paint, guardado no dispositivo, traduzido ×8
- [x] **Qualidade** — `test-deep-links` 23/23; PDF de certificados + facturas passam; PDF de crachás 112/112; auditoria i18n 0 em falta (4 chaves novas ×8; o script conhece os módulos por idioma); tsc 0; eslint limpo nos ficheiros tocados; build OK com o bundle medido antes/depois

### v2.157.0 — 2026-10-30 (Lote CP–CY)
- [x] **CP — o badge «Recomendado» deixa de esmagar o cabeçalho da página de download** — o badge comprido tinha `shrink-0 nowrap` enquanto o bloco do nome/versão encolhia livremente; com o badge presente, o texto colapsava para um carácter por linha (o relatório exacto do utilizador); etiqueta compacta ×8 (frase completa como tooltip), fila com `flex-wrap` e largura mínima no bloco de texto — o badge desce para a sua própria linha em vez de esmagar qualquer coisa
- [x] **CQ — tempo de leitura estimado no blog** — palavras ÷ 200 (mínimo 1), etiquetas removidas, mostrado nos cartões e no cabeçalho do post
- [x] **CR — partilhar o post (WhatsApp primeiro)** — Web Share API nos telefones; o desktop copia o link e abre o WhatsApp Web com a mensagem traduzida; o mesmo padrão da partilha de cursos/certificados
- [x] **CS — link «saltar para o conteúdo»** — primeiro elemento focável de todas as shells, traduzido ×8, salta para `#carsai-main`
- [x] **CT — botão «Copiar código» nos blocos `<pre>` dos posts** — cópia por clone (o botão fica de fora), flash «Copiado», posicionamento lógico para RTL
- [x] **CU — imagens abaixo da dobra em lazy** — `loading="lazy"` + `decoding="async"` nas grelhas `CourseThumb` e `B64Image`; acima da dobra continua eager (LCP intacto)
- [x] **CV — o catálogo lembra pesquisa, nível e ordenação** — restauro por localStorage + botão «Limpar filtros» sempre que algo está activo (a categoria continua no URL)
- [x] **CW — datas relativas com etiquetas `<time>`** — «há 3 d» até 30 dias nos cartões, no cabeçalho do post e nos comentários; data absoluta ao pairar/depois; `dateTime` legível pelas máquinas
- [x] **CX — navegação por setas nas tabs de download** — padrão WAI-ARIA: ←/→ (consciente do RTL), Home/End, `tabIndex` rotativo
- [x] **CY — JSON-LD Article nas páginas de posts** — bloco schema.org injectado enquanto o post está aberto, removido ao mudar de rota; dados estruturados à prova de SPA

### v2.156.0 — 2026-10-30 (Lote CB–CO)
- [x] **CB — A forma ondulada do limite do rodapé volta** — o «tire pequenas ondulações» foi executado a mais e a onda inteira morreu; UMA onda suave e ESTÁTICA (recorte da cor da página, SVG só com fill — sem animação, sem dentes, sem camada laranja) coroa de novo o rodapé escuro; as pequenas ondulações animadas continuam fora
- [x] **CC — Animações decorativas pesadas só no DESKTOP** — os loops infinitos (bolhas, flutuações, pulo, giro, respiração, wiggle) param abaixo de 1024px e o parallax do herói deixa de ouvir o scroll no telemóvel (transformações limpas ao vivo); as animações leves correm em todo o lado; a marca deslizante vira fila com rolagem no mobile (gancho `data-marquee`)
- [x] **CD — Cena interactiva em three.js no herói (desktop)** — um enxame flutuante de primitivas nas cores da marca que reage ao ponteiro (o grupo vira, as formas inclinam-se), carregado por IMPORT DINÂMICO decidido por `matchMedia('(min-width: 1024px)')` para o bundle do telemóvel nunca baixar o three.js; renderer alfa, DPR ≤1,75, só geometrias primitivas, pausa por IntersectionObserver + visibilidade, frame estático com reduced-motion, dispose completo no unmount
- [x] **CF — Pesquisa dentro das dúvidas da aula** — filtro sem acentos sobre pergunta/resposta/autor nos painéis com >3 perguntas, contador «encontradas/total» e estado vazio honesto
- [x] **CG — Adicionar o certificado ao LinkedIn** — botão empilhado em cada cartão d'«Os meus certificados» que abre o formulário de certificação do LinkedIn pré-preenchido (título, organização, `/verify/<serial>`, mês/ano de emissão)
- [x] **CH — Partilhar o curso, WhatsApp primeiro** — botão empilhado na página do curso: Web Share API nos telefones, copiar + WhatsApp Web com mensagem traduzida no desktop; cancelamentos silenciosos
- [x] **CI — «As minhas notas», o boletim do próprio estudante** — nova página + entrada na navegação com o MELHOR resultado por teste agrupado por curso (etiquetas de tipo, mínimo para passar, tentativas, último envio, estado aprovado, «Continuar a aprender» por curso); sustentada pela nova vista `my_grades` (melhor score + tentativas de `quiz_attempts` 'graded')
- [x] **CJ — Aviso global escrito pelo admin** — editor nas Configurações (mensagem + prazo opcional «mostrar até»); o aviso encabeça todas as páginas públicas e áreas autenticadas, o fecho fica guardado por mensagem no localStorage, mensagens expiradas nunca aparecem; SSR-safe
- [x] **CK — Folha imprimível dos testes com chave de correcção** — o editor de testes imprime o seu estado ACTUAL: perguntas numeradas, opções A–D, linhas pontilhadas de resposta, campos nome/turma/data e a chave de correcção em secção própria com quebra de página
- [x] **CL — Chaves i18n das notas renomeadas `gr.*` → `mg.*`** — as cadeias novas das notas colidiam com o namespace dos grupos de estudo (`gr.title`/`gr.empty` desde a v2.55; o último-duplicado-vence partiria a página dos grupos e o TS1117 ×16 partia o build); renomeadas nos 3 dicionários ×8 idiomas e na página
- [x] **CM — O changelog INTEIRO reescrito por componentes** — 160 versões ×2 idiomas: cada entrada abre com o componente em negrito (`**certificados:** …`) nas categorias Added/Changed/Removed/Fixed/Security/Quality; subtítulos antigos heterogéneos normalizados, prefixos `feat:`/`fix:`/`chore:` removidos, o cabeçalho duplicado da v2.30.0 corrigido e a nota de Formato documenta a nova convenção de commits (`tipo(escopo)` = COMPONENTE, nunca a versão); a retro-etiquetagem usou um mapa de 30 componentes
- [x] **CN+CO — Página de download em tabs com versões anteriores** — os 3 cartões lado a lado viraram uma barra de tabs (Android/Windows/Linux, ponto do recomendado) + um painel por tab: versão actual, downloads empilhados, nota «Como instalar» e uma secção de **Versões anteriores** (últimas 5 releases com ficheiro dessa plataforma, versão+data+tamanho, botões empilhados); `/api/app-version` devolve agora `releases` (últimas 8 releases do hub, assets classificados por tipo, cache de 5 min, vazio em falha) e `/api/app-download` aceita `&tag=vX.Y.Z` (validação estrita, asset resolvido dentro da release pelo classificador de nomes do hub)

### v2.155.0 — 2026-10-30 (Lote CA)
- [x] **Campo de código de referência no registo** — a criação de conta ganha um campo opcional de «Código de referência» abaixo da palavra-passe (empilhado, como sempre): o convite agora pode ser ESCRITO à mão (`CRS-XXXXXX`, maiúsculas automáticas, caracteres inválidos filtrados) quando o amigo o dita ao telefone ou no WhatsApp em vez de partilhar o link, e chega pré-preenchido quando o visitante entra por um link de convite; um debounce de 600 ms valida ao vivo — verde «Convite aplicado: Ana» com o primeiro nome de quem convida, ou um âmbar calmo «Código não encontrado — confirme com quem o partilhou»; regras de bónus intactas (+50 convidante / +20 novo aluno); sustentado pela nova acção `check-ref` em `/api/auth` com limite de frequência (12 pedidos/min/IP, responde só «existe? + primeiro nome», try/catch para um schema antigo nunca partir o registo); i18n ×8 (`au.refField`, `au.refHint`, `au.refChecking`, `au.refBad`)

### v2.154.0 — 2026-10-30 (Lote BX–BZ)
- [x] **Painel «Alunos que precisam de atenção» para o formador** — a página de Alunos realça acima da tabela os alunos em risco real de abandono, calculado SÓ com sinais reais: «Nunca começou» (inscrito há ≥14 dias, 0 aulas concluídas), «Parou» (sem aula concluída há ≥21 dias) e «Devagar» (há ≥7 dias inscrito, progresso <25%); a nova vista `instructor_at_risk` cruza matrículas activas com `lesson_progress` (a última conclusão = última actividade, nada é assumido), ordena por gravidade e limita a 50; cada linha traz etiqueta de risco com cor própria, contador de dias sem actividade e um botão «Mensagem» que abre o chat do formador com a conversa pronta — o texto é sempre do formador
- [x] **Partilhar o certificado, WhatsApp primeiro** — cada cartão dos «Os meus certificados» ganha um botão Partilhar EMPILHADO: a Web Share API abre a folha nativa nos telefones (o WhatsApp está logo ali), no computador o link é copiado e o WhatsApp Web abre com a mensagem pronta (`wa.me`); o texto traduzido (×8) leva o link público de verificação `/verify/<serial>` — quem recebe confirma o certificado
- [x] **Exportação CSV dos alunos** — um botão «Exportar CSV» abaixo do título exporta as linhas do ecrã (nome, e-mail, curso, progresso, estado, data de inscrição) no formato BOM + `;` amigo do Excel usado em toda a plataforma

### v2.153.0 — 2026-10-30 (Lote BU–BW)
- [x] **Descrições de categoria** — o formulário de gestão de categorias só tinha o NOME enquanto a listagem lia `c.description` (um campo que ninguém conseguia escrever); o formulário ganha uma descrição opcional (≤500 caracteres) que passa no payload de insert/update, e o catálogo público de cursos mostra a descrição da categoria activa como legenda sob os filtros sempre que essa categoria é escolhida
- [x] **Essenciais apanhados de projectos públicos do GitHub** — pesquisado o ecossistema público de LMS/ferramentas (Open edX, Moodle, exemplos oficiais do Next.js, zxcvbn do Dropbox) e portados três essenciais sem dependências: (a) as PÁGINAS DE ERRO oficiais do Next.js na raiz — um 404 com a marca e botões empilhados «Voltar ao início» / «Ver cursos», uma barreira de erro com «Tentar de novo» (`reset()`) + digest para o suporte, e um global-error mínimo bilingue que desenha o próprio html/body — todas a ler o idioma do visitante de `carsai_lang` ×8 sem o provider; (b) um MEDIDOR DE FORÇA DA PALAVRA-PASSE inspirado no zxcvbn no registo (`src/lib/pwd-strength.ts` — barra de 4 segmentos com cor, rótulo traduzido ×8, pistas de melhoria, lista de senhas comuns com tops de fugas + palpites específicos de Moçambique); (c) o padrão «UPLOAD USERS» do Moodle — importação de CSV na página de Utilizadores do admin («Importar CSV» empilhado abaixo de «Exportar CSV», descarregar modelo, ficheiro ou colar, nova rota `/api/admin-import-users` só-admins que cria o utilizador de auth + perfil com palavra-passe temporária enviada por e-mail, duplicatas marcadas «Já existiam», resultado linha a linha + resumo, campos entre aspas, detecção de `;`/`,`, limite de frequência, ≤200 linhas)
- [x] **Histórico profissional (conventional commits + Keep a Changelog)** — os commits seguem `tipo(escopo): resumo` (feat / fix / refactor / perf / docs / test / build / ci / chore, o escopo costuma ser a versão); os dois changelogs abrem com a nota de formato e as entradas usam as categorias **Added / Changed / Removed / Fixed / Quality** (a v2.152 reformatada como vitrine — entradas anteriores mantêm o formato narrativo); o novo CONTRIBUTING.md documenta as duas convenções bilinguamente mais as regras de sempre (i18n ×8, botões empilhados, suíte de validação)

### v2.152.0 — 2026-10-30 (Lote BS–BT)
- [x] **O VERSO do noturno entra no PDF do crachá** — em layout card a descarga do noturno sai com 2 páginas por membro (frente + verso), espelhando o verso do HTML: banda laranja, «Emitido»/«Membro desde» + data, N.º, as três notas de uso numeradas (quebra manual via `wrapTxt`) e contacto no rodapé; a folha A4 continua só-frente e os outros modelos mantêm 1 página
- [x] **Escolher QUEM vai para a folha de crachás** — o diálogo dos crachás ganha selecção de membros para a folha A4 e a impressão: um quadrado por cartão, contador ao vivo «N / M · selecionados» e botões empilhados «Selecionar todos» / «Limpar»; todos por omissão, e a folha/impressão levam SÓ os escolhidos (os fora da selecção esmaecem e a regra `print-hide` mantém-nos fora do papel; o quadrado nunca sai na impressão)
- [x] **Ondas do rodapé removidas** — as ondas decorativas do topo do rodapé público (recorte da cor da página + camada laranja animada) saíram; o rodapé começa liso e os keyframes órfãos `carsai-wave-x` saíram do CSS

### v2.151.0 — 2026-10-30 (Lote BR)
- [x] **A descarga de UM crachá É o crachá** — novo `layout: 'card'` no gerador PDF: a página é o próprio cartão (54×85 mm) sem cabeçalho de folha, sem data de geração e sem número de página — «só o crachá»; a grelha A4 3×3 mantém-se na folha imprimível da Equipa
- [x] **Um logótipo em todos os modelos** — azul (era uma pílula decorativa), coral (era uma caixa «C» cravada) e quartz (era só texto) desenham agora o logótipo da marca no HTML e no PDF; logótipos passaram a object-contain (fim do corte em logótipos largos)
- [x] **Modelos sem nome voltaram a ter nome** — `set.id_coral` e `set.cd_maputo` (o desenho POR OMISSÃO dos certificados!) adicionadas ×8 idiomas; os dois selectores mostram nomes traduzidos para todos os desenhos
- [x] **Validade removida dos crachás** — a linha imprimia «20261» (bug de concatenação string+número); por escolha do produto o crachá é vitalício enquanto a conta existir; o verso do noturno mostra a data de emissão/«membro desde» no lugar

### v2.129.0 — 2026-10-20
- [x] **ROADMAP a zero** — revisão completa das pendências: itens entregues marcados como feitos com evidência (Linux AppImage/deb; «Reportar»/denúncias de anúncios), moderação IA do Q&A e importação de sílabas com IA creditadas à v2.90.0, checklist operacional da era v2.51–2.62 encerrada (deploy automático em produção, schema reparado, builds android/desktop via hub) e ideias dependentes de terceiros movidas para «Fila futura» sem caixas abertas
- [x] **Dependências actualizadas na faixa semver** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 e eslint 10.13.0 — os majors conhecidos continuam ignorados com motivo registado (Capacitor 8, lucide-react 1.x, recharts 3, react-day-picker 10, react-resizable-panels 4, TypeScript 7; ver dependabot.yml)
- [x] **Prisma removido (código morto)** — src/lib/db.ts e prisma/ não tinham NENHUM importador (o projeto usa Supabase + PostgreSQL directo via db-url); saíram @prisma/client, o CLI prisma, o postinstall «prisma generate», os scripts db:*, o passo do CI e as entradas do dependabot/labeler — instalação mais leve e fim do risco «prisma 7 quebra o generate»


### v2.123.0 — 2026-10-19
- **Feito** — ferramenta de BD: orientação do SESSION POOLER (e fallback automático à Management API) quando o host directo só-IPv6 não responde; botão «Copiar SQL do exec_sql» como bootstrap sem ligação postgres; pesquisa em colunas jsonb por varredura (fim do erro `jsonb ~~* unknown`); gerador de palavras-passe volta a gerar; README (EN+PT) reescrito para visitantes e changelogs factuais; log de trabalho interno fora do repositório.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.122.0 — 2026-10-19
- **Feito** — página de download com botão «Voltar ao início» (RTL-aware) + link home no rodapé e logo transparente novo (`/brand/logo.png`); micro-animações nos primitivos (botões levantam/encolhem, cartões elevam com sombra, inputs acendem o contorno — tudo com `prefers-reduced-motion`); moldura do certificado repaginada: moldura TRIPLA com anel dourado pontilhado, rosetas de canto, setas duplas e losangos nos meios das margens (PDF + cartão HTML em paridade).
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.121.0 — 2026-10-18
- **Feito** — connection strings com caracteres especiais (`#` `@` espaços `%` solto) normalizadas antes do `pg` — Reparar schema, editor SQL e wizard deixam de dar «Invalid URL»; botão «Reparar schema» sem «v2.34» cravado (a versão real aplicada aparece no relatório); relatório de reparação confirma `exec_sql` ✓/✗; /tools volta ao topo ao abrir/fechar ferramenta.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.120.0 — 2026-10-18
- **Feito** — OG dinâmico em toda a SPA (cursos/posts/trilhas/perfis/fórum com thumbnail e descrição reais; áreas autenticadas com título próprio + noindex; download com metadata); revogação de matrícula notifica o estudante in-app; hub público de releases `carsaimz/carsailms-app` — assets + CHANGELOG por versão nas releases, workflow auto-construtor (2 h + manual) resolve a quota do Actions do repo privado.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.119.0 — 2026-10-18
- **Feito** — revogar matrícula (admin/formador do curso) com limpeza TOTAL do progresso do aluno no curso (dúvidas, anotações, testes, trabalhos, certificado — tudo); ícones oficiais Android/Windows/Tux com cores de marca na página de download; responsividade global (overflow, badges, botões, selects, cards, dialogs, janelas de ads).
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.118.0 — 2026-10-17
- **Feito** — avaliações privadas por formador: selector de curso no criador de testes (formador = cursos dele; admin = todos, atribuindo ao instrutor), privacidade no servidor (select de quizzes restrito a cursos próprios ∪ inscritos), banco de perguntas partilhado para reutilização (apagar só o autor) e fix do update ao mover teste de curso.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.117.0 — 2026-10-17
- **Feito** — tipos de teste (exercício da aula / periódico com desbloqueio por aula / final com curso 100%) com secção «Avaliações do curso» no player; duração dos trabalhos (`opens_at` → prazo, inactivo fora da janela no cliente e no servidor); verificação automática de actualizações nas apps (ao abrir + cada 30 min, diálogo + toast) com download DENTRO do app (Electron guarda em Downloads; Android via DownloadManager) e fallback web.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.116.3 — 2026-10-13
- **Feito** — página de manutenção com título próprio «Em manutenção» (chaves i18n `maint.*` — antes colidiam com MATERIAIS `mt.*` e mostravam «Materiais»); motivo do certificado ESCOLHIDO pelo admin/formador por curso (roadmap): `courses.certificate_motif` + Select com 18 motivos no editor do formador e no admin, paridade PDF↔HTML, schema idempotente.
- **Próximo** — pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA); moderação IA do Q&A.

### v2.116.2 — 2026-10-13
- **Feito** — purga definitiva das partes base64 legado: DELETE em lotes de 20 chaves (o DELETE único de ~480 MB morria no statement_timeout ~8 s do pooler), segundo plano via after(), maxDuration 60, header X-Settings-Purge observável; publicações usam a mesma purga em lotes.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso); repor configurações do site (números/pagamentos/VIP) em Admin → Definições.

### v2.116.1 — 2026-10-13
- **Feito** — cura do «site_settings vazio»: purga REAL das ~480 MB de partes base64 (service_role contorna o RLS que bloqueava o DELETE anónimo — a purga da v2.115 nunca chegou à BD), cura própria no GET /api/settings, SERVICE_ROLE nas publicações, bandeira `installed` protegida do form do admin, db-migrate em modo diagnóstico (anon, só-leitura).
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso); repor configurações do site (números/pagamentos/VIP) em Admin → Definições.

### v2.116.0 — 2026-10-13
- **Feito** — variações de motivo por sub-categoria no certificado: 11 desenhos vectoriais novos (planilha, documento, apresentação, câmera, vídeo, microfone, globo, telemóvel, robô, redes, finanças) escolhidos pela categoria + TÍTULO do curso; paridade PDF ↔ HTML; testes 100/100.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso).

### v2.115.1 — 2026-10-13
- **Feito** — caminho legado base64 das descargas REMOVIDO do código: as descargas usam EXCLUSIVAMENTE os GitHub Release Assets via `/api/app-download` (streaming com token do servidor; tipo não publicado → 404); `site_settings` fica só com metas (~2 KB/tipo) — a purga dos ~480 MB foi confirmada na v2.115 (1.444 bytes / 65 chaves).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.115.0 — 2026-10-11
- **Feito** — BD enxuta: ficheiros da app movidos para GitHub Release Assets (meta-only na BD, /api/app-download em streaming com token do servidor, guarda 600 KB nas escritas de site_settings, db-migrate para purgar as partes base64 ~480 MB); config local public/app-config.json (Firebase/Supabase públicos por design, gerado no build, arranque offline na app).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.114.0 — 2026-10-11
- **Feito** — CTA «baixar aplicativo» só no site (botão no herói + secção com Android/Windows/Linux → /download-app; escondido dentro das apps via isWebsite); push NATIVO FCM na app Android (plugin, registo de token com retry, tap→navegação validada, google-services.json via segredo GOOGLE_SERVICES_JSON); 3 fixes react-hooks v7 (OAuth/pagamento); limpeza de ficheiros não rastreados alheios.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.113.0 — 2026-10-11
- **Feito** — anúncios 100% responsivos (imagens/GIF/vídeo escalados, JS/HTML em hosts com max-width !important, iframes 16:9, intersticial rolável); /download-app com TODOS os tipos (APK release + beta ex-debug, Windows instalável + portátil, Linux AppImage + .deb), descarga SEMPRE por clique (fim da auto-descarga, só selo «recomendado»), app-version com 6 tipos, workflows publicam os pares completos.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.112.0 — 2026-10-10
- **Feito** — herói com frases COMPLETAS a rodar (h.phrases ×8, fim do «Learn skills that online»); herói em ecrã inteiro (100svh/vh) centrado, com logótipo grande a flutuar à direita no desktop; aulas texto/HTML responsivas (larguras inline vencidas, embeds 16:9, código que quebra linhas, listas adaptáveis, margem mobile); fix PasswordTool (sem ref em render).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.111.0 — 2026-10-09
- **Feito** — modo manutenção completo (página com contagem decrescente, duração rápida/personalizada, mensagem própria, login só para admin, retorno automático ao expirar); +3 ferramentas (palavras-passe, contador de texto, conversor de unidades — 10 no total); gráficos com selector de tipo (área/linha/barras/pizza) nas analíticas; bolhas flutuantes no fundo + onda no rodapé + respirar/mexer nos ícones + voltar ao topo; ícone SEMPRE em cima do título (SectionTitle/ferramentas/vazios); cartões mais responsivos (badges truncados, flex-wrap, min-w-0).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.110.1 — 2026-10-09
- **Feito** — header público desktop enxuto: 14 botões → 5 essenciais + menu «Mais» (9 páginas restantes com ícones, activo destacado); nada removido — tudo continua na sidebar pública; nova chave `n.more` ×8 idiomas.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.110.0 — 2026-10-08
- **Feito** — página de descarga com botões categorizados Android/Windows/Linux (release apenas no Android; auto-descarga pelo sistema do visitante; ×8 idiomas); build release do Android assinado de facto (CARSAI_SIGNING + cp robusto — fim do «cp: cannot stat»); Windows (Setup.exe) e Linux (AppImage) publicados na plataforma a cada push (partes base64 ×kind) e expostos em /api/app-version; animações SEMPRE visíveis (guards reduced-motion removidos — o Android reportava reduce) + novas entradas/saídas: surgir, pular, girar e máquina de escrever (escrever/apagar) no texto destacado com fonte a mudar a cada ⅓ s na pausa.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.109.0 — 2026-10-08
- **Feito** — download do APK reparado (base64 tolerante a padding em falta + partes múltiplas de 4 + canonicalização no servidor — fim do «Failed to execute 'atob'»); animações 2× mais lentas (transições 0,4 s, reveal 0,72 s, flutuação 9 s, parallax a metade); idiomas em dropdown com bandeiras SVG próprias (sidebar pública, áreas e configurações — fim do globo 🌍); texto destacado do herói troca de fonte a cada ⅓ s (12 fontes da plataforma); 55 imagens não usadas removidas (res/ Cordova, assets/ capacitor-assets, www/, SVGs antigos, artefactos .qa-*).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.108.0 — 2026-10-08
- **Feito** — movimentos mais rápidos (páginas 0,2 s, reveal 0,36 s, float 4,5 s, parallax ×1,6); campo descrição da aula; 14 eventos novos de notificação (instituições, docência, parcerias, patrocínios, aprendizado); app com on-resume (alwaysRetainTaskState + última rota restaurada) e sessão offline-first (perfil 30 dias em localStorage); intersticial fecha SÓ no ✕ e passa a ritmar-se a cada 10 páginas (visitante) / 15 (sessão); limite VIP lido do benefício `prem_quota_courses`.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.107.0 — 2026-10-07
- **Feito** — sem scroll horizontal (`overflow-x: clip` + grelhas `min-w-0` + SelectTrigger `w-full`); textos no idioma errado corrigidos (5 valores + 2 homóglifos; varredura = 0); LIMITE VIP aplicado a TODOS os VIPs no servidor e no cliente (sem grant = 1 inscrição directa; cartão/checkout respeitam o limite); responsividade do Meus Pagamentos; parallax com movimento lateral (`data-parallax-x`); README ×2 actualizado.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.106.0 — 2026-10-07
- **Feito** — transições entre páginas (contentor `key={rota}` + `.carsai-page-in`, só GPU) em todo o site; parallax suave no herói (4 camadas a velocidades diferentes, rAF passivo, sem re-render, reduced-motion desliga); README EN+PT reescritos por completo (Capacitor, auto-actualizador, 15 workflows, 2.682 chaves — retirado Cordova/«1430 keys»/v2.25); REGRA PERMANENTE: README actualizado em toda a release.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.105.0 — 2026-10-07
- **Feito** — badge do herói removido; animações de scroll em direções diferentes (rápidas — só GPU); herói com desenhos e ícones espalhados; certificado com medalhões pequenos nos guilhochés + rabiscos; chave `h.badge` removida ×8.
- **Próximo** — transições entre páginas; parallax suave no herói; mais variações de motivos.

### v2.104.0 — 2026-10-07

**Certificado nível 2 + a 1.ª funcionalidade SÓ na app**.

- Fundo rico: pontos suaves + guilhoché lateral + 2 medalhões com o ÍCONE DINÂMICO da categoria (código/megafone/maleta/paleta/monitor; trilha = rota; genérico = louros) — `certMotifFor` partilhado PDF↔HTML, tons claros que nunca atrapalham.
- Textos formais: «Certificamos que … concluiu com aproveitamento o curso …» + fórmula de encerramento «E, para constar aos devidos fins, se lavrou o presente certificado.» (doc-labels ×6, i18n ×8).
- IMPRIMIR só para admin/formador (certificado curso/trilha + factura); estudante baixa e guarda.
- APP: verificação de atualização + download directo do APK (Configurações → rota nova `/api/app-version` → release «latest» do GitHub → browser do sistema).
- Android: build SEMPRE em push→main, APK/AAB anexados à Release (alimento do updater); trigger `branches: ain]` corrigido.
- i18n: +pc.printClosing ×8, +st.up* ×7 ×8, conectores formais — auditoria 2.683 usadas, 0 em falta. Sem schema novo.

### v2.103.0 — 2026-10-06
- Lançado: emissor da factura fixo em «Carsai Academy» (puxava o nome da organização da BD), carimbos circulares nos assets a partir das imagens oficiais (stamp-lms + stamp-carsaimz, sobre as assinaturas de direcão), terceira coluna de assinatura Carsai Mozambique (Formador > Carsai Mozambique > Carsai Academy), ornamentos ricos nos cantos (L + listras + losangos + setas), selo minúsculo no canto superior direito, assinaturas em secção fixa exclusiva no fundo
- Por baixo do capô: stamps-v2103.py (texto em arco, aros, normalização de alfa), varredura i18n completa das chaves dinâmicas (nf.type.message/comment/review/assignment/live, s.archived, lty.multiple_choice/short_answer ×8) + fallback humanizado nos badges (auditoria 0 em falta), testes alargados (coordenadas do selo, chevrons, 3 legendas, emissor da factura)
### v2.102.0 — 2026-10-06
- Lançado: o certificado lê-se como UMA frase — «Certifica-se de que [Estudante] concluiu com sucesso o curso [Curso]»; corpo antigo de duas linhas e «Concede-se a» removidos; a mesma estrutura de frase no cartão HTML de reserva e nos 6 idiomas de documento (ordem alemã respeitada no DE)
- Por baixo do capô: doc-labels certifiesThat/completedCourse/completedPath (×6), caixa do curso desceu 24 pt, i18n 3 chaves ×8 + 3 chaves mortas removidas ×8 (auditoria 0 em falta), teste do PDF alargado com a frase e invariantes de posição
### v2.101.0 — 2026-10-06
- Entregue: páginas do certificado/factura WYSIWYG (a página mostra o próprio PDF descarregado; imprimir = o mesmo ficheiro), certificado moderno (logo acima do nome, cantos em L, caixa do curso destacada, selo vectorial de autenticidade), descargas PEDEN O IDIOMA (6 idiomas de escrita latina, rótulos traduzidos, separador decimal por idioma), Discord reduzido a ANÚNCIOS PÚBLICOS
- Aprovação de curso é notícia pública: anúncio no Discord + fan-out para todos os utilizadores («curso X foi adicionado e aprovado com sucesso»); mensagens individuais de certificado saíram do Discord (a in-app mantém-se)
- Por baixo do capô: doc-labels.ts com pacotes por idioma, selo vectorial sealOps/circlePath (Bézier pos-fixo), geometria da factura intacta (14 invariantes + variante EN), i18n 4 chaves ×8 + 2 valores actualizados (auditoria 0 em falta)
### v2.100.0 — 2026-10-06
- Entregue: identidade da marca em todos os documentos (nome + logo em vez de URL), assinaturas do certificado (formador + direção) com fonte manuscrita, carimbo transparente da plataforma, marca d'água P&B, baixar PDF do certificado directamente com o serial no nome (A4 paisagem, QR vectorial)
- Instruções de autenticação com URL removidas dos documentos (o QR autentica); «Imprimir» mantido como secundário; botões empilhados por decisão de design
- Por baixo do capô: núcleo PDF artesanal partilhado (assembler binário, JPEG directo, transparência /SMask, QR vectorial, TrueType embutido), assets da marca + subset manuscrito, i18n 3 chaves ×8 (auditoria 0 em falta)
### v2.99.0 — 2026-10-06
- Facturas/pagamentos divididos por tipo (inscrição/certificado/premium) com filtro e selos
- PDF da factura: data/DETALHES/PAGO desempilhados + linha «Tipo:»
- Aprovar pagamento de certificado → certificado emitido de imediato
- Emissão manual de certificados (elegíveis = curso concluído, pago ou não)
- Discord notificado com nome do estudante e curso/trilha em cada emissão
- Botões da factura empilhados; chat com Enter = nova linha e input sempre visível

### v2.98.0 — 2026-10-06
- [x] Menu admin: a opção Equipa tem chave própria ad.team (mostrava «Depoimentos» via tm.title)
- [x] A moderação de dúvidas volta a carregar (duplo-embrulho r.data.data da v2.91 corrigido ×3, incl. pódio dos campeões escondido no public/gamification)
- [x] Factura: botão Baixar PDF real (gerador PDF 1.4 sem dependências; app nativa grava no dispositivo)
- [x] A factura imprime correctamente (CSS print restrito a data-print-target; preto sobre branco em tema escuro; limpeza no afterprint em todos)

### v2.97.1 — 2026-10-06
- [x] Workflow do APK: versão sempre do package.json + sanitização X.Y.Z obrigatória + versionCode garantido positivo (o erro «versionCode is set to 0» do Gradle morreu)
- [x] cap-android-patch.mjs nunca escreve versionCode <= 0 — deriva da X.Y.Z ou mantém o 1 do template
- [x] windows-build.yml (os dois jobs): versões hardcoded antigas trocadas pela mesma lógica package.json + sanitização
- [x] 6 cenários de gatilho + 3 cenários de patch verificados localmente; site/PWA intocado
- [x] Cota de artefactos corrigida: 9,7 GB de artefactos antigos purgados, retenção 30→7 dias, workflows auto-limpam >24 h antes de compilar, anexar à release corre antes do upload

### v2.97.0 — 2026-10-06
- [x] Bloco de push (VAPID + gerador + chaves FCM) movido para a aba Firebase — deixou de estar enterrado na Visão geral
- [x] FCM HTTP v1 via JSON de conta de serviço (JWT RS256 no próprio servidor + cache do token OAuth2) — o caminho actual para projectos Firebase novos; chave legada rebaixada a fallback
- [x] Estado do push conta VAPID / conta de serviço / chave legada; lista SENSITIVE protege a conta de serviço
- [x] 3 chaves i18n ×8 idiomas, auditoria 0 em falta

### v2.96.1 — 2026-10-06
- [x] Build de export corrigido: /firebase-messaging-sw.js entrou no MOVE_ASIDE (force-dynamic × output: export); verificado de ponta a ponta em local

### v2.96.0 — 2026-10-06
- [x] Firebase ganha ABA PRÓPRIA em Admin → Definições (estava enterrado no fundo da aba Discord): 6 campos da BD + badges de origem + passos + botão Guardar dedicado
- [x] 1 chave i18n ×8 idiomas (ad.tabFirebase), auditoria 0 em falta

### v2.95.0 — 2026-10-06
- [x] Configuração web do Firebase na BASE DE DADOS (site_settings.fb_*): inputs no admin + badges de origem (BD/env/em falta), funciona sem redeploy, fallback por campo nas env; resolvedor partilhado pelo SDK cliente e pelo SW de mensagens
- [x] Chave de servidor FCM também da BD (push_fcm_key, segredo, nunca sai do servidor) com fallback FCM_SERVER_KEY
- [x] Login social genérico: cada provider activado no Supabase ganha botão sozinho (lista fechada de 15; nada para deployar)
- [x] google-services.json no repo (carsai-lms, com.carsailms + com.carsaimz.lms) + plugin Gradle google-services ligado pelo cap-android-patch.mjs quando o pacote coincide
- [x] 11 chaves i18n ×8 idiomas (au.ssoWith + ad.fb*), auditoria 0 em falta

### v2.94.0 — 2026-10-05
- [x] Overlay de arranque em página inteira até a BD responder (logo + spinner + boot.loading ×8, boot.slow após 4 s, fade-out de 300 ms)
- [x] Arranques seguintes instantâneos com cache no sessionStorage (perfil + settings, TTL 10 min, revalidação em fundo)
- [x] Deep links carsailms:// (intent-filter Android + @capacitor/app + parser rigoroso 13/13; web+carsailms + fallback ?link=)
- [x] Anexos do chat gravam no dispositivo via cordova-plugin-file («guardado no dispositivo»)
- [x] Splash/ícone do launcher corrigidos: logo dentro da zona segura (58%), variantes port/land, FIT_CENTER

### v2.93.0 — 2026-10-04
- [x] Perfis sociais clicáveis em todo o lado (fórum, comentários do blog, reviews, Q&A, chat, grupos, amigos) via ProfileLink partilhado → /u/<username|id>
- [x] Avatar do comentador corrigido nas postagens (comentários do blog + reviews mostram o avatar real)
- [x] Toasts com offset de safe-area (nunca mais cortados pela barra de estado Android/iPhone)
- [x] Firebase plug-and-play (SDK lazy + service worker FCM + painel de estado no admin + guias PT/EN) — chaves pendentes de configuração

### v2.92.0 — 2026-10-04
- [x] Texto rico no fórum com Quill 2 (campo de conteúdo do tópico): toolbar com títulos/listas/links/citação/código, renderização segura com DOMPurify, imagens coladas descartadas, pré-visualizações HTML→texto + espelho Discord, limite da API 8 000 → 20 000 (forum.bodyTooLong ×8)
- [x] Margens da página do fórum (px-3 sm:px-6 na lista e no tópico)

### v2.91.1 — 2026-10-04
- [x] i18n do fórum: `forum.empty` em falta corrigida nos 8 idiomas — auditoria completa das 2.628 chaves usadas no código × 8 idiomas com zero lacunas (scripts/i18n-audit.mjs)
- [x] Responsividade móvel do fórum: chips com scroll horizontal, acções de tópicos/respostas em linha inferior, «Voltar» compacto, paddings/tipografia adaptativos, botões primários em largura total
- [x] CI: lint verde de novo — eslint revertido 10.11.0 → 9.39.5 (eslint-plugin-react incompatível com ESLint 10; o bump do dependabot tinha partido o job de qualidade)

### v2.91.0 — 2026-10-03
- [x] **Fórum da comunidade (completo)**: /forum público com 5 categorias, pesquisa, respostas, autor apaga o próprio; moderação admin (fixar/bloquear/ocultar/apagar) inline; denúncias ocultam com mod_source='user_report' + razão; novas tabelas forum_threads/forum_replies com trigger de replies_count/last_activity (correr «Reparar schema» 1×); vistas forum_threads_list/forum_thread_detail; evento de espelho Discord «fórum» para novos tópicos
- [x] **Modo offline completo — PDFs**: guardar PDFs das aulas no dispositivo (IndexedDB, máx. 10 × 30 MB) a partir do leitor da aula; a página de Leitura offline lista aulas de texto (v2.72) + PDFs com leitor embutido via blob URL; fecha o item «Modo de leitura offline para PDFs e texto das aulas na PWA»
- [x] **Moderação do Q&A melhorada**: estudantes denunciam dúvidas de colegas (ocultas com mod_source='user_report'); separador «Denunciadas» + badge no admin; CORRIGIDO: os separadores do admin (Sinalizadas pela IA/Ocultas) mostravam contagem mas lista vazia desde a v2.51/v2.90 — a página pede agora status=all e popula
- [x] **Bot do Discord pronto a activar (documentado)**: passo a passo de 7 passos dentro de Administração → Definições → Discord + docs/DISCORD-BOT-GUIA.md (PT) / DISCORD-BOT-GUIDE.md (EN); verificação explicada com honestidade (funciona sem verificação no teu servidor; só para bots públicos 100+ servidores)
- [x] i18n: 61 chaves × 8 idiomas; Fórum na navegação do cabeçalho/rodapé/sidebar móvel

### v2.90.0 — 2026-10-03
- [x] Moderação IA do Q&A — dúvidas sensíveis ocultadas com razão (mod_source/mod_reason), separador «Sinalizadas pela IA» no admin, botão do autor da dúvida + reverter no cartão de dúvidas; fallback honesto sem IA
- [x] Importação de programa com IA (PDF/DOCX/TXT/MD ou texto colado → rascunho com módulos/aulas) — /api/syllabus-import + extrator partilhado (DOCX via mammoth, também no RAG da base de conhecimento)
- [x] i18n: 16 chaves × 8 idiomas para as duas funcionalidades
- (futuro, não programado) Legendas automáticas por IA para vídeos directos — depende de provedor com transcrição (ver «Fila futura» no fim do documento)
- [x] Modo de leitura offline para PDFs e texto das aulas na PWA — fechado na v2.91.0 (texto v2.72 + PDFs via IndexedDB)

### v2.89.1 — 2026-10-03
- [x] Verdade no ROADMAP: «Reportar» + denúncias (entregue v2.61–v2.63, correcção de visibilidade v2.84.0) e AppImage/deb Linux (entregue v2.84.0) JÁ estavam em produção — verificado pela API de releases do GitHub; marcados como feitos
- [x] Reruns de APK/AAB 2.47–2.86.1 encerrados: 43 releases auditadas — toda a tag ≥ v2.40 tem APK excepto v2.84.0 (incidente de storage) → re-run disparado pela API (sem push)
- [x] Resultado do re-run confirmado: a release v2.84.0 tem agora 5 assets (debug APK + Setup/Portable exe + AppImage + deb) após o attempt 2 SUCCESS — lacuna do incidente de storage é zero

### v2.89.0 — 2026-10-03
- [x] Texto vertical no perfil social (esmagamento por flex-basis 0) — min-w na coluna de texto, público + próprio
- [x] Painel admin: janelas mensais contínuas + auto-extensão + altura mínima das barras + notas honestas
- [x] Barra de pesquisa (Utilizadores/Formadores) responsiva; janela KYC sem overflow
- [x] Empacotamento desktop Linux (Electron AppImage/deb) — ENTREGUE na v2.84.0 (AppImage/deb publicados a cada versão pelo hub; re-verificado na v2.89.1 e em /api/app-version)
- [x] Botão "Reportar" nos anúncios + página de gestão de denúncias — ENTREGUE na v2.61 (denúncias) e v2.62–2.63 (moderação com acções/filtros)

### v2.88.0 — 2026-10-03
- [x] Analíticas do admin: janelas auto-expansíveis (histórico mensal / receita 12 meses) + estado vazio honesto + dados pequenos visíveis
- [x] API views: `all()` paginado — remove o tecto silencioso de 1000 linhas do PostgREST (correctez das analíticas com o crescimento)
- [x] Empacotamento desktop Linux (Electron AppImage/deb) — ENTREGUE na v2.84.0 (AppImage/deb publicados a cada versão pelo hub; re-verificado na v2.89.1 e em /api/app-version)
- [x] Botão "Reportar" nos anúncios + página de gestão de denúncias — ENTREGUE na v2.61 (denúncias) e v2.62–2.63 (moderação com acções/filtros)

### v2.87.2 — 2026-10-03
- [x] Splash Android: imagem da marca nas 11 variantes drawable (antes: logo do Capacitor em retrato)
- [x] Android edge-to-edge: sidebars respeitam os insets da status bar/barra de navegação (pública + admin)
- [x] Empacotamento desktop Linux (Electron AppImage/deb) — ENTREGUE na v2.84.0 (AppImage/deb publicados a cada versão pelo hub; re-verificado na v2.89.1 e em /api/app-version)
- [x] Botão "Reportar" nos anúncios + página de gestão de denúncias — ENTREGUE na v2.61 (denúncias) e v2.62–2.63 (moderação com acções/filtros)

### v2.87.1 — 2026-10-03
- [x] Analíticas do admin: polyfill de ResizeObserver + ChartGuard + gráficos sem animação (renderizam em WebViews Android antigos)
- [x] Registo Discord: mensagem clara quando o bot não está no servidor configurado (403/404)
- [x] Empacotamento desktop Linux (Electron AppImage/deb) — ENTREGUE na v2.84.0 (AppImage/deb publicados a cada versão pelo hub; re-verificado na v2.89.1 e em /api/app-version)
- [x] Botão "Reportar" nos anúncios + página de gestão de denúncias — ENTREGUE na v2.61 (denúncias) e v2.62–2.63 (moderação com acções/filtros)

### v2.87.0
- App Android reconstruída sobre **Capacitor 7.6.9** (servidor local na raiz de https://localhost — fim dos 404 de assets do WebViewAssetLoader do Cordova que deixavam a app «sem CSS e sem cliques» em v2.27–v2.43 e v2.84–v2.86.2)
- UI completa embutida (export webpack 5,5 MB) + dados da API de produção com sessão Bearer; plugins nativos (statusbar/device/network/inappbrowser/file + splash-screen) via camada de compatibilidade
- 🛟 **Watchdog de hidratação** nos APKs: UI sem arrancar aos 7 s → botão «Abrir versão web» dentro da app + relatório automático a /api/errors (diagnóstico remoto no admin, com user-agent)
- Ícones adaptativos da marca (5 densidades) + splash escuro; assinatura release via gradle com os mesmos segredos do keystore; workflow android-build reescrito (cap add → patch → cap sync → gradle)

### v2.86.2 — App Android real: CSS + dados + cliques a funcionar ✅
- Export com caminhos relativos + shim de fetch (API_BASE/Bearer) + WEBPACK em vez de Turbopack — o WebView Cordova (`localhost/www`) agora carrega estilos, hidrata React e navega por cliques; validado em simulacro `/www/`

### v2.86.1 — Miniatura do post em todo o lado + registo Discord sem erro 50240 ✅
- Home, postagem (SPA) e página SSR `/b/[slug]` mostram a miniatura/capa do post; partilhas sociais com imagem de novo (fallback `/api/cover` → thumbnail)
- «Registar comandos /lms» preserva o comando Entry Point (type 4) do Discord e tem fallback POST individual — erro 50240 resolvido

### v2.86.0 — IA no Discord (/chat) + notificações/e-mails para todas as áreas ✅
- O MESMO CarsaiBot do site responde no Discord por `/chat` e `/lms chat` (motor partilhado, RAG das aulas, ferramentas em tempo real, tecto de 10/5 min)
- Notificações internas + e-mails automáticos para formador/parceiro/equipa (mensagens, comentários, avaliações, inscrições, certificados, cursos, publicações, trabalhos, quizzes, levantamentos); 18 eventos Discord; resumo semanal também por e-mail

### v2.85.0 — Discord v2: bot integrado + /lms + 8 novos eventos ✅
- Comandos /lms respondem do próprio site (endpoint de interacções com Ed25519; respostas deferidas) — sem servidor externo; botão «Registar comandos /lms» no admin
- 14 tipos de notificações: + registos, cursos, avaliações, tickets, denúncias, anúncios, levantamentos e resumo semanal

### v2.84.0 — Reportar/Denúncias + APK real + Linux ✅
- Diálogo de denúncia já aparece sobre a intersticial (z-[70]); erro de gravação verificado; secção Denúncias sempre visível no admin; políticas RLS de ad_reports
- APK volta a embutir a UI completa (export estático + API de produção com Bearer) — build real, não shell
- Linux: AppImage + .deb gerados no workflow desktop-build

### v2.83.0 — camada de cartões dos ambientes ✅
- Os 38 ambientes (+ Clássico) ganham superfície própria nos cartões/popovers/diálogos NOS DOIS MODOS — cartões elevados e tingidos com a matiz do ambiente (a causa-raiz era --card = --background nos escuros); sombras de assinatura também nos claros

### v2.82.1 — hotfix: paletas escuras dos ambientes preservadas ✅
- Regras claras da identidade visual passam a :not(.dark) — néon escuro volta ao texto ciano autêntico e OLED escuro deixa de receber texto preto (ilegível)

### v2.82.0 — clique direto no tema, Configurações nas áreas e identidade dos ambientes ✅
- Botão de tema abre a tela «Personalizar aparência» diretamente (sem dropdown); página «Configurações» nova em student/instructor/partner (aparência + idioma + conta + sobre) e item no menu da conta de todas as áreas
- Ambientes com identidade visual própria: texto/bordas/primária com a cor de cada ambiente (creme, floresta, cereja, areia, lavanda, ardósia, OLED claro, néon claro) + sombras/brilhos de assinatura nos cartões (néon, cyberpunk, bling, aurora, legacy, glass…) — já não são "tudo igual com fundo diferente"

### v2.81.1 — dropdown do tema com uma só opção + tela de aparência responsiva ✅
- Menu do tema no cabeçalho passa a ter UMA opção («Personalizar aparência») — cores de destaque e ambientes deixaram de ficar espremidos no dropdown
- Tela de personalização responsiva no telemóvel: eliminado o scroll horizontal (632→341px a 375px), modo/ambiente/destaque/fontes todos dentro do ecrã; desktop intacto

### v2.81.0 — VIP: ambientes e fontes exclusivos ✅
- 10 ambientes VIP (Aurora, Nord, Glass Dark, Moon, Obsidian, Néon, Cyberpunk, Bling, Blossom, Legacy) + 4 fontes VIP (Montserrat, Merriweather, Fira Code, JetBrains Mono) — 28 ambientes e 8 fontes continuam free
- Coroa + selo VIP nos seletores; não-VIP vê o diálogo «Tornar-se VIP» (→ página premium); VIP expirado repõe as escolhas gratuitas automaticamente
- Corrigida a duplicação de oled/oceano/néon/pôr-do-sol/menta na lista de ambientes (38 únicos)

### v2.80.0 — Todos os temas do xcoder + gestor de fontes (lógicas completas) (2026-10-02)
- +17 ambientes do carsaimz/xcoder (Acode Dark/Light, Glass, Glass Dark, Bump, Bling, Moon, Atticus, Tomyris, Menes, Obsidian, Ember, Dusk, Carbon, Sandstone, Blossom, Legacy) — 38 no total; OLED/Oceano/Néon/Pôr-do-sol/Menta com paletas autênticas
- Secção «Fonte» = port do fontManager do xcoder: busca, preview ao vivo, badges, diálogo de destino (site/editores/ambos), adicionar fonte própria (.ttf/.otf/.woff → IndexedDB) e apagar com restauro
- +3 fontes mono (Fira Code, JetBrains Mono, Roboto Mono) e busca de ambientes

### v2.79.0 — Tela «Personalizar aparência»: fonte + 6 temas do xcoder/Acode (2026-10-02)
- [x] Nova tela completa de personalização no seletor de tema: modo + 21 ambientes + 10 destaque + 9 fontes — com cartões e pré-visualização
- [x] 6 temas completos trazidos do carsaimz/xcoder (fork do Acode): Xcoder, Aurora, Nord, Matcha, Mocha, Sakura (escuros autênticos + companheiros claros) — mudam fundo, cartas, bordas e cor das letras
- [x] 8 fontes novas (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora) aplicadas a todo o site e guardadas no dispositivo; correção: `--font-geist-sans` do template nunca existiu — agora há pilha de sistema real
- [x] Anti-flash: look e fonte aplicados antes da hidratação; i18n 10 chaves × 8 línguas; bump 2.79.0 (27900); sem schema novo

### v2.78.0 — Cupons em 2 tipos: gerais e de cursos específicos (2026-10-02)
- [x] Seletor «Tipo de cupom» com 2 opções: **Geral (todos os cursos)** e **Curso específico** (com seletor do curso obrigatório)
- [x] Formulário simplificado: seletores de categoria/trilha saem da criação (cupões antigos com essas restrições continuam válidos no servidor)
- [x] Cartão do cupom mostra sempre o tipo — «Geral», curso ou rótulo antigo (categoria/trilha)
- [x] i18n: `ad.couponType*` + `ad.couponPickCourse` × 8 línguas (32 entradas); bump 2.78.0 (27800); sem schema novo

### v2.77.0 — Slug editável em cursos e posts (2026-10-02)
- [x] Campo «Endereço público (slug)» no editor de cursos (formador), no diálogo de edição de cursos (admin) e no diálogo de posts — com pré-visualização `/c/…` / `/b/…` e aviso de que o link partilhado muda
- [x] Deixou de regenerar o slug a cada gravação (antes: título + sufixo aleatório em cada save → o link público mudava sozinho); estado sincroniza com o slug final do servidor
- [x] Servidor normaliza e garante unicidade (sufixo -2/-3 só em colisão, excluindo o próprio id); vazio = gera do título
- [x] i18n: `sl.label`/`sl.ph`/`sl.hint` × 8 línguas (24 entradas); bump 2.77.0 (27700); sem schema novo

### v2.76.3 — Pesquisa removida das áreas autenticadas (2026-10-02)
- [x] Botão de pesquisa (lupa/⌘K) removido do header das áreas logadas; header fica com tema · idioma · notificações · perfil
- [x] Site público mantém a pesquisa intacta (offcanvas + CommandPalette `buttonless`); atalhos ⌘K e `/` continuam no site público
- [x] bump 2.76.3 (27603); sem schema novo; sem i18n novo

### v2.76.2 — Botões empilham no telemóvel: notificações + app inteiro (2026-10-02)
- [x] **Página de notificações**: no mobile, título em cima e botões um por linha (largura total) — «Só não lidas», «Apagar lidas», «Marcar todas como lidas»; a partir de `sm:` voltam à horizontal; modal de detalhes idem
- [x] **App inteiro**: 46 fileiras de botões em 17 ficheiros com `flex-wrap` — cabem = lado a lado; não cabem = passam para a linha de baixo; desktop intacto (detetor permanente scripts/find-button-rows.mjs)
- [x] Header `h-16` e fileiras só de ícones deliberamente intactos (h-16 cortaria conteúdo quebrado; ícones cabem sempre)
- [x] bump 2.76.2 (27602); sem schema novo; sem i18n novo

### v2.76.1 — Chaves sem tradução no guia «Guia por curso» (2026-10-01)
- [x] **"docs.courses.t1/b1, t2/b2 sem traduções"**: as 2 secções do separador cursos nunca tiveram entradas nos dicionários → 4 chaves × 8 línguas = 32 entradas criadas (o que o guia mostra + como usar, com passos reais da página)
- [x] **Verificação completa**: as 238 chaves do hub /docs cruartizadas nas 8 línguas — nenhuma outra em falta (script scripts/audit-docs-keys.py)
- [x] **dynamic-key-audit agora cobre a família docs.*** (DOCS_TABS × índices + tour + estáticas) — o buraco não pode repetir-se
- [x] bump 2.76.1 (27601); sem schema novo

### v2.76.0 — «Marcar como concluída» volta a funcionar + «–» do CarsaiBot fecha a janela (2026-10-01)
- [x] **"duplicate key … lesson_progress_lesson_id_user_id_key" ao marcar concluída (em qualquer aula)**: o heartbeat cria a linha de progresso ao abrir a aula, mas o upsert do /api/data não tinha alvo de conflito (PostgREST usava a PK id → INSERT → violava o índice único (lesson_id,user_id)); agora conflige por (lesson_id,user_id) — UPSERT_CONFLICTS no servidor + body.conflict do cliente; re-concluir actualiza a linha sem erro e a gamificação mantém-se idempotente
- [x] **«–» do chatbot agora FECHA a janela de vez (igual ao X)**: minimizar removido — com a janela nunca arrastada a altura vinha da classe h-[28rem] e o «–» deixava uma casca vazia (parecia não funcionar)
- [x] bump 2.76.0 (27600); sem schema novo; sem chaves i18n novas

### v2.75.1 — Hotfix: janela do CarsaiBot não aparecia (fixed vs relative no Tailwind v4) (2026-10-01)
- [x] **"Fab já se arrasta, mas janela nem aparece mais"**: a v2.74 punha `fixed` E `relative` no mesmo contentor; no Tailwind v4 `.relative` é emitido depois de `.fixed` → `position:relative` ganhava e a janela caía no fluxo da página (invisível); `relative` removido (fixed já ancora os filhos absolute)
- [x] Resize sempre clampado (evita gravar w/h negativos) + pointercancel encerra arrastos
- [x] bump 2.75.1 (27501); sem schema novo

### v2.75 — Correcção crítica: coluna subtitles em falta na BD + escritas auto-reparáveis (2026-10-01)
- [x] **Formador não conseguia adicionar aula (pedido: "coluna subtitles não existe na lessons")**: a coluna `subtitles jsonb` (legendas {lang,label,src}) nunca foi criada no Supabase → PGRST204 bloqueava TODA a criação/edição de aulas; schema.sql corrigido (create + alters idempotentes de subtitles/is_preview/scheduled_at/live_url/module_name) e marcador "Schema version" → 2.75 — aplicar «Reparar schema» no painel admin OU correr download/carsai-lms-migracao-subtitles-aulas.sql
- [x] **Escritas auto-reparáveis (defesa em profundidade)**: se um insert/update/upsert incluir coluna inexistente na BD, o /api/data repete SEM ela em vez de bloquear (aviso no log; payload original intacto) — nenhum drift de schema volta a bloquear utilizadores
- [x] **Auditoria de drift de colunas permanente**: scripts/audit-schema-columns.py cruza ALLOWED do /api/data (63 tabelas) com o schema.sql real (create + alters); 1.ª corrida apanhou esta falha; agora 0 em falta
- [x] bump 2.75.0 (27500); SCHEMA NOVO — «Reparar schema» necessário para as legendas persistirem (aulas criam-se já sem ele, graças à auto-reparação)

### v2.74 — Lote B: CarsaiBot reposicionável + ferramentas em tempo real (2026-10-01)
- [x] **Botão flutuante arrastável (pedido: "botão acaba cobrindo outros botões no mobile")**: pointer events rato+toque, íman nas bordas verticais, posição persistida no dispositivo, toque curto continua a abrir/fechar
- [x] **Janela do chat livre (pedido: "arrastada, minimizada e maximizada livremente")**: arrastar pelo cabeçalho, 2 pegas de redimensionamento (mín. 280×320), minimizar/maximizar, posição+tamanho persistidos; funciona no mobile; reclamping em rotação/resize
- [x] **Ferramentas em tempo real com APIs públicas (sem chave)**: câmbio → MZN (open.er-api.com), tempo por cidade (Open-Meteo + Nominatim), conhecimento geral (Wikipédia PT → fallback DuckDuckGo); por intenção, em paralelo, com timeout, nunca falham o chat; bot cita a fonte
- [x] 2 sugestões rápidas novas (tempo em Maputo / dólar em meticais); +6 chaves cb.* ×8; i18n-check 0 em falta (3088 PT)
- [x] bump 2.74.0 (27400); sem schema novo

### v2.73 — Lote A (1.º da 3.ª geração): auditoria de chaves dinâmicas completa + notificações sociais (2026-10-01)
- [x] **Chaves dinâmicas sem tradução (pedido: "ainda há chaves sem traduções, ex: nf.type.friend_request")**: novo script permanente `scripts/dynamic-key-audit.ts` cruza TODAS as famílias dinâmicas t(`…`) (nf.type/lty/mt.type_/shop.shape_/rarity_/kind_/anim_/wd.kind_/r./s./st./lv.) com os valores REAIS emitidos pelo código; 5 chaves em falta corrigidas ×8 línguas: `nf.type.friend_request`, `nf.type.friend_accepted`, `nf.type.group` (módulo social), `r.partner` (conversas com parceiros), `s.confirmed` (pagamentos/doações confirmadas)
- [x] **Selos sociais com cor própria**: pedidos de amizade (azul céu) e grupos (índigo) no painel de notificações
- [x] **Filtro «Só não lidas»** na caixa de entrada (estudante/formador/admin) com estado vazio «Tudo lido»
- [x] i18n: +7 chaves × 8 línguas (56 entradas); i18n-check 0 em falta (3082 PT); key-usage-check 0 em falta; auditoria dinâmica 0 em falta
- [x] bump 2.73.0 (27300); sem schema novo

### v2.72 — Lote Z (último da 2.ª geração): leitura offline na PWA + limpeza forçada de cache antigo (2026-10-01)
- [x] **Modo leitura offline (backlog)**: aulas de TEXTO guardáveis no dispositivo — botão «Guardar offline» na aula (student.tsx, localStorage `carsai-offline-lessons`, máx. 20 aulas com guarda de tamanho); nova página «Leitura offline» na área do estudante (student/offline) com lista, contagem, leitor do conteúdo guardado e remoção; faixa âmbar «Sem ligação» no cabeçalho das áreas a apontar para as aulas guardadas; offline.html menciona as aulas guardadas
- [x] **Cache do service worker v2 → v3**: ao actualizar, TODAS as páginas antigas em cache são APAGADAS no dispositivo (resposta à queixa "as imagens preview ainda aparecem": o que persistia era a cache PWA no telemóvel, não o repositório nem o ambiente — ambos verificados limpos, zero imagens)
- [x] i18n: +11 chaves `off.*` × 8 línguas (0 em falta)
- [x] bump 2.72.0 (27200); sem schema novo

### v2.71 — Lote Y (2.ª geração): tabelas nas aulas deixam de esticar a página + auditoria nf.* continua (2026-10-01)
- [x] **Tabelas em aulas texto/HTML (pedido: "quando têm algo como tabela acaba esticando página")**: o RichContent passa a embrulhar cada `<table>` num `.table-wrap` com scroll horizontal (`max-width: 100%`) — a tabela rola DENTRO do próprio bloco em vez de empurrar o layout; imagens/vídeos/iframe limitados a 100% da largura, células com quebra de palavra; aplica-se a aulas, descrições de trabalhos, materiais e previews públicos
- [x] **Chaves nf.* em falta (pedido: "assunto de chaves ainda decorre, vi umas com nf.*")**: auditoria completa às notificações — o tipo `error` (levantamentos rejeitados) não existia no dicionário e aparecia cru ("nf.type.error"); adicionado `nf.type.error` ×8 línguas (Erro/Error/Error/Erreur/Fehler/خطأ/Hitilafu/错误) + selo vermelho próprio no painel do estudante; verificação estática (key-usage-check): 2463 usos únicos, 0 em falta; 95 usos dinâmicos `t(\`…\`)` com famílias cobertas
- [x] bump 2.71.0 (27100); sem schema novo

### v2.70 — App: cabeçalho já não fica cortado pela barra de estado (2026-10-01)
- [x] **Causa raiz corrigida (pedido: "app corta header, header só aparece um pouco, como se estivesse por trás de status bar")**: o config.xml não tinha preferências da StatusBar — o plugin usa `overlaysWebView=true` por predefinição e a WebView desenhava POR TRÁS da barra de estado (edge-to-edge no Android 15/SDK 35); agora `StatusBarOverlaysWebView=false` + fundo `#1c1917` + ícones claros — a WebView começa ABAIXO da barra
- [x] **Correcção web imediata (sem esperar por APK novo)**: `viewportFit: "cover"` + `pt-[env(safe-area-inset-top)]` nos dois cabeçalhos (público e áreas) — como a app carrega a plataforma web, o deploy já corrige APKs existentes; desktop fica inalterado (inset 0)
- [x] **Barra de estado acompanha o tema**: ponte nativa aplica ícones claros/fundo escuro no tema escuro e ícones escuros/fundo claro no tema claro (reage às trocas de tema)
- [x] bump 2.70.0 (27000); sem schema novo, sem chaves i18n novas

### v2.69 — Lote X (2.ª geração) completo: CSV de alunos por curso, pesquisa na documentação, dica de tutorial no painel, playbook do parceiro em PDF e AUDITORIA DE CHAVES i18n (2026-09-30)
- [x] **Exportação de matrículas/progresso por curso (X-1)**: op nova `instructor_course_students` (só autor do curso/admin) com aluno, e-mail, inscrição, progresso, conclusão, quizzes, melhor nota e certificado (serial); botão "CSV" por curso nos relatórios do formador
- [x] **Pesquisa na documentação (X-2)**: hub /docs com pesquisa sem acentos em TODOS os títulos e corpos das 97 secções (idioma activo); resultados clicáveis rolam até à secção; âncoras `docs-sec-<guia>-<n>` com deep-link por hash
- [x] **Widgets da documentação no painel (X-3)**: formador sem cursos vê o cartão de boas-vindas com atalho ao tutorial "Criar o seu primeiro curso" (aberto por âncora); dispensável (localStorage)
- [x] **Sitemap dinâmico de cursos (X-4)**: já implementado desde v2.8/v2.21 — `/sitemap.xml` inclui cada curso publicado (`/c/<slug>` + `/course/<slug>`) com imagens e hreflang; item marcado como concluído nesta passagem
- [x] **Playbook do parceiro em PDF (X-5)**: cartão "Playbook (PDF)" no dashboard do parceiro abre página imprimível com as 12 secções do guia do parceiro ×8 línguas, data de geração e "Guardar como PDF"
- [x] **Auditoria de chaves i18n (pedido: "cheque chaves, principalmente nas notificações")**: novo `scripts/key-usage-check.ts` cruza todas as chaves `t('…')` do código com o dicionário — encontrou e corrigiu `nf.type.digest/ads/totp/profiles/mention/calendar` (selos das notificações apareciam como texto cru) e `ads.format`; famílias dinâmicas (s.*, r.*, shop.kind_*, th.look_*, wd.kind_*, st.*, lv.*, lty.*) 100% cobertas; +27 chaves ×8 (3063 PT, 0 em falta)
- [x] bump 2.69.0 (26900), sem alterações de schema

### v2.68 — Lote W (2.ª geração) completo: duração da intersticial, equipa do projecto, FAQ pesquisável e documentação exaustiva (2026-09-30)
- [x] **Duração da intersticial (W-1)**: o botão de fechar (e o fundo) só aparece no FIM da contagem — chip "Fechar em {n}s" com `aria-live`; duração por anúncio `ads.close_after` (predefinição 10 s, 0 = imediato, 10–15 s recomendado); campo "Segundos até fechar" no editor do admin E do parceiro
- [x] **Equipa do projecto (W-2)**: tabela `team_members` (nome, cargo, bio, foto, e-mail, website, LinkedIn, GitHub, X, Instagram, ordem, visível) com RLS; CRUD no admin ("Equipa do projecto") com upload de foto; secção EQUIPA na página Sobre com cartões e botões sociais (escondida se vazia)
- [x] **FAQ pesquisável (W-3)**: página pública /faq com 21 perguntas × 7 categorias (conta, cursos, pagamentos/VIP, certificados, comunidade, parceiros, apps/segurança/apoio); pesquisa que ignora acentos no idioma activo, chips com contagens, acordeão, CTA apoio; rodapé + sidebar + sitemap + meta SEO
- [x] **Documentação exaustiva**: 72 → 97 secções — plataforma +5, estudante +4, formador +5, institucional +2, patrocinador +2, parceiro +2, doações +1, ferramentas +1, funcionalidades +3; tutoriais completos (calendário/WebCal, caderno/Q&A, sílabas/módulos, backup/duplicação, organização, patrocinador, 1.º anúncio, doação, fluxo de estudo) com passos numerados
- [x] **FIX AuthPage**: três declarações `useState` corrompidas (`const ode, setMode]`, `const faStep`, `const faCode`) restauradas — a compilação volta a passar
- [x] **Higiene**: logs acidentais `3111`/`3222` removidos do git; pasta local legada `upload/` limpa — repositório com ZERO imagens de pré-visualização (verificado em todas as branches)
- [x] i18n: +87 chaves × 8 idiomas (docs ×50, equipa ×17, FAQ ×16, anúncios ×3, n.faq) + FAQ em `faq-data.ts` — 0 em falta

### v2.67 — Lote V (2.ª geração) completo: relatório mensal por e-mail, checkboxes de categoria, A/B no admin, guia por curso e tour da documentação + DOCUMENTAÇÃO PROFUNDA com tutoriais (2026-09-30)
- [x] **Relatório mensal do parceiro por e-mail (V-1)**: cron `?mode=monthly` (dia 1, 07:30 UTC) com o mês anterior completo delimitado; e-mail SMTP com a tabela completa do mês (por anúncio + TOTAL + valor simulado CPM 50 MT); nova preferência "Mensal (só o resumo do mês)" no painel do parceiro
- [x] **Múltiplas selecções visuais de categoria (V-2)**: grelha de checkboxes no editor do parceiro E do admin (além dos chips); `ad_stats` devolve `target_categories` e o RANKING do parceiro/admin mostra as categorias-alvo de cada anúncio
- [x] **Significância A/B no admin (V-3)**: os selos de significância (p < 0,05, ≥ 100 impressões por variante) passam a aparecer na vista do admin — letras, CTR, coroa do vencedor e ponto verde/apagado por variante
- [x] **Guia por curso em /docs (V-4)**: tab novo com lista VIVA do catálogo — cartão expansível por curso (programa/descrição, formador, nível, carga horária, aulas, estudantes, avaliação, preço, certificado verificável) + botão "Ver curso"
- [x] **Tour guiado da documentação (V-5)**: 5 passos com realce no hub (plataforma → estudante → formador → parceiro → funcionalidades), cartão flutuante e "Saltar"; guardado em localStorage
- [x] **Documentação profunda**: as 9 guias crescem para 5-10 secções (52 no total) com tutoriais passo-a-passo (criar conta, inscrever-se, certificado, criar curso, organização, patrocinador, planos/formatos/segmentação/A-B/moderação do parceiro); cada FERRAMENTA documentada; benefícios VIP, doações, mensagens, gamificação, apps, segurança; corpos com várias linhas viram passos numerados (`DocsBody`)
- [x] i18n: +98 chaves × 8 idiomas — 0 em falta (2949 chaves PT)

### v2.65 — Lote T completo: segmentação por dispositivo, relatório mensal do parceiro, pré-visualização segmentada, cap em banner/nativo e verificação pública com dados do curso (2026-09-30)
- [x] **Segmentação por dispositivo (T-1)**: `ads.target_device` (vazio = todos, `native` = só app Android via Cordova, `web` = só navegador); o AdSlot detecta a plataforma e filtra; selector "Dispositivo" no editor do parceiro e do admin
- [x] **Relatório mensal do parceiro em PDF (T-2)**: cartão com selector dos últimos 6 meses; `ad_stats` aceita `payload.month` e devolve série diária + totais + ranking por anúncio do mês (`ad_stats_daily`); gráfico diário + CTR + valor simulado (CPM 50 MT); "Imprimir / Guardar PDF" imprime só a área do relatório
- [x] **Pré-visualização segmentada (T-3)**: antes de submeter, o parceiro/admin simula o que um visitante vê (idioma/país/dispositivo, com "Qualquer"); novo `matchesSim` espelha as regras do AdSlot; veredicto verde "VERIA" / âmbar "NÃO veria"
- [x] **Cap de frequência também em banner/nativo (T-4)**: `frequency_cap` passa a aplicar-se ao formato do próprio anúncio — banner/nativo contam impressões/dia no dispositivo e saem da rotação ao atingir o cap; intersticial mantém sessão+dia; normalização: default antigo (3) dos banner/nativo → 0 e default da coluna passa a 0 (opt-in)
- [x] **Verificação pública com dados do curso (T-5)**: opt-in "Mostrar carga horária e nota na verificação pública" nos editores de curso (formador + admin); `/verify/<serial>` mostra carga horária (horas declaradas) e nota final (média da melhor tentativa de cada quiz) só com opt-in
- [x] **Repo sem imagens de preview**: as 12 branches dependabot antigas que ainda tinham as 38 imagens já não existem — main e restantes branches com ZERO imagens
- [x] i18n: 22 chaves novas × 8 idiomas + 2 valores actualizados (freqCap) — 0 em falta (2756 chaves PT)

### v2.64 — Lote S completo: segmentação de anúncios, cap da intersticial, CSV, A/B multi-variante e certificado de curso com QR (2026-09-29)
- [x] **Segmentação por idioma/país (S-1)**: `ads.target_langs`/`target_countries` (vazio = todos); o AdSlot cruza com o idioma da interface e o país do visitante (`/api/geo` → `x-vercel-ip-country`, cache por sessão); país desconhecido só vê anúncios sem filtro de país; campos no editor do parceiro e do admin
- [x] **Limite de frequência da intersticial (S-2)**: `ads.frequency_cap` (predefinição 3, 0 = sem limite) — no máximo N por utilizador/dia, contados no dispositivo por anúncio+dia (respiro estilo AdSense); campo no editor
- [x] **Exportação CSV (S-3)**: parceiro exporta a série diária e o ranking (com variantes); admin exporta a lista completa de anúncios (impressões, cliques, CTR, meta, vencedor, segmentação); BOM UTF-8 + `;` para Excel
- [x] **A/B multi-variante (S-4)**: até 4 variantes (B…E) com conteúdo/link/peso + peso do criativo A; distribuição pela soma dos pesos; tracking por variante 0–19; ranking com letras A/B/C… e "Declarar vencedor" (o AdSlot passa a servir sempre o vencedor, removível)
- [x] **Certificado de curso com QR no PDF (S-5)**: botão "Descarregar PDF" abre `/certificate/course/<serial>` (A4 paisagem, QR verificável → `/verify/<serial>`) em vez de imprimir a página toda; rota pública
- [x] i18n: 22 chaves novas × 8 idiomas — 0 em falta (2734 chaves PT)

### v2.63 — Lote R completo + Reparar schema busca do repo + gráficos das analíticas corrigidos (2026-09-29)
- [x] **Reparar schema busca do REPO**: o `apply_schema` tenta PRIMEIRO o `supabase/schema.sql` do GitHub (main; token opcional `GITHUB_TOKEN`; `SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH` configuráveis) e só cai no bundle do deploy como fallback — o schema aplicado nunca mais fica velho; a resposta e o cartão Admin → BD mostram a FONTE e a VERSÃO ("Do repositório (GitHub) · v2.63") e a op `schema_info` dá o estado sem escrever nada
- [x] **Gráficos das analíticas corrigidos (pedido "não vejo gráficos")**: a op `analytics` usava `Promise.all` sobre 10 tabelas — UMA em falta derrubava TODOS os gráficos; agora cada consulta falha isoladamente e a página mostra a causa real
- [x] **Preferência do relatório do parceiro (R-1)**: Diário (e semanal) / Só semanal / Desligado em `user_prefs.ad_report_freq`, respeitado pelo cron (compatível sem linha) + contador `skipped_prefs`
- [x] **Recibo/factura simulada (R-2)**: por anúncio (impressões, cliques, CTR, valor simulado = impressões ÷ 1000 × CPM 50 MT) com "Imprimir / Guardar PDF" (CSS de impressão dedicado); nota clara: NADA é cobrado
- [x] **Teste A/B de criativos (R-3)**: criativo B (conteúdo + link) no editor do parceiro/admin; AdSlot alterna 50/50; contagens por variante em `ads.variant_stats` (só servidor); ranking com linhas A/B (CTR por variante)
- [x] **Filtros/paginação de denúncias (R-4)**: estado (todas/abertas/resolvidas) × motivo + contador + "Mostrar mais" (20/página, `count: 'exact'`)
- [x] **Anúncios na app nativa (R-5)**: links abrem no browser do sistema via InAppBrowser do Cordova (`openAdLink`)
- [x] **Correcções silenciosas**: ops `ad_report`/`ad_report_action`/`ad_stats` liam o payload JÁ filtrado por ALLOWED — `ad_id`/`reason`/`report_id`/`action`/`period` eram descartados (denúncia devolvia sempre 400; filtro de período ignorado); upsert de `user_prefs` só escreve o que vem no pedido (não apisa o digest) e SELECT devolve só as próprias linhas
- [x] i18n: 27 chaves novas × 8 idiomas — 0 em falta

### v2.60 — Lote O completo + Anúncios estilo AdSense (formatos + novos locais + VIP sem anúncios) + planos do parceiro (2026-09-29)
- [x] **Anexos nas mensagens (DM + grupos)**: clipe no compositor aceita imagens e ficheiros (pdf/office/zip/txt/csv); imagens são reduzidas no cliente (máx. 1280 px, JPEG 0.75) e seguem como data-URL (zero infra de storage, guarda de ~1,5 MB com aviso claro); balões mostram miniatura de imagem (abrir/descarregar) e ficha 📄 com nome + tamanho + descarregar; o servidor valida tudo (prefixo `data:`, ≤1,9 MB, nome/tipo/tamanho) e só permite corpo vazio COM anexo; prévias nas listas mostram "📎 nome"
- [x] **Responder com citação (DM + grupos)**: "Responder" no hover do balão; barra de citação acima do compositor (remetente + excerto, cancelável); a mensagem enviada traz a caixa de citação (remetente + excerto de 90 caracteres ou 📎) e clicá-la faz scroll suave até à original com brilho âmbar; o servidor confirma que a citada pertence à MESMA conversa/grupo
- [x] **Duplicar curso com feedback de progresso**: diálogo com passos (curso → módulos → aulas → quizzes), contagens reais por fase, progresso determinado quando o total é conhecido, "Cópia concluída · n aulas" e fecho automático; aulas copiam ANTES dos quizzes (quiz_id religado por mapa título→novo id); caixa "Copiar matrículas (em breve)" desabilitada marca o futuro
- [x] **Reordenar módulos inteiros**: cabeçalhos de módulo com pega de arrasto — largar A sobre B move TODAS as aulas em conjunto (UI instantânea + operação nova `reorder_modules` no servidor que recalcula `sort_order` por módulo; aulas fora de módulo ficam no fim; idempotente)
- [x] **Histórico do pódio por categoria**: filtro de categoria na secção pública (deep-link `?cat=<id>` suportado) e cada cartão de categoria na app liga ao seu histórico público
- [x] **Anúncios estilo AdSense — formatos**: coluna `format` nos anúncios — `banner` (faixa horizontal, predefinido/legado), `native` (cartão in-feed "Conteúdo patrocinado", clicável) e `interstitial` (ecrã inteiro que abre ~2,5 s após entrar na área, 1×/sessão por local, fecha com X/fundo); o motor de conteúdo (html/js/texto/imagem/vídeo) mantém-se
- [x] **Novos locais de anúncio**: `blog_between_posts` (a cada 4 posts), `blog_in_post` (entre parágrafos, após o 2.º e o 5.º) e `courses_between` (linha inteira a cada 9 cartões); o editor do admin expõe formato + os 10 locais
- [x] **VIP não vê anúncios**: o AdSlot devolve vazio para VIP em TODOS os locais e formatos (incl. interstitial); "Sem anúncios (experiência limpa)" é agora o PRIMEIRO benefício premium
- [x] **Rastreio real de anúncios**: operações `ad_impression`/`ad_click` no servidor (sessão opcional, valores limitados por sanidade) — as colunas impressões/cliques nunca eram incrementadas
- [x] **Planos do parceiro alinhados aos formatos**: free (banner × locais de blog), basic (+native, +entre parágrafos/courses_top/home_top), premium (+interstitial, +dashboards/home_mid/home_bottom); opções fora do plano desabilitadas com dica e cartão "O teu plano inclui"; anúncios de parceiro continuam para moderação (created_by + pending)
- [x] Higiene: +33 chaves i18n ×8 línguas — i18n-check 0 em falta; schema idempotente: `reply_to` + anexos (messages/group_messages), `ads.format` + restrição própria e 3 novos locais — reparar schema 1× após o deploy

### v2.59 — Lote N: não lidas + pesquisa nas mensagens · tempo real por aula · módulos completos · histórico do pódio + FIX "Reparar schema" (2026-09-28)
- [x] **FIX "Reparar schema" devolvia "Resposta inválida"**: os ~750 KB do `schema.sql` iam como UM `client.query()` e qualquer falha (ligação, SQL, timeout do Vercel) rebentava fora do handler → texto puro no browser; agora executa POR INSTRUÇÕES (respeita blocos `$$`), ignora "already exists" (reparação idempotente), devolve relatório (aplicadas/ignoradas/falhadas + primeiros 5 erros) e responde SEMPRE JSON com a causa real; o cartão mostra o relatório e o `client.ts` deixa de engolir respostas não-JSON (mostra o código HTTP ou o corpo real)
- [x] **Mensagens: não lidas + pesquisa**: selo verde por conversa com mensagens recebidas por ler (`conversations_full.unread`); abrir (ou receber com a conversa aberta) marca como lidas via `messages.update` controlado NO SERVIDOR (força remetente ≠ eu, `read_at IS NULL` e participação); pesquisa com debounce — filtra contactos e, a partir de 2 caracteres, `chat_search` (texto completo nas MINHAS conversas, top 30) com resultados clicáveis; conversa aberta filtra os balões com selo "n a mostrar"
- [x] **Estatísticas por aula**: heartbeat de 30 s no player (só com o separador visível) soma `lesson_progress.time_spent` (coluna nova, segundos — "Reparar schema" cria-a); relatórios do formador mostram por aula: Iniciadas, Concluídas, Abandono % e Tempo médio (também no CSV)
- [x] **Módulos completos**: aulas ARRASTÁVEIS no editor — larga no cabeçalho do módulo para mover, larga na zona "sem módulo" para retirar (toast + UI instantânea); duração somada no cabeçalho ("4 · 95 min"); progresso por módulo no player ("2/5")
- [x] **Histórico do pódio PÚBLICO**: secção na página de ranking com selector de TODOS os períodos fechados (meses + anos) e cartões por categoria com os 3 medalhados; reutiliza a vista pública `category_champions` — zero schema novo

### v2.58 — Lote M: cada área com a SUA página de mensagens (estilo WhatsApp, com grupos) + detalhes das notificações (2026-09-28)
- [x] **Três páginas de mensagens distintas**: `student/messages` → `StudentMessages`, `instructor/messages` → `InstructorMessages`, `admin/messages` → `AdminMessages` — núcleo partilhado estilo WhatsApp (`chat-core.tsx`) com identidade própria por área (test ids, títulos role-aware, regras de contactos validadas no servidor); a antiga página "universal de estudante" deixa de existir
- [x] **Layout estilo WhatsApp**: lista com avatares/prévia/horas, balões com hora HH:MM e nome do remetente nos grupos, separadores de dia (Hoje/Ontem/data), voltar no telemóvel, auto-scroll e polling (4/5/6 s); deep-links `?c=<conversa>` e `?g=<grupo>` mantidos
- [x] **Grupos nas Mensagens**: separador "Grupos" com os grupos de estudo do Social — conversar, folha de membros (adicionar com pesquisa/remover/sair) e "Novo grupo" ali mesmo (regras formador/admin/VIP intactas, erro de VIP traduzido); ZERO schema novo (reutiliza `study_groups`/`group_members`/`group_messages`/`group_candidates`)
- [x] **Moderação como 3.º separador (admin)**: todas as conversas (`conversations_admin`) em leitura, apagar mensagem (hover) e apagar conversa — os poderes da antiga `MessagesAdmin` agora ao lado do chat; o admin conversa E modera na mesma página
- [x] **Detalhes da notificação enviada (admin)**: clicar numa linha de "Enviadas" abre o diálogo com mensagem COMPLETA, destinatário (nome/e-mail ou todos), quem enviou, link, estado dos canais com horas (in-app/e-mail/push ou "não enviada") e data exacta
- [x] Higiene: +20 chaves i18n ×8 línguas — i18n-check 0 em falta; SEM alterações de schema (nada a reparar nesta versão)

### v2.57 — Mensagens role-aware + duplicar curso num clique (2026-09-28)
- [x] **Correcção: a página de mensagens deixou de ser "universalmente de estudante"**: o diálogo de nova conversa tinha o título fixo "Conversar com o formador" para TODOS — agora estudantes vêem "Conversar com o formador", formadores vêem "Conversar com os meus alunos" e a administração vê "Nova conversa"
- [x] **A administração também inicia conversas**: desde a v2.19 o servidor recusava admins e a vista de contactos não tinha ramo para admin — o admin (que muitas vezes é o formador) via a lista vazia com o texto DO ESTUDANTE a exigir inscrição; agora `chat_contacts` lista todos os utilizadores para admins (limite 300) e o `/api/data` deixa a moderação conversar com qualquer um; estado vazio do formador reescrito sem a redacção de "porta de inscrição"
- [x] **Duplicar curso num clique (Z-1)**: botão em cada cartão de "Os meus cursos" — copia meta, miniatura, preço, nível e idioma para um NOVO RASCUNHO, com todas as aulas por ordem (módulos, legendas, PDFs embutidos, grátis/prévia), quizzes com perguntas e trabalhos com prazo/rubrica; reutiliza a mecânica do backup JSON (Y-4) no servidor; a prévia única é respeitada
- [x] Higiene: +6 chaves i18n ×8 línguas + texto do formador actualizado ×8 — i18n-check 0 em falta, auditoria de uso 0; SEM alterações de schema (nada a reparar nesta versão)

### v2.56 — Lote Y completo: módulos no LMS, pódio anual, desafios de turma, backup do curso em JSON (2026-09-28)
- [x] **Módulos no LMS (Y-1, fecha o X-4)**: as aulas ganham o campo "Módulo" (etiqueta livre) — o editor agrupa a lista por cabeçalhos de módulo (só visual; a ordem de reprodução mantém-se), o player do estudante mostra os cabeçalhos no currículo e a importação de sílabas APLICA os cabeçalhos: "Módulo 3: Bancos de dados" dá nome ao módulo que agrupa as aulas seguintes, com o esboço a mostrar "{n} aulas em {m} módulos"
- [x] **Pódio ANUAL por categoria (Y-2)**: além do mensal — corrida de Janeiro a Dezembro fechada com `?mode=annual` (período 'YYYY', badge própria `cat_champ_year` ao 1.º lugar, notificações próprias); cron de 1 de Janeiro + botão "Fechar ano anterior" no admin; o selector de períodos do pódio marca os anos
- [x] **Desafios semanais entre turmas (Y-3)**: cartão "Desafio semanal de turmas" na área da instituição — aulas concluídas desde a 2.ª-feira por turma (cohort das sub-contas), com classificação, medalhas, barras, membros activos e líder da semana; calculado no servidor (a instituição vê a sua, o admin pode consultar outra)
- [x] **Backup do curso em JSON (Y-4)**: botões "Backup JSON" e "Importar backup" no editor — exporta aulas (conteúdo, vídeo, módulos, legendas, prévia/gratuita), quizzes com perguntas e trabalhos com rubricas/prazos num único ficheiro; importar recria tudo no curso ACTUAL (quizzes → aulas com módulos e ligações → trabalhos) — duplicar cursos e partilhar entre formadores
- [x] FIX: a flag da prévia única (`is_preview`) era descartada ao gravar desde a v2.40 (faltava na whitelist do `/api/data`) — a prévia escolhida volta a persistir
- [x] Higiene: schema v2.56 (`lessons.module_name` + badge `cat_champ_year`), cron anual no vercel.json, +20 chaves i18n ×8 línguas — i18n-check 0 em falta

### v2.55 — Lote X completo: revogação do token WebCal, pré-visualização do digest, ⌘K nas notas, módulos na sílaba, calendário do formador (2026-09-27)
- [x] **Revogar o token WebCal (X-1)**: cartão "Calendário WebCal" no perfil (todas as áreas) — "Copiar URL WebCal" e "Gerar novo token" (`/api/ics?reset=1`, rotação só com sessão; quem só tem o token não o pode substituir); confirmação antes de revogar e aviso de que o URL antigo morre
- [x] **Pré-visualização do digest (X-2)**: cartão "Pré-visualizar digest" em Admin → Email — pesquisa o utilizador e vê EXACTAMENTE o resumo que ele receberia (estudante + formador, com a preferência actual); o modo `?preview=` reutiliza as MESMAS funções de composição do envio (refactor para helpers partilhados) e nunca envia nada; exige sessão de admin real mesmo sem CRON_SECRET
- [x] **⌘K procura no caderno (X-3)**: a pesquisa global também encontra o que está DENTRO das notas do próprio utilizador (filtro `user_id` + ilike no servidor) com excerto e salto directo para a aula
- [x] **Cabeçalhos de módulo na sílaba (X-4, parcial)**: linhas que são APENAS "Módulo 1" / "Unit 2" / "Capítulo 3" deixam de virar aulas — o esboço mostra "{m} cabeçalhos de módulo ignorados"; cabeçalho com texto real ("Módulo 3: Bancos de dados") fica como aula; o agrupamento completo espera os módulos no LMS (Lote Y)
- [x] **Calendário do formador na subscrição (X-5)**: o feed .ics/WebCal inclui também as aulas ao vivo e prazos dos cursos que o utilizador LECIONA (união com as inscrições) — o formador subscreve uma vez e tem a agenda toda no Google/Apple/Outlook
- [x] Higiene: SEM alterações de schema (nada a reparar nesta versão), +15 chaves i18n ×8 línguas — i18n-check 0 em falta, auditoria de uso 0

### v2.54 — Lote W completo: WebCal, sílabas sem IA, exportação do caderno, preferência de digest (2026-09-26)
- [x] **Subscrição WebCal (W-1)**: "Copiar URL WebCal" no calendário — URL com token pessoal (`/api/ics?token=…`) para o Google/Apple Calendar actualizar sozinho; token gerado pela BD e entregue só ao dono (`?info=1`), revocável em `user_prefs`
- [x] **Importação de sílabas sem IA (W-2)**: colar o plano (1 aula/linha) → numeração e marcadores removidos → esboço com "{n} aulas detectadas" → criar as aulas por ordem
- [x] **Caderno: exportação (W-3)**: botões MD/CSV no caderno do estudante — todas as notas do curso com título da aula e data (CSV com BOM)
- [x] **Preferência de digest (W-4)**: cartão "Resumo automático" no perfil com Semanal/Mensal/Desligado em `user_prefs`; cron semanal entrega 'weekly', corrida mensal nova (dia 1, `?mode=monthly`) entrega 'monthly', 'off' nunca recebe
- [x] Higiene: schema v2.54 (`user_prefs` com `ics_token` + `digest_freq`, RLS owner), /api/ics ×3 modos, /api/data user_prefs, cron mensal no vercel.json, +14 chaves i18n ×8 línguas — i18n-check 0 em falta

### v2.53 — Lote V completo: digest do formador, meta semanal de estudo, pacotes e brindes na loja, relatórios em PDF (2026-09-26)
- [x] **Digest semanal do formador (V-1)**: o cron de segundas passa a compor também um resumo para cada formador — inscrições novas da semana, dúvidas sem resposta (com extrato) e avaliações 👍/👎 recebidas; notificação interna com dedupe próprio (`idigest_…`), push best-effort e e-mail só com SMTP; um formador que também estuda recebe os dois resumos; botão manual do admin mostra os números dos formadores num 2.º toast
- [x] **Meta semanal de estudo (V-2)**: o estudante define quantas aulas quer concluir por semana (1–70) e o painel mostra o progresso da semana (desde a 2.ª-feira 00:00) com barra e celebração ao cumprir; tabela `study_goals` (upsert na linha própria, validação server-side)
- [x] **Pacotes com desconto na loja (V-3)**: admin cria pacotes de 2+ cosméticos não-VIP por preço único abaixo da soma; secção "Pacotes" na loja com itens incluídos (possuídos riscados) e poupança; o servidor só debita os itens em falta (rollback em falha); CRUD completo no gestor da loja
- [x] **Brindes automáticos por marcos (V-3)**: itens com `gift_trigger` entram GRÁTIS no inventário — `first_certificate` via TRIGGER em `certificates` (apanha todas as vias de emissão) e `streak_30` dentro do `touch_streak`; idempotente, com notificação "🎁 Brinde desbloqueado!"
- [x] **Relatórios do formador em PDF (V-4)**: botão "Versão PDF" abre `/reports/print` — página imprimível com cabeçalho CARSAI ACADEMY, resumo em 4 números e as 3 tabelas (retenção com satisfação, quizzes, aulas); "Imprimir / Guardar PDF" usa o diálogo do navegador
- [x] Higiene: schema v2.53 (`study_goals`, `shop_bundles`, `gift_trigger`, RPC `grant_milestone_gift`, trigger `trg_cert_gift`), views `study_week`/`shop_bundles`, `/api/shop` com `purchase_bundle`, +22 chaves i18n ×8 línguas — i18n-check 0 em falta, auditoria de uso 0

### v2.52 — Lote U completo: calendário .ics, avaliação 👍/👎 por aula, mapa de calor de estudo, push no digest semanal (2026-09-26)
- [x] **Exportar o calendário em .ics (U-1)**: botão "Adicionar ao calendário (.ics)" no calendário do estudante — o servidor gera um ficheiro iCalendar (RFC 5545) com prazos de trabalhos e aulas ao vivo dos cursos inscritos (−35 d → +210 d), alarme de 1 hora e deep-link para a aula/trabalho; abre em Google/Apple/Outlook sem credenciais externas
- [x] **Avaliação rápida por aula (U-3)**: 👍/👎 no player (entre o conteúdo e o Q&A) — 2.º clique remove o voto, clicar no outro troca-o (uma linha por aula/utilizador, validada no servidor com inscrição obrigatória); satisfação (% de 👍) nos relatórios do formador por aula e por curso, incluída nos CSV
- [x] **Mapa de calor de estudo (U-4)**: cartão no painel do estudante com os últimos 35 dias em grelha estilo GitHub (4 intensidades de laranja), "{n} dias activos nos últimos 35" e legenda — calculado server-side de `lesson_progress.completed_at` (view `study_heatmap`)
- [x] **Push no digest semanal (U-2)**: o resumo semanal vai também por push (VAPID + FCM) logo após a notificação interna — best-effort, com contagem `pushed` na resposta
- [x] Higiene: schema v2.52 (`lesson_ratings` com unique(lesson_id,user_id) + RLS owner), views `lesson_ratings_summary`/`study_heatmap`, rota `/api/ics`, +10 chaves i18n ×8 línguas — i18n-check 0 em falta, auditoria de uso 0

### v2.51 — Lote T completo + backlog: PWA offline, moderação do Q&A, PDF de trilha, lembretes do calendário, digest semanal, sub-contas institucionais, inventário da loja, pódio mensal, CarsaiBot no Q&A (2026-09-26)
- [x] **PWA offline shell (T-1)**: service worker com cache das páginas visitadas (SWR 3 s) + fallback `/offline.html`; estáticos em cache-first; `/api/` nunca em cache; registado globalmente (salta Cordova)
- [x] **Moderação do Q&A (T-2)**: `admin/qa` com abas (todas/sem resposta/respondidas/ocultas), pesquisa, ocultar/mostrar (coluna `hidden`), apagar individual e em massa
- [x] **Certificado de trilha em PDF (T-3)**: página de impressão dedicada `certificate/path/<serial>` (A4 paisagem, QR + serial + URL de verificação)
- [x] **Notificações do calendário (T-4)**: cron horário + gatilho ao abrir o calendário + botão manual no admin; "Hoje" / "Falta 1 hora" idempotentes (`dedupe_key`) com push
- [x] **Digest semanal (T-5)**: cron de segundas 08:00 + botão manual; notificação interna sempre (dedupe por semana ISO), e-mail só com SMTP (estado honesto `smtp_not_configured`)
- [x] **Sub-contas institucionais (B-1)**: criar estudantes individual/em lote, turma (cohort), activar/suspender, reenviar convite, apagar — painel "Contas de estudantes" na área da instituição
- [x] **Loja com inventário (B-2)**: stock limitado (restantes/esgotado, 409), coleções sazonais com prazo (410) e filtro por coleção
- [x] **Emblemas mensais de categoria (B-3)**: pódio top 3 por categoria (cron do dia 1 + botão "Fechar mês anterior"), notificação aos vencedores, emblema `cat_champ` ao 1.º
- [x] **CarsaiBot no Q&A (B-5)**: sugestão de resposta via RAG dos materiais do curso (`knowledge_chunks` + IA), aprovada pelo formador antes de publicar
- [x] **Higiene e qualidade**: 38 imagens de preview removidas do repo; auditor i18n corrigido (varria só a 1.ª chave por linha) e 65 chaves em falta detectadas + adicionadas ×8 línguas; 5 erros de TypeScript do lote reparados

### v2.50 — Lote S completo + backlog parcial + conferência de traduções (2026-09-26)
- [x] **Dúvidas & respostas por aula**: painel "Dúvidas da aula" na sala de aula (pergunta o estudante inscrito, responde o formador/admin no gestor de aulas), destaque sem-resposta, notificações automáticas nos dois sentidos, apagar a própria dúvida sem resposta (tabela nova `lesson_qa`)
- [x] **Caderno do estudante**: notas privadas por aula com gravação automática + pesquisa nas notas do curso com salto para a aula (tabela nova `lesson_notes`, owner-only)
- [x] **Calendário do estudante**: vista mensal em `student/calendar` com prazos de trabalhos e aulas ao vivo, hoje destacado, lista do dia com salto directo
- [x] **Relatórios do formador**: `instructor/reports` com retenção por curso, resultados dos quizzes e aulas mais assistidas — tudo exportável em CSV
- [x] **Certificados com QR → `/verify/<serial>`**: deep-link limpo nos QR de curso e trilha; certificado de trilha agora também com QR no cartão
- [x] **Cupões para trilhas**: cupão restrito a trilha no admin, aplicado no certificado da trilha com desconto validado no servidor; 100% emite logo
- [x] **Pesquisa global unificada**: ⌘K procura cursos, trilhas, posts e aulas (título + conteúdo via `knowledge_chunks`) com excerto
- [x] **Recomendação "próximo curso"**: cartão no painel quando não há curso a meio (trilha → categoria → destaque)
- [x] **Ranking por categoria**: top 50 por categoria em `/ranking` (100 × cursos + 10 × aulas concluídas)
- [x] **Traduções conferidas**: 7 chaves da v2.47 com valores PT/EN/ES nas secções FR/DE/AR/SW/ZH repostas com as traduções correctas; i18n-check 0 faltas ×8 línguas; auditoria de uso: 0 chaves usadas-não-definidas

### v2.49 — formador declara carga horária + player melhorado (fecha o roadmap antigo) (2026-09-25)
- [x] **Carga horária pelo formador**: o formulário do curso do formador ganha o campo "Carga horária (horas)" (antes só o admin podia definir; enviado no payload e usado em toda a plataforma)
- [x] **Player de vídeo melhorado (fecha o último item P2)**: vídeo directo ganha barra própria — recuar/avançar 10 s, velocidade 0,75×–2× (aplicada ao elemento), mini-janela PiP e ecrã inteiro; YouTube mantém os controlos próprios; i18n +4 chaves ×8

### v2.48 — duração real dos cursos + carga horária ("duração na trilha não combina com a do curso — há curso com apenas 8 mins") (2026-09-25)
- [x] **Causa raiz**: o campo `courses.duration` era lido de TRÊS maneiras — editor do admin "(min)", página do curso "h", trilha tratava como minutos → curso de 8 h aparecia como "8 min"
- [x] **Duração ≠ carga horária**: DURAÇÃO = tempo real do conteúdo, calculada da soma das aulas (idêntica em toda a plataforma); CARGA HORÁRIA = horas declaradas pelo formador/admin (campo existente, etiqueta corrigida para "Carga horária (horas)")
- [x] Página do curso: "Duração" calculada das aulas + "Carga horária: Xh" separada; trilha: duração real por curso e total, + carga horária total; view `paths_public` devolve `lesson_min`/`total_lesson_min`
- [x] Tema: o ambiente não mudar a cor do texto foi considerado aceitável — "podemos deixar assim" (sem alteração)

### v2.47 — lote R completo: responsividade global, continuar no topo, progresso global, auto-avanço, +9 temas, conquistas com filtros (2026-09-25)
- [x] **Imagem da trilha nos detalhes quebrava a responsividade** — causa raiz: páginas como flex-items com `mx-auto` ficam com largura `fit-content` (min-content 450px > ecrã 390px); o wrapper de rotas força agora `w-full` em TODAS as páginas (scrollWidth 450→390, verificado em produção)
- [x] **"Continuar" no topo do painel do estudante** (lote R-1) + **progresso global** de todas as inscrições (R-3)
- [x] **Sala de aula**: auto-avanço para a aula seguinte após concluir + chip "Aula concluída" no estado feito (R-2; o falso "Sem permissão" ao concluir já tinha sido corrigido na v2.43 com recálculo server-side)
- [x] **+5 accents (Rosa/Dourado/Teal/Céu/Magenta) + 4 ambientes (Areia/Lavanda/Menta/Ardósia)** com variantes clara/escura (R-6)
- [x] **Conquistas: separadores Todas/Conquistadas/Bloqueadas** com contagens (R-9)
- [x] Itens do lote R já entregues antes: botão de inscrição em trilhas no celular (R-4, v2.45), e-mail de recuperação + admin muda senha (R-5, v2.43), página de formadores com estatísticas (R-7, v2.43), miniatura+categoria do blog (R-8, v2.43)

### v2.40 — capas de perfil (loja + upload VIP), cursos relacionados, prévia única, responsividade do curso (2026-09-23)
- [x] **Capa (banner) no perfil**: novo tipo `cover` na loja (4 capas gradiente iniciais + criação pelo admin com imagem/GIF ou gradiente); **utilizadores comuns escolhem/compram na loja**; **VIP activos, verificados e admin carregam a sua imagem ou GIF** (até 1,5 MB, GIF mantém animação) na edição do perfil; capa no cartão de identidade (todas as áreas) e no perfil público /u/; garantia por trigger SQL (`enforce_cover_upload`)
- [x] **Cursos relacionados abaixo do curso**: até 4 cartões — primeiro da mesma TRILHA, depois da mesma CATEGORIA — calculados no servidor no course_detail
- [x] **Prévia única de verdade**: aula marcada `is_preview` no editor (switch próprio, já separado do "Gratuita") ou, sem marca, a PRIMEIRA aula; aulas gratuitas deixaram de virar prévias automáticas; migração preserva cursos com uma única aula gratuita
- [x] **Responsividade da página do curso**: `grid-cols-1` base + `min-w-0` nas colunas + currículo com `flex-wrap` — fim do scroll horizontal no telemóvel (489px→390px); perfil público /u/ com espaçamento lateral próprio
- [x] **Logos do herói preenchem o círculo**: `object-cover` sem padding (fim dos "quadrados dentro de círculos")
- [x] **Fix**: equipar um cosmético desequipava os outros tipos (tag/moldura/capa desequipavam-se entre si) — agora só do mesmo tipo

### v2.39 — perfis públicos/@username, amizades, grupos de estudo com auditoria, voz nativa do chatbot, correcção de cartões no mobile (2026-09-23)
- [x] **Perfis públicos `/u/<username>`**: avatar, bio, emblemas, data de membro, contagem de amigos; cursos inscritos visíveis para **amigos aceites** (com aviso de privacidade para os restantes); @username editável no Perfil (validado no servidor, gerado automaticamente para contas existentes)
- [x] **Amizades**: adicionar por @username/nome, aceitar/recusar, reenviar após recusa, pedido mútuo aceita-se sozinho; amigos conversam directamente (contactos das DMs incluem amigos) e mencionam-se em grupos
- [x] **Grupos de estudo com auditoria completa**: grupos de formadores (adicionam os seus estudantes + amigos, validado no servidor), estudantes precisam de **VIP** para criar e só adicionam **amigos**; chat com polling, gestão de membros e trilha `group_audit` para admin (criação/edição/entrada/remoção/saída/apagar mensagem)
- [x] **Menções @username**: `@username` em grupos e DMs destaca e notifica a pessoa mencionada (associação verificada no servidor)
- [x] **Voz do chatbot 100% nativa**: TTS por `speechSynthesis` (vozes do sistema, sem tokens), STT por Web Speech API / plugin cordova; rotas `/api/tts` + `/api/stt` removidas
- [x] **Correcção de cartões no mobile**: ícone empilha acima do texto, quebra por palavras em vez de letra a letra/reticências (StatCard em 6 dashboards)
- [x] **Correcções de CI**: build Windows — repository+author no desktop/package.json + `--publish never`; build Android — cordova 13 do próprio projecto (fix do exit code no Node 22)



### v2.38 — preview lessons, collaborator/sponsor sliders, recipient checklist, notification management, Discord, i18n language fixes (2026-09-23)
- [x] **Preview lesson per course**: one lesson marked as free preview, watchable by any visitor in a dialog (single-preview enforced in the editors)
- [x] **Collaborator slider in the hero** (beside the divider) + **sponsor slider before the footer** on Home/About — logos managed as base64 in Admin → Collaboration
- [x] **Recipient checklist** for notifications and email (searchable user list, select all/none) replacing manual typing
- [x] **Users delete / mark-read notifications** (per item + "delete read")
- [x] **Discord integration**: event mirror via webhook (payments, enrollments, certificates, posts, donations, announcements), public invite in the footer, test button and a standalone bot (`!carsai` commands)
- [x] **Release tags**: `tag-release.mjs` tags & pushes `v*` after deploys to trigger the build workflows
- [x] **i18n language fixes**: pt Spanish leftovers, sw Chinese leftovers, fr/de Arabic leftovers + stale 20/25% rates rewritten in all 8 languages (2164 keys, 0 missing)


### v2.37 — navegação restaurada, logo da marca, IA sem fallback local, slugs nos URLs, SEO por página (2026-09-22)
- [x] **FIX crítico de navegação**: desde a v2.35 todas as páginas ficavam presas no home (o URL mudava, a vista não) — o `initRouter` + sessão/definições foram restaurados no componente certo / critical routing fix (router init lost in v2.35)
- [x] **Logo do herói corrigido**: `/logo.svg` era o logótipo z.ai — o herói usa a marca oficial CARSAI ACADEMY (`/logo.png`) e o SVG passa a ser marca vetorial própria (C + capa) / real platform logo in the hero
- [x] **Chatbot 100% IA**: CarsaiBrain deixou de responder — é só contexto (catálogo, gamificação, página actual, RAG); sem provedor disponível mostra erro claro traduzido / AI-only answers, CarsaiBrain context-only
- [x] **IA on-device removida** (downloads de ~100–350 MB que nunca terminavam): módulo, UI e chaves i18n apagadas / on-device AI removed
- [x] **Cadeia de provedores por env**: fallback automático ZAI_BASE_URL → OPENROUTER → GROQ → OPENAI → GEMINI (chat, quizzes e diagnóstico admin) / env-based provider fallback
- [x] **Slugs nos URLs**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/courses?cat=<slug>` (cartões e atalhos usam slug; `?id=` continua a funcionar) / slug-based URLs
- [x] **SEO por página**: título/descrição/imagem por URL (catch-all `generateMetadata`), OG real de cursos (`/api/thumb`) e posts com excerto + capa (`/api/cover` nova), canonical `/c/*` e `/b/*`, áreas com `noindex`, sitemap com as novas formas / per-page SEO with real previews
- [x] i18n: 1 nova + 10 removidas + 2 reescritas × 8 idiomas — 2112 chaves, 0 em falta

### v2.36 — rubricas nos trabalhos, PDFs offline + voz nativa (APK), cache alargada (2026-09-22)
- [x] **Rubricas nos trabalhos**: rubrica opcional no editor de aulas (até 10 critérios com pontos máximos) — a correcção passa a ter pontos por critério e **calcula a nota automaticamente** (0–100%) / assignment rubrics with auto-computed grade
- [x] **Decomposição da nota para o estudante**: entregas corrigidas mostram pontos por critério (`pontos/máx.` + barras) por baixo da nota final / rubric breakdown shown to the student
- [x] **PDF das aulas descarregável na web** (botão "Descarregar PDF") — e **offline na app Android** via `cordova-plugin-file` ("Guardar no dispositivo", estado por aula) / PDF download on web + offline save in the APK
- [x] **Voz do CarsaiBot na app nativa**: reconhecimento de fala nativo (`cordova-plugin-speechrecognition`) no idioma do widget; caminho WebView mantido como alternativa / native STT in the APK
- [x] **Cache de convidados alargada** a 8 vistas públicas (catálogo, trilhas, detalhe do curso, perfis públicos, blog, stats, ranking) com chaves por parâmetros / guest cache widened
- [x] **Índices para listagens grandes**: logs de actividade, progresso, inscrições / indexes for large listings
- [x] i18n: 14 chaves novas × 8 idiomas — 2121 chaves, 0 em falta

### v2.35 — certificados de trilha, push real (Web Push/VAPID), monitorização (2026-09-22)
- [x] **Certificados de trilha**: concluir todos os cursos publicados de uma trilha → cartão dourado em *As minhas trilhas* → pedido pago (auto + manual, taxa `path_cert_fee` 250 MT, 0 = grátis) emitido **no servidor na aprovação**; seriais `CARSP-…` verificáveis em `/verify` com o **tipo** (curso/trilha) / path certificates with public verification
- [x] **Push real (Web Push/VAPID)**: permissão, service worker `/sw.js`, subscrições guardadas no servidor, subs expiradas limpas (404/410); admin gera as chaves com um botão (sem terminal); FCM legado mantido para apps nativas / real browser push with VAPID
- [x] **Cartão "Ativar push"** nos cinco perfis por área / push opt-in card on all area profiles
- [x] **Monitorização de erros do cliente**: gancho global `onerror`/`unhandledrejection` → `/api/errors` (com limite, silencioso) → painel **Admin → Erros** (filtros, pilha, marcar resolvido, eliminar) / client error monitoring
- [x] **Monitorização de uptime**: `uptime.yml` faz ping ao `/api/health` a cada 15 min, abre/actualiza issue 🚨 em falha e fecha automaticamente na recuperação; `/api/health` reporta versão + latência da BD / uptime monitoring with auto-issues
- [x] i18n: 49 chaves novas × 8 idiomas — 2107 chaves, 0 em falta

### v2.34 — ferramentas, KYC completo, taxas 25–30% + materiais 15%, áreas /organisation e /partner, perfil por área (2026-09-22)
- [x] **Ferramentas com catálogo**: nome, descrição e ícone por ferramenta + 3 novas — **Conversor MZN↔USD** (taxa da plataforma), **Calculadora de notas** (média ponderada + nota no exame) e **Checklist de estudos** (prazos e progresso)
- [x] **KYC completo**: BI/Passaporte/Carta de condução (frente + verso), certificado + instituição, **CV**, **foto tipo passe**, nacionalidade — tudo base64 / complete KYC with every document in base64
- [x] **Revisão KYC inline**: o admin vê TODOS os documentos renderizados (imagens + PDFs, CV incluído), sem zip
- [x] **Área `/organisation/*`**: dashboard, membros, cursos, aulas, auditoria, comunicação/notificações, receitas, definições e perfil — shell teal próprio
- [x] **Área `/partner/*`**: anúncios com planos Grátis/Básico/Premium (1/5/15 activos, aplicados no servidor) + moderação, blog em rascunho, estatísticas; admin associa conta + plano
- [x] **Perfil por área**: `student/profile`, `instructor/profile`, `admin/profile`, `organisation/profile`, `partner/profile` (`/profile` redirecciona)
- [x] **Taxas (antes "comissões")**: cursos **25% verificado / 30% não verificado** (instituição: 15/20% + 10%, total 25/30%) · **materiais 15%** — editáveis no admin
- [x] i18n: 192 chaves novas + 15 actualizações × 8 idiomas — 2058 chaves, 0 em falta

### v2.33 — certificados pagos, mínimos de saque por verificação, conversão USD, logo no herói, últimos posts (2026-09-22)
- [x] **Certificados pagos (250 MT)**: concluir um curso mostra o cartão "Certificado disponível" (taxa configurável, 0 = grátis); pedido por provedores automáticos ou métodos manuais; **emitido no servidor quando o pagamento é aprovado** + notificação — corrigido também o bug silencioso de RLS que impedia qualquer emissão client-side / certificado pago com emissão no servidor
- [x] **Mínimo de saque por verificação**: **2 500 MT (verificado) / 5 000 MT (não verificado)** — imposto no servidor e mostrado na página de saques / mínimos por estado de verificação
- [x] **Conversão automática MZN→USD**: moeda por método (MZN/USD/ZAR/EUR), equivalente em USD mostrado no checkout e no Premium, taxa configurável pelo admin (`usd_mzn_rate`); montantes de Stripe/PayPal convertidos **no servidor** (corrigido o bug de cobrar MT como USD directo)
- [x] **Responsividade da página Premium**: triggers limitados + itens quebram nomes longos (nome + nº de conta) + popup nunca ultrapassa o ecrã / deixa de esticar a página lateralmente
- [x] **Logo no herói (preto/vermelho)**: marca Carsai com brilho vermelho no herói da página inicial
- [x] **Secção "Últimos posts"**: os 3 posts mais recentes abaixo dos cursos em destaque
- [x] i18n: 23 chaves novas × 8 idiomas — 1866 chaves, 0 em falta

### v2.32 — saques (payouts) com aprovação do admin, ganhos só no líquido (2026-09-22)
- [x] **Página de Saques (`/instructor/withdrawals`)**: cartões de saldo (disponível/em análise/já sacado), **gestor de métodos de pagamento** (M-Pesa/e-Mola/mKesh = carteiras auto; banco/outro = manual), método predefinido, pedido com mínimo + saldo guardado no servidor, histórico com estados / withdrawals page with payment methods and history
- [x] **Gestão de saques pelo admin (`/admin/withdrawals`)**: fila de pendentes com totais, filtro por estado, Aprovar / Recusar com motivo (o valor volta ao saldo) / Marcar como pago com referência — o formador é notificado em cada decisão / admin withdrawal management with notifications
- [x] **Ganhos só no líquido**: a comissão da plataforma (20/25% independente · 10+10% instituição) é descontada antes do crédito — o formador só vê e levanta a parte líquida; Ganhos abre com "Disponível para saque" e mostra o líquido por inscrição / net-only earnings view
- [x] **Comissões de instituição levantáveis**: o dono da instituição levanta os 10% da instituição na mesma página / institution commissions withdrawable by the owner
- [x] i18n: 68 chaves novas × 8 idiomas (`wd.*` + corrigidas `c.approve`/`c.reject` em falta) — 1843 chaves, 0 em falta

### v2.31 — marketplace de materiais (MT), verificação KYC, instituições, comissões, filtros da loja, atalhos, Premium (2026-09-22)
- [x] **Marketplace de materiais em Meticais (MT)**: instituições e formadores submetem livros/manuais/slides/exercícios à venda (MZN); estudantes compram com comprovativo M-Pesa/e-Mola/transferência; admin aprova; descarrego seguro (`/api/file`) desbloqueado após aprovação / materials marketplace with manual payment in MZN
- [x] **Verificação de formadores (KYC)**: submeter BI/certificado/diploma → revisão do admin → **selo Verificado** em toda a UI + notificação; limitações de não verificados: comissão 25%, só materiais gratuitos / KYC verification with badge and unverified limitations
- [x] **Instituições**: criar (dono) ou pedir para entrar; o dono aprova membros; admin verifica/suspende instituições; o perfil público mostra a instituição / institutions with owner, join requests and admin verification
- [x] **Repartição de receitas (comissões)**: livro `earnings_ledger` em cada pagamento/venda aprovada — independentes 20%/25% (verificado/não verificado); formadores de instituição: plataforma 10% (+5% se não verificado) + instituição 10%, que paga o formador; líquido do formador + relatório de Comissões do admin / revenue split with report
- [x] **Mais filtros na loja**: forma (pílula/arredondada/quadrada/hexágono/escudo/anel), só GIF, intervalo de preço, novidades, limpar filtros / shop shape/GIF/price-range/newest filters
- [x] **Atalhos de teclado**: ? abre a ajuda; d/c/m/l/n/p navegam; / ou Ctrl+K pesquisa — sem interferir com a escrita / global keyboard shortcuts
- [x] **Premium actualizado**: 1 curso à escolha + cupão com 5 usos a 50% de desconto (configurável) / Premium benefits: 1 course + 5-use 50% coupon
- [x] **Polish das tabelas**: cabeçalho destacado, zebra, hover / table header + zebra polish
- [x] i18n: 203 chaves novas × 8 idiomas (materiais/KYC/instituições/comissões/atalhos/filtros) — 1775 chaves, 0 em falta

### v2.30 — tabelas a sério, limpeza de registos, diagnóstico IA, abas mobile, QuillJS nos anúncios, perfil por área, i18n (2026-09-21)
- [x] **Tabelas a sério**: células com largura mínima (fim do texto quebrado a cada 1-2 letras), scroll horizontal nos cartões e bordas claras em todas as células (linhas e colunas) / proper tables with min-width cells and clear borders
- [x] **"Limpar conversas"/"Limpar registos" corrigido**: o DELETE passa a levar sempre um WHERE — acabou o erro "DELETE requires a WHERE clause" / log clearing always sends a WHERE filter
- [x] **IA com diagnóstico**: modelo por omissão de cada provedor (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) — corrigido o "nenhum provedor configurado" mesmo com provedor definido; o erro da geração de perguntas indica o motivo real (HTTP); chave do painel tentada na API pública da Z.ai / per-provider default models + real error reasons
- [x] **Abas quebram em linhas no mobile** em vez de estourarem o ecrã / tabs wrap into rows on mobile
- [x] **QuillJS nos anúncios**: tipos Texto e HTML usam o editor enriquecido; pré-visualização e slot público renderizam formatado; anúncios antigos continuam a funcionar / rich-text editor for text/HTML ads
- [x] **Perfil por área**: estudante (cursos/progresso/cosméticos/colecções), formador (estatísticas de docência, próprios cursos, inscrições recentes) e admin (números da plataforma, 9 atalhos de administração, cartão de segurança) — blocos partilhados em `profile-shared.tsx` / distinct profile pages per role
- [x] **Buracos de i18n fechados**: `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` traduzidos ×8; selos coloridos por tipo de notificação / dynamic-key translations

### v2.29 — Jitsi embutido, modal de notificações, loja em abas + filtros, perfil enriquecido, thumbnails (2026-09-21)
- [x] **Embed nativo do Jitsi**: cada aula ao vivo tem uma sala Jitsi embutida — botão "Abrir sala" no formador, estudantes entram incorporados pela página Ao vivo e pela sala da aula; sala privada automática quando não há link externo; Meet/Zoom/Teams continuam a abrir fora / native Jitsi embed for live classes
- [x] **Modal de detalhes das notificações**: clicar abre um modal (tipo, título, mensagem completa, data) com o botão "Abrir link anexado" (externo → nova janela, interno → navega); abrir marca como lida / notification details modal
- [x] **Loja em abas com cosméticos únicos + filtros**: abas Tags / Molduras / VIP com barra de filtros por aba — pesquisa, categoria, raridade, ordenação (preço ↑/↓, raridade), só animados, só possuídos, com pontos suficientes / shop tabs with filters
- [x] **Perfil enriquecido**: identidade com cosméticos equipados + VIP + ranking, cartões de estatísticas, "Os meus cosméticos" com equipar/desequipar, cursos inscritos com progresso e estados, "Colecções" (certificados + verificação, medalhas) / rich profile page
- [x] **Categorias de cosméticos**: novo campo `category` nos itens da loja a alimentar o filtro; itens semeados categorizados (idempotente) / cosmetic categories
- [x] **Thumbnails dos cursos sem cortes**: capa mais alta (16:10) com a imagem inteira (object-contain) sobre fundo desfocado da própria imagem (cartões + herói do curso) / thumbnails no longer cropped
- [x] i18n: 37 chaves novas × 8 idiomas — 0 em falta; schema v2.29 (shop_items.category)

### v2.28 — Formador: páginas Aulas, Avaliações e Ao vivo + página Ao vivo do estudante (2026-09-21)
- [x] **Página "Aulas" do formador**: gestão directa de aulas por curso (adicionar/editar/reordenar/apagar, todos os tipos incl. ao vivo) sem passar pelo editor de curso / dedicated cross-course lessons page
- [x] **Página "Avaliações" do formador**: separadores Quizzes (builder completo) e Trabalhos (prazos, entregas pendentes, correcção directa) / instructor assessments hub
- [x] **Página "Ao vivo" do formador**: agendamento rápido, próximas/terminadas, copiar link, editar e "Avisar alunos" (notificação in-app a todos os inscritos) / live-classes manager with student notifications
- [x] **Página "Ao vivo" do estudante**: aulas ao vivo dos cursos inscritos — a decorrer com entrada directa, próximas com contagem decrescente e Google Calendar / student live page
- [x] **Correcções de permissões**: formador já consegue editar perguntas de quizzes existentes (curso resolvido por quiz_id/lesson_id/id na política do `/api/data`); datas agendadas já não são apagadas ao regravar sem alterações
- [x] i18n: 25 chaves novas × 8 idiomas — 0 em falta

### v2.25 — Checkout de matrícula, perfil público do formador, progressão de aulas, Cordova + app Windows (2026-09-21)
- [x] **Checkout de matrícula**: "Inscrever-se" em curso pago leva à página de checkout (resumo + cupom/bolsa + total); métodos automáticos vão directo ao provedor e voltam como aprovados/cancelados; métodos manuais ficam pendentes até enviar o comprovativo / enrollment checkout flow
- [x] **Perfil público do formador**: clicar no nome do formador no curso ou no cartão abre página pública com bio, avatar, estatísticas e cursos publicados (vista `instructor_public`) / public instructor profile
- [x] **Progressão sequencial de aulas**: cadeados na lista, "Seguinte" bloqueado até concluir, deep-links corrigidos e validação server-side no `lesson_progress` / sequential lesson progression (server-enforced)
- [x] **Vídeo concluído automaticamente a 100%**: YouTube (postMessage infoDelivery) e vídeos directos (timeupdate) / video auto-complete
- [x] **Wizard com ambiente**: preenche credenciais do `.env`/Vercel, chips de detecção e "Aplicar schema" server-side (`SUPABASE_DB_URL` ou Management API) — sem SQL Editor / wizard env integration
- [x] **Sidebar pública com ícones + mais opções**: ícones em todas as entradas, termos/privacidade adicionados, versão visível / sidebar icons
- [x] **App Windows (Electron)**: instalador NSIS + portátil no workflow `windows-build` / Windows desktop app
- [x] **Capacitor → Cordova**: config.xml, plugins nativos, ícones android por densidade, workflow android-build reescrito / Cordova migration
- [x] **Overflow/responsividade**: overflow-wrap global, tabelas com scroll horizontal, conteúdo rico limitado aos cards / overflow fixes
- [x] **Documentação bilingue separada**: README/CHANGELOG/ROADMAP/CONTRIBUTING/CONDUCT/INSTALAÇÃO/BACKUP em `*.md` (EN) + `*.pt.md` (PT), README novo com badges / docs split
- [x] **Nota de projecto**: rodapé e docs deixam claro que Carsai Mozambique/LMS/CarsaiDev não são empresas — projecto independente / independent-project note
- [x] i18n: 29 chaves novas × 8 idiomas — 1430 × 8, 0 em falta


### v2.24 — MFA/TOTP admin, rate limiting distribuído, backup, sugestões com prazos (2026-09-21)
- [x] **MFA para admins (P4)**: aba **Segurança** nas Configurações com activação TOTP (QR + chave manual + código de 6 dígitos); o login passa a exigir o **código da aplicação autenticadora** quando activo (2.º passo dedicado, cookie de pré-sessão curto e assinado); operações sensíveis do gestor de BD (SQL, criar/editar/apagar, backup) exigem a verificação (AAL2) / admin TOTP MFA end-to-end
- [x] **Rate limiting distribuído (P4)**: RPC atómica `rate_limit_hit` no Postgres com contadores partilhados entre instâncias serverless; aplicada em auth, recuperação, checkout, chat, loja e editor SQL; *fallback* em memória / distributed rate limiting
- [x] **Backup automático/exports + runbook (P4, parte)**: cartão "Backup completo" no gestor de BD exporta todas as tabelas em JSON (1000 reg/tabela); runbook `docs/BACKUP-RESTAURO.md` com restauro parcial/total e checklist / full JSON backup + restore runbook
- [x] **Medalhas por avaliação de formadores (P2)**: medalha automática "Crítico Construtivo" na primeira avaliação de um curso / automatic first-review badge
- [x] **Sugestões proactivas: prazos (P3, parte)**: "Sugestões para hoje" mostra trabalhos com entrega nos próximos 7 dias e aulas ao vivo agendadas (vista `student_deadlines`) / deadline suggestions
- [x] **Testes E2E no pipeline (P4, parte)**: workflow `smoke` (GitHub Actions) — versão no rodapé, páginas públicas e APIs após cada deploy + diariamente / production smoke tests in CI
- [x] i18n: 26 chaves novas × 8 idiomas — 1401 chaves × 8, 0 em falta

### v2.23 — Assinatura Premium, Bolsas por mérito, IVA nas facturas (2026-09-21)
- [x] **Assinatura Premium (P5)**: página pública `/premium` com planos mensal/anual e benefícios; checkout automático (Stripe/PayPal/M-Pesa/e-Mola) **e** transferência manual com comprovativo; preços definidos no servidor (Configurações → Pagamentos); aprovação estende `vip_until` com idempotência + notificação; assinantes inscrevem-se **grátis** em cursos pagos (badge "Incluído no Premium" no curso, botão directo nos pagamentos) / premium subscription end-to-end
- [x] **Bolsas por mérito (P1)**: regras admin (`/admin/merit`) com desconto % ou inscrição grátis por pontos, ofensiva e cursos concluídos; âmbito todos/curso + janela de datas; avaliação e aplicação **server-side** (desconto automático no pagamento; inscrição grátis directa); badge no curso e testador de elegibilidade no admin / merit scholarships
- [x] **Guard de cursos pagos**: inscrição por API em curso pago exige pagamento aprovado, Premium activo ou bolsa grátis — fecha buraco de acesso antigo / paid-course enrolment guard
- [x] **IVA nas facturas**: nome + taxa do imposto nas Configurações; `issue_invoice` com snapshot e breakdown com imposto incluído (subtotal + imposto + total) na página da factura / tax-inclusive invoices
- [x] i18n: 73 chaves novas × 8 idiomas — 1375 chaves × 8, 0 em falta

### v2.22 — Matrícula em lote, pré-requisitos rígidos, facturas (2026-09-21)
- [x] **Matrícula em lote institucional** (P5): cola a lista de e-mails e inscreve todos no curso — quem já tem conta é inscrito, quem não tem recebe **conta criada automaticamente** com palavra-passe temporária e **link de configuração de acesso** copiável; convite por e-mail brandido com SMTP; relatório por e-mail + registo em `activity_logs`; disponível ao admin (todos os cursos) e ao formador (próprios cursos) em `admin/bulk-enroll` e `instructor/bulk-enroll` / bulk enrollment for schools & companies
- [x] **Pré-requisitos rígidos em trilhas** (P2): interruptor "Modo sequencial" no admin; bloqueio por cadeado no detalhe da trilha e nas "Minhas trilhas"; **reforçado no servidor** — inscrição no curso seguinte é recusada até concluir os anteriores / rigid sequential prerequisites, server-enforced
- [x] **Facturas automáticas** (P1): número fiscal sequencial por ano (INV-2026-000123) emitido na aprovação de pagamentos e doações (manual e automática), snapshot fiscal da organização; página `/invoice` com impressão PDF; botões "Factura" no estudante/admin; dados de facturação (organização/NIF/endereço) em Configurações → Pagamentos / fiscal invoices end-to-end
- [x] **Cache nas listagens públicas** (P4, parcial): `courses_public` e `paths_public` de convidados servidos de cache em memória (TTL 60s) / guest-view caching
- [x] i18n: 45 chaves novas × 8 idiomas — 1302 chaves × 8, 0 em falta

### v2.20 — Editor SQL no gestor de BD, OAuth Google/GitHub, CTAs para logados (2026-09-20)
- [x] **Editor SQL** (Admin → Base de Dados): executa consultas sem sair da plataforma — divisor de instruções próprio (strings, dollar-quotes, comentários), resultados em tabela (SELECT até 500 linhas), OK para DDL/DML, para no primeiro erro, Ctrl+Enter, última consulta guardada; segurança em dupla barreira (`exec_sql` SECURITY DEFINER com guard do papel do JWT + REVOKE/GRANT service_role, API só-admin com rate-limit e auditoria em `activity_logs`) / SQL editor in the admin DB manager
- [x] **Entrar com Google e GitHub**: botões com logótipos oficiais na autenticação, **visíveis só quando o provedor está activado no Supabase** (deteção via `/auth/v1/settings`); validação server-side do token + auto-criação de perfil + sessão httpOnly; preserva o redirect e reporta erros do provedor / Supabase OAuth with provider gating
- [x] **CTAs para utilizadores logados**: hero "Ir para a área do estudante/formador/administração" e "Começar agora" → "Explorar cursos" (home + virar-formador); zero botões de login/registo com sessão iniciada / logged-in CTA replacements
- [x] **FIX i18n**: chave crua `ad.chatbotLog` (Registo do bot) traduzida nos 8 idiomas; auditoria de uso reforçada para navs (`{ key: 'x.y' }`) — 1209 chaves × 8, 0 em falta / raw key fixed

### v2.19 — Notificações em todas as áreas + Mensagens com elegibilidade (2026-09-19)
- [x] **Página de notificações em cada área**: estudante, formador (nova) e admin; não lidas com destaque, "marcar todas como lidas", clique navega pelo link; sino do header aponta sempre à página da área / per-area notifications
- [x] **Envio com e-mail + push**: formulário admin (todos / por cargo / utilizador), fan-out in-app com leitura individual, e-mail brandido no idioma de cada destinatário (SMTP + toggle global), push **FCM-ready** (`push_tokens` multi-dispositivo + envio implementado, activa com a server key) / notifications with per-language email + FCM-ready push
- [x] **Auditoria de envio**: aba Enviadas com criador, destinatário e canais entregues (`emailed_at`/`pushed_at`) / send audit trail
- [x] **Mensagens restritas por inscrição**: estudante ↔ formadores dos seus cursos; formador ↔ alunos inscritos; validação no servidor (`/api/data`) e na vista `chat_contacts`; avatares nas conversas / enrollment-based chat
- [x] **Moderação admin**: `admin/messages` lista todas as conversas, auditoria read-only, apagar mensagens/conversas; o admin não inicia chats / admin moderation console
- [x] **FIX crítico**: deletes da UI falhavam desde a v2.0 (`payload !== undefined` no executor) — cursos, aulas, quizzes, categorias, cupons, posts, etc. voltaram a eliminar / all UI deletes restored
- [x] **FIX segurança**: leitura de conversas alheias por id e updates de notificações de outros utilizadores encerrados / access holes closed
- [x] i18n: 29 chaves novas × 8 idiomas — 1181 chaves × 8, 0 em falta

### v2.18 — Pagamentos automáticos, Loja, Anúncios, RAG de ficheiros, Ambientes (2026-09-19)
- [x] **Pagamentos automáticos + manuais** (roadmap P1 parcial ✓): clientes REST próprios para **Stripe** (Checkout), **PayPal** (Orders v2), **M-Pesa** (Vodacom OpenAPI C2B push + consulta) e **e-Mola** (Movam configurável); cadeia checkout → confirm/webhook aprova e inscreve automaticamente; métodos manuais (transferência + comprovativo) mantidos; doações com **Buy Me a Coffee, Ko-fi, GitHub Sponsors e Patreon** + checkout automático / Stripe, PayPal, M-Pesa, e-Mola clients + donation support links
- [x] **Loja de tags, molduras e VIP comprada com pontos**: `/student/shop` (saldo, catálogo por tipo, raridades, equipar) + `/admin/shop` (CRUD + atribuição manual); VIP com badge dourado / points-based cosmetics shop
- [x] **Tags e molduras em todo lugar**: moldura-anel no avatar (sidebars, leaderboard) e tag equipada junto ao nome / equipped cosmetics everywhere
- [x] **Anúncios em base64** (HTML/JS/texto/imagem/vídeo) com placements (home/cursos/blog/dashboards) e gestão `/admin/ads` com preview / ads system
- [x] **RAG de ficheiros**: upload PDF (unpdf)/TXT/MD na base de conhecimento do CarsaiBot / knowledge base file uploads
- [x] **Relatórios PDF** (roadmap P4 ✓): `/admin/reports` com KPIs e exportação via impressão / PDF reports
- [x] **Legendas VTT no player** (roadmap P2 parcial ✓): `lessons.subtitles` + `<track>` em vídeos directos + upload `.vtt` no editor de aulas / player captions
- [x] **Ambientes (temas que mudam o fundo)**: Clássico, Creme, OLED, Oceano, Floresta, Cereja — em ambos os modos / theme looks
- [x] **Ícone da marca transparente e theme-aware**: favicon SVG (preto no claro/vermelho no escuro), PWA transparente, iOS/APK com base branca (correcção do fundo preto) / transparent brand icons
- [x] i18n: 140 chaves novas × 8 idiomas — 1152 chaves × 8, 0 em falta

### v2.17 — Trilhas de aprendizagem, áreas por cargo, RAG institucional (2026-09-19)
- [x] **Trilhas de aprendizagem end-to-end** (roadmap P2 ✓): tabelas `learning_paths`/`learning_path_items`/`learning_path_enrollments`; catálogo público `/paths` + detalhe com passos numerados `/path?id=…`; página do estudante `/student/paths` com progresso (cursos concluídos / total) e "Continuar" para o próximo curso; gestão admin `/admin/paths` com CRUD, adicionar/remover/reordenar cursos (↑/↓); inscrição dá +10 pontos; slug automático; navegação no menu público, ⌘K, estudante e admin / learning paths with progress tracking
- [x] **Áreas restritas por cargo**: formador já não entra na área do estudante nem estudante na do formador — redirecção para o painel da própria conta; admin mantém acesso total / strict role-based area guards
- [x] **Modais responsivos**: corrigida a largura dos diálogos (o `sm:max-w-lg` do base espremia todos em desktop), `max-h` com `dvh` + scroll (inclui teclado móvel); modal de edição de utilizador empilha no mobile / dialog responsiveness fixed
- [x] **RAG institucional** (roadmap P3 ✓): "Indexar tudo" indexa também páginas do site (sobre/termos/privacidade/virar formador) e artigos do blog como chunks `source='page'` / institutional + blog RAG
- [x] i18n: 46 chaves novas × 8 idiomas — 1012 chaves × 8, 0 em falta

### v2.16 — Admin: edição completa (2026-09-19)
- [x] Utilizadores: edição completa (nome, email, telefone, bio, perfil, estado) + ajuste manual de pontos (delta ± via `add_points`, auditado)
- [x] Cursos: diálogo de edição completo (título, descrições com Quill, categoria, formador, preços, moeda, duração, nível, idioma, estado, grátis, destacado, thumbnail)
- [x] Aulas: nova página `admin/lessons` — CRUD de TODAS as aulas com filtro por curso e Quill completo
- [x] Avaliações: nova página `admin/quizzes` — CRUD de TODOS os quizzes reusando o QuizBuilder (banco de perguntas + IA)
- [x] Gestão de BD: editar e criar registos (formulários por tipo, base64 com "limpar", auditado em activity_logs)
- [x] i18n: 30 chaves novas × 8 idiomas — 962 chaves × 8, 0 em falta

### v2.15 — Qualidade e editores (2026-09-19)
- [x] QuillJS (Quill 2) em toda a plataforma: admin completo, formador standard, resto limitado; imagens base64; tema claro/escuro
- [x] Avatar com foto em toda a plataforma (UserAvatar: sidebar pública, sidebars de área, header, CarsaiBot)
- [x] Chatbot: API key do painel usada no provider Z.ai (api.z.ai/api/paas/v4); diagnóstico "Testar ligação" (cadeia de provedores com latência/erro); logs de falhas
- [x] i18n auditado: descrição do rodapé completa (f.desc), /t/[id] traduzida, labels hardcoded removidos, 932 chaves × 8 sem falhas

### v1.x — Fundação
- [x] Plataforma LMS completa (cursos, aulas, quizzes, inscrições, progresso)
- [x] Áreas: Estudante, Formador, Administrador
- [x] Pagamentos locais (M-Pesa, e-Mola, M-Kesh, transferência) com comprovativo
- [x] Certificados com código de verificação único
- [x] Blog, contactos (tickets), mensagens, notificações
- [x] PWA instalável + APK Android via Capacitor (GitHub Actions, sem PC)
- [x] i18n: pt, en, es, fr, de, ar (RTL), sw, zh
- [x] CI/CD: 11+ workflows (CI, deploy Vercel, Supabase, releases APK/AAB, dependabot, PR management)

### v2.0 — Instalação e marca
- [x] Wizard de instalação `/wizard` (sem PC): Supabase, admin, site, Firebase, Vercel
- [x] Logos oficial (vermelho/preto) em toda a plataforma + ícones PWA
- [x] Contas demo removidas em v2.4 (ver abaixo)

### v2.1 — IA
- [x] CarsaiBot (chatbot IA) com multi-provedor: Z.ai, OpenAI, Groq, OpenRouter, Gemini, custom
- [x] Contexto da página actual injectado no system prompt (a IA lê o ecrã do utilizador)
- [x] Fallback em cadeia: SDK → variáveis de ambiente → resposta local com contexto do banco

### v2.2 — Conteúdo e conformidade
- [x] Termos, Privacidade e Sobre melhorados, bilingues e editáveis pelo admin
- [x] "Powered by CarsaiBot" no widget de IA

### v2.3 — Comunidade e dados reais
- [x] Página de **Depoimentos** com submissão pública + aprovação no admin
- [x] Página de **Parcerias** (parceiros, apoios, financiamento) + candidatura pública + gestão no admin
- [x] Página de **Doações** (total angariado, objectivo, comprovativo, confirmação no admin)
- [x] Chatbot renderiza **Markdown** (tabelas, listas, código)
- [x] Remoção do "(carsaimz)" da UI (usado apenas como username nas redes sociais)
- [x] Redes sociais no footer (Facebook, Instagram, YouTube, GitHub, LinkedIn, X, TikTok, WhatsApp, Telegram) com campos no admin
- [x] Zero mock: todo o conteúdo vem do banco (estatísticas reais, estados vazios controlados)

### v2.4 — Temas, produção e ferramentas
- [x] **Modo escuro + temas**: claro/escuro/sistema + 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes, sem flash
- [x] **Botões legíveis**: primária = vermelho da marca (texto branco) nos dois modos; botões outline em fundos escuros corrigidos
- [x] **Zero referências demo**: contas demo, dados demo e modo demo removidos — só produção
- [x] **Vercel primeiro**: wizard começa pelo token da Vercel e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente; workflow `vercel-env-sync` para CI
- [x] **Chatbot renderiza HTML** (além de Markdown), sanitizado (scripts removidos)
- [x] **Social defaults com username carsaimz** nos ícones do footer (admin pode substituir)
- [x] **Logo vermelho como ícone principal** (fundo branco — legível em claro e escuro)
- [x] **Página Ferramentas**: Pomodoro, Flashcards, Notas rápidas (local) + Verificação pública de certificados (banco real)
- [x] i18n das novidades nos 8 idiomas

### v2.5 — SEO, pesquisa, segurança e relatórios
- [x] **SEO**: robots.txt + sitemap.xml dinâmicos (cursos publicados) + JSON-LD (EducationalOrganization, WebSite, Course) + **páginas SSR por curso** em `/c/[slug]` com metadata OG/Twitter e CTA para a app
- [x] **Command Palette (⌘K / Ctrl+K)**: pesquisa global de cursos (banco real) + navegação rápida por páginas e conta; botão de pesquisa no header
- [x] **Rate limiting** nas APIs públicas: chat 20/5min, auth 30/5min, verify 60/min, data 300/min, settings 120/min, installer 60/min (429 com Retry-After)
- [x] **QR code nos certificados**: cada certificado tem QR que abre `/tools?verify=SERIAL` — a página Ferramentas verifica automaticamente (deep-link)
- [x] **Exportação CSV no admin**: Utilizadores, Pagamentos e Certificados (UTF-8 BOM, separador `;` amigável para Excel)
- [x] i18n das novidades nos 8 idiomas (cp.*, ad.exportCsv, st.qr*)

---

### v2.6 — URLs reais, e-mail SMTP e ícones da app
- [x] **URLs reais (sem `/#/`)**: navegação por History API — `/courses`, `/admin`, `/student/dashboard`, …; catch-all `[[...slug]]`; links antigos `/#/rota` são convertidos automaticamente (QR codes e partilhas continuam a funcionar); sitemap/robots/JSON-LD actualizados
- [x] **i18n 100%**: 652 chaves nos 8 idiomas — preenchidas as 128 chaves que faltavam em Espanhol (Sobre, Virar Formador, Contacto, Termos, Privacidade); script `scripts/i18n-check.ts` verifica completeness
- [x] **E-mails oficiais**: geral `carsaimozambique@gmail.com` e suporte `suporte.carsaimz@gmail.com` (contacto, footer, termos, privacidade, CarsaiBot)
- [x] **SMTP + notificações automáticas**: nodemailer; config no admin (Configurações → Email) com fallback para env `SMTP_*`; e-mails automáticos de boas-vindas, pagamento aprovado/rejeitado, certificado emitido, inscrição, ticket recebido/respondido, doação confirmada, candidatura de parceria — templates com a marca Carsai
- [x] **Envio manual de e-mails**: página admin Email — destinatários (todos / por perfil / lista personalizada), editor rich-text, teste SMTP; log de envios no diário de actividade
- [x] **Ícones da app Android**: assets gerados para `@capacitor/assets` a partir dos ícones do repo `carsailms-app` (logo Carsai sobre gradiente); workflow Android gera ícones/splash automaticamente
- [x] i18n das novidades nos 8 idiomas (em.*)

### v2.7 — Recuperação de palavra-passe, e-mails no idioma do utilizador e slugs garantidos
- [x] **Recuperação de palavra-passe**: "Esqueceu a palavra-passe?" envia link por e-mail; página `/reset-password?token=…` com confirmação; tabela `password_resets` (hash SHA-256, expira em 1 h, uso único, tokens anteriores invalidados); rate limit dedicado 5/15 min
- [x] **E-mails no idioma do utilizador**: preferência em `profiles.preferences.language`, sincronizada automaticamente ao mudar o idioma na UI (e adoptada em novos dispositivos); todos os templates traduzidos nos 8 idiomas; e-mails para a equipa mantêm-se em PT
- [x] **Slug automático**: API gera slug único a partir do título (cursos/posts/categorias), normaliza acentos, resolve colisões (-2, -3); migração SQL preenche slugs vazios; `/c/[slug]` aceita também id como fallback
- [x] i18n das novidades nos 8 idiomas (au.* recuperação)

### v2.8 — Gamificação, blog SSR e perfis de formadores
- [x] **Gamificação completa**: pontos automáticos e idempotentes por acção verificada (lição +10, quiz +25, inscrição +5, curso concluído +100, certificado +50, avaliação +15) via `points_ledger` + RPC `add_points`/`check_badges`; tabelas `user_points`, `badges`, `user_badges` com RLS
- [x] **8 medalhas automáticas**: primeira lição, primeiro quiz, primeiro curso, primeiro certificado e limiares de 100/500/1000/2500 pontos (auto-award configurable pelo admin)
- [x] **Página /student/leaderboard**: top 50 com medalhas 🥇🥈🥉, destaque do utilizador, badges conquistadas, actividade recente e tabela "como ganhar pontos"; cartão de pontos no painel do estudante
- [x] **Admin de gamificação** (`admin/gamification`): estatísticas, CRUD de medalhas, atribuição manual a estudantes, top 10 e últimas pontuações
- [x] **Blog SSR `/b/[slug]`**: JSON-LD Article, canonical, OG/Twitter, fallback por id, posts no sitemap.xml; CTA para a app
- [x] **Perfis de formadores `/t/[id]`**: JSON-LD Person + OfferCatalog, bio/avatar/cursos publicados ligados a `/c/[slug]`; nome do formador na página do curso liga ao perfil
- [x] i18n das novidades nos 8 idiomas (53 chaves gm.*/ad.gam*/n.leaderboard)

### v2.9 — Banco de perguntas, streak diário e CarsaiBot com streaming
- [x] **Banco de perguntas reutilizável**: tabela `question_bank` (RLS por formador + admin); botão "Guardar no banco" em cada pergunta do editor de quiz; diálogo "Importar do banco de perguntas" com pesquisa, filtro por dificuldade, selecção múltipla e eliminação
- [x] **Streak de estudo**: RPC `touch_streak` alimenta dias seguidos a estudar (idempotente por dia) ao concluir lição/quiz; bónus idempotentes nos marcos 3/7/14/30 dias (+10/+30/+50/+100); 4 medalhas automáticas de constância; banner com recorde pessoal no leaderboard; 🔥 no leaderboard público; stats de streak no admin
- [x] **CarsaiBot com streaming**: `/api/chat` responde por SSE (`stream:true`); widget renderiza token a token; streaming real para OpenAI-compatíveis + Gemini; SDK Z.ai e fallback local em bloco único; fallback automático para JSON
- [x] **CarsaiBot na Command Palette**: "Perguntar ao CarsaiBot" no ⌘K abre o widget (evento `carsai:open-chat`)
- [x] **hreflang**: sitemap.xml com `x-default` + 8 idiomas via `?lang=`; a app aplica `?lang=xx` e limpa o parâmetro
- [x] i18n das novidades nos 8 idiomas (21 chaves qb.*/cp.askBot/gm.streak*/ad.gamStreaks) — 739 chaves × 8, 0 em falta
- [x] CI: Dependabot GitHub Actions merged (upload-artifact v7, first-interaction v3, send-mail v21, setup-node v7)

### v2.9.1 — Autenticação: sessão persistente e redirect por role *(hotfix)*
- [x] **Auto-reparação de utilizadores "fantasma"**: linha `profiles` criada automaticamente no login e em qualquer verificação de sessão quando falta (causa raiz de "login aceite mas continuo desligado" — bounce infinito para /auth)
- [x] **Redirect automático por role na /auth**: visitar a página de autenticação com sessão iniciada leva directamente à área da conta (admin/formador/estudante); retry de sessão ao abrir a página
- [x] **Redirect pós-login robusto**: perfil da resposta do login usado de imediato + fallback pelo cookie + erro claro em último caso; toast "Sessão iniciada ✓"
- [x] **Rota pretendida preservada**: RoleGuard guarda `?redirect=` e o login devolve o utilizador à rota original (se compatível com o role)
- [x] **Registo com confirmação de e-mail**: aviso "Confirme o seu e-mail" em vez de falso sucesso
- [x] i18n: 6 chaves novas nos 8 idiomas — 745 chaves × 8, 0 em falta

### v2.10 — Desafios semanais, painel CarsaiBot, player melhorado e paginação
- [x] **Desafios semanais**: 3 objectivos fixos (3 lições +50, 5 lições +80, 2 quizzes +40) com bónus idempotentes por semana (RPC `claim_challenges`, acção `challenge` no ledger); auto-claim após lição/quiz e ao abrir a página; secção com barras de progresso na gamificação
- [x] **Painel de conversas do CarsaiBot**: tabela `chat_logs` + logging fire-and-forget em `/api/chat` (JSON e streaming); página `admin/chatbot` com stats, pesquisa e conversa completa — roadmap P3 concluído
- [x] **Player melhorado**: velocidade 0.75×–2× (YouTube IFrame API) + marca de água com e-mail do aluno — roadmap P2 parcial (velocidade, marca de água)
- [x] **Paginação incremental**: catálogo público (9/page) e logs admin (50/page) com "Carregar mais" — roadmap P4 parcial
- [x] E-mail de suporte oficial: `carimosaidempinda@gmail.com` (contacto: `carsaimozambique@gmail.com`)
- [x] i18n: 23 chaves × 8 idiomas — 768 chaves × 8, 0 em falta

### v2.11 — Shells próprios por área (offcanvas) + controlo avançado: analíticas e base de dados
- [x] **Header e sidebar próprios por área**: admin (vermelho), formador (violeta) e estudante (laranja) deixam de partilhar o header público — cada área tem o seu header fixo com identidade (chip da área, gradiente temático, notificações, ⌘K, tema, idioma, menu de utilizador) e a sua sidebar com navegação da área / dedicated per-area header + sidebar with distinct identity
- [x] **Sidebar offcanvas**: no mobile a sidebar desliza sobre a página (overlay + Escape + bloqueio de scroll); no desktop é estática; fecha ao navegar / offcanvas slide-in sidebar on mobile
- [x] **Áreas sem header/rodapé públicos**: rotas student/*, instructor/*, admin/* e perfil renderizam exclusivamente o shell da área (público mantém header+footer); sala de aula e editor de cursos também dentro do shell
- [x] **Página de Analíticas** (`admin/analytics`): KPIs (utilizadores, novos 30d, inscrições, receita, certificados, sequências activas), gráfico de atividade de 30 dias (recharts), receita por mês, utilizadores por perfil, top 10 cursos, pagamentos por método, média de quizzes, doações e uso do CarsaiBot / full analytics dashboard with charts
- [x] **Gestão de base de dados** (`admin/database`): 37 tabelas da whitelist com contagem de registos, browse paginado (25/página), pesquisa em colunas de texto, exportação CSV (5000 linhas), eliminação de registos com confirmação (tabelas sensíveis só-leitura); API `/api/admin-db` service-role com log de operações / admin database browser with search, CSV export and row delete
- [x] **Perfil com shell da área da conta** + formador já consegue aceder ao próprio perfil (bug de bounce corrigido)
- [x] i18n: 45 chaves novas × 8 idiomas — 813 chaves × 8, 0 em falta

### v2.12 — Cupons end-to-end, IA no editor de testes, notificações de medalha *(actual)*
- [x] **Cupons funcionais de ponta a ponta**: estudante aplica o código no pagamento (validação server-side em tempo real: activo, validade, usos, compatível com o curso), valor com desconto mostrado antes de enviar, aprovação consome um uso (RPC `increment_coupon_use`) / working coupon flow end to end
- [x] **Cupons restritos por curso ou categoria** no admin + **relatório de uso** (últimos 100 pagamentos com cupom)
- [x] **Geração assistida de perguntas por IA** no editor de testes do formador (tema, tipo, dificuldade, 1–10 perguntas; JSON validado e acrescentado ao quiz) — roadmap P3 concluído / AI quiz generation
- [x] **Notificação in-app quando conquista medalha** (nome + descrição + ligação para a gamificação) — roadmap P4 concluído / badge notification
- [x] **CarsaiBot contextualiza gamificação** (pontos, ranking, streak, medalhas e próximo marco) — roadmap P3 concluído
- [x] **Correcção i18n**: auditoria automática de todas as chaves `t()` usadas no código vs. dicionários — `c.history` criada nos 8 idiomas; `co.view`/`n.status` substituídas por chaves existentes (`c.view`/`c.status`); script `scripts/audit_i18n_usage.py` / systematic missing-translation audit
- [x] i18n: 23 chaves novas × 8 idiomas — 835 chaves × 8, 0 em falta

### v2.13 — IA própria: RAG dos cursos, CarsaiBot com voz, gerador de descrições *(actual)*
- [x] **Base de conhecimento própria (RAG)**: conteúdo das lições indexado em chunks na tabela `knowledge_chunks` — o CarsaiBot responde com trechos reais das aulas, citando a aula/curso; página `admin/knowledge` para indexar por curso ou tudo / platform-owned RAG grounded in course content
- [x] **Busca semântica com fallback lexical**: embeddings (OpenAI/Gemini/endpoint compatível/`ZAI_BASE_URL`) quando disponíveis; sem provedor, busca lexical em português (tsvector + RPC `search_knowledge`) — o RAG funciona 100% no próprio banco / semantic + lexical retrieval with zero external dependency
- [x] **Fallback local em modo recuperação**: sem nenhum provedor IA, o bot devolve os trechos indexados mais relevantes (modelo de recuperação próprio) / retrieval-mode local fallback
- [x] **CarsaiBot fala (TTS)**: botão de alto-falante nas respostas; `/api/tts` via SDK Z.ai (backend only) com rate limit / voice output
- [x] **CarsaiBot ouve (STT)**: botão de microfone no widget com MediaRecorder + transcrição via `/api/stt`; texto reconhecido enviado automaticamente / voice input
- [x] **Gerador de descrições por IA** no editor de cursos (descrição curta de venda + descrição completa em Markdown) via `/api/content-gen` / AI course descriptions for instructors
- [x] i18n: 36 chaves novas × 8 idiomas — 871 chaves × 8, 0 em falta

### v2.14 — CarsaiBrain v2, IA no dispositivo, referências e header público *(actual)*
- [x] **CarsaiBrain v2 (motor local multilingue)**: detecta o idioma de cada mensagem e responde nos 8 idiomas; NLU difuso (tolera erros de escrita); respostas com dados reais (catálogo, preços, pontos, streak, medalhas); matemática segura; follow-up ("e o preço?"); pedidos de idioma ("responde em inglês") / local multilingual brain with fuzzy NLU and real data
- [x] **IA no dispositivo**: modelos reais pequenos no navegador via transformers.js — Qwen2.5-0.5B (~350 MB, multilingue) ou SmolLM2-135M (~100 MB, EN), download 1× com cache, progresso e fallback automático / on-device small LLM (transformers.js via CDN)
- [x] **Widget**: chips de sugestões rápidas × 8 idiomas, rótulo do motor usado (CarsaiBrain/GLM/OpenRouter/On-device…), idioma da UI enviado à API / quick prompts + engine badge
- [x] **Programa de referências** (roadmap P5): código único CRS-XXXXXX + link de convite, +50 pts a quem convida e +20 ao novo aluno, notificação, página `student/referrals` com stats / referral programme end to end
- [x] **Sugestões proactivas no painel** (roadmap P3): continuar curso, próxima medalha, explorar cursos — geradas dos dados reais / proactive dashboard suggestions
- [x] **Header público minimalista + sidebar offcanvas pública**: avatar, notificações, pesquisa (⌘K), tema e 8 idiomas movidos para a sidebar à direita / slim header + offcanvas sidebar
- [x] **/auth com header e rodapé públicos** (deixa de ser página standalone) / auth as a normal public page
- [x] i18n: 37 chaves novas × 8 idiomas — 908 chaves × 8, 0 em falta

---

### v2.26 — Premium por quota/cupão, limpar logs, reparar schema, cosméticos avançados, ranking, verificação de certificados, favoritos (2026-09-21)

- ✅ **Premium reformulado**: a assinatura deixa de dar acesso a todos os cursos pagos — passa a criar um grant com **quota de cursos à escolha (3-5, configurável)** + **cupão automático gerado (3-5 usos, desconto 100%)** + estado VIP cosmético; VIP da loja mantém o acesso total (`vip_source` distingue)
- ✅ **Limpar logs**: Admin → Logs (com filtro de data opcional) e Admin → CarsaiBot apagam registos por acção dedicada no servidor (sem depender de `exec_sql`)
- ✅ **Reparar schema sem SQL Editor**: cartão "Reparar schema" no gestor de BD reaplica o schema.sql (env `SUPABASE_DB_URL`, connection string colada, ou Management API); editor SQL com fallback PostgreSQL directo quando o RPC `exec_sql` não existe
- ✅ **Cosméticos avançados**: formas (pílula/quadrada/hexágono/escudo/anel), animações CSS (brilho/pulsar/arco-íris/saltar/flutuar/brilhar) e GIFs animados (`media_url`); 12 itens novos com GIFs gerados por `scripts/gen_cosmetic_gifs.py`
- ✅ **Ranking público** (`/ranking`): top 50 por pontos com pódio e cosméticos visíveis
- ✅ **Verificar certificado** (`/verify`): consulta pública por número de série; QR dos certificados aponta para a página
- ✅ **Favoritos**: coração no curso + secção no painel do estudante (`course_wishlist`)

### v2.27 — App nativa completa (UI embutida) + 2.ª vaga de cosméticos (2026-09-21)

- ✅ **App nativa completa**: Android/Windows deixam de carregar a URL do site — **embutem a UI inteira da plataforma** (export estático) e falam com a API de produção (sessão Bearer); botão "voltar" do Android, splash, refresco de sessão ao voltar ao foco e OAuth dentro da app por ponte de janela nativa
- ✅ **Fix do deploy**: `next-auth` (sem uso) removida — o peer opcional `nodemailer@^7` conflituava com `nodemailer@10` (ERESOLVE) e travava todos os deploys da Vercel
- ✅ **16 cosméticos novos**: GIFs Matrix/aurora/relâmpagos/galáxia/diamante/pôr do sol/tóxica/fénix + itens CSS pastel/retrô (8 tags + 8 molduras)

## 🔜 Estado actual (v2.174.0) — 🧪 FASE DE TESTES

> **O TODO está VAZIO — o roadmap está ZERADO e o projecto está na FASE DE TESTES** (a decisão no fecho do roadmap: acabar com tudo o que estava em fila de uma só vez e entrar na fase de testes). Todo o item de engenharia alguma vez enfileirado foi entregue até à v2.164.0 — lotes de funcionalidades, estabilidade, performance, deep links, notificações (Discord + e-mails automáticos para acções específicas), as correcções dos links partilhados, aulas ao vivo como superfície independente, o push sempre activo, as melhorias do CarsaiBot (leitura de páginas reais, links clicáveis, escalação para humanos) e agora o CÉREBRO DE IA NO SERVIDOR (LFM2.5-230M corre no backend sem API externa, zero descarregamentos para o utilizador) e a ESTRUTURA LEGAL COMPLETA (DMCA + Política de Cookies) juntamente com o redesign fluido premium (three.js reformado); as duas ideias restantes dependem de credenciais externas e ficam estacionadas na «Fila futura» abaixo (legendas automáticas por IA → provedor de transcrição; app iOS → conta Apple Developer). **A partir daqui, as versões nascem dos ACHADOS DOS TESTES** — bugs, regressões, relatos de dispositivos e o feedback em produção — não de uma fila de TODO.
> **Lote ER (v2.174.0 — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android pela arquitectura proot do XCoder: binários no nativeLibraryDir, rootfs no armazenamento privado, instalação opcional num toque; alternância Simulado ⇄ Real; anúncio actualizado no blog + in-app + e-mail; correções de conformidade)**
> **Lote EQ (v2.173.0 — os temas secretos saem, chega o redesign institucional «Carsai Academy» (paletas papel/tinta, títulos serifa, grelhas blueprint, painéis premium, primitivos refinados, responsividade fluida), a landing torna-se institucional, e abre o LABORATÓRIO DE PRÁTICA: editor CodeMirror + terminal Alpine simulado + ferramentas — anunciado no blog, in-app e por e-mail pela nova pipeline idempotente)**
> **Lote EL (v2.168.0 — os números públicos dizem a verdade: estatísticas da página inicial partilham as contagens reais do «Sobre» via public_stats, «certificado verificável» conforme os Termos, fim das promessas «milhares de estudantes», os regex mutilados restaurados)**
> **Lote EK (v2.167.0 — ferramenta de dados completa: esvaziar tabelas + apagar por selecção; editor SQL auto-reparado; sidebar fixa e encolhível; sugestão da aplicação no site; inatividade 7-em-7-dias; doações convertem para MZN; player retoma a aula)**
> **Lote EJ (v2.166.0 — o chatbot fica multi-provedor: lista de provedores na BD com prioritário + fallback e teste por provedor, z.ai como provedor normal da BD, o cérebro GGUF no servidor sai)**
> **Lote EI (v2.165.0 — o cérebro do servidor carrega a sério: ficheiro de tracing em falta corrigido, binários CPU-only, erros honestos quando o provedor configurado falha)**
> **Lote EG–EH (v2.164.0 — o cérebro do bot passou para o servidor: LFM2.5-230M corre no backend sem API externa de IA e sem descarregamentos para o utilizador; a estrutura legal completa-se com as páginas de DMCA e de Política de Cookies ×8 idiomas)**
> **Lote EE–EF (v2.163.0 — LFM2.5-230M heretic corre no aparelho via wllama com zero carga no servidor, o fundo fluido premium substitui o three.js, animações decorativas reformadas, o entulho das sessões interrompidas limpo e as colisões de rota resolvidas para sempre)**
> **Lote EA–ED (v2.162.0 — o CarsaiBot lê páginas reais ×8 idiomas, lista de ficheiros da base de conhecimento reparada, regra obrigatória de links clicáveis, escalação para admins/suporte com sino + e-mail brandido)**
> **Lote DV–DZ (v2.161.0 — aulas ao vivo fora da lista de aulas com acesso independente, push sempre activo, e-mails de aula ao vivo + anúncios no Discord, e-mail de certificado de trilha, alvos tácteis de 44px, catálogo animado, resgate de links antigos `/n`)**
> **Lotes AA–AF (v2.136.0)**, **AG–AK (v2.138.0)**, **AL–AN (v2.139.0)**, **AO–AP (v2.140.0)**, **AQ (v2.141.0)**, **AR–AT (v2.142.0)**, **AU–AX (v2.143.0)** , **AY–BA (v2.144.0)**, **BB–BE (v2.145.0)** e **BF–BG (v2.146.0)**, **BH–BJ (v2.147.0)**, **BK–BL (v2.148.0)**, **BM–BN (v2.149.0)**, **BP–BQ (v2.150.0)**, **BR–BT (v2.151–v2.152)**, **BU–BW (v2.153.0)** e **BX–BZ (v2.154.0)**, **CA (v2.155.0)**, **CB–CO (v2.156.0)**, **CP–CY (v2.157.0)** e **CZ–DJ (v2.158.0 — deep links + App Links + a leveza no telemóvel)** e **DK–DT (v2.159.0 — e-mails automáticos para acções específicas, fim dos e-mails duplicados, anúncios públicos no Discord de trilhas/materiais)** — lotes autónomos/estabilidade, a refacção do kit de marca (hoje arquivada — o repositório voltou a ser só o produto), a presença institucional, a personalização de documentos, a identidade do membro, a ergonomia da plataforma + auditoria + cobertura de e-mail, um CATÁLOGO DE DOCUMENTOS MAIOR, a FIDELIDADE DOS DOCUMENTOS (o PDF do certificado é o que o selector mostra — molduras fechadas, QR menor, logótipos transparentes com variante branca no desenho escuro) e agora a ORGANIZAÇÃO DOS MEMBROS: a página Equipa é a casa dos membros do projecto (cargo específico no crachá, contas associadas, modelos e descargas de crachá aí) e a de Utilizadores segue o cargo da conta.
> **Operacional (fora do código, quando houver credenciais)**: SMTP real em Configurações → Email (desbloqueia e-mails transaccionais, digests e o teste fim-a-fim da recuperação de palavra-passe); credenciais de pagamento reais (Stripe, PayPal, M-Pesa Vodacom, e-Mola) em Configurações → Pagamentos; provedor de IA próprio em Configurações → Chatbot ou env `ZAI_BASE_URL`/`ZAI_API_KEY` na Vercel; criar o 1.º pacote da loja + marcar itens de brinde; testar o WebCal no Google Calendar.

### 📦 Lote BP–BQ — a Equipa passa a ser a casa dos membros, cargo específico no crachá, contas associadas a membros — concluído na v2.150.0 ✔️ (pedidos: «para membros do projecto, deve haver cargo específico… na página de utilizadores vamos seguir o cargo da conta (estudante, formador, admin), depois, vamos colocar na página Equipa, para apenas membros. E como disse antes, podemos associar uma conta ao membro (team)»)
- [x] **BP — Equipa = casa dos membros, Utilizadores = contas**: a faixa de modelos de crachá e o diálogo de crachás de todas as contas SAÍRAM da página de Utilizadores para a Equipa, que passa a ter a faixa de desenhos (7 modelos, miniaturas, prévia «em grande» por modelo, gravação imediata em `site_settings.idcard_design`), um botão «Crachás» que abre a grelha imprimível com SÓ os membros ACTIVOS da equipa, e um botão «Descarregar» de largura total e empilhado na ficha de cada membro (inactivo não descarrega); a página de Utilizadores mantém a descarga por linha (o crachá segue o CARGO DA CONTA) e ganha um filtro por cargo com contagens ao vivo (Todos / Estudantes / Formadores / Admins)
- [x] **BP — Cargo específico no crachá**: `BadgeMember.cargo` alimentado por `team_members.role_title` — a pílula do crachá mostra o cargo REAL («Coordenadora Pedagógica») em vez do rótulo genérico «Equipa do projecto», com o tom violeta a manter a função identificável; a troca de função «Equipa» da prévia «em grande» mostra um cargo de amostra (`set.previewCargo` ×8); o PDF deixa o cargo passar intacto (prévia == descarga)
- [x] **BP — Associação conta ↔ membro**: `team_members.user_id` (espelhando `partners.user_id`) com alteração de schema idempotente + ficheiro de migração próprio em `supabase/migracoes/`; o diálogo da Equipa ganha o seletor «Conta associada» sobre todas as contas (`users_lite`), a ficha do membro mostra a conta ligada, e o crachá usa o e-mail da conta associada quando o membro não tem
- [x] **BQ — A associação é anunciada**: associar uma conta dispara sino + notificação push (com o cargo) e um e-mail `team_now` ×8 idiomas a apontar à página Sobre — só no insert ou quando a conta associada muda de facto; a página Sobre pública ganha o atalho «perfil público» (`/u/<username>`) para membros com conta associada
- [x] **Qualidade**: `test-idcard-pdf` estendido para 78 verificações (cargo específico imprime na pílula, o rótulo genérico sobrevive sem cargo, o tom violeta mantém-se); cert/invoice/transcript verdes; tsc 0, eslint limpo nos ficheiros tocados, i18n 0 em falta (2 chaves novas ×8), build OK

### 📦 Lote BM–BN — conteúdo do crachá por cargo, logótipo da marca nas prévias, botões empilhados — concluído na v2.149.0 ✔️ (pedidos: «deve haver diferença de informações no crachá dependendo de cargo (membro do projecto, instrutor e estudante, algo como turma só pertence ao estudante)», «como sempre, botão abaixo do botão e não em linha» e «não vejo logo nas crachás (prévias)»)
- [x] **BM — Informação do crachá por cargo**: as linhas de dados saem de UMA função partilhada (`badgeRowsFor` em idcard-designs.ts) usada pelos cartões HTML E pelo PDF — o estudante imprime N.º / Turma (só quando tem) / Emitido / Contacto / Validade; formador, proprietário e equipa do projecto imprimem N.º / **Membro desde** / Contacto / Validade, e a linha de turma NUNCA sai para eles mesmo com cohort no registo; o «noturno» mostra a turma sob a pílula (estudantes) e escolhe Emitido vs Membro desde; os outros modelos mantêm grelha/linhas cheias (o estudante sem turma passa a mostrar a Validade no lugar); novo rótulo traduzido `orgAcc.bSince` ×8
- [x] **BO — O logótipo da marca chega às prévias**: as prévias e os crachás da plataforma só liam `settings.logo_base64` (vazio sem upload) e mostravam a caixa de iniciais — o novo hook `useBrandLogo` (src/components/lms/brand-logo.ts) resolve upload do admin → `/logo.png` transparente (descarregado uma vez, em cache) e alimenta a prévia «em grande», a faixa/diálogo/descargas por linha dos Utilizadores do admin e a carteirinha digital; os PDF embutem o logótipo transparente com /SMask mesmo sem upload
- [x] **BN — Botões empilhados, como sempre**: «Descarregar PDF» + «Imprimir» do diálogo dos crachás empilhados a largura total; Partilhar/Descarregar/Imprimir da carteirinha empilhados; a troca de funções da prévia «em grande» passou a pilha vertical; os botões do cabeçalho dos Utilizadores empilhados com a pesquisa na sua própria linha e o botão da faixa de modelos abaixo do título
- [x] **Qualidade**: `test-idcard-pdf` estendido para 75 verificações (formador nunca imprime «TURMA» mesmo com cohort, imprime «MEMBRO DESDE» + contacto + validade e nunca «EMITIDO»; estudante sem turma imprime «EMITIDO» e nunca «MEMBRO DESDE»; grafite/quartz cumprem a regra); cert/invoice/transcript verdes; tsc 0, eslint limpo nos ficheiros tocados, i18n 0 em falta (1 chave nova + 1 reescrita ×8), build OK; folhas azul/noturno/quartz/vinho renderizadas com mistura de 4 cargos e inspeccionadas via pdftoppm

### 📦 Lote BK–BL — modelos nas páginas de gestão e crachás por função — concluído na v2.148.0 ✔️ (pedidos: «os modelos não precisavam estarem nas configurações, mas sim nas páginas de gerenciamento (se for nas configurações, porque estão nos métodos de pagamento ao invés de algo como visual?)» e «deve haver diferença entre crachá dos membros de projecto, instructores e estudantes (e o que é isso de turma, tem turmas na plataforma?)»)
- [x] **BK — Os selectores saíram das Configurações**: o bloco «Desenho do certificado» e o bloco «Crachás de membros» (Visão geral, entre os métodos de pagamento e as taxas) foram REMOVIDOS; a escolha fica SÓ nas páginas de gestão — desenhos de certificado na página de Certificados (a faixa ganhou o olho «Ver em grande» por desenho) e modelos de crachá na página de Utilizadores do admin (nova faixa VISÍVEL com miniaturas reais, prévia «em grande» por modelo, gravação imediata em `site_settings.idcard_design`, botão «Crachás» junto)
- [x] **BL — Crachás diferenciados por função**: pílula de cargo com tom próprio nos 7 modelos — estudante azul #2563EB, formador/gestor teal #0D9488, proprietário âmbar #B45309, equipa do projecto (admin) violeta #7C3AED — partilhada por HTML e PDF (`BADGE_ROLE_TONES` em idcard-designs.ts); o teal tinge a faixa inclinada do cargo com o tom da função; os admins dizem «Equipa do projecto» (`orgAcc.roleTeam` ×8) no crachá e na carteirinha; a pré-visualização «em grande» ganhou botões de troca de função (estudante/formador/equipa) para ver a diferença antes de escolher
- [x] **«Turma» só quando existe**: a linha de turma desapareceu dos crachás de quem não tem cohort (mostrava «Turma: —» para toda a gente fora de instituições) — grelha/linhas recompostas nos 7 modelos HTML e no PDF; membro de amostra da prévia sai sem turma; bónus: rótulos dos cartões HTML traduzidos ×8 (N.º/Turma/Emitido/Contacto/Validade/Matrícula eram português fixo)
- [x] **Qualidade**: `test-idcard-pdf` estendido para 66 verificações (cores da pílula por tom no stream, «TURMA» ausente/presente conforme cohort, tom da faixa teal, 7 modelos verdes); cert/invoice/transcript verdes; tsc 0, eslint limpo nos ficheiros tocados, i18n 0 em falta (1 chave nova + 2 reescritas ×8), build OK; folhas azul/teal/quartz renderizadas e inspeccionadas via pdftoppm

### 📦 Lote BH–BJ — fidelidade dos documentos, logótipos transparentes, crachá ao alcance — concluído na v2.147.0 ✔️ (reclamação do produto: o certificado descarregado diferia das prévias do selector («as linhas … acabam pela metade»), o QR era grande demais e sobrepunha a fórmula de encerramento, o logótipo tinha caixa branca em papéis de cor, o modelo escuro não mostrava logótipo, e o selector de modelos de crachá + descarga não se encontravam — «Deveria ter botão de download no perfil de cada um e na página de gestão de membros»)
- [x] **BH — O PDF é o que a prévia mostra**: a linha interior coral do «Maputo» FECHOU nas quatro margens (desenhava só topo+direita e parava a meio do ar no canto inferior direito); o **QR encolheu 70 → 52 pt** e mudou-se para a coluna inferior esquerda ao lado da data/serial — deixou de esmagar a fórmula de encerramento (que ele SOBREPUNHA em TODOS os desenhos) e de flutuar sobre a marca d'água; a legenda do QR alinhou-se à margem (centrada no QR pequeno, saía da página); o logótipo do cabeçalho é o **PNG transparente** (`/logo.png`, JPG só como socorro)
- [x] **BI — Logótipo transparente em toda a parte**: a paleta ganha variante branca (`/brand/logo-white.png`) — a «Noite dourada» finalmente desenha o logótipo (branco) e as «Ondas azuis» o colorido, ambos com `/SMask` real; os logótipos carregados ganham **chave cromática de transparência** no navegador (`src/lib/logo-alpha.ts`, chave por distância à cor branca com feather suave), alimentando os cartões HTML (o chip `bg-white/90` saiu de todos os cabeçalhos) e o PDF do crachá (novo campo `logoAlpha` com prioridade sobre o JPEG achatado)
- [x] **BJ — Crachá ao alcance**: QUATRO entradas partilham UMA implementação (`downloadBadgePdfOne`) — botão de crachá POR LINHA na tabela de **Utilizadores** do admin (cada utilizador é um membro da plataforma), descarga por linha na **página de membros** da instituição para membros activos (a ligação `institution_members.user_id`), botão **«Descarregar»** na carteirinha do PRÓPRIO membro (com a marca real da plataforma das configurações), e a grelha + selector do diálogo dos crachás; bónus: o crachá de um admin já não diz «Estudante» (`memberRoleLabel` conhece `admin`)
- [x] **Miniaturas do selector = geometria exacta do PDF**: cada miniatura de certificado é um SVG com as coordenadas/cores/curvas EXACTAS das funções de moldura do PDF (viewBox 841.89×595.28) — a miniatura do «diagonal» já não mostra bandas de altura toda que o PDF nunca desenha
- [x] **Qualidade**: `test-cert-pdf` actualizado (noite/ondas afirmam `cm /ImLogo Do Q`, Maputo afirma o rectângulo fechado, posição da legenda do QR, `/SMask` ×3) — verde; `test-idcard-pdf` 60/60, factura + histórico verdes; tsc 0, eslint 0 erros, i18n 0 em falta (chaves reutilizadas), build OK; os 8 desenhos re-renderizados e inspeccionados via pdftoppm

### 📦 Lote BF–BG — catálogo de documentos maior — 8 desenhos de certificado, 7 modelos de crachá — concluído na v2.146.0 ✔️ (continuação do lote dos modelos colados: «como são muitos modelos, pode fazer alguns ou todos» + os COMMITS PRÓPRIOS do dono 0334108/e3c4cb5: «tentei fazer umas coisinhas nas crachás e certificados», rebaseados e integrados)
- [x] **«Maputo» é a nova moldura omissão**: `DEFAULT_CERT_DESIGN` passou a «maputo» — editorial terracota/petróleo com assinatura moçambicana (barra petróleo na base, margem terracota + filete coral, geometria no canto, mapas com tinta areia); plataformas com `certificate_design` gravado mantêm a escolha; os checks históricos do papel aurora agora pedem `design: 'aurora'` explícito
- [x] **BF — Dois desenhos novos de certificado (catálogo chega a 8)**: «Clássico» — o diploma formal de sempre: dupla moldura (contorno azul-marinho 2.4 pt + filete dourado 0.8 pt), losangos duplos navy/dourados nos quatro cantos, losangos dourados a fechar o meio de cada margem, tinta azul-marinho com acentos dourados, os dois mapas com tinta própria acinzentada quente, marca d'água + logotipo mantidos; «Capulana» — identidade moçambicana: bandas de triângulos terracota/castanho alternados sobre creme no topo e na base (42 pt, filete dourado interno), tinta castanha escura com acentos terracota, os dois mapas mantidos. Ambos honrados ao mesmo tempo pelo PDF do navegador, pela rota do servidor, pela pré-visualização «Ver em grande» e pela impressão — o motivo por curso continua a aplicar-se por cima
- [x] **Descarga de crachá por membro**: cada cartão da grelha do diálogo dos crachás tem o próprio botão «Descarregar» (PDF A4 de um cartão, `cracha-<nome>.pdf`, mesmo gerador); `orgAcc.badgeDownload`/`badgeDownloadOk` ×8
- [x] **BG — Dois modelos novos de crachá (catálogo chega a 7)**: «Vinho» — clássico institucional: faixa de cabeçalho vinho com logótipo + site, filete dourado em degradê, foto central com anel dourado, separadores de dados pontilhados, rodapé branco com filete vinho; «Quartz» — minimalista moderno: barra lateral escura com ponta laranja, foto no canto superior direito, tipografia à esquerda com régua laranja, linhas com separadores finos; mais **«Coral»** — cabeçalho petróleo com azulejo coral + rodapé coral, espelhado em HTML e PDF. Uma implementação por superfície: componentes HTML (diálogo, área da instituição, carteirinha, pré-visualização) e o gerador PDF A4 3×3 (separadores pontilhados por dash arrays do PDF, iniciais da foto no canto centradas no novo eixo 244 px)
- [x] **Selectores continuam guiados pelo catálogo**: página de membros do admin, página de certificados e Configurações → Visão geral apanharam as entradas novas sem código extra (grelhas reequilibradas para 8/7); `test-cert-pdf` cobre os 8 desenhos e `test-idcard-pdf` os 7 (60/60); i18n +7 chaves ×8

### 📦 Lote BB–BE — navegação, auditoria, cobertura de e-mail e documentos self-service, concluído na v2.145.0 ✔️ (pedidos: «organize sidebars por categoria», «registos de actividades completos para cada acção importante», «envio de e-mails automáticos mais completo (todo tipo de aviso, actividades importantes, criação de conta, suporte, contactação via formulário ou ticket)», «dar para baixar e escolher modelo de crachá na página de membros (admin), o mesmo vale para certificados»)
- [x] **BB — Sidebars agrupadas por categoria**: as cinco sidebars das áreas mostram os itens sob cabeçalhos de categoria (estudante: Principal/Formação/Comunidade/Recompensas/Conta; formador: Principal/Docência/Alunos/Financeiro/Comunidade/Conta; admin: 9 secções para ~48 páginas; instituição e parceiro no mesmo padrão) — `AreaNavItem.group` + renderizador de secções no `AreaShell`; 16 chaves `navg.*` ×8; destaque activo e offcanvas mobile intactos
- [x] **BC — Registos de actividade completos**: gancho universal `logMutation` na `/api/data` registra toda a mutação importante de uma lista branca de 40 tabelas (identidade + transições de estado/campos alterados no detalhe; heartbeats/mensagens/leituras/streaks ficam fora por desenho); `account.created` registado no signup; a página de Registos do admin ganha pesquisa livre, chips por família de acção, contador vivo e exportação CSV
- [x] **BD — E-mails automáticos completos**: 19 eventos novos ×8 idiomas no módulo sem dependências `src/lib/mail-basic.ts` (dúvida respondida, resultado do KYC, resultado da adesão à instituição, material aprovado/recusado + aviso de compra/pronto-a-descarregar, resultado do anúncio, parceria activada, inscrição em trilha, distintivo desbloqueado, ticket resolvido, cargo alterado (nome do cargo traduzido), conta suspensa/reactivada, curso concluído); contas criadas pelo admin recebem boas-vindas; respostas de utilizadores em tickets chegam à caixa da equipa; o formulário de contacto público abre agora um ticket ANÓNIMO (visitantes sem sessão conseguem escrever) e publica o corpo da mensagem como 1.ª resposta — antes o corpo era descartado em silêncio
- [x] **BE — Descarregar + escolher modelo nas páginas de membros**: o diálogo dos crachás ganha selector de modelo (miniaturas reais; local na instituição) + «Descarregar PDF» com folha A4 real 3×3 de cartões 54×85 mm pelo novo `src/lib/idcard-pdf.ts` sem dependências (espelhos fiéis dos 4 modelos HTML: ondas amostradas por Bézier, opacidades pré-misturadas, recorte circular da foto via `W n`, crop «cover», alternativa em iniciais, rótulos traduzidos); a página de membros do admin (Utilizadores) abre o mesmo diálogo com a marca da plataforma e GRAVA `site_settings.idcard_design`; a página de Certificados do admin ganha faixa com os 5 desenhos (grava `certificate_design` na hora) e botão PDF por certificado emitido (a mesma rota pública de attachment); novo `scripts/test-idcard-pdf.mjs` = 36 verificações 100% PASS

### 📦 Lote AR–AT — presença institucional, concluído na v2.142.0 ✔️ (pedido: «profissional e institucional, global com destaque para Moçambique/PALOP, sem preços/pagamentos»)
- [x] **Herói e descrição do site institucionais**: título «Formação de excelência, de Moçambique para o mundo» + frases rotativas institucionais + subtítulo sem qualquer menção a preços/pagamentos; a 3.ª carta «porquê» passou a «Feita para África, aberta ao mundo» (globo); a descrição do rodapé, os metadados do layout (palavras-chave agora incluem PALOP) e o manifest seguem a mesma voz — tudo ×8 idiomas
- [x] **AR — Página de estado pública (`/status`)**: rota real SSR com faixa de estado global, os 4 componentes do sistema (web, API, base de dados + latência medida no servidor, apps nativas), versão, estatísticas públicas da plataforma e re-verificação viva a cada 60 segundos (ilha cliente); ligação no rodapé + sitemap
- [x] **AS — Imprensa & media kit (`/press`)**: boilerplate institucional (curto + longo) ×8, ficha técnica, downloads oficiais com um clique (logótipo, branca/preta, OG, ícone), paleta oficial com regras de utilização e contacto de imprensa lido das configurações; ligação no rodapé + sitemap
- [x] **AT — Dados estruturados**: `FAQPage` JSON-LD injectado na FAQ pública (21 P/R do idioma activo, em vivo à mudança de língua) + `BreadcrumbList` nas páginas SSR de curso e blog

### 📦 Lote AU–AX — marketing de lado, herói fixo, desenhos de certificado e crachás, concluído na v2.143.0 ✔️ (pedidos: «deixe de lado a parte de marketing (pode até apagar)», «defina espaço fixo para as palavras animadas no hero», molduras dos modelos colados + escolha pelo admin, crachás para membros)
- [x] **AU — Marketing arquivado**: a pasta `marketing/` inteira (~32 MB: banners, posters, os dois PDF de documentação e as fontes HTML), os 9 scripts de regeneração e os restos de vídeo saíram do repositório; README (PT+EN) deixa de anunciar o kit (a página pública /press continua — é plataforma, não pasta)
- [x] **AV — Herói com espaço fixo**: um medidor invisível (mesma caixa/tamanho/entrelinha do h1) mede TODAS as frases rotativas × a fonte activa (as fontes dançam a ⅓ s) e fixa o `min-height` do título na altura máxima — re-medido à mudança de fonte e no resize; a fase de apagar e as frases curtas nunca mais encolhem o herói
- [x] **AW — Desenhos do certificado (molduras) com escolha de plataforma**: 5 molduras por trás do mesmo corpo (aurora — o papel actual e omissão; esmeralda — diagonais verdes degradê nos cantos + barra azul-marinho; noite dourada — papel escuro, ondas e pontos dourados, medalha com fitas, texto claro, QR sobre prancha branca; ondas — bandas azuis rasas topo/base + medalha de louros à esquerda; diagonal — blocos geométricos à direita + emblema serrado com coroa); o admin escolhe em Configurações → Visão geral com miniaturas CSS (`site_settings.certificate_design`), e TODOS os PDF (gerados no navegador e no servidor) passam a usá-lo de imediato — o motivo por curso mantém-se; suite de testes estendida aos 5 desenhos (integridade do corpo, invariantes de transbordo, assinaturas por desenho)
- [x] **AX — Crachás de membros com 4 modelos**: o painel de contas da instituição ganha «Crachás» — diálogo imprimível (54×85 mm exactos, cores exactas no papel) com um cartão por membro activo (nome/logótipo da instituição, foto ou iniciais, nome, função, turma, matrícula `MZ-XXX-XXXX`, emissão, validade) nos modelos «Azul» (ondas + grelha de dados), «Teal» (cabeçalho + faixas diagonais), «Grafite» (foto no cabeçalho escuro + ondas laranja) e «Noturno» (preto/laranja com VERSO instruído); o admin escolhe o modelo da plataforma em Configurações → «Crachás de membros» (`site_settings.idcard_design`), com miniaturas
- [x] **Arrumação**: os legado não rastreados `src/app/page.tsx` (duplicado da raiz que o catch-all já serve) e `src/app/sitemap.ts` (duplicado do sitemap commitado) removidos — colidiam com as rotas reais e partiam o `next build` local; eslint ignora `scripts/**`; `tsconfig` exclui o legado `src/lib/db.ts` (Prisma)

### 📦 Lote AY–BA — identidade do membro: carteirinha digital, histórico privado, pré-visualizações em grande, concluído na v2.144.0 ✔️
- [x] **AY — Carteirinha digital do membro**: cartão pessoal nos painéis do estudante E do formador, no MESMO modelo de crachá escolhido pelo admin (`site_settings.idcard_design`) — foto/iniciais, nome, função, matrícula (`MZ-XXX-XXXX` via o novo módulo partilhado `src/lib/idbadge.ts`), «membro desde» e validade; o diálogo acrescenta um QR para o perfil público (`/u/<username>`), Partilhar (Web Share/área de transferência) e impressão dedicada de um só cartão (54×85 mm); o `ProfileLite` passa a trazer `created_at`
- [x] **AZ — Histórico escolar em PDF (privado, self-service)**: «Histórico (PDF)» na página de Certificados (com o diálogo partilhado de idioma) descarrega um documento A4 paginado com TODAS as inscrições — curso, estado, nota final (`16,5/20`), serial do certificado, data de emissão — mais um bloco de resumo (concluídos/em curso/certificados) e o QR do perfil público; a nova rota `GET /api/transcript/pdf` EXIGE SESSÃO (cookie web ou Bearer nativo, esquema do /api/export), junta inscrições+cursos+certificados no servidor (o certificado mais recente ganha) e renderiza pelo `src/lib/transcript-pdf.ts` sem dependências (núcleo artesanal, WinAnsi, rótulos ×6 idiomas latinos, marca d'água+logo, cabeçalho repetido, «Página X/Y»); a descarga é sempre autenticada (blob→object-URL no navegador, data-URL→Downloads nativo nas apps); `scripts/test-transcript-pdf.mjs` = 27 verificações 100% (paginação 22+28+10, cabeçalho repetido, rótulos traduzidos, invariantes de transbordo, estado vazio, URL só no QR)
- [x] **BA — Pré-visualização «em grande»**: cada desenho de certificado e modelo de crachá em Configurações → Visão geral ganha «Ver em grande» — as molduras pré-visualizam o PDF REAL gerado no navegador com dados de amostra (WYSIWYG, com descarga do PDF de amostra) e os crachás renderizam os componentes REAIS com um membro de amostra; chega de escolher às cegas pelas miniaturas

### 📦 Lote AQ — kit de marca v2 + documentação completa, concluído na v2.141.0 ✔️ (veredicto: «os materiais são medíocres»)
- [x] **Comerciais em vídeo removidos**: os dois MP4 narrados e as fontes HTML apagados de `marketing/` (mais o `make-videos.py`) — o kit passa a conter só o que está à altura
- [x] **Banners ×3 refeitos (sistema «Aurora»)**: campos de gradiente aurora + ruído + grelha mascarada, tipografia Sora/Inter, cartões em vidro, mockup de telemóvel desenhado em CSS com a UI real da app, chips flutuantes de funcionalidades, faixas de estatísticas e um QR REAL legível; OG 1200×628 / quadrado 1080×1080 / story 1080×1920, todos @2× via Playwright, fontes commitadas em `marketing/_src/brand/`
- [x] **Posters A4 ×2 refeitos**: estudantes (herói + telemóvel, 2×2 em vidro, estatísticas, 3 passos, CTA + QR) e formadores (barra de repartição 75/25 como visual principal, grelha de funcionalidades, publicar-em-3-passos); PDF vectoriais exactos de 794×1123 via html2poster + PNG @2×
- [x] **Documentação completa da plataforma** (`marketing/carsailms-documentacao-completa.pdf`, 28 páginas, 26 capítulos): o guia detalhado de utilização que cobre cada página e cada fluxo — conta/2FA, páginas públicas, catálogo, pagamentos (todos os caminhos), sala de aula (6 tipos de aula, offline, drip), testes/rubricas, certificados + verificação por QR, gamificação (valores exactos), área do estudante/offline/apps, toda a jornada do formador (KYC, editor, quizzes, boletim, matrícula em lote, relatórios), ganhos e saques (comissões exactas), área da instituição, passeio pela administração (45 painéis + 8 abas), mecanismos internos, FAQ, descodificador de mensagens de erro, glossário — com diagramas de fluxo no estilo da marca, índice clicável, marcadores e `pdf_qa` PASS
- [x] **Pipeline de regeneração commitada**: brand_css.py / make-brand.py / make-posters.py / doc-diagrams.py / doc_kit.py / doc_part1–3.py / make-doc-plataforma.py; `marketing/README.md` reescrito como índice do kit

### 📦 Lote AO–AP — lote autónomo, concluído na v2.140.0 ✔️ (qualidade de ensino: visão de avaliação + liberação gradual)
- [x] **AO — Boletim de notas do formador (matriz alunos × testes)**: nova página «Boletim de notas» na área do formador (a seguir a Alunos na barra lateral) — escolhe um curso e vê uma linha por aluno inscrito, uma coluna por teste (com o tipo), cada célula com a MELHOR nota colorida contra o mínimo do teste (verde passou / âmbar abaixo / — sem tentativa), mais progresso, tempo de estudo acumulado (soma dos heartbeats de visualização da v2.59) e selo quando o certificado está emitido; primeira coluna fixa, rolagem horizontal no telemóvel, legenda de cores e exportação CSV (nome, e-mail, progresso, minutos de estudo, notas por teste, tentativas, serial do certificado); servida pela nova vista com escopo de formador `instructor_gradebook`
- [x] **AP — Liberação programada de aulas (drip content)**: «Liberação programada (dias)» ao nível do curso (`courses.drip_days`, 0 = desligado/omissão) no editor do formador E no diálogo do admin — com N dias, a aula n.º 2 abre N dias depois da inscrição, a n.º 3 depois de 2×N (a 1.ª abre logo); garantido no servidor (concluir aula ainda fechada é recusado com a data de abertura; staff nunca bloqueado) e no classroom (linhas da lista travadas com a data como tooltip, o player mostra «Aula ainda fechada — disponível a partir de {data}», «Marcar como concluída» escondido, «Aula seguinte» bloqueada); schema idempotente (verificação 0–365) pelo «Reparar schema»

### 📦 Lote AL–AN — lote de estabilidade, concluído na v2.139.0 ✔️ (relato: aulas HTML que partem a página · botão voltar morto · arranque a frio retoma)
- [x] **AL — Aulas HTML num iframe arenado**: o conteúdo de aulas texto/HTML renderiza dentro de um iframe `srcDoc` com viewport próprio e CSS responsivo à prova de tudo — marcação malformada (divs não fechados, `<style>` colado, larguras fixas, tabelas largas) fica fisicamente presa no quadro e nunca mais alcança a página da app; scripts mortos em dobro (sanitizador + sandbox sem allow-scripts), links abrem em novo separador, altura sincroniza automaticamente (ResizeObserver + loads tardios + polling) e o tema (escuro/look) espelha em vivo; `RichContent` continua para snippets curtos
- [x] **AM — Botão voltar do Android**: substitui o handler morto da era Cordova (`deviceready`/`backbutton` nunca disparam no Capacitor) por um listener determinístico `backButton` do `@capacitor/app` — sai na raiz (home/auth), `history.back()` havendo navegação desta sessão (o popstate actualiza o ecrã), volta primeiro à home quando aberta por deep link a frio; contador de profundidade de push (pushState conta, replace não, popstate devolve) decide o caminho; a sessão revalida em appStateChange (resume)
- [x] **AN — Arranque a frio sempre do zero**: remove o restauro em localStorage da última rota (v2.108) que sobrevivia à morte do processo (o relato «app sempre abre onde parou, mesmo fechando por completo») E era o eco escondido que fazia o voltar parecer morto (o back chegava à entrada sem hash e o restauro repunha a mesma rota); deep links continuam a aterrar via appUrlOpen/getLaunchUrl, reloads em-processo mantêm a rota pelo hash do URL, resume com o processo vivo nunca recarrega

### 📦 Lote AG–AK — lote autónomo, concluído na v2.138.0 ✔️ (conta & segurança self-service)
- [x] **AG — Códigos de recuperação do 2FA**: dez códigos de uso único `XXXX-XXXX` para o 2.º passo do login — gerados no servidor, guardados APENAS como hash SHA-256 no perfil (nunca exportados), mostrados uma vez num diálogo com «copiar todos»; o ecrã de login ganha o atalho «sem telefone? usar um código de recuperação» que aceita o código em vez do TOTP de 6 dígitos; cada uso fica marcado (used_at), as configurações mostram «X de 10 disponíveis» e é possível regerar a qualquer momento (o novo lote substitui todos os hashes anteriores)
- [x] **AH — Exportar os meus dados**: Configurações → Conta → «Exportar os meus dados» descarrega um JSON completo (perfil + preferências, matrículas, matrículas em trilhas, progresso das aulas, tentativas de testes, certificados, pagamentos, saques, pontos, notificações, posts/tópicos/respostas/comentários/avaliações, favoritos, materiais e membros de instituição) — tabela a tabela best-effort (uma tabela que falhe nunca parte o ficheiro), limite de 5/hora, os segredos `mfa_recovery` são removidos, entregue como anexo via blob (funciona no site e na app)
- [x] **AI — Terminar sessão em todos os dispositivos**: acção em Configurações → Conta que chama GoTrue `logout?scope=global` com o token do utilizador (revoga TODOS os refresh tokens da conta — telefone, computador e app), limpa o cookie de sessão local e a sessão guardada da app nativa; os outros dispositivos voltam ao ecrã de login na próxima verificação
- [x] **AJ — Alterar palavra-passe (self-service)**: diálogo em Configurações → Conta (actual + nova + repetir); o servidor verifica a palavra-passe actual com um `signInWithPassword` real, define a nova via API admin e desliga as OUTRAS sessões (`logout?scope=others`) mantendo esta viva; palavra-passe actual errada devolve erro traduzido claro
- [x] **AK — Novidades para todos**: Configurações → Sobre ganha a linha «Novidades» + diálogo com o changelog das últimas versões (versão, data, título, corpo de /api/app-version) — antes o changelog só era visível dentro do fluxo de actualização do app

### 📦 Lote AA–AF — lote autónomo, concluído na v2.136.0 ✔️
- [x] **AA — Nota final do certificado PONDERADA pelo tipo de teste** (prometido desde a v2.116, entregue agora): na emissão, a média ponderada das MELHORES tentativas fica gravada no próprio certificado (`certificates.final_grade`, snapshot) — exercício da aula ×1, periódico ×2, final ×3 (um «final» pesa como três exercícios); verificação pública, PDF e cartão do estudante mostram a nota gravada (a média simples ao vivo fica como fallback para certificados antigos); cursos sem testes ficam sem nota — a emissão nunca falha por causa dela (best-effort)
- [x] **AB — Pré-visualização ao vivo do motivo do certificado no editor**: `CertMotifPreview` partilhado (moldura dupla, anel dourado pontilhado, rosetas de canto, ÍCONE do motivo) por baixo do Select do motivo nos DOIS editores (formador e admin) — vê-se o que vai ser impresso; «Automático» fica assinalado quando não há motivo fixo
- [x] **AC — Aviso automático de nova versão (cron)**: `/api/cron/release-announce` diário (04:40 UTC) compara a meta da release publicada pelo hub com `release_announced_version`; numa versão nova, TODAS as contas activas recebem UMA notificação in-app + push (VAPID/FCM, preferência push-off respeitada) com ligação para /download-app; SEM e-mail de propósito (aviso leve, não é transacção); nunca se repete (versão anunciada fica registada)
- [x] **AD — Feed RSS do blog (`/feed.xml`)**: RSS 2.0 com os últimos 50 artigos publicados (título, link, descrição, data), `application/rss+xml` + cache de 10 min; descoberto pelo `<link rel="alternate">` no cabeçalho de todas as páginas; handler server-only (fora do export da app, como o sitemap)
- [x] **AE — Preferências de notificação por utilizador**: Configurações (todas as áreas) → Notificações — dois interruptores (e-mail de notificações / push) gravados em `profiles.preferences` (`email_off`/`push_off`) e respeitados NO SERVIDOR em todos os pontos de passagem: fan-out do mailer, `sendPushAll` (web push + FCM), resumo semanal e cron de inatividade; o sino in-app fica SEMPRE ligado e o e-mail transaccional (recuperar palavra-passe) nunca é afectado
- [x] **AF — Cabeçalhos de segurança**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` (câmara/geolocalização negados, microfone mantido para o STT do bot) em todas as rotas web — deliberadamente SEM CSP com script-src, que quebraria a injecção de scripts de monetização (Monetag/AdSense/Unity)

### 📦 Lote P — concluído na v2.61.0 ✔️
- [x] **Estatísticas de anúncios para o parceiro** — tabela `ad_stats_daily` + cartão no painel com totais, CTR e gráfico de 14 dias; admin vê todos os anúncios
- [x] **Rotação e agendamento de anúncios** — sorteio ponderado por peso (priority) no AdSlot + período de campanha (início/fim) editável pelo parceiro e visível na lista
- [x] **Pré-visualização do anúncio** — `AdPreview` partilhado no editor do parceiro e do admin (banner/native/interstitial em contexto real; JS não executa)
- [x] **Copiar matrículas ao duplicar curso** — op `copy_enrollments` (opt-in, valida dono de ambos, ignora existentes, progresso a zero) + resumo/toast com contagem
- [x] **Denúncia de anúncios** — rodapé "Reportar" nos 3 formatos + tabela `ad_reports` + lista de moderação no admin; de quebra, os 13 `add constraint` do schema ficaram idempotentes (corrige o erro 42710 "shop_items_stock_check") e os rótulos de locais passaram a i18n

### 📦 Lote Q — concluído na v2.62.0 ✔️
- [x] **Moderação com acção sobre denúncias** — Desactivar/Apagar/Ignorar directamente na lista de denúncias do admin, com auditoria (status/action/resolved_at/resolved_by) e notificação automática ao parceiro (in-app com dedupe + e-mail com SMTP); resolvidas ficam com selo
- [x] **Relatório diário/semanal ao parceiro** — cron `/api/cron/partner-ad-report` (05:00 UTC diário; segundas 06:00 UTC semanal): impressões, cliques, CTR, top 3 anúncios e metas atingidas, via notificação interna + push best-effort + e-mail SMTP (`?preview=<userId>` para o admin pré-visualizar sem gravar)
- [x] **Meta de campanha e orçamento simulado** — `ads.impressions_goal` opcional (editor do parceiro e do admin); ao atingir, o anúncio deixa de ser servido (rotação salta); lista com progresso x/meta, selos "Meta atingida"/"Campanha terminada", alerta de campanhas terminadas e nota de orçamento simulado (meta × CPM estimado, nada cobrado)
- [x] **Ranking de anúncios do parceiro** — tabela por anúncio (impressões, cliques, CTR) ordenável por qualquer coluna com período filtrável (7/30/todos); op `ad_stats` devolve `perAd` e respeita `payload.period` via baldes diários
- [x] **Smoke test do fluxo de anúncios** — `scripts/ads-smoke.mjs <deploy>`: health + páginas públicas sempre; com `SMOKE_EMAIL/SMOKE_PASSWORD` corre criar → (admin) aprovar → aparece no local → tracking → denúncia → limpeza, com exit code para CI
- [x] **Anúncios adaptativos (pedido)** — margens POR DENTRO (padding `p-3 sm:p-4` nos banners: texto/HTML nunca tocam nem são cortados pelas bordas) e POR FORA (`my-5` por defeito em banner/nativo: o anúncio não se liga às secções vizinhas em home, cursos, blog e painéis); pré-visualização espelha o padding

### 📦 Lote R — concluído na v2.63.0 ✔️
- [x] **Preferência de relatório do parceiro** — Diário (e semanal) / Só semanal / Desligado em `user_prefs.ad_report_freq`; o cron `/api/cron/partner-ad-report` respeita (compatível sem linha) e conta `skipped_prefs`
- [x] **Recibo/factura simulado da campanha** — cartão no parceiro com valores por anúncio + total, valor simulado (impressões ÷ 1000 × CPM 50 MT) e "Imprimir / Guardar PDF" com CSS de impressão dedicado; nota clara: NADA é cobrado
- [x] **Teste A/B de criativos** — criativo B (conteúdo + link) no editor do parceiro/admin; o AdSlot alterna 50/50; contagens por variante em `ads.variant_stats`; ranking com linhas A/B e CTR por variante
- [x] **Filtros/paginação de denúncias no admin** — estado (todas/abertas/resolvidas) × motivo (4) + contador do filtro + "Mostrar mais" (20/página)
- [x] **Painel de anúncios no app nativo** — links dos anúncios abrem no browser do sistema via InAppBrowser do Cordova; interstitial/denúncia/tracking já funcionam nas telas da app

### 📦 Lote S — concluído na v2.64.0 ✔️
- [x] **Segmentação de anúncios por idioma/país** — `target_langs`/`target_countries` no anúncio, cruzados com o idioma da interface e o país do visitante via `/api/geo`
- [x] **Limite de frequência da intersticial** — máximo N por utilizador/dia (`frequency_cap`, predefinição 3, contagem no dispositivo)
- [x] **Exportação CSV das estatísticas** — parceiro (série diária + ranking com variantes) e admin (lista completa)
- [x] **A/B com mais variantes** — até 4 variantes com pesos configuráveis e vencedor declarável
- [x] **Certificados com QR no PDF** — `/certificate/course/<serial>` com QR verificável

### 📦 Lote T — concluído na v2.65.0 ✔️
- [x] **Segmentação por dispositivo/plataforma** — anúncios servidos só na app nativa (Cordova) ou só no navegador (`ads.target_device`)
- [x] **Relatório mensal do parceiro em PDF** — resumo imprimível do mês com gráfico diário, totais, ranking e valor simulado (além do e-mail/notificação)
- [x] **Pré-visualização segmentada** — o admin/parceiro simula "o que vê um visitante de MZ em en" antes de aprovar (`matchesSim`)
- [x] **Cap de frequência também em banner/nativo** — limite por utilizador/dia por anúncio além da intersticial (contagem no dispositivo)
- [x] **Verificação pública do certificado com dados do curso** — `/verify/<serial>` mostra carga horária e nota final (opt-in do formador)

### 📦 Lote U — entregue na v2.66.0 (2026-09-30) + documentação /docs
- [x] **Teste A/B com relatório de significância** — selo por variante no ranking do parceiro: teste z bicaudal (p < 0,05), mínimo de 100 impressões por variante antes de se pronunciar
- [x] **Exportação do relatório mensal em CSV** — botão "CSV" no cartão do relatório mensal: série diária do mês + linha TOTAL
- [x] **Segmentação por categoria de curso/página** — `ads.target_categories` (nomes separados por vírgula); AdSlot recebe a categoria da página (catálogo e blog); editor do parceiro/admin com chips das categorias; simulação segmentada ganha a 4.ª dimensão
- [x] **Pré-visualização da campanha na app nativa** — alternância Navegador/App nativa no editor: moldura de telemóvel Android com barra de estado
- [x] **Nota do certificado também no PDF** — `/certificate/course/<serial>` mostra carga horária e nota final com o opt-in activo
- [x] **Documentação completa (/docs)** — hub público com 9 guias (pública, estudante, formador, institucional, patrocinador, parceiro, doações, ferramentas, funcionalidades), sidebar, deep-links, rodapé + sitemap; conteúdo ×8 línguas

### 🧭 Fila futura (não programado — sem compromisso de data)
- Laboratório: JOIN e agregações (COUNT/AVG) no miniSQL; ORDER BY por várias colunas
- Laboratório: brackets arco-íris + sticky scroll (paridade com o XCoder); um REPL real de Python/SQL no navegador fica deliberadamente FORA do plano (runtimes pesados descarregam-se só dentro da app)
- Legendas automáticas por IA para vídeos directos — depende de provedor com transcrição
- App iOS (Cordova) — quando houver conta Apple Developer

*(Já entregues antes: moderação automática do Q&A com IA e importação de currículos/sílabas com IA — v2.90.0; modo de leitura offline completo — v2.91.0.)*


---

### 📦 Lote X (2.ª geração, após o Lote W da v2.68) — concluído na v2.69.0 ✔️
- [x] **Exportação de matrículas/progresso por curso (formador)** — CSV por curso com aluno, progresso, quizzes e certificado emitido
- [x] **FAQ pesquisável na documentação** — pesquisa no hub /docs (títulos e corpos, no cliente) e âncoras por secção
- [x] **Widgets da documentação no painel** — cartões de dica (docs) ligados ao contexto: novo formador vê o tutorial de curso no 1.º acesso
- [x] **Sitemap dinâmico de cursos** — /sitemap.xml inclui cada curso do catálogo (SEO do guia por curso) — já activo desde v2.8/v2.21
- [x] **Playbook do parceiro em PDF** — guia de boas práticas de anúncios gerado do docs.partner

## 🧭 Princípios
1. **Só banco de dados** — nenhum conteúdo simulado em produção; estados vazios honestos.
2. **Sem PC** — tudo accionável por UI (wizard/admin) ou GitHub Actions.
3. **Mobile-first** — cada funcionalidade nova tem de funcionar na app Android.
4. **i18n sempre** — qualquer texto novo entra nos 8 idiomas.
5. **Acessibilidade** — contraste verificado nos dois modos de tema.
