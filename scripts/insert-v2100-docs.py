#!/usr/bin/env python3
# v2.100.0 — insere a entrada nos 4 docs (CHANGELOG ×2 + ROADMAP ×2) com âncoras
# únicas; idempotente (2.ª corrida SKIP).
import sys

TODAY = '2026-10-06'
V = 'v2.100.0'
BASE = '/home/z/my-project'

CHANGELOG_EN = f"""## [{V}] — {TODAY}

### Added
- **Brand identity on every document (certificate, invoice, …)** — instead of the site URL, documents now show the platform NAME + LOGO; since the QR code already authenticates, the URL verification instructions were removed from the paper ("read the QR code" hint only)
- **Certificate signatures** — dedicated signature places for the TRAINER and the DIRECTION; names are rendered with a HANDWRITING font (Dancing Script, SIL OFL, embedded subset in the PDF); the direction signatory is a team member with a director/secretary role when available, otherwise the CEO "Carimo S. Mpinda" signs as "Diretor Geral"
- **Platform STAMP** — the logo is stamped over the signature area, semi-transparent (real alpha via PDF /SMask in browsers)
- **Black & white WATERMARK** — a very light grayscale logo is drawn in the background of certificates and invoices (baked pixels, prints faithfully)
- **Direct certificate PDF download** — download buttons no longer open the print page: the PDF is generated in-browser and downloaded straight away, with the SERIAL as filename (`certificado-<serial>.pdf`); A4 landscape layout mirrors the on-screen card (brand band, vector QR, verify data, signatures)

### Fixed
- Certificate print pages (course + path): header shows logo + name (no URL), the serial line lost the raw link, footer now explains the QR; buttons stacked per the owner's rule; manual "Print" kept as a secondary action

### Tech
- Hand-rolled PDF core shared by invoice + certificate (`src/lib/pdf-core.ts`): binary assembler with byte-exact xref, JPEG passthrough (/DCTDecode) for brand images, canvas-based transparency (/SMask) for the stamp, vector QR (drawn as rectangles), TrueType embedding (/FontFile2) with a WinAnsi widths table; latin-1 encoding audited (accents verified with pypdf)
- New brand assets under `public/brand/` (header logo, white band logo, B&W watermark) + handwriting subset at `public/fonts/signature.ttf`; tsconfig gains `allowImportingTsExtensions` so node tests can import the TS chain directly
- i18n: 3 new keys ×8 languages (verify-by-QR hint, certificate download toasts); audit 0 missing
"""

CHANGELOG_PT = f"""## [{V}] — {TODAY}

### Adicionado
- **Identidade da marca em TODOS os documentos (certificado, factura, …)** — em vez do link do site, os documentos mostram o NOME + LOGO da plataforma; como o código QR já autentica, as instruções de verificação com URL saíram do papel (fica só «leia o código QR»)
- **Assinaturas no certificado** — lugar de assinatura do FORMADOR e da DIREÇÃO; os nomes aparecem com aspecto MANUSCRITO (Dancing Script, SIL OFL, subset embutido no PDF); a direção é um membro da equipa com cargo de director/secretário quando existe, senão o CEO «Carimo S. Mpinda» assina como «Diretor Geral»
- **CARIMBO da plataforma** — o logo é carimbado sobre a área das assinaturas, SEMI-TRANSPARENTE (alfa real via /SMask no navegador)
- **MARCA D'ÁGUA preto e branco** — logo em cinza muito claro ao fundo dos certificados e facturas (pixels cozidos no JPEG — imprime fiel)
- **Baixar PDF do certificado DIRECTAMENTE** — o botão já não abre a página de impressão: o PDF é gerado no navegador e descarregado na hora, com o SERIAL como nome do ficheiro (`certificado-<serial>.pdf`); A4 paisagem espelha o cartão do ecrã (banda da marca, QR vectorial, dados de verificação, assinaturas)

### Corrigido
- Páginas de impressão dos certificados (curso + trilha): topo com logo + nome (sem URL), linha do serial sem link cru, rodapé explica o QR; botões empilhados pela regra do dono; «Imprimir» manual mantido como acção secundária

### Técnico
- Núcleo PDF artesanal partilhado por factura + certificado (`src/lib/pdf-core.ts`): assembler binário com xref exacta em bytes, JPEG directo (/DCTDecode) para as imagens da marca, transparência via canvas (/SMask) para o carimbo, QR VECTORIAL (rectângulos), TrueType embutido (/FontFile2) com tabela de larguras WinAnsi; codificação latin-1 auditada (acentos verificados com pypdf)
- Assets novos em `public/brand/` (logo do cabeçalho, logo branco da banda, marca d'água P&B) + subset manuscrito em `public/fonts/signature.ttf`; tsconfig ganha `allowImportingTsExtensions` para os testes node importarem a cadeia TS directamente
- i18n: 3 chaves novas ×8 idiomas (dica de verificação por QR, toasts do download do certificado); auditoria 0 em falta
"""

ROADMAP_EN = f"""### {V} — {TODAY}
- Shipped: brand identity on every document (name + logo instead of URL), certificate signatures (trainer + direction) with handwriting font, transparent platform stamp, B&W watermark, direct certificate PDF download with serial filename (A4 landscape, vector QR)
- Removed URL verification instructions from documents (QR is the authenticator); print kept as secondary action; buttons stacked per the owner's rule
- Under the hood: shared hand-rolled PDF core (binary assembler, JPEG passthrough, /SMask transparency, vector QR, TrueType embedding), brand assets + handwriting subset, i18n 3 keys ×8 (audit 0 missing)
"""

ROADMAP_PT = f"""### {V} — {TODAY}
- Entregue: identidade da marca em todos os documentos (nome + logo em vez de URL), assinaturas do certificado (formador + direção) com fonte manuscrita, carimbo transparente da plataforma, marca d'água P&B, baixar PDF do certificado directamente com o serial no nome (A4 paisagem, QR vectorial)
- Instruções de autenticação com URL removidas dos documentos (o QR autentica); «Imprimir» mantido como secundário; botões empilhados pela regra do dono
- Por baixo do capô: núcleo PDF artesanal partilhado (assembler binário, JPEG directo, transparência /SMask, QR vectorial, TrueType embutido), assets da marca + subset manuscrito, i18n 3 chaves ×8 (auditoria 0 em falta)
"""

JOBS = [
    (f'{BASE}/CHANGELOG.md', f'## [{V}]', CHANGELOG_EN, '## [v2.99.0]'),
    (f'{BASE}/CHANGELOG.pt.md', f'## [{V}]', CHANGELOG_PT, '## [v2.99.0]'),
    (f'{BASE}/ROADMAP.md', f'### {V}', ROADMAP_EN, '### v2.99.0'),
    (f'{BASE}/ROADMAP.pt.md', f'### {V}', ROADMAP_PT, '### v2.99.0'),
]

fails = 0
for path, head, block, anchor in JOBS:
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if src.startswith(f'# ') or True:
        pass
    if block.strip().split('\n')[0] in src:
        print(f'SKIP {path}')
        continue
    idx = src.find(anchor)
    if idx < 0:
        print(f'❌ {path}: âncora {anchor!r} não encontrada')
        fails += 1
        continue
    out = src[:idx] + block + src[idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(out)
    print(f'✅ {path} — entrada {V} inserida antes de {anchor!r}')

sys.exit(1 if fails else 0)
