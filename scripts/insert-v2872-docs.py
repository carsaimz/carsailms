#!/usr/bin/env python3
# v2.87.2 — insere entradas no CHANGELOG (.md/.pt.md, âncora ## [v2.87.1])
# e no ROADMAP (.md/.pt.md, âncora ### v2.87.1). Idempotente.
import sys

OK = True

def insert_before(path, anchor, block, label):
    global OK
    try:
        s = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        print(f'SKIP {path} (não existe)'); return
    if 'v2.87.2' in s:
        print(f'SKIP {path} (v2.87.2 já presente)'); return
    if anchor not in s:
        print(f'ERRO {path}: âncora «{label}» não encontrada'); OK = False; return
    s = s.replace(anchor, block + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} (+{len(block.splitlines())} linhas)')

TODAY = '2026-10-03'

CL_EN = """## [v2.87.2] — {today}

### Fixed (Android shell)
- **Splash screen showed the Capacitor logo instead of the Carsai brand** — the Capacitor 7 Android template ships `splash.png` in 11 drawable variants (`drawable/`, `drawable-land-mdpi…xxxhdpi/`, `drawable-port-mdpi…xxxhdpi/`) and Android ALWAYS picks the most specific qualifier — on a phone held in portrait that is `drawable-port-*/`, so replacing only `drawable/splash.png` (v2.87.0) left the stock Capacitor splash on screen. The patch now overwrites ALL variants (validated locally: 11/11 hashes equal to the brand 2732×2732 splash, launcher icons 5/5 densities + adaptive foreground/background already brand).
- **Sidebar drawer went under the status bar** — the header already honoured `env(safe-area-inset-top)`, but both off-canvas sidebars (public right drawer and admin/mobile left drawer) did not, so their first rows were drawn behind the translucent status bar on edge-to-edge Android. Both now add `pt-[env(safe-area-inset-top)]` + `pb-[env(safe-area-inset-bottom)]`; the admin drawer's close button moves down accordingly (`top-[calc(env(safe-area-inset-top)+12px)]`). No visual change on desktop browsers (insets are 0).

""".format(today=TODAY)

CL_PT = """## [v2.87.2] — {today}

### Corrigido (shell Android)
- **Splash mostrava o logo do Capacitor em vez da marca Carsai** — o template Android do Capacitor 7 traz `splash.png` em 11 variantes (`drawable/`, `drawable-land-mdpi…xxxhdpi/`, `drawable-port-mdpi…xxxhdpi/`) e o Android escolhe SEMPRE o qualificador mais específico — com o telemóvel em retrato é `drawable-port-*/`, por isso substituir só `drawable/splash.png` (v2.87.0) deixava o splash original do Capacitor no ecrã. O patch agora sobrescreve TODAS as variantes (validado localmente: 11/11 hashes iguais ao splash da marca 2732×2732; ícones launcher 5/5 densidades + adaptativo foreground/background já da marca).
- **Sidebar entrava por baixo da status bar** — o header já respeitava `env(safe-area-inset-top)`, mas as duas sidebars off-canvas (pública à direita e admin/mobile à esquerda) não, e as suas primeiras linhas ficavam atrás da status bar translúcida no Android edge-to-edge. Ambas ganham `pt-[env(safe-area-inset-top)]` + `pb-[env(safe-area-inset-bottom)]`; o botão de fechar da sidebar do admin desce em conformidade (`top-[calc(env(safe-area-inset-top)+12px)]`). Sem alteração visual em browsers de desktop (insets = 0).

""".format(today=TODAY)

RM_EN = """### v2.87.2 — 2026-10-03
- [x] Android splash: brand image in ALL 11 drawable variants (was: Capacitor logo on portrait devices)
- [x] Android edge-to-edge: sidebar drawers respect status bar/navigation bar insets (public + admin)
- [ ] Linux desktop packaging (Electron AppImage/deb) — pending
- [ ] Announcement "Reportar" button + denúncias management page — pending

"""

RM_PT = """### v2.87.2 — 2026-10-03
- [x] Splash Android: imagem da marca nas 11 variantes drawable (antes: logo do Capacitor em retrato)
- [x] Android edge-to-edge: sidebars respeitam os insets da status bar/barra de navegação (pública + admin)
- [ ] Empacotamento desktop Linux (Electron AppImage/deb) — pendente
- [ ] Botão "Reportar" nos anúncios + página de gestão de denúncias — pendente

"""

insert_before('CHANGELOG.md',    '## [v2.87.1]', CL_EN, '## [v2.87.1]')
insert_before('CHANGELOG.pt.md', '## [v2.87.1]', CL_PT, '## [v2.87.1]')
insert_before('ROADMAP.md',      '### v2.87.1',  RM_EN, '### v2.87.1')
insert_before('ROADMAP.pt.md',   '### v2.87.1',  RM_PT, '### v2.87.1')

sys.exit(0 if OK else 1)
