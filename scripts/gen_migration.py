#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gera o SQL de migração (PostgreSQL/Supabase) dos cursos e aulas do antigo
LMS PHP+MySQL (dump phpMyAdmin) para a estrutura actual do Carsai LMS.

Saída: /home/z/my-project/download/carsai-lms-migracao-cursos-aulas.sql
Idempotente: pode ser executado mais do que uma vez sem duplicar dados.
"""
import json, re, sys, io
from collections import Counter

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SRC = '/home/z/my-project/scripts/dump_parsed.json'
OUT = '/home/z/my-project/download/carsai-lms-migracao-cursos-aulas.sql'

data = json.load(open(SRC, encoding='utf-8'))
L = data['lessons']
cols = L['cols']
idx = {c: i for i, c in enumerate(cols)}
rows = [r for r in L['rows'] if len(r) == len(cols)]
assert len(rows) == 150, f"esperado 150 aulas, obtido {len(rows)}"

# ── Categorias (ícones adaptados de Font Awesome para Lucide) ──
CATS = [
    ('Desenvolvimento Web', 'desenvolvimento-web',
     'Criação de páginas web, do layout à publicação do teu primeiro site.', 'Laptop'),
    ('Programação', 'programacao',
     'Programação para interatividade nas páginas web, criação de softwares e sistemas complexos.', 'Code2'),
    ('Língua Inglesa', 'lingua-inglesa',
     'Ensino e aprendizagem da língua inglesa para todos os níveis.', 'Languages'),
    ('WordPress', 'wordpress',
     'Aulas sobre uso de WordPress: criação e gestão de sites e blogs.', 'Globe'),
    ('Idiomas', 'idiomas',
     'Aprende idiomas de todo o mundo na nossa plataforma.', 'BookOpen'),
    ('Inteligência Artificial', 'inteligencia-artificial',
     'Cursos relacionados à inteligência artificial e às suas aplicações.', 'Bot'),
]

# ── Cursos: derivados do agrupamento das aulas por course_id antigo ──
COURSES = [
    dict(old=1, slug='introducao-ao-desenvolvimento-web',
         title='Introdução ao Desenvolvimento Web',
         cat='desenvolvimento-web', level='beginner', hours=4,
         short='Fundamentos de HTML, CSS e JavaScript para criares as tuas primeiras páginas web.',
         desc='Desenvolvimento web é o processo de criação e manutenção de sites e aplicações que '
              'funcionam na internet. Neste curso vais compreender os fundamentos da web e estudar as '
              'tecnologias essenciais: HTML, CSS e JavaScript — desde a estrutura das páginas até à '
              'manipulação dinâmica do conteúdo no navegador.',
         note='duração estimada (aulas em texto)'),
    dict(old=3, slug='lingua-inglesa-fundamentos',
         title='Língua Inglesa — Fundamentos',
         cat='lingua-inglesa', level='beginner', hours=1,
         short='O essencial da língua inglesa: alfabeto, fonética, modais verbais, negações e demonstrativos.',
         desc='Ensino e aprendizagem da língua inglesa para todos os níveis. Vais aprender o alfabeto e a '
              'pronúncia, os auxiliares e modais verbais, a diferença entre CH e SH, a negar frases e a usar '
              'os demonstrativos no dia a dia, com aulas em vídeo curtas e directas.',
         note='duração: soma das aulas em vídeo'),
    dict(old=4, slug='ingles-basico',
         title='Inglês Básico',
         cat='lingua-inglesa', level='beginner', hours=12,
         short='Curso completo de inglês para iniciantes: do alfabeto à conversação, com tarefas práticas.',
         desc='Um curso completo de inglês para iniciantes: alfabeto e pronúncia, números e contagem, verbos '
              'essenciais (ser, ter, fazer), vocabulário do dia a dia, gramática básica e conversação — com '
              'tarefas práticas no fim de cada módulo para consolidares o que aprendeste.',
         note='duração estimada (25 aulas em texto + 8 tarefas)'),
    dict(old=6, slug='fundamentos-de-programacao',
         title='Fundamentos de Programação',
         cat='programacao', level='beginner', hours=4,
         short='Lógica de programação do zero: algoritmos, funções, recursão, listas, dicionários e ficheiros.',
         desc='Domina os fundamentos da programação: algoritmos, expressões, tipos de dados, instruções de '
              'entrada e saída, seleção e repetição, funções e recursão, até estruturas de dados como tuplos, '
              'listas, dicionários e ficheiros. O ponto de partida ideal para quem quer aprender a programar.',
         note='duração: soma das aulas em vídeo'),
    dict(old=7, slug='programacao-em-php',
         title='Programação em PHP',
         cat='programacao', level='beginner', hours=8,
         short='PHP do zero: variáveis, operadores, estruturas de controlo, rotinas, strings e vetores.',
         desc='Aprende a programar em PHP do zero: a história e o funcionamento da linguagem, instalação, '
              'variáveis e operadores, estruturas condicionais e de repetição, integração com HTML5, rotinas '
              'e funções, funções de string e vetores — com exemplos práticos em cada aula em vídeo.',
         note='duração: soma das aulas em vídeo'),
    dict(old=8, slug='html5-e-css3-do-zero',
         title='HTML5 e CSS3 do Zero',
         cat='desenvolvimento-web', level='beginner', hours=11,
         short='Cria sites completos com HTML5 e CSS3: tags, menus, tabelas, formulários, áudio e vídeo.',
         desc='Cria sites completos com HTML5 e CSS3: desde a história e o funcionamento da internet até '
              'tags, formatação de texto, cores, imagens, listas, links, menus, tabelas, formulários, áudio '
              'e vídeo — terminando com a publicação e hospedagem do teu primeiro site.',
         note='duração: soma das aulas em vídeo'),
    dict(old=9, slug='programacao-em-javascript',
         title='Programação em JavaScript',
         cat='programacao', level='beginner', hours=10,
         short='JavaScript do zero: DOM, eventos, condições, repetições, funções e muitos exercícios.',
         desc='Aprende JavaScript do zero até aos próximos passos: variáveis e tipos primitivos, tratamento '
              'de dados, operadores, DOM e eventos, condições, repetições, variáveis compostas e funções — '
              'com muitos exercícios práticos ao longo de todo o curso, em vídeo.',
         note='duração: soma das aulas em vídeo'),
]
by_slug = {c['slug']: c for c in COURSES}

# ── Normalização de URLs do YouTube (remove rastreio ?si=, uniformiza) ──
def norm_yt(u):
    if not u:
        return None
    for pat in (r'youtu\.be/([\w-]{6,})', r'[?&]v=([\w-]{6,})', r'embed/([\w-]{6,})'):
        m = re.search(pat, u)
        if m:
            return f'https://www.youtube.com/watch?v={m.group(1)}'
    return u

# ── Aspas/dollar-quoting ──
def sq(s):
    """String SQL com aspas simples ('' para escapar)."""
    if s is None:
        return 'NULL'
    return "'" + str(s).replace("'", "''") + "'"

DQ = '$mig$'
def dq(s):
    """String SQL dollar-quoted para texto longo (HTML, descrições)."""
    if s is None:
        return 'NULL'
    assert DQ not in s, f"colisão com tag {DQ}"
    return f'{DQ}{s}{DQ}'

# ── Verificações de integridade ──
pairs = Counter((r[idx['course_id']], r[idx['title']]) for r in rows)
dups = {k: v for k, v in pairs.items() if v > 1}
print(f"duplicados (curso, título): {len(dups)} -> {dups}")
assert not dups, "duplicados dentro do mesmo curso!"

per_course = Counter(r[idx['course_id']] for r in rows)
print("aulas por curso antigo:", dict(sorted(per_course.items())))
for c in COURSES:
    assert per_course.get(c['old']), f"curso {c['old']} sem aulas!"

yt_count = sum(1 for r in rows if r[idx['video_url']])
print(f"aulas com vídeo: {yt_count} | URLs únicas após normalização: "
      f"{len({norm_yt(r[idx['video_url']]) for r in rows if r[idx['video_url']]})}")

# ── Geração do SQL ──
S = []
A = S.append

A("""-- ============================================================
-- Carsai LMS — Migração de CURSOS e AULAS (site antigo → Supabase)
-- ============================================================
-- Origem : dump phpMyAdmin do LMS PHP+MySQL (if0_38218178_carsaimz)
-- Destino: estrutura actual do Carsai LMS (supabase/schema.sql v2.22)
-- Data   : 2026-09-21
--
-- O que este script faz:
--   1. Cria 6 categorias (ícones adaptados de Font Awesome para Lucide)
--   2. Cria 7 cursos publicados e gratuitos, derivados do agrupamento
--      das aulas antigas (o formador atribui-se depois no painel admin)
--   3. Cria as 150 aulas: 39 em texto HTML rico, 8 tarefas (assignments)
--      e 111 em vídeo (YouTube, URLs normalizadas sem rastreio)
--
-- Seguro para executar mais do que uma vez (idempotente):
--   - categorias: ON CONFLICT (slug) DO NOTHING
--   - cursos:     WHERE NOT EXISTS (slug)
--   - aulas:      WHERE NOT EXISTS (curso + título)
--
-- Como executar: Supabase → SQL Editor → colar tudo → Run.
--
-- INSTRUÇÕES DE PREÇO E FORMADOR:
--   Os cursos entram publicados, gratuitos (price 0) e o instrutor fica
--   definido como a primeira conta admin existente. Depois de executar:
--   painel admin → Cursos → Editar → altera preço/formador à vontade.
--
-- Para desfazer (se precisares recomeçar do zero):
--   delete from public.lessons where course_id in
--     (select id from public.courses where slug in (
--       'introducao-ao-desenvolvimento-web','lingua-inglesa-fundamentos',
--       'ingles-basico','fundamentos-de-programacao','programacao-em-php',
--       'html5-e-css3-do-zero','programacao-em-javascript'));
--   delete from public.courses where slug in (
--     'introducao-ao-desenvolvimento-web','lingua-inglesa-fundamentos',
--     'ingles-basico','fundamentos-de-programacao','programacao-em-php',
--     'html5-e-css3-do-zero','programacao-em-javascript');
--   delete from public.categories where slug in (
--     'desenvolvimento-web','programacao','lingua-inglesa',
--     'wordpress','idiomas','inteligencia-artificial');
-- ============================================================

