#!/usr/bin/env python3
# v2.169.0 (Lote EM): insere CHANGELOG ×2, ROADMAP ×2 e destaque README ×2
import pathlib

ROOT = pathlib.Path('/home/z/my-project')
DATE = '2026-12-04'

# ── CHANGELOG.md (EN) ─────────────────────────────────────────────
CL_EN = """## [v2.169.0] — {DATE}

*Lote EM: courses split into two CLEAR types — standard (fixed lessons, no live) and live (scheduled sessions only) with a recurring agenda generator; secret seasonal themes dress the site up on global dates (Christmas Dec 1–31 with snow and a Santa hat on the logo, New Year, Ramadan, Eid al-Fitr and Eid al-Adha); the separation is enforced on the server, explained everywhere courses appear, and the new column heals itself on first write*

### Added

- **courses: two course TYPES with clear rules.** `courses.course_type` separates the formats the product asked for: **standard** (default — every existing course included) has FIXED lessons (video, text, PDF, quiz, assignment) and students progress at their own pace — live lessons are refused; the new **live** type has ONLY scheduled live lessons: every lesson is a session with a set date and time, the curriculum IS the agenda (sorted by date), progress counts the sessions attended (no sequential locks, no drip) and course completion works as before. The choice locks once a course has lessons (formats are lesson-incompatible) and the editor explains both options on sight.
- **courses: recurring agenda generator.** Live-course editors gain «Recurring agenda»: weekdays, one time, duration, number of sessions — the platform generates the «Session N» lessons with the right dates (up to 60), so «Mon/Wed at 18:00, 8 sessions» is one click. The instructor's Ao vivo page and the lessons page now open sessions natively for live courses (new sessions are refused for standard courses — the picker only offers live ones).
- **courses: the type is visible and explained EVERYWHERE courses appear.** Violet «Live» badge on course cards (catalog, homepage picks, my courses, instructor list, admin management), a live banner on the course detail with the NEXT SESSION date (or «no sessions scheduled»), the curriculum shows each session's date/time in violet, the classroom header names the type with a one-line explanation, the catalog gains a Format filter (all / standard / live, persisted with the other filters), the instructor's course list and the lessons-page course picker mark live courses, and the admin edit dialog gains the type selector (transitions validated on the server).
- **ui: secret seasonal themes.** The site dresses up automatically on global dates, with no switch in sight: **Christmas, December 1–31** (discreet falling snow + a Santa hat on the logo — the extra the product asked for), **New Year, January 1** (confetti), **Ramadan** (twinkling golden stars, crescent, floating lanterns), **Eid al-Fitr** (Shawwal 1–3) and **Eid al-Adha** (Dhu al-Hijjah 10–12) with golden sparkles and a crescent. 100% CSS/SVG (zero dependencies, zero images), pointer-events-none, never announced, respects `prefers-reduced-motion`, re-checked every 30 minutes; the Islamic calendar follows Umm al-Qura through Intl with a 2026–2030 fallback table (±1 day). The admin can switch everything off in Settings → «Seasonal themes» (on by default).

### Changed

- **api/backend: the course-type column heals itself.** The first course write that carries `course_type` creates the column on the spot through the SQL editor's own paths (direct pg → Management API), so the separation works on the very first deploy without waiting for «Repair schema»; `supabase/schema.sql` ships the column + CHECK for fresh installs and the migration is idempotent.

### Fixed

- **courses: live courses are exempt from the sequence gates.** The server refused to complete a lesson whose predecessors (by sort_order) weren't complete and applied drip windows by position — both gates now skip live-type courses (sessions are gated by their own date/time; students mark the sessions they attended, in any order), and the enrollment progress recalculation counts ALL lessons of a live course — the v2.161 rule that excluded `lesson_type = live` would have made 100% unreachable there.

### Quality

- tsc 0; eslint clean on touched files (1 pre-existing warning); i18n audit 0 missing (42 new keys ×8 — `cty.*` course-type strings + `set.seasonal*`; the `ct.*` prefix stayed with the contact form); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf 112/112 + invoice-pdf green; production build OK.

""".replace('{DATE}', DATE)

