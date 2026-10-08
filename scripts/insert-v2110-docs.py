#!/usr/bin/env python3
# v2.110.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.110.0] — 2026-10-08

### Correcções & ajustes do dono
- **PÁGINA DE DESCARGA COM BOTÕES CATEGORIZADOS (Android, Windows e Linux)** (dono: «deve ter todos app com botões categorizados (Android, Windows e Linux) com versão release apenas (Android)») — a página `/download-app` foi redesenhada com 3 cartões (Android 🤖 APK, Windows 🪟 Setup.exe, Linux 🐧 AppImage), cada um com versão, tamanho, botão próprio e progresso por partes; a descarga automática ao abrir segue o sistema do visitante (Android recebe o APK release — fluxo do verificador de actualizações mantido). Ícones SVG próprios (emoji de plataformas não renderiza em Android/Windows); textos ×8 idiomas inline (pt/en/es/fr/de/sw/ar/zh, RTL em árabe).
- **ANDROID: BUILD RELEASE ASSINADO REPARADO** — o workflow nunca passava `CARSAI_SIGNING=1` ao patch, a signingConfig não era injetada, o `assembleRelease` produzia `app-release-unsigned.apk` e o `cp` de `app-release.apk` falhava («No such file or directory»), saltando Attach + Publish do APK. Agora: `CARSAI_SIGNING=1` quando os segredos do keystore existem + passo robusto que mostra o conteúdo do diretório e falha com mensagem clara se o APK assinado não for produzido (nunca publicar unsigned). O passo de publicação dá preferência ao `-release.apk` (só cai para debug se não houver release).
- **WINDOWS E LINUX PUBLICADOS NA PLATAFORMA** — o workflow `desktop-build` passou a correr em TODO push para main (além de tags), anexa os instaladores à release E publica na própria plataforma: Windows publica o `Setup.exe` (partes base64 em `app_desktop_win_meta`/`app_desktop_win_part_N`), Linux publica o `AppImage` (`app_desktop_lin_meta`/`app_desktop_lin_part_N`) — o repo é privado, o asset da release não abre sem login. `/api/app-release-upload` generalizada com `kind` (android/windows/linux, cap 90 partes, limpeza de órfãos alargada); `/api/app-version` devolve também `windows` e `linux`.
- **ANIMAÇÕES SEMPRE VISÍVEIS + NOVAS ENTRADAS/SAÍDAS** (dono: «Quando não vejo animações sequer. Deveria ter animações suaves de entrada e saída (escrever, apagar, surgir, pular, girar, etc.) nas páginas públicas e partes estáticas») — causa raiz: o Android do dono reporta `prefers-reduced-motion: reduce` e TODAS as animações estavam desligadas nesse caso. Removidos os guards de reduced-motion das animações da marca (entrada de página, reveal ao rolar, flutuação, parallax, marquee, cosmetics) — correm SEMPRE, só transform+opacity na GPU. NOVAS animações: SURGIR escalonado (carsai-pop) nos ícones e estrelinhas do herói; PULO periódico (carsai-float-hop) em 3 ícones; GIRO lento (carsai-spin) nos círculos concêntricos e numa estrelinha; MÁQUINA DE ESCREVER no texto destacado do herói (escreve/apaga ciclicamente a frase do título + palavras novas ×8 idiomas — nova chave `h.hlWords`) com cursor a piscar; a dança de FONTE a cada ⅓ s (v2.109) mantém-se durante a pausa da frase.
- **CI: cota de artefactos nunca mais falha o run** — upload-artifact com `continue-on-error` (artefactos são descartáveis; as releases guardam os ficheiros) + limpeza 24 h → 6 h e retenção 7 → 3 dias; `res/cap` + `res/android` (fontes dos ícones/splash da marca usados a cada build) restaurados na v2.109 e o patch do Android fica à prova de fontes em falta (mantém o ícone stock + aviso, em vez de quebrar o AAPT).

### Verificação
- tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.686 usadas, 0 em falta (varredura completa ×8). Android + desktop builds disparam em TODO push. Sem schema novo.

"""

ROADMAP_ENTRY_EN = """### v2.110.0 — 2026-10-08
- **Feito** — página de descarga com botões categorizados Android/Windows/Linux (release apenas no Android; auto-descarga pelo sistema do visitante; ×8 idiomas); build release do Android assinado de facto (CARSAI_SIGNING + cp robusto — fim do «cp: cannot stat»); Windows (Setup.exe) e Linux (AppImage) publicados na plataforma a cada push (partes base64 ×kind) e expostos em /api/app-version; animações SEMPRE visíveis (guards reduced-motion removidos — o Android do dono reportava reduce) + novas entradas/saídas: surgir, pular, girar e máquina de escrever (escrever/apagar) no texto destacado com fonte a mudar a cada ⅓ s na pausa.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = ROADMAP_ENTRY_EN

def insert_top(text: str, block: str) -> str:
    return block + text if block not in text else text

def insert_before(text: str, anchor: str, block: str) -> str:
    if block in text:
        return text
    i = text.find(anchor)
    if i < 0:
        raise SystemExit(f'âncora não encontrada: {anchor!r}')
    return text[:i] + block + text[i:]

changed = 0

# CHANGELOG ×2 — nova entrada no TOPO
for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '## [v2.110.0]' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_top(t, CHANGELOG_ENTRY), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

# ROADMAP ×2 — secção nova antes da v2.109.0
for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '### v2.110.0' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_before(t, '### v2.109.0 — 2026-10-08', entry), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

print(f'\n{changed}/4 ficheiros actualizados')
