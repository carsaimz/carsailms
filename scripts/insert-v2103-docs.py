#!/usr/bin/env python3
# v2.103.0 — docs: CHANGELOG (en/pt) + ROADMAP (en/pt).
import sys

BASE = '/home/z/my-project'

EN_CHANGELOG = '''## [v2.103.0] — 2026-10-06

### Fixed
- **Invoice issuer is always "Carsai LMS"** — the invoice header pulled the organisation name from the database (which now read "Carsai Mozambique"); per the owner, the invoice is a PLATFORM document, so the issuer is hardcoded to "Carsai LMS" in the PDF and the HTML card (address/NIF still come from settings; proven by a test variant where the org says "Carsai Mozambique" and the paper still reads "Carsai LMS")

### Added
- **Circular STAMPS from assets** — per the owner ("carimbo circular com logo no meio … guardar nos assets, assim como logo, e preparar as rotas/URLs para pegar carimbo"): two new baked assets built from the owner's uploaded images — `/brand/stamp-lms.png` (double ring, "CARSAI LMS" top arc, "VERIFICADO" bottom arc, the C-mark in the centre) and `/brand/stamp-carsaimz.png` ("CARSAI MOZAMBIQUE" + stars + CarsaiMz logo) — transparent red, stamped over the direction signatures (75 % alpha in the PDF via /SMask, opacity-75 in HTML); swapping a stamp = replacing the file in assets
- **Third signature: Carsai Mozambique** — the signatures section now has THREE columns in the owner's order: **Formador > Carsai Mozambique > Carsai LMS**; the parent project signs with CEO "Carimo S. Mpinda" as "Diretor Geral · Carsai Mozambique"; the platform column keeps the team director/secretary (or the CEO fallback) as "… · Carsai LMS"
- **Rich corner ornaments** — per the owner ("nos cantos, uns gráficos/desenhos ou setas, símbolos ou listras"): every corner of the certificate now has a double L-bracket, three diagonal stripes (the outer chord linking the bracket tips), a filled diamond and a chevron ARROW pointing to the centre — all vector, subtle orange, nothing collides

### Changed
- **Authenticity seal moved & shrunk** — the big rosette left the middle band and now sits TINY in the TOP-RIGHT corner (owner's choice), both in the PDF (r=16) and the HTML fallback card (w-10); the date/serial/QR band moved up to fill the space
- **Signatures are a fixed bottom section** — a divider now separates the signatures area at the bottom of the certificate; NOTHING else is joined to it (owner: "única, sem junção de mais nada, apenas secção de assinaturas"); the HTML card mirrors it with a border-top section
- **i18n complete sweep of dynamic keys** — the owner saw a raw "nf.type.message" badge; every dynamic family was audited against the dictionaries and the gaps closed ×8 languages: `nf.type.message/comment/review/assignment/live` (types actually inserted by the platform), `s.archived`, `lty.multiple_choice/short_answer`; badge renderers also gained a humanized fallback so any future unknown type shows "Message"-style text instead of the raw key

### Tech
- `scripts/stamps-v2103.py` bakes the circular stamps (PIL: per-character arc text, rings, normalised 50 %-alpha uploads → solid red on transparent); `certificate-pdf.ts` loads both stamps with alpha; tests assert the seal coordinates moved, 4 corner chevrons, filled diamonds, the 3 signature captions (PT + EN + member variant) and the invoice issuer override — all green; i18n audit 2,675 used keys, 0 missing

'''

