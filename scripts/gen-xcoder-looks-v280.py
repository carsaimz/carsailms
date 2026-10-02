#!/usr/bin/env python3
# v2.80.0 — gera os blocos CSS dos temas do carsaimz/xcoder que faltavam
# (pedido do dono: "Pegou só 6? Porque não todos?").
# 17 temas NOVOS (dark, light, glass, glass-dark, bump, bling, moon, atticus,
# tomyris, menes, obsidian, ember, dusk, carbon, sandstone, blossom, legacy)
# + 5 UPGRADES (oled, ocean, neon, sunset, mint — as nossas aproximações da
# v2.18/2.43/2.47 passam a usar as paletas AUTÊNTICAS do preInstalled.js).
# Paletas extraídas à mão de .tmp-ref/xcoder/src/theme/preInstalled.js.
# Os companheiros claro/escuro são derivados por HSL (mesma técnica da v2.79.0,
# validada contra nord/sakura gerados à mão).
import re, sys

def clamp(x, lo=0, hi=100): return max(lo, min(hi, x))

def rgb_to_hsl(r, g, b):
    r, g, b = r/255, g/255, b/255
    mx, mn = max(r, g, b), min(r, g, b)
    l = (mx + mn) / 2
    if mx == mn: return (0.0, 0.0, l*100)
    d = mx - mn
    s = d / (2 - mx - mn) if l > 0.5 else d / (mx + mn)
    if mx == r: h = ((g - b) / d + (6 if g < b else 0))
    elif mx == g: h = (b - r) / d + 2
    else: h = (r - g) / d + 4
    return (h*60, s*100, l*100)

def hsl_to_rgb(h, s, l):
    h, s, l = h % 360, clamp(s)/100, clamp(l)/100
    if s == 0: v = round(l*255); return (v, v, v)
    q = l * (1 + s) if l < 0.5 else l + s - l*s
    p = 2*l - q
    def t(tn):
        tn = tn % 1
        if tn < 1/6: return p + (q-p)*6*tn
        if tn < 1/2: return q
        if tn < 2/3: return p + (q-p)*(2/3-tn)*6
        return p
    return (round(t(h/360+1/3)*255), round(t(h/360)*255), round(t(h/360-1/3)*255))

def rgb(t): return f"rgb({t[0]}, {t[1]}, {t[2]})"
def rgba(t, a): return f"rgba({t[0]}, {t[1]}, {t[2]}, {a})"
def hslv(h, s, l): return rgb(hsl_to_rgb(h, s, l))

