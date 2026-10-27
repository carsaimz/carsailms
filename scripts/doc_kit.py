# -*- coding: utf-8 -*-
# Carsai LMS — Kit da documentação completa (ReportLab) — paleta «Aurora Papel»
import os, sys, hashlib
ROOT = '/home/z/my-project'
sys.path.insert(0, os.path.join(ROOT, 'skills', 'pdf', 'scripts'))

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                                PageBreak, KeepTogether, CondPageBreak, Image, HRFlowable)
from reportlab.platypus.tableofcontents import TableOfContents
from PIL import Image as PILImage

FONT_DIR = '/usr/share/fonts'
pdfmetrics.registerFont(TTFont('NotoSerifSC', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('NotoSerifSC-Bold', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Bold.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif', f'{FONT_DIR}/truetype/freefont/FreeSerif.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Bold', f'{FONT_DIR}/truetype/freefont/FreeSerifBold.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Italic', f'{FONT_DIR}/truetype/freefont/FreeSerifItalic.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-BoldItalic', f'{FONT_DIR}/truetype/freefont/FreeSerifBoldItalic.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', f'{FONT_DIR}/truetype/dejavu/DejaVuSansMono.ttf'))
registerFontFamily('NotoSerifSC', normal='NotoSerifSC', bold='NotoSerifSC-Bold')
registerFontFamily('FreeSerif', normal='FreeSerif', bold='FreeSerif-Bold',
                   italic='FreeSerif-Italic', boldItalic='FreeSerif-BoldItalic')
registerFontFamily('DejaVuSans', normal='DejaVuSans', bold='DejaVuSans')
from pdf import install_font_fallback
install_font_fallback()

# ── Paleta «Aurora Papel» (corpo claro quente, acento laranja da marca) ──
PAGE_BG      = colors.HexColor('#FDFAF5')
CARD_BG      = colors.HexColor('#F8EFE3')
TABLE_STRIPE = colors.HexColor('#FBF4E9')
HEADER_FILL  = colors.HexColor('#9A3412')
BORDER       = colors.HexColor('#EBDCC8')
ACCENT       = colors.HexColor('#EA580C')
TEXT_PRIMARY = colors.HexColor('#2B2016')
TEXT_MUTED   = colors.HexColor('#8A7462')

MARGIN = 58
PAGE_W, PAGE_H = A4
AVAIL_W = PAGE_W - 2 * MARGIN
AVAIL_H = PAGE_H - 2 * MARGIN
H1_THRESHOLD = AVAIL_H * 0.25

S = {}
S['h1'] = ParagraphStyle('H1', fontName='FreeSerif', fontSize=19, leading=25, textColor=HEADER_FILL,
                         spaceBefore=18, spaceAfter=10)
S['h2'] = ParagraphStyle('H2', fontName='FreeSerif', fontSize=14, leading=19, textColor=TEXT_PRIMARY,
                         spaceBefore=14, spaceAfter=7)
S['h3'] = ParagraphStyle('H3', fontName='FreeSerif', fontSize=11.5, leading=16, textColor=HEADER_FILL,
                         spaceBefore=10, spaceAfter=5)
S['body'] = ParagraphStyle('Body', fontName='FreeSerif', fontSize=10.5, leading=16.5,
                           textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceAfter=9)
S['bullet'] = ParagraphStyle('Bullet', fontName='FreeSerif', fontSize=10.5, leading=16,
                             textColor=TEXT_PRIMARY, alignment=TA_LEFT, leftIndent=14, spaceAfter=5)
S['caption'] = ParagraphStyle('Caption', fontName='FreeSerif', fontSize=8.5, leading=12,
                              textColor=TEXT_MUTED, alignment=TA_CENTER, spaceBefore=3, spaceAfter=6)
S['th'] = ParagraphStyle('TH', fontName='FreeSerif', fontSize=9.5, leading=13, textColor=colors.white,
                         alignment=TA_LEFT)
S['td'] = ParagraphStyle('TD', fontName='FreeSerif', fontSize=9.5, leading=13, textColor=TEXT_PRIMARY,
                         alignment=TA_LEFT)
S['quote'] = ParagraphStyle('Quote', fontName='FreeSerif-Italic', fontSize=10.5, leading=16,
                            textColor=TEXT_MUTED, leftIndent=24, spaceBefore=6, spaceAfter=10)

_first_content = {'page': None}

def add_heading(text, level=0, first=False):
    key = 'h_' + hashlib.md5(text.encode()).hexdigest()[:8]
    st = S['h1'] if level == 0 else S['h2']
    p = Paragraph(f'<a name="{key}"/><b>{text}</b>', st)
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    if first:
        p.is_first_content = True
    return p

def safe_keep(elements):
    total = 0
    for el in elements:
        w, hh = el.wrap(AVAIL_W, AVAIL_H)
        total += hh
    if total <= AVAIL_H * 0.4:
        return [KeepTogether(elements)]
    return [KeepTogether(elements[:2])] + elements[2:]

class Kit:
    """API de conteúdo partilhada pelos módulos de capítulos."""
    def __init__(self, story):
        self.story = story

    def h1(self, num, title, first=False):
        self.story.append(CondPageBreak(H1_THRESHOLD))
        self.story.append(add_heading(f'{num}. {title}', 0, first))
        self.story.append(HRFlowable(width='100%', color=ACCENT, thickness=1.2, spaceBefore=0, spaceAfter=10))

    def h2(self, text):
        self.story.append(add_heading(text, 1))

    def h3(self, text):
        self.story.append(Paragraph(f'<b>{text}</b>', S['h3']))

    def body(self, txt):
        self.story.append(Paragraph(self._g(txt), S['body']))

    @staticmethod
    def _g(txt):
        """cola o travessão à palavra anterior para nunca começar linha"""
        return txt.replace(' — ', '&nbsp;— ')

    def bullets(self, items):
        for it in items:
            self.story.append(Paragraph(f'•&nbsp;&nbsp;{self._g(it)}', S['bullet']))
        self.story.append(Spacer(1, 5))

    def steps(self, items, title=None):
        """Lista numerada de passos (para fluxos passo-a-passo)."""
        rows = []
        if title:
            rows.append([Paragraph(f'<b>{title}</b>', S['h3'])])
        for i, it in enumerate(items, 1):
            rows.append([Paragraph(f'<b>{i}.</b>&nbsp;&nbsp;{self._g(it)}', S['bullet'])])
        t = Table([[r] for r in rows], colWidths=[AVAIL_W - 16], hAlign='CENTER')
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), CARD_BG),
            ('BOX', (0, 0), (-1, -1), 0.8, BORDER),
            ('LEFTPADDING', (0, 0), (-1, -1), 12),
            ('RIGHTPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('BOTTOMPADDING', (0, -1), (-1, -1), 8)]))
        self.story.append(Spacer(1, 6))
        self.story.append(t)
        self.story.append(Spacer(1, 10))

    def tbl(self, headers, rows, ratios, caption=None):
        col_w = [r * AVAIL_W for r in ratios]
        assert abs(sum(ratios) - 1.0) < 0.01
        data = [[Paragraph(f'<b>{h}</b>', S['th']) for h in headers]]
        for r in rows:
            data.append([Paragraph(self._g(c), S['td']) for c in r])
        t = Table(data, colWidths=col_w, hAlign='CENTER', repeatRows=1)
        st = [('BACKGROUND', (0, 0), (-1, 0), HEADER_FILL),
              ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
              ('GRID', (0, 0), (-1, -1), 0.5, BORDER),
              ('LEFTPADDING', (0, 0), (-1, -1), 7),
              ('RIGHTPADDING', (0, 0), (-1, -1), 7),
              ('TOPPADDING', (0, 0), (-1, -1), 5),
              ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]
        for i in range(1, len(data)):
            st.append(('BACKGROUND', (0, i), (-1, i), colors.white if i % 2 == 1 else TABLE_STRIPE))
        t.setStyle(TableStyle(st))
        parts = [Spacer(1, 10), t]
        if caption:
            parts += [Spacer(1, 2), Paragraph(caption, S['caption'])]
        parts.append(Spacer(1, 8))
        if len(rows) <= 12:
            self.story.extend(safe_keep(parts))
        else:
            self.story.extend(parts)

    def diagram(self, path, caption, max_h=250):
        img = PILImage.open(path)
        ow, oh = img.size
        ratio = min(AVAIL_W / ow, max_h / oh, 1.0)
        el = Image(path, width=ow * ratio, height=oh * ratio)
        self.story.extend(safe_keep([Spacer(1, 10), el, Spacer(1, 2), Paragraph(caption, S['caption'])]))
        self.story.append(Spacer(1, 8))

    def callout(self, big, label):
        t = Table([[Paragraph(f'<b>{big}</b>', ParagraphStyle('CB', fontName='FreeSerif', fontSize=17,
                                                              leading=21, textColor=ACCENT, alignment=TA_CENTER))],
                   [Paragraph(label, ParagraphStyle('CL', fontName='FreeSerif', fontSize=9, leading=12,
                                                    textColor=TEXT_MUTED, alignment=TA_CENTER))]],
                  colWidths=[300], hAlign='CENTER')
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), CARD_BG),
                               ('BOX', (0, 0), (-1, -1), 1, ACCENT),
                               ('TOPPADDING', (0, 0), (-1, -1), 8),
                               ('BOTTOMPADDING', (0, 0), (-1, -1), 8)]))
        self.story.append(KeepTogether([Spacer(1, 6), t, Spacer(1, 8)]))

    def tip(self, txt):
        """Nota destacada de dica/atenção."""
        t = Table([[Paragraph(self._g(txt), ParagraphStyle('TIP', fontName='FreeSerif', fontSize=9.8, leading=14.5,
                                                  textColor=TEXT_PRIMARY, alignment=TA_LEFT))]],
                  colWidths=[AVAIL_W], hAlign='CENTER')
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), TABLE_STRIPE),
                               ('LINEBEFORE', (0, 0), (0, -1), 2.5, ACCENT),
                               ('LEFTPADDING', (0, 0), (-1, -1), 12),
                               ('RIGHTPADDING', (0, 0), (-1, -1), 10),
                               ('TOPPADDING', (0, 0), (-1, -1), 7),
                               ('BOTTOMPADDING', (0, 0), (-1, -1), 7)]))
        self.story.append(KeepTogether([Spacer(1, 4), t, Spacer(1, 8)]))