-- ── 0. Guarda: é preciso existir pelo menos um perfil (admin) ──
do $mig_guard$
begin
  if not exists (select 1 from public.profiles limit 1) then
    raise exception 'MIGRACAO: nao existe nenhum perfil em public.profiles. Cria primeiro a conta de administrador (wizard/instalador do Carsai LMS) e volta a executar este script.';
  end if;
end
$mig_guard$;

-- ── 1. Categorias (as 6 do site antigo; ícones mapeados para Lucide) ──
insert into public.categories (name, slug, description, icon, status, created_at) values""")

cat_lines = []
for name, slug, desc, icon in CATS:
    cat_lines.append(f"  ({sq(name)}, {sq(slug)}, {sq(desc)}, {sq(icon)}, 1, now())")
A(',\n'.join(cat_lines) + "\non conflict (slug) do nothing;\n")

A("""-- ── 2. Cursos (7 cursos derivados das aulas antigas) ──
-- instructor_id: primeira conta admin (fallback: qualquer perfil mais antigo).
-- O formador definitivo atribui-se depois no painel admin.""")

for i, c in enumerate(COURSES, 1):
    n_lessons = per_course[c['old']]
    types_here = Counter(r[idx['lesson_type']] for r in rows if r[idx['course_id']] == c['old'])
    type_note = ', '.join(f'{v} {k}' for k, v in types_here.items())
    A(f"""
