# -*- coding: utf-8 -*-
# Carsai LMS — Banners «Aurora» (OG / quadrado / story) + QR — Playwright @2x
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brand_css import CSS, FONT_LINK, phone, float_chip, qr_img, icon, ic_box
import qrcode

ROOT = '/home/z/my-project'
BRAND = os.path.join(ROOT, 'marketing', '_src', 'brand')
ASSETS = os.path.join(ROOT, 'marketing', '_src', 'assets')
BANNERS = os.path.join(ROOT, 'marketing', 'banners')
os.makedirs(BRAND, exist_ok=True)

# ── QR real (aponta para a plataforma) ──
_qr = qrcode.QRCode(border=1, box_size=10, error_correction=qrcode.constants.ERROR_CORRECT_M)
_qr.add_data('https://carsailms.vercel.app')
_qr.make(fit=True)
_qr.make_image(fill_color='#14142A', back_color='white').save(os.path.join(ASSETS, 'qr.png'))

URL = '<span class="url-chip"><span class="dot"></span>carsailms<b style="color:#FB923C">.vercel.app</b></span>'
FOOT_FACTS = ('M-Pesa · e-Mola · Cartão', 'Android · Web · Windows · Linux')

def chip(txt, ic_name):
    return (f'<span class="chip" style="padding:10px 18px;font-size:14.5px">'
            f'<span style="color:#FDBA74">{icon(ic_name, 16)}</span>{txt}</span>')

# ═══════════════ 1. OG 1200×628 ═══════════════
OG = f"""<!DOCTYPE html><html><head><meta charset="utf-8">{FONT_LINK}<style>{CSS}</style>
<style>
  .stage {{ width: 1200px; height: 628px;
    background: radial-gradient(900px 620px at 88% -12%, #1D1032 0%, rgba(29,16,50,0) 62%),
                radial-gradient(760px 540px at -8% 112%, #0F1B36 0%, rgba(15,27,54,0) 58%),
                linear-gradient(158deg, #0B0B12 0%, #0D0D19 52%, #131022 100%); }}
  .wrap {{ position: relative; height: 100%; padding: 46px 60px 40px; display: flex; flex-direction: column; }}
  .top {{ display: flex; justify-content: space-between; align-items: center; }}
  .mid {{ flex: 1; display: flex; align-items: center; position: relative; }}
  .left {{ width: 660px; position: relative; z-index: 3; }}
  .headline {{ font-size: 62px; margin: 26px 0 20px; }}
  .sub {{ font-size: 20px; max-width: 560px; }}
  .cta-row {{ display: flex; align-items: center; gap: 18px; margin-top: 30px; }}
  .btn {{ padding: 16px 30px; font-size: 17px; }}
  .phone-pos {{ position: absolute; right: 40px; top: 50%; transform: translateY(-50%) rotate(-4deg); z-index: 2; }}
  .url-top {{ position: relative; z-index: 6; }}
  .facts {{ display: flex; justify-content: space-between; align-items: center; padding-top: 18px;
    font-size: 13.5px; font-weight: 600; color: rgba(244,244,248,0.55); letter-spacing: 0.04em; }}
</style></head><body><div class="stage">
  <div class="aurora"><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i><i class="au-d"></i></div>
  <div class="gridlines"></div><div class="noise"></div>
  <div class="wrap">
    <div class="top">
      <div class="brand"><img src="../assets/logo-white.png"><span class="brand-name">Carsai <em>LMS</em></span></div>
      <span class="url-top">{URL}</span>
    </div>
    <div class="mid">
      <div class="left">
        <span class="kicker">Plataforma de ensino · Moçambique</span>
        <h1 class="headline">Aprende hoje,<br><span class="grad">lidera amanhã.</span></h1>
        <p class="sub">Cursos com <b>certificado verificado</b>, aulas para estudar <b>sem internet</b> e
        testes corrigidos automaticamente — em <b>8 idiomas</b>, com M-Pesa e e-Mola.</p>
        <div class="cta-row">
          <span class="btn">Começa grátis {icon('arrow', 17)}</span>
          <span class="btn ghost">{icon('play', 15)} Aprende ao teu ritmo</span>
        </div>
      </div>
      <div class="phone-pos">{phone(0.62)}</div>
      {float_chip('636px', '30px', 'award', 'Certificado com QR', 'verificação pública', 'rgba(249,115,22,0.20)', '#FDBA74')}
      {float_chip('668px', '286px', 'wifi', 'Modo offline', 'estuda sem dados', 'rgba(124,58,237,0.24)', '#C4B5FD')}
    </div>
    <div>
      <div class="hairline" style="margin-bottom:16px"></div>
      <div class="facts"><span>{FOOT_FACTS[0]}</span><span>{FOOT_FACTS[1]}</span></div>
    </div>
  </div>
</div></body></html>"""

