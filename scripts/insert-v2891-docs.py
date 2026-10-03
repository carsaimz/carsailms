#!/usr/bin/env python3
# v2.89.1 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.89.0])
# e no ROADMAP (.md/.pt.md, âncora ### v2.89.0). Idempotente.
# NOTA: usar .replace('{today}', TODAY) — .format() rebenta com {3} literal.
import sys

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.89.1' in s:
        print(f'SKIP {path} (v2.89.1 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.89.1] — {today}

### Maintenance — ROADMAP truth-up + the last APK gap closed (no app code changed)
- **Audit of the two "pending" ROADMAP items against PRODUCTION: both were already delivered** — they had been carried forward release after release by the docs scripts. (1) The ad «Reportar» button + denúncias management page shipped in v2.61–v2.63 (table `ad_reports`, reasons, admin section with filters + deactivate/delete/dismiss + partner notification) and its visibility bug was fixed in v2.84.0 (dialog z-index + always-visible section); (2) Linux desktop packaging shipped in v2.84.0 — the `desktop-build` workflow has a full Linux job and the releases v2.87.2, v2.88.0 and v2.89.0 ALL carry `CarsaiLMS-x86_64.AppImage` (103 MB) + `CarsaiLMS-amd64.deb` (71 MB), verified via the GitHub API. Both items are now marked done in the ROADMAP.
- **APK/AAB reruns 2.47–2.86.1: the backlog was already complete** — an audit of all 43 releases shows every tag from v2.40 onward has its APK, EXCEPT **v2.84.0** (the storage-incident victim: the builds SUCCEEDED but the uploads failed, so the release has zero assets). A re-run of both workflows (android-build + desktop-build) for v2.84.0 was triggered **via the API — no push needed** (run attempt 2); when it completes, the v2.84.0 release gains its APK/AAB + exe + AppImage/deb. v2.39.0 and v2.1.0 predate the APK-by-release policy and stay as they are.
- No application code, schema or i18n changes in this version — documentation/version maintenance only.

""".replace('{today}', TODAY)

CL_PT = """## [v2.89.1] — {today}

### Manutenção — verdade no ROADMAP + última falha de APK fechada (sem código novo na app)
- **Auditoria dos dois itens «pendentes» do ROADMAP contra a PRODUÇÃO: ambos já estavam entregues** — vinham a ser arrastados de versão em versão pelos scripts de docs. (1) O botão «Reportar» do anúncio + a página de denúncias saíram na v2.61–v2.63 (tabela `ad_reports`, motivos, secção admin com filtros + desactivar/apagar/ignorar + notificação ao parceiro) e o bug de visibilidade foi corrigido na v2.84.0 (z-index do diálogo + secção sempre visível); (2) o empacotamento desktop Linux saiu na v2.84.0 — o workflow `desktop-build` tem um job Linux completo e as releases v2.87.2, v2.88.0 e v2.89.0 TODAS trazem `CarsaiLMS-x86_64.AppImage` (103 MB) + `CarsaiLMS-amd64.deb` (71 MB), verificado pela API do GitHub. Os dois itens ficam marcados como feitos no ROADMAP.
- **Reruns de APK/AAB 2.47–2.86.1: a lista já estava cumprida** — a auditoria às 43 releases mostra que toda a tag desde a v2.40 tem o seu APK, EXCETO a **v2.84.0** (a vítima do incidente de storage: os builds EXISTIRAM mas os uploads falharam, e a release ficou sem ficheiros). Um re-run dos dois workflows (android-build + desktop-build) para a v2.84.0 foi disparado **pela API — sem precisar de push** (attempt 2); quando terminar, a release v2.84.0 ganha o APK/AAB + exe + AppImage/deb. A v2.39.0 e a v2.1.0 são anteriores à política de APK por release e ficam como estão.
- Sem alterações de código, schema ou i18n nesta versão — apenas manutenção de documentação/versão.

""".replace('{today}', TODAY)

RM_EN = """### v2.89.1 — 2026-10-03
- [x] ROADMAP truth-up: "Reportar" + denúncias page (shipped v2.61–v2.63, visibility fix v2.84.0) and Linux AppImage/deb (shipped v2.84.0) were ALREADY in production — verified via GitHub releases API; marked done
- [x] APK/AAB reruns 2.47–2.86.1 closed: all 43 releases audited — every tag ≥ v2.40 has APK except v2.84.0 (storage incident) → re-run triggered via API (no push)
- [ ] Test the re-run result: v2.84.0 release must gain APK/AAB + exe + AppImage/deb when attempt 2 finishes

""".replace('{today}', TODAY)

RM_PT = """### v2.89.1 — 2026-10-03
- [x] Verdade no ROADMAP: «Reportar» + denúncias (entregue v2.61–v2.63, correcção de visibilidade v2.84.0) e AppImage/deb Linux (entregue v2.84.0) JÁ estavam em produção — verificado pela API de releases do GitHub; marcados como feitos
- [x] Reruns de APK/AAB 2.47–2.86.1 encerrados: 43 releases auditadas — toda a tag ≥ v2.40 tem APK excepto v2.84.0 (incidente de storage) → re-run disparado pela API (sem push)
- [ ] Confirmar o resultado do re-run: a release v2.84.0 deve ganhar APK/AAB + exe + AppImage/deb quando o attempt 2 terminar

""".replace('{today}', TODAY)

insert_before('CHANGELOG.md',    '## [v2.89.0]', CL_EN, '## [v2.89.0]')
insert_before('CHANGELOG.pt.md', '## [v2.89.0]', CL_PT, '## [v2.89.0]')
insert_before('ROADMAP.md',      '### v2.89.0',  RM_EN, '### v2.89.0')
insert_before('ROADMAP.pt.md',   '### v2.89.0',  RM_PT, '### v2.89.0')

sys.exit(0 if OK else 1)
