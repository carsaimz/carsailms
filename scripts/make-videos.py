# Carsai LMS — Comerciais de vídeo (TTS + ffmpeg)
# Cenas em HTML 1280x720 → screenshots → narração TTS por cena → segmentos
# ffmpeg (zoom Ken Burns + fade in/out + áudio) → concat final.
import asyncio, os, subprocess, json, sys
from playwright.async_api import async_playwright

ROOT = '/home/z/my-project'
SRC = os.path.join(ROOT, 'marketing', '_src')
VID = os.path.join(ROOT, 'marketing', 'videos')
TMP = os.path.join(VID, '.tmp')
os.makedirs(TMP, exist_ok=True)

VOICE, SPEED = 'kazi', 1.35
W, H = 1280, 720
FPS = 25

BASE_CSS = """
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { font-family: 'Inter', sans-serif; background: #17110C; }
  .stage { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #17110C; color: #FAFAF9; }
  .glow-a { position: absolute; width: 70%; height: 80%; right: -16%; top: -22%;
    background: radial-gradient(circle, rgba(234,88,12,0.42) 0%, rgba(234,88,12,0) 70%); }
  .glow-b { position: absolute; width: 60%; height: 70%; left: -18%; bottom: -26%;
    background: radial-gradient(circle, rgba(225,29,72,0.30) 0%, rgba(225,29,72,0) 70%); }
  .grid-bg { position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
    background-size: 56px 56px; }
  .brand { position: absolute; top: 44px; left: 64px; display: flex; align-items: center; gap: 12px; z-index: 3; }
  .brand img { height: 40px; }
  .brand b { font-size: 20px; font-weight: 800; }
  .brand b span { color: #F97316; }
  .tag { position: absolute; top: 52px; right: 64px; font-size: 14px; font-weight: 600;
    letter-spacing: 0.26em; text-transform: uppercase; color: rgba(250,250,249,0.5); z-index: 3; }
  .center { position: relative; z-index: 2; height: 100%; display: flex; flex-direction: column;
    justify-content: center; padding: 0 96px; }
  .kicker { font-size: 17px; font-weight: 600; letter-spacing: 0.30em; text-transform: uppercase;
    color: #FDBA74; margin-bottom: 22px; }
  h1 { font-size: 84px; font-weight: 900; line-height: 1.05; letter-spacing: -0.02em; }
  h1 em { font-style: normal; color: #F97316; }
  h2 { font-size: 68px; font-weight: 900; line-height: 1.08; letter-spacing: -0.02em; }
  h2 em { font-style: normal; color: #F97316; }
  .sub { margin-top: 24px; font-size: 27px; line-height: 1.5; color: rgba(250,250,249,0.80); max-width: 900px; }
  .pills { margin-top: 34px; display: flex; gap: 14px; flex-wrap: wrap; }
  .pill { border: 1px solid rgba(253,186,116,0.5); color: #FFEDD5; border-radius: 999px;
    padding: 10px 22px; font-size: 19px; font-weight: 600; }
  .big75 { display: flex; align-items: center; gap: 30px; }
  .big75 b { font-size: 200px; font-weight: 900; line-height: 1; color: #F97316; }
  .urlrow { margin-top: 40px; font-size: 30px; font-weight: 700; }
  .urlrow b { color: #F97316; }
</style>
"""

