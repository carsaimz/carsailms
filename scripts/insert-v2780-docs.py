# -*- coding: utf-8 -*-
# v2.78.0 — insere entradas no CHANGELOG (pt/en, cabeceira) e ROADMAP (pt/en, antes de v2.77.0)
# Idempotente: se a entrada já existir, SKIP.
import io

BASE = '/home/z/my-project/'

PT_CHANGELOG = u"""## [v2.78.0] — 2026-10-02

### Alterado — cupons em 2 tipos: gerais e de cursos específicos
- feat: **"Cupons deve ser 2 tipos: gerais e de cursos específicos"** — o formulário de cupons do admin passa a ter um seletor «Tipo de cupom» com 2 opções: **Geral (todos os cursos)** — vale para qualquer compra — e **Curso específico** — ao escolher este tipo aparece o seletor do curso e o cupom só vale nesse curso (obrigatório)
- simplificação: os 3 seletores lado a lado (curso / categoria / trilha) saem do formulário; categoria e trilha continuam VÁLIDAS nos cupões antigos já criados (o servidor continua a respeitá-las), mas deixam de se poder criar novas por aqui
- cartão do cupom passa a mostrar SEMPRE o tipo: «Geral (todos os cursos)», o título do curso ou o rótulo antigo de categoria/trilha — o dono vê de relance a que serve cada cupom
- servidor já garantia a validação correcta (cupão sem restrição = vale para tudo; com `course_id` = só no curso certo) — nenhuma alteração de API ou schema
- i18n: 4 chaves novas (`ad.couponType` / `ad.couponTypeGeneral` / `ad.couponTypeCourse` / `ad.couponPickCourse`) × 8 línguas = 32 entradas

"""

EN_CHANGELOG = u"""## [v2.78.0] — 2026-10-02

### Changed — coupons in 2 types: general and course-specific
- feat: **"Coupons must be 2 types: general and course-specific"** — the admin coupon form now has a "Coupon type" selector with 2 options: **General (all courses)** — valid for any purchase — and **Specific course** — picking this type reveals the course selector and the coupon only works for that course (required)
- simplification: the 3 side-by-side selects (course / category / path) leave the form; category and path remain VALID on old coupons already created (the server still enforces them), but new ones can no longer be created here
- the coupon card now ALWAYS shows its type: "General (all courses)", the course title or the legacy category/path label — the owner sees at a glance what each coupon is for
- the server already enforced the correct validation (unrestricted coupon = valid everywhere; with `course_id` = only for that course) — no API or schema change
- i18n: 4 new keys (`ad.couponType` / `ad.couponTypeGeneral` / `ad.couponTypeCourse` / `ad.couponPickCourse`) × 8 languages = 32 entries

"""

PT_ROADMAP = u"""### v2.78.0 — Cupons em 2 tipos: gerais e de cursos específicos (2026-10-02)
- [x] Seletor «Tipo de cupom» com 2 opções: **Geral (todos os cursos)** e **Curso específico** (com seletor do curso obrigatório)
- [x] Formulário simplificado: seletores de categoria/trilha saem da criação (cupões antigos com essas restrições continuam válidos no servidor)
- [x] Cartão do cupom mostra sempre o tipo — «Geral», curso ou rótulo antigo (categoria/trilha)
- [x] i18n: `ad.couponType*` + `ad.couponPickCourse` × 8 línguas (32 entradas); bump 2.78.0 (27800); sem schema novo

"""

EN_ROADMAP = u"""### v2.78.0 — Coupons in 2 types: general and course-specific (2026-10-02)
- [x] "Coupon type" selector with 2 options: **General (all courses)** and **Specific course** (with a required course picker)
- [x] Simplified form: category/path selects leave the creation flow (old coupons with those restrictions remain valid on the server)
- [x] Coupon card always shows its type — "General", the course or the legacy label (category/path)
- [x] i18n: `ad.couponType*` + `ad.couponPickCourse` × 8 languages (32 entries); bump 2.78.0 (27800); no schema change

"""

ANCHOR_PT = u'### v2.77.0 — Slug editável em cursos e posts (2026-10-02)'
ANCHOR_EN = u'### v2.77.0 — Editable slugs for courses and posts (2026-10-02)'

def prepend(path, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    io.open(BASE + path, 'w', encoding='utf-8').write(block + txt)
    print('OK prepend:', path)

def insert_before(path, anchor, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    if anchor not in txt:
        raise SystemExit('ANCORA NAO ENCONTRADA em %s: %s' % (path, anchor))
    txt = txt.replace(anchor, block + anchor, 1)
    io.open(BASE + path, 'w', encoding='utf-8').write(txt)
    print('OK insert antes de âncora:', path)

prepend('CHANGELOG.pt.md', PT_CHANGELOG, '## [v2.78.0]')
prepend('CHANGELOG.md', EN_CHANGELOG, '## [v2.78.0]')
insert_before('ROADMAP.pt.md', ANCHOR_PT, PT_ROADMAP, '### v2.78.0 — Cupons em 2 tipos')
insert_before('ROADMAP.md', ANCHOR_EN, EN_ROADMAP, '### v2.78.0 — Coupons in 2 types')
print('DONE docs v2.78.0')
