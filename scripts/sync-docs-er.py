#!/usr/bin/env python3
# Docs sync v2.174.0 (Lote ER): CHANGELOG ×2, ROADMAP ×2, README ×2.
import re, sys

ROOT = '/home/z/my-project'

CHANGELOG_EN = '''## [v2.174.0] — 2026-12-07

*Lote ER: the Lab gains a REAL Alpine Linux terminal inside the Android app — the XCoder proot architecture (binaries in the nativeLibraryDir, private-storage rootfs, optional one-tap install), the simulated mode stays for everyone on every device; the Lab announcement refreshes blog + in-app + email; compliance copy fixes*

### Added

- **android: the REAL Alpine Linux terminal — a local Capacitor plugin (`carsai-capacitor-alpine-terminal`).** The same architecture as XCoder (`carsaimz/xcoder`), proven in production: the proot binaries travel as jniLibs (`libproot-xed.so` main binary + `libproot.so`/`libproot32.so` static loaders + `libtalloc.so`), so Android extracts them into the **nativeLibraryDir** — the only place an app targeting SDK 29+ may execute code; the Alpine rootfs (arm64, ~4 MB tar.gz asset) is extracted into the app's **PRIVATE storage** by a dependency-free Java tar extractor (ustar + GNU long names + symlinks via `Os.symlink` + path-traversal hardening); **proot** (ptrace, no root) links the rootfs with the essential binds (/dev, /proc, /sys, home → app storage, /dev/shm) and `libtalloc.so.2` resolves through a symlink into the native library dir (SELinux evaluates the REAL file, which lives in the lib dir). Plugin actions: `status` / `install` / `uninstall` / `start` / `write` / `stop`; events: `progress` (install stages), `output` (streamed UTF-8 with partial-char buffering), `exit` (code). DNS (1.1.1.1 + Google), MOTD, welcome file and linkerconfig are written at install; the guest boot script (adapted from XCoder's, without axs/bash) sets PATH/HOME/TERM and hands over to an interactive `/bin/sh`.
- **lab: the Terminal bench gains a mode switch — Simulado ⇄ Real.** Inside the app the terminal shows three states: on the web, an invitation card with a «Get the Android app» CTA (→ /download-app); not installed, a one-tap INSTALL card with a progress bar (copy → extract → configure → libs) and the device arch; installed, the REAL session — streamed output with auto-scroll, line input with local echo, stop and clear buttons, «exit» support, and reconnection to a live session via `status()`. On the browser only the simulated mode exists, as before. New i18n `lab.rt.*` ×17 across the 8 languages.
- **android: jniLibs extraction patch.** `cap-android-patch.mjs` now injects `packagingOptions { jniLibs { useLegacyPackaging = true } }` into the app build.gradle — without it the .so files stay inside the APK and `nativeLibraryDir` receives nothing, which would make proot unexecutable.

### Changed

- **blog/email: the Lab announcement grows the real terminal.** `product-announce` now UPDATES the existing post (stable slug) when the version changes — v2.174.0 re-fires all three channels: a new «Terminal Alpine Linux REAL — dentro da app» content section on the blog, a new in-app message, and a new email bullet (`lb_li4`, ×8 languages) announcing the real terminal with one-tap install.
- **i18n: compliance copy fixes.** «Certificado reconhecido» becomes «Certificado verificável» (`h.why2t` ×8 languages) and the «milhares de estudantes» promise becomes the honest «join the students already learning here» (`h.ctaSub` ×8) — aligned with the Terms and the v2.168 truth-in-numbers pass.

### Quality

- tsc 0; eslint clean on every touched file; i18n audit 0 missing (`lab.rt.*` ×17 ×8 languages); mail templates 1289/1289 checks (the new `lb_li4` included); deep-links 23/23; PDF suites OK; production build OK with the Lab still in its own lazy chunk and the native plugin isolated from the web bundle.
'''

