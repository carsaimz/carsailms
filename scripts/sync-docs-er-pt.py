#!/usr/bin/env python3
# Fix-ups pt: ROADMAP.pt.md (secção EQ em falta + ER + estado), README ×2.
import re, sys

ROOT = '/home/z/my-project'

ROADMAP_PT_EQ = '''### v2.173.0 — 2026-12-07 (Lote EQ — os temas secretos saem, a plataforma veste o novo design institucional «Carsai Academy», a landing torna-se uma página institucional e abre o LABORATÓRIO DE PRÁTICA: editor CodeMirror + terminal Alpine simulado + ferramentas, anunciado no blog, in-app e por e-mail)
- [x] **EQ — temas sazonais removidos**: o motor (`seasonal.ts`), o overlay (neve, chão de neve, vinheta de geada, molduras geladas, decorações Ramadan/Eid), o interruptor de admin, a definição `seasonal_themes` e as três chaves i18n por língua saem da base de código — uma identidade consistente o ano todo
- [x] **EQ — camada de design «Carsai Academy»**: claro = papel académico, escuro = tinta tecnológica, raio 0.75 rem; novas utilidades CSS (`.carsai-display` títulos serifa, `.carsai-eyebrow`, `.carsai-rule`, `.carsai-panel` com fio de gradiente, `.carsai-panel-ink`, `.carsai-blueprint`, `.carsai-halo`, `.carsai-stat-num`, `.carsai-chip`, `.carsai-navlink`); botões/cards/selos/inputs refinados (rounded-lg + semibold + sombra primária em camadas, cards rounded-2xl, selos pílula); o header ganha o fio da marca
- [x] **EQ — landing institucional**: grelha blueprint + halo no herói, kicker institucional, título fluido (`clamp`), banda de estatísticas académica (divisores fio, numerais serifa tabulares), cabeçalhos kicker+regra, painéis «Porquê» numerados, painel CTA tinta com blueprint; espaçamentos fluidos e gaps afinados para telemóvel
- [x] **EQ — o LABORATÓRIO DE PRÁTICA (`/lab`)**: editor CodeMirror 6 (chunk próprio, ~0 custo ao bundle) com pré-visualização sandbox, execução automática, 3 exemplos e exportação .html; terminal Alpine Linux simulado com FS em memória e ~30 comandos (apk e neofetch incluídos); bancada de ferramentas (JSON, regex, Base64, cores, UUID); entradas no menu «Mais» do header, sidebar pública, sidebar do estudante e faixa na página de ferramentas
- [x] **EQ — pipeline de anúncios do produto**: `POST /api/cron/product-announce` (idempotente por versão) publica o post do blog, envia a notificação in-app e faz fan-out de e-mails por língua (`preferences.email_off` respeitado, lotes retomáveis de 250); novo workflow `announce.yml` conduz-o com o CRON_SECRET das envs da Vercel; novo template de e-mail ×8 línguas
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta (n.lab + lab.* ×34 + h.eyebrow ×8 línguas); deep-links 23/23; mail 1289/1289; suítes PDF OK; build OK com CodeMirror verificado no seu chunk

'''

ROADMAP_PT_ER = '''### v2.174.0 — 2026-12-07 (Lote ER — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android: a arquitectura proot do XCoder com os binários no nativeLibraryDir e o rootfs no armazenamento privado, instalação opcional num toque; o modo simulado continua para todos; o anúncio do Laboratório é actualizado no blog + in-app + e-mail; correções de conformidade no texto)
- [x] **ER — o terminal Alpine REAL sai como plugin Capacitor local** (`native/capacitor-alpine-terminal`): binários proot como jniLibs → nativeLibraryDir (o único local executável com targetSdk 29+), rootfs Alpine arm64 (~4 MB, asset) extraído para o armazenamento privado da app por um extractor tar Java sem dependências (ustar + nomes longos GNU + symlinks + anti-traversal), proot com os binds essenciais e `libtalloc.so.2` via symlink no directório de libs; acções status/install/uninstall/start/write/stop, eventos progress/output/exit; DNS + MOTD + boas-vindas escritos na instalação; script de arranque adaptado do XCoder
- [x] **ER — o terminal do Laboratório ganha alternância Simulado ⇄ Real**: na web um cartão de convite (→ /download-app); na app um cartão de instalação num toque com progresso e depois a sessão REAL (output em stream, input por linha com eco local, terminar/limpar/exit, reconexão de sessão); `lab.rt.*` ×17 ×8 línguas
- [x] **ER — patch useLegacyPackaging** para os jniLibs chegarem ao nativeLibraryDir (sem isto o .so fica dentro do APK e o proot não corre)
- [x] **ER — o anúncio é actualizado**: o `product-announce` actualiza o post existente (slug estável) e re-dispara in-app + e-mail com o conteúdo do terminal real (`lb_li4` ×8)
- [x] **ER — conformidade no texto**: «certificado verificável» substitui «certificado reconhecido» nos cartões «Porquê» da home (×8) e a promessa «milhares de estudantes» do CTA torna-se «junte-se aos estudantes que já aprendem aqui» (×8)
- [x] **Qualidade** — tsc 0; eslint limpo; i18n 0 em falta; mail 1289/1289; deep-links 23/23; suítes PDF OK; build OK

'''

