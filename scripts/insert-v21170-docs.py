#!/usr/bin/env python3
# v2.117.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.117.0] — 2026-10-17

### Novidades
- **Tipos de teste — avaliações completas (roadmap, dono: «não tem como formador definir testes para determinado curso ou aula… só tem como adicionar testes que nem aparecem em lugar nenhum»)**: novo campo `quizzes.kind` — **exercício da aula** (fica como quiz DA aula escolhida, tipo passa a «quiz»), **teste periódico** (desbloqueia após concluírem certa aula — `after_lesson_id` — ou logo no início) e **teste final** (só abre com o curso 100% concluído). O player do estudante ganha a secção **«Avaliações do curso»** na lista de aulas, com estado (melhor nota, bloqueado com motivo, concluído) — nenhum teste fica mais invisível: exercícios sem aula também aparecem lá. O criador de testes nas Avaliações (e no backup/import do curso) recebe o tipo + a aula; a lista mostra badges de tipo e aviso quando o exercício está fora das aulas.
- **Duração dos trabalhos (dono: «de dia 1 até dia 15, se passar o tempo definido, o trabalho fica inativo e ninguém pode fazer»)**: novo campo `assignments.opens_at` («Abre em» no diálogo da aula, com fallback pré-preenchido; export/import do curso leva a janela). Janela completa no painel do estudante: **ainda não aberto** (banner + sem formulário), **aberto** e **encerrado** (banner + sem entrega) — bloqueado no cliente E validado no servidor em `/api/data` (insert e reentrega de `assignment_submissions`); a página Trabalhos e as Avaliações do formador mostram o estado da janela.
- **Verificação de actualizações AUTOMÁTICA nas apps (dono: «ao abrir o app (seja desktop ou mobile) deve fazer verificação de actualização em segundo plano… notificar (através de um diálogo)… periódica (a cada 30 minutos) e mandar notificação temporária»)**: novo vigia global (`app-update-watcher`) — verifica 8 s após abrir e depois **a cada 30 minutos**; 1.ª detecção → **diálogo** com «Baixar agora» / «Abrir na web» / «Mais tarde»; detecções seguintes → **toast temporário**. A versão da shell vem do próprio binário (Electron injecta `window.__CARSAI_SHELL__`; Android usa `@capacitor/app`), compara com `/api/app-version`.
- **Download da nova versão DENTRO do app (dono: «baixar nova versão dentro do app, sem redirecionar automaticamente para web»)**: o download passa por âncora para `/api/app-download?kind=…` — **Electron**: novo handler `will-download` guarda o instalador em Downloads e abre a pasta no fim (sem sair da app); **Android**: o DownloadListener nativo entrega ao DownloadManager com notificação do sistema; **fallback explícito** «Abrir na web» (também nas Configurações → Actualização) para quando a plataforma não permite.

### Verificação
- tsc 0 erros; eslint 0 erros; build OK; test-cert-pdf TODOS os checks; auditoria i18n 0 em falta (2.779 usadas × 8 idiomas — 24 chaves novas `qz.*`/`asg.opens*`/`upd.*` × 8).
- Schema idempotente: `quizzes.kind` + `after_lesson_id` (constraint com os 3 tipos) + `assignments.opens_at` (Reparar schema aplica sozinho).

"""
ROADMAP = """### v2.117.0 — 2026-10-17
- **Feito** — tipos de teste (exercício da aula / periódico com desbloqueio por aula / final com curso 100%) com secção «Avaliações do curso» no player; duração dos trabalhos (`opens_at` → prazo, inactivo fora da janela no cliente e no servidor); verificação automática de actualizações nas apps (ao abrir + cada 30 min, diálogo + toast) com download DENTRO do app (Electron guarda em Downloads; Android via DownloadManager) e fallback web.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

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
    if '## [v2.117.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.117.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.116.3 — 2026-10-13', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
