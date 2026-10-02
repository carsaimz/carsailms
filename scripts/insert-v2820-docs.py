#!/usr/bin/env python3
# v2.82.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.81.1. Idempotente (SKIP se já existir).
# Padrão dos insert-v28xx-docs.py (python head-insert, nunca sed).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.82.0] — 2026-10-02

### Adicionado / Alterado — clique direto no tema, Configurações nas áreas autenticadas e ambientes com identidade própria
- pedido do dono: **"Ao clicar no ícone de tema, ao invés de vir opção de personalização, deve abrir diretamente layout"** — o botão sol/lua do cabeçalho (site público e áreas autenticadas) deixou de ter dropdown e abre IMEDIATAMENTE a tela «Personalizar aparência» (modo, 38 ambientes, destaque, fontes)
- pedido do dono: **"não há página de configurações nas áreas autenticadas (além de administrativa)"** — nova página **«Configurações»** para estudante, formador e parceiro (`student/settings`, `instructor/settings`, `partner/settings`; admin e organização já tinham as suas): secções **Aparência** (modo claro/escuro/sistema + resumo das escolhas + botão que abre a tela completa de temas e fontes), **Idioma** (as 8 línguas), **Conta** (perfil, notificações, terminar sessão) e **Sobre** (versão da app, termos, privacidade, FAQ). Item «Configurações» também no menu da conta (avatar) de TODAS as áreas
- pedido do dono: **"Além de Legacy, outros ambientes nem têm grandes diferenças (parece a mesma coisa, não mudam cores de texto ou algo do tipo, nem bordas ou sombras), por exemplo Néon, nem tem quase nada de néon"** — secção nova de CSS «identidade visual dos ambientes»: os 6 ambientes que só mudavam o fundo (creme, floresta, cereja, areia, lavanda, ardósia) agora têm TEXTO, BORDAS e PRIMÁRIA com a cor do ambiente (claro E escuro); OLED claro ganhou identidade própria; néon claro deixou de ser cinzento (texto magenta-grafite, bordas rosadas, primária rosa-néon); bordas genéricas brancas substituídas por bordas tingidas (candy, coffee, carbon no escuro); e os cartões ganharam SOMBRA/BRILHO de assinatura — néon rosa/ciano, cyberpunk amarelo, bling dourado, aurora turquesa, legacy lavanda, moon/toomris/dusk/ember/sakura/mocha/matcha/sandstone com auréola da sua cor, e glass/glass-dark com cartões translúcidos e desfoque (backdrop-blur)
- i18n: 8 chaves novas (st.hint/appearance/appearanceHint/account/accountHint/languageHint/about/version) ×8 línguas
- «Reparar schema» NÃO é preciso (sem schema novo)

'''

EN = '''## [v2.82.0] — 2026-10-02

### Added / Changed — direct theme click, Settings in authenticated areas, and environments with their own identity
- owner: **"When clicking the theme icon, instead of showing the customization option, it should open the layout directly"** — the sun/moon button in the header (public site and authenticated areas) no longer has a dropdown and opens the "Customize appearance" screen IMMEDIATELY (mode, 38 environments, accent, fonts)
- owner: **"there is no settings page in the authenticated areas (besides the administrative one)"** — new **"Settings"** page for student, instructor and partner (`student/settings`, `instructor/settings`, `partner/settings`; admin and organisation already had theirs): **Appearance** section (light/dark/system mode + summary of current choices + button opening the full themes & fonts screen), **Language** (all 8 languages), **Account** (profile, notifications, log out) and **About** (app version, terms, privacy, FAQ). A "Settings" item was also added to the account menu (avatar) of ALL areas
- owner: **"Besides Legacy, other environments barely differ (look the same, don't change text colors or anything, nor borders or shadows), for example Neon has almost nothing neon about it"** — new CSS section "environment visual identity": the 6 environments that only changed the background (cream, forest, cherry, sand, lavender, slate) now have TEXT, BORDERS and PRIMARY in the environment's colour (light AND dark); light OLED got its own identity; light Neon is no longer gray (magenta-graphite text, pinkish borders, neon-pink primary); generic white borders replaced by tinted ones (candy, coffee, carbon in dark); and cards now carry a signature SHADOW/GLOW — neon pink/cyan, cyberpunk yellow, bling gold, aurora teal, legacy lavender, moon/tomyris/dusk/ember/sakura/mocha/matcha/sandstone with their own halo, and glass/glass-dark with translucent blurred cards (backdrop-blur)
- i18n: 8 new keys (st.hint/appearance/appearanceHint/account/accountHint/languageHint/about/version) ×8 languages
- "Repair schema" NOT required (no schema change)

'''

ROAD_PT = '''### v2.82.0 — clique direto no tema, Configurações nas áreas e identidade dos ambientes ✅
- Botão de tema abre a tela «Personalizar aparência» diretamente (sem dropdown); página «Configurações» nova em student/instructor/partner (aparência + idioma + conta + sobre) e item no menu da conta de todas as áreas
- Ambientes com identidade visual própria: texto/bordas/primária com a cor de cada ambiente (creme, floresta, cereja, areia, lavanda, ardósia, OLED claro, néon claro) + sombras/brilhos de assinatura nos cartões (néon, cyberpunk, bling, aurora, legacy, glass…) — já não são "tudo igual com fundo diferente"

'''

ROAD_EN = '''### v2.82.0 — direct theme click, Settings pages and environment identity ✅
- Theme button opens the "Customize appearance" screen directly (no dropdown); new "Settings" page in student/instructor/partner (appearance + language + account + about) and an item in every area's account menu
- Environments now have their own visual identity: text/borders/primary in each environment's colour (cream, forest, cherry, sand, lavender, slate, light OLED, light neon) + signature card shadows/glows (neon, cyberpunk, bling, aurora, legacy, glass…) — no longer "all the same with a different background"

'''

def prepend(path, text, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    open(p, 'w', encoding='utf-8').write(text + src)
    print(f'OK {path}')

def insert_before(path, text, anchor, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    idx = src.find(anchor)
    if idx < 0:
        print(f'AVISO: âncora {anchor} não achada em {path}'); return
    open(p, 'w', encoding='utf-8').write(src[:idx] + text + src[idx:])
    print(f'OK {path}')

if __name__ == '__main__':
    prepend('CHANGELOG.pt.md', PT, '[v2.82.0]')
    prepend('CHANGELOG.md', EN, '[v2.82.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.81.1', '### v2.82.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.81.1', '### v2.82.0')
