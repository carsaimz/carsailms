#!/usr/bin/env python3
# v2.109.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.109.0] — 2026-10-08

### Correcções & ajustes do dono
- **DOWNLOAD DO APK REPARADO** (dono: «Não foi possível descarregar: Failed to execute 'atob'… logo após descarregar parte 4/4») — causa raiz: o workflow dividia a string base64 em partes de tamanho arbitrário e a ÚLTIMA parte chegava SEM padding «=» (o `atob` rejeita). Corrigido em 3 níveis: (1) `/download-app` normaliza o base64 (espaços fora, variante URL-safe, padding reposto) — decodifica TAMBÉM as partes já publicadas, sem precisar de nova publicação; (2) o workflow arredonda o tamanho de cada parte a MÚLTIPLO de 4; (3) `/api/app-release-upload` canonicaliza (re-emite com padding) antes de gravar.
- **ANIMAÇÕES 2× MAIS LENTAS** (dono: «Diminua velocidade das animações em 2× mais lentos») — transição de páginas 0,2 s → 0,4 s; reveal ao rolar 0,36 s → 0,72 s; ícones flutuantes 4,5 s → 9 s (e durações individuais 14-20 s); parallax do herói reduzido a metade (0,08/0,16/0,22/0,10, deriva lateral ±0,05/−0,04).
- **IDIOMAS: DROPDOWN + BANDEIRAS** (dono: «ao invés de ter todos idiomas ali, vamos colocar dropdown (mostrando idioma ativo e sua bandeira)» + «incluir bandeiras nos idiomas») — a grelha de 8 idiomas na sidebar pública passou a um DROPDOWN que mostra o idioma activo com a bandeira; bandeiras SVG PRÓPRIAS (`lang-flag.tsx`) nos 8 idiomas — em vez de emoji de bandeira, que não renderiza em Android/Windows — usadas também no selector de idiomas das áreas (o ícone de globo deu lugar à bandeira do idioma activo) e nas Configurações.
- **TEXTO DESTACADO DO HERÓI TROCA DE FONTE A CADA ⅓ SEGUNDO** (dono: «deve mudar de fonte a cada ⅓ de segundo (todas fontes existentes na plataforma)») — cicla pelas 12 fontes da plataforma (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora, Fira Code, JetBrains Mono, Roboto Mono + SignatureFont das assinaturas) com escrita directa no DOM (zero re-render), intervalo limpo no unmount.
- **IMAGENS NÃO USADAS REMOVIDAS** (dono: «pedi diversas vezes para remover imagens, como splash_preview.png») — varredura do repo: removidos 55 ficheiros — `res/` inteiro (22 imagens da era Cordova: splashes, mipmaps, launchers), `assets/` inteiro (ícones/splash de capacitor-assets nunca usados pelo pipeline + GIFs cosmetics que vivem embutidos na BD), `www/icon.png` (output obsoleto — o export regenera `www/`), `public/logo.svg` + `public/icon-192.svg` + `public/icon-512.svg` (marca antiga substituída), 13 artefactos `.qa-*` dos testes PDF (gitignore alargado para `scripts/.qa-*`). Mantidos TODOS os usados: `public/**` (manifest, metadata, marca), `src/app/icon.png`/`apple-icon.png` (convenção Next), `desktop/icon.*` (electron-builder), `android/app/src/main/res/**` (build do APK).

### Verificação
- tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); auditoria i18n 2.685 usadas, 0 em falta (varredura completa ×8). Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

"""

ROADMAP_ENTRY_EN = """### v2.109.0 — 2026-10-08
- **Feito** — download do APK reparado (base64 tolerante a padding em falta + partes múltiplas de 4 + canonicalização no servidor — fim do «Failed to execute 'atob'»); animações 2× mais lentas (transições 0,4 s, reveal 0,72 s, flutuação 9 s, parallax a metade); idiomas em dropdown com bandeiras SVG próprias (sidebar pública, áreas e configurações — fim do globo 🌍); texto destacado do herói troca de fonte a cada ⅓ s (12 fontes da plataforma); 55 imagens não usadas removidas (res/ Cordova, assets/ capacitor-assets, www/, SVGs antigos, artefactos .qa-*).
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = """### v2.109.0 — 2026-10-08
- **Feito** — download do APK reparado (base64 tolerante a padding em falta + partes múltiplas de 4 + canonicalização no servidor — fim do «Failed to execute 'atob'»); animações 2× mais lentas (transições 0,4 s, reveal 0,72 s, flutuação 9 s, parallax a metade); idiomas em dropdown com bandeiras SVG próprias (sidebar pública, áreas e configurações — fim do globo 🌍); texto destacado do herói troca de fonte a cada ⅓ s (12 fontes da plataforma); 55 imagens não usadas removidas (res/ Cordova, assets/ capacitor-assets, www/, SVGs antigos, artefactos .qa-*).
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

def insert_top(text: str, block: str) -> str:
    return block + text if block not in text else text

def insert_before(text: str, anchor: str, block: str) -> str:
    if block in text:
        return text
    i = text.find(anchor)
    if i < 0:
        raise SystemExit(f'âncora não encontrada: {anchor!r}')
    return text[:i] + block + text[i:]

changed = 0

# CHANGELOG ×2 — nova entrada no TOPO
for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '## [v2.109.0]' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_top(t, CHANGELOG_ENTRY), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

# ROADMAP ×2 — secção nova antes da v2.108.0
for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '### v2.109.0' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_before(t, '### v2.108.0 — 2026-10-08', entry), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

print(f'\n{changed}/4 ficheiros actualizados')
