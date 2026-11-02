# Carsai LMS — Banners de marketing (PNG @2x) via Playwright
# Gera 3 formatos: OG (1200x628), quadrado (1080x1080), story (1080x1920)
import asyncio, os, sys
from playwright.async_api import async_playwright

ROOT = '/home/z/my-project'
SRC = os.path.join(ROOT, 'marketing', '_src')
OUT = os.path.join(ROOT, 'marketing', 'banners')

CSS_SHARED = """
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800;900&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { font-family: 'Inter', 'Noto Sans SC', sans-serif; background: #17110C; }
  .stage { position: relative; overflow: hidden; background: #17110C; color: #FAFAF9; }
  .glow-a { position: absolute; width: 60%; height: 60%; right: -12%; top: -18%;
    background: radial-gradient(circle, rgba(234,88,12,0.38) 0%, rgba(234,88,12,0) 70%); }
  .glow-b { position: absolute; width: 55%; height: 55%; left: -14%; bottom: -22%;
    background: radial-gradient(circle, rgba(225,29,72,0.30) 0%, rgba(225,29,72,0) 70%); }
  .grid-bg { position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px);
    background-size: 48px 48px; }
  .brand-row { display: flex; align-items: center; gap: 14px; }
  .brand-row img { height: 44px; }
  .brand-name { font-weight: 800; font-size: 22px; letter-spacing: 0.02em; }
  .brand-name span { color: #F97316; }
  .kicker { font-size: 13px; font-weight: 600; letter-spacing: 0.28em; text-transform: uppercase; color: rgba(250,250,249,0.62); }
  .headline { font-weight: 900; line-height: 1.04; letter-spacing: -0.02em; }
  .headline em { font-style: normal; color: #FDBA74; }
  .sub { color: rgba(250,250,249,0.78); font-weight: 400; }
  .cta { display: inline-flex; align-items: center; gap: 10px; background: linear-gradient(100deg, #F97316, #EA580C);
    color: #fff; font-weight: 800; border-radius: 999px; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; }
  .chip { border: 1px solid rgba(253,186,116,0.45); color: #FFEDD5; border-radius: 999px;
    font-weight: 600; padding: 8px 16px; font-size: 15px; }
  .url { font-weight: 700; color: rgba(250,250,249,0.92); letter-spacing: 0.02em; }
  .url b { color: #F97316; }
</style>
"""

def page_og():
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">{CSS_SHARED}
<style>
  .stage {{ width: 1200px; height: 628px; }}
  .wrap {{ position: relative; height: 100%; padding: 56px 64px; display: flex; flex-direction: column; }}
  .headline {{ font-size: 64px; max-width: 760px; margin-top: 40px; }}
  .sub {{ font-size: 22px; margin-top: 18px; max-width: 640px; line-height: 1.5; }}
  .bottom {{ margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; }}
  .chips {{ max-width: 700px; }}
  .cta {{ padding: 14px 28px; font-size: 19px; }}
</style></head><body><div class="stage">
  <div class="glow-a"></div><div class="glow-b"></div><div class="grid-bg"></div>
  <div class="wrap">
    <div class="brand-row"><img src="assets/logo-white.png" alt=""><div class="brand-name">Carsai <span>LMS</span></div></div>
    <div class="kicker" style="margin-top:34px;">Plataforma de ensino · Moçambique</div>
    <div class="headline">Aprende hoje,<br><em>lidera amanhã.</em></div>
    <div class="sub">Cursos com certificado, aulas offline no telemóvel e testes corrigidos automaticamente — em 8 idiomas, com M-Pesa e e-Mola.</div>
    <div class="bottom">
      <div class="chips"><span class="chip">App Android</span><span class="chip">Estuda sem internet</span><span class="chip">Certificado com QR</span></div>
      <div class="cta">Começar grátis · carsailms.vercel.app</div>
    </div>
  </div>
</div></body></html>"""

def page_square():
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">{CSS_SHARED}
<style>
  .stage {{ width: 1080px; height: 1080px; }}
  .wrap {{ position: relative; height: 100%; padding: 72px 76px; display: flex; flex-direction: column; }}
  .headline {{ font-size: 88px; margin-top: 56px; }}
  .sub {{ font-size: 26px; margin-top: 22px; max-width: 760px; line-height: 1.55; }}
  .stats {{ margin-top: 44px; display: flex; gap: 56px; }}
  .stat b {{ display: block; font-size: 58px; font-weight: 900; color: #FDBA74; }}
  .stat span {{ font-size: 17px; color: rgba(250,250,249,0.66); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }}
  .bottom {{ margin-top: auto; display: flex; align-items: center; justify-content: space-between; }}
  .cta {{ padding: 20px 40px; font-size: 24px; }}
  .url {{ font-size: 22px; }}
</style></head><body><div class="stage">
  <div class="glow-a"></div><div class="glow-b"></div><div class="grid-bg"></div>
  <div class="wrap">
    <div class="brand-row"><img src="assets/logo-white.png" alt=""><div class="brand-name" style="font-size:26px;">Carsai <span>LMS</span></div></div>
    <div class="headline">Aprende hoje,<br><em>lidera amanhã.</em></div>
    <div class="sub">A escola inteira no bolso: cursos em vídeo e texto, testes com correcção automática, certificado verificado por QR e leitura offline.</div>
    <div class="stats">
      <div class="stat"><b>8</b><span>idiomas</span></div>
      <div class="stat"><b>100%</b><span>responsivo</span></div>
      <div class="stat"><b>24/7</b><span>no teu ritmo</span></div>
    </div>
    <div class="bottom">
      <div class="cta">Começar grátis</div>
      <div class="url">carsailms<b>.vercel.app</b></div>
    </div>
  </div>
</div></body></html>"""

