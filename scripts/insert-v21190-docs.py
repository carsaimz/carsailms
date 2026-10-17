#!/usr/bin/env python3
# v2.119.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.119.0] — 2026-10-18

### Correcções e novidades
- **Revogar matrícula com limpeza TOTAL do progresso (dono: «deve ter como revogar matrícula (admin) e todo o progresso, incluindo dúvidas e anotações»)**: nova acção **Revogar matrícula** na tabela de alunos (Admin → **Alunos** — atalho novo no menu do admin; formadores mantêm a tabela dos próprios cursos). O servidor (`/api/data`, op `revoke_enrollment`) apaga a matrícula **E** todo o progresso do aluno naquele curso: aulas concluídas + tempo de estudo (`lesson_progress`), **dúvidas** (`lesson_qa`), **anotações** (`lesson_notes`), avaliações rápidas das aulas (`lesson_ratings`), tentativas de testes (`quiz_attempts`), submissões de trabalhos (`assignment_submissions`) e o **certificado** emitido. Confirmação explícita em modal (vermelho, com a lista do que será apagado), toast com o total de registos removidos e registo no log de actividade. Permissão validada no servidor: admin OU dono do curso.
- **Ícones oficiais na página de download (dono: «os ícones de Android e Linux nem se parecem com originais»)**: os desenhos caseiros deram lugar aos traçados oficiais — a **cabeça do robô Android** actual, o **logotipo de 4 painéis da Microsoft** e o **Tux verdadeiro** — cada cartão com a cor de marca (verde `#3DDC84`, azul `#0078D4`, Tux escuro), mantendo o tema laranja da página.
- **Responsividade GLOBAL (dono: «melhore a responsividade em todas páginas, todos selectors, badges, botões, cards, dialogs, janelas de ads, etc.»)**: camada de defesa aplicada a toda a plataforma — nada estica a página para os lados (`overflow-x: clip` no html/body; a decoração com blur de largura fixa incluída), palavras compridas (emails, URLs) quebram em vez de abrirem scroll, gráficos Recharts e embeds ficam presos ao ecrã, **badges** nunca transbordam a linha/cartão, **botões** com texto comprido quebram em vez de estourar, **selectors** cortam o valor comprido (o popup continua completo), e em ecrãs pequenos (≤480px) **dialogs e janelas de anúncios** compactam (padding/raio) com rodapés de botões em duas linhas. Os cabeçalhos de página «título + acções» passam a quebrar para a linha seguinte em vez de colidir.

### Verificação
- tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 7 chaves novas `rv.*` × 8).
- Nota de infra: os binários (APK/EXE) continuam em 2.116.1 enquanto a quota mensal de minutos do GitHub Actions não repuser (repo privado, plano free — workflows falham com 0 steps). O deploy web segue normal pela integração Git da Vercel.

"""
ROADMAP = """### v2.119.0 — 2026-10-18
- **Feito** — revogar matrícula (admin/formador-dono) com limpeza TOTAL do progresso do aluno no curso (dúvidas, anotações, testes, trabalhos, certificado — tudo); ícones oficiais Android/Windows/Tux com cores de marca na página de download; responsividade global (overflow, badges, botões, selects, cards, dialogs, janelas de ads).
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
    if '## [v2.119.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.119.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.118.0 — 2026-10-17', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
