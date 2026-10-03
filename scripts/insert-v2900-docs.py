#!/usr/bin/env python3
# v2.90.0 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.89.1])
# e no ROADMAP (.md/.pt.md, âncora ### v2.89.1). Idempotente.
# NOTA: usar .replace('{today}', TODAY) — .format() rebenta com {3} literal.
import sys

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.90.0' in s:
        print(f'SKIP {path} (v2.90.0 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.90.0] — {today}

### Added — Lote AI: Q&A moderation + syllabus import (2 ROADMAP backlog items)
- **AI moderation of the Q&A** ("flag sensitive content before the instructor sees it"): every student question in a lesson is ALWAYS saved first, then classified by the platform's configured AI provider (Settings → Chatbot chain with env fallback). Clearly improper content (hate, harassment/bullying, sexual, violence, illegal/fraud, spam) is auto-hidden with `hidden=true` + `mod_source='ai'` + a short reason saved in `mod_reason` (written in Portuguese, prefixed by category like "[spam] …"). Everything else stays visible; if the AI is unavailable or times out (12 s cap) the question simply stays visible — honest fallback, content never lost. The admin moderation page gains an "AI-flagged" tab with the count and shows the AI reason under flagged rows; the INSTRUCTOR (course owner) gets a "Show flagged" toggle in the course Q&A card: hidden/flagged questions appear dimmed with the reason and a "Show again" button. Schema: `lesson_qa.mod_source` + `mod_reason` (idempotent — run "Repair schema" once after deploy).
- **AI syllabus import (PDF/DOCX → course draft)**: new "Import syllabus with AI" button in My Courses — upload a PDF, DOCX, TXT or MD file (or paste text, min. 80 chars) and the AI structures it into modules → lessons (max 8 × 12) with one-line summaries, creating the draft course's lessons server-side (text lessons, course stays in draft until reviewed and published). Only EMPTY course fields are filled from the AI proposal (title/description/level) — the owner's content is never overwritten. If the AI fails or is not configured, nothing is written and the empty placeholder draft is cleaned up. New route `/api/syllabus-import` (owner/admin only, rate-limited 6/5 min, 45 s AI cap) + shared file extractor `src/lib/file-text.ts` (PDF via unpdf as before, DOCX via mammoth — the knowledge-base RAG now also accepts DOCX as a bonus).
- i18n: 16 new keys × 8 languages (128 insertions, script-verified): `qaMod.aiFilter/aiFlag`, `qa.aiBadge/aiShowFlagged/aiHideFlagged/aiFlag/aiUnhide`, `in.aiImport*` (×9).
- Validation: tsc 0; eslint — only the 3 pre-existing errors (baseline shifted +29 lines, same code); build OK.

""".replace('{today}', TODAY)

CL_PT = """## [v2.90.0] — {today}

### Adicionado — Lote AI: moderação do Q&A + importação de programa (2 itens do backlog do ROADMAP)
- **Moderação IA do Q&A** («sinalizar conteúdo sensível antes de o formador ver»): cada dúvida de estudante numa aula é SEMPRE gravada primeiro e depois classificada pelo provedor de IA configurado na plataforma (Definições › Chatbot, com fallback por env). Conteúdo claramente impróprio (ódio, assédio/bullying, sexual, violência, ilegal/fraude, spam) é ocultado automaticamente com `hidden=true` + `mod_source='ai'` + uma razão curta guardada em `mod_reason` (escrita em português, prefixada pela categoria, ex.: «[spam] …»). Todo o resto fica visível; se a IA estiver indisponível ou demorar (limite de 12 s) a dúvida simplesmente fica visível — fallback honesto, conteúdo nunca se perde. A página de moderação do admin ganha um separador «Sinalizadas pela IA» com contagem e mostra a razão da IA nas linhas sinalizadas; o FORMADOR (dono do curso) ganha um botão «Mostrar sinalizadas» no cartão de dúvidas do curso: as ocultas/sinalizadas aparecem esbatidas com a razão e um botão «Mostrar novamente». Schema: `lesson_qa.mod_source` + `mod_reason` (idempotente — correr «Reparar schema» 1× após o deploy).
- **Importação de programa com IA (PDF/DOCX → rascunho de curso)**: novo botão «Importar programa com IA» em Os Meus Cursos — envia um ficheiro PDF, DOCX, TXT ou MD (ou cola texto, mín. 80 caracteres) e a IA estrutura-o em módulos → aulas (máx. 8 × 12) com resumos de uma linha, criando as aulas do rascunho no servidor (aulas de texto; o curso fica em RASCUNHO até ser revisto e publicado). Só os campos VAZIOS do curso são preenchidos com a proposta da IA (título/descrição/nível) — o conteúdo do dono nunca é substituído. Se a IA falhar ou não estiver configurada, nada é escrito e o rascunho vazio é limpo. Nova rota `/api/syllabus-import` (só dono/admin, limite 6/5 min, tecto de 45 s na IA) + extrator de ficheiros partilhado `src/lib/file-text.ts` (PDF via unpdf como antes, DOCX via mammoth — a base de conhecimento do RAG também passa a aceitar DOCX, de brinde).
- i18n: 16 chaves novas × 8 idiomas (128 inserções verificadas por script): `qaMod.aiFilter/aiFlag`, `qa.aiBadge/aiShowFlagged/aiHideFlagged/aiFlag/aiUnhide`, `in.aiImport*` (×9).
- Verificação: tsc 0; eslint — só os 3 erros pré-existentes (baseline deslocada +29 linhas, mesmo código); build OK.

""".replace('{today}', TODAY)

RM_EN = """### v2.90.0 — 2026-10-03
- [x] AI moderation of the Q&A — sensitive questions auto-hidden with reason (mod_source/mod_reason), AI-flagged tab in admin, owner toggle + revert in the course Q&A card; honest fallback when AI is unavailable
- [x] AI syllabus import (PDF/DOCX/TXT/MD or pasted text → draft course with modules/lessons) — /api/syllabus-import + shared file-text lib (DOCX via mammoth, also added to the knowledge RAG)
- [x] i18n: 16 keys × 8 languages for both features
- [ ] AI auto-captions for direct videos (needs an AI provider with transcription)
- [ ] Full offline reading mode for lesson PDFs and text in the PWA

""".replace('{today}', TODAY)

RM_PT = """### v2.90.0 — 2026-10-03
- [x] Moderação IA do Q&A — dúvidas sensíveis ocultadas com razão (mod_source/mod_reason), separador «Sinalizadas pela IA» no admin, botão do dono + reverter no cartão de dúvidas; fallback honesto sem IA
- [x] Importação de programa com IA (PDF/DOCX/TXT/MD ou texto colado → rascunho com módulos/aulas) — /api/syllabus-import + extrator partilhado (DOCX via mammoth, também no RAG da base de conhecimento)
- [x] i18n: 16 chaves × 8 idiomas para as duas funcionalidades
- [ ] Legendas automáticas por IA para vídeos directos (precisa de provedor com transcrição)
- [ ] Modo de leitura offline para PDFs e texto das aulas na PWA

""".replace('{today}', TODAY)

insert_before('CHANGELOG.md',    '## [v2.89.1]', CL_EN, '## [v2.89.1]')
insert_before('CHANGELOG.pt.md', '## [v2.89.1]', CL_PT, '## [v2.89.1]')
insert_before('ROADMAP.md',      '### v2.89.1',  RM_EN, '### v2.89.1')
insert_before('ROADMAP.pt.md',   '### v2.89.1',  RM_PT, '### v2.89.1')

sys.exit(0 if OK else 1)