def page_story():
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">{CSS_SHARED}
<style>
  .stage {{ width: 1080px; height: 1920px; }}
  .wrap {{ position: relative; height: 100%; padding: 96px 84px; display: flex; flex-direction: column; }}
  .headline {{ font-size: 108px; margin-top: 72px; }}
  .sub {{ font-size: 32px; margin-top: 30px; line-height: 1.6; }}
  .feats {{ margin-top: 64px; display: flex; flex-direction: column; gap: 28px; }}
  .feat {{ display: flex; align-items: center; gap: 22px; border: 1px solid rgba(253,186,116,0.35);
    border-radius: 24px; padding: 26px 30px; background: rgba(255,255,255,0.04); }}
  .feat .ic {{ width: 56px; height: 56px; border-radius: 16px; background: linear-gradient(135deg, #F97316, #EA580C);
    display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }}
  .feat b {{ font-size: 27px; display: block; }}
  .feat span {{ font-size: 20px; color: rgba(250,250,249,0.68); }}
  .stats2 {{ margin-top: 56px; display: flex; gap: 32px; }}
  .stats2 .st {{ flex: 1; border: 1px solid rgba(253,186,116,0.30); border-radius: 22px; padding: 30px 24px; text-align: center; background: rgba(255,255,255,0.04); }}
  .stats2 .st b {{ display: block; font-size: 56px; font-weight: 900; color: #FDBA74; }}
  .stats2 .st span {{ font-size: 18px; color: rgba(250,250,249,0.66); font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }}
  .cta {{ margin-top: auto; text-align: center; display: block; background: none; }}
  .cta .btn {{ display: inline-block; padding: 30px 72px; font-size: 34px; border-radius: 999px;
    background: linear-gradient(100deg, #F97316, #EA580C); font-weight: 900; }}
  .cta .url {{ display: block; margin-top: 28px; font-size: 28px; }}
  .cta .note {{ display: block; margin-top: 14px; font-size: 19px; color: rgba(250,250,249,0.55); }}
</style></head><body><div class="stage">
  <div class="glow-a"></div><div class="glow-b"></div><div class="grid-bg"></div>
  <div class="wrap">
    <div class="brand-row"><img src="assets/logo-white.png" alt="" style="height:56px;"><div class="brand-name" style="font-size:30px;">Carsai <span>LMS</span></div></div>
    <div class="kicker" style="margin-top:48px;">A plataforma de ensino de Moçambique</div>
    <div class="headline">Aprende hoje,<br><em>lidera amanhã.</em></div>
    <div class="sub">Cursos com certificado verificado, professores de verdade e uma app que funciona mesmo sem internet.</div>
    <div class="feats">
      <div class="feat"><div class="ic">▶</div><div><b>Aulas em vídeo, texto e PDF</b><span>No teu ritmo, com progresso guardado</span></div></div>
      <div class="feat"><div class="ic">✓</div><div><b>Certificado com QR público</b><span>Verificável por qualquer empregador</span></div></div>
      <div class="feat"><div class="ic">⚡</div><div><b>Estuda offline</b><span>Guarda aulas e lê sem dados</span></div></div>
      <div class="feat"><div class="ic">🏆</div><div><b>Pontos, medalhas e sequência</b><span>Gamificação que motiva todos os dias</span></div></div>
    </div>
    <div class="stats2">
      <div class="st"><b>8</b><span>idiomas</span></div>
      <div class="st"><b>100%</b><span>no teu ritmo</span></div>
      <div class="st"><b>24/7</b><span>sempre aberta</span></div>
    </div>
    <div class="cta">
      <div class="btn">Criar conta grátis</div>
      <div class="url">carsailms<b>.vercel.app</b></div>
      <div class="note">App disponível para Android · Web · Windows · Linux</div>
    </div>
  </div>
</div></body></html>"""

PAGES = [
    ('banner-og-1200x628', page_og(), 1200, 628),
    ('banner-quadrado-1080', page_square(), 1080, 1080),
    ('banner-story-1080x1920', page_story(), 1080, 1920),
]

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        for name, html, w, h in PAGES:
            hp = os.path.join(SRC, f'{name}.html')
            with open(hp, 'w') as f: f.write(html)
            pg = await browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
            await pg.goto('file://' + hp)
            await pg.wait_for_load_state('networkidle')
            await pg.evaluate("document.fonts.ready.then(()=>{})")
            await asyncio.sleep(0.6)
            await pg.screenshot(path=os.path.join(OUT, f'{name}.png'))
            await pg.close()
            print('OK', name)
        await browser.close()

asyncio.run(main())
print('BANNERS DONE')