ROMAN = {1: 'i', 2: 'ii', 3: 'iii', 4: 'iv', 5: 'v'}

def footer_factory(doc_title):
    def footer(canvas, doc):
        canvas.saveState()
        canvas.setStrokeColor(BORDER)
        canvas.setLineWidth(0.6)
        canvas.line(MARGIN, PAGE_H - MARGIN + 16, PAGE_W - MARGIN, PAGE_H - MARGIN + 16)
        canvas.setFont('FreeSerif', 7.5)
        canvas.setFillColor(TEXT_MUTED)
        canvas.drawString(MARGIN, PAGE_H - MARGIN + 22, doc_title)
        canvas.drawRightString(PAGE_W - MARGIN, PAGE_H - MARGIN + 22, 'Carsai Mozambique')
        fc = _first_content['page']
        if fc is not None and doc.page >= fc:
            label = str(doc.page - fc + 1)
        else:
            label = ROMAN.get(doc.page, str(doc.page))
        canvas.setFont('FreeSerif', 9)
        canvas.drawCentredString(PAGE_W / 2, 0.45 * inch, label)
        canvas.restoreState()
    return footer

class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))
        if hasattr(flowable, 'is_first_content'):
            if _first_content['page'] is None or self.page < _first_content['page']:
                _first_content['page'] = self.page
