#!/usr/bin/env python3
# v2.91.0 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.90.0]) e
# no ROADMAP (.md/.pt.md, âncora ### v2.90.0); fecha o item offline (PDFs) e
# confirma o re-run da v2.84.0. Idempotente (SKIP se v2.91.0 já presente).
# NOTA: usar .replace('{today}', TODAY) — .format() rebenta com {3} literal.
import sys

OK = True

def insert_before(path, anchor, block, label, must_contain='v2.91.0'):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if must_contain in s:
        print(f'SKIP {path} (v2.91.0 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

def flip_checkbox(path, needle, replacement, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        return
    if needle not in s:
        if replacement in s:
            print(f'SKIP {path}: {label} (já fechado)'); return
        print(f'ERRO {path}: linha «{label}» não encontrada'); OK = False; return
    s = s.replace(needle, replacement, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path}: checkbox {label} fechado')

TODAY = '2026-10-03'

CL_EN = """## [v2.91.0] — {today}

### Added — Community forum + offline PDFs + user reports + Discord ready-to-activate
- **Community forum (complete)**: new public page `/forum` (guests can read; sign-in to post/reply). 5 fixed categories (general / courses & lessons / questions / suggestions / off-topic), search (title/body/author), thread cards with author avatar/role badge, reply count and last-activity ordering (pinned first). Thread page with replies, reply box, author can delete own content. **Moderation**: admin can pin 🔒 / lock / hide / unhide / delete inline (list + detail); hidden topics stay visible to their author with the reason. **User reports**: any signed-in user can report a topic or reply (spam / offensive / other + note) — the content is hidden with `mod_source='user_report'` + reason, and admins revert from the forum itself. Schema: new tables `forum_threads` + `forum_replies` with a trigger that keeps `replies_count` and `last_activity_at` exact on insert/delete (idempotent — run "Repair schema" once after deploy). New views `forum_threads_list` + `forum_thread_detail` (fine-grained visibility rules server-side). Discord: new mirror event **forum** (new topics) in the webhook events list.
- **Offline mode completed (PDFs)**: the pending "full offline reading mode" item is now closed — PDF lessons can be saved to the device (IndexedDB, `src/lib/offline-pdf.ts`: max 10 PDFs, 30 MB each, oldest evicted) via a new "Save offline" button next to the PDF lesson (web/PWA; the native APK keeps its own Cordova save). The Offline reader page (student/offline) now lists saved PDFs with size/date, opens them in an embedded viewer (blob URL) or in a new tab, plus the v2.72 text lessons — one combined counter. Works with the v2.51 service worker offline shell.
- **Better Q&A moderation (human loop)**: students can now REPORT a classmate's question directly in the lesson Q&A (flag button → same report dialog as the forum) — it is hidden with `mod_source='user_report'` and a short reason. The admin moderation page gains a "Reported" tab with count and a "Reported by a user" badge. **Bug fix**: the view behind the admin Q&A page only ever returned VISIBLE questions, so the "AI-flagged" (v2.90) and "Hidden" tabs showed a count but an EMPTY list since their introduction — the admin page now requests `status=all` and all tabs populate for the first time.
- **Discord bot — ready to activate, documented**: nothing was missing in the app itself (built-in bot since v2.85/v2.86), so this release ships a compact **step-by-step activation guide inside Admin → Settings → Discord** (7 steps + honest note about Discord verification: works in your own server unverified; verification is only required for public bots in 100+ servers) plus complete guides in the repo: `docs/DISCORD-BOT-GUIA.md` (PT) and `docs/DISCORD-BOT-GUIDE.md` (EN) — application creation, invite URL (scopes + minimal permissions), credentials, command registration, webhook events, troubleshooting table (incl. 403/404 and 50240) and security notes.
- i18n: 61 new keys × 8 languages (488 insertions, script-verified): `forum.*` (43), `dis.step1..7/stepsTitle/verifiedNote/ev.forum`, `off.pdfTitle/textTitle/pdfOpen/pdfTooBig`, `qa.report`, `qaMod.userFilter/userFlag`, `n.forum`. Header navigation + footer + mobile sidebar now include **Forum**.
- Validation: tsc 0; eslint — exactly the 49 pre-existing errors (baseline unchanged); build OK.

""".replace('{today}', TODAY)

CL_PT = """## [v2.91.0] — {today}

### Adicionado — Fórum da comunidade + PDFs offline + denúncias + Discord pronto a activar
- **Fórum da comunidade (completo)**: nova página pública `/forum` (convidados leem; iniciar sessão para publicar/responder). 5 categorias fixas (geral / cursos e aulas / dúvidas / sugestões / off-topic), pesquisa (título/texto/autor), cartões com avatar e cargo do autor, contagem de respostas e ordenação por actividade (fixados primeiro). Página do tópico com respostas, caixa de resposta e o autor pode apagar o próprio conteúdo. **Moderação**: admin fixa 📌 / bloqueia / oculta / mostra / apaga inline (lista e detalhe); tópicos ocultos continuam visíveis ao próprio autor com a razão. **Denúncia por utilizadores**: qualquer utilizador com sessão denuncia um tópico ou resposta (spam / ofensivo / outro + nota) — o conteúdo é ocultado com `mod_source='user_report'` + razão, e o admin reverte no próprio fórum. Schema: novas tabelas `forum_threads` + `forum_replies` com um trigger que mantém `replies_count` e `last_activity_at` exactos no insert/delete (idempotente — correr «Reparar schema» 1× após o deploy). Novas vistas `forum_threads_list` + `forum_thread_detail` (regras finas de visibilidade no servidor). Discord: novo evento de espelho **fórum** (novos tópicos) na lista de eventos do webhook.
- **Modo offline completo (PDFs)**: o item pendente «modo de leitura offline» está fechado — as aulas em PDF passam a poder guardar-se no dispositivo (IndexedDB, `src/lib/offline-pdf.ts`: máx. 10 PDFs, 30 MB cada, os mais antigos são removidos) com um botão «Guardar offline» junto à aula PDF (web/PWA; a APK nativa mantém o guardar próprio via Cordova). A página de Leitura offline (student/offline) lista agora os PDFs guardados com tamanho/data, abre-os num leitor embutido (blob URL) ou num novo separador, além das aulas de texto da v2.72 — contador combinado. Funciona com o offline shell do service worker (v2.51).
- **Moderação do Q&A melhorada (ciclo humano)**: os estudantes já podem DENUNCIAR a dúvida de um colega directamente no Q&A da aula (botão de bandeira → mesmo diálogo do fórum) — fica oculta com `mod_source='user_report'` e razão curta. A página de moderação do admin ganha um separador «Denunciadas» com contagem e um badge «Denunciada por utilizador». **Correcção de bug**: a vista por trás da página admin só devolvia dúvidas VISÍVEIS, pelo que os separadores «Sinalizadas pela IA» (v2.90) e «Ocultas» mostravam a contagem mas a lista VAZIA desde a introdução — a página pede agora `status=all` e todos os separadores populam pela primeira vez.
- **Bot do Discord — pronto a activar, documentado**: nada faltava na aplicação (bot integrado desde a v2.85/v2.86), pelo que esta versão traz um **passo a passo de activação dentro de Administração → Definições → Discord** (7 passos + nota honesta sobre a verificação do Discord: funciona no teu servidor sem verificação; só é exigida para bots públicos em 100+ servidores) e guias completos no repositório: `docs/DISCORD-BOT-GUIA.md` (PT) e `docs/DISCORD-BOT-GUIDE.md` (EN) — criação da aplicação, URL de convite (scopes + permissões mínimas), credenciais, registo de comandos, eventos do webhook, tabela de resolução de problemas (inclui 403/404 e 50240) e notas de segurança.
- i18n: 61 chaves novas × 8 idiomas (488 inserções verificadas por script): `forum.*` (43), `dis.step1..7/stepsTitle/verifiedNote/ev.forum`, `off.pdfTitle/textTitle/pdfOpen/pdfTooBig`, `qa.report`, `qaMod.userFilter/userFlag`, `n.forum`. A navegação do cabeçalho + rodapé + sidebar móvel passam a incluir o **Fórum**.
- Verificação: tsc 0; eslint — exactamente os 49 erros pré-existentes (baseline inalterada); build OK.

""".replace('{today}', TODAY)

RM_EN = """### v2.91.0 — 2026-10-03
- [x] **Community forum (complete)**: public /forum with 5 categories, search, replies, author self-delete; admin moderation (pin/lock/hide/delete) inline; user reports hide content with mod_source='user_report' + reason; new tables forum_threads/forum_replies with replies_count/last_activity trigger (run "Repair schema" once); views forum_threads_list/forum_thread_detail; Discord mirror event «forum» for new topics
- [x] **Offline mode completed — PDFs**: save lesson PDFs to the device (IndexedDB, max 10 × 30 MB) from the lesson viewer; Offline reader lists text lessons (v2.72) + PDFs with embedded blob-URL viewer; closes the "Full offline reading mode for lesson PDFs and text in the PWA" backlog item
- [x] **Better Q&A moderation**: students can report classmates' questions (hidden with mod_source='user_report'); admin "Reported" tab + badge; FIXED: admin Q&A tabs (AI-flagged/Hidden) showed counts but empty lists since v2.51/v2.90 — the page now requests status=all and populates
- [x] **Discord bot ready to activate (documented)**: 7-step guide inside Admin → Settings → Discord + docs/DISCORD-BOT-GUIA.md (PT) / DISCORD-BOT-GUIDE.md (EN); verification explained honestly (works unverified in your own server; needed only for public bots 100+ servers)
- [x] i18n: 61 keys × 8 languages; Forum added to header/footer/mobile navigation

""".replace('{today}', TODAY)

RM_PT = """### v2.91.0 — 2026-10-03
- [x] **Fórum da comunidade (completo)**: /forum público com 5 categorias, pesquisa, respostas, autor apaga o próprio; moderação admin (fixar/bloquear/ocultar/apagar) inline; denúncias ocultam com mod_source='user_report' + razão; novas tabelas forum_threads/forum_replies com trigger de replies_count/last_activity (correr «Reparar schema» 1×); vistas forum_threads_list/forum_thread_detail; evento de espelho Discord «fórum» para novos tópicos
- [x] **Modo offline completo — PDFs**: guardar PDFs das aulas no dispositivo (IndexedDB, máx. 10 × 30 MB) a partir do leitor da aula; a página de Leitura offline lista aulas de texto (v2.72) + PDFs com leitor embutido via blob URL; fecha o item «Modo de leitura offline para PDFs e texto das aulas na PWA»
- [x] **Moderação do Q&A melhorada**: estudantes denunciam dúvidas de colegas (ocultas com mod_source='user_report'); separador «Denunciadas» + badge no admin; CORRIGIDO: os separadores do admin (Sinalizadas pela IA/Ocultas) mostravam contagem mas lista vazia desde a v2.51/v2.90 — a página pede agora status=all e popula
- [x] **Bot do Discord pronto a activar (documentado)**: passo a passo de 7 passos dentro de Administração → Definições → Discord + docs/DISCORD-BOT-GUIA.md (PT) / DISCORD-BOT-GUIDE.md (EN); verificação explicada com honestidade (funciona sem verificação no teu servidor; só para bots públicos 100+ servidores)
- [x] i18n: 61 chaves × 8 idiomas; Fórum na navegação do cabeçalho/rodapé/sidebar móvel

""".replace('{today}', TODAY)

insert_before('CHANGELOG.md',    '## [v2.90.0]', CL_EN, '## [v2.90.0]')
insert_before('CHANGELOG.pt.md', '## [v2.90.0]', CL_PT, '## [v2.90.0]')
insert_before('ROADMAP.md',      '### v2.90.0',  RM_EN, '### v2.90.0')
insert_before('ROADMAP.pt.md',   '### v2.90.0',  RM_PT, '### v2.90.0')

# fechar o item offline (4 ocorrências nos 2 ROADMAPs) — idempotente
flip_checkbox('ROADMAP.md',
    '- [ ] Full offline reading mode for lesson PDFs and text in the PWA',
    '- [x] Full offline reading mode for lesson PDFs and text in the PWA — closed in v2.91.0 (text v2.72 + PDFs via IndexedDB)',
    'offline EN backlog')
flip_checkbox('ROADMAP.md',
    '- [ ] Full offline reading mode in the PWA (lesson PDFs and text cached)',
    '- [x] Full offline reading mode in the PWA (lesson PDFs and text cached) — closed in v2.91.0',
    'offline EN backlog 2')
flip_checkbox('ROADMAP.pt.md',
    '- [ ] Modo de leitura offline para PDFs e texto das aulas na PWA',
    '- [x] Modo de leitura offline para PDFs e texto das aulas na PWA — fechado na v2.91.0 (texto v2.72 + PDFs via IndexedDB)',
    'offline PT backlog')
flip_checkbox('ROADMAP.pt.md',
    '- [ ] Modo leitura offline completo na PWA (PDF e texto das aulas em cache)',
    '- [x] Modo leitura offline completo na PWA (PDF e texto das aulas em cache) — fechado na v2.91.0',
    'offline PT backlog 2')

sys.exit(0 if OK else 1)