CHANGELOG_PT = '''## [v2.174.0] — 2026-12-07

*Lote ER: o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android — a arquitectura proot do XCoder (binários no nativeLibraryDir, rootfs no armazenamento privado, instalação opcional num toque), o modo simulado continua para todos em qualquer dispositivo; o anúncio do Laboratório é actualizado no blog + in-app + e-mail; correções de conformidade no texto*

### Added

- **android: o terminal Alpine Linux REAL — plugin Capacitor local (`carsai-capacitor-alpine-terminal`).** A mesma arquitectura do XCoder (`carsaimz/xcoder`), provada em produção: os binários proot viajam como jniLibs (`libproot-xed.so` principal + carregadores estáticos `libproot.so`/`libproot32.so` + `libtalloc.so`), por isso o Android extrai-os para o **nativeLibraryDir** — o único sítio onde uma app com targetSdk 29+ pode executar código; o rootfs Alpine (arm64, ~4 MB, asset tar.gz) é extraído para o **armazenamento PRIVADO** da app por um extractor tar em Java sem dependências (ustar + nomes longos GNU + symlinks via `Os.symlink` + saneamento anti path-traversal); o **proot** (ptrace, sem root) liga o rootfs com os binds essenciais (/dev, /proc, /sys, home → armazenamento da app, /dev/shm) e o `libtalloc.so.2` resolve-se por um symlink no directório de bibliotecas (o SELinux avalia o ficheiro REAL, que vive lá). Acções do plugin: `status` / `install` / `uninstall` / `start` / `write` / `stop`; eventos: `progress` (fases da instalação), `output` (stream UTF-8 com buffer de caracteres parciais), `exit` (código). DNS (1.1.1.1 + Google), MOTD, ficheiro de boas-vindas e linkerconfig escritos na instalação; o script de arranque do convidado (adaptado do XCoder, sem axs/bash) define PATH/HOME/TERM e passa a um `/bin/sh` interactivo.
- **lab: a bancada do terminal ganha alternância de modo — Simulado ⇄ Real.** Dentro da app o terminal mostra três estados: na web, um cartão de convite com «Obter a app Android» (→ /download-app); não instalado, um cartão de INSTALAÇÃO num toque com barra de progresso (copy → extract → configure → libs) e a arquitectura do dispositivo; instalado, a sessão REAL — output em stream com auto-scroll, input por linha com eco local, botões terminar/limpar, suporte a «exit» e reconexão a uma sessão activa via `status()`. No navegador só existe o modo simulado, como antes. Novas chaves i18n `lab.rt.*` ×17 nas 8 línguas.
- **android: patch de extracção de jniLibs.** O `cap-android-patch.mjs` injecta agora `packagingOptions { jniLibs { useLegacyPackaging = true } }` no build.gradle da app — sem isto os .so ficam DENTRO do APK e o nativeLibraryDir não recebe nada, tornando o proot inexequível.

### Changed

- **blog/email: o anúncio do Laboratório cresce com o terminal real.** O `product-announce` agora ACTUALIZA o post existente (slug estável) quando a versão muda — a v2.174.0 re-dispara os três canais: nova secção «Terminal Alpine Linux REAL — dentro da app» no blog, nova mensagem in-app e novo ponto de e-mail (`lb_li4`, ×8 línguas) a anunciar o terminal real com instalação num toque.
- **i18n: correções de conformidade no texto.** «Certificado reconhecido» passa a «Certificado verificável» (`h.why2t` ×8 línguas) e a promessa «milhares de estudantes» torna-se o honesto «junte-se aos estudantes que já aprendem aqui» (`h.ctaSub` ×8) — alinhado com os Termos e com a passagem «números verdadeiros» da v2.168.

### Quality

- tsc 0; eslint limpo em todos os ficheiros tocados; auditoria i18n 0 em falta (`lab.rt.*` ×17 ×8 línguas); templates de e-mail 1289/1289 (incluindo o novo `lb_li4`); deep-links 23/23; suítes PDF OK; build de produção OK com o Laboratório no seu chunk próprio e o plugin nativo isolado do bundle web.
'''

def add_changelog(path, block):
    src = open(path, encoding='utf-8').read()
    if '## [v2.174.0]' in src:
        print(f'{path}: v2.174.0 já presente — salto')
        return
    anchor = '## [Unreleased]'
    assert anchor in src, path
    src = src.replace(anchor, anchor + '\n\n' + block.rstrip() + '\n', 1)
    open(path, 'w', encoding='utf-8').write(src)
    print(f'{path}: changelog v2.174.0 inserido')

