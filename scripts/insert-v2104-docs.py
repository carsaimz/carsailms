#!/usr/bin/env python3
# v2.104.0 — docs ×4 (CHANGELOG.md / CHANGELOG.pt.md / ROADMAP.md / ROADMAP.pt.md)
# Âncora: ## [v2.103.0] — 2026-10-06 (CHANGELOGs) e ### v2.103.0 — 2026-10-06 (ROADMAPs)
# Idempotente: SKIP se v2.104.0 já lá está.
import sys

BASE = '/home/z/my-project'

CHANGELOG_PT = """## [v2.104.0] — 2026-10-07

O dono avaliou o certificado: «Ficou ANIMAL, gostei» — e pediu o próximo nível: mais detalhes no fundo, textos mais formais, impressão restrita e a primeira funcionalidade EXCLUSIVA da app instalada.

### Added
- **Fundo rico do certificado** («Pode adicionar mais detalhes no fundo»): grelha de pontos muito clara nas bandas superior/inferior, medalhas guilhoché (arcos concêntricos) nas laterais e DOIS medalhões espelhados com o ícone da categoria do curso — vectorial, em tons claros que nunca atrapalham a leitura.
- **Ícones dinâmicos por tipo de curso**: Programação/dev → código `< / >`; Marketing/vendas → megafone; Negócios/finanças → maleta; Design/arte → paleta; Excel/Word/informática → monitor; TRILHAS → rota com bandeira; sem categoria → louros com estrela. O mapeamento (`certMotifFor`) é partilhado entre o PDF e o fallback HTML (lucide) — mesma linguagem nos dois.
- **Fórmula de encerramento formal** nos certificados: «E, para constar aos devidos fins, se lavrou o presente certificado.» — ×6 idiomas de documento (EN «In witness whereof…», FR «…pour valoir ce que de droit», ES/DE/SW próprios) + ×8 no fallback HTML.
- **Verificação de atualização + download direto na APP** (só na app instalada): nova secção nas Configurações → «Atualização da aplicação» — consulta a última release do GitHub via `/api/app-version` (nova rota), compara semver com a versão instalada e abre o APK release no browser do sistema (InAppBrowser `_system`) para instalar com um toque. ×8 idiomas.
- **Build Android SEMPRE** («Sempre acione build android»): `android-build.yml` corre em TODOS os push para main, anexa os APK/AAB à GitHub Release (tag criada na hora, marcada «latest») — é dela que a app descarrega a atualização; fix do trigger quebrado `branches: ain]` → `[main]` + concurrency.

### Changed
- **Textos do certificado mais formais e profissionais** («Torne textos mais formal e profissional»): «Certifica-se de que» → «Certificamos que» (voz institucional; ES «Certificamos que»); «concluiu com sucesso o curso» → «concluiu com aproveitamento o curso» (expressão clássica dos certificados lusófonos; EN «has successfully completed», ES «ha completado satisfactoriamente», FR «a validé avec succès»); subtítulos em Capitalização formal; QR hint e rodapé em registo documental («A autenticidade deste documento pode ser confirmada através do código QR» / «documento oficial · verificação digital»). doc-labels ×6 + i18n ×8 (fallback HTML igual).
- **Impressão restrita a quem decide** («Tire botão de imprimir — opções de impressão ficam pro admin e outros, excepto estudantes»): o botão IMPRIMIR desaparece para estudantes nas páginas do certificado (curso e trilha) e da factura — estudante baixa e guarda; admin e formador mantêm a impressão.

### Tests
- `test-cert-pdf.mjs`: +13 verificações (mapeamento de motivos ×8, fórmula de encerramento em y=245.28, grelha de pontos ≥150, guilhoché ≥6, medalhões esq/dir, motivo ROTA na trilha, motivo CÓDIGO com categoria «Programação», conectores formais PT/EN e extinção dos antigos, pypdf «Certificamos que») — todas verdes; invoice 21/21 intacto.
- tsc 0 · eslint 0 erros (1 aviso pré-existente) · build OK · auditoria i18n 2.683 usadas, 0 em falta.

"""

