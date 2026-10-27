# -*- coding: utf-8 -*-
# Documentação completa — Parte 3 (cap. 17–26)

def build(K):
    # ═══ 17. AVALIAÇÕES DO FORMADOR ═══
    K.h1('17', 'Avaliações: testes e trabalhos do formador')
    K.h2('17.1 O construtor de quiz')
    K.body('A página <b>Avaliações</b> junta testes e trabalhos em dois separadores. No construtor de quiz '
           'escolhes o curso, o título e o <b>tipo</b>: «Exercício da aula» (ligado a uma aula específica, que '
           'passa a aula-quiz), «Teste periódico» (libertado após determinada aula) ou «Teste final» (só com '
           'o curso a 100%). Defines a pontuação mínima (70% por omissão) e o tempo limite — informativo para '
           'o aluno. As perguntas criam-se com «+ Escolha múltipla» (opções A/B/C… com rádio da correcta) ou '
           '«+ Resposta curta» (resposta correcta com correcção por contenção, tolerante a acentos e caixa), '
           'cada uma com os seus pontos (10 por omissão). As tentativas do aluno não têm limite — fica a '
           'melhor nota.')
    K.bullets([
        '<b>Banco de perguntas:</b> «Guardar no banco» reutiliza perguntas; o banco é partilhado entre formadores, com pesquisa e filtro de dificuldade; só o autor apaga as suas.',
        '<b>Gerar com IA:</b> tema, tipo, dificuldade e quantidade (1–10) — a IA lê a descrição do curso e as aulas para contextualizar as perguntas.',
        '<b>Eliminar um quiz</b> apaga também as perguntas e desliga a aula associada (pede confirmação).'])
    K.h2('17.2 Trabalhos, rubricas e correcção')
    K.body('O trabalho cria-se como aula do tipo Trabalho com instruções, janela («Abre em» → «Data de '
           'entrega»; depois do prazo fecha) e <b>rubrica opcional</b> — até 10 critérios com pontos, cuja '
           'soma calcula a nota automaticamente. O botão «Entregas ({n})» (com contador laranja de pendentes) '
           'abre o painel de correcção: abres a entrega, vês o texto e o anexo, atribuis pontos por critério '
           'ou nota directa 0–100, escreves o «Comentário do formador» e guardas — o aluno recebe a '
           'notificação «Trabalho corrigido» com a nota e o feedback. Tu recebes «Novo trabalho para avaliar» '
           'no momento da submissão.')

    # ═══ 18. ALUNOS, BOLETIM E RELATÓRIOS ═══
    K.h1('18', 'Os teus alunos: boletim, dúvidas e relatórios')
    K.h2('18.1 Alunos e matrícula em lote')
    K.body('A página <b>Alunos</b> lista as matrículas dos teus cursos com progresso, estado e data, e '
           'permite <b>revogar</b> uma matrícula com um diálogo de perigo que enumera tudo o que é apagado '
           '(progresso, tentativas, entregas, certificado) — o aluno é notificado. Para turmas inteiras, a '
           '<b>Matrícula em lote</b> aceita até 200 e-mails por lote (vírgulas, espaços ou linhas): quem já '
           'tem conta é inscrito, quem não tem recebe conta criada com palavra-passe temporária e link de '
           'acesso copiável — ideal para escolas e empresas, com envio opcional de convite por e-mail.')
    K.h2('18.2 O boletim de notas')
    K.body('O <b>Boletim de notas</b> abre com a escolha do curso e mostra a matriz alunos × testes: uma '
           'linha por inscrito e uma coluna por quiz (com o tipo por baixo: Exercício, Periódico, Final). '
           'Cada célula traz a <b>melhor</b> tentativa em percentagem, verde quando atinge a mínima do teste '
           'e âmbar quando fica abaixo; «—» significa sem tentativa. Depois das notas vêm o progresso, o '
           '<b>tempo de estudo</b> acumulado (soma dos batimentos de visualização) e o selo do certificado '
           'emitido. A legenda de cores explica-se no próprio ecrã e o <b>«Exportar CSV»</b> descarrega o '
           'boletim completo (nome, e-mail, progresso, minutos, nota por teste, tentativas, certificados) '
           'pronto para Excel.')
    K.h2('18.3 Dúvidas, relatórios e avaliações')
    K.bullets([
        '<b>«Dúvidas dos alunos»</b> (página Aulas): responde a perguntas das aulas — com sugestão de resposta por IA baseada nos teus materiais —, vê as sinalizadas pela moderação automática e oculta/revela dúvidas.',
        '<b>Relatórios:</b> retenção por curso (inscrições, conclusões, taxa, progresso médio, satisfação), resultados dos quizzes e aulas mais assistidas (abandono, tempo médio) — tudo com <b>CSV</b> e «Versão PDF» para imprimir.',
        '<b>Avaliações recebidas:</b> as estrelas e comentários dos alunos nos teus cursos, num só feed.',
        '<b>Perfil do formador:</b> estatísticas de docência e o cartão público /instructor-profile onde os candidatos te encontram.'])

    # ═══ 19. GANHOS E SAQUES ═══
    K.h1('19', 'Ganhos e saques')
    K.h2('19.1 Como a repartição funciona')
    K.body('Sempre que uma venda é aprovada, o servidor reparte o valor no <b>ledger</b> — um registo '
           'imutável de repartições — e credita a tua parte, já líquida, na página <b>Ganhos</b>. Não há '
           'surpresas: as taxas descontam-se antes do crédito e o que vês em «Disponível para saque» é '
           'exactamente o que podes levantar. A tabela de «Últimas repartições» mostra cada linha com data, '
           'item e a tua percentagem (por exemplo «1 050 MT (75%)»).')
    K.tbl(['Cenário', 'Plataforma', 'Instituição', 'Formador'],
          [['Formador verificado (independente)', '25%', '—', '75%'],
           ['Formador não verificado', '30%', '—', '70%'],
           ['Formador de instituição (verificada)', '15%', '10%', 'gerido pela instituição'],
           ['Formador de instituição (não verificada)', '20%', '10%', 'gerido pela instituição'],
           ['Materiais de estudo', '15%', '—', '85%']],
          [0.40, 0.18, 0.18, 0.24], 'Tabela 7 — Repartição de cada venda')
    K.h2('19.2 Pedir um saque')
    K.steps([
        'Em <b>Saques</b>, toca em <b>«+ Adicionar método»</b>: M-Pesa, e-Mola ou mKesh (automáticos) ou transferência bancária/outro (manuais), com titular e número/IBAN; marca o predefinido.',
        'Confere o cartão «Disponível para saque» — pedidos pendentes ou aprovados ficam reservados; recusados voltam ao saldo.',
        'Toca em <b>«Pedir saque»</b>, escreve o montante (entre o mínimo e o disponível), escolhe o método, acrescenta nota (opcional) e envia.',
        'Acompanha no histórico: <b>Pendente → Aprovado → Pago</b> (com referência) ou <b>Recusado</b> (valor devolvido) — notificação em cada passo.'])
    K.tip('<b>Mínimos de saque:</b> 2 500 MT para formador verificado e 5 000 MT para não verificado '
          '(configuráveis pela administração). Os métodos automáticos agilizam o pagamento pelo mesmo canal '
          'em que recebes os teus clientes.')

    # ═══ 20. INSTITUIÇÃO ═══
    K.h1('20', 'A área da instituição')
    K.body('Donos e membros activos de uma instituição ganham uma área própria em /organisation/… com sete '
           'páginas. O <b>Painel</b> resume membros, cursos, estudantes e receita, com pedidos pendentes. '
           '<b>Membros</b> aprova ou recusa candidaturas de formadores, remove membros e gere as sub-contas '
           'de estudante por turma (com o desafio semanal de turmas). <b>Cursos</b> e <b>Aulas</b> são '
           'vistas de auditoria sobre o conteúdo dos membros; <b>Auditoria</b> lista a actividade registada. '
           'A <b>Comunicação</b> envia notificações a um membro, a um estudante ou a todos. <b>Receitas</b> '
           'mostra a quota de 10% da instituição por item, e as <b>Definições</b> (só do dono) editam nome, '
           'descrição, website, e-mail e logótipo. Para escolas e empresas é a forma de gerir formadores em '
           'escala com a taxa reduzida de 25%.')

    # ═══ 21. ADMINISTRAÇÃO ═══
    K.h1('21', 'Administração: os painéis')
    K.body('A área de administração organiza-se em 45 painéis no menu lateral. O <b>Painel</b> abre com '
           'utilizador, cursos, receita total, tickets abertos e gráficos mensais de receita e inscrições; '
           'um aviso âmbar salta quando há pagamentos pendentes. As <b>Analíticas</b> acrescentam séries de '
           'actividade (novos utilizadores, inscrições, lições concluídas), receita por mês, distribuição '
           'por perfil e pagamentos por método, com gráficos alternáveis e botão «Atualizar».')
    K.tbl(['Grupo', 'Painéis'],
          [['Conteúdo', 'Cursos (aprovar/rejeitar/destacar/editar) · Aulas · Testes · Trilhas · Categorias · Blog · Comentários · Materiais · Loja · Base de Conhecimento (IA)'],
           ['Pessoas', 'Utilizadores (papel, VIP, pontos, palavra-passe, suspensão) · Formadores · Alunos · Matrícula em lote · Verificações (KYC) · Instituições · Equipa'],
           ['Dinheiro', 'Pagamentos (aprovar/rejeitar, comprovativos, facturas) · Saques · Taxas (ledger) · Cupons · Bolsas de mérito · Doações'],
           ['Comunidade e suporte', 'Fórum (moderação) · Avaliações · Depoimentos · Moderação de dúvidas · Tickets · Notificações (envio 3 canais) · Mensagens (auditoria)'],
           ['Anúncios e marketing', 'Anúncios (campanhas, segmentação, A/B, denúncias) · Parcerias · Colaboração (logótipos) · Relatórios (PDF)'],
           ['Sistema', 'Analíticas · Base de dados (Reparar schema, editor SQL, backup) · Registos de actividade · Erros · Registo do bot · Gamificação · Conquistas · Configurações · Assistente de instalação']],
          [0.18, 0.82], 'Tabela 8 — Mapa dos painéis de administração')
    K.h2('21.1 As operações do dia-a-dia')
    K.bullets([
        '<b>Pagamentos:</b> filtra por tipo e estado, vê o comprovativo e decide «Aprovar»/«Rejeitar» — aprovar cria a inscrição, emite a factura, reparte comissões e notifica; os automáticos (Stripe/PayPal/M-Pesa) confirmam-se sozinhos, o e-Mola chega por webhook.',
        '<b>Verificações (KYC):</b> «Rever documentos» mostra tudo inline; aprovar dá o selo verificado, recusar pede motivo — o formador vê o estado no seu painel.',
        '<b>Saques:</b> Pendente → Aprovar → Marcar como pago (com referência) ou Recusar (devolve o saldo); o formador é notificado em cada decisão.',
        '<b>Cupões:</b> cria códigos gerais ou de curso específico com desconto e usos máximos; o relatório de uso lista cada aplicação.',
        '<b>Utilizadores:</b> muda papéis (Administrador/Formador/Estudante), dá ou remove VIP (7–365 dias), ajusta pontos, redefine palavra-passe e suspende contas.',
        '<b>Notificações:</b> envia para todos, por papel, por utilizador ou lista personalizada — em in-app + e-mail + push, cada destinatário no seu idioma.',
        '<b>Base de dados:</b> «Reparar schema» aplica migrações idempotentes; o editor SQL corre consultas com histórico auditado; backup JSON completo; 44 tabelas navegáveis com exportação CSV.'])

    # ═══ 22. CONFIGURAÇÕES DA PLATAFORMA ═══
    K.h1('22', 'Configurações da plataforma (admin)')
    K.body('O painel <b>Configurações</b> concentra oito abas que governam toda a operação. Em <b>Visão '
           'geral</b> mudam a marca (logo, nome, slogan), contactos, redes sociais, doações, Termos e '
           'Privacidade, as integrações de analytics e o <b>modo de manutenção</b> (com duração e mensagem '
           'personalizadas — o site volta sozinho no fim). Em <b>Métodos de pagamento</b> entram as chaves '
           'de API de Stripe, PayPal, M-Pesa (Vodacom) e e-Mola (Movam) — as chaves ficam só no servidor —, '
           'os métodos manuais com detalhes de conta, a facturação (NIF/NUIT, imposto) e os parâmetros '
           'Premium (preços mensal/anual, quota de cursos, cupão automático).')
    K.bullets([
        '<b>E-mail:</b> SMTP (host, porta, remetente), «Testar SMTP», limites de inactividade (7–90 dias), pré-visualização do resumo semanal e envio manual (até 500 destinatários por lote).',
        '<b>Chatbot IA:</b> provedor (Z.ai integrado, OpenAI, Groq, OpenRouter, Gemini ou compatível), modelo, chave, instruções do sistema e diagnóstico com teste de ligação.',
        '<b>Discord:</b> espelho público de eventos, webhook e bot integrado com comandos /lms (stats, cursos, top, verificar…).',
        '<b>Firebase:</b> chaves web públicas, chaves VAPID (Web Push) geráveis na própria página e conta de serviço FCM para o Android.',
        '<b>Monetização:</b> redes externas (Monetag, AdSense…), tags HTML, script JS, integrações nomeadas (Unity, AppLovin), anúncios em pontos específicos, ads.txt e AdMob para a app — a regra de ouro: anúncios nunca chegam a contas VIP nem a administradores.',
        '<b>Segurança:</b> 2FA TOTP com QR e códigos de recuperação (10, mostrados uma vez) — com o 2FA activo, as operações administrativas sensíveis exigem o código.'])

    # ═══ 23. POR DENTRO ═══
    K.h1('23', 'Como a plataforma funciona por dentro')
    K.body('Esta secção resume, sem jargão desnecessário, o que sustenta a experiência descrita nos capítulos '
           'anteriores. A arquitectura é de três camadas: as aplicações (web, Android, Windows, Linux) falam '
           'com a aplicação Next.js publicada na Vercel, que serve tanto o frontend como a API; nenhuma '
           'superfície toca directamente na base de dados PostgreSQL (Supabase) com credenciais privilegiadas '
           '— quem valida cada operação é o servidor, tabela a tabela, com whitelist de colunas e escopo por '
           'papel (o estudante só vê o seu, o formador só vê os seus cursos, o administrador vê tudo). O '
           'schema da base de dados é idempotente e aplicável pelo botão «Reparar schema», o que torna a '
           'plataforma auto-reparável sem acesso a linha de comandos.')
    K.tbl(['Mecanismo', 'Como funciona'],
          [['Sessões', 'Cookie httpOnly assinado, 7 dias; a app nativa guarda a sessão em armazenamento seguro e revalida ao voltar de um segundo plano.'],
           ['Notificações', 'Fan-out por 3 canais com preferências respeitadas no servidor; eventos de alta frequência ficam confinados a in-app + push.'],
           ['Crons', 'Resumo semanal (seg. 06:00 UTC), pódios mensais/anuais, relatórios de anúncios, reengajamento (03:20) e anúncio de release (04:40) — todos idempotentes.'],
           ['Actualizações', 'Versão única em 6 pontos sincronizados; /api/app-version alimenta o cartão de actualização e as «Novidades»; o cron anuncia cada release.'],
           ['Saúde', '/api/health devolve versão e estado da base de dados; o monitor externo vigia e o deploy só é válido com versão exacta.'],
           ['i18n', 'Cerca de 2 800 chaves × 8 idiomas com auditoria automática que bloqueia a publicação se faltar uma.'],
           ['Segurança', 'Headers endurecidos, 2FA TOTP para operações sensíveis, exportação de dados própria, logs de actividade para todas as acções administrativas.'],
           ['SEO', 'Sitemap com folha de estilo e hreflang para 8 idiomas, feed RSS, tags Open Graph e robots.']],
          [0.16, 0.84], 'Tabela 9 — Mecanismos transversais em resumo')
    K.body('Para quem precisa do detalhe completo — diagrama de arquitectura, mapa das tabelas, contratos da '
           'API, pipeline de CI/CD e operação — o documento irmão <b>«Carsai LMS — Documentação Técnica»</b> '
           '(no mesmo pacote marketing/) descreve a plataforma capítulo a capítulo ao nível de engenharia.')

    # ═══ 24. FAQ ═══
    K.h1('24', 'Perguntas frequentes')
    K.tbl(['Pergunta', 'Resposta'],
          [['É mesmo grátis?', 'Criar conta e estudar cursos gratuitos é grátis para sempre. Cursos pagos e certificados com taxa indicam sempre o valor antes.'],
           ['Perco o progresso se fechar o telemóvel?', 'Não. O progresso fica no servidor; ao voltar, a sala de aula abre na aula seguinte. O arranque a frio da app começa do zero por decisão de segurança.'],
           ['Posso fazer o teste quantas vezes quiser?', 'Sim — as tentativas são ilimitadas e fica a melhor nota.'],
           ['O que acontece se a internet cair a meio da aula?', 'Podes continuar a ler as aulas guardadas offline; o progresso sincroniza quando a rede volta.'],
           ['Quanto tempo demora a aprovação do pagamento manual?', 'Depende da equipa — o estado «Pendente» passa a «Aprovado» e o curso abre com notificação, sem que precises de fazer nada.'],
           ['O certificado expira?', 'Não. O PDF é teu e a verificação pública pelo serial/QR permanece disponível.'],
           ['Como mudo de idioma?', 'Selector no cabeçalho ou Configurações → Idioma — 8 línguas, com árabe em RTL.'],
           ['Como apago a minha conta?', 'A eliminação de conta faz-se pelo suporte (Contacto); entretanto podes exportar todos os teus dados em Configurações → Conta.'],
           ['Sou formador: quando recebo o dinheiro?', 'A tua parte credita-se no ledger na aprovação de cada venda; o saque pede-se a partir do mínimo (2 500/5 000 MT) e paga-se por M-Pesa, e-Mola, mKesh ou transferência.'],
           ['Anúncios aparecem sempre?', 'Nunca para contas VIP nem administradores — nem no site, nem na app.']],
          [0.34, 0.66], 'Tabela 10 — Perguntas frequentes')

    # ═══ 25. MENSAGENS DE ERRO ═══
    K.h1('25', 'Mensagens e estados: o que significam')
    K.body('A plataforma fala sempre em frases completas — nunca em códigos frios. Esta tabela traduz as '
           'mensagens mais comuns para o que aconteceu e o que fazer a seguir.')
    K.tbl(['Mensagem', 'O que significa e o que fazer'],
          [['«Muitos pedidos. Tente novamente mais tarde.»', 'Proteção de ritmo do servidor (por exemplo 30 pedidos/5 min no login). Espera um pouco e repete.'],
           ['«Cupom inválido ou expirado»', 'O código não existe, expirou ou esgotou os usos — confere maiúsculas e valida no checkout.'],
           ['«Ainda à espera de confirmação do provedor.»', 'Pagamento automático ainda a confirmar (ou manual pendente de aprovação). Acompanha em Os meus pagamentos.'],
           ['«Aula ainda fechada — Disponível a partir de {data}»', 'Liberação programada do curso: a aula abre no dia indicado; o servidor também recusa conclusões antecipadas.'],
           ['«Conclui as aulas anteriores para desbloquear esta.»', 'Progressão sequencial: termina a aula (ou passa o exercício) anterior.'],
           ['«Não aprovado. Tente novamente.»', 'Pontuação abaixo da mínima do teste — as tentativas são ilimitadas.'],
           ['«Encerrado» (trabalho)', 'O prazo de entrega terminou; fala com o formador para reabrir.'],
           ['«O trabalho já foi corrigido — para alterar, fala com o formador.»', 'A entrega foi avaliada e o formulário bloqueou; nova tentativa depende do formador.'],
           ['«Certificado não encontrado»', 'O serial não existe — verifica o formato CRS-XXXX-XXXX na página /verify.'],
           ['«Limite de inscrições directas do VIP atingido»', 'A quota de cursos do VIP esgotou neste ciclo — o curso segue o pagamento normal.'],
           ['«Sessão expirada…» / «Sem permissão»', 'A sessão caducou ou o papel não autoriza a operação — entra de novo com a conta certa.']],
          [0.38, 0.62], 'Tabela 11 — Mensagens comuns traduzidas')

    # ═══ 26. GLOSSÁRIO ═══
    K.h1('26', 'Glossário')
    K.tbl(['Termo', 'Significado'],
          [['Área', 'Conjunto de páginas de um papel: estudante (/student), formador (/instructor), instituição (/organisation), administração (/admin).'],
           ['Boletim de notas', 'Matriz alunos × testes do formador com melhor nota, progresso, tempo de estudo e certificados.'],
           ['Caderno', 'Notas privadas do estudante por aula, com pesquisa e exportação.'],
           ['Drip (liberação programada)', 'Publicação gradual de aulas por dias desde a inscrição (0–365).'],
           ['Ledger', 'Registo imutável das repartições de receita por venda.'],
           ['KYC', 'Verificação de identidade do formador (documentos) que reduz taxas e desbloqueia vendas de materiais.'],
           ['Prévia', 'Aula marcada como demonstração pública no detalhe do curso.'],
           ['Serial', 'Número único do certificado (CRS-XXXX-XXXX) usado na verificação pública.'],
           ['Streak', 'Sequência de dias consecutivos de estudo, com bónus em marcos.'],
           ['Trilha', 'Percurso ordenado de cursos com certificado próprio.'],
           ['VIP / Premium', 'Estado sem anúncios com quota de cursos — por assinatura, loja ou atribuição do administrador.']],
          [0.24, 0.76], 'Tabela 12 — Termos da plataforma')
