# -*- coding: utf-8 -*-
# Documentação completa — Parte 1 (cap. 1–8)
DIAG = '/home/z/my-project/marketing/_src/doc2'

def build(K):
    # ═══ 1. BEM-VINDO ═══
    K.h1('1', 'Bem-vindo ao Carsai LMS', first=True)
    K.body('O Carsai LMS é a plataforma de ensino digital da Carsai Mozambique. Reúne, num só lugar, cursos '
           'completos com certificado, professores reais, testes corrigidos automaticamente e uma comunidade '
           'de estudantes e formadores. Foi construída de raiz para a realidade moçambicana: funciona bem em '
           'telemóveis simples, tolera ligações instáveis com o modo offline, fala oito idiomas e aceita os '
           'métodos de pagamento locais — M-Pesa, e-Mola, mKesh, transferência bancária e cartão internacional.')
    K.body('Podes usar a plataforma de quatro maneiras que partilham a mesma conta e o mesmo progresso: no '
           'navegador (site completo, instalável como aplicação), na aplicação Android, e nas aplicações de '
           'secretária para Windows e Linux. Criar conta é gratuito e muitos cursos são gratuitos também — só '
           'pagas quando escolhes um curso pago ou pedes um certificado com taxa. Este guia explica cada '
           'página da plataforma, cada acção que podes tomar e cada fluxo passo a passo, do primeiro registo '
           'até ao certificado, do lado do estudante, do formador e da administração.')
    K.diagram(f'{DIAG}/doc-fluxo-estudante.png',
              'Figura 1 — O caminho típico do estudante, da conta ao certificado', 120)
    K.tbl(['Pergunta', 'Resposta curta'],
          [['Quanto custa criar conta?', 'Nada. A conta é gratuita para sempre.'],
           ['Que idiomas existem?', 'Português, English, Español, Français, Deutsch, العربية (RTL), Kiswahili e 中文.'],
           ['Preciso de computador?', 'Não. Tudo funciona no telemóvel — site, app Android e até a administração.'],
           ['Os certificados são verificáveis?', 'Sim. Cada certificado tem um número de série e um QR público.'],
           ['Como pago?', 'M-Pesa, e-Mola, mKesh, transferência bancária, cartão (Stripe) e PayPal.'],
           ['Quem pode ensinar?', 'Qualquer pessoa aprovada como formador — a candidatura faz-se na página «Virar Formador».']],
          [0.30, 0.70], 'Tabela 1 — Respostas rápidas para começar')

    # ═══ 2. CONTA ═══
    K.h1('2', 'Criar conta e entrar')
    K.h2('2.1 Criar a conta')
    K.body('O registo leva menos de um minuto e não pede cartão nem telefone. A conta dá-te acesso ao catálogo '
           'completo, aos cursos gratuitos, à comunidade e às ferramentas de estudo. Se chegaste por um convite '
           'de um amigo (link com código CRS-XXXXXX), o bónus de referência é aplicado automaticamente ao '
           'criares a conta — quem convida ganha 50 pontos e quem chega por convite ganha 20.')
    K.steps([
        'Abre o site e toca em <b>«Criar conta»</b> (canto superior) — ou entra directamente em /auth no separador «Criar conta».',
        'Preenche <b>«Nome completo»</b>, <b>«E-mail»</b> e <b>«Palavra-passe»</b> (mínimo 6 caracteres).',
        'Toca em <b>«Criar conta»</b>. Se o e-mail de confirmação estiver activo na plataforma, recebes um link e ves o ecrã «Confirme o seu e-mail»; caso contrário, entras logo.',
        'Opcional: em <b>Configurações → Conta</b> podes acrescentar telefone, bio e @username (o teu endereço público /u/username).'])
    K.h2('2.2 Entrar na plataforma')
    K.body('O login pede e-mail e palavra-passe na página /auth, separador «Entrar». Se a tua conta tiver a '
           'verificação em dois passos activa, aparece o segundo ecrã «Verificação em dois passos», que pede o '
           'código de 6 dígitos da tua aplicação autenticadora (Google Authenticator, Authy e semelhantes). Sem '
           'o telefone à mão, o atalho «Não tens o telefone? Usar um código de recuperação» troca o campo para '
           'o formato XXXX-XXXX e aceita um dos dez códigos de uso único — cada código só funciona uma vez. '
           'Também podes entrar com contas externas (Google, GitHub ou outro provedor activado) através dos '
           'botões «Continuar com…» abaixo do formulário.')
    K.h2('2.3 Recuperar a palavra-passe')
    K.steps([
        'Em /auth toca em <b>«Esqueceu a palavra-passe?»</b>.',
        'Escreve o teu e-mail e toca em <b>«Enviar link de recuperação»</b>.',
        'Abre o e-mail recebido e segue o link para a página «Definir nova palavra-passe».',
        'Preenche «Nova palavra-passe» e «Confirmar nova palavra-passe» e toca em <b>«Guardar palavra-passe»</b>.'])
    K.tip('<b>Nota:</b> se o envio de e-mail não estiver configurado na plataforma, o próprio ecrã avisa '
          '«O envio de e-mail não está configurado…». Nesse caso fala com o suporte (página Contacto) para '
          'repor o acesso. O 2FA é activado pela administração; os códigos de recuperação mostram-se uma única '
          'vez quando são gerados — guarda-os num lugar seguro.')

    # ═══ 3. INTERFACE ═══
    K.h1('3', 'A interface em volta de ti')
    K.body('A plataforma tem dois «mundos» visuais. O mundo público (Início, Cursos, Blog, Sobre…) tem cabeçalho '
           'e rodapé próprios, com o menu principal, o selector de idioma e os botões de sessão. O mundo das '
           'áreas autenticadas (Painel do estudante, área do formador, administração) usa uma barra lateral com '
           'toda a navegação da área, um cabeçalho com o sino de notificações (com contador de não lidas, '
           'actualizado a cada 30 segundos), o selector de idioma, o alternador de tema claro/escuro e o teu '
           'avatar — que abre o menu com Configurações, Perfil, Voltar ao site e Terminar sessão.')
    K.bullets([
        '<b>Tema e aparência:</b> Configurações → Aparência oferece modo Claro/Escuro/Sistema e cerca de 30 ambientes de cores (alguns exclusivos VIP), cores de destaque e até fontes personalizadas (.ttf/.otf/.woff).',
        '<b>Idioma:</b> 8 idiomas no selector do cabeçalho ou em Configurações → Idioma. O árabe activa automaticamente o modo RTL (interface espelhada).',
        '<b>Pesquisa global (⌘K ou Ctrl+K, ou tecla /):</b> encontra cursos, trilhas, aulas, as tuas notas do caderno e posts do blog; sem texto, mostra páginas úteis e atalhos da tua conta.',
        '<b>Atalhos de teclado (tecla ?):</b> d abre o painel, c cursos, m materiais, l ao vivo, n notificações, p perfil.',
        '<b>Sem ligação:</b> aparece a faixa «Sem ligação — pode ler as aulas guardadas»; o resto da app continua a funcionar com o que está em cache.',
        '<b>Modo manutenção:</b> quando activo pela administração, os visitantes veem a página de manutenção; só administradores entram.'])

    # ═══ 4. PÁGINAS PÚBLICAS ═══
    K.h1('4', 'As páginas públicas')
    K.body('Estas páginas são acessíveis sem sessão e servem de vitrina e apoio. A <b>Início</b> apresenta a '
           'plataforma com um herói animado, estatísticas reais (cursos, estudantes, formadores, certificados '
           'emitidos), cursos em destaque, últimos posts do blog e os cartões de download das aplicações. O '
           '<b>Blog</b> publica artigos por categoria com comentários; o <b>Sobre</b> mostra missão, valores, '
           'equipa e métodos de pagamento; a <b>FAQ</b> reúne perguntas frequentes em sete categorias com '
           'pesquisa; o <b>Contacto</b> abre um ticket de suporte que a equipa responde na área de tickets.')
    K.bullets([
        '<b>Ferramentas</b> (/tools): 8 utilitários gratuitos — gerador de palavras-passe, contador de texto, conversor de unidades, conversor MZN↔USD, calculadora de notas, checklist de estudos, Pomodoro, flashcards e notas rápidas.',
        '<b>Verificar certificado</b> (/verify): qualquer pessoa pode confirmar a autenticidade de um certificado pelo número de série (formato CRS-XXXX-XXXX) ou lendo o QR do documento.',
        '<b>Doar</b> (/donate): apoio à plataforma por M-Pesa, e-Mola, Stripe ou PayPal, com opção anónima e lista pública de doações.',
        '<b>Trilhas</b> (/paths) e <b>Premium</b> (/premium): catálogo de percursos de aprendizagem e a assinatura VIP sem anúncios com quota de cursos.',
        '<b>Ranking</b> (/ranking): top 50 de estudantes, pódio por categoria e histórico de pódios mensais e anuais.',
        '<b>Download da app</b> (/download-app): APK Android (estável e beta), instalador e versão portátil para Windows, AppImage e .deb para Linux — sempre a versão actual, com novidades da release.'])

    # ═══ 5. DESCOBRIR CURSOS ═══
    K.h1('5', 'Descobrir cursos: catálogo e detalhe')
    K.h2('5.1 O catálogo (/courses)')
    K.body('O catálogo «Explorar cursos» é a porta de entrada do conteúdo. A pesquisa filtra por título e '
           'descrição à medida que escreves; os filtros de <b>Categoria</b>, <b>Nível</b> (Iniciante, '
           'Intermédio, Avançado) e <b>Ordenar por</b> (Mais recentes, Mais populares, Melhor avaliados) '
           'afinam a lista, que carrega de 9 em 9 cartões com o botão «Carregar mais». Cada cartão mostra '
           'capa, título, preço (ou «Grátis»), nível, avaliação em estrelas e número de estudantes. O catálogo '
           'também aceita links directos com categoria (por exemplo /courses?cat=informatica) para partilhares '
           'selecções prontas.')
    K.h2('5.2 A página do curso (/course/…)')
    K.body('A página de detalhe concentra tudo o que precisas antes de decidir. No topo, capa, categoria, '
           'nível, avaliação com contagem de avaliações, número de estudantes e o coração de <b>favoritos</b> '
           '(guarda o curso na tua lista «Favoritos» do painel). A coluna principal traz a <b>prévia</b> — a '
           'aula marcada como «Aula de prévia» abre num leitor para qualquer visitante —, o <b>conteúdo do '
           'curso</b> com a lista numerada de aulas (ícone e duração de cada tipo, marcas «Grátis» nas aulas '
           'libertadas), a <b>descrição completa</b> e as <b>avaliações</b> de outros estudantes, onde podes '
           'publicar a tua com 1–5 estrelas (+15 pontos).')
    K.body('A barra lateral fixa mostra o preço — ou «Grátis», «Incluído no VIP», «Coberto pela quota '
           'Premium» ou «Grátis por mérito», conforme a tua elegibilidade —, o botão principal (Inscrever-me '
           'grátis / Inscrever-me / Continuar a aprender) e o resumo do que o curso inclui: número de aulas, '
           'duração, carga horária, testes, certificado e pagamento local. Abaixo ficam o cartão «Sobre o '
           'formador» (com link para o perfil público) e «Cursos relacionados».')

    # ═══ 6. MATRICULAR-SE E PAGAR ═══
    K.h1('6', 'Matricular-se e pagar')
    K.diagram(f'{DIAG}/doc-fluxo-pagamento.png',
              'Figura 2 — O ciclo do pagamento, do checkout ao ganho do formador', 120)
    K.h2('6.1 Cursos gratuitos e cobertos')
    K.body('Quando um curso é gratuito — ou está coberto pela tua assinatura VIP, pela quota Premium, por uma '
           'bolsa de mérito a 100% ou por um cupão de 100% — o checkout é um único ecrã de confirmação com o '
           'botão «Inscrever-me grátis». A inscrição é imediata e o curso abre na sala de aula. Importa notar '
           'que o VIP tem um limite de inscrições directas por período: atingido o limite, a plataforma avisa '
           '«Limite de inscrições directas do VIP atingido — paga este curso normalmente.» e o checkout segue '
           'o fluxo pago normal.')
    K.h2('6.2 O checkout de um curso pago')
    K.steps([
        'No detalhe do curso toca em <b>«Inscrever-me»</b> — abre «Finalizar matrícula» (/student/checkout).',
        'Confere o <b>«Resumo do pedido»</b>: preço base, descontos de bolsa de mérito e cupão, total e o equivalente em USD quando aplicável.',
        'Tens um cupão? Escreve o código (maiúsculas) e toca em <b>«Aplicar»</b> — a validação é feita no servidor e o desconto reflecte-se logo. Um cupão de 100% transforma o checkout em confirmação gratuita.',
        'Escolhe o modo: <b>«Pagamento automático»</b> (confirmação imediata pelo provedor) ou <b>«Transferência / comprovativo»</b> (fica pendente até aprovação).',
        '<b>Automático:</b> Stripe e PayPal redireccionam para o provedor (cobrança em USD); M-Pesa e e-Mola enviam um push para o teu telefone — confirma com o teu PIN. Ao voltar à plataforma, a inscrição activa-se sozinha.',
        '<b>Manual:</b> escolhe o método na lista configurada (M-Pesa, e-Mola, mKesh, banco…), segue os detalhes de conta mostrados, escreve a referência (opcional), anexa a imagem do comprovativo (até 2 MB) e toca em <b>«Enviar e ficar pendente»</b>.'])
    K.body('Nos dois modos recebes uma factura (página /invoice, com «Descarregar PDF» e «Imprimir») depois '
           'da aprovação. O histórico completo — com estado Pendente, Aprovado ou Rejeitado e o botão '
           '«Factura» em cada linha aprovada — vive na página <b>Os meus pagamentos</b> (/student/payments), '
           'que também tem o formulário «Pagar inscrição» para matrículas a partir do painel. Enquanto um '
           'pagamento manual está pendente, o ecrã mostra «Ainda à espera de confirmação do provedor.» e o '
           'curso abre assim que a equipa aprova.')
    K.tip('<b>Preços em USD:</b> a taxa de conversão (configurada pela administração, por omissão 64 MT/USD) '
          'aparece sempre no checkout antes de pagares — nunca há surpresas de câmbio no recibo.')

    # ═══ 7. SALA DE AULA ═══
    K.h1('7', 'A sala de aula')
    K.body('A sala de aula (/student/learn) é onde o curso acontece. À esquerda fica a lista «Conteúdo do '
           'curso» com módulos e aulas; cada linha mostra o estado — ✓ concluída (verde), ○ por fazer ou '
           '🔒 bloqueada — e o ícone do tipo. A progressão é sequencial: uma aula abre quando todas as '
           'anteriores estão concluídas (a dica «Conclui as aulas anteriores para desbloquear esta.» explica-o). '
           'Com a <b>liberação programada</b> (drip) activa pelo formador, as aulas abrem também pelo relógio: '
           'a aula N fica disponível N dias após a inscrição e, enquanto fechada, o player mostra «Aula ainda '
           'fechada — Disponível a partir de {data}». No fundo da lista, a secção «Avaliações do curso» '
           'agrupa os testes periódicos e finais fora das aulas, com o teu melhor resultado e as condições de '
           'desbloqueio.')
    K.h2('7.1 Os tipos de aula e o leitor')
    K.tbl(['Tipo', 'O que tens no leitor'],
          [['Vídeo (YouTube ou directo)', 'Velocidade 0.75×–2×; marca d\u2019água discreta com o teu e-mail; no vídeo directo: legendas em vários idiomas, recuar/avançar 10 s, mini-janela (PiP) e ecrã inteiro. A aula marca-se concluída automaticamente ao chegar a 95% do vídeo.'],
           ['Texto', 'Conteúdo renderizado num quadro isolado — mesmo HTML malformado ou tabelas largas nunca partem o layout; tabelas ganham rolagem própria. Botão «Guardar offline» para ler sem internet.'],
           ['PDF', 'Leitor integrado com «Descarregar PDF» e «Guardar offline» (web) ou «Guardar no dispositivo» (app Android) — os PDFs ficam disponíveis na Leitura offline.'],
           ['Aula ao vivo', 'Contagem «A aula começa em», botão «Adicionar ao Google Calendar» e, na hora, «Entrar na aula ao vivo» (link externo Meet/Zoom/Teams) ou sala Jitsi incorporada criada pela plataforma.'],
           ['Quiz', 'O teste abre no próprio leitor (ver capítulo 8).'],
           ['Trabalho', 'Instruções, janela de entrega («Abre em» / «Entrega»), editor de texto e anexo (ver capítulo 8).']],
          [0.24, 0.76], 'Tabela 2 — Tipos de aula e respectivas acções')
    K.h2('7.2 Participar na aula')
    K.body('Sob o leitor existem três ferramentas de participação. O voto «Esta aula foi útil?» (👍/👎) dá ao '
           'formador feedback por aula — um voto teu por aula, removível com o segundo toque. As <b>«Dúvidas '
           'da aula»</b> permitem perguntar directamente («Colocar dúvida»); o formador é notificado, responde '
           'no mesmo fio e o teu estado passa a «Respondido». Podes apagar a tua dúvida enquanto ninguém '
           'respondeu e denunciar conteúdo impróprio. O <b>«Caderno»</b> é o teu bloco de notas privado por '
           'aula («Só tu vês estas notas.»): grava sozinho enquanto escreves, pesquisa-se em todo o curso '
           '(inclusive pela pesquisa global ⌘K) e exporta em Markdown ou CSV.')
    K.h2('7.3 Concluir e navegar')
    K.bullets([
        '<b>«Marcar como concluída»</b> assinala a aula (chip verde «Aula concluída») e desbloqueia a seguinte; passa um quiz de aula também conclui a aula.',
        '<b>«Aula anterior» / «Próxima aula»</b> navegam na sequência; a próxima pode aparecer «Bloqueada» até concluíres a actual.',
        'O <b>tempo de estudo</b> conta-se no servidor por batimentos de 30 segundos com o separador visível — é esse tempo que aparece no boletim do formador.',
        'Links directos para aulas bloqueadas aterram na primeira aula acessível — nunca ficas preso num ecrã vazio.'])

    # ═══ 8. TESTES, TRABALHOS E CERTIFICADOS ═══
    K.h1('8', 'Testes, trabalhos e certificados')
    K.h2('8.1 Fazer um teste')
    K.body('Existem três tipos de teste: <b>«Exercício da aula»</b> (ligado a uma aula — passá-lo conclui a '
           'aula), <b>«Teste periódico»</b> (abre após determinada aula) e <b>«Teste final»</b> (só abre com o '
           'curso concluído a 100%). O enunciado mostra a pontuação mínima (por exemplo «Pontuação mínima: '
           '70%») e, se o formador definiu, o tempo limite — meramente informativo. As perguntas são de '
           '<b>escolha múltipla</b> ou <b>resposta curta</b>; cada uma indica os pontos. Toca em «Submeter '
           'teste» e a correcção é automática: ves o círculo de resultado, «Aprovado! Parabéns.» ou «Não '
           'aprovado. Tente novamente.», a tua pontuação contra a mínima e o botão «Tentar novamente» — as '
           'tentativas não têm limite e fica a melhor nota, que alimenta o certificado e o boletim.')
    K.h2('8.2 Trabalhos com correcção manual')
    K.steps([
        'Na aula do tipo Trabalho, confere a janela: «Abre em» e «Entrega» (o prazo fica vermelho quando passado; fora da janela a entrega é bloqueada — estados «Ainda não aberto» e «Encerrado»).',
        'Escreve a entrega no editor e/ou anexa um PDF ou imagem («Anexar PDF ou imagem»).',
        'Toca em <b>«Entregar»</b> — recebes «Entrega enviada — o formador já a pode corrigir». Podes reentregar livremente até ser corrigida.',
        'Quando corrigido, o painel mostra «Corrigido — Nota: N%», a decomposição por rubrica (critério a critério com pontos) e o «Comentário do formador»; recebes a notificação «Trabalho corrigido».',
        'A lista completa com estados («Por entregar», «Em atraso», «À espera de correcção», «Corrigido») fica em /student/assignments.'])
    K.h2('8.3 O certificado')
    K.body('Concluído o curso a 100%, o cartão do certificado aparece na sala de aula. Se a taxa do '
           'certificado estiver a zero, emite-se sozinho; caso contrário (por omissão 250 MT, valor único por '
           'curso), o diálogo «Obter certificado» segue o mesmo fluxo de pagamento dos capítulos anteriores — '
           'automático ou manual. Cursos com testes exigem ainda <b>todos os testes feitos com média acima de '
           '80%</b>; a nota final ponderada (exercício ×1, periódico ×2, final ×3) fica gravada no documento. '
           'Trilhas têm certificado próprio com taxa e cupão dedicados.')
    K.body('O certificado descarrega-se em PDF A4 paisagem, gerado no dispositivo, em um dos seis idiomas de '
           'documento (os nomes próprios e títulos mantêm o original). Cada documento tem um número de série '
           'e um QR que aponta para /verify/serial — a verificação pública mostra emitido a, curso, tipo, data '
           'e, quando o formador activou, carga horária e nota final. Os teus certificados ficam na página '
           '<b>Certificados</b> (/student/certificates) e no teu perfil, na secção «Colecções».')
