# -*- coding: utf-8 -*-
# Carsai LMS — Sistema de design «Aurora» do kit de marca v2
# Tokens partilhados por banners e posters (HTML → Playwright / html2poster)

FONT_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800'
    '&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
)

# ruído fino (feTurbulence) para dar textura premium ao fundo
_NOISE_SVG = (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E"
    "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E"
    "%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E"
)

CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { font-family: 'Inter', 'Noto Sans SC', sans-serif; background: #0B0B12; color: #F4F4F8;
  -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
.stage { position: relative; overflow: hidden; }
.aurora { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.aurora i { position: absolute; border-radius: 50%; display: block; }
.au-a { width: 62%; height: 62%; right: -14%; top: -20%;
  background: radial-gradient(circle, rgba(249,115,22,0.34) 0%, rgba(249,115,22,0) 68%); }
.au-b { width: 52%; height: 52%; left: -16%; bottom: -24%;
  background: radial-gradient(circle, rgba(225,29,72,0.26) 0%, rgba(225,29,72,0) 68%); }
.au-c { width: 46%; height: 46%; right: 6%; bottom: -18%;
  background: radial-gradient(circle, rgba(124,58,237,0.22) 0%, rgba(124,58,237,0) 70%); }
.au-d { width: 38%; height: 38%; left: 12%; top: -14%;
  background: radial-gradient(circle, rgba(37,99,235,0.20) 0%, rgba(37,99,235,0) 70%); }
.noise { position: absolute; inset: 0; opacity: 0.045; pointer-events: none;
  background-image: url("__NOISE__"); background-size: 160px 160px; }
.gridlines { position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background-image: linear-gradient(rgba(255,255,255,0.030) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.030) 1px, transparent 1px);
  background-size: 56px 56px;
  -webkit-mask-image: radial-gradient(ellipse 90% 80% at 50% 40%, #000 30%, transparent 100%);
          mask-image: radial-gradient(ellipse 90% 80% at 50% 40%, #000 30%, transparent 100%); }

.brand { display: flex; align-items: center; gap: 13px; }
.brand img { height: 46px; width: auto; display: block; }
.brand-name { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 23px; letter-spacing: -0.01em; }
.brand-name em { font-style: normal; color: #FB923C; }

.kicker { display: inline-flex; align-items: center; gap: 11px; font-size: 12.5px; font-weight: 600;
  letter-spacing: 0.32em; text-transform: uppercase; color: rgba(244,244,248,0.66); }
.kicker::before { content: ''; width: 26px; height: 3px; border-radius: 2px;
  background: linear-gradient(90deg, #F97316, #E11D48); }

h1.headline { font-family: 'Sora', sans-serif; font-weight: 800; line-height: 1.04;
  letter-spacing: -0.028em; }
.grad { background: linear-gradient(94deg, #FDBA74 0%, #FB923C 42%, #FB7185 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
.sub { color: rgba(244,244,248,0.72); font-weight: 400; line-height: 1.55; }
.sub b { color: #F4F4F8; font-weight: 600; }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  background: linear-gradient(96deg, #F97316 0%, #EA580C 52%, #E11D48 115%);
  color: #fff; font-weight: 700; border-radius: 999px; letter-spacing: 0.01em;
  box-shadow: 0 14px 34px rgba(249,115,22,0.38), inset 0 1px 0 rgba(255,255,255,0.28); }
.btn.ghost { background: rgba(255,255,255,0.055); border: 1px solid rgba(255,255,255,0.16);
  box-shadow: none; color: #F4F4F8; font-weight: 600; }

.chip { display: inline-flex; align-items: center; gap: 9px;
  background: rgba(255,255,255,0.055); border: 1px solid rgba(255,255,255,0.13);
  border-radius: 999px; font-weight: 600; color: #FFEDD5; }
.chip svg { flex: none; }

.glass { background: linear-gradient(165deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.028) 100%);
  border: 1px solid rgba(255,255,255,0.115); border-radius: 22px;
  box-shadow: 0 24px 60px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.10); }

.stat-num { font-family: 'Sora', sans-serif; font-weight: 800;
  background: linear-gradient(94deg, #FDBA74, #FB7185); -webkit-background-clip: text;
  background-clip: text; color: transparent; }

.hairline { height: 1px; background: linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03)); }

.url-chip { display: inline-flex; align-items: center; gap: 9px; font-weight: 700; color: #F4F4F8; }
.url-chip .dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E;
  box-shadow: 0 0 0 4px rgba(34,197,94,0.18); }

/* ─── Telemóvel mockup ─── */
.phone-wrap { position: relative; }
.phone { position: relative; border-radius: 54px; padding: 12px;
  background: linear-gradient(160deg, #2A2A38 0%, #101018 40%, #1D1D2B 100%);
  box-shadow: 0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.09),
              inset 0 1px 0 rgba(255,255,255,0.14); }
.phone::after { content: ''; position: absolute; inset: 12px; border-radius: 43px;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05); pointer-events: none; }
.screen { position: relative; border-radius: 43px; overflow: hidden; height: 100%;
  background: linear-gradient(175deg, #15152A 0%, #0C0C18 60%, #120D1E 100%); }
.notch { position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
  width: 86px; height: 24px; border-radius: 14px; background: #05050A; z-index: 5; }
.s-status { display: flex; justify-content: space-between; align-items: center;
  padding: 14px 22px 0; font-size: 12.5px; font-weight: 600; color: rgba(255,255,255,0.85); }
.s-status .batt { display: flex; gap: 5px; align-items: center; }
.s-status .batt i { width: 15px; height: 8px; border-radius: 3px; background: rgba(255,255,255,0.75); display: block; }
.s-hello { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px 0; }
.s-hello .hi { font-family: 'Sora', sans-serif; font-weight: 700; font-size: 19px; }
.s-hello .hi span { display: block; font-family: 'Inter', sans-serif; font-weight: 500;
  font-size: 11.5px; color: rgba(255,255,255,0.55); margin-top: 3px; }
.s-streak { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700;
  color: #FDBA74; background: rgba(249,115,22,0.14); border: 1px solid rgba(251,146,60,0.35);
  padding: 7px 12px; border-radius: 999px; }
.s-label { padding: 18px 20px 8px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.22em;
  text-transform: uppercase; color: rgba(255,255,255,0.45); }
.s-card { margin: 0 14px 10px; border-radius: 18px; padding: 12px;
  background: linear-gradient(165deg, rgba(255,255,255,0.075), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,255,255,0.09); display: flex; gap: 12px; align-items: center; }
.s-thumb { width: 46px; height: 46px; border-radius: 13px; flex: none; position: relative; overflow: hidden; }
.s-thumb::after { content: ''; position: absolute; inset: 0;
  background: radial-gradient(18px 18px at 50% 50%, rgba(255,255,255,0.9) 0 3px, transparent 4px); opacity: .9; }
.s-info { flex: 1; min-width: 0; }
.s-info .t { font-weight: 600; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.s-info .m { font-size: 10.5px; color: rgba(255,255,255,0.5); margin-top: 2px; }
.s-bar { height: 5px; border-radius: 3px; background: rgba(255,255,255,0.10); margin-top: 7px; overflow: hidden; }
.s-bar i { display: block; height: 100%; border-radius: 3px;
  background: linear-gradient(90deg, #F97316, #FB7185); }
.s-nav { position: absolute; left: 14px; right: 14px; bottom: 12px; height: 54px; border-radius: 20px;
  background: rgba(10,10,20,0.85); border: 1px solid rgba(255,255,255,0.10);
  display: flex; align-items: center; justify-content: space-around; }
.s-nav span { width: 34px; height: 34px; border-radius: 12px; display: flex; align-items: center;
  justify-content: center; color: rgba(255,255,255,0.45); }
.s-nav span.on { background: linear-gradient(120deg, rgba(249,115,22,0.28), rgba(225,29,72,0.28));
  color: #FDBA74; border: 1px solid rgba(251,146,60,0.35); }

/* cartões flutuantes junto ao telemóvel */
.float-chip { position: absolute; display: flex; align-items: center; gap: 10px; z-index: 6; white-space: nowrap;
  background: linear-gradient(165deg, rgba(30,30,48,0.92), rgba(18,18,32,0.92));
  border: 1px solid rgba(255,255,255,0.14); border-radius: 16px; padding: 11px 16px;
  box-shadow: 0 18px 44px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.10); }
.float-chip .ic { width: 30px; height: 30px; border-radius: 10px; flex: none;
  display: flex; align-items: center; justify-content: center; }
.float-chip .tx b { display: block; font-size: 13px; font-weight: 700; }
.float-chip .tx span { font-size: 11px; color: rgba(255,255,255,0.55); }

/* QR */
.qr-card { background: #FFFFFF; border-radius: 18px; padding: 12px; display: inline-block;
  box-shadow: 0 18px 44px rgba(0,0,0,0.45); }
.qr-card img { display: block; }

/* rodapé dos materiais */
.foot { display: flex; justify-content: space-between; align-items: center;
  color: rgba(244,244,248,0.55); }
"""

CSS = CSS.replace('__NOISE__', _NOISE_SVG)

# ── ícones SVG (stroke, currentColor) ──
def _i(path, sw=1.7):
    return (f'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{path}</svg>')

IC = {
    'play':   _i('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>'),
    'check':  _i('<polyline points="4 12.5 9.5 18 20 6.5"/>'),
    'zap':    _i('<polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2"/>'),
    'award':  _i('<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>'),
    'qr':     _i('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20.5 14v.01M14 20.5v.01M17.5 17.5h3v3h-3z"/>'),
    'wifi':   _i('<path d="M2.5 9.5C8 4.5 16 4.5 21.5 9.5M5.5 13c4-3.4 9-3.4 13 0M9 16.5c1.8-1.5 4.2-1.5 6 0M12 20h.01"/>'),
    'lang':   _i('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/>'),
    'shield': _i('<path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8 7.5 10 4.3-2 7.5-5.4 7.5-10v-6z"/><polyline points="9 12 11.2 14.2 15.5 9.5"/>'),
    'wallet': _i('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16.5 14.5h.01"/>'),
    'book':   _i('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>'),
    'chart':  _i('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
    'users':  _i('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5"/><circle cx="17.5" cy="9.5" r="2.8"/><path d="M16 14.6c2.9.2 4.9 2 5.5 4.9"/>'),
    'bell':   _i('<path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6M10 19a2.2 2.2 0 0 0 4 0"/>'),
    'home':   _i('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>'),
    'user':   _i('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>'),
    'arrow':  _i('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    'edit':   _i('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    'clock':  _i('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>'),
    'grad':   _i('<path d="M2.5 9.5 12 4.5l9.5 5L12 14.5z"/><path d="M6.5 11.5v4.8c0 1.2 2.5 2.7 5.5 2.7s5.5-1.5 5.5-2.7v-4.8M21.5 9.5v5"/>'),
    'trophy': _i('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4"/>'),
    'offline':_i('<path d="M3 3l18 18M8.6 15.4a5 5 0 0 1 6.8 0M5 11.8a11 11 0 0 1 4-2.5M2.5 8A15.5 15.5 0 0 1 8 5.2M19 9.3c.9.6 1.7 1.3 2.5 2.1M12 19h.01"/>'),
    'coins':  _i('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15.5 9.2c-.7-1-1.9-1.7-3.5-1.7-1.9 0-3.2 1-3.2 2.3 0 3 6.9 1.5 6.9 4.5 0 1.4-1.4 2.4-3.7 2.4-1.7 0-3-.7-3.7-1.8"/>'),
}

def icon(name, size=16):
    """ícone SVG com tamanho ajustado"""
    svg = IC[name]
    if size != 16:
        svg = svg.replace('width="16" height="16"', f'width="{size}" height="{size}"')
    return svg

def ic_box(name, bg='rgba(249,115,22,0.16)', color='#FDBA74', size=18, radius=10, box=34):
    return (f'<span style="width:{box}px;height:{box}px;border-radius:{radius}px;flex:none;'
            f'display:flex;align-items:center;justify-content:center;'
            f'background:{bg};color:{color};border:1px solid rgba(255,255,255,0.10)">{icon(name, size)}</span>')

def phone(scale=1.0, uid='p'):
    """Mockup do telemóvel com a UI da app — desenhado a 320×660, devolve HTML com wrapper escalado."""
    W, H = 320, 660
    w, h = W * scale, H * scale
    inner = f"""
    <div class="phone" style="width:{W}px;height:{H}px">
      <div class="screen">
        <div class="notch"></div>
        <div class="s-status"><span>09:41</span>
          <span class="batt"><svg width="15" height="11" viewBox="0 0 15 11" fill="none"><path d="M1 3.5h7.5v4H1z" stroke="rgba(255,255,255,.7)"/><rect x="9.5" y="4.5" width="1.6" height="2" rx=".8" fill="rgba(255,255,255,.7)"/><path d="M3 5.2 6.8 7.5M6.8 5.2 3 7.5" stroke="rgba(255,255,255,.55)" stroke-width=".8"/></svg><i></i></span></div>
        <div class="s-hello">
          <div class="hi">Olá, Amélia 👋<span>Bom estudo de hoje</span></div>
          <span class="s-streak">🔥 7 dias</span>
        </div>
        <div class="s-label">Continuar</div>
        <div class="s-card">
          <div class="s-thumb" style="background:linear-gradient(135deg,#F97316,#E11D48)"></div>
          <div class="s-info"><div class="t">Matemática Básica</div>
            <div class="m">Aula 12 · Frações</div>
            <div class="s-bar"><i style="width:68%"></i></div></div>
        </div>
        <div class="s-card">
          <div class="s-thumb" style="background:linear-gradient(135deg,#7C3AED,#2563EB)"></div>
          <div class="s-info"><div class="t">Inglês para o dia-a-dia</div>
            <div class="m">Aula 8 · No mercado</div>
            <div class="s-bar"><i style="width:42%"></i></div></div>
        </div>
        <div class="s-card">
          <div class="s-thumb" style="background:linear-gradient(135deg,#059669,#2563EB)"></div>
          <div class="s-info"><div class="t">Competências Digitais</div>
            <div class="m">Aula 3 · Segurança online</div>
            <div class="s-bar"><i style="width:18%"></i></div></div>
        </div>
        <div class="s-card" style="margin-bottom:70px">
          <div class="s-thumb" style="background:linear-gradient(135deg,#D97706,#E11D48)"></div>
          <div class="s-info"><div class="t">Teste final · Geometria</div>
            <div class="m">Melhor tentativa · aprovado</div>
            <div class="s-bar"><i style="width:87%"></i></div></div>
        </div>
        <div class="s-nav">
          <span class="on">{icon('home', 17)}</span><span>{icon('book', 17)}</span>
          <span>{icon('bell', 17)}</span><span>{icon('user', 17)}</span>
        </div>
      </div>
    </div>"""
    return (f'<div class="phone-wrap" style="width:{w:.0f}px;height:{h:.0f}px">'
            f'<div style="transform:scale({scale});transform-origin:top left">{inner}</div></div>')

def float_chip(x, y, ic_name, title, sub, bg='rgba(249,115,22,0.20)', color='#FDBA74', extra=''):
    return (f'<div class="float-chip" style="left:{x};top:{y};{extra}">'
            f'{ic_box(ic_name, bg, color)}<span class="tx"><b>{title}</b><span>{sub}</span></span></div>')

def qr_img(px=132):
    return f'<img src="../assets/qr.png" width="{px}" height="{px}" alt="QR — carsailms.vercel.app">'
