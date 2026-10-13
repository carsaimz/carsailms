#!/usr/bin/env python3
# v2.115.1 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.115.1] — 2026-10-13

### Limpeza — descargas SÓ por GitHub Releases
- **Caminho legado base64 REMOVIDO DO CÓDIGO** (dono: «precisamos tirar para que só use releases») — a v2.115 já tinha purgado as ~480 MB de partes `app_*_part_*` de `site_settings` (confirmado no ar: `/api/settings` devolve 1.444 bytes / 65 chaves / zero partes; maior valor restante: 34 caracteres); agora o código do caminho antigo também saiu:
  - `/download-app` — removidos `fetchPart`, `b64ToBytes`, o estado de progresso por partes e o ramo que montava o ficheiro no browser; o clique abre `/api/app-download` (descarga nativa em streaming). A BD passa a ser consultada SÓ para a meta (versão/tamanho nos cartões, ~2 KB/tipo).
  - `/api/app-download` — sem meta completa (tipo nunca publicado no fluxo novo) devolve **404 claro** («nenhuma versão publicada para este tipo») em vez do 302 para a página legada.
  - Mantêm-se as defesas: auto-limpeza das partes na `/api/app-release-upload` a cada publicação e guarda 600 KB em todas as escritas de `site_settings` (413).
- **Sem repo extra nem token no cliente** — os 6 tipos (APK release + beta, Setup.exe + Portable, AppImage + .deb) continuam a descarregar dos GitHub Release Assets do repo principal; repo privado servido em streaming pelo servidor com o token guardado na própria plataforma (`github_asset_token`, lista SENSITIVE; env `GITHUB_TOKEN` como alternativa).

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; i18n 2.724 usadas / 0 em falta (sem chaves novas — página de descarga usa strings inline ×8); streaming do APK verificado (200, content-disposition correcto). Sem schema novo.

"""
ROADMAP = """### v2.115.1 — 2026-10-13
- **Feito** — caminho legado base64 das descargas REMOVIDO do código: as descargas usam EXCLUSIVAMENTE os GitHub Release Assets via `/api/app-download` (streaming com token do servidor; tipo não publicado → 404); `site_settings` fica só com metas (~2 KB/tipo) — a purga dos ~480 MB foi confirmada na v2.115 (1.444 bytes / 65 chaves).
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.115.1]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.115.1' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.115.0 — 2026-10-11', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
