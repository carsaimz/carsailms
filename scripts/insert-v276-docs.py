# -*- coding: utf-8 -*-
"""v2.76.0 — insere entradas no topo dos CHANGELOGs e ROADMAPs (pt/en)."""
import io

PT_CL = """## [v2.76.0] — 2026-10-01

### Corrigido — "duplicate key" ao marcar aula como concluída + botão «–» do CarsaiBot
- fix: **"Sempre que clico em 'Marcar como concluída' em qualquer aula aparece: duplicate key value violates unique constraint lesson_progress_lesson_id_user_id_key"** — o upsert do /api/data era feito SEM alvo de conflito, por isso o PostgREST usava a chave primária (id) e tentava INSERT; como o heartbeat já cria a linha de progresso ao abrir a aula, o índice único (lesson_id, user_id) violava-se SEMPRE; agora o upsert conflige por (lesson_id, user_id) — padrão por tabela no servidor (UPSERT_CONFLICTS) + conflito explícito enviado pelo cliente; voltar a clicar numa aula concluída também já não falha (actualiza completed_at) e a gamificação continua idempotente (add_points é uma vez por utilizador+lição)
- fix: **"botão de minimizar (–) não funciona"** — minimizar foi REMOVIDO conforme o pedido ("que ele feche janela de vez, assim como faz botão X"): o «–» agora FECHA a janela de vez (igual ao X do FAB); antes, com a janela nunca arrastada, a altura vinha da classe h-[28rem] e o «–» só escondia o conteúdo (ficava uma casca vazia do mesmo tamanho — parecia não funcionar); estado `minimized` eliminado (código morto)
- chore: sem schema novo e sem chaves i18n novas (correcção 100% servidor + widget); «Reparar schema» NÃO é preciso para esta versão

"""

EN_CL = """## [v2.76.0] — 2026-10-01

### Fixed — "duplicate key" when marking a lesson as completed + CarsaiBot «–» button
- fix: **"Whenever I click 'Marcar como concluída' in any lesson I get: duplicate key value violates unique constraint lesson_progress_lesson_id_user_id_key"** — the /api/data upsert had NO conflict target, so PostgREST used the primary key (id) and attempted an INSERT; since the heartbeat already creates the progress row when the lesson opens, the unique index (lesson_id, user_id) was violated EVERY time; the upsert now conflicts on (lesson_id, user_id) — per-table default on the server (UPSERT_CONFLICTS) + explicit conflict sent by the client; clicking again on a completed lesson no longer fails either (it refreshes completed_at) and gamification stays idempotent (add_points is once per user+lesson)
- fix: **"the minimize (–) button doesn't work"** — minimize was REMOVED per the owner's request ("just make it close the window for good, like the X button"): the «–» now CLOSES the window entirely (same as the FAB's X); before, if the window had never been dragged, height came from the h-[28rem] class and «–» only hid the content (an empty shell of the same size — it seemed broken); dead `minimized` state removed
- chore: no schema change and no new i18n keys (100% server + widget fix); "Reparar schema" is NOT needed for this version

"""

PT_RM = """### v2.76.0 — «Marcar como concluída» volta a funcionar + «–» do CarsaiBot fecha a janela (2026-10-01)
- [x] **"duplicate key … lesson_progress_lesson_id_user_id_key" ao marcar concluída (em qualquer aula)**: o heartbeat cria a linha de progresso ao abrir a aula, mas o upsert do /api/data não tinha alvo de conflito (PostgREST usava a PK id → INSERT → violava o índice único (lesson_id,user_id)); agora conflige por (lesson_id,user_id) — UPSERT_CONFLICTS no servidor + body.conflict do cliente; re-concluir actualiza a linha sem erro e a gamificação mantém-se idempotente
- [x] **«–» do chatbot agora FECHA a janela de vez (pedido do dono, igual ao X)**: minimizar removido — com a janela nunca arrastada a altura vinha da classe h-[28rem] e o «–» deixava uma casca vazia (parecia não funcionar)
- [x] bump 2.76.0 (27600); sem schema novo; sem chaves i18n novas

"""

EN_RM = """### v2.76.0 — "Mark as completed" works again + CarsaiBot «–» closes the window (2026-10-01)
- [x] **"duplicate key … lesson_progress_lesson_id_user_id_key" when marking completed (any lesson)**: the heartbeat creates the progress row when the lesson opens, but the /api/data upsert had no conflict target (PostgREST used the PK id → INSERT → violated the unique index (lesson_id,user_id)); it now conflicts on (lesson_id,user_id) — UPSERT_CONFLICTS on the server + body.conflict from the client; re-completing updates the row without error and gamification stays idempotent
- [x] **Chatbot «–» now CLOSES the window for good (owner's request, same as X)**: minimize removed — with a never-dragged window the height came from the h-[28rem] class and «–» left an empty shell (seemed broken)
- [x] bump 2.76.0 (27600); no schema change; no new i18n keys

"""

def prepend(path: str, block: str) -> None:
    with io.open(path, 'r', encoding='utf-8') as f:
        old = f.read()
    if 'v2.76.0' in old.split('\n', 1)[0] + old[:200]:
        print(f'SKIP {path}: v2.76.0 já presente no topo')
        return
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(block + old)
    print(f'OK   {path}: entradas v2.76.0 no topo')

def insert_before(path: str, anchor: str, block: str) -> None:
    with io.open(path, 'r', encoding='utf-8') as f:
        old = f.read()
    if '### v2.76.0' in old:
        print(f'SKIP {path}: secção v2.76.0 já presente')
        return
    idx = old.find(anchor)
    if idx < 0:
        raise SystemExit(f'ERRO {path}: âncora não encontrada: {anchor!r}')
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(old[:idx] + block + old[idx:])
    print(f'OK   {path}: secção v2.76.0 inserida antes de {anchor!r}')

prepend('CHANGELOG.pt.md', PT_CL)
prepend('CHANGELOG.md', EN_CL)
insert_before('ROADMAP.pt.md', '### v2.75.1', PT_RM)
insert_before('ROADMAP.md', '### v2.75.1', EN_RM)
