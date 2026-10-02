# -*- coding: utf-8 -*-
# v2.77.0 — insere entradas no CHANGELOG (pt/en, cabeceira) e ROADMAP (pt/en, antes de v2.76.3)
# Idempotente: se a entrada já existir, SKIP.
import io

BASE = '/home/z/my-project/'

PT_CHANGELOG = u"""## [v2.77.0] — 2026-10-02

### Adicionado — slug editável em cursos e posts
- feat: **"Deve ser possível editar slugs (posts e cursos)"** — novo campo «Endereço público (slug)» no editor de cursos (formador), no diálogo de edição de cursos (admin) e no diálogo de posts (admin); mostra a pré-visualização do link público (`/c/…` ou `/b/…`) e avisa que alterar o slug muda o link partilhado
- correcção associada: o editor de cursos e o diálogo de posts REGENERAVAM o slug a cada gravação (título + sufixo aleatório) — o link público `/c/[slug]` e `/b/[slug]` mudava sozinho a cada «Guardar»; agora o slug do formulário é preservado e o estado sincroniza com o slug FINAL do servidor (que só sufixa -2/-3 em colisão)
- servidor já normaliza e garante unicidade (`ensureUniqueSlug` da v2.7, agora também sobre o valor editado, excluindo o próprio id); campo vazio = gera a partir do título
- i18n: 3 chaves novas (`sl.label` / `sl.ph` / `sl.hint`) × 8 línguas = 24 entradas
- chore: sem schema novo; «Reparar schema» NÃO é preciso

"""

EN_CHANGELOG = u"""## [v2.77.0] — 2026-10-02

### Added — editable slugs for courses and posts
- feat: **"It should be possible to edit slugs (posts and courses)"** — new "Public address (slug)" field in the course editor (instructor), in the admin course edit dialog and in the posts dialog (admin); it previews the public link (`/c/…` or `/b/…`) and warns that changing the slug changes the shared link
- related fix: the course editor and the posts dialog used to REGENERATE the slug on every save (title + random suffix) — the public link `/c/[slug]` and `/b/[slug]` changed by itself on every "Save"; now the form's slug is preserved and the state syncs with the server's FINAL slug (which only suffixes -2/-3 on collision)
- the server already normalizes and guarantees uniqueness (`ensureUniqueSlug` from v2.7, now also applied to the edited value, excluding the row's own id); empty field = generated from the title
- i18n: 3 new keys (`sl.label` / `sl.ph` / `sl.hint`) × 8 languages = 24 entries
- chore: no schema change; "Repair schema" is NOT needed

"""

PT_ROADMAP = u"""### v2.77.0 — Slug editável em cursos e posts (2026-10-02)
- [x] Campo «Endereço público (slug)» no editor de cursos (formador), no diálogo de edição de cursos (admin) e no diálogo de posts — com pré-visualização `/c/…` / `/b/…` e aviso de que o link partilhado muda
- [x] Deixou de regenerar o slug a cada gravação (antes: título + sufixo aleatório em cada save → o link público mudava sozinho); estado sincroniza com o slug final do servidor
- [x] Servidor normaliza e garante unicidade (sufixo -2/-3 só em colisão, excluindo o próprio id); vazio = gera do título
- [x] i18n: `sl.label`/`sl.ph`/`sl.hint` × 8 línguas (24 entradas); bump 2.77.0 (27700); sem schema novo

"""

EN_ROADMAP = u"""### v2.77.0 — Editable slugs for courses and posts (2026-10-02)
- [x] "Public address (slug)" field in the course editor (instructor), in the admin course edit dialog and in the posts dialog — with `/c/…` / `/b/…` preview and a warning that the shared link changes
- [x] No longer regenerates the slug on every save (before: title + random suffix on each save → the public link changed by itself); state syncs with the server's final slug
- [x] Server normalizes and guarantees uniqueness (suffix -2/-3 only on collision, excluding the row's own id); empty = generated from the title
- [x] i18n: `sl.label`/`sl.ph`/`sl.hint` × 8 languages (24 entries); bump 2.77.0 (27700); no schema change

"""

ANCHOR_PT = u'### v2.76.3 — Pesquisa removida das áreas autenticadas (2026-10-02)'
ANCHOR_EN = u'### v2.76.3 — Search removed from authenticated areas (2026-10-02)'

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
        raise SystemExit('ANCORA NAO ENCONTRADA em ' + path)
    txt = txt.replace(anchor, block + anchor, 1)
    io.open(BASE + path, 'w', encoding='utf-8').write(txt)
    print('OK insert:', path)

prepend('CHANGELOG.pt.md', PT_CHANGELOG, '## [v2.77.0]')
prepend('CHANGELOG.md',     EN_CHANGELOG, '## [v2.77.0]')
insert_before('ROADMAP.pt.md', ANCHOR_PT, PT_ROADMAP, '### v2.77.0 —')
insert_before('ROADMAP.md',     ANCHOR_EN, EN_ROADMAP, '### v2.77.0 —')
print('DONE v2.77.0 docs')