# ── Paletas autênticas (p=primaryColor pt=primaryTextColor s=secondaryColor
#    st=secondaryTextColor a=activeColor btn=buttonBackgroundColor btnT=buttonTextColor
#    border popup popupText at=activeTextColor) ──────────────────────────────
# type: 'dark' → bloco escuro autêntico + claro derivado
#       'light'→ bloco claro autêntico + escuro derivado
P = {
 'dark':      dict(type='dark',  p=(35,39,42),  pt=(245,245,245), s=(45,49,52),   st=(228,228,228), a=(66,133,244),  border=(188,188,188), borderA=0.15, popup=(35,39,42),  popupText=(245,245,245), at=(255,255,255)),
 'oled':      dict(type='dark',  p=(0,0,0),      pt=(255,255,255), s=(8,8,8),      st=(240,240,240), a=(0,122,255),   border=(255,255,255), borderA=0.08, popup=(0,0,0),     popupText=(255,255,255), at=(255,255,255)),
 'ocean':     dict(type='dark',  p=(32,32,44),   pt=(255,255,255), s=(38,38,53),   st=(255,255,255), a=(51,153,255),  border=(122,122,163), borderA=1.0,  popup=(32,32,44),  popupText=(255,255,255)),
 'bump':      dict(type='dark',  p=(36,40,52),   pt=(230,232,238), s=(44,50,64),   st=(175,180,192), a=(240,113,103), border=(175,180,192), borderA=0.2,  popup=(40,44,58),  popupText=(230,232,238), at=(255,255,255)),
 'bling':     dict(type='dark',  p=(25,20,40),   pt=(228,225,240), s=(35,28,55),   st=(170,165,190), a=(80,200,155),  border=(80,200,155),  borderA=0.2,  popup=(30,24,48),  popupText=(228,225,240), at=(16,12,28)),
 'moon':      dict(type='dark',  p=(26,32,42),   pt=(210,225,230), s=(34,42,54),   st=(150,170,180), a=(0,188,194),   border=(0,188,194),   borderA=0.2,  popup=(30,38,48),  popupText=(210,225,230), at=(16,20,26)),
 'atticus':   dict(type='dark',  p=(38,36,33),   pt=(228,222,212), s=(48,45,40),   st=(175,168,155), a=(130,170,90),  border=(130,170,90),  borderA=0.2,  popup=(42,40,36),  popupText=(228,222,212), at=(38,36,33)),
 'tomyris':   dict(type='dark',  p=(32,18,28),   pt=(235,225,232), s=(45,26,38),   st=(185,170,178), a=(232,75,145),  border=(232,75,145),  borderA=0.2,  popup=(38,22,33),  popupText=(235,225,232), at=(255,255,255)),
 'menes':     dict(type='dark',  p=(28,32,40),   pt=(225,230,240), s=(36,42,52),   st=(140,155,175), a=(72,210,120),  border=(72,210,120),  borderA=0.18, popup=(32,38,48),  popupText=(225,230,240), at=(18,22,30)),
 'glass-dark':dict(type='dark',  p=(24,24,32),   pt=(229,231,235), s=(31,31,42),   st=(156,163,175), a=(99,102,241),  border=(99,102,241),  borderA=0.3,  popup=(31,31,42),  popupText=(229,231,235), at=(255,255,255)),
 'neon':      dict(type='dark',  p=(15,15,17),   pt=(10,255,200),  s=(24,24,27),   st=(255,255,255), a=(255,20,147),  border=(10,255,200),  borderA=0.3,  popup=(15,15,17),  popupText=(10,255,200),  at=(0,0,0)),
 'obsidian':  dict(type='dark',  p=(28,27,31),   pt=(232,228,220), s=(38,37,42),   st=(185,180,172), a=(212,175,55),  border=(212,175,55),  borderA=0.18, popup=(32,31,36),  popupText=(232,228,220), at=(28,27,31)),
 'ember':     dict(type='dark',  p=(32,24,20),   pt=(240,228,210), s=(45,35,28),   st=(200,185,165), a=(217,130,60),  border=(217,130,60),  borderA=0.22, popup=(38,30,24),  popupText=(240,228,210), at=(32,24,20)),
 'dusk':      dict(type='dark',  p=(20,18,35),   pt=(215,210,235), s=(30,27,50),   st=(160,155,185), a=(167,105,220), border=(167,105,220), borderA=0.2,  popup=(25,23,42),  popupText=(215,210,235), at=(255,255,255)),
 'carbon':    dict(type='dark',  p=(22,22,24),   pt=(235,235,240), s=(32,32,35),   st=(155,155,165), a=(55,142,240),  border=(255,255,255), borderA=0.08, popup=(28,28,31),  popupText=(235,235,240), at=(255,255,255)),
 # Legacy = valores por omissão do ThemeBuilder do xcoder (tema "clássico").
 # Único ajuste de usabilidade: o texto geral usa o popupText (escuro) em vez do
 # primaryTextColor (branco) — branco sobre lavanda clara era ilegível.
 'legacy':    dict(type='dark',  p=(153,153,255),pt=(37,37,37),    s=(255,255,255),st=(37,37,37),    a=(51,153,255),  border=(122,122,122), borderA=0.2,  popup=(255,255,255),popupText=(37,37,37),   at=(255,255,255)),
 'light':     dict(type='light', p=(255,255,255),pt=(15,23,42),    s=(248,250,252),st=(51,65,85),    a=(59,130,246),  border=(226,232,240), borderA=1.0,  popup=(255,255,255),popupText=(15,23,42)),
 'glass':     dict(type='light', p=(255,255,255),pt=(17,24,39),    s=(255,255,255),st=(55,65,81),    a=(99,102,241),  border=(99,102,241),  borderA=0.2,  popup=(255,255,255),popupText=(17,24,39)),
 'sunset':    dict(type='light', p=(255,251,247),pt=(124,45,18),   s=(254,235,217),st=(154,52,18),   a=(251,146,60),  border=(253,186,116), borderA=1.0,  popup=(255,251,247),popupText=(124,45,18)),
 'mint':      dict(type='light', p=(250,253,252),pt=(28,42,38),    s=(240,248,245),st=(72,92,85),    a=(4,120,87),    border=(209,233,225), borderA=1.0,  popup=(250,253,252),popupText=(28,42,38)),
 'sandstone': dict(type='light', p=(252,248,242),pt=(60,45,35),    s=(244,238,228),st=(110,90,70),   a=(192,92,52),   border=(222,210,195), borderA=1.0,  popup=(252,248,242),popupText=(60,45,35)),
 'blossom':   dict(type='light', p=(254,250,251),pt=(48,38,42),    s=(248,240,243),st=(100,80,88),   a=(190,75,115),  border=(232,218,223), borderA=1.0,  popup=(254,250,251),popupText=(48,38,42)),
}

