#!/usr/bin/env python3
# v2.85.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.84.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.85.0] — 2026-10-03

### Adicionado — Discord v2: bot INTEGRADO no site com comandos /lms (sem servidor externo)
- O bot deixou de exigir script/hospedagem própria: os comandos passam a responder DIRECTAMENTE do site através do endpoint de interacções `/api/discord/interactions` — o admin cola Application ID + Chave pública + Token em Admin → Definições → Discord, clica «Registar comandos /lms» e cola o endpoint no portal do Discord; a assinatura de cada pedido é verificada com Ed25519 (`crypto.verify`, construção SPKI a partir da chave hex de 32 bytes)
- Comandos (todos sob o prefixo `/lms`): `ajuda` · `stats` · `cursos [busca]` · `top` · `verificar <serial>` · `anuncio <mensagem>` (restrito aos IDs Discord do staff configurados) · `suporte` (contactos + convite da comunidade)
- Respostas DEFERIDAS (`type:5` + follow-up via `after()`): o Discord recebe «a pensar…» dentro do prazo de 3 s e o embed real segue de seguida — sem timeouts nas funções serverless; o legado `!carsai` (scripts/carsai-discord-bot.mjs) continua a funcionar, mas já não é necessário
- Botão «Registar comandos /lms» no admin (PUT na API v10 do Discord; escopo de servidor = instantâneo quando o ID do servidor está preenchido, senão global ~1 h); erros legíveis (token inválido, não configurado); token do bot guardado como segredo (`SENSITIVE` — nunca sai do servidor; fallbacks por ambiente `DISCORD_APP_ID`/`DISCORD_BOT_TOKEN`/`DISCORD_PUBLIC_KEY`)
- VALIDADO com testes de assinatura reais: PING assinado → `{type:1}` (o mesmo handshake que o portal do Discord faz ao guardar o endpoint), sem/mau assinatura → 401, `/lms ajuda` e `/lms anuncio` → `{type:5}` deferido; registo sem sessão → 403

### Adicionado — 8 novos tipos de notificações no Discord (14 no total)
- Novos eventos activáveis em Admin → Definições → Discord: **Novos registos** (contas criadas, incluindo via /api/auth), **Cursos publicados** (com formador e preço), **Avaliações de cursos** (⭐ + comentário), **Tickets de suporte** (prioridade em cor), **Denúncias de anúncios** (motivo + anúncio), **Anúncios para aprovação**, **Pedidos de levantamento** (valor + método) e **Resumo semanal da plataforma** (estudantes, inscrições, certificados e receita da semana + top estudante — enviado pelo cron do digest às segundas)
- As notificações agora são mais RICAS: inscrições mostram o nome do aluno e o curso, certificados mantêm a série verificável, tudo com ligação directa à página certa do admin/site

'''

EN = '''## [v2.85.0] — 2026-10-03

### Added — Discord v2: bot BUILT INTO the site with /lms commands (no external server)
- The bot no longer needs its own script/hosting: commands now answer DIRECTLY from the site through the interactions endpoint `/api/discord/interactions` — the admin pastes Application ID + Public key + Bot token in Admin → Settings → Discord, clicks «Register /lms commands» and pastes the endpoint in the Discord portal; every request signature is verified with Ed25519 (`crypto.verify`, SPKI built from the 32-byte hex key)
- Commands (all under the `/lms` prefix): `ajuda` · `stats` · `cursos [busca]` · `top` · `verificar <serial>` · `anuncio <mensagem>` (restricted to the configured staff Discord IDs) · `suporte` (contacts + community invite)
- DEFERRED responses (`type:5` + follow-up via `after()`): Discord gets «thinking…» within the 3 s deadline and the real embed follows — no serverless timeouts; the legacy `!carsai` bot (scripts/carsai-discord-bot.mjs) still works but is no longer needed
- «Register /lms commands» button in the admin (PUT to Discord API v10; guild scope = instant when the server ID is set, otherwise global ~1 h); readable errors (invalid token, not configured); the bot token is stored as a secret (`SENSITIVE` — never leaves the server; env fallbacks `DISCORD_APP_ID`/`DISCORD_BOT_TOKEN`/`DISCORD_PUBLIC_KEY`)
- VALIDATED with real signature tests: signed PING → `{type:1}` (the exact handshake the Discord portal does when saving the endpoint), missing/bad signature → 401, `/lms ajuda` and `/lms anuncio` → deferred `{type:5}`; register without session → 403

### Added — 8 new Discord notification types (14 total)
- New events toggleable in Admin → Settings → Discord: **New sign-ups** (accounts created, including via /api/auth), **Published courses** (with instructor and price), **Course reviews** (⭐ + comment), **Support tickets** (priority in colour), **Ad reports** (reason + ad), **Ads awaiting approval**, **Withdrawal requests** (amount + method) and **Weekly platform digest** (students, enrollments, certificates and weekly revenue + top student — sent by the digest cron on Mondays)
- Notifications are also RICHER: enrollments show the student name and course, certificates keep the verifiable serial, all with a direct link to the right admin/site page

'''

ROAD_PT = '''### v2.85.0 — Discord v2: bot integrado + /lms + 8 novos eventos ✅
- Comandos /lms respondem do próprio site (endpoint de interacções com Ed25519; respostas deferidas) — sem servidor externo; botão «Registar comandos /lms» no admin
- 14 tipos de notificações: + registos, cursos, avaliações, tickets, denúncias, anúncios, levantamentos e resumo semanal

'''

ROAD_EN = '''### v2.85.0 — Discord v2: built-in bot + /lms + 8 new events ✅
- /lms commands answer from the site itself (Ed25519 interactions endpoint; deferred replies) — no external server; «Register /lms commands» button in the admin
- 14 notification types: + sign-ups, courses, reviews, tickets, reports, ads, withdrawals and weekly digest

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
    prepend('CHANGELOG.pt.md', PT, '[v2.85.0]')
    prepend('CHANGELOG.md', EN, '[v2.85.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.84.0', '### v2.85.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.84.0', '### v2.85.0')