def frame(kicker, body, sub=None, pills=None, url=None):
    pills_html = ''.join(f'<div class="pill">{p}</div>' for p in (pills or []))
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">{BASE_CSS}</head><body>
<div class="stage"><div class="glow-a"></div><div class="glow-b"></div><div class="grid-bg"></div>
<div class="brand"><img src="../assets/logo-white.png"><b>Carsai <span>LMS</span></b></div>
<div class="tag">{kicker}</div>
<div class="center">{body}
{f'<div class="sub">{sub}</div>' if sub else ''}
{f'<div class="pills">{pills_html}</div>' if pills_html else ''}
{f'<div class="urlrow">{url}</div>' if url else ''}
</div></div></body></html>"""

VID1 = [
    ('A tua escola cabe no bolso.',
     frame('Carsai LMS · Moçambique', '<h1>A tua escola<br>cabe <em>no bolso.</em></h1>',
           'Cursos com certificado, no telemóvel, no teu ritmo.',
           ['Android · Web · Windows · Linux'])),
    ('Cursos',
     frame('Aprende ao teu ritmo', '<h2>Cursos em vídeo,<br>texto e <em>PDF</em></h2>',
           'Progresso guardado aula a aula, em qualquer dispositivo.')),
    ('Gamificação',
     frame('Motivação diária', '<h2>Testa. Ganha pontos.<br><em>Sobe no ranking.</em></h2>',
           'Correcção automática, medalhas e sequência de estudo.')),
    ('Certificado',
     frame('Prova as tuas competências', '<h2>Certificado com<br><em>QR público</em></h2>',
           'Qualquer empregador verifica em segundos.')),
    ('Offline',
     frame('Sem internet? Sem problema.', '<h2>Funciona mesmo<br><em>sem internet.</em></h2>',
           None, None, 'carsailms<b>.vercel.app</b> — aprende hoje, lidera amanhã.')),
]
NARR1 = [
    'A tua escola cabe no bolso.',
    'Cursos em vídeo, texto e PDF — sempre ao teu ritmo.',
    'Testa os teus conhecimentos e ganha pontos, medalhas e sequência.',
    'No fim, um certificado com QR que qualquer empregador verifica.',
    'E funciona até sem internet. Carsai LMS — aprende hoje, lidera amanhã. Conta grátis em carsailms ponto vercel ponto app.',
]

VID2 = [
    ('Para formadores',
     frame('Carsai LMS · Moçambique', '<h1>Ensina.<br><em>Recebe.</em></h1>',
           'A plataforma de ensino feita para Moçambique.')),
    ('Publica',
     frame('O teu conteúdo, ao vivo', '<h2>Publica o<br><em>teu curso</em></h2>',
           'Vídeo, texto, PDF, testes e trabalhos — a IA ajuda a criar.',
           ['Editor completo', 'Prévia do certificado', 'IA integrada'])),
    ('Boletim',
     frame('Acompanha cada aluno', '<h2>Boletim de notas<br><em>completo</em></h2>',
           'Notas por teste, progresso e tempo de estudo — com exportação CSV.')),
    ('Recebe',
     frame('Receita justa', '<div class="big75"><b>75%</b><h2 style="font-size:56px">de cada venda<br>é <em>teu</em></h2></div>',
           'Recebimentos locais por M-Pesa e e-Mola, com saques e recibo.')),
    ('CTA',
     frame('Formador verificado', '<h1>Torna-te<br><em>formador.</em></h1>',
           None, None, 'carsailms<b>.vercel.app</b>')),
]
NARR2 = [
    'Ensina em Moçambique. E recebe por isso.',
    'Publica cursos com vídeo, texto, testes e trabalhos — a IA ajuda.',
    'O boletim de notas mostra notas, progresso e tempo de estudo de cada aluno.',
    'Leva até 75% de cada venda, com recebimentos por M-Pesa e e-Mola.',
    'Carsai LMS. Torna-te formador em carsailms ponto vercel ponto app.',
]

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print('CMD FAIL:', ' '.join(cmd[:6]), '...\n', r.stderr[-900:])
        raise SystemExit(1)

def dur(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                          '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(out.stdout.strip())

async def render_frames(vid, prefix):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1)
        for i, (_, html) in enumerate(vid):
            hp = os.path.join(SRC, 'video-frames', f'{prefix}-{i}.html')
            with open(hp, 'w') as f: f.write(html)
            await pg.goto('file://' + hp)
            await pg.wait_for_load_state('networkidle')
            await asyncio.sleep(0.4)
            await pg.screenshot(path=os.path.join(TMP, f'{prefix}-f{i}.png'))
        await b.close()

def tts_all(narrs, prefix):
    for i, t in enumerate(narrs):
        out = os.path.join(TMP, f'{prefix}-n{i}.wav')
        run(['z-ai', 'tts', '-i', t, '-o', out, '--voice', VOICE, '--speed', str(SPEED)])
        print(f'  TTS {prefix}-n{i}: {dur(out):.1f}s')

def build_video(vid, narrs, prefix, out_name):
    n = len(vid)
    # duração por cena: narração + 1.1s de respiro (mín 3.2s)
    durs = [max(dur(os.path.join(TMP, f'{prefix}-n{i}.wav')) + 0.7, 2.8) for i in range(n)]
    print(f'  durações: {[round(d,1) for d in durs]} total={sum(durs):.1f}s')
    segs = []
    for i in range(n):
        seg = os.path.join(TMP, f'{prefix}-s{i}.mp4')
        d = durs[i]
        fade_out = max(d - 0.5, 0)
        vf = (f"scale={W}:{H},"
              f"zoompan=z='min(1.0+0.0007*on/{FPS},1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={int(d*FPS)}:s={W}x{H}:fps={FPS},"
              f"fade=t=in:st=0:d=0.45,fade=t=out:st={fade_out:.2f}:d=0.45,format=yuv420p")
        af = f"adelay=350|350,apad"
        run(['ffmpeg', '-y', '-loop', '1', '-i', os.path.join(TMP, f'{prefix}-f{i}.png'),
             '-i', os.path.join(TMP, f'{prefix}-n{i}.wav'),
             '-t', f'{d:.3f}', '-vf', vf, '-af', af,
             '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
             '-c:a', 'aac', '-b:a', '128k', '-shortest', seg])
        segs.append(seg)
    lst = os.path.join(TMP, f'{prefix}-list.txt')
    with open(lst, 'w') as f:
        for s in segs:
            f.write(f"file '{s}'\n")
    out = os.path.join(VID, out_name)
    run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out])
    print(f'  OK {out_name}: {dur(out):.1f}s, {os.path.getsize(out)//1024} KB')

async def main():
    os.makedirs(os.path.join(SRC, 'video-frames'), exist_ok=True)
    only = sys.argv[1] if len(sys.argv) > 1 else 'all'
    jobs = [
        (VID1, NARR1, 'v1', 'comercial-estudantes-30s.mp4'),
        (VID2, NARR2, 'v2', 'comercial-formadores-25s.mp4'),
    ]
    if only in ('v1', 'v2'):
        jobs = [j for j in jobs if j[2] == only]
    for (vid, narrs, prefix, name) in jobs:
        print(f'=== {name} ===')
        await render_frames(vid, prefix)
        tts_all(narrs, prefix)
        build_video(vid, narrs, prefix, name)

asyncio.run(main())
print('VIDEOS DONE')
