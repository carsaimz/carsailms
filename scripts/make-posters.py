# -*- coding: utf-8 -*-
# Carsai LMS — Posters A4 «Aurora» (estudantes + formadores) — Playwright @2x
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brand_css import CSS, FONT_LINK, phone, float_chip, qr_img, icon, ic_box

ROOT = '/home/z/my-project'
BRAND = os.path.join(ROOT, 'marketing', '_src', 'brand')
POSTERS = os.path.join(ROOT, 'marketing', 'posters')
os.makedirs(POSTERS, exist_ok=True)

URL = '<span class="url-chip"><span class="dot"></span>carsailms<b style="color:#FB923C">.vercel.app</b></span>'

SHELL = """<!DOCTYPE html><html><head><meta charset="utf-8">{font}<style>{css}</style>
<style>
  .poster {{ width: 794px; height: 1123px; position: relative; overflow: hidden;
    background: radial-gradient(640px 480px at 92% -8%, #1D1032 0%, rgba(29,16,50,0) 60%),
                radial-gradient(560px 460px at -10% 106%, #0F1B36 0%, rgba(15,27,54,0) 58%),
                linear-gradient(168deg, #0B0B12 0%, #0D0D19 55%, #131022 100%); }}
  .wrap {{ position: relative; height: 100%; padding: 40px 46px 30px; display: flex; flex-direction: column; }}
  .top {{ display: flex; justify-content: space-between; align-items: center; }}
  .brand img {{ height: 38px; }}
  .brand-name {{ font-size: 19px; }}
  .hero {{ display: flex; align-items: flex-start; gap: 12px; margin-top: 18px; }}
  .hero-l {{ flex: 1; }}
  .headline {{ font-size: 46px; margin: 14px 0 12px; }}
  .sub {{ font-size: 16px; max-width: 430px; }}
  .phone-pos {{ flex: none; margin-top: -6px; transform: rotate(-3deg); }}
  .feats {{ display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 18px; }}
  .feat {{ display: flex; align-items: center; gap: 14px; padding: 15px 18px; }}
  .feat b {{ font-size: 16px; display: block; }}
  .feat span.d {{ font-size: 12.5px; color: rgba(244,244,248,0.62); display: block; margin-top: 2px; }}
  .stats {{ display: flex; justify-content: space-between; padding: 16px 26px 0; margin-top: 14px;
    border-top: 1px solid rgba(255,255,255,0.08); }}
  .stat {{ text-align: center; }}
  .stat .stat-num {{ font-size: 30px; }}
  .stat span.l {{ font-size: 10px; font-weight: 700; letter-spacing: 0.18em; color: rgba(244,244,248,0.5); }}
  .steps-t {{ font-family: 'Sora', sans-serif; font-size: 21px; font-weight: 800; margin: 16px 0 10px; }}
  .steps {{ display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }}
  .step {{ padding: 14px 16px; position: relative; }}
  .step .n {{ font-family: 'Sora', sans-serif; font-weight: 800; font-size: 26px;
    background: linear-gradient(94deg, #FDBA74, #FB7185); -webkit-background-clip: text;
    background-clip: text; color: transparent; }}
  .step b {{ display: block; font-size: 14.5px; margin-top: 4px; }}
  .step span.d {{ font-size: 11.5px; color: rgba(244,244,248,0.6); display: block; margin-top: 3px; line-height: 1.45; }}
  .cta-band {{ margin-top: 16px; padding: 16px 22px; display: flex; align-items: center;
    justify-content: space-between; gap: 16px;
    background: linear-gradient(120deg, rgba(249,115,22,0.16), rgba(225,29,72,0.12));
    border: 1px solid rgba(251,146,60,0.30); border-radius: 22px; }}
  .btn {{ padding: 15px 26px; font-size: 16.5px; }}
  .cta-l b {{ font-family: 'Sora', sans-serif; font-size: 18px; display: block; }}
  .cta-l span {{ font-size: 12.5px; color: rgba(244,244,248,0.65); }}
  .qr-zone {{ display: flex; align-items: center; gap: 12px; }}
  .qr-tx b {{ display: block; font-size: 14px; }}
  .qr-tx span {{ font-size: 11.5px; color: rgba(244,244,248,0.6); }}
  .foot {{ margin-top: auto; display: flex; justify-content: space-between; align-items: center;
    font-size: 11.5px; font-weight: 600; color: rgba(244,244,248,0.5); padding-top: 14px;
    border-top: 1px solid rgba(255,255,255,0.08); }}
</style></head><body><div class="poster stage">
  <div class="aurora"><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i><i class="au-d"></i></div>
  <div class="gridlines"></div><div class="noise"></div>
  <div class="wrap">{body}</div>
</div></body></html>"""

