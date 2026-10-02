#!/usr/bin/env python3
# v2.81.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.80.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.81.0] — 2026-10-02

### Adicionado — VIP: ambientes e fontes exclusivos (pelo menos 2 free)
- feat: **"selecione algumas fontes e temas só para VIP (pelo menos 2 podem ser free)"** — 10 ambientes passam a ser EXCLUSIVOS VIP (**Aurora**, **Nord**, **Glass Dark**, **Moon**, **Obsidian**, **Néon**, **Cyberpunk**, **Bling**, **Blossom**, **Legacy**) e 4 fontes (**Montserrat**, **Merriweather**, **Fira Code**, **JetBrains Mono**); os restantes **28 ambientes** e **8 fontes** (incluindo a Padrão e as personalizadas) continuam GRÁTIS para todos
- nos seletores, os itens VIP mostram coroa + selo dourado «VIP»; quem não é VIP e clica vê o diálogo **«Tornar-se VIP»** — o botão leva à página premium
- mesma régua da loja: estado VIP = `vip_until` válido (my_cosmetics); se o VIP expira, as escolhas exclusivas guardadas voltam automaticamente ao padrão gratuito (com aviso) ao abrir a tela de personalização
- atalho rápido do cabeçalho: clicar num ambiente VIP sem ser VIP abre a tela de personalização, onde estão os selos e o CTA
- CORREÇÃO: oled/oceano/néon/pôr-do-sol/menta apareciam DUPLICADOS na lista de ambientes (entrada antiga + autêntica da v2.80.0, 43 cartões com chaves repetidas) — agora são 38 ambientes únicos
- i18n: 6 chaves (th.vipCta/vipCtaHint/vipLookLockHint/vipFontLockHint/vipResetToast/fontSubVip) ×8 línguas

'''

EN = '''## [v2.81.0] — 2026-10-02

### Added — VIP: exclusive themes and fonts (at least 2 free)
- feat: **"select some fonts and themes VIP-only (at least 2 can be free)"** — 10 environments become VIP EXCLUSIVE (**Aurora**, **Nord**, **Glass Dark**, **Moon**, **Obsidian**, **Neon**, **Cyberpunk**, **Bling**, **Blossom**, **Legacy**) and 4 fonts (**Montserrat**, **Merriweather**, **Fira Code**, **JetBrains Mono**); the other **28 environments** and **8 fonts** (including System default and custom ones) stay FREE for everyone
- selectors show crown + golden «VIP» chip on exclusive items; non-VIP clicks open the **"Become a VIP"** dialog — the button leads to the premium page
- same rule as the shop: VIP state = valid `vip_until` (my_cosmetics); if VIP expires, saved exclusive choices automatically return to the free defaults (with a notice) when the appearance screen opens
- header quick shortcut: clicking a VIP theme as non-VIP opens the full customization screen, where the chips and CTA live
- FIX: oled/ocean/neon/sunset/mint appeared DUPLICATED in the environment list (old entry + authentic one from v2.80.0, 43 cards with repeated keys) — now 38 unique environments
- i18n: 6 keys (th.vipCta/vipCtaHint/vipLookLockHint/vipFontLockHint/vipResetToast/fontSubVip) ×8 languages

'''

ROAD_PT = '''### v2.81.0 — VIP: ambientes e fontes exclusivos ✅
- 10 ambientes VIP (Aurora, Nord, Glass Dark, Moon, Obsidian, Néon, Cyberpunk, Bling, Blossom, Legacy) + 4 fontes VIP (Montserrat, Merriweather, Fira Code, JetBrains Mono) — 28 ambientes e 8 fontes continuam free
- Coroa + selo VIP nos seletores; não-VIP vê o diálogo «Tornar-se VIP» (→ página premium); VIP expirado repõe as escolhas gratuitas automaticamente
- Corrigida a duplicação de oled/oceano/néon/pôr-do-sol/menta na lista de ambientes (38 únicos)

'''

ROAD_EN = '''### v2.81.0 — VIP: exclusive themes and fonts ✅
- 10 VIP environments (Aurora, Nord, Glass Dark, Moon, Obsidian, Neon, Cyberpunk, Bling, Blossom, Legacy) + 4 VIP fonts (Montserrat, Merriweather, Fira Code, JetBrains Mono) — 28 environments and 8 fonts stay free
- Crown + VIP chip in the selectors; non-VIP sees the "Become a VIP" dialog (→ premium page); expired VIP automatically restores the free choices
- Fixed duplication of oled/ocean/neon/sunset/mint in the environment list (38 unique)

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
    prepend('CHANGELOG.pt.md', PT, '[v2.81.0]')
    prepend('CHANGELOG.md', EN, '[v2.81.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.80.0', '### v2.81.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.80.0', '### v2.81.0')
