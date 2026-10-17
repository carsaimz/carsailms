#!/usr/bin/env python3
# v2.118.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.118.0] — 2026-10-17

### Correcções e novidades
- **Avaliações privadas por formador (dono: «o meu teste aparece para outro formador, como se pertencesse a ele também… admin pode atribuir a avaliação ao instrutor ou curso, mas formador não, assim que ele cria teste, já é dele»)**: o criador de testes ganhou **selector de curso** — o formador escolhe entre os SEUS cursos (antes ia sempre para o 1.º curso, sem avisar; o admin ia para o 1.º curso da PLATAFORMA, que podia ser de outro formador — era aí que «o meu teste aparecia ao outro»). O admin atribui a avaliação a qualquer curso/instrutor. Sem curso escolhido, o teste não grava.
- **Privacidade também no SERVIDOR** (`/api/data`): o select de `quizzes`/`quiz_questions` para formadores (não-admin) fica restrito aos cursos que ele **possui ou nos quais está inscrito** (o player continua a funcionar para formador-estudante); admin e estudantes não mudam. Além disso, criar/mover teste ou aula para um curso alheio via API é recusado (o destino do `payload.course_id` tem de ser do próprio formador).
- **Banco de perguntas PARTILHADO (dono: «no mínimo só pode guardar perguntas e respostas no banco de dados para outro reutilizar»)**: as perguntas guardadas no banco passam a ser visíveis e reutilizáveis por TODOS os formadores (antes cada um só via as suas); apagar/editar continua exclusivo do autor (botão de apagar só aparece nas próprias perguntas; servidor mantém a regra). Aviso novo no diálogo do banco explica a partilha.
- Correcção associada: ao mover um teste de curso, o update usa o curso ORIGINAL da linha (antes o filtro `course_id=novo` não encontrava a linha e a mudança silenciava-se); trocar de curso no criador limpa a aula ligada (aulas pertencem ao curso anterior).

### Verificação
- tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.782 usadas × 8 idiomas — 5 chaves novas `qz.course*`/`qb.sharedHint`/`qb.notYours` × 8).
- Nota de infra: os binários (APK/EXE) continuam em 2.116.1 — o GitHub Actions da conta está parado por **limite mensal de minutos** (repo privado, plano free): os workflows são acionados mas falham com 0 steps. Quando a quota repuser (ou com billing activo/repo público), o próximo push publica as apps.

"""
ROADMAP = """### v2.118.0 — 2026-10-17
- **Feito** — avaliações privadas por formador: selector de curso no criador de testes (formador = cursos dele; admin = todos, atribuindo ao instrutor), privacidade no servidor (select de quizzes restrito a cursos próprios ∪ inscritos), banco de perguntas partilhado para reutilização (apagar só o autor) e fix do update ao mover teste de curso.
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
    if '## [v2.118.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.118.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.117.0 — 2026-10-17', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
