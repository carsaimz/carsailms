# Carsai LMS — Pacote de Marketing

Materiais oficiais de marketing da **Carsai LMS** (v2.140.0), prontos a usar e a
regenerar. Tudo é gerado a partir das fontes em `_src/` (HTML + scripts) — nada
é desenhado à mão, tudo é reproduzível.

## Conteúdo

| Pasta / ficheiro | O que é | Formatos |
|---|---|---|
| `banners/` | 3 banners da marca: link preview (OG), post quadrado, story vertical | PNG @2x (2400×1256 / 2160×2160 / 2160×3840) |
| `posters/` | 2 posters A4: «Para estudantes» e «Para formadores» | PDF vectorial + PNG |
| `videos/` | 2 comerciais com narração em português (TTS) | MP4 H.264+AAC 1280×720 |
| `carsailms-documentacao-tecnica.pdf` | Documentação técnica completa da plataforma (13 capítulos, 11 páginas) | PDF A4 |

## Como usar

- **Redes sociais / WhatsApp**: usar os PNG de `banners/` (quadrado para feed,
  story para Instagram/WhatsApp Status, OG para links partilhados).
- **Impresso / apresentações**: os PDF de `posters/` são vectoriais — imprimir em
  A4/A3 sem perda de qualidade; os PNG servem para partilhar no chat.
- **Vídeo**: os MP4 funcionam em WhatsApp, Facebook, Instagram e YouTube
  (720p, 16:9). Roteiros e tabela de cenas em `videos/roteiros.md`.
- **Investidores / instituições / equipa técnica**: o PDF de documentação técnica
  resume toda a plataforma (arquitectura, dados, API, segurança, app nativa,
  i18n, monetização, cron, CI/CD e operação).

## Mensagens oficiais

- **Tagline**: «Aprende hoje, lidera amanhã»
- **URL**: `carsailms.vercel.app` · **Marca**: Carsai LMS · Carsai Mozambique
- **Afirmações verificáveis usadas nos materiais**: 8 idiomas · certificado com
  QR público · modo offline · app Android/Web/Windows/Linux · até **75%** de
  cada venda para formador verificado · M-Pesa e e-Mola · gratuita para criar conta.

## Regenerar tudo

```bash
python3 scripts/make-banners.py         # banners (Playwright)
node skills/pdf/scripts/html2poster.js marketing/_src/poster-estudantes.html \
  --output marketing/posters/poster-estudantes-a4.pdf --width 720px
python3 scripts/make-videos.py          # comerciais (TTS + ffmpeg)
python3 scripts/make-doc-tecnica.py     # corpo da documentação (ReportLab)
```

Cores da marca: laranja `#F97316`/`#EA580C`, rosa `#E11D48`, fundo escuro
`#17110C`, papel claro `#FFF8F1`. Logos em `marketing/_src/assets/` e
`public/brand/`.
