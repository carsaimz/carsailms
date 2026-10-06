#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.99.0: entradas de docs (CHANGELOG ×2 + ROADMAP ×2)
# Âncoras: cabeçalho '## [v2.98.0]' no CHANGELOG (insere ANTES) e
# '### v2.98.0' no ROADMAP (insere ANTES). Idempotente (SKIP na 2.ª corrida).

import re

TODAY = '2026-10-06'

CHANGELOG_PT = """## [v2.99.0] — {today}

### Corrigido
- **Factura em PDF: data, «DETALHES» e «PAGO» deixaram de sair empilhados** — a coluna direita (número/data/selo) era posicionada a partir da altura do bloco da esquerda e o selo PAGO descia para dentro da banda CLIENTE/DETALHES; agora a coluna direita tem posição fixa e a regra + banda começam sempre abaixo do maior das duas colunas (testado com invariantes de coordenadas + pypdf)
- **Botões da factura empilhados** — «Baixar PDF» e «Imprimir» ficam um acima do outro (regra do dono: botões com texto de mais de uma palavra nunca lado a lado)

### Adicionado
- **Facturas e pagamentos divididos por TIPO** — na área administrativa há um filtro novo (Todos os tipos / Inscrição / Certificado / Premium) e cada linha/página/factura mostra o selo do tipo; «factura» passa a significar qualquer documento que sai da plataforma
- **Tipo visível na factura** — no ecrã (selo junto ao PAGO) e no PDF baixado (linha «Tipo:» nos detalhes)
- **Aprovar pagamento de certificado emite o certificado IMEDIATAMENTE** — a aprovação manual do admin passou a seguir o fluxo completo do servidor (a antiga fazia um update directo que saltava certificados, cupões, comissões e a factura fiscal)
- **Emissão manual de certificados** — novo separador «Elegíveis» em Gestão › Certificados: estudantes com curso concluído, com o estado da taxa (Pago/Pendente/Não pago), e botão «Emitir» — funciona mesmo sem pagamento, de propósito
- **Certificado anunciado no Discord** — ao emitir (por pagamento aprovado ou manualmente), o webhook recebe o nome do estudante e o curso/trilha; o estudante continua a receber a notificação in-app (com e-mail/push quando activos)

### Técnico
- Rotas novas: POST /api/payments/approve (staff — fluxo completo) e POST /api/certificates/issue (staff — valida conclusão, não exige pagamento); vista certificates_eligible
- Chat: Enter insere nova linha (não envia — o envio é só no botão) e a janela passou a ter altura constrangida com header/footer fixos (no telemóvel o campo de escrita deixava de ser visível); i18n 11 chaves ×8 (auditoria 2.669, 0 em falta)

"""

CHANGELOG_EN = """## [v2.99.0] — {today}

### Fixed
- **Invoice PDF: date, "DETAILS" and "PAID" no longer print stacked** — the right column (number/date/stamp) was positioned off the left block's height and the PAID stamp fell inside the CLIENTE/DETAILS band; the right column now has a fixed position and the rule + band always start below both columns (verified with coordinate invariants + pypdf)
- **Invoice buttons stacked** — "Download PDF" and "Print" now sit one above the other (owner rule: buttons with multi-word text are never side by side)

### Added
- **Invoices and payments split by TYPE** — the admin area gains a new filter (All types / Enrollment / Certificate / Premium) and every row/page/invoice shows a type badge; "invoice" now means any document issued by the platform
- **Type shown on the invoice** — on screen (badge next to PAID) and in the downloaded PDF ("Tipo:" line in the details block)
- **Approving a certificate payment now issues the certificate IMMEDIATELY** — manual admin approval follows the full server-side flow (the old one did a bare update that skipped certificates, coupon counting, earnings split and the fiscal invoice)
- **Manual certificate issuing** — new "Eligible" tab in Admin › Certificates: students with a completed course plus the fee status (Paid/Pending/Unpaid) and an "Issue" button — works without payment on purpose
- **Certificates announced on Discord** — when issued (via approved payment or manually) the webhook receives the student's name and the course/path; the student still gets the in-app notification (email/push when enabled)

### Technical
- New routes: POST /api/payments/approve (staff — full flow) and POST /api/certificates/issue (staff — validates completion, payment not required); certificates_eligible view
- Chat: Enter inserts a newline (no longer sends — sending is button-only) and the chat window now has a constrained height with fixed header/footer (on mobile the input used to disappear off-screen); i18n 11 keys ×8 (audit 2.669, 0 missing)

"""

ROADMAP_PT = """### v2.99.0 — {today}
- Facturas/pagamentos divididos por tipo (inscrição/certificado/premium) com filtro e selos
- PDF da factura: data/DETALHES/PAGO desempilhados + linha «Tipo:»
- Aprovar pagamento de certificado → certificado emitido de imediato
- Emissão manual de certificados (elegíveis = curso concluído, pago ou não)
- Discord notificado com nome do estudante e curso/trilha em cada emissão
- Botões da factura empilhados; chat com Enter = nova linha e input sempre visível

"""

ROADMAP_EN = """### v2.99.0 — {today}
- Invoices/payments split by type (enrollment/certificate/premium) with filter and badges
- Invoice PDF: date/DETAILS/PAID unstacked + "Tipo:" line
- Approving a certificate payment → certificate issued immediately
- Manual certificate issuing (eligible = completed course, paid or not)
- Discord notified with student name and course/path on every issuance
- Invoice buttons stacked; chat with Enter = newline and always-visible input

"""

def insert_before(path: str, anchor: str, block: str) -> None:
    s = open(path, encoding='utf-8').read()
    if block.splitlines()[0] in s:
        print(f'SKIP {path}')
        return
    n = s.count(anchor)
    if n != 1:
        print(f'ERRO {path}: âncora {anchor!r} aparece {n}×')
        return
    s = s.replace(anchor, block + anchor)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')

insert_before('CHANGELOG.pt.md', '## [v2.98.0]', CHANGELOG_PT.replace('{today}', TODAY))
insert_before('CHANGELOG.md', '## [v2.98.0]', CHANGELOG_EN.replace('{today}', TODAY))
insert_before('ROADMAP.pt.md', '### v2.98.0', ROADMAP_PT.replace('{today}', TODAY))
insert_before('ROADMAP.md', '### v2.98.0', ROADMAP_EN.replace('{today}', TODAY))
print('feito')