# ═════════ POSTER ESTUDANTES ═════════
ESTUDANTES = SHELL.format(font=FONT_LINK, css=CSS, body=f"""
    <div class="top">
      <div class="brand"><img src="../assets/logo-white.png"><span class="brand-name">Carsai <em>LMS</em></span></div>
      {URL}
    </div>
    <div class="hero">
      <div class="hero-l">
        <span class="kicker">Para estudantes</span>
        <h1 class="headline">A tua escola<br>cabe <span class="grad">no bolso.</span></h1>
        <p class="sub">Cursos completos com <b>certificado verificado</b>, professores reais
        e uma app que funciona <b>mesmo quando a internet não colabora</b>.</p>
      </div>
      <div class="phone-pos">{phone(0.52)}</div>
    </div>
    <div class="feats">
      <div class="feat glass">{ic_box('play')}<span><b>Aulas em vídeo, texto e PDF</b><span class="d">Assiste, lê e descarrega — o progresso fica guardado.</span></span></div>
      <div class="feat glass">{ic_box('award')}<span><b>Certificado com QR público</b><span class="d">Qualquer empregador verifica em segundos.</span></span></div>
      <div class="feat glass">{ic_box('wifi')}<span><b>Modo offline</b><span class="d">Guarda as aulas e estuda sem gastar dados.</span></span></div>
      <div class="feat glass">{ic_box('trophy','rgba(225,29,72,0.18)','#FDA4AF')}<span><b>Pontos, medalhas e sequência</b><span class="d">Mantém a motivação todos os dias.</span></span></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat-num">8</div><span class="l">IDIOMAS</span></div>
      <div class="stat"><div class="stat-num">3</div><span class="l">TIPOS DE TESTE</span></div>
      <div class="stat"><div class="stat-num">24/7</div><span class="l">NO TEU RITMO</span></div>
      <div class="stat"><div class="stat-num">QR</div><span class="l">VERIFICAÇÃO</span></div>
    </div>
    <div class="steps-t">Começa em <span class="grad">3 passos</span></div>
    <div class="steps">
      <div class="step glass"><span class="n">1</span><b>Cria a tua conta</b><span class="d">Grátis, em segundos — só precisas do e-mail.</span></div>
      <div class="step glass"><span class="n">2</span><b>Escolhe um curso</b><span class="d">Explora o catálogo e matricula-te.</span></div>
      <div class="step glass"><span class="n">3</span><b>Estuda e certifica</b><span class="d">Conclui as aulas e recebe o teu certificado.</span></div>
    </div>
    <div class="cta-band">
      <div class="cta-l"><b>Criar conta grátis</b><span>App para Android · Web · Windows · Linux</span></div>
      <div class="qr-zone">
        <div class="qr-card">{qr_img(86)}</div>
        <div class="qr-tx"><b>Aponta a câmara</b><span>carsailms.vercel.app</span></div>
      </div>
    </div>
    <div class="foot"><span>Carsai LMS · Carsai Mozambique</span><span>Aprende hoje, lidera amanhã</span></div>
""")

