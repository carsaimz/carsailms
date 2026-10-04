# Carsai LMS — v2.92.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.91.1,
# datas via .replace('{today}', TODAY) — NUNCA .format().
import sys

TODAY = '2026-10-04'

CHANGELOG_EN = """## [v2.92.0] — {today}

### Added / Improved
- Forum rich text (Quill 2): the topic content field is now a full editor (headers, bold/italic/underline/strike, ordered/bullet lists, blockquote, code block, links, clear formatting) — new shared components RichTextEditor/RichTextView (src/components/lms/rich-text.tsx)
- Safe rendering: topic HTML is sanitized with DOMPurify on the client (plain-text fallback before hydration); pasted images are discarded (no base64 blobs); list previews convert HTML → plain text (src/lib/rich-text.ts, also used by the Discord mirror so no tags leak into Discord)
- API: forum topic body limit raised 8 000 → 20 000 chars to accommodate HTML (client-side check with a translated message, forum.bodyTooLong ×8 languages)
- Forum page margins: horizontal padding on the list and topic pages (px-3 sm:px-6) — content no longer touches the screen edges
- Replies stay plain text on purpose (simpler, safer); can gain the same editor later if wanted

"""

CHANGELOG_PT = """## [v2.92.0] — {today}

### Adicionado / Melhorado
- Texto rico no fórum (Quill 2): o campo de conteúdo do tópico é agora um editor completo (títulos, negrito/itálico/sublinhado/rasurado, listas numeradas/pontuação, citação, bloco de código, links, limpar formatação) — novos componentes partilhados RichTextEditor/RichTextView (src/components/lms/rich-text.tsx)
- Renderização segura: o HTML do tópico é sanitizado com DOMPurify no cliente (fallback para texto simples antes da hidratação); imagens coladas são descartadas (sem base64 no corpo); as pré-visualizações da lista convertem HTML → texto simples (src/lib/rich-text.ts, também usado pelo espelho Discord — não vaziam tags para o Discord)
- API: limite do corpo do tópico subiu de 8 000 para 20 000 caracteres para acomodar o HTML (verificação no cliente com mensagem traduzida, forum.bodyTooLong ×8 idiomas)
- Margens da página do fórum: padding horizontal na lista e na página do tópico (px-3 sm:px-6) — o conteúdo já não toca nas bordas do ecrã
- As respostas continuam em texto simples de propósito (mais simples e seguro); podem ganhar o mesmo editor mais tarde, se quiseres

"""

ROADMAP_EN = """### v2.92.0 — {today}
- [x] Forum rich text with Quill 2 (topic content field): toolbar with headers/lists/links/quote/code, safe DOMPurify rendering, pasted images discarded, HTML→text previews + Discord mirror, API body limit 8 000 → 20 000 (forum.bodyTooLong ×8)
- [x] Forum page margins (px-3 sm:px-6 on list + topic pages)

"""

ROADMAP_PT = """### v2.92.0 — {today}
- [x] Texto rico no fórum com Quill 2 (campo de conteúdo do tópico): toolbar com títulos/listas/links/citação/código, renderização segura com DOMPurify, imagens coladas descartadas, pré-visualizações HTML→texto + espelho Discord, limite da API 8 000 → 20 000 (forum.bodyTooLong ×8)
- [x] Margens da página do fórum (px-3 sm:px-6 na lista e no tópico)

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.91.1]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.91.1]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.91.1', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.91.1', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.92.0' in s:
        print(f'SKIP {path} (v2.92.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} → v2.92.0 inserida antes de «{anchor}»')

if not ok:
    sys.exit(1)
print('Docs v2.92.0 concluídos')
