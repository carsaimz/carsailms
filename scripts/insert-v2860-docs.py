#!/usr/bin/env python3
# v2.86.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.85.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.86.0] — 2026-10-03

### Adicionado — IA no Discord: /chat e /lms chat com o MESMO CarsaiBot do site
- Novo motor partilhado `src/lib/chatbot-engine.ts`: o cérebro do chatbot (config do painel admin, contexto da base de dados, RAG das aulas indexadas, ferramentas em tempo real — câmbio, meteorologia, Wikipédia — e a cadeia completa de provedores) foi extraído da rota /api/chat e agora alimenta TANTO o widget do site COMO os comandos do Discord
- Comando directo `/chat mensagem:…` (raiz) e subcomando `/lms chat mensagem:…` — a resposta chega como embed «🤖 CarsaiBot» por follow-up (sem estourar os 3 s do Discord); respostas truncadas a ~1 900 caracteres com aviso
- Tecto de utilização em memória: 10 perguntas por utilizador a cada 5 minutos (protecção contra abuso); cada conversa fica registada em chat_logs (route «discord:/chat») para o painel admin
- «Registar comandos /lms» agora regista os DOIS comandos (PUT com [LMS_COMMAND, CHAT_COMMAND]); o admin que já tinha o bot integrado só precisa de voltar a clicar em «Registar comandos» para ganhar o /chat
- VALIDADO: teste do motor real (resposta Z.ai through callChatProvider) + interacções assinadas com Ed25519 — /chat e /lms chat → {type:5} deferido (8/8 testes)

### Adicionado — Mais notificações (admin · formador · parceiro) + e-mails automáticos
- NOVA camada de notificações INTERNAS (sino do painel), independente do SMTP: nova mensagem directa (destinatário), novo comentário no artigo (autor), nova avaliação (formador), nova inscrição (formador), certificado emitido (formador), curso publicado (formador), artigo publicado (autor), trabalho submetido e quiz concluído (formador) — o actor nunca se auto-notifica
- NOVOS e-mails automáticos (template branco/vermelho existente, no idioma de cada utilizador): mensagem recebida (com tecto de 1 por conversa/10 min), comentário no artigo, avaliação no curso, inscrição e conclusão de curso para o FORMADOR, curso aprovado/publicado, artigo publicado, decisão de levantamento (aprovado/pago/recusado) e trabalhos/quizzes para o formador
- E-mails para a EQUIPA (PT): curso submetido para aprovação, publicação de parceiro pendente, novo pedido de levantamento e denúncia de anúncio
- 4 NOVOS eventos do Discord (18 no total): **Comentários no blog**, **Mensagens directas** (opt-in), **Trabalhos submetidos** e **Resultados de quiz** — mais espelho de decisões de levantamento e de cursos à espera de aprovação (evento «courses» enriquecido); checkboxes no admin passaram de 14 para 18
- TRANSIÇÕES sem repetição: a API de dados captura o estado ANTES do update (courses/posts/withdrawals) e as notificações só disparam quando o estado realmente muda (ex.: curso publicado AGORA, levantamento aprovado AGORA)
- Resumo semanal da PLATAFORMA também por E-MAIL para a equipa (além do Discord): estudantes, inscrições e certificados da semana, receita aprovada e top estudante — enviado pelo cron do digest às segundas

'''

EN = '''## [v2.86.0] — 2026-10-03

### Added — AI on Discord: /chat and /lms chat with the SAME CarsaiBot as the site
- New shared engine `src/lib/chatbot-engine.ts`: the chatbot brain (admin panel config, database context, RAG over indexed lessons, real-time tools — FX, weather, Wikipedia — and the full provider chain) was extracted from the /api/chat route and now feeds BOTH the on-site widget AND the Discord commands
- Direct `/chat mensagem:…` command (root) and `/lms chat mensagem:…` subcommand — the answer arrives as a «🤖 CarsaiBot» embed via follow-up (never blows the Discord 3 s deadline); answers truncated at ~1 900 chars with a notice
- In-memory usage cap: 10 questions per user every 5 minutes (abuse protection); every conversation is logged to chat_logs (route «discord:/chat») for the admin panel
- «Register /lms commands» now registers BOTH commands (PUT with [LMS_COMMAND, CHAT_COMMAND]); an admin who already has the built-in bot only needs to click «Register commands» again to gain /chat
- VALIDATED: real engine test (Z.ai reply through callChatProvider) + Ed25519-signed interactions — /chat and /lms chat → deferred {type:5} (8/8 tests)

### Added — More notifications (admin · instructor · partner) + automatic emails
- NEW INTERNAL notification layer (panel bell), independent of SMTP: new direct message (recipient), new comment on the article (author), new review (instructor), new enrollment (instructor), certificate issued (instructor), course published (instructor), article published (author), assignment submitted and quiz completed (instructor) — the actor never self-notifies
- NEW automatic emails (existing red/white template, in each user's language): message received (capped at 1 per conversation/10 min), article comment, course review, enrollment and course completion for the INSTRUCTOR, course approved/published, article published, withdrawal decision (approved/paid/rejected) and assignments/quizzes for the instructor
- TEAM emails (PT): course submitted for approval, pending partner article, new withdrawal request and ad report
- 4 NEW Discord events (18 total): **Blog comments**, **Direct messages** (opt-in), **Assignment submissions** and **Quiz results** — plus mirrors of withdrawal decisions and courses awaiting approval (enriched «courses» event); admin checkboxes went from 14 to 18
- TRANSITIONS without repeats: the data API captures the state BEFORE the update (courses/posts/withdrawals) and notifications only fire when the state really changes (e.g. course published NOW, withdrawal approved NOW)
- Weekly PLATFORM digest also by EMAIL to the team (on top of Discord): students, enrollments and certificates of the week, approved revenue and top student — sent by the digest cron on Mondays

'''

ROAD_PT = '''### v2.86.0 — IA no Discord (/chat) + notificações/e-mails para todas as áreas ✅
- O MESMO CarsaiBot do site responde no Discord por `/chat` e `/lms chat` (motor partilhado, RAG das aulas, ferramentas em tempo real, tecto de 10/5 min)
- Notificações internas + e-mails automáticos para formador/parceiro/equipa (mensagens, comentários, avaliações, inscrições, certificados, cursos, publicações, trabalhos, quizzes, levantamentos); 18 eventos Discord; resumo semanal também por e-mail

'''

ROAD_EN = '''### v2.86.0 — AI on Discord (/chat) + notifications/emails for every area ✅
- The SAME CarsaiBot as the site answers on Discord via `/chat` and `/lms chat` (shared engine, lesson RAG, real-time tools, 10/5 min cap)
- Internal notifications + automatic emails for instructor/partner/team (messages, comments, reviews, enrollments, certificates, courses, articles, assignments, quizzes, withdrawals); 18 Discord events; weekly digest also by email

'''

def prepend(path, text, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    open(p, 'w', encoding='utf-8').write(text + src)
    print(f'OK {path}')

def insert_before(path, text, anchor, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    idx = src.find(anchor)
    if idx < 0:
        print(f'AVISO: âncora {anchor} não achada em {path}'); return
    open(p, 'w', encoding='utf-8').write(src[:idx] + text + src[idx:])
    print(f'OK {path}')

if __name__ == '__main__':
    prepend('CHANGELOG.pt.md', PT, '[v2.86.0]')
    prepend('CHANGELOG.md', EN, '[v2.86.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.85.0', '### v2.86.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.85.0', '### v2.86.0')