PT_CHANGELOG = '''## [v2.103.0] — 2026-10-06

### Corrigido
- **O emissor da factura é sempre «Carsai LMS»** — o cabeçalho da factura puxava o nome da organização da base de dados (que passou a dizer «Carsai Mozambique»); por ordem do dono, a factura é um documento da PLATAFORMA — o emissor ficou fixo em «Carsai LMS» no PDF e no cartão HTML (endereço/NIF continuam das definições; provado por uma variante de teste em que a organização diz «Carsai Mozambique» e o papel continua «Carsai LMS»)

### Adicionado
- **CARIMBOS CIRCULARES nos assets** — por ordem do dono («carimbo circular com logo no meio … guardar nos assets, assim como logo, e preparar as rotas/URLs para pegar carimbo»): dois assets novos cozidos a partir das imagens enviadas — `/brand/stamp-lms.png` (aro duplo, «CARSAI LMS» no arco superior, «VERIFICADO» no inferior, o «C» ao centro) e `/brand/stamp-carsaimz.png` («CARSAI MOZAMBIQUE» + estrelas + logo CarsaiMz) — vermelho transparente, carimbados sobre as assinaturas de direcão (75 % de alfa no PDF via /SMask, opacity-75 no HTML); trocar um carimbo = substituir o ficheiro nos assets
- **Terceira assinatura: Carsai Mozambique** — a secção de assinaturas passa a ter TRÊS colunas na ordem do dono: **Formador > Carsai Mozambique > Carsai LMS**; o projecto-mãe assina com o CEO «Carimo S. Mpinda» como «Diretor Geral · Carsai Mozambique»; a coluna da plataforma mantém o director/secretário da equipa (ou o CEO como reserva) como «… · Carsai LMS»
- **Ornamentos ricos nos cantos** — por ordem do dono («nos cantos, uns gráficos/desenhos ou setas, símbolos ou listras»): cada canto do certificado tem agora L duplo, três listras diagonais (a corda exterior liga as pontas do L), um losango preenchido e uma SETA (chevron) apontando ao centro — tudo vectorial, laranja subtil, nada colide

### Alterado
- **SELO movido e minúsculo** — a roseta grande saiu da banda do meio e ficou MINÚSCULA no canto SUPERIOR DIREITO (escolha do dono), no PDF (r=16) e no cartão HTML (w-10); a banda data/serial/QR subiu para ocupar o espaço
- **Assinaturas em secção fixa por baixo** — um divisor separa agora a área de assinaturas no fundo do certificado; NADA mais entra nela (dono: «única, sem junção de mais nada, apenas secção de assinaturas»); o cartão HTML acompanha com secção própria (border-top)
- **Varredura COMPLETA das chaves dinâmicas do i18n** — o dono viu o badge cru «nf.type.message»; todas as famílias dinâmicas foram auditadas contra os dicionários e as lacunas fechadas ×8 idiomas: `nf.type.message/comment/review/assignment/live` (tipos realmente inseridos pela plataforma), `s.archived`, `lty.multiple_choice/short_answer`; os badges ganharam fallback humanizado — qualquer tipo futuro desconhecido mostra «Mensagem»-estilo em vez da chave crua

### Técnico
- `scripts/stamps-v2103.py` coze os carimbos circulares (PIL: texto arco caractere a caractere, aros, envios com 50 % de alfa normalizados → vermelho sólido sobre transparente); `certificate-pdf.ts` carrega os dois carimbos com alfa; testes com as coordenadas novas do selo, 4 chevrons, losangos, as 3 legendas de assinatura (PT + EN + membro) e o emissor da factura — todos verdes; auditoria i18n 2.675 usadas, 0 em falta

'''

EN_ROADMAP = '''### v2.103.0 — 2026-10-06
- Shipped: invoice issuer fixed to "Carsai LMS" (was pulling the org name from the DB), circular stamps baked into assets from the owner's uploads (stamp-lms + stamp-carsaimz, stamped over the direction signatures), third signature column Carsai Mozambique (Formador > Carsai Mozambique > Carsai LMS), rich corner ornaments (brackets + stripes + diamonds + chevron arrows), tiny seal in the top-right corner, signatures as a fixed bottom-only section
- Under the hood: stamps-v2103.py (arc text, rings, alpha normalisation), i18n complete dynamic-key sweep (nf.type.message/comment/review/assignment/live, s.archived, lty.multiple_choice/short_answer ×8) + humanized badge fallback (audit 0 missing), tests extended (seal coordinates, chevrons, 3 captions, invoice issuer override)
'''

PT_ROADMAP = '''### v2.103.0 — 2026-10-06
- Lançado: emissor da factura fixo em «Carsai LMS» (puxava o nome da organização da BD), carimbos circulares nos assets a partir das imagens do dono (stamp-lms + stamp-carsaimz, sobre as assinaturas de direcão), terceira coluna de assinatura Carsai Mozambique (Formador > Carsai Mozambique > Carsai LMS), ornamentos ricos nos cantos (L + listras + losangos + setas), selo minúsculo no canto superior direito, assinaturas em secção fixa exclusiva no fundo
- Por baixo do capô: stamps-v2103.py (texto em arco, aros, normalização de alfa), varredura i18n completa das chaves dinâmicas (nf.type.message/comment/review/assignment/live, s.archived, lty.multiple_choice/short_answer ×8) + fallback humanizado nos badges (auditoria 0 em falta), testes alargados (coordenadas do selo, chevrons, 3 legendas, emissor da factura)
'''

JOBS = [
    ('CHANGELOG.md', '## [v2.102.0] — 2026-10-06', EN_CHANGELOG, "## [v2.103.0]"),
    ('CHANGELOG.pt.md', '## [v2.102.0] — 2026-10-06', PT_CHANGELOG, "## [v2.103.0]"),
    ('ROADMAP.md', '### v2.102.0 — 2026-10-06', EN_ROADMAP, "### v2.103.0"),
    ('ROADMAP.pt.md', '### v2.102.0 — 2026-10-06', PT_ROADMAP, "### v2.103.0"),
]

fails = 0
for fname, anchor, block, marker in JOBS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    if marker in src:
        print(f'SKIP {fname} — v2.103.0 já presente')
        continue
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    src = src.replace(anchor, block + anchor, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} — v2.103.0 inserido antes da âncora')

sys.exit(1 if fails else 0)