def dark_authentic(k, d):
    """Bloco ESCURO autêntico (temas dark do xcoder) — mapeamento igual ao nord da v2.79.0."""
    return dict(
        background=rgb(d['p']), foreground=rgb(d['pt']),
        card=rgb(d['popup']), cardFg=rgb(d['popupText']),
        popover=rgb(d['popup']), popoverFg=rgb(d['popupText']),
        primary=rgb(d['a']), primaryFg=rgb(d.get('at') or (255,255,255)),
        secondary=rgb(d['s']), secondaryFg=rgb(d['st']),
        muted=rgb(d['s']), mutedFg=rgb(d['st']),
        accent=rgb(d['s']), accentFg=rgb(d['pt']),
        sidebar=rgb(d['popup']), sidebarFg=rgb(d['popupText']),
        sidebarPrimary=rgb(d['a']),
        border=rgba(d['border'], d['borderA']),
        ring=rgb(d['a']),
    )

def light_derived(k, d):
    """Companheiro CLARO derivado por HSL (técnica v2.79.0, validada no nord)."""
    h, s, l = rgb_to_hsl(*d['p'])
    if k == 'oled':  # branco puro (o claro do OLED é o claro normal)
        return dict(background='rgb(255, 255, 255)', foreground='rgb(10, 10, 10)',
            card='rgb(255, 255, 255)', cardFg='rgb(10, 10, 10)', popover='rgb(255, 255, 255)', popoverFg='rgb(10, 10, 10)',
            primary=rgb(d['a']), primaryFg='rgb(255, 255, 255)', secondary='rgb(241, 243, 245)', secondaryFg='rgb(45, 55, 72)',
            muted='rgb(241, 243, 245)', mutedFg='rgb(90, 100, 110)', accent='rgb(241, 243, 245)', accentFg='rgb(10, 10, 10)',
            sidebar='rgb(248, 250, 251)', sidebarFg='rgb(10, 10, 10)', sidebarPrimary=rgb(d['a']),
            border='rgb(226, 230, 234)', ring=rgb(d['a']))
    return dict(
        background=hslv(h, min(s*1.5, 40), 94.5), foreground=rgb(d['p']),
        card=hslv(h, s*0.8, 97), cardFg=rgb(d['p']), popover=hslv(h, s*0.8, 97), popoverFg=rgb(d['p']),
        primary=rgb(d['a']), primaryFg=rgb(d.get('at') or (255,255,255)),
        secondary=hslv(h, s*0.9, 89.5), secondaryFg=rgb(d['p']),
        muted=hslv(h, s*0.9, 89.5), mutedFg=hslv(h, s, 44),
        accent=hslv(h, s*0.9, 89.5), accentFg=rgb(d['p']),
        sidebar=hslv(h, s*0.6, 96), sidebarFg=rgb(d['p']), sidebarPrimary=rgb(d['a']),
        border=hslv(h, s, 84), ring=rgb(d['a']),
    )