CHANGELOG_EN = """## [v2.104.0] — 2026-10-07

Owner's verdict on the certificate: «Ficou ANIMAL, gostei» — and the next level: richer background, more formal wording, restricted printing and the first feature EXCLUSIVE to the installed app.

### Added
- **Rich certificate background** («Pode adicionar mais detalhes no fundo»): ultra-light dot grid on the top/bottom bands, guilloche medallions (concentric arcs) on the side edges and TWO mirrored medallions carrying the course category icon — vector, light tints that never disturb reading.
- **Dynamic icons by course type**: Programming/dev → code `< / >`; Marketing/sales → megaphone; Business/finance → briefcase; Design/art → palette; Excel/Word/IT → monitor; LEARNING PATHS → route with flag; no category → laurel with star. The mapping (`certMotifFor`) is shared by the PDF and the HTML fallback (lucide) — one language for both.
- **Formal closing formula**: «E, para constar aos devidos fins, se lavrou o presente certificado.» — ×6 document languages (EN «In witness whereof…», FR «…pour valoir ce que de droit», ES/DE/SW equivalents) + ×8 in the HTML fallback.
- **In-app update check + direct download** (installed app only): new Settings section «Atualização da aplicação» — asks the latest GitHub release via the new `/api/app-version` route, semver-compares with the installed version and opens the release APK in the system browser (InAppBrowser `_system`) for a one-tap install. ×8 languages.
- **Android build ALWAYS** («Sempre acione build android»): `android-build.yml` now runs on EVERY push to main and attaches the APK/AAB to the GitHub Release (tag created on the spot, marked «latest») — the app downloads updates from it; broken trigger `branches: ain]` fixed to `[main]` + concurrency.

### Changed
- **More formal certificate wording**: «Certifica-se de que» → «Certificamos que» (institutional voice); «concluiu com sucesso o curso» → «concluiu com aproveitamento o curso» (classic Lusophone certificate phrase); Title-Case subtitles; QR hint and footer in document register. doc-labels ×6 + i18n ×8 (HTML fallback matches).
- **Printing restricted to decision makers**: the PRINT button disappears for students on the certificate (course/path) and invoice pages — students download and keep; admin and instructor keep printing.

### Tests
- `test-cert-pdf.mjs`: +13 checks (motif mapping ×8, closing formula at y=245.28, dot grid ≥150, guilloche ≥6, left/right medallions, route motif on paths, code motif with category «Programação», formal PT/EN connectors + old ones extinct, pypdf «Certificamos que») — all green; invoice 21/21 intact.
- tsc 0 · eslint 0 errors (1 pre-existing warning) · build OK · i18n audit 2.683 used, 0 missing.

"""

ROADMAP_PT = """### v2.104.0 — 2026-10-07

**Certificado nível 2 + a 1.ª funcionalidade SÓ na app** — o dono: «Ficou ANIMAL, gostei».

- Fundo rico: pontos suaves + guilhoché lateral + 2 medalhões com o ÍCONE DINÂMICO da categoria (código/megafone/maleta/paleta/monitor; trilha = rota; genérico = louros) — `certMotifFor` partilhado PDF↔HTML, tons claros que nunca atrapalham.
- Textos formais: «Certificamos que … concluiu com aproveitamento o curso …» + fórmula de encerramento «E, para constar aos devidos fins, se lavrou o presente certificado.» (doc-labels ×6, i18n ×8).
- IMPRIMIR só para admin/formador (certificado curso/trilha + factura); estudante baixa e guarda.
- APP: verificação de atualização + download directo do APK (Configurações → rota nova `/api/app-version` → release «latest» do GitHub → browser do sistema).
- Android: build SEMPRE em push→main, APK/AAB anexados à Release (alimento do updater); trigger `branches: ain]` corrigido.
- i18n: +pc.printClosing ×8, +st.up* ×7 ×8, conectores formais — auditoria 2.683 usadas, 0 em falta. Sem schema novo.

"""

ROADMAP_EN = """### v2.104.0 — 2026-10-07

**Certificate level 2 + the 1st APP-ONLY feature** — owner: «Ficou ANIMAL, gostei».

- Rich background: soft dots + side guilloche + 2 medallions with the category's DYNAMIC ICON (code/megaphone/briefcase/palette/monitor; path = route; default = laurel) — `certMotifFor` shared PDF↔HTML, light tints that never disturb.
- Formal wording: «Certificamos que … concluiu com aproveitamento o curso …» + closing formula (doc-labels ×6, i18n ×8).
- PRINT only for admin/instructor (course/path certificate + invoice); students download and keep.
- APP: update check + direct APK download (Settings → new route `/api/app-version` → GitHub «latest» release → system browser).
- Android: build on EVERY push→main, APK/AAB attached to the Release (updater feed); broken `branches: ain]` fixed.
- i18n: +pc.printClosing ×8, +st.up* ×7 ×8, formal connectors — audit 2.683 used, 0 missing. No schema change.

"""

DOCS = [
    ('CHANGELOG.md', '## [v2.103.0] — 2026-10-06', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.103.0] — 2026-10-06', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.103.0 — 2026-10-06', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.103.0 — 2026-10-06', ROADMAP_PT),
]

fails = 0
for fname, anchor, content in DOCS:
    p = f'{BASE}/{fname}'
    with open(p, encoding='utf-8') as f:
        src = f.read()
    if 'v2.104.0' in src.split('\n')[:60].__str__():
        print(f'SKIP {fname} (v2.104.0 já no topo)')
        continue
    if src.count(anchor) != 1:
        print(f'❌ {fname}: âncora {anchor!r} — {src.count(anchor)} ocorrências')
        fails += 1
        continue
    src = src.replace(anchor, content + anchor, 1)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname}')

if fails:
    sys.exit(1)
print('docs 4/4 ok')
