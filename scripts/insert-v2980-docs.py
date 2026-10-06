#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.98.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.97.1,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-06'

CHANGELOG_EN = """## [v2.98.0] — {today}

### Fixed
- ADMIN MENU: the «Team» option (team_members management) showed «Testimonials» — it reused the tm.title key, which belongs to the TESTIMONIALS module (both entries displayed the same label since the team page was added). The page body already had its own team.adminTitle keys; now the menu has its own ad.team key ×8 languages
- Q&A MODERATION PAGE STUCK LOADING FOREVER — a v2.91 double-wrap bug: api.view() already returns the response BODY { data: [...], stats: {...} }, but the client read «r.data.data» (= undefined) → setRows(undefined) → <Loading> forever. Fixed in 3 places (qa_moderation in admin.tsx; category_champions in public.tsx and gamification.tsx — those two silently hid the champions podium since the same bug), all with defensive Array.isArray handling of both shapes
- INVOICE: real «Download PDF» button added — generates a true PDF in the browser with ZERO new dependencies (hand-built PDF 1.4: catalog/page/content-stream/xref, Helvetica/Helvetica-Bold/Courier, WinAnsi encoding, fixed Portuguese fiscal labels, green PAID stamp); in the native app it saves to the device via cordova-plugin-file (same path as chat attachments)
- INVOICE: the print button returned BLANK paper (2 empty pages) — the v2.63 global print rule «body * { visibility: hidden }» applied to EVERY page in print, so any page without a data-print-target printed nothing. Now the blanket hiding only applies when a target is chosen; the student invoice got its own target (student_invoice) with BLACK text on paper (in dark theme white text was invisible on the un-printed dark background), the PAID badge keeps white-on-green via print-color-adjust, and all print buttons (invoice + partner monthly/invoice) clean the target on afterprint so it never stays stuck on the body
- i18n: 4 new keys ×8 languages (ad.team, inv.downloadPdf, inv.downloaded, inv.savedDevice) — audit clean: 2,656 keys, 0 missing; lesson logged: per-language anchors must be UNIQUE inside each dict file (3 languages per file) or insertion duplicates

"""

CHANGELOG_PT = """## [v2.98.0] — {today}

### Corrigido
- MENU ADMIN: a opção «Equipa» (gestão de team_members) mostrava «Depoimentos» — reutilizava a chave tm.title, que é do módulo de TESTEMUNHOS (as duas entradas mostravam o mesmo rótulo desde que a página de equipa foi criada). O corpo da página já tinha as chaves próprias team.adminTitle; agora o menu tem a chave própria ad.team ×8 idiomas
- PÁGINA DE MODERAÇÃO DE DÚVIDAS PRESA A CARREGAR — bug de duplo-embrulho da v2.91: api.view() já devolve o CORPO da resposta { data: [...], stats: {...} }, mas o cliente lia «r.data.data» (= undefined) → setRows(undefined) → <Loading> eterno. Corrigido em 3 sítios (qa_moderation no admin.tsx; category_champions no public.tsx e no gamification.tsx — esses dois escondiam o pódio dos campeões silenciosamente pelo mesmo bug), todos com defesa Array.isArray das duas formas
- FACTURA: botão «Baixar PDF» REAL acrescentado — gera um PDF verdadeiro no próprio navegador com ZERO dependências novas (PDF 1.4 feito à mão: catálogo/página/stream/xref, Helvetica/Helvetica-Bold/Courier, codificação WinAnsi, rótulos fixos em português fiscal, selo PAGO verde); na app nativa grava no dispositivo via cordova-plugin-file (mesmo caminho dos anexos do chat)
- FACTURA: o botão imprimir devolvia papel EM BRANCO (2 páginas vazias) — a regra print global da v2.63 «body * { visibility: hidden }» aplicava-se a TODAS as páginas em impressão, portanto qualquer página sem data-print-target imprimia nada. Agora o esconder-tudo só acontece quando há um alvo escolhido; a factura do estudante ganhou alvo próprio (student_invoice) com texto PRETO no papel (em tema escuro o texto branco ficava invisível sobre o fundo escuro que o navegador não imprime), o selo PAGO mantém branco-sobre-verde via print-color-adjust, e todos os botões de imprimir (factura + mensal/recibo do parceiro) limpam o alvo no afterprint para nunca ficar preso no body
- i18n: 4 chaves novas ×8 idiomas (ad.team, inv.downloadPdf, inv.downloaded, inv.savedDevice) — auditoria limpa: 2 656 chaves, 0 em falta; lição registada: as âncoras por idioma têm de ser ÚNICAS dentro de cada ficheiro de dict (3 idiomas por ficheiro) ou a inserção duplica

"""

ROADMAP_EN = """### v2.98.0 — {today}
- [x] Admin menu: Team option got its own ad.team key (was showing «Testimonials» via tm.title)
- [x] Q&A moderation loads again (v2.91 double-wrap r.data.data fixed ×3, incl. hidden champions podium in public/gamification)
- [x] Invoice: real Download PDF button (zero-dependency PDF 1.4 generator, native app saves to device)
- [x] Invoice prints correctly now (print CSS scoped to data-print-target; black-on-white in dark theme; afterprint cleanup everywhere)

"""

ROADMAP_PT = """### v2.98.0 — {today}
- [x] Menu admin: a opção Equipa tem chave própria ad.team (mostrava «Depoimentos» via tm.title)
- [x] A moderação de dúvidas volta a carregar (duplo-embrulho r.data.data da v2.91 corrigido ×3, incl. pódio dos campeões escondido no public/gamification)
- [x] Factura: botão Baixar PDF real (gerador PDF 1.4 sem dependências; app nativa grava no dispositivo)
- [x] A factura imprime correctamente (CSS print restrito a data-print-target; preto sobre branco em tema escuro; limpeza no afterprint em todos)

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.97.1]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.97.1]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.97.1', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.97.1', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.98.0' in s:
        print(f'SKIP {path} (v2.98.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.98.0' if ok else '\n❌ falhou')
