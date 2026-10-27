# -*- coding: utf-8 -*-
# Diagramas da documentação completa — estilo «Aurora Papel» (fundos claros)
import os
from playwright.sync_api import sync_playwright

ROOT = '/home/z/my-project'
OUT = os.path.join(ROOT, 'marketing', '_src', 'doc2')
os.makedirs(OUT, exist_ok=True)

BASE = """
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; background: #FDFAF5; }
  .canvas { padding: 26px 30px; }
  .row { display: flex; align-items: stretch; gap: 0; }
  .node { flex: 1; background: #FFFFFF; border: 1.5px solid #EBDCC8; border-radius: 14px;
    padding: 14px 12px 12px; text-align: center; position: relative;
    box-shadow: 0 6px 18px rgba(154,52,18,0.06); }
  .node .ic { width: 34px; height: 34px; margin: 0 auto 8px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, rgba(249,115,22,0.14), rgba(225,29,72,0.12)); }
  .node b { display: block; font-family: 'Sora', sans-serif; font-size: 13.5px; color: #2B2016; }
  .node span { display: block; font-size: 10.5px; color: #8A7462; margin-top: 3px; line-height: 1.4; }
  .arr { flex: none; width: 34px; display: flex; align-items: center; justify-content: center;
    color: #EA580C; font-weight: 800; font-size: 18px; }
  .badge { position: absolute; top: -9px; right: 10px; font-size: 9px; font-weight: 700;
    background: linear-gradient(96deg, #F97316, #E11D48); color: #fff; border-radius: 999px;
    padding: 2px 9px; letter-spacing: 0.04em; }
</style>
"""

ICONS = {
    'user': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>',
    'search': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16 16"/></svg>',
    'card': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/></svg>',
    'book': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    'award': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/></svg>',
    'wallet': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16.5 14.5h.01"/></svg>',
    'edit': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    'check': '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><polyline points="4 12.5 9.5 18 20 6.5"/></svg>',
}

def node(ic, title, sub, badge=None):
    b = f'<span class="badge">{badge}</span>' if badge else ''
    return f'<div class="node">{b}<div class="ic">{ICONS[ic]}</div><b>{title}</b><span>{sub}</span></div>'

ARR = '<div class="arr">→</div>'

D1 = f"""<!DOCTYPE html><html><head><meta charset="utf-8">{BASE}</head>
<body><div class="canvas" id="c" style="width:1160px">
  <div class="row">
    {node('user', 'Cria a conta', 'grátis, em segundos; 2FA opcional')}
    {ARR}{node('search', 'Descobre cursos', 'catálogo, filtros e prévia gratuita', 'catálogo')}
    {ARR}{node('card', 'Matricula-te', 'grátis, M-Pesa, e-Mola, cartão ou cupão')}
    {ARR}{node('book', 'Estuda', 'aulas offline, testes e trabalhos', 'sala de aula')}
    {ARR}{node('award', 'Certifica-te', 'PDF com QR de verificação pública')}
  </div>
</div></body></html>"""

D2 = f"""<!DOCTYPE html><html><head><meta charset="utf-8">{BASE}</head>
<body><div class="canvas" id="c" style="width:1160px">
  <div class="row">
    {node('card', 'Escolhe o método', 'automático ou transferência com comprovativo')}
    {ARR}{node('wallet', 'Paga', 'push M-Pesa/e-Mola · Stripe/PayPal · comprovativo', 'checkout')}
    {ARR}{node('check', 'Confirmação', 'API em segundos ou aprovação da equipa', 'pendente → aprovado')}
    {ARR}{node('book', 'Curso abre', 'inscrição activada + factura emitida')}
    {ARR}{node('edit', 'Formador recebe', 'parte creditada no ledger automaticamente')}
  </div>
</div></body></html>"""

PAGES = [('doc-fluxo-estudante', D1), ('doc-fluxo-pagamento', D2)]
for name, html in PAGES:
    with open(os.path.join(OUT, name + '.html'), 'w', encoding='utf-8') as f:
        f.write(html)

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, _ in PAGES:
        pg = b.new_context(viewport={'width': 1220, 'height': 220}, device_scale_factor=2).new_page()
        pg.goto('file://' + os.path.join(OUT, name + '.html'))
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(600)
        el = pg.locator('#c')
        el.screenshot(path=os.path.join(OUT, name + '.png'))
        print('OK', name)
    b.close()
print('DIAGRAMS DONE')