-- ── Curso {i}/7: {c['title']} ({n_lessons} aulas: {type_note}; {c['note']}) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = {sq(c['cat'])}),
       {sq(c['title'])},
       {sq(c['slug'])},
       {dq(c['desc'])},
       {dq(c['short'])},
       0, 'MZN', {sq(c['level'])}, 'Português', {c['hours']}, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = {sq(c['slug'])});""")

A("""

-- ── 3. Aulas (150) ──
-- Mapeamento: course_slug liga ao curso criado acima; old_id = id original
-- no site antigo (mantido só como referência/auditoria).
insert into public.lessons
  (course_id, title, description, lesson_type, content, video_url,
   duration, is_free, sort_order, status, created_at)
select c.id, v.title, v.descr, v.ltype, v.content, v.vurl,
       v.dur, v.free, v.sord, 1,
       v.created::timestamp at time zone 'UTC'
from (values""")

les_lines = []
for r in rows:
    cid = r[idx['course_id']]
    course = by_slug[[c['slug'] for c in COURSES if c['old'] == cid][0]]
    title = r[idx['title']]
    descr = r[idx['description']]
    # descrição que é só uma URL (herança do site antigo) → NULL (fica feio na UI)
    if descr and re.match(r'^https?://\S+$', descr.strip()):
        descr = None
    ltype = r[idx['lesson_type']]
    content = (r[idx['content']] or '').strip() or None
    vurl = norm_yt(r[idx['video_url']])
    dur = r[idx['duration']]
    free = bool(r[idx['is_free']])
    sord = r[idx['sort_order']] or 0
    created = r[idx['created_at']]
    les_lines.append(
        f"  ({sq(course['slug'])}, {r[idx['id']]}, {sq(title)}, {dq(descr)}, {sq(ltype)}, "
        f"{dq(content)}, {sq(vurl)}, {dur if dur is not None else 'NULL'}, "
        f"{'true' if free else 'false'}, {sord}, {sq(created)})"
    )
A(',\n'.join(les_lines))
A(""") as v(course_slug, old_id, title, descr, ltype,
         content, vurl, dur, free, sord, created)