CL_PT = """## [v2.169.0] — {DATE}

*Lote EM: os cursos dividem-se em dois tipos CLAROS — padrão (aulas fixas, sem ao vivo) e ao vivo (só sessões agendadas) com gerador de agenda recorrente; temas sazonais secretos vestem o site nas datas globais (Natal 1–31 de dezembro com neve e gorro no logo, Ano Novo, Ramadan, Eid al-Fitr e Eid al-Adha); a separação é garantida no servidor, explicada em todo o lado onde os cursos aparecem, e a coluna nova auto-repara-se na primeira escrita*

### Adições

- **cursos: dois TIPOS de curso com regras claras.** `courses.course_type` separa os formatos que o produto pediu: **padrão** (omissão — todos os cursos existentes incluídos) tem aulas FIXAS (vídeo, texto, PDF, quiz, trabalho) e o estudante avança ao seu ritmo — aulas ao vivo são recusadas; o novo tipo **ao vivo** tem SÓ aulas agendadas: cada aula é uma sessão com data e hora marcadas, o currículo É a agenda (ordenado por data), o progresso conta as sessões participadas (sem travas sequenciais, sem drip) e a conclusão do curso funciona como antes. A escolha FIXA quando o curso já tem aulas (os formatos são incompatíveis nas aulas) e o editor explica as duas opções à vista.
- **cursos: gerador de agenda recorrente.** Os editores de cursos ao vivo ganham «Agenda recorrente»: dias da semana, uma hora, duração, número de sessões — a plataforma gera as aulas «Sessão N» com as datas certas (até 60), pelo que «seg/qua às 18:00, 8 sessões» é um clique. A página Ao vivo do formador e a página Aulas abrem sessões nativamente para cursos ao vivo (novas sessões são recusadas em cursos padrão — o seletor só oferece os live).
- **cursos: o tipo é visível e explicado EM TODO O LADO onde os cursos aparecem.** Selo violeta «Ao vivo» nos cartões de curso (catálogo, destaques da home, os meus cursos, lista do formador, gestão do admin), faixa ao vivo no detalhe do curso com a data da PRÓXIMA SESSÃO (ou «sem sessões agendadas»), o currículo mostra a data/hora de cada sessão a violeta, o cabeçalho do classroom nomeia o tipo com uma linha de explicação, o catálogo ganha o filtro Formato (todos / padrão / ao vivo, persistido com os outros filtros), a lista de cursos do formador e o seletor da página Aulas marcam os cursos live, e o diálogo de edição do admin ganha o seletor de tipo (transições validadas no servidor).
- **ui: temas sazonais secretos.** O site veste-se sozinho nas datas globais, sem interruptor à vista: **Natal, 1–31 de dezembro** (neve discreta a cair + gorro de Natal no logo — o extra que o produto pediu), **Ano Novo, 1 de janeiro** (confetti), **Ramadan** (estrelas douradas a cintilar, crescente, lanternas a flutuar), **Eid al-Fitr** (Shawwal 1–3) e **Eid al-Adha** (Dhu al-Hijjah 10–12) com faíscas douradas e crescente. 100% CSS/SVG (zero dependências, zero imagens), pointer-events-none, nunca anunciado, respeita `prefers-reduced-motion`, reavaliado a cada 30 minutos; o calendário islâmico segue Umm al-Qura via Intl com tabela de recurso 2026–2030 (±1 dia). O admin desliga tudo em Definições → «Temas sazonais» (ligado por omissão).

### Alterado

- **api/backend: a coluna do tipo de curso auto-repara-se.** A primeira escrita de curso que leva `course_type` cria a coluna na hora pelas vias do próprio editor SQL (pg directo → Management API), pelo que a separação funciona logo no primeiro deploy sem esperar pelo «Reparar schema»; o `supabase/schema.sql` traz a coluna + CHECK para instalações novas e a migração é idempotente.

### Correções

- **cursos: os cursos ao vivo ficam isentos das travas de sequência.** O servidor recusava concluir uma aula cujas anteriores (por sort_order) não estavam concluídas e aplicava janelas de drip por posição — ambos os portões agora ignoram cursos do tipo live (as sessões são portadas pelo próprio horário; o estudante marca as que participou, por qualquer ordem), e o recálculo do progresso da inscrição conta TODAS as aulas de um curso live — a regra da v2.161 que excluía `lesson_type = live` deixaria os 100% inatingíveis lá.

### Qualidade

- tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); auditoria i18n 0 em falta (42 chaves novas ×8 — `cty.*` dos tipos de curso + `set.seasonal*`; o prefixo `ct.*` ficou com o formulário de contacto); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf 112/112 + invoice-pdf verde; build de produção OK.

""".replace('{DATE}', DATE)

def insert_after(text, anchor, block):
    i = text.find(anchor)
    assert i >= 0, anchor[:60]
    end = i + len(anchor)
    return text[:end] + '\n' + block + text[end:]

