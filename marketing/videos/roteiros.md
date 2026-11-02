# Carsai LMS — Roteiros dos comerciais (PT)

Dois comerciais gerados programaticamente: cenas desenhadas em HTML (1280×720),
narração por TTS (voz `kazi`, velocidade 1.2) e montagem com ffmpeg
(Ken Burns suave + fades + áudio sincronizado por cena).

## Comercial 1 — «Estudantes» (46 s)

| # | Cena (texto no ecrã) | Narração |
|---|---|---|
| 1 | A tua escola cabe no bolso. | A tua escola cabe no bolso. |
| 2 | Cursos em vídeo, texto e PDF | Cursos em vídeo, texto e PDF — no teu ritmo, com o progresso sempre guardado. |
| 3 | Testa. Ganha pontos. Sobe no ranking. | Testa os teus conhecimentos com correcção automática, ganha pontos, medalhas e mantém a tua sequência. |
| 4 | Certificado com QR público | No fim, recebe um certificado com QR — verificável por qualquer empregador em segundos. |
| 5 | Funciona mesmo sem internet | E o melhor: funciona mesmo sem internet. Carsai LMS — aprende hoje, lidera amanhã. Cria conta grátis em carsailms.vercel.app. |

## Comercial 2 — «Formadores» (43 s)

| # | Cena (texto no ecrã) | Narração |
|---|---|---|
| 1 | Ensina. Recebe. | Ensina em Moçambique. E recebe por isso. |
| 2 | Publica o teu curso | Publica cursos com vídeo, texto, testes e trabalhos — a IA ajuda a criar o conteúdo. |
| 3 | Acompanha cada aluno | O boletim de notas mostra notas, progresso e tempo de estudo de cada aluno, com exportação CSV. |
| 4 | 75% de cada venda | Leva até 75% de cada venda, com recebimentos locais por M-Pesa e e-Mola. |
| 5 | Torna-te formador | Carsai LMS. Torna-te formador em carsailms.vercel.app. |

## Ficheiros

- `comercial-estudantes-46s.mp4` — 1280×720, H.264 + AAC, 46 s
- `comercial-formadores-43s.mp4` — 1280×720, H.264 + AAC, 43 s
- Fontes HTML das cenas: `marketing/_src/video-*/`
- Regenerar: `python3 scripts/make-videos.py`
