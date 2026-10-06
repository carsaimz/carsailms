#!/usr/bin/env python3
# v2.101.0 — insere a entrada nos 4 docs (CHANGELOG ×2 + ROADMAP ×2) com âncoras
# únicas (v2.100.0); idempotente (2.ª corrida SKIP).
import sys

TODAY = '2026-10-06'
V = 'v2.101.0'
BASE = '/home/z/my-project'

CHANGELOG_EN = f"""## [{V}] — {TODAY}

### Added
- **WYSIWYG documents** — the certificate page and the invoice page now render the SAME PDF that the download button produces (embedded viewer); what you see is byte-for-byte what you download and print, so stamps/positions never differ from the downloaded file. Print now prints the PDF itself (identical positions); browsers/WebViews without an inline PDF viewer keep the HTML card as fallback (`navigator.pdfViewerEnabled`)
- **Modern certificate redesign** — centred logo ABOVE the platform name, thin frame with orange corner accents, the course inside a highlighted box with a side accent bar, and a vector AUTHENTICITY SEAL (scalloped rosette + round check, drawn by hand — zero images) between the serial and the QR; the HTML fallback card mirrors the new design (SVG seal)
- **Translated downloads** — every certificate/invoice download now ASKS THE LANGUAGE first (shared picker with the 6 Latin-script languages: Português, English, Español, Français, Deutsch, Kiswahili — native names); the fixed labels of the PDF are translated per language (title, subtitle, body, "Issued on", "Serial", QR hint, captions, fiscal labels of the invoice), names and course titles keep the original; decimal separator follows the language (85.5 / 85,5); the preview follows the chosen language too
- **Discord = public channel only** — per the owner, NO in-platform message ever reaches Discord anymore: private/group messages, forum topics and every individual event (payments, enrolments, individual certificates, quizzes, tickets, withdrawals, new members…) were removed from the mirror; only PUBLIC announcements remain (course approved/published, blog posts, staff announcements, weekly digest)

### Changed
- **Course approval is public news** — when an admin approves a course, the announcement "course X was added and approved with success" goes to the community channel AND to every user's notification bell (public fan-out, guarded by state transition so edits don't repeat it); the certificate-issuance Discord message (individual) was removed — the student still gets the in-app notification
- Discord settings panel now lists only the 4 public events and explains the policy

### Tech
- `src/lib/doc-labels.ts`: label packs per document language (certificate + invoice); geometry of the invoice is UNTOUCHED (the 14 coordinate invariants still pass, proven with a translated variant rendered at the same positions)
- `pdf-core.ts`: new `sealOps`/`circlePath` — Bézier circles in POSTFIX order (the first attempt used SVG-style prefix `C`/args and poppler rejected it — caught by visual QA); letter-spaced titles via PDF `Tc`
- i18n: 4 new keys ×8 languages (document-language dialog ×3 + Discord public note) + refreshed values for `dis.ev.courses` and `dis.step7`; audit 0 missing
- Tests: `test-cert-pdf.mjs` 18 checks (incl. logo-above-name coordinates, seal segments, EN translation) and `test-invoice-pdf.mjs` 21 checks (incl. EN variant at the same coordinates) — all green
"""

