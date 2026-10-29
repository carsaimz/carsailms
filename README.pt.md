# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Estuda hoje, lidera amanhã 🚀

**Plataforma de aprendizagem online da Carsai Mozambique**

[![Version](https://img.shields.io/badge/version-2.147.0-E11D48?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/carsaimz/carsailms-app/releases)
[![Web](https://img.shields.io/badge/web-carsailms.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://carsailms.vercel.app)
[![Downloads](https://img.shields.io/badge/descarga-todas%20as%20plataformas-10B981?style=for-the-badge&logo=github&logoColor=white)](https://carsailms.vercel.app/download-app)
[![i18n](https://img.shields.io/badge/i18n-8%20idiomas-orange?style=for-the-badge)](#-idiomas)

[🇬🇧 English](README.md) · 🇵🇹 **Português**

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS e CarsaiDev não são empresas** — são projectos independentes, pessoais e sem fins lucrativos como objectivo principal, parte do projecto-mãe **Carsai Mozambique**. 🇲🇿

---

## 📖 Sobre

O Carsai LMS é a escola digital da Carsai Mozambique — educação de qualidade, de Moçambique para a comunidade PALOP e o mundo: cursos online com aulas em vídeo, texto rico e PDF, testes corrigidos automaticamente, trabalhos, gamificação, pagamentos locais (M-Pesa, e-Mola, PayPal, Stripe), assistente de IA e **8 idiomas** — além de uma app **Android leve que se actualiza sozinha**, apps de desktop para **Windows** e **Linux** e um site público completo com [estado da plataforma](https://carsailms.vercel.app/status) e [imprensa & media kit](https://carsailms.vercel.app/press).

| | |
|---|---|
| 🌐 **Site** | https://carsailms.vercel.app |
| 📥 **Página de descarga** | https://carsailms.vercel.app/download-app |
| 📦 **Releases das apps (GitHub)** | https://github.com/carsaimz/carsailms-app/releases |
| 📱 **App ID** | `com.carsaimz.lms` (Capacitor) |
| 📊 **Estado da plataforma** | https://carsailms.vercel.app/status |
| 📰 **Imprensa & media kit** | https://carsailms.vercel.app/press |

## 📥 Descarga

Tudo é gratuito. Escolhe a tua plataforma — ou usa a **página de descarga** do site, que recomenda o ficheiro certo para o teu dispositivo. A página de descarga e o diálogo de actualização dentro do app (Configurações → Actualização) também mostram as **novidades** (changelog) de cada versão publicada:

| Plataforma | Ficheiro | Onde |
|----------|------|-------|
| 🤖 **Android** (estável) | `CarsaiLMS-v*-release.apk` — assinado | [Página de descarga](https://carsailms.vercel.app/download-app) · [Releases no GitHub](https://github.com/carsaimz/carsailms-app/releases) |
| 🤖 **Android** (beta) | `CarsaiLMS-v*-beta.apk` — novidades primeiro | igual à anterior |
| 🪟 **Windows** | `CarsaiLMS-Setup-v*.exe` (instalador) · `CarsaiLMS-Portable-v*.exe` (portátil) | igual à anterior |
| 🐧 **Linux** | `CarsaiLMS-*-x86_64.AppImage` · `.deb` | igual à anterior |
| 💻 **Sem instalar nada** | a plataforma inteira corre no navegador | https://carsailms.vercel.app |

**A app Android actualiza-se sozinha** — quando sai uma versão nova, a app oferece a actualização dentro da própria app (descarregar agora / mais tarde); o APK é baixado pelo Download Manager do Android com uma notificação de progresso e o instalador abre automaticamente no fim. A partir da v2.124.0 o download corre dentro da app; em versões anteriores abre no navegador. Sem Play Store, sem login no GitHub. Cada release traz o changelog da própria versão na [página de releases](https://github.com/carsaimz/carsailms-app/releases). **Comportamento nativo de navegação** (v2.139.0): o botão voltar físico navega para trás pelos ecrãs da app e **sai da app no ecrã inicial**; fechar a app por completo volta a abri-la **do zero no ecrã inicial** (sem retomar o último ecrã no arranque a frio), ao passo que reabrir pelos recentes mantém exactamente onde estava; deep links (`carsailms://`) continuam a aterrar no destino.

> No Android, na primeira vez permite instalar apps a partir da app Carsai LMS (fontes desconhecidas) — o APK é assinado pela Carsai Mozambique.

## ✨ O que há dentro

- **Site público** — home com herói animado, catálogo de cursos, detalhe do curso, trilhas de aprendizagem, perfis de formadores, blog, fórum, testemunhos, parceiros, doações, FAQ, centro de documentos, verificação pública de certificados (`/verify/<serial>`), PWA instalável, anúncios intersticiais (com fecho), totalmente responsivo em todos os idiomas (incluindo árabe RTL). O sitemap tem folha de estilo: aberto no navegador mostra uma tabela organizada em vez de XML cru. O blog tem **feed RSS** em `/feed.xml` (RSS 2.0, últimos 50 artigos) descoberto automaticamente pelo cabeçalho das páginas. Todas as respostas trazem os **cabeçalhos de segurança** (`nosniff`, `SAMEORIGIN`, referrer restrito, política de permissões restritiva).
- **Área do estudante** — painel, sala de aula (YouTube/vídeo directo, texto rico, PDF, aulas ao vivo), progressão sequencial, testes corrigidos automaticamente, testes periódicos e finais, trabalhos com janelas de prazo, leitor de aulas offline, fluxo de checkout, pagamentos com recibo, descarga de certificados, gamificação (pontos, distintivos, loja, ofensiva), trilhas, referências, amigos e grupos, mensagens, calendário, apoio, notificações. O conteúdo HTML das aulas nunca parte o layout: aulas texto/HTML renderizam dentro de um **iframe arenado** (viewport próprio + CSS responsivo — tabelas rolam em embrulhos, imagens/embeds limitados a 100% — pelo que marcação malformada, blocos `<style>` colados, divs não fechados e larguras fixas ficam fisicamente presos dentro do quadro), os posts do blog mantêm os embrulhos de tabela com rolagem segura, larguras fixas e células `nowrap` cedem no telemóvel e posts com tabelas deixam de ser cortados ao meio pelos anúncios in-feed.
- **Área do formador** — criador e editor de cursos, gestor de aulas, criador de testes com tipos (exercício da aula / teste periódico / teste final) e escolha do curso, geração de testes por IA que lê a descrição do curso e o título/descrição de cada aula para basear as perguntas no conteúdo real, banco de perguntas partilhado, trabalhos com correcção, lista de alunos com gestão de matrículas, **boletim de notas** (matriz alunos × testes: melhor nota por teste com cor contra o mínimo, tempo de estudo, estado do certificado, exportação CSV), ganhos e saques, avaliações, relatórios imprimíveis, matrícula em massa, verificação de formador. Os cursos podem libertar as aulas aos poucos com **liberação programada** («Liberação programada (dias)»: a aula n.º 2 abre N dias depois da inscrição, a n.º 3 depois de 2×N — garantido no servidor e mostrado com a data de abertura no classroom).
- **Modelos nas páginas de gestão · crachás diferenciados por função (v2.148)** — os selectores de moldura dos certificados e de modelo dos crachás **saíram das Configurações** (viviam entre métodos de pagamento e taxas) e ficam só onde o trabalho acontece: **desenhos de certificado na página de gestão de Certificados**, **modelos de crachá na página de gestão de Utilizadores** (faixa visível com miniaturas reais, «Ver em grande» por modelo, gravação imediata). Cada crachá leva agora uma **pílula de função** cuja cor identifica o cargo no cartão HTML e no PDF descarregado — **estudante = azul, formador = teal, proprietário = âmbar, equipa do projecto (admin) = violeta** — e os crachás/carteirinhas dos admins dizem **«Equipa do projecto»** em vez de rótulos genéricos. A pré-visualização dos crachás ganhou **botões de troca de função** para ver a diferença de cor antes de escolher. A linha de turma («Turma») só sai **quando o membro tem mesmo turma**, e os rótulos dos cartões ficam traduzidos nos 8 idiomas (eram português fixo).
- **Sidebars agrupadas & auditoria completa** — as cinco sidebars das áreas (estudante, formador, admin, instituição, parceiro) organizam os itens sob cabeçalhos de categoria (Principal, Formação/Docência, Alunos, Comunidade, Recompensas, Financeiro, Conta & sistema…) em vez de uma lista única — as ~48 páginas do admin ficam em 9 secções arrumadas. Toda a mutação importante da API de dados cai em `activity_logs` automaticamente (lista branca de 40 tabelas: cursos, aulas, testes, inscrições, pagamentos, certificados, perfis, configurações, KYC, tickets… com identidade da linha + transições de estado/campos alterados no detalhe; ruído de alta frequência excluído por desenho), a criação de conta fica registada no signup, e a página de Registos do admin ganha pesquisa livre, chips por família de acção e exportação CSV.
- **E-mails automáticos completos** — 19 eventos de notificação novos enviam e-mail com a marca no idioma de cada destinatário (dúvida respondida, resultado da verificação de identidade, resultado da adesão à instituição, material aprovado/recusado + fluxo de compra, resultado do anúncio do parceiro, parceria activada, inscrição em trilha, distintivo desbloqueado, ticket resolvido, mudanças de cargo/estado da conta, curso concluído) pelo módulo compacto `mail-basic` ×8 idiomas; contas criadas pelo admin recebem o e-mail de boas-vindas, respostas de utilizadores em tickets chegam à caixa da equipa, e o **formulário de contacto público finalmente entrega a mensagem** (ticket anónimo + o corpo como primeira resposta — antes o texto era descartado em silêncio).
- **Crachás & certificados — descarga + escolha de modelo nas páginas de membros** — o diálogo dos crachás ganha um **selector de modelo** próprio (miniaturas reais) e **«Descarregar PDF»**: uma folha A4 real com grelha 3×3 de cartões 54×85 mm espelhando os sete modelos HTML (ondas por amostragem de Bézier, cores pré-misturadas, recorte circular da foto, alternativa em iniciais), gerada pelo `idcard-pdf` sem dependências. A **página de membros do admin (Utilizadores)** abre o mesmo diálogo com a marca da plataforma e GRAVA a escolha do modelo para toda a plataforma; a página de **Certificados do admin** ganha uma faixa com os oito desenhos (grava `certificate_design` na hora) e um botão **PDF** em cada certificado emitido (a mesma rota pública de descarga do estudante).
- **Fidelidade dos documentos + crachá ao alcance (v2.147)** — o PDF do certificado passou a ser o que o selector mostra: as **miniaturas são SVG com as coordenadas EXACTAS das molduras do PDF**, a linha interior coral do «Maputo» fecha nas quatro margens (parava a meio do ar), o **QR encolheu para 52 pt** e senta-se no canto inferior esquerdo ao lado da data de emissão (sobrepunha a fórmula de encerramento em todos os desenhos) e o **logótipo é o PNG transparente** — a «Noite dourada» mostra finalmente o logótipo branco e as «Ondas azuis» o colorido, sem caixas brancas em papel nenhum. Logótipos carregados ganham **chave cromática de transparência** (feather suave) nos cartões HTML e no PDF do crachá (módulo `logo-alpha`). **Quatro entradas de descarga, uma implementação**: botão de crachá POR LINHA na tabela de **Utilizadores** do admin (cada utilizador é um membro), descarga por linha na **página de membros** da instituição para membros activos, botão **«Descarregar»** na carteirinha do próprio membro, e a grelha + selector do diálogo dos crachás — o crachá de um admin já não diz «Estudante».
- **Carteirinha e histórico escolar do membro** — qualquer membro tem uma carteirinha digital no painel («A minha carteirinha»): o modelo de crachá escolhido pelo admin com foto/iniciais, nome, função, matrícula, «membro desde» e validade, um **QR para o perfil público** (`/u/<username>`), partilha (Web Share/área de transferência) e impressão de um só cartão (54×85 mm). A página de Certificados ganha **«Histórico (PDF)»**: um documento protegido por sessão (escolha de idioma como nos certificados) com TODAS as inscrições — estado, nota final, serial do certificado, data de emissão — resumo e QR do perfil; as apps guardam-no directamente nos Downloads. O catálogo cresceu para **8 desenhos de certificado** (novos: «Maputo» editorial terracota/petróleo — o novo omissão; «Clássico» diploma formal com dupla moldura azul-marinho/dourada e losangos nos cantos; «Capulana» com bandas de triângulos moçambicanos) e **7 modelos de crachá** (novos: «Coral» editorial coral/petróleo; «Vinho» clássico institucional com filete dourado; «Quartz» minimalista com barra lateral) — e cada cartão da grelha do diálogo ganhou um botão «Descarregar» próprio (PDF A4 de um só crachá). Cada desenho de certificado e modelo de crachá tem a acção **«Ver em grande»** na sua página de gestão (Certificados / Utilizadores): o PDF real gerado no navegador com dados de amostra nas molduras e os componentes reais do crachá com troca de função nos cartões — WYSIWYG antes de escolher.
- **Área de administração** — análises globais, utilizadores com papéis/suspensão/2FA, revogação de matrícula que limpa todo o progresso do aluno e o notifica, aprovação de cursos e pagamentos, facturas fiscais (PDF), categorias, cupões, bolsas de mérito, trilhas, loja, anúncios, relatórios, gestor de base de dados com editor SQL + backup completo + reparação de schema, configuração da gamificação, do chatbot de IA, base de conhecimento, moderação de blog e comentários, notificações em massa, tickets, e-mail, registos e configurações completas do site (modo de manutenção incluído).
- **Áreas de organização e parceiro** — painéis, membros, cursos, auditorias, comunicação, ganhos, anúncios, blog e playbook imprimível.
- **Monetização (Admin → Configurações → Monetização)** — integra redes de anúncios externas (Monetag, AdSense, AdMob e outras) sem tocar no código: cola o snippet da rede na caixa (as tags de verificação `<meta>`/`<link>` são servidas **no servidor** no HTML bruto, para a verificação do site passar; os scripts executam no navegador), acrescenta **tags HTML** extra (também no servidor) e um campo dedicado de **script JS**, registra **integrações nomeadas** (Unity Ads, AppLovin MAX, LevelPlay — nome + código + interruptor), publica um `ads.txt` na raiz do domínio e configura os IDs AdMob (app/banner/intersticial) lidos em directo pela app Android sem redeploy. **Anúncios em pontos específicos**: em vez do padrão da rede (injecção em qualquer lugar), cada anúncio fica preso a um ponto exacto da página (home depois do herói/rodapé, topo do catálogo, topo do detalhe do curso, fim da aula na sala de aula, topo do fórum) como HTML, JS ou iframe isolado — ponto sem configuração fica limpo, sem espaço vazio. Anúncios NUNCA chegam a contas premium (VIP) nem a administradores — nem no site nem na app; os anúncios internos de parceiros seguem a mesma regra. A caixa antiga **Analytics & integrações** (`custom_head_html`) segue agora exactamente a mesma regra de audiência e, quando os scripts de terceiros já correram enquanto visitante, abrir sessão (palavra-passe, 2FA ou OAuth) recarrega a página — uma sessão premium (VIP) ou admin nunca herda esses scripts.
- **Notificações** — eventos importantes (pagamentos, certificados, matrículas, curso publicado/actualizado, trabalho avaliado, saques, KYC, estado de instituição/parceiro, mensagens directas e mais) chegam **in-app, por push e por e-mail em simultâneo**: a notificação do sino é gravada na hora, enquanto Web Push (VAPID), FCM (Android) e e-mail brandido no idioma do destinatário correm em segundo plano logo após a resposta. Eventos de alta frequência (comentários, avaliações, resultados de testes, distintivos, novas submissões) ficam só in-app + push para proteger as caixas de entrada, e o admin continua a poder enviar em massa com interruptores por canal. **E-mails de inatividade**: um cron diário (03:20 UTC) envia reengajamento no idioma de cada conta inactiva há 7/14/30/60/90 dias (limites configuráveis); um heartbeat leve grava o `last_seen`, cada limite avisa uma única vez por janela e voltar a entrar zera a contagem — activado pelo admin em Configurações → Email (precisa de SMTP activo; administradores nunca recebem). **Preferências por utilizador**: em Configurações → Notificações cada conta pode desligar o e-mail de notificações e o push (o sino in-app fica sempre ligado; e-mail transaccional como recuperar palavra-passe nunca é afectado) — o servidor respeita a escolha em todos os envios (multicanal, resumos, inatividade). **Aviso de nova versão**: publicada uma release, um cron diário avisa todas as contas activas uma única vez (in-app + push) com ligação para a página de download.
- **Conta & segurança (Configurações)** — todas as áreas autenticadas ganham ferramentas de conta self-service: **alterar palavra-passe** sem sair da conta (a actual é verificada no servidor e as outras sessões são terminadas), **terminar sessão em todos os dispositivos** (revoga os refresh tokens de todas as sessões — telefone, computador e app), **exportar os meus dados** como ficheiro JSON (perfil, matrículas, progresso, tentativas de testes, certificados, pagamentos, pontos, notificações e contribuições — os segredos do 2FA nunca saem da conta) e **códigos de recuperação do 2FA**: dez códigos de uso único `XXXX-XXXX` gerados no servidor e guardados apenas como hash SHA-256, mostrados uma vez, utilizáveis no 2.º passo do login quando a aplicação autenticadora não está disponível (o ecrã de login tem o atalho «sem telefone? usar um código de recuperação»), com contador «X de 10 disponíveis» e regeneração num clique. O diálogo **Novidades** em Configurações → Sobre mostra o changelog das últimas versões da plataforma a todos — não só dentro do fluxo de actualização do app.
- **Certificados** — gerador de PDF artesanal sem dependências (A4 paisagem) num design moderno minimalista: anel laranja ARREDONDADO + filete dourado interior (cantos em Bézier), quartos-de-disco suaves nos cantos superiores, barra de gradiente laranja→dourado sob o nome da plataforma, subtítulo em «pill» arredondada, caixa do curso arredondada, chips dourados de carga horária/nota final e contorno suave no QR, **marca d'água do logo** preto-e-branco ao centro do papel, **mapa de Moçambique** de pé na margem esquerda (estrela dourada em Maputo) com o **mapa de África** na margem direita (estrela dourada em Moçambique) e **carimbos circulares oficiais** (Carsai Mozambique + Carsai LMS, semi-transparentes) cruzando as assinaturas de direcão, 3 espaços de assinatura, código QR → página pública de verificação. No servidor os carimbos são embutidos por um decodificador PNG em JavaScript puro (sem dependências nativas). O título do curso/trilha é **guardado na emissão** (snapshot) — apagar o curso depois nunca deixa o papel sem nome. Na app Android o PDF descarrega pelo gestor de downloads do sistema (progresso nas notificações, guardado em `Downloads/Carsai LMS/Certificados`); no site é gerado no próprio dispositivo. Certificados de curso e trilha em 6 idiomas de documento. Os certificados são emitidos automaticamente na conclusão do curso e ficam disponíveis após o pagamento da taxa de certificado definida (ver Termos, item 9). Cursos com testes exigem também fazer TODOS os testes com média acima de 8 valores (80%); cursos sem testes não têm esse requisito. A **nota final é ponderada pelo tipo de teste** (exercício da aula ×1, periódico ×2, final ×3) e fica guardada no certificado na emissão (snapshot) — verificação pública, PDF e cartão do estudante mostram essa nota gravada. O editor de cursos (formador e admin) tem **pré-visualização ao vivo do motivo do certificado** — moldura, anel, rosetas e o desenho de fundo escolhido aparecem exactamente como impressos. O admin escolhe o **desenho da moldura de toda a plataforma** na página de gestão de Certificados («Maputo» editorial terracota/petróleo — omissão, «Aurora» moderno, «Esmeralda» com diagonais verdes, «Noite dourada» em papel escuro, «Ondas azuis» com medalha de louros, «Diagonal geométrico», «Clássico» diploma formal, «Capulana» moçambicana — 8 molduras com miniaturas pré-visualizadas) e todos os certificados, no navegador e no servidor, passam a usá-lo de imediato.
- **Assistente de IA** — chatbot flutuante com contexto da plataforma e memória de conversa; multi-provedor (Z.ai/GLM incluído, OpenAI, Groq, OpenRouter, Gemini, personalizado).
- **Pagamentos** — automáticos (Stripe, PayPal, M-Pesa, e-Mola) com aprovação instantânea, ou transferência bancária manual com recibo e aprovação do administrador; subscrição premium; bolsas de mérito; cupões; facturas fiscais.
- **Ferramentas de estudo** — utilitários online gratuitos: gerador de palavras-passe, contador de texto, conversor de unidades e mais (`/tools`).

## 🌍 Idiomas

A plataforma inteira — site, apps e documentos de certificado — está traduzida em **8 idiomas**:
🇵🇹 Português · 🇬🇧 English · 🇪🇸 Español · 🇫🇷 Français · 🇩🇪 Deutsch · 🇸🇦 العربية (RTL) · 🇰🇪 Kiswahili · 🇨🇳 中文

O selector de idioma fica no cabeçalho; as apps Android/desktop usam os mesmos dicionários.

## 💻 Correr localmente (auto-hospedagem)

```bash
npm install          # instalar dependências
npm run dev          # http://localhost:3000
```

O instalador interactivo (`npm run installer`) configura Supabase, a primeira conta de administrador, Firebase push e Vercel — e pode aplicar o schema da base de dados sem tocar no SQL Editor. Sem configuração nenhuma? A app arranca em **modo demo** com dados de teste.

Guia completo de auto-hospedagem: **[INSTALACAO.md](INSTALACAO.md)** ([EN](INSTALLATION.md)).

## 📚 Documentação

| Documento | Conteúdo |
|----------|--------------|
| [INSTALACAO.md](INSTALACAO.md) · [EN](INSTALLATION.md) | auto-hospedagem do zero (Supabase, admin, Firebase, Vercel) |
| [docs/FIREBASE-GUIA.md](docs/FIREBASE-GUIA.md) · [EN](docs/FIREBASE-GUIDE.md) | configuração das notificações push (FCM) |
| [docs/DISCORD-BOT-GUIA.md](docs/DISCORD-BOT-GUIA.md) · [EN](docs/DISCORD-BOT-GUIDE.md) | integração com o Discord |
| [docs/BACKUP-RESTAURO.md](docs/BACKUP-RESTAURO.md) · [EN](docs/BACKUP-RESTORE.md) | backup e restauro da base de dados |
| [CHANGELOG.pt.md](CHANGELOG.pt.md) · [EN](CHANGELOG.md) | todas as versões, em detalhe |
| [ROADMAP.pt.md](ROADMAP.pt.md) · [EN](ROADMAP.md) | o que está feito e o que vem a seguir |
| [Releases](https://github.com/carsaimz/carsailms-app/releases) | binários das apps + changelog por versão |

## 🛟 Links

- 🌐 Plataforma: **https://carsailms.vercel.app**
- 📥 Descargas: **https://carsailms.vercel.app/download-app**
- 📦 Releases: **https://github.com/carsaimz/carsailms-app/releases**

---

© Carsai Mozambique — projecto pessoal independente. Feito com Next.js, TypeScript, Supabase e Capacitor.
