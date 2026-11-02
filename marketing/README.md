# Carsai LMS — Pacote de Marketing

Materiais oficiais de marketing da **Carsai LMS** (v2.141.0), prontos a usar e a
regenerar. Tudo é gerado a partir das fontes em `_src/` e dos scripts em
`scripts/` — nada é desenhado à mão, tudo é reproduzível.

O kit usa o sistema de marca **«Aurora»**: fundos escuros neutros com campos de
gradiente aurora (laranja → rosa → violeta), cartões em vidro, tipografia
**Sora** (títulos) + **Inter** (texto) e um mockup de telemóvel que mostra a UI
real da aplicação. Nos materiais impressos há um **código QR real** que abre
`https://carsailms.vercel.app`.

## Conteúdo

| Pasta / ficheiro | O que é | Formatos |
|---|---|---|
| `banners/` | 3 banners «Aurora»: link preview (OG), post quadrado, story vertical — com telemóvel, chips e estatísticas | PNG @2× (2400×1256 / 2160×2160 / 2160×3840) |
| `posters/` | 2 posters A4: «Para estudantes» e «Para formadores» (o dos formadores traz a barra da repartição 75/25) | PDF vectorial (794×1123) + PNG @2× |
| `carsailms-documentacao-completa.pdf` | **Documentação completa da plataforma** — 26 capítulos, 28 páginas: cada página, cada passo, cada acção (estudante, formador, instituição e administração), com FAQ, descodificador de erros e glossário | PDF A4 |
| `carsailms-documentacao-tecnica.pdf` | Documentação técnica — 13 capítulos: arquitectura, stack, base de dados, API, segurança, app nativa, i18n, monetização, cron, CI/CD e operação | PDF A4 |
| `_src/brand/` | Fontes HTML de tudo (banners, posters, capa da documentação) + `assets/` com logos e QR | HTML + PNG |

## Como usar

- **Redes sociais / WhatsApp**: usar os PNG de `banners/` (quadrado para feed,
  story para Instagram/WhatsApp Status, OG para links partilhados).
- **Impresso / apresentações**: os PDF de `posters/` são vectoriais — imprimir em
  A4/A3 sem perda de qualidade; os PNG servem para partilhar no chat. O QR é
  legível no papel e no ecrã.
- **Onboarding / suporte / formação**: a `carsailms-documentacao-completa.pdf`
  é o manual de utilização — envia o capítulo certo em vez de explicar de novo
  (índice clicável; capítulos 2–14 estudante, 15–20 formador/instituição,
  21–22 administração, 24–26 FAQ/erros/glossário).
- **Investidores / parceiros técnicos**: a `carsailms-documentacao-tecnica.pdf`
  resume arquitectura e operação ao nível de engenharia.

## Mensagens oficiais

- **Tagline**: «Aprende hoje, lidera amanhã»
- **URL**: `carsailms.vercel.app` · **Marca**: Carsai LMS · Carsai Mozambique
- **Afirmações verificáveis usadas nos materiais**: 8 idiomas · certificado com
  QR público · modo offline · app Android/Web/Windows/Linux · até **75%** de
  cada venda para formador verificado · M-Pesa e e-Mola · gratuita para criar conta.

## Regenerar tudo

```bash
# QR + 3 banners (Playwright @2x)
python3 scripts/make-brand.py

# 2 posters (PNG @2x + PDF vectorial)
python3 scripts/make-posters.py
node skills/pdf/scripts/html2poster.js marketing/_src/brand/poster-estudantes-a4.html \
  --output marketing/posters/poster-estudantes-a4.pdf --width 794px
node skills/pdf/scripts/html2poster.js marketing/_src/brand/poster-formadores-a4.html \
  --output marketing/posters/poster-formadores-a4.pdf --width 794px

# Documentação completa (capa + corpo ReportLab + merge)
python3 scripts/make-doc-plataforma.py

# Documentação técnica (só o corpo; capa em _src/doc)
python3 scripts/make-doc-tecnica.py
```

Cores da marca («Aurora»): fundo `#0B0B12`, laranja `#F97316`/`#EA580C`,
rosa `#E11D48`, violeta `#7C3AED`, azul `#2563EB`; corpo de documentos: papel
`#FDFAF5` com acento `#9A3412`/`#EA580C`. Logos em `marketing/_src/assets/` e
`public/brand/`.
