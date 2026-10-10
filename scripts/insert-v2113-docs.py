#!/usr/bin/env python3
# v2.113.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.113.0] — 2026-10-11

### Novidades & melhorias do dono
- **ANÚNCIOS 100% RESPONSIVOS** (dono: «melhore a renderização e responsividade de anúncios (principalmente de JavaScript ou GIF, videos e imagens)») — imagens/GIF escalam para a largura do slot com altura proporcional, teto de 420 px e object-contain (nada distorcido nem cortado); vídeos com altura proporcional e teto de 70vh; anúncios JS e HTML vivem em hosts responsivos novos (.carsai-ad-host / .carsai-ad-html) que prendem iframes (16:9), imagens, tabelas e qualquer largura fixa inline; texto rico herda as contenções .rich-html (tabelas com scroll); intersticial com corpo rolável (max-h 68vh) em ecrãs baixos.
- **DESCARGAS: TODOS OS TIPOS** (dono: «para arquivos de download (app), deve ter todos tipos — para android, .apk release e beta, mudamos debug para beta; para linux, .deb e AppImage; para windows, .exe portátil e instalável» e «não precisa baixar automaticamente, deve se clicar em baixar») — /download-app mostra agora 6 ficheiros em 3 cartões: Android (APK Release assinado + APK Beta = o ex-debug, renomeado CarsaiLMS-vVER-beta.apk), Windows (Instalador .exe + Portátil .exe) e Linux (AppImage + pacote .deb); NENHUMA descarga automática — o cartão do sistema do visitante só ganha o selo «recomendado» e a descarga começa SEMPRE por clique; /api/app-version anuncia os 6 tipos (android_beta, windows_portable, linux_deb novos) e os 3 workflows publicam os pares completos (android+android_beta, windows+win_portable, linux+lin_deb) com fallback seguro por ficheiro.

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (página de descarga usa i18n inline próprio ×8); testes cert + invoice verdes; YAML dos 3 workflows validado + loops de publicação simulados (2 ficheiros por plataforma). Sem schema novo. Android + desktop builds disparam em TODO push.

"""
ROADMAP = """### v2.113.0 — 2026-10-11
- **Feito** — anúncios 100% responsivos (imagens/GIF/vídeo escalados, JS/HTML em hosts com max-width !important, iframes 16:9, intersticial rolável); /download-app com TODOS os tipos (APK release + beta ex-debug, Windows instalável + portátil, Linux AppImage + .deb), descarga SEMPRE por clique (fim da auto-descarga, só selo «recomendado»), app-version com 6 tipos, workflows publicam os pares completos.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.113.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.113.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.112.0 — 2026-10-10', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