cl = (ROOT / 'CHANGELOG.md').read_text()
assert '[v2.169.0]' not in cl
(ROOT / 'CHANGELOG.md').write_text(insert_after(cl, '## [Unreleased]', CL_EN.rstrip('\n')))

clp = (ROOT / 'CHANGELOG.pt.md').read_text()
assert '[v2.169.0]' not in clp
(ROOT / 'CHANGELOG.pt.md').write_text(insert_after(clp, '## [Unreleased]', CL_PT.rstrip('\n')))

# ── ROADMAP ×2 ────────────────────────────────────────────────────
RM_EN = """### v2.169.0 — {DATE} (Lote EM — courses split into two clear types: standard (fixed lessons, no live) and live (scheduled sessions only) with a recurring agenda generator; secret seasonal themes dress the site up on global dates — Christmas Dec 1–31 with snow and a Santa hat on the logo, New Year, Ramadan and the two Eids; server-enforced separation, the type explained everywhere, and a self-healing column)
- [x] **EM — two course TYPES**: `courses.course_type` — **standard** (default/legacy) = fixed lessons (video/text/pdf/quiz/assignment), own pace, live lessons REFUSED; **live** = only scheduled live lessons, the curriculum IS the agenda (by date), progress counts sessions attended (no sequential locks, no drip); the choice locks once lessons exist and the editor shows both options with explanations
- [x] **EM — recurring agenda generator**: weekdays + time + duration + count → «Session N» lessons with the right dates (≤60) in one click; the Ao vivo page and the lessons page create sessions natively, the course picker only offers live courses for NEW sessions (legacy live lessons stay editable)
- [x] **EM — the type explained EVERYWHERE**: violet «Live» badge on course cards (catalog/home/my courses/instructor/admin), live banner on the detail with the NEXT SESSION date, curriculum rows show each session's date/time, classroom header explains the format, catalog Format filter (all/standard/live, persisted), instructor course list + lessons picker mark live courses, admin edit dialog type selector
- [x] **EM — secret seasonal themes**: Christmas Dec 1–31 (snow + Santa hat on the logo), New Year Jan 1 (confetti), Ramadan (stars, crescent, lanterns), Eid al-Fitr + Eid al-Adha (sparkles + crescent) — 100% CSS/SVG, pointer-events-none, `prefers-reduced-motion` respected, re-checked every 30 min, Umm al-Qura via Intl with a 2026–2030 fallback (±1 day); admin switch in Settings (default ON)
- [x] **EM — server enforcement + self-healing column**: /api/data refuses live lessons in standard courses, non-scheduled lessons in live courses, type switches with incompatible lessons, and live courses are exempt from the sequential-completion and drip gates (sessions gate by their own date/time; the progress recalc counts ALL their lessons); the first `course_type` write creates the column via pg/Management API, `supabase/schema.sql` ships it idempotently
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (42 new keys ×8, `cty.*` + `set.seasonal*`); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf green; production build OK

""".replace('{DATE}', DATE)

RM_PT = """### v2.169.0 — {DATE} (Lote EM — cursos divididos em dois tipos claros: padrão (aulas fixas, sem ao vivo) e ao vivo (só sessões agendadas) com gerador de agenda recorrente; temas sazonais secretos vestem o site nas datas globais — Natal 1–31 de dezembro com neve e gorro no logo, Ano Novo, Ramadan e os dois Eid; separação garantida no servidor, tipo explicado em todo o lado, coluna auto-reparável)
- [x] **EM — dois TIPOS de curso**: `courses.course_type` — **padrão** (omissão/legado) = aulas fixas (vídeo/texto/pdf/quiz/trabalho), ritmo próprio, aulas ao vivo RECUSADAS; **live** = só aulas agendadas, o currículo É a agenda (por data), o progresso conta as sessões participadas (sem travas sequenciais, sem drip); a escolha fixa quando existem aulas e o editor mostra as duas opções explicadas
- [x] **EM — gerador de agenda recorrente**: dias da semana + hora + duração + nº → aulas «Sessão N» com as datas certas (≤60) num clique; a página Ao vivo e a página Aulas criam sessões nativamente, o seletor de cursos só oferece os live para NOVAS sessões (as lives antigas continuam editáveis)
- [x] **EM — o tipo explicado EM TODO O LADO**: selo violeta «Ao vivo» nos cartões (catálogo/home/os meus cursos/formador/admin), faixa ao vivo no detalhe com a data da PRÓXIMA SESSÃO, linhas do currículo com a data/hora de cada sessão, cabeçalho do classroom explica o formato, filtro Formato no catálogo (todos/padrão/ao vivo, persistido), lista de cursos do formador + seletor das Aulas marcam os live, seletor de tipo no diálogo de edição do admin
- [x] **EM — temas sazonais secretos**: Natal 1–31 dez (neve + gorro no logo), Ano Novo 1 jan (confetti), Ramadan (estrelas, crescente, lanternas), Eid al-Fitr + Eid al-Adha (faíscas + crescente) — 100% CSS/SVG, pointer-events-none, `prefers-reduced-motion` respeitado, reavaliado a cada 30 min, Umm al-Qura via Intl com recurso 2026–2030 (±1 dia); interruptor do admin em Definições (ligado por omissão)
- [x] **EM — garantia no servidor + coluna auto-reparável**: /api/data recusa aulas live em cursos padrão, aulas não agendadas em cursos live, trocas de tipo com aulas incompatíveis, e os cursos live ficam isentos dos portões de conclusão sequencial e de drip (as sessões portam-se pelo próprio horário; o recálculo do progresso conta TODAS as suas aulas); a primeira escrita com `course_type` cria a coluna por pg/Management API, o `supabase/schema.sql` traz-na idempotente
- [x] **Qualidade** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (42 chaves novas ×8, `cty.*` + `set.seasonal*`); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf verde; build de produção OK

""".replace('{DATE}', DATE)

