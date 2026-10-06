#!/usr/bin/env python3
# v2.102.0 — docs: CHANGELOG (en/pt) + ROADMAP (en/pt) com a frase contínua
# do certificado. Âncoras únicas; idempotente por ficheiro.
import sys

BASE = '/home/z/my-project'

EN_CHANGELOG = '''## [v2.102.0] — 2026-10-06

### Changed
- **Certificate now reads as one sentence** — per the owner, the body of the certificate is the continuous phrase "**Certifica-se de que [Student] concluiu com sucesso o curso [Course]**" (PT); the old two-line body ("for completing all lessons… with completion verified by the platform") and the "Awarded to" label are gone. The sentence opens above the big student name, a translated connector links the name to the highlighted course box ("concluiu com sucesso o curso"), and the course/trailing phrase completes it — the same reading flow in all 6 document languages (EN: "This is to certify that … successfully completed the course"; DE keeps German word order with "dass … hat:"; ES/FR/SW adapted)
- The HTML fallback card (WebView without PDF viewer) mirrors the same sentence structure (new keys `pc.printCertifies`, `pc.printCompletedCourse`, `pc.printCompletedPath` ×8 languages, including Arabic and Chinese; the 3 retired keys were removed)

### Tech
- `doc-labels.ts`: `awardedTo`/`bodyCourse`/`bodyPath` replaced by `certifiesThat`/`completedCourse`/`completedPath` (×6); the certificate PDF lost the body-wrap block and the course box moved down 24 pt (top 266–300)
- Tests: `test-cert-pdf.mjs` extended with sentence checks (PT + EN present, old wording extinct, position invariants y=404.28/343.28/295.28, path connector) and pypdf text extraction of the sentence — all green
- i18n: 3 new keys ×8 languages + 3 dead keys removed ×8 (per-language unique anchors, idempotent); audit 2,675 used keys, 0 missing

'''

PT_CHANGELOG = '''## [v2.102.0] — 2026-10-06

### Alterado
- **O certificado lê-se como UMA frase** — por ordem do dono, o corpo do certificado é a frase contínua «**Certifica-se de que [Estudante] concluiu com sucesso o curso [Curso]**»; o corpo antigo de duas linhas («pela conclusão de todas as aulas… com conclusão verificada pela plataforma») e o rótulo «Concede-se a» saíram. A frase abre por cima do nome grande do estudante, um conector traduzido liga o nome à caixa destacada do curso («concluiu com sucesso o curso») e o nome do curso completa a leitura — o mesmo fluxo nos 6 idiomas de documento (EN: «This is to certify that … successfully completed the course»; DE mantém a ordem alemã com «dass … hat:»; ES/FR/SW adaptados)
- O cartão HTML de reserva (WebView sem leitor de PDF) acompanha a mesma estrutura de frase (chaves novas `pc.printCertifies`, `pc.printCompletedCourse`, `pc.printCompletedPath` ×8 idiomas, incluindo árabe e chinês; as 3 chaves reformadas foram removidas)

### Técnico
- `doc-labels.ts`: `awardedTo`/`bodyCourse`/`bodyPath` deram lugar a `certifiesThat`/`completedCourse`/`completedPath` (×6); o PDF do certificado perdeu o bloco de quebra do corpo e a caixa do curso desceu 24 pt (topo 266–300)
- Testes: `test-cert-pdf.mjs` com verificações da frase (PT + EN presentes, redacção antiga extinta, invariantes de posição y=404.28/343.28/295.28, conector da trilha) e extracção pypdf da frase — todos verdes
- i18n: 3 chaves novas ×8 idiomas + 3 chaves mortas removidas ×8 (âncoras únicas por idioma, idempotente); auditoria 2.675 chaves usadas, 0 em falta

'''

EN_ROADMAP = '''### v2.102.0 — 2026-10-06
- Shipped: certificate reads as ONE sentence — «Certifica-se de que [Student] concluiu com sucesso o curso [Course]» (owner's wording); old two-line body and "Awarded to" removed; same sentence structure in the HTML fallback card and in all 6 document languages (DE word order respected)
- Under the hood: doc-labels certifiesThat/completedCourse/completedPath (×6), course box moved down 24 pt, i18n 3 keys ×8 + 3 dead keys removed ×8 (audit 0 missing), cert PDF test extended with sentence + position invariants
'''

PT_ROADMAP = '''### v2.102.0 — 2026-10-06
- Lançado: o certificado lê-se como UMA frase — «Certifica-se de que [Estudante] concluiu com sucesso o curso [Curso]» (redacção do dono); corpo antigo de duas linhas e «Concede-se a» removidos; a mesma estrutura de frase no cartão HTML de reserva e nos 6 idiomas de documento (ordem alemã respeitada no DE)
- Por baixo do capô: doc-labels certifiesThat/completedCourse/completedPath (×6), caixa do curso desceu 24 pt, i18n 3 chaves ×8 + 3 chaves mortas removidas ×8 (auditoria 0 em falta), teste do PDF alargado com a frase e invariantes de posição
'''

JOBS = [
    ('CHANGELOG.md', '## [v2.101.0] — 2026-10-06', EN_CHANGELOG, "## [v2.102.0]"),
    ('CHANGELOG.pt.md', '## [v2.101.0] — 2026-10-06', PT_CHANGELOG, "## [v2.102.0]"),
    ('ROADMAP.md', '### v2.101.0 — 2026-10-06', EN_ROADMAP, "### v2.102.0"),
    ('ROADMAP.pt.md', '### v2.101.0 — 2026-10-06', PT_ROADMAP, "### v2.102.0"),
]

fails = 0
for fname, anchor, block, marker in JOBS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if marker in src:
        print(f'SKIP {fname} — v2.102.0 já presente')
        continue
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    src = src.replace(anchor, block + anchor, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} — v2.102.0 inserido antes da âncora')

sys.exit(1 if fails else 0)
