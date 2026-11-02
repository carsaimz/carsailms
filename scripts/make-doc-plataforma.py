# -*- coding: utf-8 -*-
# Carsai LMS — Documentação COMPLETA da plataforma (PDF A4)
# Capa «Aurora» (HTML → html2poster.js) | Corpo: ReportLab (kit doc_kit) | Merge pypdf
import os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doc_kit import (Kit, TocDocTemplate, footer_factory, S, _first_content,
                     PAGE_BG, PAGE_W, PAGE_H, MARGIN, HEADER_FILL, TEXT_PRIMARY, TEXT_MUTED)
import doc_part1, doc_part2, doc_part3

ROOT = '/home/z/my-project'
BRAND = os.path.join(ROOT, 'marketing', '_src', 'brand')
DOC2 = os.path.join(ROOT, 'marketing', '_src', 'doc2')
OUT_BODY = os.path.join(ROOT, 'marketing', '_src', 'doc2', 'corpo-completa.pdf')
OUT_CAPA = os.path.join(ROOT, 'marketing', '_src', 'doc2', 'capa-completa.pdf')
OUT_FINAL = os.path.join(ROOT, 'marketing', 'carsailms-documentacao-completa.pdf')

VER = 'v2.141.0 · Outubro de 2026'
DOC_TITLE = 'Carsai LMS — Documentação Completa da Plataforma'

# ── 1. capa HTML ──
CAPA = """<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { font-family: 'Inter', sans-serif; background: #0B0B12; }
.poster { width: 794px; height: 1123px; position: relative; overflow: hidden; color: #F4F4F8;
  background: radial-gradient(680px 520px at 90% -10%, #1D1032 0%, rgba(29,16,50,0) 60%),
              radial-gradient(600px 500px at -12% 108%, #0F1B36 0%, rgba(15,27,54,0) 58%),
              linear-gradient(168deg, #0B0B12 0%, #0D0D19 55%, #131022 100%); }
.aurora { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.aurora i { position: absolute; border-radius: 50%; display: block; }
.au-a { width: 60%; height: 60%; right: -16%; top: -16%;
  background: radial-gradient(circle, rgba(249,115,22,0.30) 0%, rgba(249,115,22,0) 68%); }
.au-b { width: 50%; height: 50%; left: -18%; bottom: -22%;
  background: radial-gradient(circle, rgba(225,29,72,0.22) 0%, rgba(225,29,72,0) 68%); }
.au-c { width: 44%; height: 44%; right: 4%; bottom: -16%;
  background: radial-gradient(circle, rgba(124,58,237,0.20) 0%, rgba(124,58,237,0) 70%); }
.noise { position: absolute; inset: 0; opacity: 0.045; pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
  background-size: 160px 160px; }
.gridlines { position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 56px 56px;
  -webkit-mask-image: radial-gradient(ellipse 90% 80% at 50% 40%, #000 30%, transparent 100%); }
.wrap { position: relative; height: 100%; padding: 56px 58px 44px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 13px; }
.brand img { height: 48px; }
.brand-name { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 24px; }
.brand-name em { font-style: normal; color: #FB923C; }
.kicker { display: inline-flex; align-items: center; gap: 11px; font-size: 12.5px; font-weight: 600;
  letter-spacing: 0.32em; text-transform: uppercase; color: rgba(244,244,248,0.66); }
.kicker::before { content: ''; width: 26px; height: 3px; border-radius: 2px;
  background: linear-gradient(90deg, #F97316, #E11D48); }
h1 { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 54px; line-height: 1.06;
  letter-spacing: -0.025em; margin: 26px 0 20px; }
.grad { background: linear-gradient(94deg, #FDBA74 0%, #FB923C 42%, #FB7185 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
.sub { font-size: 17.5px; line-height: 1.6; color: rgba(244,244,248,0.72); max-width: 560px; }
.sub b { color: #F4F4F8; font-weight: 600; }
.chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; max-width: 580px; }
.chip { border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.05);
  border-radius: 999px; padding: 9px 18px; font-size: 14px; font-weight: 600; color: #FFEDD5; }
.covers { margin-top: auto; }
.covers-t { font-size: 11px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase;
  color: rgba(244,244,248,0.45); margin-bottom: 14px; }
.covers-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 620px; }
.cv { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border-radius: 14px;
  background: linear-gradient(165deg, rgba(255,255,255,0.075), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,255,255,0.10); font-size: 13.5px; font-weight: 600; }
.cv i { width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(90deg,#F97316,#E11D48); }
.bottom { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; }
.ver { font-size: 12.5px; color: rgba(244,244,248,0.55); line-height: 1.7; }
.ver b { color: #F4F4F8; }
.qr-line { display: flex; align-items: center; gap: 14px; }
.qr-card { background: #FFF; border-radius: 14px; padding: 9px; display: inline-block;
  box-shadow: 0 14px 36px rgba(0,0,0,0.45); }
.qr-tx b { display: block; font-size: 13.5px; }
.qr-tx span { font-size: 11px; color: rgba(244,244,248,0.55); }
</style></head><body><div class="poster">
  <div class="aurora"><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i></div>
  <div class="gridlines"></div><div class="noise"></div>
  <div class="wrap">
    <div class="brand"><img src="../assets/logo-white.png"><span class="brand-name">Carsai <em>LMS</em></span></div>
    <div style="margin-top:64px">
      <span class="kicker">Guia completo da plataforma</span>
      <h1>Como usar tudo.<br><span class="grad">Página por página.</span></h1>
      <p class="sub">A documentação explicativa e detalhista da Carsai LMS: criar conta, estudar, pagar,
      certificar, ensinar, gerir instituições e administrar — <b>cada página, cada passo, cada acção</b>,
      do lado do estudante, do formador e da equipa.</p>
      <div class="chips">
        <span class="chip">26 capítulos</span><span class="chip">Estudante</span>
        <span class="chip">Formador</span><span class="chip">Instituição</span>
        <span class="chip">Administração</span><span class="chip">8 idiomas</span>
      </div>
    </div>
    <div class="covers">
      <div class="covers-t">O que vais encontrar</div>
      <div class="covers-grid">
        <div class="cv"><i></i>Conta, 2FA e segurança</div>
        <div class="cv"><i></i>Catálogo, matrícula e pagamentos</div>
        <div class="cv"><i></i>Sala de aula, offline e testes</div>
        <div class="cv"><i></i>Certificados com verificação QR</div>
        <div class="cv"><i></i>Editor de cursos e boletim</div>
        <div class="cv"><i></i>Ganhos, saques e instituição</div>
        <div class="cv"><i></i>Administração completa</div>
        <div class="cv"><i></i>FAQ, erros e glossário</div>
      </div>
      <div class="bottom">
        <div class="ver"><b>Carsai LMS __VER0__</b> · __VER1__<br>
        carsailms.vercel.app · Carsai Mozambique</div>
        <div class="qr-line">
          <div class="qr-card"><img src="../assets/qr.png" width="92" height="92"></div>
          <div class="qr-tx"><b>Aponta a câmara</b><span>carsailms.vercel.app</span></div>
        </div>
      </div>
    </div>
  </div>
</div></body></html>"""