rm = (ROOT / 'ROADMAP.md').read_text()
assert 'v2.169.0' not in rm
(ROOT / 'ROADMAP.md').write_text(insert_after(rm, '## ✅ Completed', RM_EN.rstrip('\n')))

rmp = (ROOT / 'ROADMAP.pt.md').read_text()
assert 'v2.169.0' not in rmp
(ROOT / 'ROADMAP.pt.md').write_text(insert_after(rmp, '## ✅ Concluído / Completed', RM_PT.rstrip('\n')))

# ── README ×2 — destaque novo antes do destaque v2.168 ────────────
HL_EN = "- **Two course types · sessions with a date · the site dresses up for the season (v2.169)** — courses split into **standard** (fixed lessons, own pace, no live) and **live** (ONLY scheduled sessions: the curriculum is the agenda, every lesson has date and time, progress counts the sessions attended); a **recurring agenda generator** builds «Mon/Wed at 18:00, 8 sessions» in one click; the type is a violet badge on every course card, a banner with the next session on the detail page, a catalog Format filter and a server-enforced rule (no live lessons in standard courses, no fixed lessons in live ones). And the platform now wears **secret seasonal themes** by itself: December brings falling snow and a Santa hat on the logo, January 1 brings confetti, Ramadan and the two Eids bring stars, crescent and lanterns — 100% CSS, reduced-motion respected, off-switch in Settings.\n"
HL_PT = "- **Dois tipos de curso · sessões com data · o site veste-se pela estação (v2.169)** — os cursos dividem-se em **padrão** (aulas fixas, ritmo próprio, sem ao vivo) e **ao vivo** (SÓ sessões agendadas: o currículo é a agenda, cada aula tem data e hora, o progresso conta as sessões participadas); um **gerador de agenda recorrente** cria «seg/qua às 18:00, 8 sessões» num clique; o tipo é um selo violeta em todos os cartões de curso, uma faixa com a próxima sessão no detalhe, um filtro Formato no catálogo e uma regra garantida no servidor (cursos padrão sem aulas live; cursos live sem aulas fixas). E a plataforma passou a vestir **temas sazonais secretos** sozinha: dezembro traz neve a cair e um gorro de Natal no logo, o dia 1 de janeiro traz confetti, o Ramadan e os dois Eid trazem estrelas, crescente e lanternas — 100% CSS, reduced-motion respeitado, interruptor nas Definições.\n"

for fname, hl, anchor in [
    ('README.md', HL_EN, 'The public numbers tell the truth (v2.168)'),
    ('README.pt.md', HL_PT, 'Os números públicos dizem a verdade (v2.168)'),
]:
    p = ROOT / fname
    s = p.read_text()
    assert 'v2.169' not in s, fname
    i = s.find(anchor)
    assert i >= 0, (fname, anchor)
    # início da linha do destaque v2.168
    ls = s.rfind('- **', 0, i)
    s = s[:ls] + hl + s[ls:]
    p.write_text(s)
    print(fname, 'ok')

print('CHANGELOG/ROADMAP ok')