ROADMAP_EN = '''### v2.174.0 — 2026-12-07 (Lote ER — the Lab gains a REAL Alpine Linux terminal inside the Android app: XCoder's proot architecture with the binaries in the nativeLibraryDir and the rootfs in private storage, optional one-tap install; the simulated mode stays for everyone; the Lab announcement refreshes blog + in-app + email; compliance copy fixes)
- [x] **ER — the REAL Alpine terminal ships as a local Capacitor plugin** (`native/capacitor-alpine-terminal`): proot binaries as jniLibs → nativeLibraryDir (the only executable location at targetSdk 29+), Alpine arm64 rootfs (~4 MB asset) extracted to the app's private storage by a dependency-free Java tar extractor (ustar + GNU long names + symlinks + anti-traversal), proot with the essential binds and `libtalloc.so.2` via symlink into the lib dir; actions status/install/uninstall/start/write/stop, events progress/output/exit; DNS + MOTD + welcome written at install; boot script adapted from XCoder
- [x] **ER — the Lab terminal gains a Simulado ⇄ Real switch**: web shows an invitation card (→ /download-app); in-app shows a one-tap install card with progress and then the REAL session (streamed output, line input with local echo, stop/clear/exit, session reconnection); `lab.rt.*` ×17 ×8 languages
- [x] **ER — useLegacyPackaging patch** so the jniLibs land in the nativeLibraryDir (without it the .so stays inside the APK and proot cannot run)
- [x] **ER — the announcement refreshes**: `product-announce` updates the existing post (stable slug) and re-fires in-app + email with the real-terminal content (`lb_li4` ×8)
- [x] **ER — compliance copy**: «certificado verificável» replaces «certificado reconhecido» in the home «Why» cards (×8) and the «milhares de estudantes» CTA promise becomes «join the students already learning here» (×8)
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; mail 1289/1289; deep-links 23/23; PDF suites OK; build OK

'''

