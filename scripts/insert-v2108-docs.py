#!/usr/bin/env python3
# v2.108.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib

ROOT = pathlib.Path('/home/z/my-project')

CHANGELOG_ENTRY = """## [v2.108.0] — 2026-10-08

### Melhorias do dono (8 pedidos)
- **VELOCIDADE DOS MOVIMENTOS** (dono: «aumente velocidade de movimentos»): transição de páginas 0,32 s → 0,2 s; reveal ao rolar 0,55 s → 0,36 s; flutuação dos ícones 7 s → 4,5 s; parallax do herói MAIS RÁPIDO (camadas 0,10/0,22/0,30/0,14 → 0,16/0,32/0,44/0,20; deriva lateral ±0,06/−0,05 → ±0,10/−0,08) — tudo continua só transform/opacity na GPU, reduced-motion desliga.
- **DESCRIÇÃO DA AULA** (dono: «o formador não pode adicionar descrição da aula — não vejo campo»): novo campo «Descrição da aula» no diálogo de aula (todos os tipos — vídeo, texto, PDF, quiz, trabalho, ao vivo), resumo curto que o aluno vê no player por baixo do título; chaves `in.lessonDesc`/`in.lessonDescPh` ×8.
- **MAIS NOTIFICAÇÕES** (dono: «adicione mais notificações — instituições, docência, parcerias, patrocínios, aprendizado»): 14 novos eventos no sino — pagamento aprovado → aluno; nova aula publicada → todos os inscritos do curso (fan-out em lotes, throttle 10 min/curso para importações); trabalho avaliado → aluno; inscrição de curso/trilha → recibo ao aluno; certificado pronto → aluno; distintivo desbloqueado; pedido de adesão à instituição → dono; adesão aprovada/recusada → membro; material aprovado → vendedor; compra de material → vendedor e comprador; anúncio aprovado/rejeitado → parceiro; parceria activa → conta associada; candidatura de parceria → admins; doação/patrocínio pendente → admins; saque aprovado/recusado → formador; verificação KYC → utilizador.
- **APP COM ON RESUME** (dono: «quando saio e demoro de entrar, ele abre do zero»): manifest Android ganha `android:alwaysRetainTaskState="true"` + `launchMode="singleTask"` (patch CI idempotente) e a app restaura a ÚLTIMA ROTA do localStorage quando o processo é recriado (a rota vive no hash `#/rota`, que se perdia) — reabrir continua onde estava.
- **SESSÃO PERSISTENTE OFFLINE** (dono: «a sessão na app depende de dados móveis — sem internet fica sem sessão»): cache do perfil/settings passou de sessionStorage (TTL 10 min, morria com o processo) para LOCALSTORAGE — perfil 30 dias, arranque LOGADO mesmo sem rede (padrão offline-first); falha de rede NUNCA desloga quem tem cache; logout limpa tudo.
- **INTERSTICIAL SÓ FECHA NO ✕** (dono: «quando a contagem termina, fecha clicando em qualquer lugar, até fora do anúncio»): o fecho pelo fundo/qualquer clique foi REMOVIDO — só o botão ✕ fecha (o diálogo de denúncia nunca mais encerra o anúncio por acidente).
- **RITMO DAS INTERSTICIAIS** (dono: «devem aparecer em cada 10 (visitantes) - 15 (não-visitantes) cliques/páginas»): novo módulo `ad-pacing.ts` — cada mudança de página conta; intersticial abre quando o contador atinge 10 páginas (visitante) ou 15 (sessão iniciada); VIP continua sem anúncios (nunca busca); banner/nativo não-intrusivos mantêm-se; cap diário por anúncio só quando o admin define `frequency_cap > 0`; trava de concorrência entre colocações na mesma página.
- **LIMITE VIP = BENEFÍCIO** (dono: «deve depender de limite de acordo com benefício de VIP — se no benefício é 2, então limite passa a ser 2 inscrições»): o fallback do VIP sem quota activa lê `prem_quota_courses` das configurações (o MESMO campo dos benefícios Premium; omissão = 1) — no servidor (guard de inscrições) e no cliente (cartão «Premium activo»/checkout mostram as inscrições restantes segundo o benefício).

### Verificação
- tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.685 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

"""

ROADMAP_ENTRY_EN = """### v2.108.0 — 2026-10-08
- **Feito** — movimentos mais rápidos (páginas 0,2 s, reveal 0,36 s, float 4,5 s, parallax ×1,6); campo descrição da aula; 14 eventos novos de notificação (instituições, docência, parcerias, patrocínios, aprendizado); app com on-resume (alwaysRetainTaskState + última rota restaurada) e sessão offline-first (perfil 30 dias em localStorage); intersticial fecha SÓ no ✕ e passa a ritmar-se a cada 10 páginas (visitante) / 15 (sessão); limite VIP lido do benefício `prem_quota_courses`.
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""

ROADMAP_ENTRY_PT = """### v2.108.0 — 2026-10-08
- **Feito** — movimentos mais rápidos (páginas 0,2 s, reveal 0,36 s, float 4,5 s, parallax ×1,6); campo descrição da aula; 14 eventos novos de notificação (instituições, docência, parcerias, patrocínios, aprendizado); app com on-resume (alwaysRetainTaskState + última rota restaurada) e sessão offline-first (perfil 30 dias em localStorage); intersticial fecha SÓ no ✕ e passa a ritmar-se a cada 10 páginas (visitante) / 15 (sessão); limite VIP lido do benefício `prem_quota_courses`.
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

for name in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '## [v2.108.0] — 2026-10-08' in t:
        print(f'SKIP {name} (v2.108.0 já existe)')
        continue
    p.write_text(insert_top(t, CHANGELOG_ENTRY), encoding='utf-8')
    print(f'OK {name}')

for name, entry in (('ROADMAP.md', ROADMAP_ENTRY_EN), ('ROADMAP.pt.md', ROADMAP_ENTRY_PT)):
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if '### v2.108.0 — 2026-10-08' in t:
        print(f'SKIP {name} (v2.108.0 já existe)')
        continue
    p.write_text(insert_before(t, '### v2.107.0 — 2026-10-07', entry), encoding='utf-8')
    print(f'OK {name}')