# ═════════ POSTER FORMADORES ═════════
SPLIT = """
  .split { margin-top: 14px; padding: 16px 22px; }
  .split-t { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
  .split-t b { font-family: 'Sora', sans-serif; font-size: 16px; }
  .split-t span { font-size: 11.5px; color: rgba(244,244,248,0.55); }
  .split-bar { display: flex; height: 40px; border-radius: 12px; overflow: hidden; }
  .split-bar .you { width: 75%; display: flex; align-items: center; justify-content: center;
    background: linear-gradient(96deg, #F97316, #E11D48); color: #fff; font-weight: 800; font-size: 15px; }
  .split-bar .fee { flex: 1; display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.07); color: rgba(244,244,248,0.7); font-weight: 600; font-size: 12px; }
"""
FORMADORES = SHELL.format(font=FONT_LINK, css=CSS + SPLIT, body=f"""
    <div class="top">
      <div class="brand"><img src="../assets/logo-white.png"><span class="brand-name">Carsai <em>LMS</em></span></div>
      {URL}
    </div>
    <div class="hero">
      <div class="hero-l">
        <span class="kicker">Para formadores e instituições</span>
        <h1 class="headline">Ensina no teu ritmo.<br>Ganha até <span class="grad">75%</span><br>de cada venda.</h1>
        <p class="sub">Publica cursos com vídeo, texto, PDF e aulas ao vivo; os testes corrigem-se
        sozinhos; recebes por <b>M-Pesa e e-Mola</b>.</p>
      </div>
      <div class="phone-pos">{phone(0.52)}</div>
    </div>
    <div class="feats">
      <div class="feat glass">{ic_box('edit')}<span><b>Editor de cursos completo</b><span class="d">Módulos, quiz, trabalhos, backup e IA.</span></span></div>
      <div class="feat glass">{ic_box('check','rgba(5,150,105,0.18)','#6EE7B7')}<span><b>Correcção automática</b><span class="d">Resultados e notas sem trabalho manual.</span></span></div>
      <div class="feat glass">{ic_box('chart','rgba(124,58,237,0.20)','#C4B5FD')}<span><b>Boletim e relatórios</b><span class="d">Progresso, notas e tempo de estudo por aluno.</span></span></div>
      <div class="feat glass">{ic_box('wallet','rgba(5,150,105,0.18)','#6EE7B7')}<span><b>Saques locais</b><span class="d">M-Pesa, e-Mola, mKesh ou transferência.</span></span></div>
    </div>
    <div class="split glass">
      <div class="split-t"><b>A tua parte de cada venda</b><span>formador verificado · independente</span></div>
      <div class="split-bar"><span class="you">Tu — 75%</span><span class="fee">Plataforma 25%</span></div>
    </div>
    <div class="steps-t">Publica em <span class="grad">3 passos</span></div>
    <div class="steps">
      <div class="step glass"><span class="n">1</span><b>Cria a conta</b><span class="d">Candidata-te a formador e verifica o teu perfil.</span></div>
      <div class="step glass"><span class="n">2</span><b>Publica o curso</b><span class="d">Editor simples, importação com IA e testes.</span></div>
      <div class="step glass"><span class="n">3</span><b>Recebe por cada venda</b><span class="d">Ledger transparente e saque quando quiseres.</span></div>
    </div>
    <div class="cta-band">
      <div class="cta-l"><b>Abre a tua escola online</b><span>Instituições com área própria e taxa reduzida</span></div>
      <div class="qr-zone">
        <div class="qr-card">{qr_img(86)}</div>
        <div class="qr-tx"><b>Aponta a câmara</b><span>carsailms.vercel.app</span></div>
      </div>
    </div>
    <div class="foot"><span>Carsai LMS · Carsai Mozambique</span><span>Aprende hoje, lidera amanhã</span></div>
""")

PAGES = [('poster-estudantes-a4', ESTUDANTES), ('poster-formadores-a4', FORMADORES)]
for name, html in PAGES:
    with open(os.path.join(BRAND, name + '.html'), 'w', encoding='utf-8') as f:
        f.write(html)

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, _ in PAGES:
        ctx = browser.new_context(viewport={'width': 794, 'height': 1123}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(BRAND, name + '.html'))
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(900)
        out = os.path.join(POSTERS, name + '.png')
        pg.screenshot(path=out)
        print('OK', out)
        ctx.close()
    browser.close()
print('POSTERS DONE')