# ═══════════════ 2. Quadrado 1080×1080 ═══════════════
SQ = f"""<!DOCTYPE html><html><head><meta charset="utf-8">{FONT_LINK}<style>{CSS}</style>
<style>
  .stage {{ width: 1080px; height: 1080px;
    background: radial-gradient(820px 640px at 50% -16%, #1D1032 0%, rgba(29,16,50,0) 60%),
                radial-gradient(700px 560px at 50% 118%, #0F1B36 0%, rgba(15,27,54,0) 60%),
                linear-gradient(165deg, #0B0B12 0%, #0D0D19 55%, #12101F 100%); }}
  .wrap {{ position: relative; height: 100%; padding: 48px 56px; display: flex; flex-direction: column; align-items: center; }}
  .top {{ width: 100%; display: flex; justify-content: space-between; align-items: center; }}
  .headline {{ font-size: 64px; text-align: center; margin-top: 18px; }}
  .sub {{ font-size: 21px; text-align: center; max-width: 680px; margin: 14px auto 0; }}
  .chips-row {{ display: flex; gap: 12px; justify-content: center; margin-top: 22px; }}
  .phone-pos {{ position: absolute; left: 50%; bottom: -230px; transform: translateX(-50%) rotate(-3deg); z-index: 2; }}
  .stats {{ display: flex; justify-content: space-between; padding: 0 60px; margin-top: 38px; width: 100%; }}
  .stat {{ text-align: center; }}
  .stat .stat-num {{ font-size: 38px; }}
  .stat span.l {{ font-size: 12px; font-weight: 700; letter-spacing: 0.18em; color: rgba(244,244,248,0.5); }}
  .cta-band {{ position: absolute; left: 50%; transform: translateX(-50%); bottom: 36px; z-index: 4;
    display: flex; flex-direction: column; align-items: center; gap: 14px; }}
  .btn {{ padding: 18px 40px; font-size: 19px; }}
  .facts {{ position: absolute; bottom: 0; left: 56px; right: 56px; padding: 18px 0 20px;
    display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 600;
    color: rgba(244,244,248,0.5); letter-spacing: 0.05em; z-index: 5;
    border-top: 1px solid rgba(255,255,255,0.08); }}
</style></head><body><div class="stage">
  <div class="aurora"><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i><i class="au-d"></i></div>
  <div class="gridlines"></div><div class="noise"></div>
  <div class="wrap">
    <div class="top">
      <div class="brand"><img src="../assets/logo-white.png"><span class="brand-name">Carsai <em>LMS</em></span></div>
      {URL}
    </div>
    <h1 class="headline">A tua escola<br>cabe <span class="grad">no bolso.</span></h1>
    <p class="sub">Cursos com certificado, professores reais e uma app que funciona
    <b>mesmo sem internet</b>.</p>
    <div class="chips-row">
      {chip('8 idiomas', 'lang')}{chip('Certificado com QR', 'award')}{chip('Modo offline', 'wifi')}
    </div>
    <div class="stats">
      <div class="stat"><div class="stat-num">8</div><span class="l">IDIOMAS</span></div>
      <div class="stat"><div class="stat-num">3</div><span class="l">TIPOS DE TESTE</span></div>
      <div class="stat"><div class="stat-num">24/7</div><span class="l">NO TEU RITMO</span></div>
      <div class="stat"><div class="stat-num">QR</div><span class="l">VERIFICAÇÃO</span></div>
    </div>
    <div class="phone-pos">{phone(1.0)}</div>
    {float_chip('44px', '782px', 'coins', '+10 pts por aula', 'medalhas e sequência', 'rgba(225,29,72,0.22)', '#FDA4AF')}
    {float_chip('', '878px', 'shield', 'Pagamento local', 'M-Pesa · e-Mola', 'rgba(5,150,105,0.22)', '#6EE7B7', extra='left:auto;right:44px;')}
    <div class="cta-band">
      <span class="btn">Criar conta grátis {icon('arrow', 18)}</span>
    </div>
    <div class="facts"><span>Carsai LMS · Carsai Mozambique</span><span>Aprende hoje, lidera amanhã</span></div>
  </div>
</div></body></html>"""