def light_authentic(k, d):
    """Bloco CLARO autêntico (temas light do xcoder) — mapeamento igual ao sakura da v2.79.0."""
    return dict(
        background=rgb(d['p']), foreground=rgb(d['pt']),
        card=rgb(d['popup']), cardFg=rgb(d['popupText']),
        popover=rgb(d['popup']), popoverFg=rgb(d['popupText']),
        primary=rgb(d['a']), primaryFg='rgb(255, 255, 255)',
        secondary=rgb(d['s']), secondaryFg=rgb(d['st']),
        muted=rgb(d['s']), mutedFg=rgb(d['st']),
        accent=rgb(d['s']), accentFg=rgb(d['pt']),
        sidebar=rgb(d['popup']), sidebarFg=rgb(d['popupText']),
        sidebarPrimary=rgb(d['a']),
        border=rgba(d['border'], d['borderA']),
        ring=rgb(d['a']),
    )

def dark_derived(k, d):
    """Companheiro ESCURO derivado por HSL (técnica v2.79.0, validada no sakura)."""
    h, s, l = rgb_to_hsl(*d['p'])
    ht, st_, lt = rgb_to_hsl(*d['pt'])
    hs, ss, ls = rgb_to_hsl(*d['st'])
    ha, sa, la = rgb_to_hsl(*d['a'])
    prim = hsl_to_rgb(ha, sa, clamp(la + 6, 0, 80))
    bord = rgba(prim, 0.2)
    return dict(
        background=hslv(h, min(s, 30), 11), foreground=hslv(ht, min(st_*1.5, 40), 92),
        card=hslv(h, min(s*0.9, 30), 9), cardFg=hslv(ht, min(st_*1.5, 40), 92),
        popover=hslv(h, min(s*0.9, 30), 9), popoverFg=hslv(ht, min(st_*1.5, 40), 92),
        primary=rgb(prim), primaryFg='rgb(255, 255, 255)',
        secondary=hslv(h, min(s*0.9, 30), 17), secondaryFg=hslv(hs, ss, 68),
        muted=hslv(h, min(s*0.9, 30), 17), mutedFg=hslv(hs, ss, 68),
        accent=hslv(h, min(s*0.9, 30), 17), accentFg=hslv(ht, min(st_*1.5, 40), 92),
        sidebar=hslv(h, min(s*0.9, 30), 9), sidebarFg=hslv(ht, min(st_*1.5, 40), 92),
        sidebarPrimary=rgb(prim), border=bord, ring=rgb(prim),
    )

def emit(sel, v):
    return (f'{sel} {{ --background: {v["background"]}; --foreground: {v["foreground"]}; '
        f'--card: {v["card"]}; --card-foreground: {v["cardFg"]}; '
        f'--popover: {v["popover"]}; --popover-foreground: {v["popoverFg"]}; '
        f'--primary: {v["primary"]}; --primary-foreground: {v["primaryFg"]}; '
        f'--secondary: {v["secondary"]}; --secondary-foreground: {v["secondaryFg"]}; '
        f'--muted: {v["muted"]}; --muted-foreground: {v["mutedFg"]}; '
        f'--accent: {v["accent"]}; --accent-foreground: {v["accentFg"]}; '
        f'--sidebar: {v["sidebar"]}; --sidebar-foreground: {v["sidebarFg"]}; '
        f'--sidebar-primary: {v["sidebarPrimary"]}; --sidebar-border: {v["border"]}; '
        f'--border: {v["border"]}; --input: {v["border"]}; --ring: {v["ring"]}; }}')

def blocks_for(k, d):
    out = []
    if d['type'] == 'dark':
        out.append(emit(f':root[data-look="{k}"]', light_derived(k, d)))
        out.append(emit(f'.dark[data-look="{k}"]', dark_authentic(k, d)))
    else:
        out.append(emit(f':root[data-look="{k}"]', light_authentic(k, d)))
        out.append(emit(f'.dark[data-look="{k}"]', dark_derived(k, d)))
    return out