def add_roadmap(path, block_en, state_from, state_to, lote_line):
    src = open(path, encoding='utf-8').read()
    if '### v2.174.0' in src:
        print(f'{path}: roadmap v2.174.0 já presente — salto')
        return
    anchor = state_from
    assert anchor in src, f'{path}: {anchor} ausente'
    src = src.replace(anchor, block_en.rstrip() + '\n' + state_to, 1)
    # lote line no bloco «Current state»
    src = src.replace(state_to, state_to + '\n' + lote_line, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print(f'{path}: roadmap v2.174.0 inserido')

README_EN_BULLET = '''- **A REAL Alpine Linux terminal inside the Android app (v2.174)** — the Practice Lab's terminal bench gains a **Real** mode: inside the app, one tap installs a true Alpine Linux (proot, no root, ~4 MB, isolated in the app's private storage — the same architecture as XCoder) and students practice REAL commands (`apk add gcc`, python, node…); the simulated terminal keeps working for everyone in the browser. The Lab announcement refreshes the blog post, the in-app notice and the 8-language email; «certificado verificável» replaces «certificado reconhecido» in the home cards and the «thousands of students» CTA promise became honest copy.
'''

def add_readme_bullet(path, bullet, after_marker):
    src = open(path, encoding='utf-8').read()
    if 'REAL Alpine Linux terminal inside the Android app (v2.174)' in src or 'terminal Alpine REAL dentro da app Android (v2.174)' in src:
        print(f'{path}: bullet v2.174 já presente — salto')
        return
    assert after_marker in src, f'{path}: âncora {after_marker[:40]} ausente'
    src = src.replace(after_marker, bullet + after_marker, 1)
    # badge de versão
    src = re.sub(r'version-\d+\.\d+\.\d+-', 'version-2.174.0-', src, count=1)
    open(path, 'w', encoding='utf-8').write(src)
    print(f'{path}: bullet + badge 2.174.0')

add_changelog(f'{ROOT}/CHANGELOG.md', CHANGELOG_EN)
add_changelog(f'{ROOT}/CHANGELOG.pt.md', CHANGELOG_PT)

ROADMAP_PT = '''### v2.174.0 — 2026-12-07 (Lote ER — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android: a arquitectura proot do XCoder com os binários no nativeLibraryDir e o rootfs no armazenamento privado, instalação opcional num toque; o modo simulado continua para todos; o anúncio do Laboratório é actualizado no blog + in-app + e-mail; correções de conformidade no texto)
- [x] **ER — o terminal Alpine REAL sai como plugin Capacitor local** (`native/capacitor-alpine-terminal`): binários proot como jniLibs → nativeLibraryDir (o único local executável com targetSdk 29+), rootfs Alpine arm64 (~4 MB, asset) extraído para o armazenamento privado da app por um extractor tar Java sem dependências (ustar + nomes longos GNU + symlinks + anti-traversal), proot com os binds essenciais e `libtalloc.so.2` via symlink no directório de libs; acções status/install/uninstall/start/write/stop, eventos progress/output/exit; DNS + MOTD + boas-vindas escritos na instalação; script de arranque adaptado do XCoder
- [x] **ER — o terminal do Laboratório ganha alternância Simulado ⇄ Real**: na web um cartão de convite (→ /download-app); na app um cartão de instalação num toque com progresso e depois a sessão REAL (output em stream, input por linha com eco local, terminar/limpar/exit, reconexão de sessão); `lab.rt.*` ×17 ×8 línguas
- [x] **ER — patch useLegacyPackaging** para os jniLibs chegarem ao nativeLibraryDir (sem isto o .so fica dentro do APK e o proot não corre)
- [x] **ER — o anúncio é actualizado**: o `product-announce` actualiza o post existente (slug estável) e re-dispara in-app + e-mail com o conteúdo do terminal real (`lb_li4` ×8)
- [x] **ER — conformidade no texto**: «certificado verificável» substitui «certificado reconhecido» nos cartões «Porquê» da home (×8) e a promessa «milhares de estudantes» do CTA torna-se «junte-se aos estudantes que já aprendem aqui» (×8)
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; mail 1289/1289; deep-links 23/23; suítes PDF OK; build OK

'''
add_roadmap(f'{ROOT}/ROADMAP.md',
    ROADMAP_EN,
    '### v2.173.0 — 2026-12-07 (Lote EQ',
    '## 🔜 Current state (v2.174.0) — 🧪 TESTING PHASE',
    '> **Lote ER (v2.174.0 — the Lab gains a REAL Alpine Linux terminal inside the Android app via XCoder\'s proot architecture: binaries in the nativeLibraryDir, rootfs in private storage, one-tap optional install; Simulado ⇄ Real switch; announcement refreshed on blog + in-app + email; compliance copy fixes)**')
add_roadmap(f'{ROOT}/ROADMAP.pt.md',
    ROADMAP_PT,
    '### v2.173.0 — 2026-12-07 (Lote EQ',
    '## 🔜 Estado actual (v2.174.0) — 🧪 FASE DE TESTES',
    '> **Lote ER (v2.174.0 — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android pela arquitectura proot do XCoder: binários no nativeLibraryDir, rootfs no armazenamento privado, instalação opcional num toque; alternância Simulado ⇄ Real; anúncio actualizado no blog + in-app + e-mail; correções de conformidade)**')

README_PT_BULLET = '''- **Um terminal Alpine Linux REAL dentro da app Android (v2.174)** — a bancada do terminal do Laboratório ganha o modo **Real**: dentro da app, um toque instala um Alpine Linux verdadeiro (proot, sem root, ~4 MB, isolado no armazenamento privado da app — a mesma arquitectura do XCoder) e os estudantes praticam comandos REAIS (`apk add gcc`, python, node…); o terminal simulado continua a funcionar para todos no navegador. O anúncio do Laboratório actualiza o post do blog, a notificação in-app e o e-mail em 8 línguas; «certificado verificável» substitui «certificado reconhecido» nos cartões da home e a promessa «milhares de estudantes» do CTA tornou-se um texto honesto.
'''
add_readme_bullet(f'{ROOT}/README.md', README_EN_BULLET,
    '- **The «Carsai Academy» redesign + the PRACTICE LAB (v2.173)**')
add_readme_bullet(f'{ROOT}/README.pt.md', README_PT_BULLET,
    '- **O redesign «Carsai Academy» + o LABORATÓRIO DE PRÁTICA (v2.173)**')
print('DOCS OK')
