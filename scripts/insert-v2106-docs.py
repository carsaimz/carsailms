#!/usr/bin/env python3
# v2.106.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente + fix Cordova→Capacitor no Stack
import re, sys, pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.106.0] — 2026-10-07

### Transições & parallax
- **Transições entre páginas** (pedido do dono) — o router SPA monta cada vista num contentor `key={rota}` com a animação `.carsai-page-in` (fade + subir, 0,32 s, SÓ transform/opacity = GPU): navegar entre páginas tem agora uma entrada suave, em TODO o site (público, áreas student/instructor/admin/organização/parceiro, wizard).
- **Parallax suave no herói** — as 4 camadas decorativas (gradiente radial, brilho laranja, brilho rosa, desenhos) deslizam a velocidades diferentes (0,10/0,22/0,30/0,14) enquanto se rola: PROFUNDIDADE sem peso — UM listener passivo com requestAnimationFrame (máx. 1 escrita por frame), ZERO setState/re-render, desligado em `prefers-reduced-motion`.

### README sempre actualizado
- **README.md + README.pt.md REESCRITOS por completo** — reflectem TUDO o que existe hoje (Capacitor `com.carsaimz.lms`, auto-actualizador da app com `/api/app-version` + `/download-app`, 15 workflows, 2.682 chaves i18n × 8, motores de PDF de certificados/facturas, áreas de organização/parceiro, fórum, leitor offline) e RETIRAM o que já não faz parte (Cordova → Capacitor, contagem antiga «1430 keys», enquadramento «v2.25», badges/fluxos desactualados).
- **REGRA PERMANENTE** (dono: «Sempre actualize README com tudo que existe, novo e retirando o que não faz parte») — a partir de agora TODA a release actualiza o README.

### Verificação
- tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice intactos (21/21); auditoria i18n 2.682 usadas, 0 em falta. Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

"""

ROADMAP_ENTRY_EN = """### v2.106.0 — 2026-10-07
- **Feito** — transições entre páginas (contentor `key={rota}` + `.carsai-page-in`, só GPU) em todo o site; parallax suave no herói (4 camadas a velocidades diferentes, rAF passivo, sem re-render, reduced-motion desliga); README EN+PT reescritos por completo (Capacitor, self-updater, 15 workflows, 2.682 chaves — retirado Cordova/«1430 keys»/v2.25); REGRA PERMANENTE: README actualizado em toda a release.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = """### v2.106.0 — 2026-10-07
- **Feito** — transições entre páginas (contentor `key={rota}` + `.carsai-page-in`, só GPU) em todo o site; parallax suave no herói (4 camadas a velocidades diferentes, rAF passivo, sem re-render, reduced-motion desliga); README EN+PT reescritos por completo (Capacitor, auto-actualizador, 15 workflows, 2.682 chaves — retirado Cordova/«1430 keys»/v2.25); REGRA PERMANENTE: README actualizado em toda a release.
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
    if '## [v2.106.0]' in t:
        print(f'SKIP {name}')
    else:
        p.write_text(insert_top(t, CHANGELOG_ENTRY), encoding='utf-8')
        print(f'OK   {name}')
        changed += 1

# ROADMAP ×2 — secção nova antes da v2.105.0 + fix Stack Cordova→Capacitor
for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '### v2.106.0' in t:
        print(f'SKIP {name}')
    else:
        t2 = insert_before(t, '### v2.105.0 — 2026-10-07', entry)
        t2 = t2.replace('Cordova (Android)', 'Capacitor (Android)')
        p.write_text(t2, encoding='utf-8')
        print(f'OK   {name} (+ Stack Cordova→Capacitor)')
        changed += 1

print(f'\n{changed}/4 ficheiros actualizados')