# ═══════════════ 3. Story 1080×1920 ═══════════════
ST = f"""<!DOCTYPE html><html><head><meta charset="utf-8">{FONT_LINK}<style>{CSS}</style>
<style>
  .stage {{ width: 1080px; height: 1920px;
    background: radial-gradient(900px 700px at 88% -8%, #1D1032 0%, rgba(29,16,50,0) 60%),
                radial-gradient(800px 700px at -10% 104%, #0F1B36 0%, rgba(15,27,54,0) 58%),
                linear-gradient(170deg, #0B0B12 0%, #0D0D19 55%, #131022 100%); }}
  .wrap {{ position: relative; height: 100%; padding: 64px 72px 56px; display: flex; flex-direction: column; }}
  .top {{ display: flex; justify-content: space-between; align-items: center; }}
  .headline {{ font-size: 96px; margin: 44px 0 26px; }}
  .sub {{ font-size: 27px; max-width: 840px; }}
  .phone-pos {{ position: relative; z-index: 2; margin: 54px auto 0; transform: rotate(-3deg); }}
  .feats {{ display: flex; flex-direction: column; gap: 16px; margin-top: 56px; }}
  .feat {{ display: flex; align-items: center; gap: 18px; padding: 22px 26px; }}
  .feat b {{ font-size: 22px; font-weight: 700; display: block; }}
  .feat span.d {{ font-size: 16.5px; color: rgba(244,244,248,0.6); display: block; margin-top: 3px; }}
  .stats {{ display: flex; justify-content: space-between; padding: 30px 8px 0; }}
  .stat {{ text-align: center; }}
  .stat .stat-num {{ font-size: 44px; }}
  .stat span.l {{ font-size: 13px; font-weight: 700; letter-spacing: 0.16em; color: rgba(244,244,248,0.5); }}
  .cta-band {{ margin-top: 44px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }}
  .btn {{ padding: 24px 44px; font-size: 23px; }}
  .qr-zone {{ display: flex; align-items: center; gap: 16px; }}
  .qr-tx b {{ display: block; font-size: 18px; }}
  .qr-tx span {{ font-size: 14.5px; color: rgba(244,244,248,0.55); }}
  .foot {{ margin-top: auto; display: flex; justify-content: space-between; align-items: center;
    font-size: 15px; font-weight: 600; color: rgba(244,244,248,0.5); padding-top: 22px; }}
</style></head><body><div class="stage">
  <div class="aurora"><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i><i class="au-d"></i></div>
  <div class="gridlines"></div><div class="noise"></div>
  <div class="wrap">
    <div class="top">
      <div class="brand"><img src="../assets/logo-white.png" style="height:54px"><span class="brand-name" style="font-size:27px">Carsai <em>LMS</em></span></div>
      {URL}
    </div>
    <span class="kicker" style="margin-top:52px">Plataforma de ensino · Moçambique</span>
    <h1 class="headline">Aprende hoje,<br><span class="grad">lidera amanhã.</span></h1>
    <p class="sub">Cursos com <b>certificado verificado</b>, aulas <b>offline</b> no telemóvel e
    testes corrigidos automaticamente — <b>grátis para começar</b>.</p>
    <div class="phone-pos">{phone(0.94)}
      <div class="float-chip" style="right:262px;top:150px">{ic_box('award','rgba(249,115,22,0.20)','#FDBA74')}<span class="tx"><b>Certificado com QR</b><span>verificação pública</span></span></div>
      <div class="float-chip" style="left:262px;top:450px">{ic_box('wifi','rgba(124,58,237,0.24)','#C4B5FD')}<span class="tx"><b>Estuda sem internet</b><span>aulas no dispositivo</span></span></div>
    </div>
    <div class="feats">
      <div class="feat glass">{ic_box('play')}<span><b>Aulas em vídeo, texto e PDF</b><span class="d">Assiste, lê e descarrega — o progresso fica guardado.</span></span></div>
      <div class="feat glass">{ic_box('trophy','rgba(225,29,72,0.18)','#FDA4AF')}<span><b>Pontos, medalhas e sequência</b><span class="d">Mantém a motivação todos os dias.</span></span></div>
      <div class="feat glass">{ic_box('wallet','rgba(5,150,105,0.18)','#6EE7B7')}<span><b>Paga com M-Pesa e e-Mola</b><span class="d">Métodos locais, confirmação rápida.</span></span></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat-num">8</div><span class="l">IDIOMAS</span></div>
      <div class="stat"><div class="stat-num">3</div><span class="l">TIPOS DE TESTE</span></div>
      <div class="stat"><div class="stat-num">24/7</div><span class="l">NO TEU RITMO</span></div>
      <div class="stat"><div class="stat-num">QR</div><span class="l">VERIFICAÇÃO</span></div>
    </div>
    <div class="cta-band">
      <span class="btn">Criar conta grátis {icon('arrow', 20)}</span>
      <div class="qr-zone">
        <div class="qr-card">{qr_img(116)}</div>
        <div class="qr-tx"><b>Aponta a câmara</b><span>carsailms.vercel.app</span></div>
      </div>
    </div>
    <div>
      <div class="hairline" style="margin-top:34px"></div>
      <div class="foot"><span>Carsai LMS · Carsai Mozambique</span><span>App Android · Web · Windows · Linux</span></div>
    </div>
  </div>
</div></body></html>"""

PAGES = [
    ('banner-og-1200x628', OG, 1200, 628),
    ('banner-quadrado-1080', SQ, 1080, 1080),
    ('banner-story-1080x1920', ST, 1080, 1920),
]

# grava fontes HTML
for name, html, _, _ in PAGES:
    with open(os.path.join(BRAND, name + '.html'), 'w', encoding='utf-8') as f:
        f.write(html)

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, html, w, h in PAGES:
        ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(BRAND, name + '.html'))
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(900)
        out = os.path.join(BANNERS, name + '.png')
        pg.screenshot(path=out)
        print('OK', out)
        ctx.close()
    browser.close()
print('BANNERS DONE')
