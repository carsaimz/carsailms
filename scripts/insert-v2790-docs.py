# -*- coding: utf-8 -*-
# v2.79.0 — insere entradas no CHANGELOG (pt/en, cabeceira) e ROADMAP (pt/en, antes de v2.78.0)
# Idempotente: se a entrada já existir, SKIP.
import io

BASE = '/home/z/my-project/'

PT_CHANGELOG = u"""## [v2.79.0] — 2026-10-02

### Adicionado — tela «Personalizar aparência»: fonte do texto + 6 temas do xcoder (Acode)
- feat: **"Vamos adicionar mais fontes e uma tela de personalização de temas (visual inteiro), desde cor de letras, fonte, etc. (Gostaria que estudasse Acode ou carsaimz/xcoder e pegasse os temas lá)"**
- NOVA TELA «Personalizar aparência», aberta a partir do seletor de tema no cabeçalho — junta num só ecrã: modo (claro/escuro/sistema), ambiente (agora 21 temas em cartões com nome e swatch duplo claro/escuro), cor de destaque (10) e FONTE do texto (9 opções, cada uma desenhada na própria fonte)
- TEMAS DO XCODER: estudámos o Acode e o **carsaimz/xcoder** (o seu fork) e trouxemos 6 temas completos do `preInstalled.js` — **Xcoder** (índigo profundo com destaque roxo), **Aurora** (verde-água luminoso), **Nord**, **Matcha**, **Mocha** e **Sakura** — paletas fiéis ao xcoder; nos modos claro cada tema tem o seu companheiro claro equivalente. São temas COMPLETOS: mudam fundo, cartas, bordas, COR DAS LETRAS e destaque ("visual inteiro")
- MAIS FONTES: 8 famílias novas via Google Fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather e Lora) + «Padrão do sistema»; aplica-se a TODO o site (letras, menus, botões) e fica guardada no dispositivo
- arquitectura: `data-font` e `data-look` no `<html>`; o `--font-sans` do Tailwind passa a alimentar-se de `--font-app` (antes apontava para `--font-geist-sans`, variável do template que NUNCA existiu — agora há uma pilha de sistema real por defeito); o script anti-flash do layout também aplica look e fonte guardados antes da hidratação
- i18n: 10 chaves novas (`th.customize`, `th.customizeHint`, `th.font`, `th.fontDefault`, `th.fontHint` + 6 nomes `th.look_xcoder/aurora/nord/matcha/mocha/sakura`) × 8 línguas = 80 entradas
- chore: sem schema novo; «Reparar schema» NÃO é preciso

"""

EN_CHANGELOG = u"""## [v2.79.0] — 2026-10-02

### Added — «Customize appearance» screen: text font + 6 themes from xcoder (Acode)
- feat: **"Let's add more fonts and a theme customization screen (whole visual), from text color, font, etc. (I'd like you to study Acode or carsaimz/xcoder and take the themes from there)"**
- NEW «Customize appearance» SCREEN, opened from the theme selector in the header — brings into one place: mode (light/dark/system), theme (now 21 themes as cards with name and dual light/dark swatch), accent colour (10) and TEXT FONT (9 options, each rendered in its own font)
- XCODER THEMES: we studied Acode and **carsaimz/xcoder** (its fork) and ported 6 complete themes from `preInstalled.js` — **Xcoder** (deep indigo with purple accent), **Aurora** (luminous teal), **Nord**, **Matcha**, **Mocha** and **Sakura** — palettes faithful to xcoder; in light mode each has an equivalent light companion. They are COMPLETE themes: they change background, cards, borders, TEXT COLOR and accent ("whole visual")
- MORE FONTS: 8 new families via Google Fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather and Lora) + "System default"; applies to the WHOLE site (letters, menus, buttons) and is saved on the device
- architecture: `data-font` and `data-look` on `<html>`; Tailwind's `--font-sans` now feeds from `--font-app` (it previously pointed to `--font-geist-sans`, a template variable that NEVER existed — now there is a real system stack by default); the layout's anti-flash script also applies the saved look and font before hydration
- i18n: 10 new keys (`th.customize`, `th.customizeHint`, `th.font`, `th.fontDefault`, `th.fontHint` + 6 names `th.look_xcoder/aurora/nord/matcha/mocha/sakura`) × 8 languages = 80 entries
- chore: no schema change; "Repair schema" is NOT needed

"""

PT_ROADMAP = u"""### v2.79.0 — Tela «Personalizar aparência»: fonte + 6 temas do xcoder/Acode (2026-10-02)
- [x] Nova tela completa de personalização no seletor de tema: modo + 21 ambientes + 10 destaque + 9 fontes — com cartões e pré-visualização
- [x] 6 temas completos trazidos do carsaimz/xcoder (fork do Acode): Xcoder, Aurora, Nord, Matcha, Mocha, Sakura (escuros autênticos + companheiros claros) — mudam fundo, cartas, bordas e cor das letras
- [x] 8 fontes novas (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora) aplicadas a todo o site e guardadas no dispositivo; correção: `--font-geist-sans` do template nunca existiu — agora há pilha de sistema real
- [x] Anti-flash: look e fonte aplicados antes da hidratação; i18n 10 chaves × 8 línguas; bump 2.79.0 (27900); sem schema novo

"""

EN_ROADMAP = u"""### v2.79.0 — «Customize appearance» screen: fonts + 6 themes from xcoder/Acode (2026-10-02)
- [x] New full appearance screen in the theme selector: mode + 21 themes + 10 accents + 9 fonts — with cards and previews
- [x] 6 complete themes ported from carsaimz/xcoder (Acode fork): Xcoder, Aurora, Nord, Matcha, Mocha, Sakura (authentic darks + light companions) — they change background, cards, borders and text color
- [x] 8 new fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora) applied site-wide and saved on the device; fix: the template's `--font-geist-sans` never existed — now there is a real system stack
- [x] Anti-flash: look and font applied before hydration; i18n 10 keys × 8 languages; bump 2.79.0 (27900); no schema change

"""

ANCHOR_PT = u'### v2.78.0 — Cupons em 2 tipos: gerais e de cursos específicos (2026-10-02)'
ANCHOR_EN = u'### v2.78.0 — Coupons in 2 types: general and course-specific (2026-10-02)'

def prepend(path, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    io.open(BASE + path, 'w', encoding='utf-8').write(block + txt)
    print('OK prepend:', path)

def insert_before(path, anchor, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    if anchor not in txt:
        raise SystemExit('ANCORA NAO ENCONTRADA em %s: %s' % (path, anchor))
    txt = txt.replace(anchor, block + anchor, 1)
    io.open(BASE + path, 'w', encoding='utf-8').write(txt)
    print('OK insert antes de âncora:', path)

prepend('CHANGELOG.pt.md', PT_CHANGELOG, '## [v2.79.0]')
prepend('CHANGELOG.md', EN_CHANGELOG, '## [v2.79.0]')
insert_before('ROADMAP.pt.md', ANCHOR_PT, PT_ROADMAP, '### v2.79.0 — Tela «Personalizar aparência»')
insert_before('ROADMAP.md', ANCHOR_EN, EN_ROADMAP, '### v2.79.0 — «Customize appearance» screen')
print('DONE docs v2.79.0')