join public.courses c on c.slug = v.course_slug
where not exists (select 1 from public.lessons l where l.course_id = c.id and l.title = v.title);
""")

slugs_list = ',\n       '.join(sq(c['slug']) for c in COURSES)
A(f"""-- ── 4. Resumo (aparece nas mensagens do SQL Editor) ──
do $mig_sum$
declare
  v_cursos_mig int; v_aulas_mig int; v_cat int; v_cur int; v_les int;
begin
  select count(*) into v_cursos_mig from public.courses where slug in (
       {slugs_list});
  select count(*) into v_aulas_mig
    from public.lessons l join public.courses c on c.id = l.course_id
    where c.slug in (
       {slugs_list});
  select count(*) into v_cat from public.categories;
  select count(*) into v_cur from public.courses;
  select count(*) into v_les from public.lessons;
  raise notice 'Migracao concluida: % cursos e % aulas importados desta migracao.', v_cursos_mig, v_aulas_mig;
  raise notice 'Totais na base de dados: % categorias, % cursos, % aulas.', v_cat, v_cur, v_les;
  if v_cursos_mig <> 7 or v_aulas_mig <> 150 then
    raise notice 'ATENCAO: numeros diferentes do esperado (7 cursos, 150 aulas) — o script ja tinha sido executado ou houve falha parcial.';
  end if;
  raise notice 'Proximo passo: painel admin -> Cursos -> Editar -> atribuir o formador de cada curso.';
end
$mig_sum$;
""")

sql = '\n'.join(S)
open(OUT, 'w', encoding='utf-8').write(sql)
size = len(sql.encode('utf-8'))
print(f"\nOK -> {OUT} ({size/1024:.0f} KB, {sql.count(chr(10))+1} linhas)")
print(f"tuplas de aulas no VALUES: {len(les_lines)}")