CHANGELOG_PT = f"""## [{V}] — {TODAY}

### Adicionado
- **Documentos WYSIWYG** — a página do certificado e a página da factura mostram AGORA o MESMO PDF que o botão de baixar produz (leitor embutido); o que se vê é byte a byte o que se descarrega e imprime — carimbo/posições nunca mais diferem do ficheiro descarregado. Imprimir imprime o PRÓPRIO PDF (posições idênticas); ambientes sem leitor de PDF embutido (WebView do APK) mantêm o cartão HTML como reserva (`navigator.pdfViewerEnabled`)
- **Redesign moderno do certificado** — logo CENTRADO por cima do nome da plataforma, moldura fina com cantos em L laranja, o curso dentro de uma caixa destacada com barra lateral, e um SELO vectorial de autenticidade (roseta serrilhada + visto de traço redondo, desenhado à mão — zero imagens) entre o serial e o QR; o cartão HTML de reserva acompanha o novo desenho (selo em SVG)
- **Descargas traduzidas** — todas as descargas de certificado/factura PEDEM O IDIOMA primeiro (diálogo partilhado com os 6 idiomas de escrita latina: Português, English, Español, Français, Deutsch, Kiswahili — nomes nativos); os rótulos fixos do PDF ficam traduzidos (título, subtítulo, corpo, «Emitido em», «Serial», dica do QR, legendas, rótulos fiscais da factura); nomes próprios e títulos de cursos mantêm o original; separador decimal segue o idioma (85,5 / 85.5); a pré-visualização acompanha o idioma escolhido
- **Discord = canal SÓ público** — por ordem do dono, NENHUMA mensagem dentro da plataforma volta a chegar ao Discord: mensagens privadas/de grupos, fórum e todos os eventos individuais (pagamentos, inscrições, certificados individuais, quizzes, tickets, levantamentos, novos membros…) saíram do espelho; restam apenas os ANÚNCIOS PÚBLICOS (curso aprovado/publicado, posts do blog, anúncios do staff, resumo semanal)

### Alterado
- **Aprovação de curso é notícia pública** — quando o admin aprova um curso, o aviso «curso X foi adicionado e aprovado com sucesso» vai ao canal da comunidade E ao sino de TODOS os utilizadores (fan-out público, com guarda de transição para as edições não repetirem); a mensagem no Discord do certificado emitido (individual) foi removida — o estudante continua a receber a notificação in-app
- O painel de Definições → Discord lista só os 4 eventos públicos e explica a política

### Técnico
- `src/lib/doc-labels.ts`: pacotes de rótulos por idioma do documento (certificado + factura); a geometria da factura está INTOCADA (as 14 invariantes de coordenadas continuam a passar, provado com uma variante traduzida nas MESMAS posições)
- `pdf-core.ts`: novos `sealOps`/`circlePath` — círculos de Bézier em ordem POS-FIXA (a 1.ª tentativa usava estilo SVG com `C`/argumentos à frente e o poppler rejeitou — apanhado no QA visual); títulos com espaçamento de letras via `Tc`
- i18n: 4 chaves novas ×8 idiomas (diálogo do idioma ×3 + nota pública do Discord) + valores actualizados de `dis.ev.courses` e `dis.step7`; auditoria 0 em falta
- Testes: `test-cert-pdf.mjs` 18 verificações (incl. coordenadas logo-acima-do-nome, segmentos do selo, tradução EN) e `test-invoice-pdf.mjs` 21 (incl. variante EN nas mesmas coordenadas) — todos verdes
"""

ROADMAP_EN = f"""### {V} — {TODAY}
- Shipped: WYSIWYG certificate/invoice pages (the page shows the very PDF that gets downloaded; print = the same file), modern certificate (logo above the name, corner accents, highlighted course box, vector authenticity seal), downloads ask the LANGUAGE (6 Latin-script languages, translated labels, decimal separator per language), Discord reduced to PUBLIC announcements only
- Course approval is now public news: Discord announcement + fan-out notification to every user («course X was added and approved with success»); individual certificate messages removed from Discord (in-app stays)
- Under the hood: doc-labels.ts per-language packs, sealOps/circlePath vector seal (postfix Bézier), invoice geometry untouched (14 invariants + EN variant), i18n 4 keys ×8 + 2 value refreshes (audit 0 missing)
"""

ROADMAP_PT = f"""### {V} — {TODAY}
- Entregue: páginas do certificado/factura WYSIWYG (a página mostra o próprio PDF descarregado; imprimir = o mesmo ficheiro), certificado moderno (logo acima do nome, cantos em L, caixa do curso destacada, selo vectorial de autenticidade), descargas PEDEN O IDIOMA (6 idiomas de escrita latina, rótulos traduzidos, separador decimal por idioma), Discord reduzido a ANÚNCIOS PÚBLICOS
- Aprovação de curso é notícia pública: anúncio no Discord + fan-out para todos os utilizadores («curso X foi adicionado e aprovado com sucesso»); mensagens individuais de certificado saíram do Discord (a in-app mantém-se)
- Por baixo do capô: doc-labels.ts com pacotes por idioma, selo vectorial sealOps/circlePath (Bézier pos-fixo), geometria da factura intacta (14 invariantes + variante EN), i18n 4 chaves ×8 + 2 valores actualizados (auditoria 0 em falta)
"""

JOBS = [
    (f'{BASE}/CHANGELOG.md', f'## [{V}]', CHANGELOG_EN, '## [v2.100.0]'),
    (f'{BASE}/CHANGELOG.pt.md', f'## [{V}]', CHANGELOG_PT, '## [v2.100.0]'),
    (f'{BASE}/ROADMAP.md', f'### {V}', ROADMAP_EN, '### v2.100.0'),
    (f'{BASE}/ROADMAP.pt.md', f'### {V}', ROADMAP_PT, '### v2.100.0'),
]

fails = 0
for path, head, block, anchor in JOBS:
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if block.strip().split('\n')[0] in src:
        print(f'SKIP {path}')
        continue
    idx = src.find(anchor)
    if idx < 0:
        print(f'ERROR {path}: âncora {anchor!r} não encontrada')
        fails += 1
        continue
    out = src[:idx] + block + src[idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(out)
    print(f'OK {path} — entrada {V} inserida antes de {anchor!r}')

sys.exit(1 if fails else 0)