with open(os.path.join(BRAND, 'doc-capa-completa.html'), 'w', encoding='utf-8') as f:
    f.write(CAPA.replace('__VER0__', VER.split(' · ')[0]).replace('__VER1__', VER.split(' · ')[1]))

# ── 2. corpo (ReportLab) ──
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, PageBreak
from reportlab.platypus.tableofcontents import TableOfContents

story = []
toc = TableOfContents()
toc.levelStyles = [
    ParagraphStyle('TOC1', fontName='FreeSerif', fontSize=11.5, leading=20, leftIndent=6, textColor=TEXT_PRIMARY),
    ParagraphStyle('TOC2', fontName='FreeSerif', fontSize=10, leading=16, leftIndent=26, textColor=TEXT_MUTED),
]
story.append(Paragraph('<b>Índice</b>', ParagraphStyle('TOCT', fontName='FreeSerif', fontSize=20,
             leading=26, textColor=HEADER_FILL, spaceAfter=14)))
story.append(toc)
story.append(PageBreak())

K = Kit(story)
doc_part1.build(K)
doc_part2.build(K)
doc_part3.build(K)

doc = TocDocTemplate(OUT_BODY, pagesize=(PAGE_W, PAGE_H),
                     leftMargin=MARGIN, rightMargin=MARGIN, topMargin=MARGIN + 14, bottomMargin=MARGIN + 6,
                     title=DOC_TITLE, author='Z.ai', creator='Z.ai',
                     subject='Documentação completa de utilização da plataforma Carsai LMS')
doc.multiBuild(story, onFirstPage=footer_factory(DOC_TITLE), onLaterPages=footer_factory(DOC_TITLE))
print('BODY OK:', OUT_BODY)

# ── 3. capa (html2poster) ──
r = subprocess.run(['node', os.path.join(ROOT, 'skills', 'pdf', 'scripts', 'html2poster.js'),
                    os.path.join(BRAND, 'doc-capa-completa.html'),
                    '--output', OUT_CAPA, '--width', '794px'],
                   capture_output=True, text=True)
print(r.stdout[-500:] if r.returncode == 0 else r.stderr[-800:])
assert r.returncode == 0, 'html2poster falhou'

# ── 4. merge + metadados ──
from pypdf import PdfReader, PdfWriter
from pypdf._page import PageObject
w = PdfWriter()
rd_body = PdfReader(OUT_BODY)
BW, BH = float(rd_body.pages[0].mediabox.width), float(rd_body.pages[0].mediabox.height)
rd_capa = PdfReader(OUT_CAPA)
for p in rd_capa.pages:
    p.scale_to(BW, BH)   # normaliza a capa exactamente ao tamanho do corpo
    w.add_page(p)
for p in rd_body.pages:
    w.add_page(p)
w.add_metadata({'/Title': DOC_TITLE, '/Author': 'Z.ai', '/Creator': 'Z.ai',
                '/Subject': 'Documentação completa de utilização da plataforma Carsai LMS — estudante, formador, instituição e administração'})
with open(OUT_FINAL, 'wb') as f:
    w.write(f)
print('FINAL OK:', OUT_FINAL, os.path.getsize(OUT_FINAL) // 1024, 'KB')