NEW = ['dark', 'light', 'glass', 'glass-dark', 'bump', 'bling', 'moon', 'atticus',
       'tomyris', 'menes', 'obsidian', 'ember', 'dusk', 'carbon', 'sandstone', 'blossom', 'legacy']
UPGRADES = ['oled', 'ocean', 'neon', 'sunset', 'mint']

def main():
    path = 'src/app/globals.css'
    src = open(path).read()
    lines = src.splitlines(keepends=True)

    # 1) UPGRADES — substituir os blocos existentes pelos autênticos
    for k in UPGRADES:
        gen = blocks_for(k, P[k])
        if k == 'oled':
            # o look OLED só tem bloco .dark (o claro é o branco padrão) — substituir só o .dark
            pat = re.compile(r'^\.dark\[data-look="oled"\] \{.*$')
            rep = gen[1]
        else:
            pat = re.compile(rf'^(:root|\.dark)\[data-look="{k}"\] \{{.*$')
            rep = None  # duas linhas
        idx = [i for i, ln in enumerate(lines) if pat.match(ln)]
        assert len(idx) == (1 if k == 'oled' else 2), f'{k}: encontradas {len(idx)} linhas'
        if k == 'oled':
            lines[idx[0]] = rep + '\n'
        else:
            lines[idx[0]] = gen[0] + '\n'
            lines[idx[1]] = gen[1] + '\n'

    # 2) NOVOS — inserir depois do último bloco de look (fim do bloco sakura)
    last = max(i for i, ln in enumerate(lines) if re.match(r'^\.dark\[data-look="sakura"\] \{', ln))
    ins = ['', '/* v2.80.0: temas restantes do carsaimz/xcoder — coleção COMPLETA (pedido do dono:']
    ins += ['     "Pegou só 6? Porque não todos?"); paletas fiéis ao preInstalled.js, companheiros', '     claro/escuro derivados por HSL como na v2.79.0 */']
    for k in NEW:
        ins += blocks_for(k, P[k])
        ins += ['']
    lines[last+1:last+1] = [x + '\n' for x in ins]
    open(path, 'w').write(''.join(lines))
    print(f'OK: {len(UPGRADES)} upgrades + {len(NEW)} novos temas escritos em {path}')

    # 3) entradas LOOKS para o theme-provider (swatches das paletas autênticas)
    print('\n// LOOKS — entradas novas (a acrescentar ao theme-provider):')
    for k in NEW:
        d = P[k]
        lightSw = rgb(hsl_to_rgb(*rgb_to_hsl(*d['p'])[0:1] + (min(rgb_to_hsl(*d['p'])[1]*1.5, 40), 94.5))) if d['type'] == 'dark' else rgb(d['p'])
        darkSw = rgb(d['p']) if d['type'] == 'dark' else rgb(hsl_to_rgb(*rgb_to_hsl(*d['p'])[0:1] + (min(rgb_to_hsl(*d['p'])[1], 30), 11)))
        print(f"  {{ key: '{k}', lightSwatch: '{lightSw}', darkSwatch: '{darkSw}' }},")
    print('\n// LOOKS — entradas UPGRADED (substituir swatches):')
    for k in UPGRADES:
        d = P[k]
        lightSw = rgb(hsl_to_rgb(*rgb_to_hsl(*d['p'])[0:1] + (min(rgb_to_hsl(*d['p'])[1]*1.5, 40), 94.5))) if d['type'] == 'dark' else rgb(d['p'])
        darkSw = rgb(d['p']) if d['type'] == 'dark' else rgb(hsl_to_rgb(*rgb_to_hsl(*d['p'])[0:1] + (min(rgb_to_hsl(*d['p'])[1], 30), 11)))
        if k == 'oled': lightSw = '#ffffff'
        print(f"  {k}: lightSwatch '{lightSw}' darkSwatch '{darkSw}'")

if __name__ == '__main__':
    main()