p = f'{ROOT}/ROADMAP.pt.md'
src = open(p, encoding='utf-8').read()
if '### v2.174.0' not in src:
    anchor = '### v2.172.0 — 2026-12-06 (Lote EP'
    assert anchor in src
    src = src.replace(anchor, ROADMAP_PT_ER + ROADMAP_PT_EQ + anchor, 1)
if '## 🔜 Estado actual (v2.173.0)' in src:
    src = src.replace('## 🔜 Estado actual (v2.173.0)', '## 🔜 Estado actual (v2.174.0)', 1)
    lote_eq = '> **Lote EQ (v2.173.0'
    assert lote_eq in src
    lote_er = "> **Lote ER (v2.174.0 — o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android pela arquitectura proot do XCoder: binários no nativeLibraryDir, rootfs no armazenamento privado, instalação opcional num toque; alternância Simulado ⇄ Real; anúncio actualizado no blog + in-app + e-mail; correções de conformidade)**\n"
    src = src.replace(lote_eq, lote_er + lote_eq, 1)
open(p, 'w', encoding='utf-8').write(src)
print('ROADMAP.pt.md OK')

# ── README.md ────────────────────────────────────────────────────────────────
README_EN_BULLET = '''- **A REAL Alpine Linux terminal inside the Android app (v2.174)** — the Practice Lab's terminal bench gains a **Real** mode: inside the app, one tap installs a true Alpine Linux (proot, no root, ~4 MB, isolated in the app's private storage — the same architecture as XCoder) and students practice REAL commands (`apk add gcc`, python, node…); the simulated terminal keeps working for everyone in the browser. The Lab announcement refreshes the blog post, the in-app notice and the 8-language email; «certificado verificável» replaces «certificado reconhecido» in the home cards and the «thousands of students» CTA promise became honest copy.
'''
p = f'{ROOT}/README.md'
src = open(p, encoding='utf-8').read()
anchor = '- **The «Carsai Academy» redesign + the PRACTICE LAB (v2.173)**'
assert anchor in src
if 'REAL Alpine Linux terminal inside the Android app (v2.174)' not in src:
    src = src.replace(anchor, README_EN_BULLET + anchor, 1)
src = re.sub(r'version-\d+\.\d+\.\d+-', 'version-2.174.0-', src, count=1)
open(p, 'w', encoding='utf-8').write(src)
print('README.md OK')

# ── README.pt.md ─────────────────────────────────────────────────────────────
PT_174 = '''- **Um terminal Alpine Linux REAL dentro da app Android (v2.174)** — a bancada do terminal do Laboratório ganha o modo **Real**: dentro da app, um toque instala um Alpine Linux verdadeiro (proot, sem root, ~4 MB, isolado no armazenamento privado da app — a mesma arquitectura do XCoder) e os estudantes praticam comandos REAIS (`apk add gcc`, python, node…); o terminal simulado continua a funcionar para todos no navegador. O anúncio do Laboratório actualiza o post do blog, a notificação in-app e o e-mail em 8 línguas; «certificado verificável» substitui «certificado reconhecido» nos cartões da home e a promessa «milhares de estudantes» do CTA tornou-se um texto honesto.
'''
PT_173 = '''- **O redesign «Carsai Academy» + o LABORATÓRIO DE PRÁTICA (v2.173)** — a plataforma cresce uma identidade institucional única: paletas papel-académico claro / tinta-tecnológica escura, títulos serifa de display, grelhas blueprint e halos da marca, painéis premium com fio de gradiente, botões/cards/selos/inputs refinados e ritmo responsivo fluido de 320 px ao 4K; a landing torna-se uma página institucional; os temas sazonais secretos reformaram-se em favor de uma identidade consistente o ano todo. E os estudantes ganham um **Laboratório de prática** (`/lab`): editor de código CodeMirror 6 com pré-visualização ao vivo no seu chunk próprio (custo zero ao bundle principal), terminal Alpine Linux simulado com FS em memória e ~30 comandos (apk incluído) e ferramentas do dia-a-dia (JSON, regex, Base64, cores, UUID) — anunciado no blog, in-app e por e-mail em 8 línguas pela nova pipeline idempotente de novidades do produto.
'''
p = f'{ROOT}/README.pt.md'
src = open(p, encoding='utf-8').read()
old_seasonal = '- **Um tema de Natal que finalmente parece inverno (v2.170–v2.172)**'
if 'terminal Alpine Linux REAL dentro da app Android (v2.174)' not in src:
    assert old_seasonal in src
    src = src.replace(old_seasonal, PT_174 + PT_173 + old_seasonal, 1)
# o bullet v2.169 pt ainda anuncia os temas sazonais — enxugar a frase final
old_tail = 'E a plataforma passou a vestir **temas sazonais secretos** sozinha: dezembro traz neve em três camadas e molduras geladas nos cards e botões, o dia 1 de janeiro traz confetti, o Ramadan e os dois Eid trazem estrelas, crescente e lanternas — 100% CSS, reduced-motion respeitado, interruptor nas Definições.'
if old_tail in src:
    src = src.replace(old_tail, '', 1)
src = re.sub(r'version-\d+\.\d+\.\d+-', 'version-2.174.0-', src, count=1)
open(p, 'w', encoding='utf-8').write(src)
print('README.pt.md OK')
print('FIXUPS OK')
