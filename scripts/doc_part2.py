# -*- coding: utf-8 -*-
# Documentação completa — Parte 2 (cap. 9–16)

def build(K):
    # ═══ 9. GAMIFICAÇÃO ═══
    K.h1('9', 'Progresso e gamificação')
    K.body('Estudar rende pontos. A página <b>Gamificação</b> (/student/leaderboard) concentra-os: os teus '
           'pontos, a tua posição no ranking, as medalhas e a sequência de dias seguidos (streak). Os pontos '
           'são atribuídos automaticamente pelo servidor, uma única vez por acção verificada — sem trapaças. '
           'A sequência de estudo bónusa remunera a constância nos marcos de 3, 7, 14 e 30 dias, e os '
           '<b>«Desafios da semana»</b> (completar 3 lições, 5 lições, responder 2 quizzes) renovam todas as '
           'segundas-feiras com bónus próprios.')
    K.tbl(['Acção', 'Pontos'],
          [['Concluir uma lição', '+10'], ['Passar num quiz', '+25'], ['Inscrever-se num curso', '+5'],
           ['Concluir um curso', '+100'], ['Receber um certificado', '+50'], ['Avaliar um curso', '+15'],
           ['Bónus de streak', '+10 (3 dias) · +30 (7) · +50 (14) · +100 (30)'],
           ['Convites de referência', '+50 quem convida · +20 quem chega pelo convite']],
          [0.55, 0.45], 'Tabela 3 — Como ganhar pontos')
    K.body('A página <b>Conquistas</b> (/student/achievements) é a colecção de medalhas: mostra a tua '
           'progressão em percentagem, o catálogo completo com filtros Tudo/Conquistada/Bloqueada e o '
           '<b>pódio mensal por categoria</b> — o top 3 do último mês fechado, calculado com aulas ×10 + '
           'certificados ×100, com medalha para o primeiro lugar. O <b>Ranking público</b> (/ranking) espelha '
           'tudo para quem não tem sessão: pódio, top 50 (a tua linha fica destacada), ranking por categoria '
           'e histórico. No perfil, medalhas, molduras e tags compradas na <b>Loja</b> (/student/shop, por '
           'pontos) equipam-se para personalizar o teu avatar público.')

    # ═══ 10. PAINEL DO ESTUDANTE ═══
    K.h1('10', 'A tua área do estudante')
    K.h2('10.1 O painel (/student/dashboard)')
    K.body('O painel abre com «Bem-vindo, {nome}» e o cartão <b>«Continue de onde parou»</b> — o curso a meio, '
           'com barra de progresso e atalho directo. Seguem-se o <b>progresso global</b> (aulas concluídas em '
           'todos os cursos), o <b>mapa de calor de estudo</b> (grelha dos últimos 35 dias, estilo GitHub), e '
           'a <b>meta semanal</b>: defines quantas aulas queres concluir por semana (1–70) e a plataforma '
           'acompanha com «{feitas} de {meta} aulas esta semana» e festeja «Meta da semana alcançada!». As '
           'estatísticas (inscrições, concluídos, certificados, progresso médio, pontos), os favoritos e as '
           '«Sugestões para hoje» — próxima medalha, entregas a chegar, aulas ao vivo nos próximos 7 dias — '
           'completam o ecrã.')
    K.h2('10.2 As outras páginas da área')
    K.tbl(['Página', 'O que fazes lá'],
          [['Trilhas', 'Segues percursos de cursos em sequência (com modo sequencial quando o formador activa pré-requisitos) e pedes o certificado de trilha.'],
           ['Calendário', 'Vês entregas, aulas ao vivo e prazos num calendário mensal; sincronizas por .ics ou WebCal com URL pessoal (podes revogar o token).'],
           ['Loja', 'Trocas pontos por cosméticos (tags, molduras, capas) e pacotes VIP.'],
           ['Materiais', 'Compras materiais de estudo de formadores (livros, manuais, slides) — pagos ou gratuitos, com o mesmo fluxo de pagamentos.'],
           ['Referências', 'O teu link/código CRS-XXXXXX, convites enviados e bónus ganhos.'],
           ['Suporte', 'Abres e acompanhas tickets com a equipa.'],
           ['Leitura offline', 'Geres e lês aulas de texto e PDFs guardados (capítulo 14).']],
          [0.20, 0.80], 'Tabela 4 — Páginas complementares da área do estudante')

    # ═══ 11. COMUNIDADE ═══
    K.h1('11', 'Comunidade: fórum, amigos e grupos')
    K.body('O <b>Fórum</b> (/forum) organiza-se em tópicos com categorias (Geral, Cursos e aulas, Dúvidas, '
           'Sugestões, Off-topic), pesquisa e badges de papel junto a cada autor (Administrador, Formador, '
           'Estudante). Qualquer conta cria tópicos (título de 3–200 caracteres, corpo até 20 000) e responde '
           '(até 4 000); tópicos podem ser fixados ou bloqueados pela moderação, e tudo tem botão «Denunciar» '
           'com motivo — Spam, Ofensivo ou Outro — que chega à administração. Os <b>posts do blog</b> aceitam '
           'comentários com o mesmo espírito, e as <b>avaliações de cursos</b> (capítulo 5) fecham o ciclo de '
           'feedback ao formador.')
    K.steps(['Na página do fórum toca em <b>«Novo tópico»</b> (sem sessão, a plataforma pede o login e devolve-te aqui).',
            'Escreve o título (3–200 caracteres), escolhe a categoria e redige o corpo no editor rico (até 20 000 caracteres; @menções notificam quem chamas).',
            'Toca em <b>«Publicar tópico»</b> — a tua entrada aparece logo na lista da categoria escolhida.',
            'Para responder, abre o tópico e usa a caixa «Escreve a tua resposta…» (até 4 000 caracteres) + <b>«Responder»</b>; o autor e os participantes recebem notificação.',
            'Geris as tuas participações: podes apagar o teu tópico (com as respostas); denúncias seguem sempre para a moderação.'],
            'Publicar e acompanhar um tópico')
    K.body('A dimensão social completa-se com <b>Amigos</b> (pesquisa por @username, pedidos com Aceitar/'
           'Recusar), <b>Mensagens</b> (chat directo 1-1, com notificação e a mesma estética do chat de '
           'grupos) e <b>Grupos</b> de estudo — a criação é reservada a formadores, administradores e '
           'estudantes VIP. Nos grupos há conversa com @menções (que geram notificação), abas Conversa/'
           'Membros/Auditoria, e o dono gere admissões: formadores adicionam alunos dos seus cursos, VIPs '
           'apenas amigos. O <b>perfil público</b> (/u/username) mostra capa, avatar com moldura equipada, '
           'bio, medalhas e — só para amigos, por omissão — os cursos inscritos.')

    # ═══ 12. NOTIFICAÇÕES ═══
    K.h1('12', 'Notificações e e-mail')
    K.body('A plataforma fala contigo por três canais: o <b>sino in-app</b> (sempre ligado, com badge de não '
           'lidas), as <b>notificações push</b> (Web Push no navegador e FCM na app Android) e o <b>e-mail</b> '
           '(SMTP). Em Configurações → Notificações desligas à vontade «E-mail de notificações» e «Notificações '
           'push» — a plataforma respeita a preferência no servidor; e-mails transaccionais (recuperar '
           'palavra-passe, recibos) continuam sempre. A página de notificações (/student/notifications) tem '
           'filtro «Só não lidas», «Marcar todas como lidas», «Apagar lidas» e um modal de detalhe com o link '
           'anexado («Abrir link anexado» leva-te à página certa dentro ou fora da plataforma).')
    K.body('Além dos eventos imediatos (pagamentos, certificados, matrículas, trabalhos corrigidos, menções, '
           'convites), dois resumos automáticos mantêm-te informado sem ruído: o <b>«Resumo automático»</b> '
           'semanal ou mensal (escolha no perfil) com prazos, aulas ao vivo e a tua sequência em risco; e o '
           'sistema de <b>reengajamento</b>, que avisa contas inactivas nos marcos configurados (7/14/30/60/90 '
           'dias), uma vez por janela, no teu idioma. Ambos respeitam as tuas preferências e nunca chegam a '
           'administradores.')

    # ═══ 13. PERFIL E CONFIGURAÇÕES ═══
    K.h1('13', 'Perfil e configurações')
    K.h2('13.1 O perfil (/student/profile)')
    K.body('O perfil é o teu cartão de visita: capa (upload exclusivo para VIP/verificados, ou comprada na '
           'loja), avatar com moldura, tag, coroa VIP, posição no ranking e estatísticas. Em «Editar perfil» '
           'mudas avatar, nome completo, @username (até 24 caracteres, usado em menções e no endereço '
           'público), telefone e bio — o e-mail fica bloqueado por segurança. «Os meus cosméticos» lista o que '
           'compraste com equipar/desequipar, e «Colecções» reúne certificados e medalhas.')
    K.h2('13.2 As configurações (/student/settings)')
    K.tbl(['Secção', 'O que controlas'],
          [['Aparência', 'Modo Claro/Escuro/Sistema; ~30 ambientes de cores (alguns VIP); cor de destaque; fontes personalizadas .ttf/.otf/.woff com alvo Site/Editor.'],
           ['Idioma', 'As 8 línguas da interface; o árabe activa RTL completo.'],
           ['Notificações', 'Interruptores de e-mail e push (o sino in-app fica sempre).'],
           ['Conta', '«Alterar palavra-passe» (termina as outras sessões), «Terminar sessão em todos os dispositivos» (revoga tudo, incluindo a app), «Exportar os meus dados» (JSON completo com perfil, cursos, progresso, certificados e pagamentos; 5 exportações por hora) e «Terminar sessão».'],
           ['Atualização da aplicação', 'Só na app instalada: «Verificar atualizações», «Baixar atualização» e «Novidades nesta versão».'],
           ['Sobre', 'Versão da plataforma, Termos, Privacidade, FAQ e «Novidades» — changelog das últimas 10 versões para todos.']],
          [0.22, 0.78], 'Tabela 5 — Secções das configurações')
    K.tip('<b>Privacidade:</b> a exportação de dados nunca inclui segredos (como os hashes dos códigos de '
          'recuperação 2FA). A alteração de palavra-passe exige a actual — e as sessões nos outros '
          'dispositivos são terminadas automaticamente.')

    # ═══ 14. OFFLINE E APPS ═══
    K.h1('14', 'Estudar offline e as aplicações')
    K.h2('14.1 A leitura offline')
    K.body('O modo offline existe para a realidade das redes intermitentes. Nas aulas, o botão «Guardar '
           'offline» arquiva aulas de texto (até 20 aulas / 1,5 MB no armazenamento local) e PDFs (até 10 '
           'ficheiros de 30 MB no armazenamento indexado do dispositivo). A página <b>Leitura offline</b> '
           '(/student/offline) lista «Aulas de texto guardadas» e «PDFs guardados» com abrir/remover, e '
           'funciona sem rede. Quando a ligação cai, a faixa laranja «Sem ligação — pode ler as aulas '
           'guardadas» aparece no topo; o progresso sincroniza sozinho quando a rede volta. A tua sessão '
           'sobrevive offline até 30 dias.')
    K.h2('14.2 A aplicação Android')
    K.steps([
        'Em /download-app (ou «Baixar aplicativo» na página inicial) toca em <b>Android → APK Release</b> (a versão estável).',
        'Instala o APK (confirma a permissão do sistema). A app usa a mesma conta e o mesmo progresso do site.',
        '<b>Notificações push</b> chegam por Firebase (FCM) — activa-as quando a app pedir.',
        '<b>Botão voltar físico:</b> navega para trás dentro da app e só sai no ecrã inicial.',
        '<b>Actualizações:</b> a app avisa sozinha «Actualização disponível» (uma vez por versão, 8 s depois de abrir) e descarrega pelo gestor de downloads com progresso nas notificações; também podes verificar em Configurações → Atualização da aplicação.',
        '<b>Downloads do sistema:</b> certificados e ficheiros guardam-se em Downloads/Carsai LMS/ com progresso nas notificações.'])
    K.body('As aplicações de secretária (Windows e Linux) seguem o mesmo mecanismo: instalador NSIS e versão '
           'portátil no Windows; AppImage e .deb no Linux. Partilham o mesmo bundle web, actualizam pelo '
           'mesmo cartão e entram nas mesmas releases públicas. Em todas as superfícies o arranque a frio '
           'começa do zero — por segurança, a última rota nunca sobrevive ao fecho completo da app.')

    # ═══ 15. TORNAR-SE FORMADOR ═══
    K.h1('15', 'Tornar-se formador')
    K.h2('15.1 A candidatura')
    K.body('A página pública <b>«Virar Formador»</b> (/become-instructor) explica o percurso em 5 passos: '
           'criar a conta gratuita, submeter a candidatura (currículo e área de especialização, pelo formulário '
           'de contacto ou suporte), aguardar a aprovação da equipa, publicar o primeiro curso e ganhar por '
           'cada inscrição. A atribuição do papel de formador é feita pela administração — a partir daí o teu '
           'menu ganha a área do formador completa, com editor, alunos, boletim, ganhos e mais.')
    K.h2('15.2 A verificação (KYC) e o que ela muda')
    K.body('A verificação é opcional, mas muda as condições comerciais. Sem verificação: taxa de plataforma '
           'de 30% nos cursos (25% verificado), saque mínimo de 5 000 MT (2 500 MT verificado) e só '
           'materiais gratuitos. Com verificação: selo azul no perfil, taxas reduzidas, materiais pagos '
           'desbloqueados e saque mais cedo. O pedido submete-se em <b>Verificação</b> com quatro secções — '
           'documento de identidade (frente e verso, tipo e número, nacionalidade, nascimento), foto tipo '
           'passe, habilitações (diploma/certificado e instituição) e currículo — cada ficheiro até 4 MB, '
           'tudo confidencial, revisto apenas pela administração.')
    K.h2('15.3 Instituições')
    K.body('Formadores podem criar uma <b>instituição</b> (ficam como donos) ou pedir entrada numa existente. '
           'A instituição traz a sua área (capítulo 20) e uma condição financeira própria: taxa total de 25% '
           '(15% plataforma + 10% instituição) em vez dos 30% do não verificado — a instituição recebe os 10% '
           'e paga aos formadores membros. O dono aprova pedidos de entrada e gere membros; o administrador '
           'pode dar o selo «Verificada» à instituição.')
    K.steps(['Em <b>Instituição</b>, sem instituição activa, vê os benefícios e a lista de instituições abertas a candidaturas.',
            'Para criar: <b>«+ Criar instituição»</b> com nome obrigatório, descrição, website e e-mail — ficas como dono e a instituição entra sem verificação (o administrador pode verificá-la depois).',
            'Para entrar numa existente: <b>«Pedir para entrar»</b> — o dono aprova ou recusa na área da instituição; o teu estado fica «Pedido pendente» até decisão.',
            'Aprovado, ganhas acesso a /organisation/…; para sair usas «Sair da instituição» (o dono não pode sair — a gestão passa pela administração).'],
            'Criar ou entrar numa instituição')

    # ═══ 16. CRIAR O TEU CURSO ═══
    K.h1('16', 'Criar e gerir o teu curso')
    K.h2('16.1 Do rascunho à aprovação')
    K.steps([
        'No painel do formador toca em <b>«+ Novo curso»</b> — abre o editor (/instructor/course-editor).',
        'Preenche os metadados (tabela 6): título obrigatório, slug público, descrições (com ajuda da IA), categoria, nível, preços, carga horária, liberação programada, motivo do certificado e capa (até 2 MB).',
        'Toca em <b>«Guardar»</b> — o curso nasce como Rascunho e a secção «Aulas do curso» fica disponível.',
        'Constrói o currículo (abaixo) e, quando estiver pronto, <b>«Submeter para aprovação»</b> — o estado passa a Pendente até a administração publicar.',
        'Depois de publicado, cada edição mantém o curso online e avisa administração e alunos («Curso actualizado»).'])
    K.tbl(['Campo', 'Notas'],
          [['Título e slug', 'O slug define o link público /c/…; vazio = gerado do título; o servidor garante unicidade.'],
           ['Descrições curta e completa', 'Ambas com botão «IA» para gerar a partir do tema; a completa aceita texto rico.'],
           ['Preço (MZN) e preço com desconto', 'Desactivados quando o interruptor «Grátis» está activo.'],
           ['Carga horária (horas)', 'Aparece no catálogo e, com a opção activa, na verificação pública do certificado.'],
           ['Liberação programada (dias)', '0–365. 0 = desligado. Com N dias, a 2.ª aula abre N dias após a inscrição, a 3.ª abre 2×N, e assim por diante.'],
           ['Motivo do certificado', 'Ícone do tema no documento (18 motivos) com pré-visualização ao vivo.'],
           ['Interruptores', '«Grátis», «Destacado» (aparece na Início) e «Mostrar carga horária e nota na verificação pública».']],
          [0.28, 0.72], 'Tabela 6 — Campos do editor de curso')
    K.h2('16.2 O currículo: módulos e aulas')
    K.body('Cada aula é criada no diálogo «+ Adicionar aula» com título, descrição (até 500 caracteres), '
           '<b>tipo</b> (Video, Texto, PDF, Quiz, Trabalho, Aula ao vivo), duração, ordem e <b>módulo</b> — '
           'uma etiqueta livre (até 120 caracteres) que agrupa aulas em capítulos. Os campos mudam com o '
           'tipo: URL de vídeo (YouTube/Vimeo/MP4) com <b>legendas .vtt multi-idioma</b>; editor rico para '
           'texto; upload de PDF até 10 MB; selector de quiz; instruções com «Abre em»/«Data de entrega» e '
           'rubrica para trabalhos; data/hora e link para ao vivo. Dois interruptores especiais: <b>«Aula '
           'prévia»</b> (uma por curso, visível a visitantes) e «Gratuita». A ordem ajusta-se com setas ou '
           'arrastando — e arrastar um cabeçalho de módulo reordena o módulo inteiro.')
    K.body('Para acelerar, o editor traz ferramentas de escala: <b>«Importar sílaba»</b> (cola o plano em '
           'texto — cabeçalhos «Módulo N:» criam módulos — e cria as aulas detectadas de uma vez), '
           '<b>«Importar programa com IA»</b> (envia PDF/DOCX/TXT/MD até 8 MB ou cola 80+ caracteres e a IA '
           'gera módulos e aulas num rascunho novo), <b>«Duplicar curso»</b> (cópia completa com aulas e '
           'quizzes, opcionalmente matrículas) e <b>Backup JSON</b> (exporta/importa currículo com quizzes e '
           'trabalhos — os PDFs embutidos ficam de fora). A página <b>Ao vivo</b> gere as aulas síncronas: '
           'agenda, sala Jitsi automática quando não há link externo, «Copiar link» e «Avisar alunos» '
           '(notificação a todos os inscritos).')
