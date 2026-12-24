-- ============================================================
-- Carsai Academy — Migração de CURSOS e AULAS (site antigo → Supabase)
-- ============================================================
-- Origem : dump phpMyAdmin do LMS PHP+MySQL (if0_38218178_carsaimz)
-- Destino: estrutura actual do Carsai Academy (supabase/schema.sql v2.22)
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
    raise exception 'MIGRACAO: nao existe nenhum perfil em public.profiles. Cria primeiro a conta de administrador (wizard/instalador do Carsai Academy) e volta a executar este script.';
  end if;
end
$mig_guard$;

-- ── 1. Categorias (as 6 do site antigo; ícones mapeados para Lucide) ──
insert into public.categories (name, slug, description, icon, status, created_at) values
  ('Desenvolvimento Web', 'desenvolvimento-web', 'Criação de páginas web, do layout à publicação do teu primeiro site.', 'Laptop', 1, now()),
  ('Programação', 'programacao', 'Programação para interatividade nas páginas web, criação de softwares e sistemas complexos.', 'Code2', 1, now()),
  ('Língua Inglesa', 'lingua-inglesa', 'Ensino e aprendizagem da língua inglesa para todos os níveis.', 'Languages', 1, now()),
  ('WordPress', 'wordpress', 'Aulas sobre uso de WordPress: criação e gestão de sites e blogs.', 'Globe', 1, now()),
  ('Idiomas', 'idiomas', 'Aprende idiomas de todo o mundo na nossa plataforma.', 'BookOpen', 1, now()),
  ('Inteligência Artificial', 'inteligencia-artificial', 'Cursos relacionados à inteligência artificial e às suas aplicações.', 'Bot', 1, now())
on conflict (slug) do nothing;

-- ── 2. Cursos (7 cursos derivados das aulas antigas) ──
-- instructor_id: primeira conta admin (fallback: qualquer perfil mais antigo).
-- O formador definitivo atribui-se depois no painel admin.

-- ── Curso 1/7: Introdução ao Desenvolvimento Web (6 aulas: 6 text; duração estimada (aulas em texto)) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'desenvolvimento-web'),
       'Introdução ao Desenvolvimento Web',
       'introducao-ao-desenvolvimento-web',
       $mig$Desenvolvimento web é o processo de criação e manutenção de sites e aplicações que funcionam na internet. Neste curso vais compreender os fundamentos da web e estudar as tecnologias essenciais: HTML, CSS e JavaScript — desde a estrutura das páginas até à manipulação dinâmica do conteúdo no navegador.$mig$,
       $mig$Fundamentos de HTML, CSS e JavaScript para criares as tuas primeiras páginas web.$mig$,
       0, 'MZN', 'beginner', 'Português', 4, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'introducao-ao-desenvolvimento-web');

-- ── Curso 2/7: Língua Inglesa — Fundamentos (5 aulas: 5 video; duração: soma das aulas em vídeo) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'lingua-inglesa'),
       'Língua Inglesa — Fundamentos',
       'lingua-inglesa-fundamentos',
       $mig$Ensino e aprendizagem da língua inglesa para todos os níveis. Vais aprender o alfabeto e a pronúncia, os auxiliares e modais verbais, a diferença entre CH e SH, a negar frases e a usar os demonstrativos no dia a dia, com aulas em vídeo curtas e directas.$mig$,
       $mig$O essencial da língua inglesa: alfabeto, fonética, modais verbais, negações e demonstrativos.$mig$,
       0, 'MZN', 'beginner', 'Português', 1, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'lingua-inglesa-fundamentos');

-- ── Curso 3/7: Inglês Básico (33 aulas: 25 text, 8 assignment; duração estimada (25 aulas em texto + 8 tarefas)) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'lingua-inglesa'),
       'Inglês Básico',
       'ingles-basico',
       $mig$Um curso completo de inglês para iniciantes: alfabeto e pronúncia, números e contagem, verbos essenciais (ser, ter, fazer), vocabulário do dia a dia, gramática básica e conversação — com tarefas práticas no fim de cada módulo para consolidares o que aprendeste.$mig$,
       $mig$Curso completo de inglês para iniciantes: do alfabeto à conversação, com tarefas práticas.$mig$,
       0, 'MZN', 'beginner', 'Português', 12, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'ingles-basico');

-- ── Curso 4/7: Fundamentos de Programação (25 aulas: 25 video; duração: soma das aulas em vídeo) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'programacao'),
       'Fundamentos de Programação',
       'fundamentos-de-programacao',
       $mig$Domina os fundamentos da programação: algoritmos, expressões, tipos de dados, instruções de entrada e saída, seleção e repetição, funções e recursão, até estruturas de dados como tuplos, listas, dicionários e ficheiros. O ponto de partida ideal para quem quer aprender a programar.$mig$,
       $mig$Lógica de programação do zero: algoritmos, funções, recursão, listas, dicionários e ficheiros.$mig$,
       0, 'MZN', 'beginner', 'Português', 4, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'fundamentos-de-programacao');

-- ── Curso 5/7: Programação em PHP (19 aulas: 19 video; duração: soma das aulas em vídeo) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'programacao'),
       'Programação em PHP',
       'programacao-em-php',
       $mig$Aprende a programar em PHP do zero: a história e o funcionamento da linguagem, instalação, variáveis e operadores, estruturas condicionais e de repetição, integração com HTML5, rotinas e funções, funções de string e vetores — com exemplos práticos em cada aula em vídeo.$mig$,
       $mig$PHP do zero: variáveis, operadores, estruturas de controlo, rotinas, strings e vetores.$mig$,
       0, 'MZN', 'beginner', 'Português', 8, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'programacao-em-php');

-- ── Curso 6/7: HTML5 e CSS3 do Zero (37 aulas: 37 video; duração: soma das aulas em vídeo) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'desenvolvimento-web'),
       'HTML5 e CSS3 do Zero',
       'html5-e-css3-do-zero',
       $mig$Cria sites completos com HTML5 e CSS3: desde a história e o funcionamento da internet até tags, formatação de texto, cores, imagens, listas, links, menus, tabelas, formulários, áudio e vídeo — terminando com a publicação e hospedagem do teu primeiro site.$mig$,
       $mig$Cria sites completos com HTML5 e CSS3: tags, menus, tabelas, formulários, áudio e vídeo.$mig$,
       0, 'MZN', 'beginner', 'Português', 11, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'html5-e-css3-do-zero');

-- ── Curso 7/7: Programação em JavaScript (25 aulas: 25 video; duração: soma das aulas em vídeo) ──
insert into public.courses
  (instructor_id, category_id, title, slug, description, short_description,
   price, currency, level, language, duration, is_free, is_featured, status)
select p.id,
       (select id from public.categories where slug = 'programacao'),
       'Programação em JavaScript',
       'programacao-em-javascript',
       $mig$Aprende JavaScript do zero até aos próximos passos: variáveis e tipos primitivos, tratamento de dados, operadores, DOM e eventos, condições, repetições, variáveis compostas e funções — com muitos exercícios práticos ao longo de todo o curso, em vídeo.$mig$,
       $mig$JavaScript do zero: DOM, eventos, condições, repetições, funções e muitos exercícios.$mig$,
       0, 'MZN', 'beginner', 'Português', 10, true, false, 'published'
from (select id from public.profiles order by (role = 'admin') desc, created_at asc limit 1) p
where not exists (select 1 from public.courses where slug = 'programacao-em-javascript');


-- ── 3. Aulas (150) ──
-- Mapeamento: course_slug liga ao curso criado acima; old_id = id original
-- no site antigo (mantido só como referência/auditoria).
insert into public.lessons
  (course_id, title, description, lesson_type, content, video_url,
   duration, is_free, sort_order, status, created_at)
select c.id, v.title, v.descr, v.ltype, v.content, v.vurl,
       v.dur, v.free, v.sord, 1,
       v.created::timestamp at time zone 'UTC'
from (values
  ('introducao-ao-desenvolvimento-web', 1, 'O que é Desenvolvimento Web?', $mig$Desenvolvimento web é o processo de criação e manutenção de sites e aplicações que funcionam na internet. Envolve uma combinação de diferentes tecnologias que trabalham juntas para proporcionar a experiência que você vê no navegador.$mig$, 'text', $mig$Introdução ao HTML, CSS e JavaScript - Aula 1

<h1 class="text-center mt-4">Aula 1: Introdução ao Desenvolvimento Web</h1>

<div class="container mt-4">
  <h2>Objetivos de Aprendizado</h2>
  <p>Compreender os fundamentos básicos da web e as tecnologias que estudaremos.</p>

<h2>Conteúdo Teórico</h2>

<h3>O que é desenvolvimento web?</h3>

  <p>Desenvolvimento web é o processo de criação e manutenção de sites e aplicações que funcionam na internet. Envolve uma combinação de diferentes tecnologias e linguagens para construir experiências que os usuários podem acessar através de navegadores.</p>

<h3>Como funciona a internet (conceitos básicos)</h3>

  <p>A internet é uma rede global de computadores conectados que se comunicam usando protocolos padronizados. Quando você acessa um site, seu navegador envia uma solicitação para um servidor, que responde enviando os arquivos necessários para exibir a página.</p>

<h3>O trio fundamental: HTML, CSS e JavaScript</h3>

  <p>Estas três tecnologias trabalham juntas para criar experiências web completas:</p>
  <p><strong>HTML</strong> (HyperText Markup Language): Define a estrutura e o conteúdo da página.</p>
  <p><strong>CSS</strong> (Cascading Style Sheets): Controla a aparência e o layout.</p>
  <p><strong>JavaScript</strong>: Adiciona interatividade e comportamento dinâmico.</p>

<h3>Ferramentas necessárias</h3>

  <p>Para começar, você precisa apenas de:</p>
  <p>• Um editor de código (VS Code, Sublime Text, ou até mesmo o Bloco de Notas)</p>
  <p>• Um navegador web (Chrome, Firefox, Edge, etc.)</p>

<h3>Estrutura básica de um projeto web</h3>

  <p>Um projeto web básico geralmente consiste em:</p>
  <p>• Arquivo HTML (index.html) - a estrutura principal</p>
  <p>• Arquivo CSS (style.css) - os estilos</p>
  <p>• Arquivo JavaScript (script.js) - a interatividade</p>

<h2>Seu primeiro arquivo HTML</h2>

  <p>Vamos criar um arquivo HTML básico. Abra seu editor de texto e crie um novo arquivo chamado "index.html".</p>

<h2>Exemplo de Código</h2>

  <p>&lt;!DOCTYPE html&gt;</p>
  <p>&lt;html&gt;</p>
  <p>&lt;head&gt;</p>
  <p>&lt;title&gt;Minha Primeira Página&lt;/title&gt;</p>
  <p>&lt;/head&gt;</p>
  <p>&lt;body&gt;</p>
  <p>&lt;h1&gt;Olá, Mundo!&lt;/h1&gt;</p>
  <p>&lt;p&gt;Esta é minha primeira página web.&lt;/p&gt;</p>
  <p>&lt;/body&gt;</p>
  <p>&lt;/html&gt;</p>

<h2>Dicas e Boas Práticas</h2>

  <p>• Sempre salve seus arquivos HTML com extensão .html</p>
  <p>• Use nomes descritivos para seus arquivos</p>
  <p>• Organize seus projetos em pastas específicas</p>
  <p>• Teste sempre no navegador após fazer alterações</p>

<h2>Atividade Prática</h2>

  <p>Crie uma pasta no seu computador chamada "meu-primeiro-site". Dentro dela, crie um arquivo chamado "index.html" com o código mostrado acima. Salve o arquivo e abra-o no navegador para ver o resultado.</p>

<h2>Resumo dos Conceitos</h2>

  <p>• Aprendemos o que é desenvolvimento web</p>
  <p>• Conhecemos as três tecnologias fundamentais: HTML, CSS e JavaScript</p>
  <p>• Entendemos a estrutura básica de um projeto web</p>
  <p>• Criamos nosso primeiro arquivo HTML</p>

<h2>Material Complementar</h2>

  <p>Documentação MDN Web Docs: https://developer.mozilla.org/pt-BR/</p>
  <p>W3Schools: https://www.w3schools.com/</p>
</div>$mig$, NULL, NULL, false, 1, '2025-07-22 12:00:00'),
  ('lingua-inglesa-fundamentos', 7, 'Alfabeto em Inglês', $mig$Aprenda o alfabeto em inglês...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=X5TdMsc4YCg', 8, true, 1, '2025-08-09 15:14:54'),
  ('lingua-inglesa-fundamentos', 8, 'Auxiliares, modais verbais em inglês', $mig$Aprenda a usar Modals de forma mais eficiente...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=h5HHhm-n5LQ', 11, false, 2, '2025-08-09 15:19:04'),
  ('lingua-inglesa-fundamentos', 9, 'Fonética - Diferença entre CH e SH em inglês', $mig$Entenda a diferença entre CH e SH em inglês...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=PlhaxL5GpZo', 16, false, 3, '2025-08-09 15:21:06'),
  ('lingua-inglesa-fundamentos', 10, 'Como negar uma frase em inglês', $mig$Nesta aula, você vai aprender como negar uma frase na língua inglesa, que é muito diferente e, talvez, muito difícil comparado com português...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=nZPLrqsH570', 16, false, 4, '2025-09-19 22:21:57'),
  ('lingua-inglesa-fundamentos', 11, 'Demostrativos em inglês', $mig$Nesta aula, você vai aprender os demostrativos em inglês...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=0FF0y6SQsw4', 10, false, 10, '2025-09-19 22:32:22'),
  ('ingles-basico', 12, 'Alfabeto em Inglês', $mig$&lt;p&gt;Nesta primeira aula, vamos aprender o alfabeto inglês. O alfabeto inglês tem 26 letras, assim como o português, mas a pronúncia é diferente.&lt;/p&gt;$mig$, 'text', $mig$<h1><strong>Aula 1 - Alfabeto Ingl&ecirc;s</strong></h1>

<p>Nesta primeira aula, vamos aprender o alfabeto ingl&ecirc;s. O alfabeto ingl&ecirc;s tem 26 letras, assim como o portugu&ecirc;s, mas a pron&uacute;ncia &eacute; diferente.</p>

<h3>O Alfabeto Ingl&ecirc;s Completo</h3>

<div class="table-responsive">
<table class="table table-bordered table-striped">
	<thead>
		<tr>
			<th>Letra</th>
			<th>Pron&uacute;ncia</th>
			<th>Exemplo</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>A a</td>
			<td>&ecirc;i</td>
			<td>Apple</td>
			<td>Ma&ccedil;&atilde;</td>
		</tr>
		<tr>
			<td>B b</td>
			<td>b&iacute;</td>
			<td>Book</td>
			<td>Livro</td>
		</tr>
		<tr>
			<td>C c</td>
			<td>c&iacute;</td>
			<td>Cat</td>
			<td>Gato</td>
		</tr>
		<tr>
			<td>D d</td>
			<td>d&iacute;</td>
			<td>Dog</td>
			<td>Cachorro</td>
		</tr>
		<tr>
			<td>E e</td>
			<td>&iacute;</td>
			<td>Elephant</td>
			<td>Elefante</td>
		</tr>
		<tr>
			<td>F f</td>
			<td>&eacute;f</td>
			<td>Fish</td>
			<td>Peixe</td>
		</tr>
		<tr>
			<td>G g</td>
			<td>dj&iacute;</td>
			<td>Girl</td>
			<td>Garota</td>
		</tr>
		<tr>
			<td>H h</td>
			<td>&ecirc;itch</td>
			<td>House</td>
			<td>Casa</td>
		</tr>
		<tr>
			<td>I i</td>
			<td>&aacute;i</td>
			<td>Ice</td>
			<td>Gelo</td>
		</tr>
		<tr>
			<td>J j</td>
			<td>dj&ecirc;i</td>
			<td>Juice</td>
			<td>Suco</td>
		</tr>
		<tr>
			<td>K k</td>
			<td>k&ecirc;i</td>
			<td>Key</td>
			<td>Chave</td>
		</tr>
		<tr>
			<td>L l</td>
			<td>&eacute;l</td>
			<td>Lion</td>
			<td>Le&atilde;o</td>
		</tr>
		<tr>
			<td>M m</td>
			<td>&ecirc;m</td>
			<td>Moon</td>
			<td>Lua</td>
		</tr>
		<tr>
			<td>N n</td>
			<td>&ecirc;n</td>
			<td>Night</td>
			<td>Noite</td>
		</tr>
		<tr>
			<td>O o</td>
			<td>&ocirc;u</td>
			<td>Orange</td>
			<td>Laranja</td>
		</tr>
		<tr>
			<td>P p</td>
			<td>p&iacute;</td>
			<td>Pen</td>
			<td>Caneta</td>
		</tr>
		<tr>
			<td>Q q</td>
			<td>ki&uacute;</td>
			<td>Queen</td>
			<td>Rainha</td>
		</tr>
		<tr>
			<td>R r</td>
			<td>&aacute;r</td>
			<td>Rain</td>
			<td>Chuva</td>
		</tr>
		<tr>
			<td>S s</td>
			<td>&eacute;s</td>
			<td>Sun</td>
			<td>Sol</td>
		</tr>
		<tr>
			<td>T t</td>
			<td>t&iacute;</td>
			<td>Table</td>
			<td>Mesa</td>
		</tr>
		<tr>
			<td>U u</td>
			<td>i&uacute;</td>
			<td>Umbrella</td>
			<td>Guarda-chuva</td>
		</tr>
		<tr>
			<td>V v</td>
			<td>v&iacute;</td>
			<td>Vegetable</td>
			<td>Legume</td>
		</tr>
		<tr>
			<td>W w</td>
			<td>d&acirc;bliu</td>
			<td>Water</td>
			<td>&Aacute;gua</td>
		</tr>
		<tr>
			<td>X x</td>
			<td>&eacute;ks</td>
			<td>Box</td>
			<td>Caixa</td>
		</tr>
		<tr>
			<td>Y y</td>
			<td>u&aacute;i</td>
			<td>Yellow</td>
			<td>Amarelo</td>
		</tr>
		<tr>
			<td>Z z</td>
			<td>z&iacute;</td>
			<td>Zoo</td>
			<td>Zool&oacute;gico</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Observa&ccedil;&otilde;es Importantes sobre Pron&uacute;ncia</h3>

<p>Algumas letras t&ecirc;m pron&uacute;ncia muito diferente do portugu&ecirc;s:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Letra</th>
			<th>Pron&uacute;ncia Correta</th>
			<th>Erro Comum</th>
			<th>Dica</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>H</td>
			<td>&ecirc;itch (som de &quot;r&quot; brando)</td>
			<td>ag&aacute;</td>
			<td>Pense no som de &quot;rr&quot; bem suave</td>
		</tr>
		<tr>
			<td>J</td>
			<td>dj&ecirc;i</td>
			<td>jota</td>
			<td>Soa como &quot;dj&quot; em &quot;adjetivo&quot;</td>
		</tr>
		<tr>
			<td>W</td>
			<td>d&acirc;bliu</td>
			<td>d&aacute;blio</td>
			<td>Pronuncie &quot;u&quot; no final</td>
		</tr>
		<tr>
			<td>Y</td>
			<td>u&aacute;i</td>
			<td>ipsilon</td>
			<td>Soa como &quot;uai&quot; em &quot;Uai&quot;</td>
		</tr>
		<tr>
			<td>R</td>
			<td>&aacute;r (som suave)</td>
			<td>&eacute;rri (som forte)</td>
			<td>N&atilde;o vibre a l&iacute;ngua</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Pr&aacute;tica de Pron&uacute;ncia</h3>

<p>Tente pronunciar estas palavras em voz alta:</p>

<div class="table-responsive">
<table class="table table-bordered table-hover">
	<thead>
		<tr>
			<th>Palavra</th>
			<th>Pron&uacute;ncia</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>Hello</td>
			<td>r&eacute;lou</td>
			<td>Ol&aacute;</td>
		</tr>
		<tr>
			<td>What</td>
			<td>ru&acirc;t</td>
			<td>O que</td>
		</tr>
		<tr>
			<td>Yes</td>
			<td>i&eacute;s</td>
			<td>Sim</td>
		</tr>
		<tr>
			<td>No</td>
			<td>n&ocirc;u</td>
			<td>N&atilde;o</td>
		</tr>
		<tr>
			<td>Thank you</td>
			<td>th&eacute;nk iu</td>
			<td>Obrigado(a)</td>
		</tr>
	</tbody>
</table>
</div>

<div class="table-responsive">
<p><strong>Dica Importante:</strong> Pratique o alfabeto em ordem e tamb&eacute;m de forma aleat&oacute;ria. Isso ajudar&aacute; a memorizar a pron&uacute;ncia de cada letra individualmente.</p>
</div>

<h3>Exerc&iacute;cio Pr&aacute;tico</h3>

<p>Soletre estas palavras em ingl&ecirc;s:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Palavra</th>
			<th>Soletra&ccedil;&atilde;o</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>Name</td>
			<td>N - A - M - E</td>
			<td>Nome</td>
		</tr>
		<tr>
			<td>City</td>
			<td>C - I - T - Y</td>
			<td>Cidade</td>
		</tr>
		<tr>
			<td>Phone</td>
			<td>P - H - O - N - E</td>
			<td>Telefone</td>
		</tr>
		<tr>
			<td>School</td>
			<td>S - C - H - O - O - L</td>
			<td>Escola</td>
		</tr>
	</tbody>
</table>
</div>

<p>Na pr&oacute;xima aula, vamos nos aprofundar na pron&uacute;ncia de cada letra e aprender sons espec&iacute;ficos do ingl&ecirc;s.</p>

<div>
<p><strong>Tarefa de Casa:</strong> Pratique o alfabeto ingl&ecirc;s pelo menos 3 vezes hoje. Grave sua voz lendo o alfabeto e as palavras da tabela de pr&aacute;tica.</p>

<p>At&eacute; na pr&oacute;xima</p>
</div>
I'm$mig$, NULL, NULL, true, 1, '2025-10-01 22:01:15'),
  ('ingles-basico', 13, 'Introdução', $mig$Introdução e plano do curso...$mig$, 'text', $mig$<p><strong>Curso de Ingl&ecirc;s para Iniciantes - Online</strong></p>

<p><strong>M&oacute;dulo 1: Alfabeto e Pron&uacute;ncia</strong></p>

<p>- Aula 1: Alfabeto Ingl&ecirc;s<br />
- Aula 2: Pron&uacute;ncia das Letras<br />
- Aula 3: Pr&aacute;tica de Alfabeto e Pron&uacute;ncia<br />
- Aula 4: Tarefas - Alfabeto e Pron&uacute;ncia</p>

<p><strong>M&oacute;dulo 2: N&uacute;meros e Contagem</strong></p>

<p>- Aula 5: N&uacute;meros de 1 a 100<br />
- Aula 6: Contagem B&aacute;sica<br />
- Aula 7: Pr&aacute;tica de N&uacute;meros e Contagem<br />
- Aula 8: Tarefas - N&uacute;meros e Contagem</p>

<p><strong>M&oacute;dulo 3: Verbos B&aacute;sicos</strong></p>

<p>- Aula 9: Verbo &quot;Ser&quot; (to be)<br />
- Aula 10: Verbo &quot;Ter&quot; (to have)<br />
- Aula 11: Verbo &quot;Fazer&quot; (to do)<br />
- Aula 12: Tarefas - Verbos B&aacute;sicos</p>

<p><strong>M&oacute;dulo 4: Vocabul&aacute;rio B&aacute;sico</strong></p>

<p>- Aula 13: Sauda&ccedil;&atilde;o e Apresenta&ccedil;&otilde;es<br />
- Aula 14: Comida e Bebida<br />
- Aula 15: Fam&iacute;lia e Amigos<br />
- Aula 16: Tarefas - Vocabul&aacute;rio B&aacute;sico</p>

<p><strong>M&oacute;dulo 5: Frases e Di&aacute;logos Simples</strong></p>

<p>- Aula 17: Cumprimentos e Despedidas<br />
- Aula 18: Perguntas e Respostas B&aacute;sicas<br />
- Aula 19: Pr&aacute;tica de Frases e Di&aacute;logos<br />
- Aula 20: Tarefas - Frases e Di&aacute;logos Simples</p>

<p><strong>M&oacute;dulo 6: Gram&aacute;tica B&aacute;sica</strong></p>

<p>- Aula 21: Estrutura B&aacute;sica das Frases<br />
- Aula 22: Uso de Artigos (a, an, the)<br />
- Aula 23: Pr&aacute;tica de Gram&aacute;tica B&aacute;sica<br />
- Aula 24: Tarefas - Gram&aacute;tica B&aacute;sica</p>

<p><strong>M&oacute;dulo 7: Vocabul&aacute;rio Adicional</strong></p>

<p>- Aula 25: Animais<br />
- Aula 26: Transporte<br />
- Aula 27: Tempo e Clima<br />
- Aula 28: Tarefas - Vocabul&aacute;rio Adicional</p>

<p><strong>M&oacute;dulo 8: Pr&aacute;tica de Conversa&ccedil;&atilde;o</strong></p>

<p>- Aula 29: Di&aacute;logos Simples<br />
- Aula 30: Perguntas e Respostas Mais Complexas<br />
- Aula 31: Pr&aacute;tica de Conversa&ccedil;&atilde;o<br />
- Aula 32: Tarefas - Pr&aacute;tica de Conversa&ccedil;&atilde;o</p>

<p><strong>Material Did&aacute;tico</strong></p>

<p>- PDFs com li&ccedil;&otilde;es e exerc&iacute;cios<br />
- Textos com explica&ccedil;&otilde;es e exemplos<br />
- Lista de vocabul&aacute;rio e frases importantes</p>

<p><strong>Objetivos</strong></p>

<p>- Aprender a se comunicar em ingl&ecirc;s de forma b&aacute;sica<br />
- Desenvolver habilidades de leitura e escrita<br />
- Construir uma base s&oacute;lida para futuros estudos de ingl&ecirc;s</p>

<p><strong>P&uacute;blico-Alvo</strong></p>

<p>- Pessoas que est&atilde;o come&ccedil;ando a aprender ingl&ecirc;s pela primeira vez<br />
- Estudantes que precisam revisar os conceitos b&aacute;sicos de ingl&ecirc;s</p>

<p><strong>Dura&ccedil;&atilde;o</strong></p>

<p>- 32 aulas online<br />
- Material dispon&iacute;vel para download em PDF e texto</p>

<p>Comece a aprender ingl&ecirc;s hoje mesmo!!!</p>$mig$, NULL, NULL, true, 0, '2025-10-01 22:29:03'),
  ('ingles-basico', 14, 'Pronúncia das Letras', $mig$Hoje vamos nos aprofundar na pronúncia correta de cada letra e entender os sons específicos do inglês.$mig$, 'text', $mig$<h2>Pron&uacute;ncia das Letras</h2>

<p>Na aula anterior aprendemos o alfabeto ingl&ecirc;s. Hoje vamos nos aprofundar na pron&uacute;ncia correta de cada letra e entender os sons espec&iacute;ficos do ingl&ecirc;s.</p>

<h3>Sons das Vogais</h3>

<p>As vogais em ingl&ecirc;s t&ecirc;m sons diferentes dependendo da palavra. Vamos aprender os sons b&aacute;sicos:</p>

<div class="table-responsive">
<table class="table table-bordered table-striped">
	<thead>
		<tr>
			<th>Vogal</th>
			<th>Som Principal</th>
			<th>Som Secund&aacute;rio</th>
			<th>Exemplos</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>A</td>
			<td>&ecirc;i (como em &quot;name&quot;)</td>
			<td>&eacute; (como em &quot;cat&quot;)</td>
			<td>Apple, Name</td>
			<td>Ma&ccedil;&atilde;, Nome</td>
		</tr>
		<tr>
			<td>E</td>
			<td>&iacute; (como em &quot;he&quot;)</td>
			<td>&ecirc; (como em &quot;bed&quot;)</td>
			<td>Elephant, Red</td>
			<td>Elefante, Vermelho</td>
		</tr>
		<tr>
			<td>I</td>
			<td>ai (como em &quot;time&quot;)</td>
			<td>&iacute; (como em &quot;sit&quot;)</td>
			<td>Ice, Big</td>
			<td>Gelo, Grande</td>
		</tr>
		<tr>
			<td>O</td>
			<td>&ocirc;u (como em &quot;go&quot;)</td>
			<td>&oacute; (como em &quot;hot&quot;)</td>
			<td>Orange, Dog</td>
			<td>Laranja, Cachorro</td>
		</tr>
		<tr>
			<td>U</td>
			<td>i&uacute; (como em &quot;blue&quot;)</td>
			<td>&acirc; (como em &quot;cup&quot;)</td>
			<td>Umbrella, Sun</td>
			<td>Guarda-chuva, Sol</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Consoantes com Pron&uacute;ncia Especial</h3>

<p>Algumas consoantes t&ecirc;m sons &uacute;nicos no ingl&ecirc;s:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Consoante</th>
			<th>Som em Ingl&ecirc;s</th>
			<th>Descri&ccedil;&atilde;o</th>
			<th>Exemplos</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>TH</td>
			<td>&theta; (surdo) ou &eth; (sonoro)</td>
			<td>L&iacute;ngua entre os dentes</td>
			<td>Think, This</td>
			<td>Pensar, Este/Esta</td>
		</tr>
		<tr>
			<td>CH</td>
			<td>tch</td>
			<td>Como &quot;tch&quot; em &quot;tchau&quot;</td>
			<td>Chair, Church</td>
			<td>Cadeira, Igreja</td>
		</tr>
		<tr>
			<td>SH</td>
			<td>ch</td>
			<td>Como &quot;ch&quot; em &quot;cheio&quot;</td>
			<td>She, Fish</td>
			<td>Ela, Peixe</td>
		</tr>
		<tr>
			<td>PH</td>
			<td>f</td>
			<td>Soa como &quot;F&quot;</td>
			<td>Phone, Elephant</td>
			<td>Telefone, Elefante</td>
		</tr>
		<tr>
			<td>GH</td>
			<td>f ou silencioso</td>
			<td>Pode soar como &quot;F&quot; ou mudo</td>
			<td>Enough, Night</td>
			<td>Suficiente, Noite</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Letras com M&uacute;ltiplos Sons</h3>

<p>Algumas letras t&ecirc;m sons diferentes dependendo do contexto:</p>

<div class="table-responsive">
<table class="table table-bordered table-hover">
	<thead>
		<tr>
			<th>Letra</th>
			<th>Som 1</th>
			<th>Exemplo 1</th>
			<th>Som 2</th>
			<th>Exemplo 2</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>C</td>
			<td>c (antes de A, O, U)</td>
			<td>Cat (gato)</td>
			<td>c (antes de E, I, Y)</td>
			<td>City (cidade)</td>
		</tr>
		<tr>
			<td>G</td>
			<td>gu&ecirc; (antes de A, O, U)</td>
			<td>Game (jogo)</td>
			<td>dj (antes de E, I, Y)</td>
			<td>Giraffe (girafa)</td>
		</tr>
		<tr>
			<td>S</td>
			<td>ss (no in&iacute;cio)</td>
			<td>Sun (sol)</td>
			<td>z (entre vogais)</td>
			<td>Rose (rosa)</td>
		</tr>
		<tr>
			<td>X</td>
			<td>ks</td>
			<td>Box (caixa)</td>
			<td>z (no in&iacute;cio)</td>
			<td>Xylophone (xilofone)</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Pr&aacute;tica de Pron&uacute;ncia Dif&iacute;cil</h3>

<p>Vamos praticar sons que s&atilde;o desafiadores para falantes de portugu&ecirc;s:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Som</th>
			<th>Descri&ccedil;&atilde;o</th>
			<th>Palavras para Praticar</th>
			<th>Pron&uacute;ncia</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>TH surdo</td>
			<td>L&iacute;ngua entre os dentes, sem vibra&ccedil;&atilde;o</td>
			<td>Think, Three, Bath</td>
			<td>th&iacute;nk, thr&iacute;, b&aacute;th</td>
		</tr>
		<tr>
			<td>TH sonoro</td>
			<td>L&iacute;ngua entre os dentes, com vibra&ccedil;&atilde;o</td>
			<td>This, That, Mother</td>
			<td>th&iacute;s, th&eacute;t, m&acirc;ther</td>
		</tr>
		<tr>
			<td>R suave</td>
			<td>Sem vibrar a l&iacute;ngua</td>
			<td>Red, Car, Friend</td>
			<td>rr&eacute;d, c&aacute;r, fr&eacute;nd</td>
		</tr>
		<tr>
			<td>V</td>
			<td>Dentes no l&aacute;bio inferior</td>
			<td>Very, Love, Have</td>
			<td>v&eacute;ri, l&acirc;v, h&eacute;v</td>
		</tr>
	</tbody>
</table>
</div>

<h3>Exerc&iacute;cio de Pron&uacute;ncia</h3>

<p>Pratique estas palavras com sons espec&iacute;ficos:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Categoria</th>
			<th>Palavras para Praticar</th>
			<th>Pron&uacute;ncia</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>Palavras com TH</td>
			<td>Think, Thank, Three</td>
			<td>th&iacute;nk, th&eacute;nk, thr&iacute;</td>
			<td>Pensar, Agradecer, Tr&ecirc;s</td>
		</tr>
		<tr>
			<td>Palavras com SH</td>
			<td>She, Fish, English</td>
			<td>ch&iacute;, fich, inglich</td>
			<td>Ela, Peixe, Ingl&ecirc;s</td>
		</tr>
		<tr>
			<td>Palavras com CH</td>
			<td>Chair, Teacher, Church</td>
			<td>tch&ecirc;r, t&iacute;tcher, tch&ecirc;rch</td>
			<td>Cadeira, Professor, Igreja</td>
		</tr>
		<tr>
			<td>Vogais longas</td>
			<td>Name, Time, Go</td>
			<td>n&ecirc;im, taim, g&ocirc;u</td>
			<td>Nome, Tempo, Ir</td>
		</tr>
	</tbody>
</table>
</div>

<div>
<p><strong>Dica Importante:</strong> Preste aten&ccedil;&atilde;o especial aos sons do &quot;TH&quot; e ao &quot;R&quot; suave. Estes s&atilde;o os sons que mais identificam um sotaque brasileiro em ingl&ecirc;s.</p>
</div>

<div>
<p><strong>Tarefa de Casa:</strong> Pratique cada som dif&iacute;cil pelo menos 10 vezes. Grave-se pronunciando as palavras das tabelas e compare com pron&uacute;ncias online.</p>
</div>

<p>Na pr&oacute;xima aula, faremos exerc&iacute;cios pr&aacute;ticos de alfabeto e pron&uacute;ncia para consolidar seu aprendizado..</p>$mig$, NULL, NULL, true, 2, '2025-10-02 09:23:49'),
  ('ingles-basico', 15, 'Prática de Alfabeto e Pronúncia', $mig$Nesta aula, vamos praticar tudo que aprendemos sobre o alfabeto e pronúncia através de exercícios e atividades.$mig$, 'text', $mig$<h1><strong>Aula 3: Pr&aacute;tica de Alfabeto e Pron&uacute;ncia</strong></h1>

<h2>Pr&aacute;tica de Alfabeto e Pron&uacute;ncia</h2>

<p>Nesta aula, vamos praticar tudo que aprendemos sobre o alfabeto e pron&uacute;ncia atrav&eacute;s de exerc&iacute;cios e atividades.</p>

<h3><strong>Revis&atilde;o R&aacute;pida do Alfabeto</strong></h3>

<p>Vamos recapitular o alfabeto com foco na pron&uacute;ncia correta:</p>

<div class="table-responsive">
<table class="table table-bordered table-striped">
	<thead>
		<tr>
			<th>Letra</th>
			<th>Pron&uacute;ncia</th>
			<th>Palavra Exemplo</th>
			<th>Soletrando</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>A</td>
			<td>&ecirc;i</td>
			<td>Apple</td>
			<td>&Ecirc;i - P&iacute; - P&iacute; - &Eacute;l - &Iacute;</td>
		</tr>
		<tr>
			<td>B</td>
			<td>b&iacute;</td>
			<td>Book</td>
			<td>B&iacute; - &Ocirc;u - &Ocirc;u - K&ecirc;i</td>
		</tr>
		<tr>
			<td>C</td>
			<td>c&iacute;</td>
			<td>Cat</td>
			<td>C&iacute; - &Eacute;i - T&iacute;</td>
		</tr>
		<tr>
			<td>H</td>
			<td>&ecirc;itch</td>
			<td>House</td>
			<td>&Ecirc;itch - &Ocirc;u - I&uacute; - &Eacute;s - &Iacute;</td>
		</tr>
		<tr>
			<td>J</td>
			<td>dj&ecirc;i</td>
			<td>Job</td>
			<td>Dj&ecirc;i - &Ocirc;u - B&iacute;</td>
		</tr>
		<tr>
			<td>W</td>
			<td>d&acirc;bliu</td>
			<td>Water</td>
			<td>D&acirc;bliu - &Eacute;i - T&iacute; - &Iacute; - &Aacute;r</td>
		</tr>
	</tbody>
</table>
</div>

<h3><strong>Exerc&iacute;cio de Soletra&ccedil;&atilde;o</strong></h3>

<p>Soletre estas palavras em voz alta. Depois confira na tabela:</p>

<div class="table-responsive">
<table class="table table-bordered table-hover">
	<thead>
		<tr>
			<th>Palavra</th>
			<th>Sua Soletra&ccedil;&atilde;o</th>
			<th>Soletra&ccedil;&atilde;o Correta</th>
			<th>Tradu&ccedil;&atilde;o</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>School</td>
			<td>&nbsp;</td>
			<td>&Eacute;s - C&iacute; - &Ecirc;itch - &Ocirc;u - &Ocirc;u - &Eacute;l</td>
			<td>Escola</td>
		</tr>
		<tr>
			<td>Friend</td>
			<td>&nbsp;</td>
			<td>&Eacute;f - &Aacute;r - &Iacute; - &Eacute;n - D&iacute;</td>
			<td>Amigo</td>
		</tr>
		<tr>
			<td>Computer</td>
			<td>&nbsp;</td>
			<td>C&iacute; - &Ocirc;u - &Ecirc;m - P&iacute; - I&uacute; - T&iacute; - &Iacute; - &Aacute;r</td>
			<td>Computador</td>
		</tr>
		<tr>
			<td>Telephone</td>
			<td>&nbsp;</td>
			<td>T&iacute; - &Iacute; - &Eacute;l - &Iacute; - F&ocirc;u - &Ocirc;u - &Eacute;n - &Iacute;</td>
			<td>Telefone</td>
		</tr>
		<tr>
			<td>Restaurant</td>
			<td>&nbsp;</td>
			<td>&Aacute;r - &Iacute; - &Eacute;s - T&iacute; - &Ocirc;u - &Aacute;r - &Eacute;i - &Eacute;n - T&iacute;</td>
			<td>Restaurante</td>
		</tr>
	</tbody>
</table>
</div>

<h3><strong>Pr&aacute;tica de Pron&uacute;ncia Dif&iacute;cil</strong></h3>

<p>Vamos focar nos sons mais desafiadores:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Som</th>
			<th>Palavras para Praticar</th>
			<th>Pron&uacute;ncia</th>
			<th>Frase de Exemplo</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>TH (surdo)</td>
			<td>Think, Thank, Three</td>
			<td>th&iacute;nk, th&eacute;nk, thr&iacute;</td>
			<td>I think three times</td>
		</tr>
		<tr>
			<td>TH (sonoro)</td>
			<td>This, That, Mother</td>
			<td>th&iacute;s, th&eacute;t, m&acirc;ther</td>
			<td>This is my mother</td>
		</tr>
		<tr>
			<td>SH</td>
			<td>She, English, Fish</td>
			<td>ch&iacute;, &icirc;nglich, fich</td>
			<td>She speaks English</td>
		</tr>
		<tr>
			<td>CH</td>
			<td>Chair, Teacher, Church</td>
			<td>tch&ecirc;r, t&iacute;tcher, tch&ecirc;rch</td>
			<td>The teacher has a chair</td>
		</tr>
	</tbody>
</table>
</div>

<h3><strong>Ditado de Pron&uacute;ncia</strong></h3>

<p>Pe&ccedil;a para algu&eacute;m ditar estas palavras ou grave voc&ecirc; mesmo e depois escreva:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Pron&uacute;ncia</th>
			<th>Palavra Correta</th>
			<th>Tradu&ccedil;&atilde;o</th>
			<th>Dificuldade</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>h&eacute;lou</td>
			<td>Hello</td>
			<td>Ol&aacute;</td>
			<td>⭐</td>
		</tr>
		<tr>
			<td>gu&oacute;d b&aacute;i</td>
			<td>Goodbye</td>
			<td>Tchau</td>
			<td>⭐</td>
		</tr>
		<tr>
			<td>pl&icirc;jur</td>
			<td>Pleasure</td>
			<td>Prazer</td>
			<td>⭐⭐⭐</td>
		</tr>
		<tr>
			<td>w&acirc;der</td>
			<td>Water</td>
			<td>&Aacute;gua</td>
			<td>⭐⭐</td>
		</tr>
		<tr>
			<td>th&ecirc;nk iu</td>
			<td>Thank you</td>
			<td>Obrigado</td>
			<td>⭐⭐⭐</td>
		</tr>
	</tbody>
</table>
</div>

<h3><strong>Jogo de Pron&uacute;ncia</strong></h3>

<p>Encontre as palavras com sons espec&iacute;ficos:</p>

<div class="table-responsive">
<table class="table table-bordered table-striped">
	<thead>
		<tr>
			<th>Categoria</th>
			<th>Encontre palavras com:</th>
			<th>Exemplos</th>
			<th>Mais Exemplos</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>Sons do TH</td>
			<td>TH no in&iacute;cio</td>
			<td>Think, Thank</td>
			<td>Three, That</td>
		</tr>
		<tr>
			<td>Sons do SH</td>
			<td>SH em qualquer posi&ccedil;&atilde;o</td>
			<td>She, Fish</td>
			<td>English, Shower</td>
		</tr>
		<tr>
			<td>Vogais longas</td>
			<td>Vogal que soa como seu nome</td>
			<td>Name, Like</td>
			<td>Time, Go</td>
		</tr>
		<tr>
			<td>Letras mudas</td>
			<td>Letras que n&atilde;o se pronunciam</td>
			<td>Know (K mudo)</td>
			<td>Hour (H mudo)</td>
		</tr>
	</tbody>
</table>
</div>

<h3><strong>Exerc&iacute;cio de Pron&uacute;ncia em Frases</strong></h3>

<p>Pratique estas frases com aten&ccedil;&atilde;o &agrave; pron&uacute;ncia:</p>

<div class="table-responsive">
<table class="table table-bordered">
	<thead>
		<tr>
			<th>Frase em Ingl&ecirc;s</th>
			<th>Pron&uacute;ncia</th>
			<th>Tradu&ccedil;&atilde;o</th>
			<th>Dica de Pron&uacute;ncia</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>Hello, how are you?</td>
			<td>h&eacute;lou, r&acirc;u &aacute;r iu?</td>
			<td>Ol&aacute;, como voc&ecirc; est&aacute;?</td>
			<td>Preste aten&ccedil;&atilde;o no &quot;H&quot; e &quot;R&quot;</td>
		</tr>
		<tr>
			<td>Thank you very much</td>
			<td>th&eacute;nk iu v&eacute;ri m&acirc;tch</td>
			<td>Muito obrigado</td>
			<td>TH no in&iacute;cio, CH no final</td>
		</tr>
		<tr>
			<td>What is your name?</td>
			<td>ru&acirc;t &icirc;z ior n&ecirc;im?</td>
			<td>Qual &eacute; o seu nome?</td>
			<td>WH soa como &quot;RU&quot;</td>
		</tr>
		<tr>
			<td>I speak English</td>
			<td>ai sp&iacute;k &icirc;nglich</td>
			<td>Eu falo ingl&ecirc;s</td>
			<td>SH no final de &quot;English&quot;</td>
		</tr>
	</tbody>
</table>
</div>

<div>
<p><strong>Dica de Pr&aacute;tica:</strong> Grave sua voz lendo as palavras e frases desta aula. Ou&ccedil;a a grava&ccedil;&atilde;o e compare com pron&uacute;ncias de refer&ecirc;ncia online.</p>
</div>

<div>
<p><strong>Tarefa de Casa:</strong> Pratique soletrar 10 palavras em ingl&ecirc;s que voc&ecirc; conhece. Grave-se soletrando e depois confira se est&aacute; correto.</p>
</div>

<p>Na pr&oacute;xima aula, teremos exerc&iacute;cios e tarefas para consolidar todo o conte&uacute;do do m&oacute;dulo de Alfabeto e Pron&uacute;ncia.</p>$mig$, NULL, NULL, true, 3, '2025-10-02 12:34:00'),
  ('ingles-basico', 16, 'Tarefas - Alfabeto e Pronúncia', $mig$Nesta aula de tarefas, vamos testar seu conhecimento sobre o alfabeto e pronúncia do inglês. Complete todos os exercícios e depois verifique suas respostas.$mig$, 'assignment', $mig$<h2>Tarefas - Alfabeto e Pronúncia</h2>

<p>Nesta aula de tarefas, vamos testar seu conhecimento sobre o alfabeto e pronúncia do inglês. Complete todos os exercícios e depois verifique suas respostas.</p>

<h3>Exercício 1: Pronúncia das Letras</h3>

<p>Selecione a pronúncia correta para cada letra:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Como se pronuncia a letra "H" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) agá</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) êitch</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) râchi</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Qual é a pronúncia correta da letra "J"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) jota</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) djêi</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) iota</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. Como se pronuncia "W" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) dâbliu</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) duplo-vê</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) vá</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Soletração de Palavras</h3>

<p>Escolha a soletração correta para cada palavra:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>4. Qual é a soletração correta de "SCHOOL"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) És - Cí - Agá - Ôu - Ôu - Él</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) És - Cí - Êitch - Ôu - Ôu - Él</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) És - Cê - Agá - Ó - Ó - Ele</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. Como se soletra "WATER"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) Dâbliu - Éi - Tí - Í - Ár</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) Vê - Á - Tê - E - Erre</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) Dâbliu - A - Tê - E - Rê</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Pronúncia de Sons Especiais</h3>

<p>Identifique a pronúncia correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>6. Como se pronuncia "THINK"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) tínki</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) fínk</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) thínk</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>7. Qual é a pronúncia de "SHE"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) chí</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B> si</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C> xí</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. Como pronunciar "CHAIR"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) tchêr</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) xér</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) kér</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Identificação de Pronúncia</h3>

<p>Marque as opções corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>9. Quais letras têm pronúncia diferente do português?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) H</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) J</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) W</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9d" value="d">
                        <label class="form-check-label" for="q9d">D) Y</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. Quais combinações de letras criam sons especiais?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) TH</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) SH</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) CH</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10d" value="d">
                        <label class="form-check-label" for="q10d">D) PH</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-primary">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'b',
        q2: 'b',
        q3: 'a',
        q4: 'b',
        q5: 'a',
        q6: 'c',
        q7: 'a',
        q8: 'a',
        q9: ['a', 'b', 'c', 'd'],
        q10: ['a', 'b', 'c', 'd']
    };

    const correctAnswers = {
        q1: 'êitch',
        q2: 'djêi',
        q3: 'dâbliu',
        q4: 'És - Cí - Êitch - Ôu - Ôu - Él',
        q5: 'Dâbliu - Éi - Tí - Í - Ár',
        q6: 'thínk',
        q7: 'chí',
        q8: 'tchêr',
        q9: 'H, J, W, Y',
        q10: 'TH, SH, CH, PH'
    };

    let score = 0;
    const totalQuestions = 10;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q9' || questionName === 'q10') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'agá', b: 'êitch', c: 'râchi' },
        q2: { a: 'jota', b: 'djêi', c: 'iota' },
        q3: { a: 'dâbliu', b: 'duplo-vê', c: 'vá' },
        q4: { a: 'És - Cí - Agá - Ôu - Ôu - Él', b: 'És - Cí - Êitch - Ôu - Ôu - Él', c: 'És - Cê - Agá - Ó - Ó - Ele' },
        q5: { a: 'Dâbliu - Éi - Tí - Í - Ár', b: 'Vê - Á - Tê - E - Erre', c: 'Dâbliu - A - Tê - E - Rê' },
        q6: { a: 'tínki', b: 'fínk', c: 'thínk' },
        q7: { a: 'chí', b: 'si', c: 'xí' },
        q8: { a: 'tchêr', b: 'xér', c: 'kér' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina o alfabeto e a pronúncia!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 1, 2 e 3.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, recomendo revisar as aulas anteriores antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 1! Na próxima aula, começaremos o Módulo 2: Números e Contagem.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 4, '2025-10-02 13:47:28'),
  ('ingles-basico', 17, 'Números de 1 a 100', $mig$Bem-vindo ao Módulo 2: Números e Contagem! Nesta aula vamos aprender os números em inglês de 1 a 100.$mig$, 'text', $mig$<h2>Números de 1 a 100</h2>

<p>Bem-vindo ao Módulo 2: Números e Contagem! Nesta aula vamos aprender os números em inglês de 1 a 100.</p>

<h3>Números de 1 a 20</h3>

<p>Vamos começar com os números básicos de 1 a 20:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Número</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td>One</td>
                <td>uân</td>
                <td>One apple (uma maçã)</td>
            </tr>
            <tr>
                <td>2</td>
                <td>Two</td>
                <td>tú</td>
                <td>Two books (dois livros)</td>
            </tr>
            <tr>
                <td>3</td>
                <td>Three</td>
                <td>thrí</td>
                <td>Three cats (três gatos)</td>
            </tr>
            <tr>
                <td>4</td>
                <td>Four</td>
                <td>fôr</td>
                <td>Four chairs (quatro cadeiras)</td>
            </tr>
            <tr>
                <td>5</td>
                <td>Five</td>
                <td>fáiv</td>
                <td>Five fingers (cinco dedos)</td>
            </tr>
            <tr>
                <td>6</td>
                <td>Six</td>
                <td>síks</td>
                <td>Six days (seis dias)</td>
            </tr>
            <tr>
                <td>7</td>
                <td>Seven</td>
                <td>sévn</td>
                <td>Seven colors (sete cores)</td>
            </tr>
            <tr>
                <td>8</td>
                <td>Eight</td>
                <td>êit</td>
                <td>Eight balls (oito bolas)</td>
            </tr>
            <tr>
                <td>9</td>
                <td>Nine</td>
                <td>náin</td>
                <td>Nine months (nove meses)</td>
            </tr>
            <tr>
                <td>10</td>
                <td>Ten</td>
                <td>tén</td>
                <td>Ten years (dez anos)</td>
            </tr>
            <tr>
                <td>11</td>
                <td>Eleven</td>
                <td>ilévn</td>
                <td>Eleven players (onze jogadores)</td>
            </tr>
            <tr>
                <td>12</td>
                <td>Twelve</td>
                <td>tuélv</td>
                <td>Twelve hours (doze horas)</td>
            </tr>
            <tr>
                <td>13</td>
                <td>Thirteen</td>
                <td>thêr-tín</td>
                <td>Thirteen people (treze pessoas)</td>
            </tr>
            <tr>
                <td>14</td>
                <td>Fourteen</td>
                <td>fôr-tín</td>
                <td>Fourteen days (catorze dias)</td>
            </tr>
            <tr>
                <td>15</td>
                <td>Fifteen</td>
                <td>fif-tín</td>
                <td>Fifteen minutes (quinze minutos)</td>
            </tr>
            <tr>
                <td>16</td>
                <td>Sixteen</td>
                <td>síks-tín</td>
                <td>Sixteen years (dezesseis anos)</td>
            </tr>
            <tr>
                <td>17</td>
                <td>Seventeen</td>
                <td>sévn-tín</td>
                <td>Seventeen students (dezessete estudantes)</td>
            </tr>
            <tr>
                <td>18</td>
                <td>Eighteen</td>
                <td>êi-tín</td>
                <td>Eighteen flowers (dezoito flores)</td>
            </tr>
            <tr>
                <td>19</td>
                <td>Nineteen</td>
                <td>náin-tín</td>
                <td>Nineteen books (dezenove livros)</td>
            </tr>
            <tr>
                <td>20</td>
                <td>Twenty</td>
                <td>tuén-ti</td>
                <td>Twenty fingers (vinte dedos)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Números de 21 a 100</h3>

<p>Agora vamos aprender os números maiores. Observe o padrão:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Dezenas</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplos</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>20</td>
                <td>Twenty</td>
                <td>tuén-ti</td>
                <td>21 - Twenty-one (tuén-ti uân)</td>
            </tr>
            <tr>
                <td>30</td>
                <td>Thirty</td>
                <td>thêr-ti</td>
                <td>35 - Thirty-five (thêr-ti fáiv)</td>
            </tr>
            <tr>
                <td>40</td>
                <td>Forty</td>
                <td>fôr-ti</td>
                <td>42 - Forty-two (fôr-ti tú)</td>
            </tr>
            <tr>
                <td>50</td>
                <td>Fifty</td>
                <td>fif-ti</td>
                <td>57 - Fifty-seven (fif-ti sévn)</td>
            </tr>
            <tr>
                <td>60</td>
                <td>Sixty</td>
                <td>síks-ti</td>
                <td>63 - Sixty-three (síks-ti thrí)</td>
            </tr>
            <tr>
                <td>70</td>
                <td>Seventy</td>
                <td>sévn-ti</td>
                <td>74 - Seventy-four (sévn-ti fôr)</td>
            </tr>
            <tr>
                <td>80</td>
                <td>Eighty</td>
                <td>êi-ti</td>
                <td>89 - Eighty-nine (êi-ti náin)</td>
            </tr>
            <tr>
                <td>90</td>
                <td>Ninety</td>
                <td>náin-ti</td>
                <td>96 - Ninety-six (náin-ti síks)</td>
            </tr>
            <tr>
                <td>100</td>
                <td>One hundred</td>
                <td>uân hân-dred</td>
                <td>100 - One hundred (cem)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Padrões Importantes</h3>

<p>Observe estas regras importantes para formar os números:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Padrão</th>
                <th>Exemplo</th>
                <th>Formação</th>
                <th>Observação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Números 21-99</td>
                <td>45</td>
                <td>Forty-five</td>
                <td>Sempre com hífen</td>
            </tr>
            <tr>
                <td>Dezenas terminadas em "ty"</td>
                <td>20, 30, 40...</td>
                <td>Twenty, Thirty, Forty</td>
                <td>"Four" vira "Forty" (sem 'u')</td>
            </tr>
            <tr>
                <td>Números 13-19</td>
                <td>16</td>
                <td>Sixteen</td>
                <td>Terminam com "teen"</td>
            </tr>
            <tr>
                <td>100</td>
                <td>100</td>
                <td>One hundred</td>
                <td>Sempre com "one" antes</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Prática</h3>

<p>Complete a tabela com os números em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Número</th>
                <th>Como escrever</th>
                <th>Pronúncia</th>
                <th>Sua tentativa</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>27</td>
                <td>Twenty-seven</td>
                <td>tuén-ti sévn</td>
                <td></td>
            </tr>
            <tr>
                <td>53</td>
                <td>Fifty-three</td>
                <td>fif-ti thrí</td>
                <td></td>
            </tr>
            <tr>
                <td>68</td>
                <td>Sixty-eight</td>
                <td>síks-ti êit</td>
                <td></td>
            </tr>
            <tr>
                <td>79</td>
                <td>Seventy-nine</td>
                <td>sévn-ti náin</td>
                <td></td>
            </tr>
            <tr>
                <td>84</td>
                <td>Eighty-four</td>
                <td>êi-ti fôr</td>
                <td></td>
            </tr>
            <tr>
                <td>91</td>
                <td>Ninety-one</td>
                <td>náin-ti uân</td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Números em Contexto</h3>

<p>Veja como usar os números em frases simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Frase em Inglês</th>
                <th>Tradução</th>
                <th>Número usado</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I have two brothers.</td>
                <td>Eu tenho dois irmãos.</td>
                <td>2 - Two</td>
            </tr>
            <tr>
                <td>She is twenty-five years old.</td>
                <td>Ela tem vinte e cinco anos.</td>
                <td>25 - Twenty-five</td>
            </tr>
            <tr>
                <td>There are thirty students in my class.</td>
                <td>Há trinta estudantes na minha classe.</td>
                <td>30 - Thirty</td>
            </tr>
            <tr>
                <td>My phone number has eight digits.</td>
                <td>Meu número de telefone tem oito dígitos.</td>
                <td>8 - Eight</td>
            </tr>
            <tr>
                <td>We need fifteen chairs for the meeting.</td>
                <td>Precisamos de quinze cadeiras para a reunião.</td>
                <td>15 - Fifteen</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Pronúncia:</strong> Preste atenção na diferença entre "thirteen" (13) e "thirty" (30). O "teen" tem som mais alongado que o "ty".</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva os números de 1 a 100 em inglês. Pratique a pronúncia de cada número em voz alta.</p>
</div>

<p>Na próxima aula, vamos aprender sobre contagem básica e como usar os números em situações do dia a dia.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 5, '2025-10-02 14:10:31'),
  ('ingles-basico', 18, 'Contagem Básica', $mig$Na aula anterior aprendemos os números de 1 a 100. Hoje vamos aprender como usar esses números em situações de contagem do dia a dia.$mig$, 'text', $mig$<h2>Contagem Básica</h2>

<p>Na aula anterior aprendemos os números de 1 a 100. Hoje vamos aprender como usar esses números em situações de contagem do dia a dia.</p>

<h3>Contagem para Quantidade</h3>

<p>Vamos aprender a contar objetos e pessoas:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Pergunta em Inglês</th>
                <th>Resposta em Inglês</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Contar pessoas</td>
                <td>How many people?</td>
                <td>There are five people</td>
                <td>Quantas pessoas? Há cinco pessoas</td>
            </tr>
            <tr>
                <td>Contar objetos</td>
                <td>How many books?</td>
                <td>There are twelve books</td>
                <td>Quantos livros? Há doze livros</td>
            </tr>
            <tr>
                <td>Contar animais</td>
                <td>How many cats?</td>
                <td>There are three cats</td>
                <td>Quantos gatos? Há três gatos</td>
            </tr>
            <tr>
                <td>Contar horas</td>
                <td>What time is it?</td>
                <td>It's two o'clock</td>
                <td>Que horas são? São duas horas</td>
            </tr>
            <tr>
                <td>Contar idade</td>
                <td>How old are you?</td>
                <td>I am twenty years old</td>
                <td>Quantos anos você tem? Eu tenho vinte anos</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Contagem Progressiva e Regressiva</h3>

<p>Aprenda a contar para frente e para trás:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Tipo de Contagem</th>
                <th>Exemplo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Contagem progressiva (1-10)</td>
                <td>One, two, three, four, five, six, seven, eight, nine, ten</td>
                <td>uân, tú, thrí, fôr, fáiv, síks, sévn, êit, náin, tén</td>
                <td>Um, dois, três, quatro, cinco, seis, sete, oito, nove, dez</td>
            </tr>
            <tr>
                <td>Contagem regressiva (10-1)</td>
                <td>Ten, nine, eight, seven, six, five, four, three, two, one</td>
                <td>tén, náin, êit, sévn, síks, fáiv, fôr, thrí, tú, uân</td>
                <td>Dez, nove, oito, sete, seis, cinco, quatro, três, dois, um</td>
            </tr>
            <tr>
                <td>Contagem de 2 em 2</td>
                <td>Two, four, six, eight, ten</td>
                <td>tú, fôr, síks, êit, tén</td>
                <td>Dois, quatro, seis, oito, dez</td>
            </tr>
            <tr>
                <td>Contagem de 5 em 5</td>
                <td>Five, ten, fifteen, twenty</td>
                <td>fáiv, tén, fif-tín, tuén-ti</td>
                <td>Cinco, dez, quinze, vinte</td>
            </tr>
            <tr>
                <td>Contagem de 10 em 10</td>
                <td>Ten, twenty, thirty, forty</td>
                <td>tén, tuén-ti, thêr-ti, fôr-ti</td>
                <td>Dez, vinte, trinta, quarenta</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Números Ordinais (Primeiro, Segundo, Terceiro...)</h3>

<p>Aprenda a usar números para indicar ordem:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Número</th>
                <th>Ordinal em Inglês</th>
                <th>Pronúncia</th>
                <th>Abreviação</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td>First</td>
                <td>fêrst</td>
                <td>1st</td>
                <td>First place (primeiro lugar)</td>
            </tr>
            <tr>
                <td>2</td>
                <td>Second</td>
                <td>sé-cond</td>
                <td>2nd</td>
                <td>Second floor (segundo andar)</td>
            </tr>
            <tr>
                <td>3</td>
                <td>Third</td>
                <td>thêrd</td>
                <td>3rd</td>
                <td>Third time (terceira vez)</td>
            </tr>
            <tr>
                <td>4</td>
                <td>Fourth</td>
                <td>fôrth</td>
                <td>4th</td>
                <td>Fourth day (quarto dia)</td>
            </tr>
            <tr>
                <td>5</td>
                <td>Fifth</td>
                <td>fifth</td>
                <td>5th</td>
                <td>Fifth avenue (quinta avenida)</td>
            </tr>
            <tr>
                <td>10</td>
                <td>Tenth</td>
                <td>tenth</td>
                <td>10th</td>
                <td>Tenth year (décimo ano)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões Comuns com Números</h3>

<p>Veja como os números são usados em expressões do dia a dia:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Uso em Frase</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A couple of</td>
                <td>Dois ou alguns</td>
                <td>I need a couple of days</td>
                <td>Preciso de alguns dias</td>
            </tr>
            <tr>
                <td>A few</td>
                <td>Alguns/poucos</td>
                <td>There are a few students</td>
                <td>Há alguns estudantes</td>
            </tr>
            <tr>
                <td>Several</td>
                <td>Vários</td>
                <td>I have several books</td>
                <td>Tenho vários livros</td>
            </tr>
            <tr>
                <td>Many</td>
                <td>Muitos</td>
                <td>How many people?</td>
                <td>Quantas pessoas?</td>
            </tr>
            <tr>
                <td>A lot of</td>
                <td>Muito/Muitos</td>
                <td>There are a lot of cars</td>
                <td>Há muitos carros</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Prática de Contagem em Situações Reais</h3>

<p>Vamos praticar com situações do cotidiano:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Situação</th>
                <th>Diálogo em Inglês</th>
                <th>Tradução</th>
                <th>Números Usados</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Compras no mercado</td>
                <td>"I need two apples, three bananas, and one bread"</td>
                <td>"Preciso de duas maçãs, três bananas e um pão"</td>
                <td>2, 3, 1</td>
            </tr>
            <tr>
                <td>Idade das pessoas</td>
                <td>"My son is five years old and my daughter is eight"</td>
                <td>"Meu filho tem cinco anos e minha filha tem oito"</td>
                <td>5, 8</td>
            </tr>
            <tr>
                <td>Horário</td>
                <td>"The meeting is at three o'clock"</td>
                <td>"A reunião é às três horas"</td>
                <td>3</td>
            </tr>
            <tr>
                <td>Número de telefone</td>
                <td>"My number is five-five-five, one-two-three-four"</td>
                <td>"Meu número é 555-1234"</td>
                <td>5,5,5,1,2,3,4</td>
            </tr>
            <tr>
                <td>Preços</td>
                <td>"This book costs fifteen dollars"</td>
                <td>"Este livro custa quinze dólares"</td>
                <td>15</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Pronúncia de Números</h3>

<p>Pratique estes números que costumam ser confusos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Números Similares</th>
                <th>Pronúncia Correta</th>
                <th>Diferença</th>
                <th>Exemplo de Frase</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>13 vs 30</td>
                <td>thír-teen vs thír-ty</td>
                <td>"teen" é mais longo que "ty"</td>
                <td>I'm 13 (thír-teen) not 30 (thír-ty)</td>
            </tr>
            <tr>
                <td>14 vs 40</td>
                <td>for-teen vs for-ty</td>
                <td>Ênfase diferente</td>
                <td>14 (for-teen) students, 40 (for-ty) chairs</td>
            </tr>
            <tr>
                <td>15 vs 50</td>
                <td>fif-teen vs fif-ty</td>
                <td>Som do "teen" mais forte</td>
                <td>15 (fif-teen) minutes, 50 (fif-ty) people</td>
            </tr>
            <tr>
                <td>16 vs 60</td>
                <td>six-teen vs six-ty</td>
                <td>Duração do som final</td>
                <td>16 (six-teen) years, 60 (six-ty) dollars</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Pratique a diferença entre "teen" e "ty". Os números 13-19 terminam com som forte de "TEEN", enquanto as dezenas (30, 40, 50...) terminam com som rápido de "TY".</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Conte objetos da sua casa em inglês. Por exemplo: "three chairs, one table, five books". Pratique também dizer sua idade e telefone em inglês.</p>
</div>

<p>Na próxima aula, faremos exercícios práticos de números e contagem para consolidar seu aprendizado.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 6, '2025-10-02 14:14:36'),
  ('ingles-basico', 19, 'Prática de Números e Contagem', $mig$Nesta aula, vamos praticar tudo que aprendemos sobre números e contagem através de exercícios e atividades interativas.$mig$, 'text', $mig$<h2>Prática de Números e Contagem</h2>

<p>Nesta aula, vamos praticar tudo que aprendemos sobre números e contagem através de exercícios e atividades interativas.</p>

<h3>Jogo de Identificação de Números</h3>

<p>Leia a pronúncia e escreva o número correto:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Pronúncia</th>
                <th>Número</th>
                <th>Sua Resposta</th>
                <th>Exemplo de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>thír-teen</td>
                <td>13</td>
                <td></td>
                <td>I am 13 years old</td>
            </tr>
            <tr>
                <td>for-ty</td>
                <td>40</td>
                <td></td>
                <td>There are 40 students</td>
            </tr>
            <tr>
                <td>fif-teen</td>
                <td>15</td>
                <td></td>
                <td>15 minutes</td>
            </tr>
            <tr>
                <td>sévn-ti</td>
                <td>70</td>
                <td></td>
                <td>70 dollars</td>
            </tr>
            <tr>
                <td>tuén-ti êit</td>
                <td>28</td>
                <td></td>
                <td>28 days</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Soletrando Números em Inglês</h3>

<p>Complete a tabela escrevendo os números por extenso:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Número</th>
                <th>Como Escrever</th>
                <th>Sua Tentativa</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>17</td>
                <td>Seventeen</td>
                <td></td>
                <td>Lembre-se: seven + teen</td>
            </tr>
            <tr>
                <td>33</td>
                <td>Thirty-three</td>
                <td></td>
                <td>Com hífen!</td>
            </tr>
            <tr>
                <td>46</td>
                <td>Forty-six</td>
                <td></td>
                <td>Forty (sem 'u') + six</td>
            </tr>
            <tr>
                <td>59</td>
                <td>Fifty-nine</td>
                <td></td>
                <td>Five → Fifty (muda)</td>
            </tr>
            <tr>
                <td>82</td>
                <td>Eighty-two</td>
                <td></td>
                <td>Eight → Eighty</td>
            </tr>
            <tr>
                <td>94</td>
                <td>Ninety-four</td>
                <td></td>
                <td>Nine → Ninety</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos com Números</h3>

<p>Pratique estes diálogos que usam números em situações reais:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Números Usados</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Idade</td>
                <td>A: How old are you?<br>B: I'm twenty-five years old.</td>
                <td>A: Quantos anos você tem?<br>B: Eu tenho vinte e cinco anos.</td>
                <td>25</td>
            </tr>
            <tr>
                <td>Telefone</td>
                <td>A: What's your number?<br>B: It's five-five-five, eight-two-one-six</td>
                <td>A: Qual é seu número?<br>B: É 555-8216</td>
                <td>5,5,5,8,2,1,6</td>
            </tr>
            <tr>
                <td>Preços</td>
                <td>A: How much is this?<br>B: It's fifteen dollars.</td>
                <td>A: Quanto custa isso?<br>B: Custa quinze dólares.</td>
                <td>15</td>
            </tr>
            <tr>
                <td>Horário</td>
                <td>A: What time is the meeting?<br>B: At three o'clock.</td>
                <td>A: Que horas é a reunião?<br>B: Às três horas.</td>
                <td>3</td>
            </tr>
            <tr>
                <td>Quantidade</td>
                <td>A: How many students?<br>B: There are thirty students.</td>
                <td>A: Quantos estudantes?<br>B: Há trinta estudantes.</td>
                <td>30</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Pronúncia - Diferenças Críticas</h3>

<p>Pratique a diferença entre números que soam similares:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Par de Números</th>
                <th>Pronúncia Correta</th>
                <th>Dica de Pronúncia</th>
                <th>Frases para Praticar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>13 vs 30</td>
                <td>thír-TEEN vs THÍR-ty</td>
                <td>Ênfase no "TEEN" vs "TY"</td>
                <td>I'm 13, not 30</td>
            </tr>
            <tr>
                <td>14 vs 40</td>
                <td>for-TEEN vs FOR-ty</td>
                <td>Som final alongado vs curto</td>
                <td>14 apples, 40 oranges</td>
            </tr>
            <tr>
                <td>15 vs 50</td>
                <td>fif-TEEN vs FIF-ty</td>
                <td>"Teen" mais musical</td>
                <td>15 minutes, 50 people</td>
            </tr>
            <tr>
                <td>16 vs 60</td>
                <td>six-TEEN vs SIX-ty</td>
                <td>Duração da sílaba final</td>
                <td>16 years, 60 dollars</td>
            </tr>
            <tr>
                <td>17 vs 70</td>
                <td>sevn-TEEN vs SEVN-ty</td>
                <td>Entonação diferente</td>
                <td>17 books, 70 pages</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Contagem em Sequências</h3>

<p>Pratique estas sequências de contagem:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Tipo de Sequência</th>
                <th>Números</th>
                <th>Pronúncia</th>
                <th>Prática</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Contagem normal</td>
                <td>1-2-3-4-5</td>
                <td>uân, tú, thrí, fôr, fáiv</td>
                <td>Conte objetos na sua mesa</td>
            </tr>
            <tr>
                <td>De 2 em 2</td>
                <td>2-4-6-8-10</td>
                <td>tú, fôr, síks, êit, tén</td>
                <td>Pares de meias, sapatos</td>
            </tr>
            <tr>
                <td>De 5 em 5</td>
                <td>5-10-15-20</td>
                <td>fáiv, tén, fif-tín, tuén-ti</td>
                <td>Minutos no relógio</td>
            </tr>
            <tr>
                <td>De 10 em 10</td>
                <td>10-20-30-40</td>
                <td>tén, tuén-ti, thêr-ti, fôr-ti</td>
                <td>Anos, décadas</td>
            </tr>
            <tr>
                <td>Regressiva</td>
                <td>10-9-8-7-6</td>
                <td>tén, náin, êit, sévn, síks</td>
                <td>Contagem para fotos</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Aplicação</h3>

<p>Resolva estas situações usando números em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>O que dizer em Inglês</th>
                <th>Sua Resposta</th>
                <th>Exemplo Correto</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Alguém pergunta sua idade</td>
                <td>I am ______ years old</td>
                <td></td>
                <td>I am twenty-eight years old</td>
            </tr>
            <tr>
                <td>Pedir 3 cafés</td>
                <td>I would like ______ coffees</td>
                <td></td>
                <td>I would like three coffees</td>
            </tr>
            <tr>
                <td>Dizer que são 2 horas</td>
                <td>It's ______ o'clock</td>
                <td></td>
                <td>It's two o'clock</td>
            </tr>
            <tr>
                <td>Falar sobre 15 minutos</td>
                <td>______ minutes</td>
                <td></td>
                <td>Fifteen minutes</td>
            </tr>
            <tr>
                <td>Mencionar 100 pessoas</td>
                <td>______ people</td>
                <td></td>
                <td>One hundred people</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Desafio de Pronúncia</h3>

<p>Tente pronunciar estes números difíceis:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Número</th>
                <th>Pronúncia</th>
                <th>Dificuldade</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>12</td>
                <td>tuélv</td>
                <td>⭐</td>
                <td>Pense em "twelve" com som de "v" no final</td>
            </tr>
            <tr>
                <td>22</td>
                <td>tuén-ti tú</td>
                <td>⭐⭐</td>
                <td>Twenty-two (dois "tu" seguidos)</td>
            </tr>
            <tr>
                <td>33</td>
                <td>thêr-ti thrí</td>
                <td>⭐⭐⭐</td>
                <td>Dois "th" seguidos - pratique devagar</td>
            </tr>
            <tr>
                <td>55</td>
                <td>fif-ti fáiv</td>
                <td>⭐⭐</td>
                <td>Fifty-five - atenção ao "f" e "v"</td>
            </tr>
            <tr>
                <td>77</td>
                <td>sévn-ti sévn</td>
                <td>⭐⭐⭐</td>
                <td>Seventy-seven - "sévn" repetido</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Prática:</strong> Grave sua voz lendo os números e diálogos desta aula. Ouça e compare com pronúncias de referência online.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Pratique contar de 1 a 100 em inglês todos os dias. Também tente dizer números aleatórios que você vê durante o dia (preços, horas, idades).</p>
</div>

<p>Na próxima aula, teremos exercícios e tarefas para testar todo o conteúdo do módulo de Números e Contagem.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 7, '2025-10-02 14:19:20'),
  ('ingles-basico', 20, 'Tarefas - Números e Contagem', $mig$Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre números e contagem em inglês. Complete todos os exercícios e verifique suas respostas.$mig$, 'assignment', $mig$<h2>Tarefas - Números e Contagem</h2>

<p>Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre números e contagem em inglês. Complete todos os exercícios e verifique suas respostas.</p>

<h3>Exercício 1: Identificação de Números</h3>

<p>Selecione o número correto para cada pronúncia:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Qual número corresponde a "thír-teen"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) 30</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) 13</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) 33</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. "fif-ty" representa qual número?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) 15</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) 50</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) 55</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. Como se pronuncia o número 28?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) tuén-ti êit</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) êit-ti tu</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) tuén-ti tu</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Escrita de Números</h3>

<p>Escolha a forma correta de escrever os números:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>4. Como se escreve 47 em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) Fourty-seven</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) Forty-seven</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) Four-seven</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. Qual é a forma correta de 83?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) Eighty three</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) Eighty-three</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) Eight-three</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Números em Contexto</h3>

<p>Complete as frases com os números corretos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>6. "I have ______ brothers and ______ sisters." (2 e 3)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) two, three</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) to, tree</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) too, three</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>7. "The meeting is at ______ o'clock." (9)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) nine</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) nain</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) nein</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. "There are ______ students in my class." (24)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) twenty-four</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) twenty for</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) twenty four</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Pronúncia Correta</h3>

<p>Marque as pronúncias corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>9. Quais destas pronúncias estão corretas?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) 12 - tuélv</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) 40 - for-ti</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) 17 - sev-en-teen</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q9" id="q9d" value="d">
                        <label class="form-check-label" for="q9d">D) 100 - uân hân-dred</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. Quais destes pares têm pronúncia diferente?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) 13 e 30</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) 14 e 40</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) 15 e 50</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q10" id="q10d" value="d">
                        <label class="form-check-label" for="q10d">D) 16 e 60</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Números Ordinais</h3>

<p>Complete com os ordinais corretos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>11. "This is my ______ time in London." (1ª vez)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) first</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) one</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) frist</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. "I live on the ______ floor." (3º andar)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) three</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) third</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) trird</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'b',
        q2: 'b',
        q3: 'a',
        q4: 'b',
        q5: 'b',
        q6: 'a',
        q7: 'a',
        q8: 'a',
        q9: ['a', 'b', 'd'],
        q10: ['a', 'b', 'c', 'd'],
        q11: 'a',
        q12: 'b'
    };

    const correctAnswers = {
        q1: '13',
        q2: '50',
        q3: 'tuén-ti êit',
        q4: 'Forty-seven',
        q5: 'Eighty-three',
        q6: 'two, three',
        q7: 'nine',
        q8: 'twenty-four',
        q9: '12, 40, 100',
        q10: '13-30, 14-40, 15-50, 16-60',
        q11: 'first',
        q12: 'third'
    };

    let score = 0;
    const totalQuestions = 12;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q9' || questionName === 'q10') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: '30', b: '13', c: '33' },
        q2: { a: '15', b: '50', c: '55' },
        q3: { a: 'tuén-ti êit', b: 'êit-ti tu', c: 'tuén-ti tu' },
        q4: { a: 'Fourty-seven', b: 'Forty-seven', c: 'Four-seven' },
        q5: { a: 'Eighty three', b: 'Eighty-three', c: 'Eight-three' },
        q6: { a: 'two, three', b: 'to, tree', c: 'too, three' },
        q7: { a: 'nine', b: 'nain', c: 'nein' },
        q8: { a: 'twenty-four', b: 'twenty for', c: 'twenty four' },
        q9: { a: '12 - tuélv', b: '40 - for-ti', c: '17 - sev-en-teen', d: '100 - uân hân-dred' },
        q10: { a: '13 e 30', b: '14 e 40', c: '15 e 50', d: '16 e 60' },
        q11: { a: 'first', b: 'one', c: 'frist' },
        q12: { a: 'three', b: 'third', c: 'trird' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina os números em inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 5, 6 e 7.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 5, 6 e 7 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 2! Na próxima aula, começaremos o Módulo 3: Verbos Básicos, começando com o verbo "to be" (ser/estar).</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 8, '2025-10-02 14:36:17'),
  ('ingles-basico', 21, 'Verbo Ser (To Be)', $mig$Nesta aula vamos aprender o verbo mais importante do inglês: &quot;to be&quot; (ser/estar).$mig$, 'text', $mig$<h2>Verbo "Ser" (to be)</h2>

<p>Bem-vindo ao Módulo 3: Verbos Básicos! Nesta aula vamos aprender o verbo mais importante do inglês: "to be" (ser/estar).</p>

<h3>O que é o verbo "to be"?</h3>

<p>O verbo "to be" em inglês equivale aos verbos "ser" e "estar" em português. É o verbo mais usado e mais importante para formar frases básicas.</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Português</th>
                <th>Inglês</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ser</td>
                <td>To be</td>
                <td>I am a student</td>
                <td>Eu sou um estudante</td>
            </tr>
            <tr>
                <td>Estar</td>
                <td>To be</td>
                <td>I am happy</td>
                <td>Eu estou feliz</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Conjugação do Verbo "To Be"</h3>

<p>Veja como o verbo "to be" se conjuga no presente:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pronome</th>
                <th>Forma Contraída</th>
                <th>Forma Completa</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I (eu)</td>
                <td>I'm</td>
                <td>I am</td>
                <td>áim</td>
                <td>I'm happy</td>
            </tr>
            <tr>
                <td>You (você)</td>
                <td>You're</td>
                <td>You are</td>
                <td>iúr</td>
                <td>You're nice</td>
            </tr>
            <tr>
                <td>He (ele)</td>
                <td>He's</td>
                <td>He is</td>
                <td>híz</td>
                <td>He's tall</td>
            </tr>
            <tr>
                <td>She (ela)</td>
                <td>She's</td>
                <td>She is</td>
                <td>chíz</td>
                <td>She's smart</td>
            </tr>
            <tr>
                <td>It (ele/ela para coisas)</td>
                <td>It's</td>
                <td>It is</td>
                <td>íts</td>
                <td>It's big</td>
            </tr>
            <tr>
                <td>We (nós)</td>
                <td>We're</td>
                <td>We are</td>
                <td>uír</td>
                <td>We're friends</td>
            </tr>
            <tr>
                <td>They (eles/elas)</td>
                <td>They're</td>
                <td>They are</td>
                <td>thêr</td>
                <td>They're here</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Usos do Verbo "To Be"</h3>

<p>O verbo "to be" é usado em várias situações diferentes:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Exemplo em Inglês</th>
                <th>Tradução</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Identidade</td>
                <td>I am Maria</td>
                <td>Eu sou a Maria</td>
                <td>Dizer quem você é</td>
            </tr>
            <tr>
                <td>Profissão</td>
                <td>He is a doctor</td>
                <td>Ele é um médico</td>
                <td>Dizer a profissão</td>
            </tr>
            <tr>
                <td>Localização</td>
                <td>We are in Brazil</td>
                <td>Nós estamos no Brasil</td>
                <td>Dizer onde está</td>
            </tr>
            <tr>
                <td>Estado/Emoção</td>
                <td>She is happy</td>
                <td>Ela está feliz</td>
                <td>Dizer como está</td>
            </tr>
            <tr>
                <td>Idade</td>
                <td>I am 25 years old</td>
                <td>Eu tenho 25 anos</td>
                <td>Dizer a idade</td>
            </tr>
            <tr>
                <td>Características</td>
                <td>It is big</td>
                <td>É grande</td>
                <td>Descrever algo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Forma Negativa do "To Be"</h3>

<p>Para fazer frases negativas, acrescentamos "not" após o verbo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pronome</th>
                <th>Forma Negativa</th>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>I am not</td>
                <td>I'm not</td>
                <td>áim nót</td>
                <td>I'm not tired</td>
            </tr>
            <tr>
                <td>You</td>
                <td>You are not</td>
                <td>You aren't</td>
                <td>iúr ârnt</td>
                <td>You aren't here</td>
            </tr>
            <tr>
                <td>He</td>
                <td>He is not</td>
                <td>He isn't</td>
                <td>hí zent</td>
                <td>He isn't tall</td>
            </tr>
            <tr>
                <td>She</td>
                <td>She is not</td>
                <td>She isn't</td>
                <td>chí zent</td>
                <td>She isn't sad</td>
            </tr>
            <tr>
                <td>It</td>
                <td>It is not</td>
                <td>It isn't</td>
                <td>ít zent</td>
                <td>It isn't small</td>
            </tr>
            <tr>
                <td>We</td>
                <td>We are not</td>
                <td>We aren't</td>
                <td>uí ârnt</td>
                <td>We aren't late</td>
            </tr>
            <tr>
                <td>They</td>
                <td>They are not</td>
                <td>They aren't</td>
                <td>thê ârnt</td>
                <td>They aren't students</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Forma Interrogativa do "To Be"</h3>

<p>Para fazer perguntas, invertemos a ordem do verbo e do pronome:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Curta Positiva</th>
                <th>Resposta Curta Negativa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Am I late?</td>
                <td>Yes, you are</td>
                <td>No, you aren't</td>
                <td>Eu estou atrasado?</td>
            </tr>
            <tr>
                <td>Are you happy?</td>
                <td>Yes, I am</td>
                <td>No, I'm not</td>
                <td>Você está feliz?</td>
            </tr>
            <tr>
                <td>Is he a teacher?</td>
                <td>Yes, he is</td>
                <td>No, he isn't</td>
                <td>Ele é professor?</td>
            </tr>
            <tr>
                <td>Is she here?</td>
                <td>Yes, she is</td>
                <td>No, she isn't</td>
                <td>Ela está aqui?</td>
            </tr>
            <tr>
                <td>Is it big?</td>
                <td>Yes, it is</td>
                <td>No, it isn't</td>
                <td>É grande?</td>
            </tr>
            <tr>
                <td>Are we ready?</td>
                <td>Yes, we are</td>
                <td>No, we aren't</td>
                <td>Nós estamos prontos?</td>
            </tr>
            <tr>
                <td>Are they students?</td>
                <td>Yes, they are</td>
                <td>No, they aren't</td>
                <td>Eles são estudantes?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Prática com Frases Completas</h3>

<p>Vamos praticar com frases do dia a dia:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Frase Afirmativa</th>
                <th>Frase Negativa</th>
                <th>Pergunta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Apresentação</td>
                <td>I'm John</td>
                <td>I'm not Peter</td>
                <td>Are you John?</td>
            </tr>
            <tr>
                <td>Localização</td>
                <td>She is at home</td>
                <td>She isn't at school</td>
                <td>Is she at home?</td>
            </tr>
            <tr>
                <td>Estado</td>
                <td>We are happy</td>
                <td>We aren't sad</td>
                <td>Are you happy?</td>
            </tr>
            <tr>
                <td>Profissão</td>
                <td>He is a doctor</td>
                <td>He isn't a teacher</td>
                <td>Is he a doctor?</td>
            </tr>
            <tr>
                <td>Idade</td>
                <td>I am 20 years old</td>
                <td>I'm not 25 years old</td>
                <td>Are you 20 years old?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Pronúncia</h3>

<p>Pratique a pronúncia das formas contraídas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Frase de Exemplo</th>
                <th>Repita em Voz Alta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I'm</td>
                <td>áim</td>
                <td>I'm a student</td>
                <td></td>
            </tr>
            <tr>
                <td>You're</td>
                <td>iúr</td>
                <td>You're my friend</td>
                <td></td>
            </tr>
            <tr>
                <td>He's</td>
                <td>híz</td>
                <td>He's tall</td>
                <td></td>
            </tr>
            <tr>
                <td>She's</td>
                <td>chíz</td>
                <td>She's smart</td>
                <td></td>
            </tr>
            <tr>
                <td>It's</td>
                <td>íts</td>
                <td>It's big</td>
                <td></td>
            </tr>
            <tr>
                <td>We're</td>
                <td>uír</td>
                <td>We're here</td>
                <td></td>
            </tr>
            <tr>
                <td>They're</td>
                <td>thêr</td>
                <td>They're students</td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> O verbo "to be" é o mais usado em inglês. Pratique bastante as formas contraídas, pois são as mais comuns no dia a dia.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 10 frases sobre você usando o verbo "to be" (afirmativas, negativas e perguntas). Pratique a pronúncia em voz alta.</p>
</div>

<p>Na próxima aula, vamos aprender o verbo "to have" (ter) e como usá-lo em diferentes situações.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 9, '2025-10-03 11:03:48'),
  ('ingles-basico', 22, 'Verbo Ter (To Have)', $mig$Continuando com os verbos básicos, hoje vamos aprender o verbo &quot;to have&quot; (ter), que é essencial para falar sobre posse, relações familiares e características.$mig$, 'text', $mig$<h2>Verbo "Ter" (to have)</h2>

<p>Continuando com os verbos básicos, hoje vamos aprender o verbo "to have" (ter), que é essencial para falar sobre posse, relações familiares e características.</p>

<h3>O que é o verbo "to have"?</h3>

<p>O verbo "to have" em inglês equivale principalmente ao verbo "ter" em português, mas também tem outros usos importantes.</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Português</th>
                <th>Inglês</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ter (posse)</td>
                <td>To have</td>
                <td>I have a car</td>
                <td>Eu tenho um carro</td>
            </tr>
            <tr>
                <td>Ter (família)</td>
                <td>To have</td>
                <td>She has two brothers</td>
                <td>Ela tem dois irmãos</td>
            </tr>
            <tr>
                <td>Ter (características)</td>
                <td>To have</td>
                <td>He has blue eyes</td>
                <td>Ele tem olhos azuis</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Conjugação do Verbo "To Have" no Presente</h3>

<p>Veja como o verbo "to have" se conjuga no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pronome</th>
                <th>Forma Afirmativa</th>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I (eu)</td>
                <td>I have</td>
                <td>I've</td>
                <td>áiv</td>
                <td>I have a book</td>
            </tr>
            <tr>
                <td>You (você)</td>
                <td>You have</td>
                <td>You've</td>
                <td>iúv</td>
                <td>You have a nice house</td>
            </tr>
            <tr>
                <td>He (ele)</td>
                <td>He has</td>
                <td>He's</td>
                <td>híz</td>
                <td>He has a car</td>
            </tr>
            <tr>
                <td>She (ela)</td>
                <td>She has</td>
                <td>She's</td>
                <td>chíz</td>
                <td>She has a dog</td>
            </tr>
            <tr>
                <td>It (ele/ela)</td>
                <td>It has</td>
                <td>It's</td>
                <td>íts</td>
                <td>It has four legs</td>
            </tr>
            <tr>
                <td>We (nós)</td>
                <td>We have</td>
                <td>We've</td>
                <td>uív</td>
                <td>We have time</td>
            </tr>
            <tr>
                <td>They (eles/elas)</td>
                <td>They have</td>
                <td>They've</td>
                <td>thêiv</td>
                <td>They have two children</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Usos do Verbo "To Have"</h3>

<p>O verbo "to have" tem vários usos importantes:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Exemplo em Inglês</th>
                <th>Tradução</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Posse</td>
                <td>I have a phone</td>
                <td>Eu tenho um telefone</td>
                <td>Coisas que você possui</td>
            </tr>
            <tr>
                <td>Família</td>
                <td>She has a sister</td>
                <td>Ela tem uma irmã</td>
                <td>Parentes e relações familiares</td>
            </tr>
            <tr>
                <td>Características físicas</td>
                <td>He has brown hair</td>
                <td>Ele tem cabelo castanho</td>
                <td>Descrições físicas</td>
            </tr>
            <tr>
                <td>Doenças/sintomas</td>
                <td>I have a headache</td>
                <td>Eu tenho dor de cabeça</td>
                <td>Problemas de saúde</td>
            </tr>
            <tr>
                <td>Idade</td>
                <td>She has 20 years</td>
                <td>Ela tem 20 anos</td>
                <td>Forma alternativa para idade</td>
            </tr>
            <tr>
                <td>Refeições</td>
                <td>We have breakfast</td>
                <td>Nós tomamos café da manhã</td>
                <td>Fazer refeições</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Forma Negativa do "To Have"</h3>

<p>Para fazer frases negativas, usamos "do not" ou "does not" + have:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pronome</th>
                <th>Forma Negativa</th>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>I do not have</td>
                <td>I don't have</td>
                <td>ái dôunt hév</td>
                <td>I don't have a car</td>
            </tr>
            <tr>
                <td>You</td>
                <td>You do not have</td>
                <td>You don't have</td>
                <td>iú dôunt hév</td>
                <td>You don't have time</td>
            </tr>
            <tr>
                <td>He</td>
                <td>He does not have</td>
                <td>He doesn't have</td>
                <td>hí dâzent hév</td>
                <td>He doesn't have money</td>
            </tr>
            <tr>
                <td>She</td>
                <td>She does not have</td>
                <td>She doesn't have</td>
                <td>chí dâzent hév</td>
                <td>She doesn't have a job</td>
            </tr>
            <tr>
                <td>It</td>
                <td>It does not have</td>
                <td>It doesn't have</td>
                <td>ít dâzent hév</td>
                <td>It doesn't have wheels</td>
            </tr>
            <tr>
                <td>We</td>
                <td>We do not have</td>
                <td>We don't have</td>
                <td>uí dôunt hév</td>
                <td>We don't have food</td>
            </tr>
            <tr>
                <td>They</td>
                <td>They do not have</td>
                <td>They don't have</td>
                <td>thêi dôunt hév</td>
                <td>They don't have children</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Forma Interrogativa do "To Have"</h3>

<p>Para fazer perguntas, usamos "do" ou "does" no início:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Curta Positiva</th>
                <th>Resposta Curta Negativa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Do I have time?</td>
                <td>Yes, you do</td>
                <td>No, you don't</td>
                <td>Eu tenho tempo?</td>
            </tr>
            <tr>
                <td>Do you have a car?</td>
                <td>Yes, I do</td>
                <td>No, I don't</td>
                <td>Você tem um carro?</td>
            </tr>
            <tr>
                <td>Does he have brothers?</td>
                <td>Yes, he does</td>
                <td>No, he doesn't</td>
                <td>Ele tem irmãos?</td>
            </tr>
            <tr>
                <td>Does she have a computer?</td>
                <td>Yes, she does</td>
                <td>No, she doesn't</td>
                <td>Ela tem um computador?</td>
            </tr>
            <tr>
                <td>Does it have batteries?</td>
                <td>Yes, it does</td>
                <td>No, it doesn't</td>
                <td>Tem pilhas?</td>
            </tr>
            <tr>
                <td>Do we have homework?</td>
                <td>Yes, we do</td>
                <td>No, we don't</td>
                <td>Nós temos lição de casa?</td>
            </tr>
            <tr>
                <td>Do they have children?</td>
                <td>Yes, they do</td>
                <td>No, they don't</td>
                <td>Eles têm filhos?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diferença entre "To Be" e "To Have"</h3>

<p>É importante não confundir os dois verbos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Verbo</th>
                <th>Uso Principal</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>To Be</td>
                <td>Identidade, estado, localização</td>
                <td>I am a teacher</td>
                <td>Eu sou professor</td>
            </tr>
            <tr>
                <td>To Have</td>
                <td>Posse, características, relações</td>
                <td>I have a book</td>
                <td>Eu tenho um livro</td>
            </tr>
            <tr>
                <td>To Be</td>
                <td>Idade (com years old)</td>
                <td>I am 25 years old</td>
                <td>Eu tenho 25 anos</td>
            </tr>
            <tr>
                <td>To Have</td>
                <td>Idade (sem years old)</td>
                <td>I have 25 years</td>
                <td>Eu tenho 25 anos</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Prática com Frases Completas</h3>

<p>Vamos praticar com situações do dia a dia:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Frase Afirmativa</th>
                <th>Frase Negativa</th>
                <th>Pergunta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Posse de objetos</td>
                <td>I have a smartphone</td>
                <td>I don't have a laptop</td>
                <td>Do you have a smartphone?</td>
            </tr>
            <tr>
                <td>Família</td>
                <td>She has two sisters</td>
                <td>She doesn't have brothers</td>
                <td>Does she have sisters?</td>
            </tr>
            <tr>
                <td>Características</td>
                <td>He has blue eyes</td>
                <td>He doesn't have brown eyes</td>
                <td>Does he have blue eyes?</td>
            </tr>
            <tr>
                <td>Saúde</td>
                <td>We have a cold</td>
                <td>We don't have a fever</td>
                <td>Do you have a cold?</td>
            </tr>
            <tr>
                <td>Tempo</td>
                <td>They have time</td>
                <td>They don't have money</td>
                <td>Do they have time?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões Comuns com "To Have"</h3>

<p>Muitas expressões usam o verbo "to have":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Have breakfast/lunch/dinner</td>
                <td>Tomar café/almoçar/jantar</td>
                <td>I have breakfast at 7</td>
                <td>Eu tomo café às 7</td>
            </tr>
            <tr>
                <td>Have a shower</td>
                <td>Tomar banho</td>
                <td>She has a shower every day</td>
                <td>Ela toma banho todo dia</td>
            </tr>
            <tr>
                <td>Have fun</td>
                <td>Divertir-se</td>
                <td>We have fun at the beach</td>
                <td>Nós nos divertimos na praia</td>
            </tr>
            <tr>
                <td>Have a good time</td>
                <td>Passar um bom tempo</td>
                <td>They have a good time</td>
                <td>Eles passam um bom tempo</td>
            </tr>
            <tr>
                <td>Have to (precisa)</td>
                <td>Ter que/dever</td>
                <td>I have to study</td>
                <td>Eu tenho que estudar</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que para HE, SHE e IT usamos "has" nas afirmativas e "does" nas negativas e interrogativas. Esta é uma das regras mais importantes do inglês!</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 10 frases sobre coisas que você tem e não tem. Use diferentes pronomes (I, you, he, she, we, they) e pratique as formas afirmativa, negativa e interrogativa.</p>
</div>

<p>Na próxima aula, vamos aprender o verbo "to do" (fazer) e como usá-lo como verbo principal e auxiliar.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 10, '2025-10-03 15:20:43'),
  ('ingles-basico', 23, 'Verbo Fazer (To Do)', $mig$Continuando nosso estudo dos verbos básicos, hoje vamos aprender o verbo &quot;to do&quot; (fazer), que é um dos verbos mais versáteis e importantes do inglês.$mig$, 'text', $mig$<h2>Verbo "Fazer" (to do)</h2>

<p>Continuando nosso estudo dos verbos básicos, hoje vamos aprender o verbo "to do" (fazer), que é um dos verbos mais versáteis e importantes do inglês.</p>

<h3>O que é o verbo "to do"?</h3>

<p>O verbo "to do" em inglês tem dois usos principais: como verbo principal (fazer) e como verbo auxiliar para formar perguntas e negações.</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Uso</th>
                <th>Inglês</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Verbo principal</td>
                <td>To do (fazer)</td>
                <td>I do my homework</td>
                <td>Eu faço minha lição de casa</td>
            </tr>
            <tr>
                <td>Verbo auxiliar</td>
                <td>To do (auxiliar)</td>
                <td>Do you like coffee?</td>
                <td>Você gosta de café?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Conjugação do Verbo "To Do" no Presente</h3>

<p>Veja como o verbo "to do" se conjuga no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pronome</th>
                <th>Forma Afirmativa</th>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I (eu)</td>
                <td>I do</td>
                <td>-</td>
                <td>ái dú</td>
                <td>I do exercises</td>
            </tr>
            <tr>
                <td>You (você)</td>
                <td>You do</td>
                <td>-</td>
                <td>iú dú</td>
                <td>You do your work</td>
            </tr>
            <tr>
                <td>He (ele)</td>
                <td>He does</td>
                <td>-</td>
                <td>hí dâz</td>
                <td>He does the dishes</td>
            </tr>
            <tr>
                <td>She (ela)</td>
                <td>She does</td>
                <td>-</td>
                <td>chí dâz</td>
                <td>She does her homework</td>
            </tr>
            <tr>
                <td>It (ele/ela)</td>
                <td>It does</td>
                <td>-</td>
                <td>ít dâz</td>
                <td>It does nothing</td>
            </tr>
            <tr>
                <td>We (nós)</td>
                <td>We do</td>
                <td>-</td>
                <td>uí dú</td>
                <td>We do our best</td>
            </tr>
            <tr>
                <td>They (eles/elas)</td>
                <td>They do</td>
                <td>-</td>
                <td>thêi dú</td>
                <td>They do sports</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Usos do Verbo "To Do" como Verbo Principal</h3>

<p>Como verbo principal, "to do" significa "fazer" e é usado em várias situações:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Exemplo em Inglês</th>
                <th>Tradução</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Tarefas</td>
                <td>I do my homework</td>
                <td>Eu faço minha lição de casa</td>
                <td>Atividades e obrigações</td>
            </tr>
            <tr>
                <td>Trabalhos domésticos</td>
                <td>She does the cleaning</td>
                <td>Ela faz a limpeza</td>
                <td>Afazeres da casa</td>
            </tr>
            <tr>
                <td>Atividades</td>
                <td>We do exercises</td>
                <td>Nós fazemos exercícios</td>
                <td>Prática de atividades</td>
            </tr>
            <tr>
                <td>Profissão</td>
                <td>He does business</td>
                <td>Ele faz negócios</td>
                <td>Atividade profissional</td>
            </tr>
            <tr>
                <td>Ações gerais</td>
                <td>They do everything</td>
                <td>Eles fazem tudo</td>
                <td>Ações não específicas</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Forma Negativa do "To Do" (verbo principal)</h3>

<p>Para fazer frases negativas com "to do" como verbo principal:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pronome</th>
                <th>Forma Negativa</th>
                <th>Forma Contraída</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>I do not do</td>
                <td>I don't do</td>
                <td>ái dôunt dú</td>
                <td>I don't do exercises</td>
            </tr>
            <tr>
                <td>You</td>
                <td>You do not do</td>
                <td>You don't do</td>
                <td>iú dôunt dú</td>
                <td>You don't do your work</td>
            </tr>
            <tr>
                <td>He</td>
                <td>He does not do</td>
                <td>He doesn't do</td>
                <td>hí dâzent dú</td>
                <td>He doesn't do the dishes</td>
            </tr>
            <tr>
                <td>She</td>
                <td>She does not do</td>
                <td>She doesn't do</td>
                <td>chí dâzent dú</td>
                <td>She doesn't do her homework</td>
            </tr>
            <tr>
                <td>It</td>
                <td>It does not do</td>
                <td>It doesn't do</td>
                <td>ít dâzent dú</td>
                <td>It doesn't do anything</td>
            </tr>
            <tr>
                <td>We</td>
                <td>We do not do</td>
                <td>We don't do</td>
                <td>uí dôunt dú</td>
                <td>We don't do sports</td>
            </tr>
            <tr>
                <td>They</td>
                <td>They do not do</td>
                <td>They don't do</td>
                <td>thêi dôunt dú</td>
                <td>They don't do that</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>"To Do" como Verbo Auxiliar</h3>

<p>O uso mais comum de "to do" é como verbo auxiliar para formar perguntas e negações com outros verbos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Tipo</th>
                <th>Estrutura</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Perguntas</td>
                <td>Do/Does + sujeito + verbo principal</td>
                <td>Do you like pizza?</td>
                <td>Você gosta de pizza?</td>
            </tr>
            <tr>
                <td>Respostas curtas</td>
                <td>Yes/No + sujeito + do/does/don't/doesn't</td>
                <td>Yes, I do / No, I don't</td>
                <td>Sim, eu gosto / Não, eu não gosto</td>
            </tr>
            <tr>
                <td>Negativas</td>
                <td>Sujeito + don't/doesn't + verbo principal</td>
                <td>I don't like coffee</td>
                <td>Eu não gosto de café</td>
            </tr>
            <tr>
                <td>Perguntas com WH</td>
                <td>WH + do/does + sujeito + verbo principal</td>
                <td>What do you do?</td>
                <td>O que você faz?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exemplos de "To Do" como Auxiliar</h3>

<p>Veja exemplos práticos do uso auxiliar:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Afirmativa</th>
                <th>Resposta Negativa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Do you speak English?</td>
                <td>Yes, I do</td>
                <td>No, I don't</td>
                <td>Você fala inglês?</td>
            </tr>
            <tr>
                <td>Does he work here?</td>
                <td>Yes, he does</td>
                <td>No, he doesn't</td>
                <td>Ele trabalha aqui?</td>
            </tr>
            <tr>
                <td>Do they live in Brazil?</td>
                <td>Yes, they do</td>
                <td>No, they don't</td>
                <td>Eles moram no Brasil?</td>
            </tr>
            <tr>
                <td>Does she like music?</td>
                <td>Yes, she does</td>
                <td>No, she doesn't</td>
                <td>Ela gosta de música?</td>
            </tr>
            <tr>
                <td>Do we have time?</td>
                <td>Yes, we do</td>
                <td>No, we don't</td>
                <td>Nós temos tempo?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões Comuns com "To Do"</h3>

<p>Muitas expressões usam o verbo "to do":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Do homework</td>
                <td>Fazer lição de casa</td>
                <td>I do my homework every day</td>
                <td>Eu faço minha lição todo dia</td>
            </tr>
            <tr>
                <td>Do the dishes</td>
                <td>Lavar a louça</td>
                <td>She does the dishes after dinner</td>
                <td>Ela lava a louça depois do jantar</td>
            </tr>
            <tr>
                <td>Do exercise</td>
                <td>Fazer exercício</td>
                <td>We do exercise in the morning</td>
                <td>Nós fazemos exercício de manhã</td>
            </tr>
            <tr>
                <td>Do your best</td>
                <td>Fazer o seu melhor</td>
                <td>Do your best in the test</td>
                <td>Faça seu melhor na prova</td>
            </tr>
            <tr>
                <td>Do business</td>
                <td>Fazer negócios</td>
                <td>They do business with China</td>
                <td>Eles fazem negócios com a China</td>
            </tr>
            <tr>
                <td>Do nothing</td>
                <td>Não fazer nada</td>
                <td>He does nothing all day</td>
                <td>Ele não faz nada o dia todo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diferença entre "Do" e "Make"</h3>

<p>É importante entender a diferença entre "do" e "make" (ambos significam "fazer"):</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Verbo</th>
                <th>Uso</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Do</td>
                <td>Ações, tarefas, atividades</td>
                <td>Do homework</td>
                <td>Fazer lição</td>
            </tr>
            <tr>
                <td>Make</td>
                <td>Criar, construir, produzir</td>
                <td>Make a cake</td>
                <td>Fazer um bolo</td>
            </tr>
            <tr>
                <td>Do</td>
                <td>Trabalhos</td>
                <td>Do the cleaning</td>
                <td>Fazer a limpeza</td>
            </tr>
            <tr>
                <td>Make</td>
                <td>Decisões</td>
                <td>Make a decision</td>
                <td>Tomar uma decisão</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "What do you do?"</h3>

<p>A pergunta "What do you do?" tem dois significados importantes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Significado</th>
                <th>Resposta Típica</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What do you do?</td>
                <td>Qual é sua profissão?</td>
                <td>I'm a teacher</td>
                <td>Eu sou professor</td>
            </tr>
            <tr>
                <td>What do you do?</td>
                <td>O que você faz? (atividades)</td>
                <td>I work and study</td>
                <td>Eu trabalho e estudo</td>
            </tr>
            <tr>
                <td>What does he do?</td>
                <td>O que ele faz?</td>
                <td>He's a doctor</td>
                <td>Ele é médico</td>
            </tr>
            <tr>
                <td>What do they do?</td>
                <td>O que eles fazem?</td>
                <td>They are students</td>
                <td>Eles são estudantes</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que "do" e "does" como auxiliares não têm tradução direta. Eles apenas ajudam a formar a estrutura da frase em inglês.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 10 perguntas usando "do" e "does" como auxiliares. Depois, escreva as respostas afirmativas e negativas para cada pergunta.</p>
</div>

<p>Na próxima aula, teremos exercícios e tarefas para praticar todos os verbos básicos que aprendemos neste módulo.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 11, '2025-10-03 15:22:05'),
  ('ingles-basico', 24, 'Tarefas - Verbos Básicos', $mig$Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre os verbos básicos em inglês: &quot;to be&quot;, &quot;to have&quot; e &quot;to do&quot;. Complete todos os exercícios e verifique suas respostas.$mig$, 'assignment', $mig$<h2>Tarefas - Verbos Básicos</h2>

<p>Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre os verbos básicos em inglês: "to be", "to have" e "to do". Complete todos os exercícios e verifique suas respostas.</p>

<h3>Exercício 1: Verbo "To Be"</h3>

<p>Complete as frases com a forma correta do verbo "to be":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. I ______ a student.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) is</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) are</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. She ______ from Brazil.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) is</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) are</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. They ______ my friends.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) is</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) are</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Verbo "To Have"</h3>

<p>Escolha a forma correta do verbo "to have":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>4. He ______ a new car.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) have</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) has</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) haves</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. We ______ two cats.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) have</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) has</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) haves</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>6. I ______ a headache.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) have</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) has</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) am</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Verbo "To Do"</h3>

<p>Complete com a forma correta de "to do":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>7. She ______ her homework every day.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) doing</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. ______ you like coffee?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) Do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) Does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) Are</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>9. They ______ exercise in the morning.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) doing</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Formas Negativas</h3>

<p>Escolha a forma negativa correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>10. I ______ tired.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) am not</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) not am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) don't am</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>11. He ______ a computer.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) doesn't have</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) don't have</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) doesn't has</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. We ______ speak French.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) don't</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) doesn't</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) aren't</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Perguntas e Respostas</h3>

<p>Complete as perguntas e escolha as respostas corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>13. ______ she a teacher?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13a" value="a">
                        <label class="form-check-label" for="q13a">A) Is</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13b" value="b">
                        <label class="form-check-label" for="q13b">B) Are</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13c" value="c">
                        <label class="form-check-label" for="q13c">C) Am</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>14. ______ they have children?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14a" value="a">
                        <label class="form-check-label" for="q14a">A) Do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14b" value="b">
                        <label class="form-check-label" for="q14b">B) Does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14c" value="c">
                        <label class="form-check-label" for="q14c">C) Are</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>15. Qual a resposta correta para "Do you like music?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15a" value="a">
                        <label class="form-check-label" for="q15a">A) Yes, I do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15b" value="b">
                        <label class="form-check-label" for="q15b">B) Yes, I am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15c" value="c">
                        <label class="form-check-label" for="q15c">C) Yes, I have</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Identificação de Verbos</h3>

<p>Marque as frases que estão gramaticalmente corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>16. Quais destas frases estão corretas?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16a" value="a">
                        <label class="form-check-label" for="q16a">A) I am happy</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16b" value="b">
                        <label class="form-check-label" for="q16b">B) He have a car</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16c" value="c">
                        <label class="form-check-label" for="q16c">C) She does her homework</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16d" value="d">
                        <label class="form-check-label" for="q16d">D) We are students</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>17. Quais destas formas negativas estão corretas?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17a" value="a">
                        <label class="form-check-label" for="q17a">A) I don't like coffee</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17b" value="b">
                        <label class="form-check-label" for="q17b">B) She isn't here</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17c" value="c">
                        <label class="form-check-label" for="q17c">C) They doesn't work</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17d" value="d">
                        <label class="form-check-label" for="q17d">D) He doesn't have money</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'b',
        q3: 'c',
        q4: 'b',
        q5: 'a',
        q6: 'a',
        q7: 'b',
        q8: 'a',
        q9: 'a',
        q10: 'a',
        q11: 'a',
        q12: 'a',
        q13: 'a',
        q14: 'a',
        q15: 'a',
        q16: ['a', 'c', 'd'],
        q17: ['a', 'b', 'd']
    };

    const correctAnswers = {
        q1: 'am',
        q2: 'is',
        q3: 'are',
        q4: 'has',
        q5: 'have',
        q6: 'have',
        q7: 'does',
        q8: 'Do',
        q9: 'do',
        q10: 'am not',
        q11: "doesn't have",
        q12: "don't",
        q13: 'Is',
        q14: 'Do',
        q15: 'Yes, I do',
        q16: 'A, C, D',
        q17: 'A, B, D'
    };

    let score = 0;
    const totalQuestions = 17;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q16' || questionName === 'q17') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'am', b: 'is', c: 'are' },
        q2: { a: 'am', b: 'is', c: 'are' },
        q3: { a: 'am', b: 'is', c: 'are' },
        q4: { a: 'have', b: 'has', c: 'haves' },
        q5: { a: 'have', b: 'has', c: 'haves' },
        q6: { a: 'have', b: 'has', c: 'am' },
        q7: { a: 'do', b: 'does', c: 'doing' },
        q8: { a: 'Do', b: 'Does', c: 'Are' },
        q9: { a: 'do', b: 'does', c: 'doing' },
        q10: { a: 'am not', b: 'not am', c: "don't am" },
        q11: { a: "doesn't have", b: "don't have", c: "doesn't has" },
        q12: { a: "don't", b: "doesn't", c: "aren't" },
        q13: { a: 'Is', b: 'Are', c: 'Am' },
        q14: { a: 'Do', b: 'Does', c: 'Are' },
        q15: { a: 'Yes, I do', b: 'Yes, I am', c: 'Yes, I have' },
        q16: { a: 'I am happy', b: 'He have a car', c: 'She does her homework', d: 'We are students' },
        q17: { a: "I don't like coffee", b: "She isn't here", c: "They doesn't work", d: "He doesn't have money" }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina os verbos básicos em inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 9, 10 e 11.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 9, 10 e 11 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 3! Na próxima aula, começaremos o Módulo 4: Vocabulário Básico, começando com saudações e apresentações.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 12, '2025-10-03 15:26:53'),
  ('ingles-basico', 25, 'Saudação e Apresentações', $mig$Nesta aula vamos aprender como cumprimentar pessoas, se apresentar e fazer apresentações básicas em inglês.$mig$, 'text', $mig$<h2>Saudação e Apresentações</h2>

<p>Bem-vindo ao Módulo 4: Vocabulário Básico! Nesta aula vamos aprender como cumprimentar pessoas, se apresentar e fazer apresentações básicas em inglês.</p>

<h3>Saudações Básicas</h3>

<p>Vamos começar com as formas mais comuns de cumprimentar alguém:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Saudação</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Quando Usar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Hello</td>
                <td>hélou</td>
                <td>Olá</td>
                <td>Formal e informal</td>
            </tr>
            <tr>
                <td>Hi</td>
                <td>rái</td>
                <td>Oi</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>Good morning</td>
                <td>gud mórning</td>
                <td>Bom dia</td>
                <td>Até meio-dia</td>
            </tr>
            <tr>
                <td>Good afternoon</td>
                <td>gud áfternun</td>
                <td>Boa tarde</td>
                <td>Meio-dia às 18h</td>
            </tr>
            <tr>
                <td>Good evening</td>
                <td>gud ívning</td>
                <td>Boa noite (chegada)</td>
                <td>Após as 18h</td>
            </tr>
            <tr>
                <td>Hey</td>
                <td>rêi</td>
                <td>E aí</td>
                <td>Muito informal</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Como se Apresentar</h3>

<p>Aprenda a se apresentar em diferentes situações:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Frase em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Nome</td>
                <td>My name is John</td>
                <td>mai nêim iz djón</td>
                <td>Meu nome é João</td>
            </tr>
            <tr>
                <td>Nome (alternativa)</td>
                <td>I'm John</td>
                <td>áim djón</td>
                <td>Eu sou o João</td>
            </tr>
            <tr>
                <td>Nacionalidade</td>
                <td>I'm from Brazil</td>
                <td>áim from brázil</td>
                <td>Eu sou do Brasil</td>
            </tr>
            <tr>
                <td>Idade</td>
                <td>I'm 25 years old</td>
                <td>áim tuênti fáiv iárs ôuld</td>
                <td>Eu tenho 25 anos</td>
            </tr>
            <tr>
                <td>Profissão</td>
                <td>I'm a teacher</td>
                <td>áim êi títcher</td>
                <td>Eu sou professor</td>
            </tr>
            <tr>
                <td>Prazer em conhecer</td>
                <td>Nice to meet you</td>
                <td>náis tu mít iu</td>
                <td>Prazer em conhecê-lo(a)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas Básicas em Apresentações</h3>

<p>Aprenda a fazer e responder perguntas comuns:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Resposta</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What's your name?</td>
                <td>ruâts ior nêim?</td>
                <td>My name is Maria</td>
                <td>Qual é seu nome?</td>
            </tr>
            <tr>
                <td>Where are you from?</td>
                <td>ruêr ár iu from?</td>
                <td>I'm from São Paulo</td>
                <td>De onde você é?</td>
            </tr>
            <tr>
                <td>How old are you?</td>
                <td>râu ôuld ár iu?</td>
                <td>I'm 30 years old</td>
                <td>Quantos anos você tem?</td>
            </tr>
            <tr>
                <td>What do you do?</td>
                <td>ruât du iu du?</td>
                <td>I'm a student</td>
                <td>O que você faz?</td>
            </tr>
            <tr>
                <td>How are you?</td>
                <td>râu ár iu?</td>
                <td>I'm fine, thanks</td>
                <td>Como você está?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Respostas para "How are you?"</h3>

<p>Diferentes formas de responder quando alguém pergunta como você está:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Resposta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Nível de Formalidade</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I'm fine, thank you</td>
                <td>áim fáin, thénk iu</td>
                <td>Estou bem, obrigado(a)</td>
                <td>Formal</td>
            </tr>
            <tr>
                <td>I'm good, thanks</td>
                <td>áim gud, thénks</td>
                <td>Estou bem, obrigado(a)</td>
                <td>Neutro</td>
            </tr>
            <tr>
                <td>Pretty good</td>
                <td>príti gud</td>
                <td>Muito bem</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>Not bad</td>
                <td>nót béd</td>
                <td>Nada mal</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>I'm okay</td>
                <td>áim ôukêi</td>
                <td>Estou mais ou menos</td>
                <td>Neutro</td>
            </tr>
            <tr>
                <td>And you?</td>
                <td>énd iu?</td>
                <td>E você?</td>
                <td>Todos os níveis</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Despedidas</h3>

<p>Formas comuns de se despedir:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Despedida</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Quando Usar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Goodbye</td>
                <td>gudbái</td>
                <td>Adeus</td>
                <td>Formal</td>
            </tr>
            <tr>
                <td>Bye</td>
                <td>bái</td>
                <td>Tchau</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>See you later</td>
                <td>sí iu lêiter</td>
                <td>Até mais tarde</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>See you tomorrow</td>
                <td>sí iu tumórou</td>
                <td>Até amanhã</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>Have a good day</td>
                <td>hév êi gud dêi</td>
                <td>Tenha um bom dia</td>
                <td>Neutro</td>
            </tr>
            <tr>
                <td>Take care</td>
                <td>têik kêr</td>
                <td>Cuide-se</td>
                <td>Informal</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos de Exemplo</h3>

<p>Veja exemplos completos de conversas de apresentação:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Apresentação formal</td>
                <td>A: Hello, my name is Robert.<br>B: Nice to meet you, Robert. I'm Anna.<br>A: Nice to meet you too.</td>
                <td>A: Olá, meu nome é Roberto.<br>B: Prazer em conhecê-lo, Roberto. Eu sou a Ana.<br>A: Prazer em conhecê-la também.</td>
            </tr>
            <tr>
                <td>Apresentação informal</td>
                <td>A: Hi, I'm Mike.<br>B: Hey Mike, I'm Sarah. Where are you from?<br>A: I'm from Canada. And you?<br>B: I'm from Australia.</td>
                <td>A: Oi, eu sou o Mike.<br>B: E aí Mike, eu sou a Sarah. De onde você é?<br>A: Eu sou do Canadá. E você?<br>B: Eu sou da Austrália.</td>
            </tr>
            <tr>
                <td>Cumprimento rápido</td>
                <td>A: Good morning! How are you?<br>B: Good morning! I'm fine, thanks. And you?<br>A: Pretty good. Have a nice day!<br>B: You too!</td>
                <td>A: Bom dia! Como você está?<br>B: Bom dia! Estou bem, obrigado. E você?<br>A: Muito bem. Tenha um bom dia!<br>B: Você também!</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões de Cortesia</h3>

<p>Palavras e frases importantes para ser educado:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Expressão</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Quando Usar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Please</td>
                <td>plíz</td>
                <td>Por favor</td>
                <td>Ao fazer pedidos</td>
            </tr>
            <tr>
                <td>Thank you</td>
                <td>thénk iu</td>
                <td>Obrigado(a)</td>
                <td>Ao receber algo</td>
            </tr>
            <tr>
                <td>Thanks</td>
                <td>thénks</td>
                <td>Valeu/Obrigado</td>
                <td>Informal</td>
            </tr>
            <tr>
                <td>You're welcome</td>
                <td>iúr uélkom</td>
                <td>De nada</td>
                <td>Resposta a "thank you"</td>
            </tr>
            <tr>
                <td>Excuse me</td>
                <td>ekskiús mi</td>
                <td>Com licença</td>
                <td>Para chamar atenção</td>
            </tr>
            <tr>
                <td>I'm sorry</td>
                <td>áim sóri</td>
                <td>Desculpe</td>
                <td>Para se desculpar</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Prática de Pronúncia</h3>

<p>Pratique estas frases importantes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Frase</th>
                <th>Pronúncia</th>
                <th>Repita em Voz Alta</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Nice to meet you</td>
                <td>náis tu mít iu</td>
                <td></td>
                <td>"Meet" soa como "mit"</td>
            </tr>
            <tr>
                <td>How are you?</td>
                <td>râu ár iu?</td>
                <td></td>
                <td>"How" soa como "râu"</td>
            </tr>
            <tr>
                <td>What's your name?</td>
                <td>ruâts ior nêim?</td>
                <td></td>
                <td>"What's" soa como "ruâts"</td>
            </tr>
            <tr>
                <td>Where are you from?</td>
                <td>ruêr ár iu from?</td>
                <td></td>
                <td>"Where" soa como "ruêr"</td>
            </tr>
            <tr>
                <td>Thank you very much</td>
                <td>thénk iu véri mâtch</td>
                <td></td>
                <td>"Much" soa como "mâtch"</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Pratique tanto a forma formal quanto a informal. Em situações profissionais, use as formas mais formais. Com amigos, use as informais.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Pratique se apresentar em inglês em frente ao espelho. Grave um áudio se apresentando com nome, idade, nacionalidade e profissão.</p>
</div>

<p>Na próxima aula, vamos expandir nosso vocabulário aprendendo sobre comida e bebida.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 13, '2025-10-03 15:35:18'),
  ('ingles-basico', 26, 'Comida e Bebida', $mig$Nesta aula vamos aprender vocabulário essencial sobre comida e bebida, um tema muito importante para situações do dia a dia como restaurantes, supermercados e conversas sociais.$mig$, 'text', $mig$<h2>Comida e Bebida</h2>

<p>Nesta aula vamos aprender vocabulário essencial sobre comida e bebida, um tema muito importante para situações do dia a dia como restaurantes, supermercados e conversas sociais.</p>

<h3>Frutas em Inglês</h3>

<p>Vamos começar com os nomes das frutas mais comuns:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Fruta</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Maçã</td>
                <td>Apple</td>
                <td>épol</td>
                <td>I eat an apple</td>
            </tr>
            <tr>
                <td>Banana</td>
                <td>Banana</td>
                <td>banéna</td>
                <td>She likes bananas</td>
            </tr>
            <tr>
                <td>Laranja</td>
                <td>Orange</td>
                <td>órindj</td>
                <td>Orange juice</td>
            </tr>
            <tr>
                <td>Uva</td>
                <td>Grape</td>
                <td>grêip</td>
                <td>We have grapes</td>
            </tr>
            <tr>
                <td>Morango</td>
                <td>Strawberry</td>
                <td>stróberi</td>
                <td>Strawberry cake</td>
            </tr>
            <tr>
                <td>Abacaxi</td>
                <td>Pineapple</td>
                <td>páinépol</td>
                <td>Pineapple is sweet</td>
            </tr>
            <tr>
                <td>Manga</td>
                <td>Mango</td>
                <td>méngou</td>
                <td>Mango smoothie</td>
            </tr>
            <tr>
                <td>Limão</td>
                <td>Lemon</td>
                <td>lémon</td>
                <td>Lemon water</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Legumes e Vegetais</h3>

<p>Agora vamos aprender os vegetais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Vegetal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Alface</td>
                <td>Lettuce</td>
                <td>létis</td>
                <td>Lettuce salad</td>
            </tr>
            <tr>
                <td>Tomate</td>
                <td>Tomato</td>
                <td>toméitou</td>
                <td>Tomato sauce</td>
            </tr>
            <tr>
                <td>Cenoura</td>
                <td>Carrot</td>
                <td>kérot</td>
                <td>Carrot cake</td>
            </tr>
            <tr>
                <td>Batata</td>
                <td>Potato</td>
                <td>potéitou</td>
                <td>French fries</td>
            </tr>
            <tr>
                <td>Cebola</td>
                <td>Onion</td>
                <td>ânion</td>
                <td>Onion soup</td>
            </tr>
            <tr>
                <td>Brócolis</td>
                <td>Broccoli</td>
                <td>brókoli</td>
                <td>Broccoli is healthy</td>
            </tr>
            <tr>
                <td>Pepino</td>
                <td>Cucumber</td>
                <td>kiúkâmber</td>
                <td>Cucumber salad</td>
            </tr>
            <tr>
                <td>Pimentão</td>
                <td>Bell pepper</td>
                <td>bel péper</td>
                <td>Red bell pepper</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Carnes e Proteínas</h3>

<p>Vocabulário sobre diferentes tipos de carne:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Carne</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Carne bovina</td>
                <td>Beef</td>
                <td>bíf</td>
                <td>Beef steak</td>
            </tr>
            <tr>
                <td>Frango</td>
                <td>Chicken</td>
                <td>tchíken</td>
                <td>Chicken soup</td>
            </tr>
            <tr>
                <td>Peixe</td>
                <td>Fish</td>
                <td>fích</td>
                <td>Fish and chips</td>
            </tr>
            <tr>
                <td>Porco</td>
                <td>Pork</td>
                <td>pórk</td>
                <td>Pork chop</td>
            </tr>
            <tr>
                <td>Ovos</td>
                <td>Eggs</td>
                <td>égz</td>
                <td>Scrambled eggs</td>
            </tr>
            <tr>
                <td>Bacon</td>
                <td>Bacon</td>
                <td>béicon</td>
                <td>Bacon and eggs</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Bebidas</h3>

<p>Nomes das bebidas mais comuns:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Bebida</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Água</td>
                <td>Water</td>
                <td>uóter</td>
                <td>Cold water</td>
            </tr>
            <tr>
                <td>Suco</td>
                <td>Juice</td>
                <td>djús</td>
                <td>Orange juice</td>
            </tr>
            <tr>
                <td>Leite</td>
                <td>Milk</td>
                <td>mílk</td>
                <td>Milk shake</td>
            </tr>
            <tr>
                <td>Café</td>
                <td>Coffee</td>
                <td>kófi</td>
                <td>Black coffee</td>
            </tr>
            <tr>
                <td>Chá</td>
                <td>Tea</td>
                <td>tí</td>
                <td>Green tea</td>
            </tr>
            <tr>
                <td>Refrigerante</td>
                <td>Soda</td>
                <td>sóuda</td>
                <td>Diet soda</td>
            </tr>
            <tr>
                <td>Cerveja</td>
                <td>Beer</td>
                <td>bír</td>
                <td>Cold beer</td>
            </tr>
            <tr>
                <td>Vinho</td>
                <td>Wine</td>
                <td>uáin</td>
                <td>Red wine</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Refeições do Dia</h3>

<p>Os nomes das principais refeições:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Refeição</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Horário</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Café da manhã</td>
                <td>Breakfast</td>
                <td>brékfast</td>
                <td>Manhã</td>
                <td>I have breakfast at 7</td>
            </tr>
            <tr>
                <td>Almoço</td>
                <td>Lunch</td>
                <td>lântch</td>
                <td>Meio-dia</td>
                <td>Lunch time</td>
            </tr>
            <tr>
                <td>Jantar</td>
                <td>Dinner</td>
                <td>díner</td>
                <td>Noite</td>
                <td>Family dinner</td>
            </tr>
            <tr>
                <td>Lanche</td>
                <td>Snack</td>
                <td>snék</td>
                <td>Qualquer hora</td>
                <td>Afternoon snack</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Pratos e Comidas Típicas</h3>

<p>Alguns pratos internacionais famosos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Prato</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Descrição</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pizza</td>
                <td>Pizza</td>
                <td>pítsa</td>
                <td>Italian dish with cheese</td>
            </tr>
            <tr>
                <td>Hambúrguer</td>
                <td>Hamburger</td>
                <td>hémbêrger</td>
                <td>Beef in a bun</td>
            </tr>
            <tr>
                <td>Salada</td>
                <td>Salad</td>
                <td>sélad</td>
                <td>Mixed vegetables</td>
            </tr>
            <tr>
                <td>Sopa</td>
                <td>Soup</td>
                <td>súp</td>
                <td>Hot liquid food</td>
            </tr>
            <tr>
                <td>Sanduíche</td>
                <td>Sandwich</td>
                <td>sénduitch</td>
                <td>Bread with filling</td>
            </tr>
            <tr>
                <td>Bolo</td>
                <td>Cake</td>
                <td>kêik</td>
                <td>Sweet dessert</td>
            </tr>
            <tr>
                <td>Sorvete</td>
                <td>Ice cream</td>
                <td>áis krím</td>
                <td>Frozen dessert</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>No Restaurante - Frases Úteis</h3>

<p>Frases importantes para usar em restaurantes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Frase em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pedir o cardápio</td>
                <td>Can I see the menu, please?</td>
                <td>kén ái sí thê mêniú, plíz?</td>
                <td>Posso ver o cardápio, por favor?</td>
            </tr>
            <tr>
                <td>Fazer pedido</td>
                <td>I would like the chicken, please</td>
                <td>ái úd láik thê tchíken, plíz</td>
                <td>Eu gostaria do frango, por favor</td>
            </tr>
            <tr>
                <td>Perguntar sobre prato</td>
                <td>What do you recommend?</td>
                <td>ruât du iu rékomênd?</td>
                <td>O que você recomenda?</td>
            </tr>
            <tr>
                <td>Pedir conta</td>
                <td>Can I have the bill, please?</td>
                <td>kén ái hév thê bíl, plíz?</td>
                <td>Posso ter a conta, por favor?</td>
            </tr>
            <tr>
                <td>Elogiar comida</td>
                <td>This is delicious!</td>
                <td>thís iz dilíches!</td>
                <td>Isto está delicioso!</td>
            </tr>
            <tr>
                <td>Pedir algo</td>
                <td>Can I have some water?</td>
                <td>kén ái hév sâm uóter?</td>
                <td>Posso ter um pouco de água?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Adjetivos para Comida</h3>

<p>Palavras para descrever comida:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Adjetivo</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Gostoso</td>
                <td>Delicious</td>
                <td>dilíches</td>
                <td>Delicioso</td>
                <td>Delicious food</td>
            </tr>
            <tr>
                <td>Quente</td>
                <td>Hot</td>
                <td>rót</td>
                <td>Quente</td>
                <td>Hot soup</td>
            </tr>
            <tr>
                <td>Frio</td>
                <td>Cold</td>
                <td>kôuld</td>
                <td>Frio</td>
                <td>Cold drink</td>
            </tr>
            <tr>
                <td>Doce</td>
                <td>Sweet</td>
                <td>suít</td>
                <td>Doce</td>
                <td>Sweet cake</td>
            </tr>
            <tr>
                <td>Salgado</td>
                <td>Salty</td>
                <td>sólti</td>
                <td>Salgado</td>
                <td>Salty chips</td>
            </tr>
            <tr>
                <td>Azedo</td>
                <td>Sour</td>
                <td>sáuer</td>
                <td>Azedo</td>
                <td>Sour lemon</td>
            </tr>
            <tr>
                <td>Amargo</td>
                <td>Bitter</td>
                <td>bíter</td>
                <td>Amargo</td>
                <td>Bitter coffee</td>
            </tr>
            <tr>
                <td>Picante</td>
                <td>Spicy</td>
                <td>spáisi</td>
                <td>Picante</td>
                <td>Spicy food</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo no Restaurante</h3>

<p>Exemplo de conversa em um restaurante:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Personagem</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Garçom</td>
                <td>Good evening! Are you ready to order?</td>
                <td>Boa noite! Estão prontos para pedir?</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>Yes, I would like the fish and a salad, please.</td>
                <td>Sim, eu gostaria do peixe e uma salada, por favor.</td>
            </tr>
            <tr>
                <td>Garçom</td>
                <td>And to drink?</td>
                <td>E para beber?</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>Water, please. And some bread.</td>
                <td>Água, por favor. E um pouco de pão.</td>
            </tr>
            <tr>
                <td>Garçom</td>
                <td>Very good. Thank you.</td>
                <td>Muito bem. Obrigado.</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Pratique o vocabulário de comida associando com imagens. Isso ajuda na memorização!</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Faça uma lista em inglês de todos os alimentos que você tem na sua geladeira e despensa. Pratique pronunciar cada palavra.</p>
</div>

<p>Na próxima aula, vamos aprender vocabulário sobre família e amigos.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 14, '2025-10-04 10:05:21'),
  ('ingles-basico', 27, 'Família e Amigos', $mig$Nesta aula vamos aprender vocabulário essencial para falar sobre família e relacionamentos pessoais, um tema muito importante para conversas do dia a dia.$mig$, 'text', $mig$<h2>Família e Amigos</h2>

<p>Nesta aula vamos aprender vocabulário essencial para falar sobre família e relacionamentos pessoais, um tema muito importante para conversas do dia a dia.</p>

<h3>Membros da Família Imediata</h3>

<p>Vamos começar com os membros mais próximos da família:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Familiar</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Mãe</td>
                <td>Mother / Mom</td>
                <td>mâther / mom</td>
                <td>My mother is kind</td>
            </tr>
            <tr>
                <td>Pai</td>
                <td>Father / Dad</td>
                <td>fáther / déd</td>
                <td>My father works</td>
            </tr>
            <tr>
                <td>Irmão</td>
                <td>Brother</td>
                <td>brâther</td>
                <td>I have one brother</td>
            </tr>
            <tr>
                <td>Irmã</td>
                <td>Sister</td>
                <td>síster</td>
                <td>My sister is tall</td>
            </tr>
            <tr>
                <td>Filho</td>
                <td>Son</td>
                <td>sân</td>
                <td>Their son is 5</td>
            </tr>
            <tr>
                <td>Filha</td>
                <td>Daughter</td>
                <td>dóter</td>
                <td>Our daughter studies</td>
            </tr>
            <tr>
                <td>Esposa</td>
                <td>Wife</td>
                <td>uáif</td>
                <td>His wife is a doctor</td>
            </tr>
            <tr>
                <td>Marido</td>
                <td>Husband</td>
                <td>râzbend</td>
                <td>Her husband is nice</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Família Estendida</h3>

<p>Agora vamos aprender sobre outros parentes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Familiar</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Avó</td>
                <td>Grandmother / Grandma</td>
                <td>gréndmâther / grénmã</td>
                <td>My grandmother cooks well</td>
            </tr>
            <tr>
                <td>Avô</td>
                <td>Grandfather / Grandpa</td>
                <td>gréndfáther / grénpã</td>
                <td>My grandfather is 70</td>
            </tr>
            <tr>
                <td>Tio</td>
                <td>Uncle</td>
                <td>ânkol</td>
                <td>My uncle lives nearby</td>
            </tr>
            <tr>
                <td>Tia</td>
                <td>Aunt</td>
                <td>ént</td>
                <td>Her aunt is funny</td>
            </tr>
            <tr>
                <td>Primo/Prima</td>
                <td>Cousin</td>
                <td>kâzen</td>
                <td>I have three cousins</td>
            </tr>
            <tr>
                <td>Sobrinho</td>
                <td>Nephew</td>
                <td>néfiu</td>
                <td>My nephew is cute</td>
            </tr>
            <tr>
                <td>Sobrinha</td>
                <td>Niece</td>
                <td>nís</td>
                <td>His niece is smart</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Estados Civis e Relacionamentos</h3>

<p>Vocabulário sobre situações familiares:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Solteiro(a)</td>
                <td>Single</td>
                <td>síngol</td>
                <td>I am single</td>
            </tr>
            <tr>
                <td>Casado(a)</td>
                <td>Married</td>
                <td>mérid</td>
                <td>They are married</td>
            </tr>
            <tr>
                <td>Divorciado(a)</td>
                <td>Divorced</td>
                <td>divórst</td>
                <td>She is divorced</td>
            </tr>
            <tr>
                <td>Viúvo(a)</td>
                <td>Widowed</td>
                <td>uídoud</td>
                <td>He is widowed</td>
            </tr>
            <tr>
                <td>Noivo(a)</td>
                <td>Fiancé / Fiancée</td>
                <td>fiánsei</td>
                <td>My fiancé is Brazilian</td>
            </tr>
            <tr>
                <td>Namorado(a)</td>
                <td>Boyfriend / Girlfriend</td>
                <td>bóifrend / gêrrlfrend</td>
                <td>Her boyfriend is tall</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Amigos e Relacionamentos Pessoais</h3>

<p>Palavras para falar sobre amizades:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Relação</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Amigo/Amiga</td>
                <td>Friend</td>
                <td>frend</td>
                <td>My best friend</td>
            </tr>
            <tr>
                <td>Melhor amigo(a)</td>
                <td>Best friend</td>
                <td>best frend</td>
                <td>She is my best friend</td>
            </tr>
            <tr>
                <td>Colega</td>
                <td>Colleague</td>
                <td>kólig</td>
                <td>Work colleagues</td>
            </tr>
            <tr>
                <td>Colega de classe</td>
                <td>Classmate</td>
                <td>kléssmeit</td>
                <td>My classmates are nice</td>
            </tr>
            <tr>
                <td>Vizinho/Vizinha</td>
                <td>Neighbor</td>
                <td>nêiber</td>
                <td>Our neighbors are friendly</td>
            </tr>
            <tr>
                <td>Conhecido(a)</td>
                <td>Acquaintance</td>
                <td>akuêintens</td>
                <td>He is an acquaintance</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Adjetivos para Descrever Pessoas</h3>

<p>Palavras para descrever características de familiares e amigos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Característica</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Inteligente</td>
                <td>Smart</td>
                <td>smárt</td>
                <td>Inteligente</td>
                <td>My brother is smart</td>
            </tr>
            <tr>
                <td>Gentil</td>
                <td>Kind</td>
                <td>káind</td>
                <td>Gentil</td>
                <td>She is very kind</td>
            </tr>
            <tr>
                <td>Divertido(a)</td>
                <td>Funny</td>
                <td>fâni</td>
                <td>Engraçado</td>
                <td>He is funny</td>
            </tr>
            <tr>
                <td>Trabalhador(a)</td>
                <td>Hardworking</td>
                <td>rárd uêrking</td>
                <td>Trabalhador</td>
                <td>My father is hardworking</td>
            </tr>
            <tr>
                <td>Paciente</td>
                <td>Patient</td>
                <td>pêishent</td>
                <td>Paciente</td>
                <td>My mother is patient</td>
            </tr>
            <tr>
                <td>Generoso(a)</td>
                <td>Generous</td>
                <td>djêneres</td>
                <td>Generoso</td>
                <td>They are generous</td>
            </tr>
            <tr>
                <td>Honesto(a)</td>
                <td>Honest</td>
                <td>ónest</td>
                <td>Honesto</td>
                <td>He is honest</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Frases para Falar sobre Família</h3>

<p>Expressões úteis para conversas sobre família:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Frase em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Apresentar família</td>
                <td>This is my family</td>
                <td>thís iz mai fémili</td>
                <td>Esta é minha família</td>
            </tr>
            <tr>
                <td>Falar sobre irmãos</td>
                <td>I have two brothers and one sister</td>
                <td>ái hév tú brâthers ênd uân síster</td>
                <td>Eu tenho dois irmãos e uma irmã</td>
            </tr>
            <tr>
                <td>Mencionar pais</td>
                <td>My parents live in Rio</td>
                <td>mai pêrents lív in ríou</td>
                <td>Meus pais moram no Rio</td>
            </tr>
            <tr>
                <td>Falar sobre filhos</td>
                <td>We have three children</td>
                <td>uí hév thrí tchíldren</td>
                <td>Nós temos três filhos</td>
            </tr>
            <tr>
                <td>Descrever família</td>
                <td>My family is big/small</td>
                <td>mai fémili iz big/smól</td>
                <td>Minha família é grande/pequena</td>
            </tr>
            <tr>
                <td>Perguntar sobre família</td>
                <td>Do you have brothers or sisters?</td>
                <td>du iu hév brâthers ór sísters?</td>
                <td>Você tem irmãos ou irmãs?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Árvore Genealógica - Termos</h3>

<p>Vocabulário para descrever relações familiares:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Relação</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pais</td>
                <td>Parents</td>
                <td>pêrents</td>
                <td>Mãe e pai</td>
            </tr>
            <tr>
                <td>Avós</td>
                <td>Grandparents</td>
                <td>gréndpêrents</td>
                <td>Avó e avô</td>
            </tr>
            <tr>
                <td>Neto/Neta</td>
                <td>Grandson / Granddaughter</td>
                <td>grénsân / grénddoter</td>
                <td>Filho(a) do filho(a)</td>
            </tr>
            <tr>
                <td>Bisavó/Bisavô</td>
                <td>Great-grandmother / Great-grandfather</td>
                <td>grêit gréndmâther / grêit gréndfáther</td>
                <td>Pais dos avós</td>
            </tr>
            <tr>
                <td>Sogro/Sogra</td>
                <td>Father-in-law / Mother-in-law</td>
                <td>fáther in ló / mâther in ló</td>
                <td>Pais do cônjuge</td>
            </tr>
            <tr>
                <td>Cunhado/Cunhada</td>
                <td>Brother-in-law / Sister-in-law</td>
                <td>brâther in ló / síster in ló</td>
                <td>Irmão/irmã do cônjuge</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos sobre Família</h3>

<p>Exemplos de conversas sobre família e amigos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Conhecendo alguém</td>
                <td>A: Do you have any brothers or sisters?<br>B: Yes, I have one brother and two sisters.<br>A: That's a big family!<br>B: Yes, I have three siblings.</td>
                <td>A: Você tem irmãos ou irmãs?<br>B: Sim, eu tenho um irmão e duas irmãs.<br>A: Que família grande!<br>B: Sim, eu tenho três irmãos.</td>
            </tr>
            <tr>
                <td>Falando sobre pais</td>
                <td>A: What do your parents do?<br>B: My father is a teacher and my mother is a doctor.<br>A: That's interesting!<br>B: Yes, they both work hard.</td>
                <td>A: O que seus pais fazem?<br>B: Meu pai é professor e minha mãe é médica.<br>A: Que interessante!<br>B: Sim, os dois trabalham muito.</td>
            </tr>
            <tr>
                <td>Descrevendo amigos</td>
                <td>A: Tell me about your friends.<br>B: My best friend is Maria. She's very funny and kind.<br>A: How long have you been friends?<br>B: We've been friends since school.</td>
                <td>A: Fale sobre seus amigos.<br>B: Minha melhor amiga é a Maria. Ela é muito engraçada e gentil.<br>A: Há quanto tempo são amigos?<br>B: Somos amigos desde a escola.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões com "Family"</h3>

<p>Frases e expressões comuns com a palavra família:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Nuclear family</td>
                <td>Família nuclear</td>
                <td>We are a nuclear family</td>
                <td>Somos uma família nuclear</td>
            </tr>
            <tr>
                <td>Extended family</td>
                <td>Família estendida</td>
                <td>My extended family is big</td>
                <td>Minha família estendida é grande</td>
            </tr>
            <tr>
                <td>Family gathering</td>
                <td>Reunião de família</td>
                <td>We have a family gathering</td>
                <td>Temos uma reunião de família</td>
            </tr>
            <tr>
                <td>Family tree</td>
                <td>Árvore genealógica</td>
                <td>I'm making my family tree</td>
                <td>Estou fazendo minha árvore genealógica</td>
            </tr>
            <tr>
                <td>Like family</td>
                <td>Como família</td>
                <td>You are like family to me</td>
                <td>Você é como família para mim</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Pratique descrever sua própria família em inglês. Isso tornará o vocabulário mais pessoal e memorável.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva um parágrafo em inglês descrevendo sua família. Inclua nomes, idades, profissões e características das pessoas.</p>
</div>

<p>Na próxima aula, teremos exercícios e tarefas para praticar todo o vocabulário básico que aprendemos neste módulo.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 15, '2025-10-04 10:08:04'),
  ('ingles-basico', 28, 'Tarefas - Vocabulário Básico', $mig$Nesta aula de tarefas, vamos testar todo o vocabulário básico que aprendemos nas últimas aulas: saudações, apresentações, comida e família.$mig$, 'assignment', $mig$<h2>Tarefas - Vocabulário Básico</h2>

<p>Nesta aula de tarefas, vamos testar todo o vocabulário básico que aprendemos nas últimas aulas: saudações, apresentações, comida e família.</p>

<h3>Exercício 1: Saudações e Apresentações</h3>

<p>Complete as frases com as saudações corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Qual saudação você usa às 9h da manhã?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) Good morning</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) Good afternoon</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) Good evening</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Como se diz "Prazer em conhecê-lo" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) Nice to meet you</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) How are you?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) See you later</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. Qual é a resposta para "How are you?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) I'm fine, thank you</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) My name is John</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) I'm from Brazil</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Comida e Bebida</h3>

<p>Identifique os alimentos corretos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>4. Como se diz "maçã" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) Apple</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) Orange</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) Banana</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. Qual é a tradução de "bread"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) Pão</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) Queijo</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) Leite</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>6. Como se pede água em um restaurante?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) Can I have some water, please?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) I want water now</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) Give me water</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Família</h3>

<p>Complete com os termos familiares corretos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>7. Como se diz "irmão" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) Brother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) Sister</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) Father</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. Qual é o termo para "avó" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) Grandmother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) Mother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) Aunt</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>9. Como se pergunta "Você tem irmãos?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) Do you have brothers or sisters?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) Where are your brothers?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) How many parents do you have?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Tradução de Frases</h3>

<p>Escolha a tradução correta para as frases em português:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>10. "Meu nome é Ana" em inglês é:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) My name is Ana</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) I am Ana name</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) Name my is Ana</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>11. "Eu gosto de pizza" em inglês é:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) I like pizza</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) I pizza like</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) Pizza I like</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. "Minha mãe é professora" em inglês é:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) My mother is a teacher</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) My teacher is mother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) Mother my is teacher</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Pronúncia Correta</h3>

<p>Selecione as pronúncias corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>13. Como se pronuncia "water"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13a" value="a">
                        <label class="form-check-label" for="q13a">A) uóter</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13b" value="b">
                        <label class="form-check-label" for="q13b">B) váter</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q13" id="q13c" value="c">
                        <label class="form-check-label" for="q13c">C) uáter</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>14. Qual é a pronúncia de "brother"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14a" value="a">
                        <label class="form-check-label" for="q14a">A) brâther</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14b" value="b">
                        <label class="form-check-label" for="q14b">B) bróder</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q14" id="q14c" value="c">
                        <label class="form-check-label" for="q14c">C) bróther</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>15. Como se pronuncia "please"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15a" value="a">
                        <label class="form-check-label" for="q15a">A) plíz</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15b" value="b">
                        <label class="form-check-label" for="q15b">B) plís</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q15" id="q15c" value="c">
                        <label class="form-check-label" for="q15c">C) plêis</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Identificação de Vocabulário</h3>

<p>Marque as opções corretas para cada categoria:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>16. Quais destas são frutas em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16a" value="a">
                        <label class="form-check-label" for="q16a">A) Apple</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16b" value="b">
                        <label class="form-check-label" for="q16b">B) Banana</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16c" value="c">
                        <label class="form-check-label" for="q16c">C) Carrot</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q16" id="q16d" value="d">
                        <label class="form-check-label" for="q16d">D) Orange</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>17. Quais destes são membros da família?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17a" value="a">
                        <label class="form-check-label" for="q17a">A) Mother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17b" value="b">
                        <label class="form-check-label" for="q17b">B) Brother</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17c" value="c">
                        <label class="form-check-label" for="q17c">C) Teacher</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q17" id="q17d" value="d">
                        <label class="form-check-label" for="q17d">D) Sister</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'a',
        q3: 'a',
        q4: 'a',
        q5: 'a',
        q6: 'a',
        q7: 'a',
        q8: 'a',
        q9: 'a',
        q10: 'a',
        q11: 'a',
        q12: 'a',
        q13: 'a',
        q14: 'a',
        q15: 'a',
        q16: ['a', 'b', 'd'],
        q17: ['a', 'b', 'd']
    };

    const correctAnswers = {
        q1: 'Good morning',
        q2: 'Nice to meet you',
        q3: "I'm fine, thank you",
        q4: 'Apple',
        q5: 'Pão',
        q6: 'Can I have some water, please?',
        q7: 'Brother',
        q8: 'Grandmother',
        q9: 'Do you have brothers or sisters?',
        q10: 'My name is Ana',
        q11: 'I like pizza',
        q12: 'My mother is a teacher',
        q13: 'uóter',
        q14: 'brâther',
        q15: 'plíz',
        q16: 'Apple, Banana, Orange',
        q17: 'Mother, Brother, Sister'
    };

    let score = 0;
    const totalQuestions = 17;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q16' || questionName === 'q17') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'Good morning', b: 'Good afternoon', c: 'Good evening' },
        q2: { a: 'Nice to meet you', b: 'How are you?', c: 'See you later' },
        q3: { a: "I'm fine, thank you", b: 'My name is John', c: 'I am from Brazil' },
        q4: { a: 'Apple', b: 'Orange', c: 'Banana' },
        q5: { a: 'Pão', b: 'Queijo', c: 'Leite' },
        q6: { a: 'Can I have some water, please?', b: 'I want water now', c: 'Give me water' },
        q7: { a: 'Brother', b: 'Sister', c: 'Father' },
        q8: { a: 'Grandmother', b: 'Mother', c: 'Aunt' },
        q9: { a: 'Do you have brothers or sisters?', b: 'Where are your brothers?', c: 'How many parents do you have?' },
        q10: { a: 'My name is Ana', b: 'I am Ana name', c: 'Name my is Ana' },
        q11: { a: 'I like pizza', b: 'I pizza like', c: 'Pizza I like' },
        q12: { a: 'My mother is a teacher', b: 'My teacher is mother', c: 'Mother my is teacher' },
        q13: { a: 'uóter', b: 'váter', c: 'uáter' },
        q14: { a: 'brâther', b: 'bróder', c: 'bróther' },
        q15: { a: 'plíz', b: 'plís', c: 'plêis' },
        q16: { a: 'Apple', b: 'Banana', c: 'Carrot', d: 'Orange' },
        q17: { a: 'Mother', b: 'Brother', c: 'Teacher', d: 'Sister' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina o vocabulário básico em inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 13, 14 e 15.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 13, 14 e 15 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 4! Na próxima aula, começaremos o Módulo 5: Frases e Diálogos Simples, aprendendo cumprimentos e despedidas.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 17, '2025-10-04 10:13:38'),
  ('ingles-basico', 29, 'Cumprimentos e Despedidas', $mig$Nesta aula vamos aprofundar nosso conhecimento sobre cumprimentos e despedidas em inglês, aprendendo variações formais e informais.$mig$, 'text', $mig$<h2>Cumprimentos e Despedidas</h2>

<p>Bem-vindo ao Módulo 5: Frases e Diálogos Simples! Nesta aula vamos aprofundar nosso conhecimento sobre cumprimentos e despedidas em inglês, aprendendo variações formais e informais.</p>

<h3>Cumprimentos Formais</h3>

<p>Situações que exigem linguagem mais polida e profissional:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Cumprimento</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Contexto de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Good morning</td>
                <td>gud mórning</td>
                <td>Bom dia</td>
                <td>Reuniões de trabalho, até meio-dia</td>
            </tr>
            <tr>
                <td>Good afternoon</td>
                <td>gud áfternun</td>
                <td>Boa tarde</td>
                <td>Meio-dia às 18h, situações profissionais</td>
            </tr>
            <tr>
                <td>Good evening</td>
                <td>gud ívning</td>
                <td>Boa noite</td>
                <td>Após as 18h, eventos formais</td>
            </tr>
            <tr>
                <td>How do you do?</td>
                <td>râu du iu du?</td>
                <td>Como vai? (muito formal)</td>
                <td>Encontros muito formais, primeira vez</td>
            </tr>
            <tr>
                <td>Pleased to meet you</td>
                <td>plízd tu mít iu</td>
                <td>Prazer em conhecê-lo(a)</td>
                <td>Apresentações formais</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Cumprimentos Informais</h3>

<p>Para situações casuais com amigos e conhecidos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Cumprimento</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Contexto de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Hi / Hello</td>
                <td>rái / hélou</td>
                <td>Oi / Olá</td>
                <td>Amigos, situações casuais</td>
            </tr>
            <tr>
                <td>Hey</td>
                <td>rêi</td>
                <td>E aí</td>
                <td>Amigos próximos, muito informal</td>
            </tr>
            <tr>
                <td>What's up?</td>
                <td>ruâts âp?</td>
                <td>E aí? / Qual é?</td>
                <td>Amigos, jovens</td>
            </tr>
            <tr>
                <td>How's it going?</td>
                <td>râus ít gôuing?</td>
                <td>Como vai?</td>
                <td>Amigos, conhecidos</td>
            </tr>
            <tr>
                <td>Long time no see!</td>
                <td>lóng táim nou sí!</td>
                <td>Há quanto tempo!</td>
                <td>Quando não vê alguém há tempo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Respostas para Cumprimentos</h3>

<p>Como responder adequadamente a diferentes cumprimentos:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Cumprimento Recebido</th>
                <th>Resposta Adequada</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Good morning</td>
                <td>Good morning</td>
                <td>gud mórning</td>
                <td>Bom dia</td>
            </tr>
            <tr>
                <td>How are you?</td>
                <td>I'm fine, thank you. And you?</td>
                <td>áim fáin, thénk iu. énd iu?</td>
                <td>Estou bem, obrigado. E você?</td>
            </tr>
            <tr>
                <td>What's up?</td>
                <td>Not much / Nothing much</td>
                <td>nót mâtch / nâthing mâtch</td>
                <td>Nada demais</td>
            </tr>
            <tr>
                <td>How's it going?</td>
                <td>Pretty good / Can't complain</td>
                <td>príti gud / ként komplêin</td>
                <td>Muito bem / Não posso reclamar</td>
            </tr>
            <tr>
                <td>Nice to meet you</td>
                <td>Nice to meet you too</td>
                <td>náis tu mít iu tú</td>
                <td>Prazer em conhecê-lo(a) também</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Despedidas Formais</h3>

<p>Para situações que exigem educação e formalidade:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Despedida</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Contexto de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Goodbye</td>
                <td>gudbái</td>
                <td>Adeus</td>
                <td>Situações formais, despedidas definitivas</td>
            </tr>
            <tr>
                <td>Have a good day</td>
                <td>hév êi gud dêi</td>
                <td>Tenha um bom dia</td>
                <td>Loja, escritório, durante o dia</td>
            </tr>
            <tr>
                <td>Have a nice evening</td>
                <td>hév êi náis ívning</td>
                <td>Tenha uma boa noite</td>
                <td>À noite, situações formais</td>
            </tr>
            <tr>
                <td>It was nice to see you</td>
                <td>ít ruâz náis tu sí iu</td>
                <td>Foi bom vê-lo(a)</td>
                <td>Encontros formais, reencontros</td>
            </tr>
            <tr>
                <td>I look forward to seeing you again</td>
                <td>ái lúk fórard tu síing iu agên</td>
                <td>Estou ansioso para vê-lo(a) novamente</td>
                <td>Negócios, situações muito formais</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Despedidas Informais</h3>

<p>Para amigos, família e situações casuais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Despedida</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Contexto de Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Bye</td>
                <td>bái</td>
                <td>Tchau</td>
                <td>Amigos, situações informais</td>
            </tr>
            <tr>
                <td>See you later</td>
                <td>sí iu lêiter</td>
                <td>Até mais tarde</td>
                <td>Quando vai ver a pessoa em breve</td>
            </tr>
            <tr>
                <td>See you soon</td>
                <td>sí iu sún</td>
                <td>Até logo</td>
                <td>Quando vai ver a pessoa em breve</td>
            </tr>
            <tr>
                <td>Take care</td>
                <td>têik kêr</td>
                <td>Cuide-se</td>
                <td>Amigos, familiares</td>
            </tr>
            <tr>
                <td>Talk to you later</td>
                <td>tók tu iu lêiter</td>
                <td>Falo com você depois</td>
                <td>Após conversa por telefone</td>
            </tr>
            <tr>
                <td>Have a good one</td>
                <td>hév êi gud uân</td>
                <td>Tenha um bom dia (informal)</td>
                <td>Amigos, situações casuais</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Despedidas com Referência Temporal</h3>

<p>Despedidas que indicam quando você verá a pessoa novamente:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Despedida</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Quando Usar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>See you tomorrow</td>
                <td>sí iu tumórou</td>
                <td>Até amanhã</td>
                <td>Quando vai ver a pessoa no dia seguinte</td>
            </tr>
            <tr>
                <td>See you next week</td>
                <td>sí iu nékst uík</td>
                <td>Até semana que vem</td>
                <td>Quando vai ver na próxima semana</td>
            </tr>
            <tr>
                <td>See you on Monday</td>
                <td>sí iu on mândei</td>
                <td>Até segunda-feira</td>
                <td>Quando sabe o dia específico</td>
            </tr>
            <tr>
                <td>See you in a bit</td>
                <td>sí iu in êi bít</td>
                <td>Até daqui a pouco</td>
                <td>Quando vai ver em alguns minutos</td>
            </tr>
            <tr>
                <td>See you around</td>
                <td>sí iu eráund</td>
                <td>Até por aí</td>
                <td>Quando pode encontrar por acaso</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos Completos - Situações Reais</h3>

<p>Exemplos de conversas do início ao fim:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Encontro casual com amigo</td>
                <td>A: Hey! What's up?<br>B: Not much, just heading to class. You?<br>A: Same here. See you later!<br>B: Yeah, see you!</td>
                <td>A: E aí! Qual é?<br>B: Nada demais, só indo para aula. Você?<br>A: A mesma coisa. Até mais tarde!<br>B: É, até!</td>
            </tr>
            <tr>
                <td>Reunião de trabalho</td>
                <td>A: Good morning, Mr. Smith.<br>B: Good morning. How are you today?<br>A: I'm well, thank you. And you?<br>B: Very well, thank you.</td>
                <td>A: Bom dia, Sr. Smith.<br>B: Bom dia. Como está hoje?<br>A: Estou bem, obrigado. E o senhor?<br>B: Muito bem, obrigado.</td>
            </tr>
            <tr>
                <td>Despedida após jantar</td>
                <td>A: Well, it's getting late. I should go.<br>B: Okay, thanks for coming!<br>A: Thanks for having me. Goodnight!<br>B: Goodnight! Drive safe!</td>
                <td>A: Bem, está ficando tarde. Devo ir.<br>B: Ok, obrigado por vir!<br>A: Obrigado por me receber. Boa noite!<br>B: Boa noite! Dirija com cuidado!</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões de Cortesia em Contexto</h3>

<p>Como usar palavras de educação em conversas reais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Expressão</th>
                <th>Uso em Frase</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Please</td>
                <td>Can I have the menu, please?</td>
                <td>kén ái hév thê mêniú, plíz?</td>
                <td>Posso ver o cardápio, por favor?</td>
            </tr>
            <tr>
                <td>Thank you</td>
                <td>Thank you for your help</td>
                <td>thénk iu for ior hélp</td>
                <td>Obrigado pela sua ajuda</td>
            </tr>
            <tr>
                <td>You're welcome</td>
                <td>A: Thank you! B: You're welcome!</td>
                <td>iúr uélkom</td>
                <td>A: Obrigado! B: De nada!</td>
            </tr>
            <tr>
                <td>Excuse me</td>
                <td>Excuse me, where is the bathroom?</td>
                <td>ekskiús mi, ruêr iz thê béthrum?</td>
                <td>Com licença, onde é o banheiro?</td>
            </tr>
            <tr>
                <td>I'm sorry</td>
                <td>I'm sorry I'm late</td>
                <td>áim sóri áim leit</td>
                <td>Desculpe pelo atraso</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diferenças Culturais Importantes</h3>

<p>Aspectos culturais dos cumprimentos em países de língua inglesa:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Aspecto Cultural</th>
                <th>Descrição</th>
                <th>Exemplo</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Aperto de mão</td>
                <td>Comum em situações formais</td>
                <td>Nice to meet you (com aperto de mão)</td>
                <td>Firme, mas não muito forte</td>
            </tr>
            <tr>
                <td>Contato visual</td>
                <td>Mantenha contato visual ao cumprimentar</td>
                <td>Hello, how are you? (olhando nos olhos)</td>
                <td>Mostra confiança e interesse</td>
            </tr>
            <tr>
                <td>Uso do primeiro nome</td>
                <td>Mais comum que em português</td>
                <td>Hi John (em vez de Sr. Smith)</td>
                <td>Espere ser convidado para usar o primeiro nome</td>
            </tr>
            <tr>
                <td>Perguntas como cumprimento</td>
                <td>"How are you?" é retórico</td>
                <td>A: How are you? B: Good, thanks!</td>
                <td>Resposta curta e positiva é esperada</td>
            </tr>
            <tr>
                <td>Space personal</td>
                <td>Mantenha distância ao conversar</td>
                <td>Fique a cerca de 1 metro de distância</td>
                <td>Respeite o espaço pessoal</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Observe que "How do you do?" é uma expressão muito formal que não exige resposta literal. A resposta adequada é "How do you do?" de volta.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Pratique 3 diálogos diferentes: um formal, um informal com amigos e um em situação profissional. Grave sua voz praticando as saudações e despedidas.</p>
</div>

<p>Na próxima aula, vamos aprender sobre perguntas e respostas básicas para continuar desenvolvendo suas habilidades de conversação.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 17, '2025-10-04 23:20:09'),
  ('ingles-basico', 30, 'Perguntas e Respostas Básicas', $mig$Nesta aula vamos aprender a fazer e responder perguntas básicas em inglês, essenciais para conversas do dia a dia e para obter informações.$mig$, 'text', $mig$<h2>Perguntas e Respostas Básicas</h2>

<p>Nesta aula vamos aprender a fazer e responder perguntas básicas em inglês, essenciais para conversas do dia a dia e para obter informações.</p>

<h3>Perguntas com "What" (O que)</h3>

<p>Perguntas para obter informações sobre coisas, ações ou definições:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What is your name?</td>
                <td>ruât iz ior nêim?</td>
                <td>Qual é o seu nome?</td>
                <td>My name is Maria</td>
            </tr>
            <tr>
                <td>What do you do?</td>
                <td>ruât du iu du?</td>
                <td>O que você faz?</td>
                <td>I'm a student</td>
            </tr>
            <tr>
                <td>What time is it?</td>
                <td>ruât táim iz ít?</td>
                <td>Que horas são?</td>
                <td>It's three o'clock</td>
            </tr>
            <tr>
                <td>What is this?</td>
                <td>ruât iz thís?</td>
                <td>O que é isto?</td>
                <td>This is a book</td>
            </tr>
            <tr>
                <td>What do you like?</td>
                <td>ruât du iu láik?</td>
                <td>O que você gosta?</td>
                <td>I like music</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "Where" (Onde)</h3>

<p>Perguntas sobre localização e lugares:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Where are you from?</td>
                <td>ruêr ár iu from?</td>
                <td>De onde você é?</td>
                <td>I'm from Brazil</td>
            </tr>
            <tr>
                <td>Where do you live?</td>
                <td>ruêr du iu lív?</td>
                <td>Onde você mora?</td>
                <td>I live in São Paulo</td>
            </tr>
            <tr>
                <td>Where is the bathroom?</td>
                <td>ruêr iz thê béthrum?</td>
                <td>Onde é o banheiro?</td>
                <td>It's over there</td>
            </tr>
            <tr>
                <td>Where are you going?</td>
                <td>ruêr ár iu gôuing?</td>
                <td>Para onde você está indo?</td>
                <td>I'm going to work</td>
            </tr>
            <tr>
                <td>Where is the station?</td>
                <td>ruêr iz thê stêishon?</td>
                <td>Onde é a estação?</td>
                <td>It's near here</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "When" (Quando)</h3>

<p>Perguntas sobre tempo e datas:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>When is your birthday?</td>
                <td>ruên iz ior bêrthdei?</td>
                <td>Quando é seu aniversário?</td>
                <td>It's in July</td>
            </tr>
            <tr>
                <td>When do you work?</td>
                <td>ruên du iu uêrk?</td>
                <td>Quando você trabalha?</td>
                <td>I work from Monday to Friday</td>
            </tr>
            <tr>
                <td>When does the movie start?</td>
                <td>ruên dâz thê múvi stárt?</td>
                <td>Quando o filme começa?</td>
                <td>It starts at 8 PM</td>
            </tr>
            <tr>
                <td>When are you free?</td>
                <td>ruên ár iu frí?</td>
                <td>Quando você está livre?</td>
                <td>I'm free on weekends</td>
            </tr>
            <tr>
                <td>When did you arrive?</td>
                <td>ruên díd iu eráiv?</td>
                <td>Quando você chegou?</td>
                <td>I arrived yesterday</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "Why" (Por que)</h3>

<p>Perguntas para descobrir razões e motivos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Why are you learning English?</td>
                <td>ruái ár iu lêrning înglish?</td>
                <td>Por que você está aprendendo inglês?</td>
                <td>Because I need it for work</td>
            </tr>
            <tr>
                <td>Why did you come here?</td>
                <td>ruái díd iu kâm rír?</td>
                <td>Por que você veio aqui?</td>
                <td>Because I have a meeting</td>
            </tr>
            <tr>
                <td>Why do you like music?</td>
                <td>ruái du iu láik miúzik?</td>
                <td>Por que você gosta de música?</td>
                <td>Because it makes me happy</td>
            </tr>
            <tr>
                <td>Why is she late?</td>
                <td>ruái iz chí leit?</td>
                <td>Por que ela está atrasada?</td>
                <td>Because the traffic is bad</td>
            </tr>
            <tr>
                <td>Why don't we go out?</td>
                <td>ruái dôunt uí gôu âut?</td>
                <td>Por que não saímos?</td>
                <td>That's a good idea</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "How" (Como)</h3>

<p>Perguntas sobre maneira, condição e quantidade:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>How are you?</td>
                <td>râu ár iu?</td>
                <td>Como você está?</td>
                <td>I'm fine, thank you</td>
            </tr>
            <tr>
                <td>How old are you?</td>
                <td>râu ôuld ár iu?</td>
                <td>Quantos anos você tem?</td>
                <td>I'm 25 years old</td>
            </tr>
            <tr>
                <td>How do you spell that?</td>
                <td>râu du iu spél thét?</td>
                <td>Como se soletra isso?</td>
                <td>M-A-R-I-A</td>
            </tr>
            <tr>
                <td>How much is this?</td>
                <td>râu mâtch iz thís?</td>
                <td>Quanto custa isto?</td>
                <td>It's twenty dollars</td>
            </tr>
            <tr>
                <td>How many brothers do you have?</td>
                <td>râu méni brâthers du iu hév?</td>
                <td>Quantos irmãos você tem?</td>
                <td>I have two brothers</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "Who" (Quem)</h3>

<p>Perguntas sobre pessoas e identidade:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Who are you?</td>
                <td>rú ár iu?</td>
                <td>Quem é você?</td>
                <td>I'm John</td>
            </tr>
            <tr>
                <td>Who is that?</td>
                <td>rú iz thét?</td>
                <td>Quem é aquele/aquela?</td>
                <td>That's my friend</td>
            </tr>
            <tr>
                <td>Who do you live with?</td>
                <td>rú du iu lív uîth?</td>
                <td>Com quem você mora?</td>
                <td>I live with my family</td>
            </tr>
            <tr>
                <td>Who is your teacher?</td>
                <td>rú iz ior títcher?</td>
                <td>Quem é seu professor?</td>
                <td>My teacher is Mrs. Smith</td>
            </tr>
            <tr>
                <td>Who called you?</td>
                <td>rú kóld iu?</td>
                <td>Quem ligou para você?</td>
                <td>My mother called me</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas Simples com "Do/Does"</h3>

<p>Perguntas de sim/não com verbos no presente:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Positiva</th>
                <th>Resposta Negativa</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Do you speak English?</td>
                <td>du iu spík înglish?</td>
                <td>Você fala inglês?</td>
                <td>Yes, I do</td>
                <td>No, I don't</td>
            </tr>
            <tr>
                <td>Does he like coffee?</td>
                <td>dâz hí láik kófi?</td>
                <td>Ele gosta de café?</td>
                <td>Yes, he does</td>
                <td>No, he doesn't</td>
            </tr>
            <tr>
                <td>Do they work here?</td>
                <td>du thêi uêrk rír?</td>
                <td>Eles trabalham aqui?</td>
                <td>Yes, they do</td>
                <td>No, they don't</td>
            </tr>
            <tr>
                <td>Does she have a car?</td>
                <td>dâz chí hév êi kár?</td>
                <td>Ela tem um carro?</td>
                <td>Yes, she does</td>
                <td>No, she doesn't</td>
            </tr>
            <tr>
                <td>Do we have time?</td>
                <td>du uí hév táim?</td>
                <td>Nós temos tempo?</td>
                <td>Yes, we do</td>
                <td>No, we don't</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "Can" (Pode/Consegue)</h3>

<p>Perguntas sobre habilidades e permissões:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Positiva</th>
                <th>Resposta Negativa</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Can you help me?</td>
                <td>kén iu hélp mi?</td>
                <td>Você pode me ajudar?</td>
                <td>Yes, I can</td>
                <td>No, I can't</td>
            </tr>
            <tr>
                <td>Can I have some water?</td>
                <td>kén ái hév sâm uóter?</td>
                <td>Posso ter um pouco de água?</td>
                <td>Yes, of course</td>
                <td>I'm sorry, no</td>
            </tr>
            <tr>
                <td>Can she speak Spanish?</td>
                <td>kén chí spík spénish?</td>
                <td>Ela consegue falar espanhol?</td>
                <td>Yes, she can</td>
                <td>No, she can't</td>
            </tr>
            <tr>
                <td>Can we go now?</td>
                <td>kén uí gôu nâu?</td>
                <td>Podemos ir agora?</td>
                <td>Yes, we can</td>
                <td>No, we can't</td>
            </tr>
            <tr>
                <td>Can they come tomorrow?</td>
                <td>kén thêi kâm tumórou?</td>
                <td>Eles podem vir amanhã?</td>
                <td>Yes, they can</td>
                <td>No, they can't</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos com Perguntas e Respostas</h3>

<p>Exemplos de conversas usando diferentes tipos de perguntas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Conhecendo alguém novo</td>
                <td>A: What's your name?<br>B: My name is Carlos.<br>A: Where are you from, Carlos?<br>B: I'm from Brazil.<br>A: How old are you?<br>B: I'm 28 years old.</td>
                <td>A: Qual é seu nome?<br>B: Meu nome é Carlos.<br>A: De onde você é, Carlos?<br>B: Eu sou do Brasil.<br>A: Quantos anos você tem?<br>B: Eu tenho 28 anos.</td>
            </tr>
            <tr>
                <td>No restaurante</td>
                <td>A: Can I see the menu?<br>B: Of course, here you are.<br>A: What do you recommend?<br>B: The fish is very good.<br>A: How much is it?<br>B: It's twenty dollars.</td>
                <td>A: Posso ver o cardápio?<br>B: Claro, aqui está.<br>A: O que você recomenda?<br>B: O peixe é muito bom.<br>A: Quanto custa?<br>B: Custa vinte dólares.</td>
            </tr>
            <tr>
                <td>Planejando um encontro</td>
                <td>A: When are you free?<br>B: I'm free on Saturday.<br>A: Where do you want to meet?<br>B: How about the coffee shop?<br>A: What time?<br>B: Is 3 PM good for you?</td>
                <td>A: Quando você está livre?<br>B: Estou livre no sábado.<br>A: Onde você quer encontrar?<br>B: Que tal a cafeteria?<br>A: Que horas?<br>B: 15h está bom para você?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Dicas para Formar Perguntas</h3>

<p>Regras importantes para fazer perguntas corretamente:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Regra</th>
                <th>Exemplo Incorreto</th>
                <th>Exemplo Correto</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Inverter verbo e sujeito</td>
                <td>You are where?</td>
                <td>Where are you?</td>
                <td>Palavra WH + verbo + sujeito</td>
            </tr>
            <tr>
                <td>Usar "do/does" no presente</td>
                <td>You like coffee?</td>
                <td>Do you like coffee?</td>
                <td>"Do/does" + sujeito + verbo principal</td>
            </tr>
            <tr>
                <td>Verbo principal sem "s"</td>
                <td>Does he likes coffee?</td>
                <td>Does he like coffee?</td>
                <td>Com "does", verbo principal fica no infinitivo</td>
            </tr>
            <tr>
                <td>Entonação ascendente</td>
                <td>You're Brazilian. (↘)</td>
                <td>Are you Brazilian? (↗)</td>
                <td>Perguntas terminam com tom ascendente</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que em perguntas com "do/does", o verbo principal volta para a forma base (sem "s"). Por exemplo: "He likes" vira "Does he like?".</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 10 perguntas diferentes usando cada palavra WH (what, where, when, why, how, who) e pratique as respostas. Grave um áudio fazendo as perguntas e respondendo.</p>
</div>

<p>Na próxima aula, vamos praticar frases e diálogos simples para consolidar todo o vocabulário e gramática que aprendemos até agora.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 18, '2025-10-04 23:23:06'),
  ('ingles-basico', 31, 'Prática de Frases e Diálogos', $mig$Nesta aula vamos praticar tudo que aprendemos até agora através de exercícios práticos, diálogos completos e situações reais do dia a dia.$mig$, 'text', $mig$<h2>Prática de Frases e Diálogos</h2>

<p>Nesta aula vamos praticar tudo que aprendemos até agora através de exercícios práticos, diálogos completos e situações reais do dia a dia.</p>

<h3>Diálogos de Apresentação</h3>

<p>Pratique estes diálogos completos de apresentação:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Vocabulário Chave</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Primeiro encontro</td>
                <td>A: Hello, I'm Sarah. What's your name?<br>B: Hi Sarah, I'm Mark. Nice to meet you.<br>A: Nice to meet you too. Where are you from?<br>B: I'm from Canada. And you?<br>A: I'm from Australia.</td>
                <td>A: Olá, eu sou a Sarah. Qual é seu nome?<br>B: Oi Sarah, eu sou o Mark. Prazer em conhecê-la.<br>A: Prazer em conhecê-lo também. De onde você é?<br>B: Eu sou do Canadá. E você?<br>A: Eu sou da Austrália.</td>
                <td>Hello, name, nice to meet you, from</td>
            </tr>
            <tr>
                <td>Apresentação em evento</td>
                <td>A: Good evening. My name is Robert.<br>B: Good evening, Robert. I'm Anna.<br>A: What do you do, Anna?<br>B: I'm a teacher. And you?<br>A: I'm an engineer.</td>
                <td>A: Boa noite. Meu nome é Roberto.<br>B: Boa noite, Roberto. Eu sou a Ana.<br>A: O que você faz, Ana?<br>B: Eu sou professora. E você?<br>A: Eu sou engenheiro.</td>
                <td>Good evening, do, teacher, engineer</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos no Restaurante</h3>

<p>Pratique situações comuns em restaurantes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Expressões Úteis</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Fazendo pedido</td>
                <td>Waiter: Are you ready to order?<br>Customer: Yes, I'd like the chicken, please.<br>Waiter: And to drink?<br>Customer: Water, please.<br>Waiter: Very good.</td>
                <td>Garçom: Está pronto para pedir?<br>Cliente: Sim, eu gostaria do frango, por favor.<br>Garçom: E para beber?<br>Cliente: Água, por favor.<br>Garçom: Muito bem.</td>
                <td>Ready to order, I'd like, to drink</td>
            </tr>
            <tr>
                <td>Pedindo conta</td>
                <td>Customer: Excuse me, can I have the bill?<br>Waiter: Of course. Here you are.<br>Customer: Thank you. Do you take credit cards?<br>Waiter: Yes, we do.<br>Customer: Perfect.</td>
                <td>Cliente: Com licença, posso ter a conta?<br>Garçom: Claro. Aqui está.<br>Cliente: Obrigado. Aceitam cartão?<br>Garçom: Sim, aceitamos.<br>Cliente: Perfeito.</td>
                <td>Excuse me, bill, credit cards</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos de Compras</h3>

<p>Pratique conversas em lojas e mercados:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Números e Preços</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Perguntando preço</td>
                <td>Customer: How much is this shirt?<br>Seller: It's thirty-five dollars.<br>Customer: Do you have it in blue?<br>Seller: Yes, we do. What size?<br>Customer: Medium, please.</td>
                <td>Cliente: Quanto custa esta camisa?<br>Vendedor: Custa trinta e cinco dólares.<br>Cliente: Tem em azul?<br>Vendedor: Sim, temos. Qual tamanho?<br>Cliente: Médio, por favor.</td>
                <td>Thirty-five dollars, size, medium</td>
            </tr>
            <tr>
                <td>No supermercado</td>
                <td>Customer: Where can I find the milk?<br>Employee: It's in aisle four.<br>Customer: Thank you. And the bread?<br>Employee: Bread is in aisle two.<br>Customer: Great, thanks.</td>
                <td>Cliente: Onde posso encontrar o leite?<br>Funcionário: Está no corredor quatro.<br>Cliente: Obrigado. E o pão?<br>Funcionário: O pão está no corredor dois.<br>Cliente: Ótimo, obrigado.</td>
                <td>Find, milk, aisle, bread</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete os Diálogos</h3>

<p>Complete os espaços em branco nestes diálogos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Palavras para Usar</th>
                <th>Seu Diálogo Completo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: Hello, ______ name is Lisa.<br>B: Hi Lisa, I'm Tom. ______ to meet you.<br>A: ______ are you from?<br>B: I'm ______ New York.</td>
                <td>my, nice, where, from</td>
                <td></td>
            </tr>
            <tr>
                <td>A: ______ much is this book?<br>B: It's ______ dollars.<br>A: Do you ______ credit cards?<br>B: Yes, we ______.</td>
                <td>how, fifteen, take, do</td>
                <td></td>
            </tr>
            <tr>
                <td>A: ______ you speak English?<br>B: Yes, I ______.<br>A: Where ______ you learn?<br>B: I ______ at school.</td>
                <td>do, do, did, learned</td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos de Direções</h3>

<p>Pratique pedindo e dando direções:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Palavras de Direção</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pedindo direções</td>
                <td>A: Excuse me, where is the station?<br>B: It's straight ahead, then turn left.<br>A: How far is it?<br>B: About five minutes walking.<br>A: Thank you very much.</td>
                <td>A: Com licença, onde é a estação?<br>B: É em frente, depois vire à esquerda.<br>A: Fica longe?<br>B: Uns cinco minutos a pé.<br>A: Muito obrigado.</td>
                <td>Straight ahead, turn left, how far</td>
            </tr>
            <tr>
                <td>No hotel</td>
                <td>Guest: Where is the restaurant?<br>Reception: It's on the second floor.<br>Guest: And the swimming pool?<br>Reception: It's next to the gym.<br>Guest: Thank you for your help.</td>
                <td>Hóspede: Onde fica o restaurante?<br>Recepcionista: Fica no segundo andar.<br>Hóspede: E a piscina?<br>Recepcionista: Fica ao lado da academia.<br>Hóspede: Obrigado pela ajuda.</td>
                <td>Second floor, next to, swimming pool</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos Sociais</h3>

<p>Conversas informais entre amigos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Expressões Informais</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Encontro casual</td>
                <td>A: Hey! What's up?<br>B: Not much. How about you?<br>A: Same old. Want to get coffee?<br>B: Sure, why not?<br>A: Great, let's go.</td>
                <td>A: E aí! Qual é?<br>B: Nada demais. E você?<br>A: Na mesma. Quer tomar café?<br>B: Claro, por que não?<br>A: Ótimo, vamos.</td>
                <td>What's up, same old, why not</td>
            </tr>
            <tr>
                <td>Fazendo planos</td>
                <td>A: What are you doing this weekend?<br>B: Nothing special. Why?<br>A: Do you want to see a movie?<br>B: That sounds good. What time?<br>A: How about seven o'clock?</td>
                <td>A: O que você vai fazer este fim de semana?<br>B: Nada de especial. Por quê?<br>A: Quer ver um filme?<br>B: Parece bom. Que horas?<br>A: Que tal sete horas?</td>
                <td>Weekend, movie, sounds good</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício de Pronúncia em Diálogos</h3>

<p>Pratique a pronúncia destas frases comuns:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Frase</th>
                <th>Pronúncia</th>
                <th>Repita em Voz Alta</th>
                <th>Dica de Pronúncia</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Nice to meet you</td>
                <td>náis tu mít iu</td>
                <td></td>
                <td>"Meet" soa como "mit"</td>
            </tr>
            <tr>
                <td>How much is this?</td>
                <td>râu mâtch iz thís?</td>
                <td></td>
                <td>"Much" soa como "mâtch"</td>
            </tr>
            <tr>
                <td>Where is the bathroom?</td>
                <td>ruêr iz thê béthrum?</td>
                <td></td>
                <td>"Bathroom" tem TH suave</td>
            </tr>
            <tr>
                <td>I'd like some water</td>
                <td>áid láik sâm uóter</td>
                <td></td>
                <td>"I'd" é contração de "I would"</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos por Telefone</h3>

<p>Pratique conversas telefônicas básicas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Expressões Telefônicas</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ligação pessoal</td>
                <td>A: Hello?<br>B: Hi, is Maria there?<br>A: Speaking.<br>B: Hi Maria, it's John.<br>A: Oh, hi John! How are you?</td>
                <td>A: Alô?<br>B: Oi, a Maria está?<br>A: Sou eu.<br>B: Oi Maria, é o John.<br>A: Ah, oi John! Como você está?</td>
                <td>Is...there?, speaking, it's...</td>
            </tr>
            <tr>
                <td>Deixando recado</td>
                <td>A: Hello, can I speak to Mr. Brown?<br>B: I'm sorry, he's not here.<br>A: Can I leave a message?<br>B: Of course.<br>A: Please tell him Peter called.</td>
                <td>A: Alô, posso falar com o Sr. Brown?<br>B: Sinto muito, ele não está.<br>A: Posso deixar um recado?<br>B: Claro.<br>A: Por favor, diga a ele que o Peter ligou.</td>
                <td>Leave a message, called</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Jogo de Role-play</h3>

<p>Pratique criando seus próprios diálogos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Situação</th>
                <th>Personagem A</th>
                <th>Personagem B</th>
                <th>Seu Diálogo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>No aeroporto</td>
                <td>Turista perdido</td>
                <td>Funcionário do aeroporto</td>
                <td></td>
            </tr>
            <tr>
                <td>Na livraria</td>
                <td>Cliente</td>
                <td>Vendedor</td>
                <td></td>
            </tr>
            <tr>
                <td>Primeiro dia de aula</td>
                <td>Estudante novo</td>
                <td>Colega de classe</td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Correção de Erros Comuns</h3>

<p>Identifique e corrija os erros nestes diálogos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Diálogo com Erros</th>
                <th>Erros</th>
                <th>Versão Corrigida</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: How are you?<br>B: I have 25 years.<br>A: Where you from?<br>B: I from Brazil.</td>
                <td>Idade incorreta, falta verbo</td>
                <td>A: How are you?<br>B: I'm 25 years old.<br>A: Where are you from?<br>B: I'm from Brazil.</td>
            </tr>
            <tr>
                <td>A: What you do?<br>B: I am engineer.<br>A: You like your job?<br>B: Yes, I like.</td>
                <td>Falta "do", artigo, resposta incompleta</td>
                <td>A: What do you do?<br>B: I am an engineer.<br>A: Do you like your job?<br>B: Yes, I do.</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Prática:</strong> Grave sua voz lendo os diálogos e ouça para identificar áreas de melhoria na pronúncia e fluência.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva três diálogos originais sobre: 1) Conhecer alguém novo, 2) Fazer compras, 3) Pedir informações. Pratique lendo em voz alta.</p>
</div>

<p>Na próxima aula, teremos exercícios e tarefas para testar todo o conteúdo do módulo de Frases e Diálogos Simples.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 19, '2025-10-04 23:26:31'),
  ('ingles-basico', 32, 'Tarefas - Frases e Diálogos Simples', $mig$Nesta aula de tarefas, vamos testar sua habilidade de usar frases e diálogos simples em inglês através de exercícios práticos e situações reais.$mig$, 'assignment', $mig$<h2>Tarefas - Frases e Diálogos Simples</h2>

<p>Nesta aula de tarefas, vamos testar sua habilidade de usar frases e diálogos simples em inglês através de exercícios práticos e situações reais.</p>

<h3>Exercício 1: Completar Diálogos</h3>

<p>Complete os diálogos com as palavras corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. A: Hello, ______ name is Lisa.<br>B: Hi Lisa, I'm Tom. ______ to meet you.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) my / Nice</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) your / Good</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) his / Happy</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. A: ______ much is this book?<br>B: It's fifteen ______.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) How / dollars</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) What / money</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) Where / price</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. A: ______ you speak English?<br>B: Yes, I ______.</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) Do / do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) Are / am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) Can / can</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Sequência de Diálogos</h3>

<p>Ordene as frases para formar diálogos coerentes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Diálogo Desordenado</th>
                <th>Opções de Ordem</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>4. No restaurante:<br>• "Water, please"<br>• "Are you ready to order?"<br>• "I'd like the chicken"<br>• "And to drink?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) 2-1-3-4</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) 2-3-4-1</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) 3-2-1-4</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. Pedindo direções:<br>• "Thank you very much"<br>• "It's straight ahead"<br>• "Where is the station?"<br>• "How far is it?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) 3-2-4-1</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) 2-3-1-4</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) 3-4-2-1</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Tradução de Diálogos</h3>

<p>Escolha a tradução correta para os diálogos em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Diálogo em Inglês</th>
                <th>Opções de Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>6. A: "What do you do?"<br>B: "I'm a student."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) A: "O que você faz?" B: "Eu sou estudante."</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) A: "Como você está?" B: "Estou estudando."</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) A: "Onde você trabalha?" B: "Eu estudo."</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>7. A: "Can I help you?"<br>B: "Yes, I'm looking for a book."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) A: "Posso ajudá-lo?" B: "Sim, estou procurando um livro."</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) A: "Você precisa de ajuda?" B: "Sim, eu vejo um livro."</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) A: "Posso te ajudar?" B: "Sim, eu quero um livro."</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Respostas Adequadas</h3>

<p>Escolha a resposta mais adequada para cada pergunta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções de Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>8. "How are you?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) I'm fine, thank you.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) My name is John.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) I'm from Brazil.</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>9. "Where is the bathroom?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) It's down the hall.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) I need the bathroom.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) Yes, it is.</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. "Do you like coffee?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) Yes, I do.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) Yes, I am.</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) Yes, I have.</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Pronúncia Correta</h3>

<p>Selecione a pronúncia correta para as frases:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Frase</th>
                <th>Opções de Pronúncia</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>11. "Nice to meet you"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) náis tu mít iu</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) náis tu mét iu</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) náis tu mit iu</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. "How much is it?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) râu mâtch iz ít?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) râu mutch iz ít?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) râu match iz ít?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Identificação de Situações</h3>

<p>Marque as frases adequadas para cada situação:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Frases Adequadas (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>13. Em um restaurante:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q13" id="q13a" value="a">
                        <label class="form-check-label" for="q13a">A) Can I see the menu?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q13" id="q13b" value="b">
                        <label class="form-check-label" for="q13b">B) I'd like the chicken</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q13" id="q13c" value="c">
                        <label class="form-check-label" for="q13c">C) Where is the station?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q13" id="q13d" value="d">
                        <label class="form-check-label" for="q13d">D) Can I have the bill?</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>14. Conhecendo alguém novo:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q14" id="q14a" value="a">
                        <label class="form-check-label" for="q14a">A) What's your name?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q14" id="q14b" value="b">
                        <label class="form-check-label" for="q14b">B) Where are you from?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q14" id="q14c" value="c">
                        <label class="form-check-label" for="q14c">C) How much is this?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q14" id="q14d" value="d">
                        <label class="form-check-label" for="q14d">D) What do you do?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 7: Diálogo por Escrito</h3>

<p>Complete este diálogo escrevendo as respostas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Personagem A</th>
                <th>Sua Resposta como Personagem B</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: Hello, what's your name?</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva sua resposta aqui..."></textarea></td>
            </tr>
            <tr>
                <td>A: Where are you from?</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva sua resposta aqui..."></textarea></td>
            </tr>
            <tr>
                <td>A: What do you do?</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva sua resposta aqui..."></textarea></td>
            </tr>
            <tr>
                <td>A: Nice to meet you!</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva sua resposta aqui..."></textarea></td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'a',
        q3: 'a',
        q4: 'b',
        q5: 'a',
        q6: 'a',
        q7: 'a',
        q8: 'a',
        q9: 'a',
        q10: 'a',
        q11: 'a',
        q12: 'a',
        q13: ['a', 'b', 'd'],
        q14: ['a', 'b', 'd']
    };

    const correctAnswers = {
        q1: 'my / Nice',
        q2: 'How / dollars',
        q3: 'Do / do',
        q4: '2-3-4-1',
        q5: '3-2-4-1',
        q6: 'A: "O que você faz?" B: "Eu sou estudante."',
        q7: 'A: "Posso ajudá-lo?" B: "Sim, estou procurando um livro."',
        q8: "I'm fine, thank you",
        q9: "It's down the hall",
        q10: 'Yes, I do',
        q11: 'náis tu mít iu',
        q12: 'râu mâtch iz ít?',
        q13: 'A, B, D',
        q14: 'A, B, D'
    };

    let score = 0;
    const totalQuestions = 14;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q13' || questionName === 'q14') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'my / Nice', b: 'your / Good', c: 'his / Happy' },
        q2: { a: 'How / dollars', b: 'What / money', c: 'Where / price' },
        q3: { a: 'Do / do', b: 'Are / am', c: 'Can / can' },
        q4: { a: '2-1-3-4', b: '2-3-4-1', c: '3-2-1-4' },
        q5: { a: '3-2-4-1', b: '2-3-1-4', c: '3-4-2-1' },
        q6: { a: 'A: "O que você faz?" B: "Eu sou estudante."', b: 'A: "Como você está?" B: "Estou estudando."', c: 'A: "Onde você trabalha?" B: "Eu estudo."' },
        q7: { a: 'A: "Posso ajudá-lo?" B: "Sim, estou procurando um livro."', b: 'A: "Você precisa de ajuda?" B: "Sim, eu vejo um livro."', c: 'A: "Posso te ajudar?" B: "Sim, eu quero um livro."' },
        q8: { a: "I'm fine, thank you", b: "My name is John", c: "I'm from Brazil" },
        q9: { a: "It's down the hall", b: "I need the bathroom", c: "Yes, it is" },
        q10: { a: "Yes, I do", b: "Yes, I am", c: "Yes, I have" },
        q11: { a: 'náis tu mít iu', b: 'náis tu mét iu', c: 'náis tu mit iu' },
        q12: { a: 'râu mâtch iz ít?', b: 'râu mutch iz ít?', c: 'râu match iz ít?' },
        q13: { a: 'Can I see the menu?', b: "I'd like the chicken", c: 'Where is the station?', d: 'Can I have the bill?' },
        q14: { a: "What's your name?", b: 'Where are you from?', c: 'How much is this?', d: 'What do you do?' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você se comunica muito bem em situações básicas!';
    if (percentage >= 70) return 'Muito bom! Continue praticando os diálogos!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 17, 18 e 19.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 17, 18 e 19 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 5! Na próxima aula, começaremos o Módulo 6: Gramática Básica, aprendendo sobre a estrutura básica das frases em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 20, '2025-10-04 23:31:35'),
  ('ingles-basico', 33, 'Estrutura Básica das Frases', $mig$Nesta aula vamos aprender a estrutura fundamental das frases em inglês, que é essencial para construir frases corretas e se comunicar efetivamente.$mig$, 'text', $mig$<h2>Estrutura Básica das Frases</h2>

<p>Bem-vindo ao Módulo 6: Gramática Básica! Nesta aula vamos aprender a estrutura fundamental das frases em inglês, que é essencial para construir frases corretas e se comunicar efetivamente.</p>

<h3>A Estrutura Básica SVO (Sujeito-Verbo-Objeto)</h3>

<p>Em inglês, a ordem das palavras geralmente segue a estrutura Sujeito-Verbo-Objeto (SVO):</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Elemento</th>
                <th>Função</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Sujeito</td>
                <td>Quem pratica a ação</td>
                <td>I</td>
                <td>Eu</td>
            </tr>
            <tr>
                <td>Verbo</td>
                <td>A ação</td>
                <td>like</td>
                <td>gosto</td>
            </tr>
            <tr>
                <td>Objeto</td>
                <td>O que recebe a ação</td>
                <td>coffee</td>
                <td>café</td>
            </tr>
            <tr>
                <td>Frase Completa</td>
                <td>SVO</td>
                <td>I like coffee</td>
                <td>Eu gosto de café</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exemplos de Frases SVO</h3>

<p>Veja mais exemplos da estrutura básica:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Sujeito</th>
                <th>Verbo</th>
                <th>Objeto</th>
                <th>Frase Completa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>She</td>
                <td>reads</td>
                <td>books</td>
                <td>She reads books</td>
                <td>Ela lê livros</td>
            </tr>
            <tr>
                <td>We</td>
                <td>study</td>
                <td>English</td>
                <td>We study English</td>
                <td>Nós estudamos inglês</td>
            </tr>
            <tr>
                <td>They</td>
                <td>play</td>
                <td>soccer</td>
                <td>They play soccer</td>
                <td>Eles jogam futebol</td>
            </tr>
            <tr>
                <td>He</td>
                <td>works</td>
                <td>here</td>
                <td>He works here</td>
                <td>Ele trabalha aqui</td>
            </tr>
            <tr>
                <td>I</td>
                <td>have</td>
                <td>a car</td>
                <td>I have a car</td>
                <td>Eu tenho um carro</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Pronomes Pessoais como Sujeito</h3>

<p>Os pronomes pessoais são os sujeitos mais comuns nas frases:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Pronome</th>
                <th>Função</th>
                <th>Exemplo com Verbo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>Eu (sempre maiúsculo)</td>
                <td>I speak</td>
                <td>Eu falo</td>
            </tr>
            <tr>
                <td>You</td>
                <td>Você / Vocês</td>
                <td>You understand</td>
                <td>Você entende</td>
            </tr>
            <tr>
                <td>He</td>
                <td>Ele (pessoa masculina)</td>
                <td>He works</td>
                <td>Ele trabalha</td>
            </tr>
            <tr>
                <td>She</td>
                <td>Ela (pessoa feminina)</td>
                <td>She studies</td>
                <td>Ela estuda</td>
            </tr>
            <tr>
                <td>It</td>
                <td>Ele/Ela (coisas, animais)</td>
                <td>It rains</td>
                <td>Está chovendo</td>
            </tr>
            <tr>
                <td>We</td>
                <td>Nós</td>
                <td>We learn</td>
                <td>Nós aprendemos</td>
            </tr>
            <tr>
                <td>They</td>
                <td>Eles/Elas</td>
                <td>They play</td>
                <td>Eles jogam</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Verbos no Presente Simples</h3>

<p>Conjugação dos verbos no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pronome</th>
                <th>Verbo "to work"</th>
                <th>Verbo "to study"</th>
                <th>Verbo "to have"</th>
                <th>Verbo "to do"</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>work</td>
                <td>study</td>
                <td>have</td>
                <td>do</td>
            </tr>
            <tr>
                <td>You</td>
                <td>work</td>
                <td>study</td>
                <td>have</td>
                <td>do</td>
            </tr>
            <tr>
                <td>He/She/It</td>
                <td>works</td>
                <td>studies</td>
                <td>has</td>
                <td>does</td>
            </tr>
            <tr>
                <td>We</td>
                <td>work</td>
                <td>study</td>
                <td>have</td>
                <td>do</td>
            </tr>
            <tr>
                <td>They</td>
                <td>work</td>
                <td>study</td>
                <td>have</td>
                <td>do</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Frases com Adjetivos</h3>

<p>Como usar adjetivos para descrever substantivos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Estrutura</th>
                <th>Exemplo</th>
                <th>Tradução</th>
                <th>Regra</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Sujeito + Verbo + Adjetivo</td>
                <td>She is happy</td>
                <td>Ela está feliz</td>
                <td>Adjetivo após verbo "to be"</td>
            </tr>
            <tr>
                <td>Artigo + Adjetivo + Substantivo</td>
                <td>A big house</td>
                <td>Uma casa grande</td>
                <td>Adjetivo antes do substantivo</td>
            </tr>
            <tr>
                <td>Sujeito + Verbo + Artigo + Adjetivo + Substantivo</td>
                <td>I have a red car</td>
                <td>Eu tenho um carro vermelho</td>
                <td>Ordem completa</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Frases Negativas</h3>

<p>Como formar frases negativas no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Tipo de Verbo</th>
                <th>Estrutura</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Verbo "to be"</td>
                <td>Sujeito + am/is/are + not</td>
                <td>I am not tired</td>
                <td>Eu não estou cansado</td>
            </tr>
            <tr>
                <td>Outros verbos</td>
                <td>Sujeito + don't/doesn't + verbo</td>
                <td>She doesn't work here</td>
                <td>Ela não trabalha aqui</td>
            </tr>
            <tr>
                <td>Verbo "to have"</td>
                <td>Sujeito + don't/doesn't + have</td>
                <td>They don't have money</td>
                <td>Eles não têm dinheiro</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Frases Interrogativas</h3>

<p>Como formar perguntas no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Tipo de Verbo</th>
                <th>Estrutura</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Verbo "to be"</td>
                <td>Am/Is/Are + sujeito</td>
                <td>Are you happy?</td>
                <td>Você está feliz?</td>
            </tr>
            <tr>
                <td>Outros verbos</td>
                <td>Do/Does + sujeito + verbo</td>
                <td>Do they live here?</td>
                <td>Eles moram aqui?</td>
            </tr>
            <tr>
                <td>Perguntas com WH</td>
                <td>WH + do/does + sujeito + verbo</td>
                <td>Where do you work?</td>
                <td>Onde você trabalha?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Ordem dos Adjetivos</h3>

<p>Quando usar mais de um adjetivo, há uma ordem específica:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Ordem</th>
                <th>Tipo de Adjetivo</th>
                <th>Exemplo</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td>Opinião</td>
                <td>beautiful</td>
                <td>O que você pensa</td>
            </tr>
            <tr>
                <td>2</td>
                <td>Tamanho</td>
                <td>big</td>
                <td>Grande, pequeno</td>
            </tr>
            <tr>
                <td>3</td>
                <td>Idade</td>
                <td>old</td>
                <td>Novo, velho</td>
            </tr>
            <tr>
                <td>4</td>
                <td>Forma</td>
                <td>round</td>
                <td>Redondo, quadrado</td>
            </tr>
            <tr>
                <td>5</td>
                <td>Cor</td>
                <td>red</td>
                <td>Vermelho, azul</td>
            </tr>
            <tr>
                <td>6</td>
                <td>Origem</td>
                <td>Brazilian</td>
                <td>Nacionalidade</td>
            </tr>
            <tr>
                <td>7</td>
                <td>Material</td>
                <td>wooden</td>
                <td>Feito de madeira</td>
            </tr>
            <tr>
                <td>Exemplo Completo</td>
                <td colspan="3">A beautiful big old round red Brazilian wooden table</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Frases com Preposições</h3>

<p>Uso de preposições básicas em frases:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Preposição</th>
                <th>Uso</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>in</td>
                <td>Dentro de lugares, meses, anos</td>
                <td>I live in Brazil</td>
                <td>Eu moro no Brasil</td>
            </tr>
            <tr>
                <td>on</td>
                <td>Superfícies, dias, datas</td>
                <td>The book is on the table</td>
                <td>O livro está sobre a mesa</td>
            </tr>
            <tr>
                <td>at</td>
                <td>Horários, lugares específicos</td>
                <td>I work at 9 o'clock</td>
                <td>Eu trabalho às 9 horas</td>
            </tr>
            <tr>
                <td>to</td>
                <td>Direção, destino</td>
                <td>I go to school</td>
                <td>Eu vou para a escola</td>
            </tr>
            <tr>
                <td>from</td>
                <td>Origem, procedência</td>
                <td>I am from São Paulo</td>
                <td>Eu sou de São Paulo</td>
            </tr>
            <tr>
                <td>with</td>
                <td>Companhia</td>
                <td>I go with my friend</td>
                <td>Eu vou com meu amigo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Identifique a Estrutura</h3>

<p>Analise estas frases e identifique cada parte:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Frase</th>
                <th>Sujeito</th>
                <th>Verbo</th>
                <th>Objeto</th>
                <th>Sua Análise</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>My brother studies English</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
            <tr>
                <td>They play soccer every day</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
            <tr>
                <td>She is a good student</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
            <tr>
                <td>We have two cats</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Construa Frases</h3>

<p>Use as palavras para construir frases com estrutura SVO:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Sujeito</th>
                <th>Verbo</th>
                <th>Objeto</th>
                <th>Sua Frase</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>like</td>
                <td>music</td>
                <td></td>
            </tr>
            <tr>
                <td>He</td>
                <td>reads</td>
                <td>books</td>
                <td></td>
            </tr>
            <tr>
                <td>We</td>
                <td>study</td>
                <td>English</td>
                <td></td>
            </tr>
            <tr>
                <td>They</td>
                <td>watch</td>
                <td>movies</td>
                <td></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Erros Comuns e Correções</h3>

<p>Identifique e corrija os erros de estrutura:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Frase com Erro</th>
                <th>Erro</th>
                <th>Frase Corrigida</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I Brazilian am</td>
                <td>Ordem incorreta</td>
                <td>I am Brazilian</td>
            </tr>
            <tr>
                <td>She like coffee</td>
                <td>Falta "s" no verbo</td>
                <td>She likes coffee</td>
            </tr>
            <tr>
                <td>They doesn't work here</td>
                <td>"Doesn't" com "they"</td>
                <td>They don't work here</td>
            </tr>
            <tr>
                <td>Where you live?</td>
                <td>Falta "do"</td>
                <td>Where do you live?</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que em inglês a ordem das palavras é fixa. Sujeito sempre vem antes do verbo, e o verbo antes do objeto. Esta é uma das diferenças mais importantes entre português e inglês.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 10 frases usando a estrutura SVO com diferentes sujeitos e verbos. Depois, transforme essas frases em negativas e interrogativas.</p>
</div>

<p>Na próxima aula, vamos aprender sobre o uso dos artigos "a", "an" e "the" em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 21, '2025-10-04 23:36:33'),
  ('ingles-basico', 34, 'Uso de Artigos (a, an, the)', $mig$Nesta aula vamos aprender sobre os artigos em inglês - uma das partes mais importantes da gramática básica. Os artigos ajudam a especificar se estamos falando de algo específico ou geral.$mig$, 'text', $mig$<h2>Uso de Artigos (a, an, the)</h2>

<p>Nesta aula vamos aprender sobre os artigos em inglês - uma das partes mais importantes da gramática básica. Os artigos ajudam a especificar se estamos falando de algo específico ou geral.</p>

<h3>Artigo Indefinido "A" e "AN"</h3>

<p>Usamos "a" e "an" para falar de coisas não específicas, que estão sendo mencionadas pela primeira vez:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Artigo</th>
                <th>Quando Usar</th>
                <th>Exemplo</th>
                <th>Tradução</th>
                <th>Regra</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A</td>
                <td>Antes de sons consonantais</td>
                <td>A book</td>
                <td>Um livro</td>
                <td>Usa-se antes de consoantes</td>
            </tr>
            <tr>
                <td>AN</td>
                <td>Antes de sons vocálicos</td>
                <td>An apple</td>
                <td>Uma maçã</td>
                <td>Usa-se antes de vogais (a, e, i, o, u)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diferença entre "A" e "AN"</h3>

<p>A escolha entre "a" e "an" depende do SOM da primeira letra, não da letra em si:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Artigo</th>
                <th>Palavra</th>
                <th>Pronúncia</th>
                <th>Explicação</th>
                <th>Exemplo Completo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A</td>
                <td>book</td>
                <td>êi búk</td>
                <td>"b" tem som de consoante</td>
                <td>I have a book</td>
            </tr>
            <tr>
                <td>AN</td>
                <td>apple</td>
                <td>ên épol</td>
                <td>"a" tem som de vogal</td>
                <td>I eat an apple</td>
            </tr>
            <tr>
                <td>A</td>
                <td>university</td>
                <td>êi iunivêrsiti</td>
                <td>"u" tem som de consoante "iu"</td>
                <td>She studies at a university</td>
            </tr>
            <tr>
                <td>AN</td>
                <td>hour</td>
                <td>ên áuer</td>
                <td>"h" é mudo, som começa com vogal</td>
                <td>I wait for an hour</td>
            </tr>
            <tr>
                <td>A</td>
                <td>European</td>
                <td>êi iuroupien</td>
                <td>"eu" tem som de consoante "iu"</td>
                <td>He is a European</td>
            </tr>
            <tr>
                <td>AN</td>
                <td>honest person</td>
                <td>ên ónest pêrsen</td>
                <td>"h" é mudo, som começa com vogal</td>
                <td>She is an honest person</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Artigo Definido "THE"</h3>

<p>Usamos "the" para falar de coisas específicas, que já foram mencionadas ou são únicas:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Exemplo</th>
                <th>Tradução</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Coisas específicas</td>
                <td>The book on the table</td>
                <td>O livro sobre a mesa</td>
                <td>Livro específico</td>
            </tr>
            <tr>
                <td>Segunda menção</td>
                <td>I saw a cat. The cat was black.</td>
                <td>Eu vi um gato. O gato era preto.</td>
                <td>Primeiro "a", depois "the"</td>
            </tr>
            <tr>
                <td>Coisas únicas</td>
                <td>The sun, the moon</td>
                <td>O sol, a lua</td>
                <td>Existe apenas um</td>
            </tr>
            <tr>
                <td>Instrumentos musicais</td>
                <td>I play the piano</td>
                <td>Eu toco piano</td>
                <td>Com instrumentos musicais</td>
            </tr>
            <tr>
                <td>Países no plural</td>
                <td>The United States</td>
                <td>Os Estados Unidos</td>
                <td>Países no plural usam "the"</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Quando NÃO Usar Artigos</h3>

<p>Há situações em que não usamos nenhum artigo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Situação</th>
                <th>Exemplo</th>
                <th>Tradução</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Nomes próprios</td>
                <td>Maria lives in Brazil</td>
                <td>Maria mora no Brasil</td>
                <td>Não use artigos com nomes</td>
            </tr>
            <tr>
                <td>Países (singular)</td>
                <td>She is from France</td>
                <td>Ela é da França</td>
                <td>Países no singular sem artigo</td>
            </tr>
            <tr>
                <td>Línguas</td>
                <td>I speak English</td>
                <td>Eu falo inglês</td>
                <td>Línguas sem artigo</td>
            </tr>
            <tr>
                <td>Substantivos no plural (geral)</td>
                <td>I like cats</td>
                <td>Eu gosto de gatos</td>
                <td>Plural geral sem artigo</td>
            </tr>
            <tr>
                <td>Substantivos incontáveis</td>
                <td>I drink water</td>
                <td>Eu bebo água</td>
                <td>Substantivos incontáveis sem artigo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Comparação: A/AN vs THE</h3>

<p>Veja a diferença entre artigo indefinido e definido:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Artigo</th>
                <th>Uso</th>
                <th>Exemplo</th>
                <th>Tradução</th>
                <th>Contexto</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A/AN</td>
                <td>Não específico, primeira menção</td>
                <td>I need a pen</td>
                <td>Eu preciso de uma caneta</td>
                <td>Qualquer caneta</td>
            </tr>
            <tr>
                <td>THE</td>
                <td>Específico, já mencionado</td>
                <td>I need the pen on the table</td>
                <td>Eu preciso da caneta sobre a mesa</td>
                <td>Caneta específica</td>
            </tr>
            <tr>
                <td>A/AN</td>
                <td>Um de muitos</td>
                <td>She is a doctor</td>
                <td>Ela é uma médica</td>
                <td>Uma entre muitos médicos</td>
            </tr>
            <tr>
                <td>THE</td>
                <td>Único ou específico</td>
                <td>She is the doctor I told you about</td>
                <td>Ela é a médica de quem te falei</td>
                <td>Médica específica</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Artigos com Profissões</h3>

<p>Como usar artigos com profissões e ocupações:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Exemplo Correto</th>
                <th>Exemplo Incorreto</th>
                <th>Regra</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Profissão no singular</td>
                <td>He is a teacher</td>
                <td>He is teacher</td>
                <td>Use "a/an" com profissões no singular</td>
            </tr>
            <tr>
                <td>Profissão no plural</td>
                <td>They are teachers</td>
                <td>They are a teachers</td>
                <td>Sem artigo no plural</td>
            </tr>
            <tr>
                <td>Profissão específica</td>
                <td>She is the doctor I mentioned</td>
                <td>She is a doctor I mentioned</td>
                <td>Use "the" quando é específico</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Artigos com Expressões de Tempo</h3>

<p>Uso de artigos em expressões temporais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Expressão</th>
                <th>Com Artigo</th>
                <th>Sem Artigo</th>
                <th>Diferença</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Manhã/Tarde/Noite</td>
                <td>In the morning</td>
                <td>At night</td>
                <td>"the" com in, sem "the" com at</td>
            </tr>
            <tr>
                <td>Dias da semana</td>
                <td>On Monday</td>
                <td>On the weekend</td>
                <td>Dias sem "the", weekend com "the"</td>
            </tr>
            <tr>
                <td>Estações do ano</td>
                <td>In the summer</td>
                <td>-</td>
                <td>Estações sempre com "the"</td>
            </tr>
            <tr>
                <td>Refeições</td>
                <td>-</td>
                <td>Have breakfast</td>
                <td>Refeições sem artigo</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete com A/AN/THE</h3>

<p>Complete as frases com o artigo correto:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Frase Incompleta</th>
                <th>Artigo Correto</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I saw ______ elephant at the zoo.</td>
                <td>an</td>
                <td><input type="text" class="form-control" placeholder="Digite a/an/the"></td>
            </tr>
            <tr>
                <td>She is ______ doctor.</td>
                <td>a</td>
                <td><input type="text" class="form-control" placeholder="Digite a/an/the"></td>
            </tr>
            <tr>
                <td>______ sun is very hot today.</td>
                <td>The</td>
                <td><input type="text" class="form-control" placeholder="Digite a/an/the"></td>
            </tr>
            <tr>
                <td>He needs ______ umbrella because it's raining.</td>
                <td>an</td>
                <td><input type="text" class="form-control" placeholder="Digite a/an/the"></td>
            </tr>
            <tr>
                <td>They live in ______ United States.</td>
                <td>the</td>
                <td><input type="text" class="form-control" placeholder="Digite a/an/the"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Casos Especiais com "THE"</h3>

<p>Situações específicas que sempre usam "the":</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Categoria</th>
                <th>Exemplos</th>
                <th>Explicação</th>
                <th>Frase Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Oceanos, mares, rios</td>
                <td>The Pacific Ocean, the Amazon</td>
                <td>Corpos d'água importantes</td>
                <td>I want to see the Pacific Ocean</td>
            </tr>
            <tr>
                <td>Grupos de ilhas</td>
                <td>The Bahamas, the Philippines</td>
                <td>Ilhas no plural</td>
                <td>She visited the Philippines</td>
            </tr>
            <tr>
                <td>Instrumentos musicais</td>
                <td>The piano, the guitar</td>
                <td>Ao falar sobre tocar instrumentos</td>
                <td>He plays the guitar</td>
            </tr>
            <tr>
                <td>Adjetivos superlativos</td>
                <td>The best, the biggest</td>
                <td>Com superlativos</td>
                <td>She is the tallest in the class</td>
            </tr>
            <tr>
                <td>Nomes de hotéis, cinemas</td>
                <td>The Ritz, the Odeon</td>
                <td>Estabelecimentos famosos</td>
                <td>We stayed at the Hilton</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Corrija os Erros</h3>

<p>Identifique e corrija os erros no uso de artigos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Frase com Erro</th>
                <th>Erro</th>
                <th>Frase Corrigida</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I need an book.</td>
                <td>"an" antes de consoante</td>
                <td>I need a book.</td>
            </tr>
            <tr>
                <td>She is doctor.</td>
                <td>falta artigo com profissão</td>
                <td>She is a doctor.</td>
            </tr>
            <tr>
                <td>I saw a elephant.</td>
                <td>"a" antes de vogal</td>
                <td>I saw an elephant.</td>
            </tr>
            <tr>
                <td>They are from the Brazil.</td>
                <td>"the" com país singular</td>
                <td>They are from Brazil.</td>
            </tr>
            <tr>
                <td>I play piano.</td>
                <td>falta "the" com instrumento</td>
                <td>I play the piano.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Dicas de Pronúncia dos Artigos</h3>

<p>Pronúncia correta dos artigos em diferentes contextos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Artigo</th>
                <th>Pronúncia Normal</th>
                <th>Pronúncia Antes de Vogal</th>
                <th>Exemplo</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A</td>
                <td>êi</td>
                <td>êi</td>
                <td>a book (êi búk)</td>
                <td>Soa como "êi"</td>
            </tr>
            <tr>
                <td>AN</td>
                <td>ên</td>
                <td>ên</td>
                <td>an apple (ên épol)</td>
                <td>Soa como "ên"</td>
            </tr>
            <tr>
                <td>THE</td>
                <td>thê</td>
                <td>thí</td>
                <td>the book (thê búk)<br>the apple (thí épol)</td>
                <td>"thí" antes de vogal</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que "a" e "an" significam "um/uma" e são usados com substantivos contáveis no singular. "The" significa "o/a" e é usado com substantivos específicos.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva 15 frases usando: 5 com "a", 5 com "an" e 5 com "the". Inclua situações diferentes como profissões, objetos, países e expressões de tempo.</p>
</div>

<p>Na próxima aula, vamos praticar a gramática básica através de exercícios e situações reais.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 22, '2025-10-04 23:40:51'),
  ('ingles-basico', 35, 'Prática de Gramática Básica', $mig$Nesta aula vamos praticar toda a gramática básica que aprendemos até agora através de exercícios, correções e situações reais de uso.$mig$, 'text', $mig$<h2>Prática de Gramática Básica</h2>

<p>Nesta aula vamos praticar toda a gramática básica que aprendemos até agora através de exercícios, correções e situações reais de uso.</p>

<h3>Revisão: Estrutura de Frases e Artigos</h3>

<p>Vamos revisar os conceitos principais antes dos exercícios:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Conceito</th>
                <th>Regra Principal</th>
                <th>Exemplo Correto</th>
                <th>Exemplo Incorreto</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ordem SVO</td>
                <td>Sujeito + Verbo + Objeto</td>
                <td>I speak English</td>
                <td>I English speak</td>
            </tr>
            <tr>
                <td>Verbos 3ª pessoa</td>
                <td>He/She/It + verbo com "s"</td>
                <td>She works here</td>
                <td>She work here</td>
            </tr>
            <tr>
                <td>Artigo "A"</td>
                <td>Antes de sons consonantais</td>
                <td>A book</td>
                <td>An book</td>
            </tr>
            <tr>
                <td>Artigo "AN"</td>
                <td>Antes de sons vocálicos</td>
                <td>An apple</td>
                <td>A apple</td>
            </tr>
            <tr>
                <td>Artigo "THE"</td>
                <td>Para coisas específicas</td>
                <td>The book on the table</td>
                <td>A book on the table</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 1: Complete com A/AN/THE ou (-)</h3>

<p>Complete as frases com o artigo correto (ou nenhum artigo):</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Frase Incompleta</th>
                <th>Sua Resposta</th>
                <th>Resposta Correta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I saw ______ elephant at ______ zoo.</td>
                <td><input type="text" class="form-control" placeholder="a/an/the/-"></td>
                <td>an / the</td>
            </tr>
            <tr>
                <td>She is ______ engineer from ______ Germany.</td>
                <td><input type="text" class="form-control" placeholder="a/an/the/-"></td>
                <td>an / -</td>
            </tr>
            <tr>
                <td>They play ______ soccer in ______ park.</td>
                <td><input type="text" class="form-control" placeholder="a/an/the/-"></td>
                <td>- / the</td>
            </tr>
            <tr>
                <td>He needs ______ hour to finish ______ work.</td>
                <td><input type="text" class="form-control" placeholder="a/an/the/-"></td>
                <td>an / the</td>
            </tr>
            <tr>
                <td>We visited ______ United States last ______ summer.</td>
                <td><input type="text" class="form-control" placeholder="a/an/the/-"></td>
                <td>the / -</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Corrija os Erros Gramaticais</h3>

<p>Identifique e corrija os erros nestas frases:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Frase com Erro</th>
                <th>Tipo de Erro</th>
                <th>Sua Correção</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>She speak English very good.</td>
                <td>Verbo e advérbio</td>
                <td><input type="text" class="form-control" placeholder="Escreva a correção"></td>
            </tr>
            <tr>
                <td>I have a apple and a orange.</td>
                <td>Artigos</td>
                <td><input type="text" class="form-control" placeholder="Escreva a correção"></td>
            </tr>
            <tr>
                <td>Where you live?</td>
                <td>Estrutura de pergunta</td>
                <td><input type="text" class="form-control" placeholder="Escreva a correção"></td>
            </tr>
            <tr>
                <td>They doesn't like coffee.</td>
                <td>Verbo auxiliar</td>
                <td><input type="text" class="form-control" placeholder="Escreva a correção"></td>
            </tr>
            <tr>
                <td>He is doctor and works in hospital.</td>
                <td>Artigos com profissão</td>
                <td><input type="text" class="form-control" placeholder="Escreva a correção"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Transforme as Frases</h3>

<p>Transforme as frases conforme solicitado:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Frase Original</th>
                <th>Transformação</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I like pizza.</td>
                <td>Forma negativa</td>
                <td><input type="text" class="form-control" placeholder="Escreva a forma negativa"></td>
            </tr>
            <tr>
                <td>She works here.</td>
                <td>Forma interrogativa</td>
                <td><input type="text" class="form-control" placeholder="Escreva a pergunta"></td>
            </tr>
            <tr>
                <td>They study English.</td>
                <td>Forma com HE</td>
                <td><input type="text" class="form-control" placeholder="Escreva com HE"></td>
            </tr>
            <tr>
                <td>We have a car.</td>
                <td>Forma negativa</td>
                <td><input type="text" class="form-control" placeholder="Escreva a forma negativa"></td>
            </tr>
            <tr>
                <td>He plays soccer.</td>
                <td>Forma com THEY</td>
                <td><input type="text" class="form-control" placeholder="Escreva com THEY"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Complete com o Verbo Correto</h3>

<p>Complete com a forma correta do verbo no presente simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Sujeito</th>
                <th>Verbo</th>
                <th>Frase Completa</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I</td>
                <td>to work</td>
                <td>I ______ in an office.</td>
                <td><input type="text" class="form-control" placeholder="Escreva o verbo"></td>
            </tr>
            <tr>
                <td>She</td>
                <td>to study</td>
                <td>She ______ every day.</td>
                <td><input type="text" class="form-control" placeholder="Escreva o verbo"></td>
            </tr>
            <tr>
                <td>They</td>
                <td>to have</td>
                <td>They ______ two children.</td>
                <td><input type="text" class="form-control" placeholder="Escreva o verbo"></td>
            </tr>
            <tr>
                <td>He</td>
                <td>to do</td>
                <td>He ______ his homework.</td>
                <td><input type="text" class="form-control" placeholder="Escreva o verbo"></td>
            </tr>
            <tr>
                <td>We</td>
                <td>to speak</td>
                <td>We ______ English and Portuguese.</td>
                <td><input type="text" class="form-control" placeholder="Escreva o verbo"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Ordene as Palavras</h3>

<p>Coloque as palavras em ordem para formar frases corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Palavras Desordenadas</th>
                <th>Sua Frase Ordenada</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>books / reads / She / every day</td>
                <td><input type="text" class="form-control" placeholder="Escreva a frase ordenada"></td>
                <td>Ela lê livros todo dia</td>
            </tr>
            <tr>
                <td>like / I / don't / coffee</td>
                <td><input type="text" class="form-control" placeholder="Escreva a frase ordenada"></td>
                <td>Eu não gosto de café</td>
            </tr>
            <tr>
                <td>work / Where / you / do ?</td>
                <td><input type="text" class="form-control" placeholder="Escreva a frase ordenada"></td>
                <td>Onde você trabalha?</td>
            </tr>
            <tr>
                <td>has / He / a / car / new</td>
                <td><input type="text" class="form-control" placeholder="Escreva a frase ordenada"></td>
                <td>Ele tem um carro novo</td>
            </tr>
            <tr>
                <td>are / from / Where / you ?</td>
                <td><input type="text" class="form-control" placeholder="Escreva a frase ordenada"></td>
                <td>De onde você é?</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Escolha a Opção Correta</h3>

<p>Selecione a opção gramaticalmente correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opção A</th>
                <th>Opção B</th>
                <th>Opção C</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Como se diz "Eu sou estudante"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) I am student</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) I am a student</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) I a student</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Qual é a forma correta?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) She work here</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) She works here</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) She working here</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>3. Como se pergunta "Onde você mora?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) Where you live?</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) Where do you live?</label>
                    </div>
                </td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) Where you do live?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 7: Traduza para o Inglês</h3>

<p>Traduza estas frases do português para o inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Frase em Português</th>
                <th>Sua Tradução</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Eu tenho um irmão e uma irmã.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Lembre-se dos artigos</td>
            </tr>
            <tr>
                <td>Ela não gosta de café.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Verbo no negativo</td>
            </tr>
            <tr>
                <td>Nós estudamos inglês toda semana.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Ordem SVO</td>
            </tr>
            <tr>
                <td>Ele trabalha em um hospital.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Artigo com profissão/lugar</td>
            </tr>
            <tr>
                <td>Você fala português?</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Forma interrogativa</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 8: Diálogos com Gramática Correta</h3>

<p>Complete os diálogos com a gramática correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Sua Compleção</th>
                <th>Contexto</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: What ______ you ______? (do)<br>B: I ______ ______ engineer. (be)</td>
                <td><textarea class="form-control" rows="2" placeholder="Complete o diálogo"></textarea></td>
                <td>Apresentação profissional</td>
            </tr>
            <tr>
                <td>A: ______ she ______ English? (speak)<br>B: Yes, she ______. But she ______ ______ French. (not speak)</td>
                <td><textarea class="form-control" rows="2" placeholder="Complete o diálogo"></textarea></td>
                <td>Pergunta sobre habilidades</td>
            </tr>
            <tr>
                <td>A: Where ______ they ______? (work)<br>B: They ______ in ______ office. (work)</td>
                <td><textarea class="form-control" rows="2" placeholder="Complete o diálogo"></textarea></td>
                <td>Informações sobre trabalho</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Soluções dos Exercícios</h3>

<p>Confira as respostas corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Exercício</th>
                <th>Respostas Corretas</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Exercício 1</td>
                <td>an/the, an/-, -/the, an/the, the/-</td>
                <td>Artigos conforme regras específicas</td>
            </tr>
            <tr>
                <td>Exercício 2</td>
                <td>She speaks English very well, I have an apple and an orange, Where do you live?, They don't like coffee, He is a doctor and works in a hospital</td>
                <td>Correções de verbo, artigo e estrutura</td>
            </tr>
            <tr>
                <td>Exercício 3</td>
                <td>I don't like pizza, Does she work here?, He studies English, We don't have a car, They play soccer</td>
                <td>Transformações gramaticais</td>
            </tr>
            <tr>
                <td>Exercício 6</td>
                <td>1-B, 2-B, 3-B</td>
                <td>Opções gramaticalmente corretas</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Revisão:</strong> Se você teve dificuldade em algum exercício, revise as aulas anteriores sobre estrutura de frases, verbos e artigos. A prática constante é essencial!</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva um pequeno parágrafo (5-6 frases) sobre sua rotina diária, usando corretamente a estrutura SVO, artigos e verbos no presente simples.</p>
</div>

<p>Na próxima aula, teremos a tarefa final do módulo de gramática básica para testar todo o conhecimento adquirido.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 23, '2025-10-05 16:33:10'),
  ('ingles-basico', 36, 'Tarefas - Gramática Básica', $mig$Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre gramática básica em inglês, incluindo estrutura de frases, verbos e artigos.$mig$, 'assignment', $mig$<h2>Tarefas - Gramática Básica</h2>

<p>Nesta aula de tarefas, vamos testar todo o conhecimento adquirido sobre gramática básica em inglês, incluindo estrutura de frases, verbos e artigos.</p>

<h3>Exercício 1: Estrutura de Frases</h3>

<p>Selecione a opção com a estrutura correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Qual frase tem a estrutura SVO correta?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) I like music</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) Like I music</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) Music I like</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Como se diz "Ela estuda inglês" corretamente?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) She study English</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) She studies English</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) She studys English</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Uso de Artigos</h3>

<p>Complete com o artigo correto:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>3. Complete: "I need ______ book."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) a</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) an</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) the</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>4. Complete: "She is ______ honest person."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) a</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) an</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) the</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>5. Complete: "______ sun is very hot today."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) A</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) An</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) The</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Formas Verbais</h3>

<p>Escolha a forma verbal correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>6. Qual é a forma correta para "He ______ every day." (work)</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) work</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) works</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) working</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>7. Como se diz "Eles não gostam de café"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) They doesn't like coffee</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) They don't like coffee</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) They not like coffee</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Perguntas e Respostas</h3>

<p>Complete as perguntas e escolha as respostas corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>8. Complete a pergunta: "______ you speak English?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) Do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) Does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) Are</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>9. Qual é a resposta para "Do you like pizza?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) Yes, I do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) Yes, I am</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) Yes, I like</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. Complete: "Where ______ you live?"</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) do</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) does</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) are</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Identificação de Erros</h3>

<p>Marque as frases que estão gramaticalmente corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>11. Quais destas frases estão corretas?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) I am a student</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) She work here</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) They don't like coffee</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11d" value="d">
                        <label class="form-check-label" for="q11d">D) We studies English</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. Quais destas frases usam artigos corretamente?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) I have a book</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) She is an engineer</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) They live in the Brazil</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12d" value="d">
                        <label class="form-check-label" for="q12d">D) We need an hour</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Tradução e Construção</h3>

<p>Traduza e construa frases corretamente:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Frase em Português</th>
                <th>Sua Tradução em Inglês</th>
                <th>Dica</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Eu tenho um irmão.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Lembre-se do artigo</td>
            </tr>
            <tr>
                <td>Ela não trabalha aqui.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Verbo no negativo</td>
            </tr>
            <tr>
                <td>Nós estudamos inglês.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
                <td>Ordem SVO</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 7: Diálogo Gramatical</h3>

<p>Complete o diálogo com a gramática correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Sua Compleção</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: What ______ you ______? (do)<br>
                    B: I ______ ______ student. (be)<br>
                    A: Where ______ you ______? (study)<br>
                    B: I ______ at ______ university. (study)</td>
                <td><textarea class="form-control" rows="4" placeholder="Complete o diálogo com a gramática correta"></textarea></td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'b',
        q3: 'a',
        q4: 'b',
        q5: 'c',
        q6: 'b',
        q7: 'b',
        q8: 'a',
        q9: 'a',
        q10: 'a',
        q11: ['a', 'c'],
        q12: ['a', 'b', 'd']
    };

    const correctAnswers = {
        q1: 'I like music',
        q2: 'She studies English',
        q3: 'a',
        q4: 'an',
        q5: 'The',
        q6: 'works',
        q7: "They don't like coffee",
        q8: 'Do',
        q9: 'Yes, I do',
        q10: 'do',
        q11: 'A, C',
        q12: 'A, B, D'
    };

    let score = 0;
    const totalQuestions = 12;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q11' || questionName === 'q12') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'I like music', b: 'Like I music', c: 'Music I like' },
        q2: { a: 'She study English', b: 'She studies English', c: 'She studys English' },
        q3: { a: 'a', b: 'an', c: 'the' },
        q4: { a: 'a', b: 'an', c: 'the' },
        q5: { a: 'A', b: 'An', c: 'The' },
        q6: { a: 'work', b: 'works', c: 'working' },
        q7: { a: "They doesn't like coffee", b: "They don't like coffee", c: "They not like coffee" },
        q8: { a: 'Do', b: 'Does', c: 'Are' },
        q9: { a: 'Yes, I do', b: 'Yes, I am', c: 'Yes, I like' },
        q10: { a: 'do', b: 'does', c: 'are' },
        q11: { a: 'I am a student', b: 'She work here', c: "They don't like coffee", d: 'We studies English' },
        q12: { a: 'I have a book', b: 'She is an engineer', c: 'They live in the Brazil', d: 'We need an hour' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina a gramática básica do inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 21, 22 e 23.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 21, 22 e 23 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 6! Na próxima aula, começaremos o Módulo 7: Vocabulário Adicional, aprendendo sobre animais em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 24, '2025-10-05 16:35:47'),
  ('ingles-basico', 37, 'Animais', $mig$Nesta aula vamos aprender o vocabulário sobre animais em inglês, um tema muito útil para conversas do dia a dia e para descrever o mundo ao nosso redor.$mig$, 'text', $mig$<h2>Animais</h2>

<p>Bem-vindo ao Módulo 7: Vocabulário Adicional! Nesta aula vamos aprender o vocabulário sobre animais em inglês, um tema muito útil para conversas do dia a dia e para descrever o mundo ao nosso redor.</p>

<h3>Animais Domésticos e de Estimação</h3>

<p>Vamos começar com os animais que geralmente temos em casa:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Animal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Filhote</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Cachorro</td>
                <td>Dog</td>
                <td>dóg</td>
                <td>I have a dog</td>
                <td>Puppy</td>
            </tr>
            <tr>
                <td>Gato</td>
                <td>Cat</td>
                <td>két</td>
                <td>She likes cats</td>
                <td>Kitten</td>
            </tr>
            <tr>
                <td>Peixe</td>
                <td>Fish</td>
                <td>fích</td>
                <td>We have fish</td>
                <td>Fry</td>
            </tr>
            <tr>
                <td>Pássaro</td>
                <td>Bird</td>
                <td>bêrd</td>
                <td>The bird sings</td>
                <td>Chick</td>
            </tr>
            <tr>
                <td>Hamster</td>
                <td>Hamster</td>
                <td>hémster</td>
                <td>My hamster runs</td>
                <td>Pup</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Animais da Fazenda</h3>

<p>Animais que normalmente encontramos em áreas rurais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Animal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Som</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Vaca</td>
                <td>Cow</td>
                <td>kâu</td>
                <td>Moo</td>
                <td>The cow gives milk</td>
            </tr>
            <tr>
                <td>Galinha</td>
                <td>Chicken</td>
                <td>tchíken</td>
                <td>Cluck</td>
                <td>Chickens lay eggs</td>
            </tr>
            <tr>
                <td>Porco</td>
                <td>Pig</td>
                <td>píg</td>
                <td>Oink</td>
                <td>Pigs live on farms</td>
            </tr>
            <tr>
                <td>Cavalo</td>
                <td>Horse</td>
                <td>rôrs</td>
                <td>Neigh</td>
                <td>He rides a horse</td>
            </tr>
            <tr>
                <td>Ovelha</td>
                <td>Sheep</td>
                <td>chíp</td>
                <td>Baa</td>
                <td>Sheep have wool</td>
            </tr>
            <tr>
                <td>Cabra</td>
                <td>Goat</td>
                <td>gôut</td>
                <td>Bleat</td>
                <td>Goats eat grass</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Animais Selvagens</h3>

<p>Animais que vivem na natureza:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Animal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Habitat</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Leão</td>
                <td>Lion</td>
                <td>láion</td>
                <td>Savana</td>
                <td>The lion is strong</td>
            </tr>
            <tr>
                <td>Elefante</td>
                <td>Elephant</td>
                <td>élifant</td>
                <td>Savana/Floresta</td>
                <td>Elephants are big</td>
            </tr>
            <tr>
                <td>Macaco</td>
                <td>Monkey</td>
                <td>mânki</td>
                <td>Floresta</td>
                <td>Monkeys climb trees</td>
            </tr>
            <tr>
                <td>Urso</td>
                <td>Bear</td>
                <td>bêr</td>
                <td>Floresta</td>
                <td>Bears sleep in winter</td>
            </tr>
            <tr>
                <td>Girafa</td>
                <td>Giraffe</td>
                <td>djíref</td>
                <td>Savana</td>
                <td>Giraffes have long necks</td>
            </tr>
            <tr>
                <td>Tigre</td>
                <td>Tiger</td>
                <td>táiger</td>
                <td>Floresta</td>
                <td>Tigers are dangerous</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Animais Marinhos</h3>

<p>Animais que vivem no oceano e rios:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Animal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Característica</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Golfinho</td>
                <td>Dolphin</td>
                <td>dólfin</td>
                <td>Inteligente</td>
                <td>Dolphins are smart</td>
            </tr>
            <tr>
                <td>Tubarão</td>
                <td>Shark</td>
                <td>chárk</td>
                <td>Perigoso</td>
                <td>Sharks swim fast</td>
            </tr>
            <tr>
                <td>Baleia</td>
                <td>Whale</td>
                <td>ruêil</td>
                <td>Grande</td>
                <td>Whales are huge</td>
            </tr>
            <tr>
                <td>Polvo</td>
                <td>Octopus</td>
                <td>óktopus</td>
                <td>Oito braços</td>
                <td>Octopuses have eight arms</td>
            </tr>
            <tr>
                <td>Estrela-do-mar</td>
                <td>Starfish</td>
                <td>stárfich</td>
                <td>Forma de estrela</td>
                <td>Starfish live in the ocean</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Insetos e Pequenos Animais</h3>

<p>Pequenos animais e insetos comuns:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Animal</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Tamanho</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Abelha</td>
                <td>Bee</td>
                <td>bí</td>
                <td>Pequeno</td>
                <td>Bees make honey</td>
            </tr>
            <tr>
                <td>Formiga</td>
                <td>Ant</td>
                <td>ént</td>
                <td>Muito pequeno</td>
                <td>Ants work hard</td>
            </tr>
            <tr>
                <td>Borboleta</td>
                <td>Butterfly</td>
                <td>bâterflái</td>
                <td>Pequeno</td>
                <td>Butterflies are beautiful</td>
            </tr>
            <tr>
                <td>Aranha</td>
                <td>Spider</td>
                <td>spáider</td>
                <td>Pequeno</td>
                <td>Spiders make webs</td>
            </tr>
            <tr>
                <td>Joaninha</td>
                <td>Ladybug</td>
                <td>lêidibâg</td>
                <td>Muito pequeno</td>
                <td>Ladybugs are red</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Partes dos Animais</h3>

<p>Vocabulário para descrever partes do corpo dos animais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Parte do Corpo</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo em Frase</th>
                <th>Animal Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Penas</td>
                <td>Feathers</td>
                <td>féthers</td>
                <td>Birds have feathers</td>
                <td>Pássaros</td>
            </tr>
            <tr>
                <td>Pelo</td>
                <td>Fur</td>
                <td>fêr</td>
                <td>Cats have soft fur</td>
                <td>Gatos, cachorros</td>
            </tr>
            <tr>
                <td>Chifres</td>
                <td>Horns</td>
                <td>rôrns</td>
                <td>Goats have horns</td>
                <td>Cabras, vacas</td>
            </tr>
            <tr>
                <td>Garras</td>
                <td>Claws</td>
                <td>klóz</td>
                <td>Cats have sharp claws</td>
                <td>Gatos, ursos</td>
            </tr>
            <tr>
                <td>Asas</td>
                <td>Wings</td>
                <td>uíngs</td>
                <td>Birds fly with wings</td>
                <td>Pássaros, insetos</td>
            </tr>
            <tr>
                <td>Cauda</td>
                <td>Tail</td>
                <td>têil</td>
                <td>Dogs wag their tails</td>
                <td>Cachorros, gatos</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Verbos Relacionados a Animais</h3>

<p>Ações que os animais fazem:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Verbo</th>
                <th>Tradução</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Animal Típico</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>To fly</td>
                <td>Voar</td>
                <td>tu flái</td>
                <td>Birds fly</td>
                <td>Pássaros</td>
            </tr>
            <tr>
                <td>To swim</td>
                <td>Nadar</td>
                <td>tu suím</td>
                <td>Fish swim</td>
                <td>Peixes</td>
            </tr>
            <tr>
                <td>To run</td>
                <td>Correr</td>
                <td>tu rân</td>
                <td>Dogs run fast</td>
                <td>Cachorros</td>
            </tr>
            <tr>
                <td>To climb</td>
                <td>Escalar</td>
                <td>tu cláim</td>
                <td>Monkeys climb trees</td>
                <td>Macacos</td>
            </tr>
            <tr>
                <td>To jump</td>
                <td>Pular</td>
                <td>tu djâmp</td>
                <td>Kangaroos jump high</td>
                <td>Cangurus</td>
            </tr>
            <tr>
                <td>To hunt</td>
                <td>Caçar</td>
                <td>tu rânt</td>
                <td>Lions hunt animals</td>
                <td>Leões</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Adjetivos para Descrever Animais</h3>

<p>Palavras para descrever características dos animais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Adjetivo</th>
                <th>Tradução</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Animal Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Wild</td>
                <td>Selvagem</td>
                <td>uáild</td>
                <td>Lions are wild animals</td>
                <td>Leões, tigres</td>
            </tr>
            <tr>
                <td>Domestic</td>
                <td>Doméstico</td>
                <td>doméstik</td>
                <td>Dogs are domestic animals</td>
                <td>Cachorros, gatos</td>
            </tr>
            <tr>
                <td>Dangerous</td>
                <td>Perigoso</td>
                <td>dêindjeres</td>
                <td>Tigers are dangerous</td>
                <td>Tigres, tubarões</td>
            </tr>
            <tr>
                <td>Friendly</td>
                <td>Amigável</td>
                <td>frendli</td>
                <td>Dolphins are friendly</td>
                <td>Golfinhos, cães</td>
            </tr>
            <tr>
                <td>Fast</td>
                <td>Rápido</td>
                <td>fést</td>
                <td>Cheetahs are very fast</td>
                <td>Guepardos, falcões</td>
            </tr>
            <tr>
                <td>Slow</td>
                <td>Lento</td>
                <td>slôu</td>
                <td>Turtles are slow</td>
                <td>Tartarugas, lesmas</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos sobre Animais</h3>

<p>Pratique conversas sobre animais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Conversa sobre pets</td>
                <td>A: Do you have any pets?<br>B: Yes, I have a dog and a cat.<br>A: What are their names?<br>B: My dog is Max and my cat is Luna.</td>
                <td>A: Você tem algum animal de estimação?<br>B: Sim, eu tenho um cachorro e um gato.<br>A: Quais são os nomes deles?<br>B: Meu cachorro é Max e minha gata é Luna.</td>
            </tr>
            <tr>
                <td>No zoológico</td>
                <td>A: Look at the elephants!<br>B: They're so big!<br>A: And the monkeys are funny.<br>B: Yes, I like watching them climb.</td>
                <td>A: Olha os elefantes!<br>B: Eles são tão grandes!<br>A: E os macacos são engraçados.<br>B: Sim, eu gosto de vê-los escalar.</td>
            </tr>
            <tr>
                <td>Animais preferidos</td>
                <td>A: What's your favorite animal?<br>B: I like dolphins. They're smart.<br>A: My favorite is the tiger.<br>B: Tigers are beautiful but dangerous.</td>
                <td>A: Qual é seu animal favorito?<br>B: Eu gosto de golfinhos. Eles são inteligentes.<br>A: Meu favorito é o tigre.<br>B: Tigres são lindos mas perigosos.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Identifique o Animal</h3>

<p>Descreva estes animais em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Descrição</th>
                <th>Nome do Animal</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>It lives in the ocean, is very big, and sings</td>
                <td>Whale</td>
                <td><input type="text" class="form-control" placeholder="Escreva o nome do animal"></td>
            </tr>
            <tr>
                <td>It has a long neck and lives in Africa</td>
                <td>Giraffe</td>
                <td><input type="text" class="form-control" placeholder="Escreva o nome do animal"></td>
            </tr>
            <tr>
                <td>It has eight arms and lives in the ocean</td>
                <td>Octopus</td>
                <td><input type="text" class="form-control" placeholder="Escreva o nome do animal"></td>
            </tr>
            <tr>
                <td>It makes honey and can fly</td>
                <td>Bee</td>
                <td><input type="text" class="form-control" placeholder="Escreva o nome do animal"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões com Animais</h3>

<p>Expressões idiomáticas comuns usando animais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Exemplo</th>
                <th>Tradução Literal</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>It's raining cats and dogs</td>
                <td>Está chovendo muito</td>
                <td>Don't go out, it's raining cats and dogs!</td>
                <td>Está chovendo gatos e cachorros</td>
            </tr>
            <tr>
                <td>Busy as a bee</td>
                <td>Muito ocupado</td>
                <td>She's busy as a bee with her new job</td>
                <td>Ocupado como uma abelha</td>
            </tr>
            <tr>
                <td>When pigs fly</td>
                <td>Nunca vai acontecer</td>
                <td>He'll clean his room when pigs fly</td>
                <td>Quando porcos voarem</td>
            </tr>
            <tr>
                <td>Black sheep</td>
                <td>Ovelha negra</td>
                <td>He's the black sheep of the family</td>
                <td>Ovelha negra</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Pronúncia:</strong> Preste atenção especial na pronúncia de "whale" (ruêil) e "sheep" (chíp). Estes sons podem ser desafiadores para falantes de português.</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva um pequeno parágrafo sobre seu animal favorito, descrevendo suas características, onde vive e o que come. Use pelo menos 5 palavras do vocabulário aprendido hoje.</p>
</div>

<p>Na próxima aula, vamos expandir nosso vocabulário aprendendo sobre transporte em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 25, '2025-10-05 16:40:12'),
  ('ingles-basico', 38, 'Transporte', $mig$Nesta aula, vamos aprender vocabulário sobre como nos movemos de um lado para o outro. Esta matéria é muito importante para o dia a dia.$mig$, 'text', $mig$<h2>Transporte</h2>

<p>Bem-vindo à aula sobre transporte! Hoje vamos aprender vocabulário sobre como nos movemos de um lado para o outro. Esta matéria é muito importante para o dia a dia.</p>

<h3>Transporte Público</h3>

<p>Vamos começar com os transportes que usamos na cidade:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Transporte</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Notas</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Chapa</td>
                <td>Minibus</td>
                <td>mínibâs</td>
                <td>I take the minibus to work</td>
                <td>Também se pode dizer "public transport"</td>
            </tr>
            <tr>
                <td>Autocarro</td>
                <td>Bus</td>
                <td>bâs</td>
                <td>The bus is full</td>
                <td>Autocarro grande da cidade</td>
            </tr>
            <tr>
                <td>My Love</td>
                <td>Taxi</td>
                <td>téksi</td>
                <td>I take a taxi home</td>
                <td>Carro de aluguer para poucas pessoas</td>
            </tr>
            <tr>
                <td>Comboio</td>
                <td>Train</td>
                <td>trêin</td>
                <td>The train is fast</td>
                <td>Transporte sobre carris</td>
            </tr>
            <tr>
                <td>Aviação</td>
                <td>Airplane</td>
                <td>êrplên</td>
                <td>We fly by airplane</td>
                <td>Avião - para viagens longas</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Transporte Pessoal</h3>

<p>Transportes que usamos individualmente ou em família:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Transporte</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Uso Comum</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Carro</td>
                <td>Car</td>
                <td>kár</td>
                <td>My father has a car</td>
                <td>Para família e trabalho</td>
            </tr>
            <tr>
                <td>Machibombo</td>
                <td>Bicycle</td>
                <td>báisikel</td>
                <td>I ride my bicycle to school</td>
                <td>Bicicleta - bom para exercício</td>
            </tr>
            <tr>
                <td>Moto</td>
                <td>Motorcycle</td>
                <td>móutersaikel</td>
                <td>He rides a motorcycle</td>
                <td>Mais rápido que bicicleta</td>
            </tr>
            <tr>
                <td>Pé</td>
                <td>Walking</td>
                <td>uóking</td>
                <td>I go to the market walking</td>
                <td>A pé - para distâncias curtas</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Partes do Carro</h3>

<p>Vamos aprender as partes principais de um carro:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Parte do Carro</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Função</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Volante</td>
                <td>Steering wheel</td>
                <td>stíring uíl</td>
                <td>Para dirigir o carro</td>
                <td>Hold the steering wheel</td>
            </tr>
            <tr>
                <td>Pneus</td>
                <td>Tires</td>
                <td>táiers</td>
                <td>Rodas do carro</td>
                <td>The tires are old</td>
            </tr>
            <tr>
                <td>Motor</td>
                <td>Engine</td>
                <td>éndjin</td>
                <td>Faz o carro andar</td>
                <td>The engine is hot</td>
            </tr>
            <tr>
                <td>Portas</td>
                <td>Doors</td>
                <td>dôrs</td>
                <td>Para entrar e sair</td>
                <td>Close the door</td>
            </tr>
            <tr>
                <td>Janelas</td>
                <td>Windows</td>
                <td>uíndous</td>
                <td>Para ver fora</td>
                <td>Open the window</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>No Terminal ou Paragem</h3>

<p>Vocabulário para usar quando estamos à espera de transporte:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Lugar/Pessoa</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Explicação</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Paragem</td>
                <td>Bus stop</td>
                <td>bâs stop</td>
                <td>I wait at the bus stop</td>
                <td>Onde a chapa para</td>
            </tr>
            <tr>
                <td>Cobrador</td>
                <td>Conductor</td>
                <td>kondâkter</td>
                <td>The conductor takes money</td>
                <td>Quem cobra o dinheiro</td>
            </tr>
            <tr>
                <td>Motorista</td>
                <td>Driver</td>
                <td>dráiver</td>
                <td>The driver is good</td>
                <td>Quem conduz</td>
            </tr>
            <tr>
                <td>Terminal</td>
                <td>Station</td>
                <td>stêixon</td>
                <td>We meet at the station</td>
                <td>Lugar grande onde param muitos transportes</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Verbos de Transporte</h3>

<p>Ações que fazemos com os transportes:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Verbo</th>
                <th>Tradução</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>To drive</td>
                <td>Conduzir</td>
                <td>tu dráiv</td>
                <td>I drive to work</td>
                <td>Para carros e motos</td>
            </tr>
            <tr>
                <td>To ride</td>
                <td>Andar de</td>
                <td>tu ráid</td>
                <td>She rides the bicycle</td>
                <td>Para bicicletas e motos</td>
            </tr>
            <tr>
                <td>To take</td>
                <td>Pegar/Usar</td>
                <td>tu têik</td>
                <td>I take the minibus</td>
                <td>Para transportes públicos</td>
            </tr>
            <tr>
                <td>To walk</td>
                <td>Caminhar</td>
                <td>tu uók</td>
                <td>We walk to school</td>
                <td>Ir a pé</td>
            </tr>
            <tr>
                <td>To fly</td>
                <td>Voar</td>
                <td>tu flái</td>
                <td>They fly to Maputo</td>
                <td>Usar avião</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas sobre Transporte</h3>

<p>Perguntas comuns que fazemos sobre transporte:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>How do you get to work?</td>
                <td>râu du iu guét tu uêrk?</td>
                <td>Como é que vais para o trabalho?</td>
                <td>I take the minibus</td>
            </tr>
            <tr>
                <td>Where is the bus stop?</td>
                <td>ruêr iz thê bâs stop?</td>
                <td>Onde é a paragem?</td>
                <td>It's near the market</td>
            </tr>
            <tr>
                <td>How much is the fare?</td>
                <td>râu mâtch iz thê fêr?</td>
                <td>Quanto custa a passagem?</td>
                <td>It's twenty meticais</td>
            </tr>
            <tr>
                <td>What time does the bus come?</td>
                <td>ruât táim dâz thê bâs kâm?</td>
                <td>A que horas vem o autocarro?</td>
                <td>It comes at eight o'clock</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos sobre Transporte</h3>

<p>Conversas do dia a dia sobre transporte:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Na paragem</td>
                <td>A: Excuse me, does this minibus go to Baixa?<br>B: Yes, it does. Get in.<br>A: How much is the fare?<br>B: It's fifteen meticais.</td>
                <td>A: Com licença, esta chapa vai para a Baixa?<br>B: Sim, vai. Entra.<br>A: Quanto custa a passagem?<br>B: São quinze meticais.</td>
            </tr>
            <tr>
                <td>Planeando uma viagem</td>
                <td>A: How will we go to Matola?<br>B: We can take the train.<br>A: Is it fast?<br>B: Yes, it's faster than the minibus.</td>
                <td>A: Como é que vamos para Matola?<br>B: Podemos pegar o comboio.<br>A: É rápido?<br>B: Sim, é mais rápido que a chapa.</td>
            </tr>
            <tr>
                <td>Conversa sobre carro</td>
                <td>A: Your car is nice!<br>B: Thank you. I drive to work every day.<br>A: Is parking difficult?<br>B: Sometimes, but it's convenient.</td>
                <td>A: O teu carro é bonito!<br>B: Obrigado. Eu vou de carro para o trabalho todos os dias.<br>A: É difícil estacionar?<br>B: Às vezes, mas é conveniente.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Problemas com Transporte</h3>

<p>Vocabulário para quando há problemas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Problema</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Frase Útil</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Atraso</td>
                <td>Delay</td>
                <td>dilêi</td>
                <td>The bus has a delay</td>
                <td>O autocarro está atrasado</td>
            </tr>
            <tr>
                <td>Avariado</td>
                <td>Broken down</td>
                <td>bróuken dâun</td>
                <td>The minibus is broken down</td>
                <td>A chapa avariou</td>
            </tr>
            <tr>
                <td>Cheio</td>
                <td>Full</td>
                <td>fúl</td>
                <td>The taxi is full</td>
                <td>O my love está cheio</td>
            </tr>
            <tr>
                <td>Trânsito</td>
                <td>Traffic</td>
                <td>tréfik</td>
                <td>There is too much traffic</td>
                <td>Há muito trânsito</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete as Frases</h3>

<p>Pratique com estas situações:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Frase Incompleta</th>
                <th>Palavras para Usar</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I ______ to school every day. (ir a pé)</td>
                <td>walk</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>My father ______ a car to work. (conduzir)</td>
                <td>drives</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>We ______ the minibus to the market. (pegar)</td>
                <td>take</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>She ______ her bicycle on weekends. (andar de)</td>
                <td>rides</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Transporte Tradicional em Moçambique</h3>

<p>Alguns transportes específicos da nossa realidade:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Transporte</th>
                <th>Inglês</th>
                <th>Descrição</th>
                <th>Onde se Usa</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Chapa</td>
                <td>Minibus / Shared taxi</td>
                <td>Small public transport for many people</td>
                <td>Cidades e vilas</td>
            </tr>
            <tr>
                <td>My Love</td>
                <td>Taxi</td>
                <td>Small car for few passengers</td>
                <td>Rotas específicas na cidade</td>
            </tr>
            <tr>
                <td>Bicycle taxi</td>
                <td>Bicycle taxi</td>
                <td>Bicycle that carries passengers</td>
                <td>Áreas rurais e suburbanas</td>
            </tr>
            <tr>
                <td>Dhow</td>
                <td>Traditional boat</td>
                <td>Wooden boat with sail</td>
                <td>Zona costeira</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que em inglês usamos "take" para transportes públicos (take the bus, take the train) e "drive/ride" para transportes pessoais (drive a car, ride a bicycle).</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva sobre como você vai da sua casa para a escola/trabalho. Use pelo menos 5 palavras novas que aprendeu hoje. Fale sobre o transporte, o tempo que leva e se gosta ou não.</p>
</div>

<p>Na próxima aula, vamos aprender sobre tempo e clima - como falar sobre o calor, chuva e outras condições do tempo em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 26, '2025-10-05 16:43:06'),
  ('ingles-basico', 39, 'Tempo e Clima', $mig$Nesta aula, vamos aprender a falar sobre as condições do tempo em inglês. Esta matéria é muito útil para conversas do dia a dia.$mig$, 'text', $mig$<h2>Tempo e Clima</h2>

<p>Bem-vindo à aula sobre tempo e clima! Hoje vamos aprender a falar sobre as condições do tempo em inglês. Esta matéria é muito útil para conversas do dia a dia.</p>

<h3>Condições Básicas do Tempo</h3>

<p>Vamos começar com as condições mais comuns do tempo:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Condição</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Quando Usamos</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Calor</td>
                <td>Hot</td>
                <td>rót</td>
                <td>It is hot today</td>
                <td>Quando faz muito calor</td>
            </tr>
            <tr>
                <td>Frio</td>
                <td>Cold</td>
                <td>kôuld</td>
                <td>It is cold in the morning</td>
                <td>Quando está frio</td>
            </tr>
            <tr>
                <td>Chuva</td>
                <td>Rainy</td>
                <td>rêini</td>
                <td>It is rainy season</td>
                <td>Quando chove muito</td>
            </tr>
            <tr>
                <td>Sol</td>
                <td>Sunny</td>
                <td>sâni</td>
                <td>It is a sunny day</td>
                <td>Quando há muito sol</td>
            </tr>
            <tr>
                <td>Vento</td>
                <td>Windy</td>
                <td>uíndi</td>
                <td>It is windy outside</td>
                <td>Quando há muito vento</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Tempo em Moçambique</h3>

<p>Condições específicas do nosso clima:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Condição</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Época do Ano</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Chuva forte</td>
                <td>Heavy rain</td>
                <td>révi rên</td>
                <td>We have heavy rain in summer</td>
                <td>Verão (Dezembro-Março)</td>
            </tr>
            <tr>
                <td>Calor intenso</td>
                <td>Very hot</td>
                <td>véri rót</td>
                <td>It is very hot in October</td>
                <td>Primavera (Setembro-Novembro)</td>
            </tr>
            <tr>
                <td>Tempo ameno</td>
                <td>Mild weather</td>
                <td>máild uéther</td>
                <td>We have mild weather in winter</td>
                <td>Inverno (Junho-Agosto)</td>
            </tr>
            <tr>
                <td>Humidade</td>
                <td>Humid</td>
                <td>hiúmid</td>
                <td>It is humid near the coast</td>
                <td>Todo o ano na costa</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Verbos para Falar do Tempo</h3>

<p>Ações relacionadas com o tempo:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Verbo</th>
                <th>Tradução</th>
                <th>Pronúncia</th>
                <th>Exemplo</th>
                <th>Uso</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>To rain</td>
                <td>Chover</td>
                <td>tu rên</td>
                <td>It rains a lot in January</td>
                <td>Quando cai chuva</td>
            </tr>
            <tr>
                <td>To shine</td>
                <td>Brillar</td>
                <td>tu cháin</td>
                <td>The sun shines brightly</td>
                <td>Quando o sol está forte</td>
            </tr>
            <tr>
                <td>To blow</td>
                <td>Soprar</td>
                <td>tu blôu</td>
                <td>The wind blows strongly</td>
                <td>Quando há vento</td>
            </tr>
            <tr>
                <td>To get cold</td>
                <td>Ficar frio</td>
                <td>tu guét kôuld</td>
                <td>It gets cold at night</td>
                <td>Quando a temperatura baixa</td>
            </tr>
            <tr>
                <td>To warm up</td>
                <td>Aquecer</td>
                <td>tu uórm âp</td>
                <td>It warms up in the afternoon</td>
                <td>Quando a temperatura sobe</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Estações do Ano</h3>

<p>As quatro estações em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Estação</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Meses</th>
                <th>Tempo Típico</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Verão</td>
                <td>Summer</td>
                <td>sâmer</td>
                <td>Dezembro - Março</td>
                <td>Hot and rainy</td>
            </tr>
            <tr>
                <td>Outono</td>
                <td>Autumn</td>
                <td>ótem</td>
                <td>Março - Junho</td>
                <td>Mild and dry</td>
            </tr>
            <tr>
                <td>Inverno</td>
                <td>Winter</td>
                <td>uínter</td>
                <td>Junho - Agosto</td>
                <td>Cool and dry</td>
            </tr>
            <tr>
                <td>Primavera</td>
                <td>Spring</td>
                <td>spríng</td>
                <td>Setembro - Novembro</td>
                <td>Warm and humid</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas sobre o Tempo</h3>

<p>Perguntas comuns para falar sobre o clima:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
                <th>Resposta Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What's the weather like?</td>
                <td>ruâts thê uéther láik?</td>
                <td>Como está o tempo?</td>
                <td>It's sunny and hot</td>
            </tr>
            <tr>
                <td>Is it raining?</td>
                <td>iz ít rêining?</td>
                <td>Está a chover?</td>
                <td>No, it's not raining</td>
            </tr>
            <tr>
                <td>How hot is it?</td>
                <td>râu rót iz ít?</td>
                <td>Quanto calor faz?</td>
                <td>It's about 30 degrees</td>
            </tr>
            <tr>
                <td>What's the temperature?</td>
                <td>ruâts thê témperechur?</td>
                <td>Qual é a temperatura?</td>
                <td>It's 25 degrees Celsius</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Temperatura em Inglês</h3>

<p>Como falar sobre temperatura:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Expressão</th>
                <th>Tradução</th>
                <th>Exemplo</th>
                <th>Temperatura Aproximada</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Freezing</td>
                <td>Gelado</td>
                <td>It's freezing outside</td>
                <td>0-5°C</td>
            </tr>
            <tr>
                <td>Cold</td>
                <td>Frio</td>
                <td>It's cold this morning</td>
                <td>5-15°C</td>
            </tr>
            <tr>
                <td>Cool</td>
                <td>Fresco</td>
                <td>It's cool in the evening</td>
                <td>15-20°C</td>
            </tr>
            <tr>
                <td>Warm</td>
                <td>Quente</td>
                <td>It's warm today</td>
                <td>20-25°C</td>
            </tr>
            <tr>
                <td>Hot</td>
                <td>Calor</td>
                <td>It's hot in the sun</td>
                <td>25-35°C</td>
            </tr>
            <tr>
                <td>Very hot</td>
                <td>Muito calor</td>
                <td>It's very hot in summer</td>
                <td>35°C+</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos sobre o Tempo</h3>

<p>Conversas do dia a dia sobre o clima:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>De manhã</td>
                <td>A: Good morning! How's the weather?<br>B: It's sunny but not too hot.<br>A: Perfect for walking.<br>B: Yes, let's go to the market.</td>
                <td>A: Bom dia! Como está o tempo?<br>B: Está soalheiro mas não muito calor.<br>A: Perfeito para caminhar.<br>B: Sim, vamos ao mercado.</td>
            </tr>
            <tr>
                <td>Quando chove</td>
                <td>A: Is it raining outside?<br>B: Yes, it's heavy rain.<br>A: I need an umbrella.<br>B: Be careful, the streets are wet.</td>
                <td>A: Está a chover lá fora?<br>B: Sim, é chuva forte.<br>A: Preciso de um guarda-chuva.<br>B> Tem cuidado, as ruas estão molhadas.</td>
            </tr>
            <tr>
                <td>Planeamento</td>
                <td>A: What will the weather be like tomorrow?<br>B: The forecast says it will be hot.<br>A: Then we should go to the beach.<br>B: Good idea!</td>
                <td>A: Como vai estar o tempo amanhã?<br>B: A previsão diz que vai fazer calor.<br>A> Então devíamos ir à praia.<br>B: Boa ideia!</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Previsão do Tempo</h3>

<p>Vocabulário para previsões meteorológicas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Termo</th>
                <th>Inglês</th>
                <th>Pronúncia</th>
                <th>Significado</th>
                <th>Exemplo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Previsão</td>
                <td>Forecast</td>
                <td>fórkest</td>
                <td>Previsão do tempo</td>
                <td>The weather forecast</td>
            </tr>
            <tr>
                <td>Probabilidade</td>
                <td>Chance</td>
                <td>tcháns</td>
                <td>Probabilidade de chuva</td>
                <td>There's a chance of rain</td>
            </tr>
            <tr>
                <td>Trovoada</td>
                <td>Thunderstorm</td>
                <td>thânderstorm</td>
                <td>Tempestade com trovões</td>
                <td>We might have a thunderstorm</td>
            </tr>
            <tr>
                <td>Nublado</td>
                <td>Cloudy</td>
                <td>klâudi</td>
                <td>Céu com nuvens</td>
                <td>It will be cloudy tomorrow</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões com Tempo</h3>

<p>Expressões idiomáticas com palavras do tempo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Expressão</th>
                <th>Significado</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Under the weather</td>
                <td>Indisposto</td>
                <td>I'm feeling under the weather today</td>
                <td>Estou a sentir-me indisposto hoje</td>
            </tr>
            <tr>
                <td>Rain or shine</td>
                <td>Chova ou faça sol</td>
                <td>We'll have the party, rain or shine</td>
                <td>Vamos fazer a festa, chova ou faça sol</td>
            </tr>
            <tr>
                <td>Break the ice</td>
                <td>Quebrar o gelo</td>
                <td>He told a joke to break the ice</td>
                <td>Ele contou uma piada para quebrar o gelo</td>
            </tr>
            <tr>
                <td>Save for a rainy day</td>
                <td>Guardar para tempos difíceis</td>
                <td>It's good to save money for a rainy day</td>
                <td>É bom guardar dinheiro para tempos difíceis</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete as Frases</h3>

<p>Pratique com estas situações:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Frase Incompleta</th>
                <th>Palavras para Usar</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>In summer, it ______ a lot in Mozambique. (chover)</td>
                <td>rains</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>The ______ shines brightly in the morning. (sol)</td>
                <td>sun</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>It is ______ today, we need jackets. (frio)</td>
                <td>cold</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
            <tr>
                <td>Look at those dark clouds, it might ______. (chover)</td>
                <td>rain</td>
                <td><input type="text" class="form-control" placeholder="Escreva a palavra"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Clima por Regiões de Moçambique</h3>

<p>Como descrever o clima nas diferentes regiões:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Região</th>
                <th>Clima em Inglês</th>
                <th>Características</th>
                <th>Temperatura Média</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Costa Norte</td>
                <td>Hot and humid</td>
                <td>Tropical climate with heavy rainfall</td>
                <td>25-30°C</td>
            </tr>
            <tr>
                <td>Costa Centro</td>
                <td>Warm and humid</td>
                <td>Moderate temperatures, good for beaches</td>
                <td>22-28°C</td>
            </tr>
            <tr>
                <td>Costa Sul</td>
                <td>Hot and dry</td>
                <td>Less rainfall, warmer temperatures</td>
                <td>24-32°C</td>
            </tr>
            <tr>
                <td>Interior</td>
                <td>Seasonal variation</td>
                <td>Hot summers, cooler winters</td>
                <td>18-35°C</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Lembre-se que em inglês usamos "it" para falar sobre o tempo: "It is raining", "It is sunny", "It is cold". Não dizemos "the weather is raining".</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escreva um pequeno texto sobre o tempo na sua região esta semana. Descreva como está hoje, como esteve ontem e como acha que vai estar amanhã. Use pelo menos 5 palavras novas que aprendeu hoje.</p>
</div>

<p>Na próxima aula, teremos a tarefa final do módulo de vocabulário adicional para praticar tudo sobre animais, transporte e tempo.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 27, '2025-10-05 16:50:47'),
  ('ingles-basico', 40, 'Tarefas - Vocabulário Adicional', $mig$Nesta aula de tarefas, vamos testar todo o vocabulário adicional que aprendemos sobre animais, transporte e tempo em inglês.$mig$, 'assignment', $mig$<h2>Tarefas - Vocabulário Adicional</h2>

<p>Nesta aula de tarefas, vamos testar todo o vocabulário adicional que aprendemos sobre animais, transporte e tempo em inglês.</p>

<h3>Exercício 1: Animais</h3>

<p>Selecione o nome correto dos animais:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Como se diz "cachorro" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) Dog</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) Cat</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) Bird</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Qual animal nada no oceano e é muito grande?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) Elephant</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) Whale</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) Giraffe</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Transporte</h3>

<p>Complete com o vocabulário correto de transporte:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>3. Como se diz "chapa" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) Minibus</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) Car</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) Bicycle</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>4. Qual verbo usamos para "conduzir um carro"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) To ride</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) To drive</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) To walk</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Tempo e Clima</h3>

<p>Escolha a palavra correta para descrever o tempo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>5. Como se diz "está a chover" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) It is sunny</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) It is raining</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) It is windy</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>6. Qual é a estação mais quente em Moçambique?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) Winter</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) Summer</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) Autumn</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Tradução</h3>

<p>Escolha a tradução correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>7. "I take the minibus to work" significa:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) Eu vou de chapa para o trabalho</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) Eu conduzo para o trabalho</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) Eu vou a pé para o trabalho</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. "It is very hot today" significa:</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) Está muito frio hoje</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) Está muito calor hoje</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) Está a chover hoje</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Pronúncia</h3>

<p>Selecione a pronúncia correta:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>9. Como se pronuncia "whale"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) ruêil</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B> uêil</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) uále</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. Como se pronuncia "raining"?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) rêining</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) râining</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) réining</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Identificação</h3>

<p>Marque as opções corretas para cada categoria:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções (pode marcar mais de uma)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>11. Quais destes são animais domésticos?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) Dog</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) Cat</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) Lion</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q11" id="q11d" value="d">
                        <label class="form-check-label" for="q11d">D) Fish</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. Quais destes são transportes públicos?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) Minibus</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) Bus</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) Car</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="q12" id="q12d" value="d">
                        <label class="form-check-label" for="q12d">D) Train</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 7: Escrita</h3>

<p>Complete as frases escrevendo as palavras em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Frase em Português</th>
                <th>Sua Tradução em Inglês</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Eu tenho um gato e um cachorro.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
            </tr>
            <tr>
                <td>Eu vou de chapa para a escola.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
            </tr>
            <tr>
                <td>Hoje está muito calor.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
            </tr>
            <tr>
                <td>Os elefantes são animais grandes.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a tradução"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 8: Diálogo</h3>

<p>Complete este diálogo sobre os temas que aprendemos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Sua Compleção</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: How do you get to school?<br>
                    B: I ______ the ______.<br>
                    A: What's your favorite animal?<br>
                    B: I like ______ because they are ______.<br>
                    A: How's the weather today?<br>
                    B: It's ______ and ______.</td>
                <td><textarea class="form-control" rows="4" placeholder="Complete o diálogo em inglês"></textarea></td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-success">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'b',
        q3: 'a',
        q4: 'b',
        q5: 'b',
        q6: 'b',
        q7: 'a',
        q8: 'b',
        q9: 'a',
        q10: 'a',
        q11: ['a', 'b', 'd'],
        q12: ['a', 'b', 'd']
    };

    const correctAnswers = {
        q1: 'Dog',
        q2: 'Whale',
        q3: 'Minibus',
        q4: 'To drive',
        q5: 'It is raining',
        q6: 'Summer',
        q7: 'Eu vou de chapa para o trabalho',
        q8: 'Está muito calor hoje',
        q9: 'ruêil',
        q10: 'rêining',
        q11: 'Dog, Cat, Fish',
        q12: 'Minibus, Bus, Train'
    };

    let score = 0;
    const totalQuestions = 12;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    if (questionName === 'q11' || questionName === 'q12') {
        // For checkboxes
        const checkboxes = document.querySelectorAll(`input[name="${questionName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    } else {
        // For radio buttons
        const selected = document.querySelector(`input[name="${questionName}"]:checked`);
        return selected ? selected.value : null;
    }
}

function checkAnswer(userAnswer, correctAnswer) {
    if (Array.isArray(correctAnswer)) {
        // For multiple choice questions
        if (!userAnswer || userAnswer.length !== correctAnswer.length) return false;
        return userAnswer.every(answer => correctAnswer.includes(answer)) && 
               correctAnswer.every(answer => userAnswer.includes(answer));
    } else {
        // For single choice questions
        return userAnswer === correctAnswer;
    }
}

function formatUserAnswer(userAnswer, questionName) {
    if (Array.isArray(userAnswer)) {
        return userAnswer.length > 0 ? userAnswer.join(', ') : 'Nenhuma selecionada';
    }
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'Dog', b: 'Cat', c: 'Bird' },
        q2: { a: 'Elephant', b: 'Whale', c: 'Giraffe' },
        q3: { a: 'Minibus', b: 'Car', c: 'Bicycle' },
        q4: { a: 'To ride', b: 'To drive', c: 'To walk' },
        q5: { a: 'It is sunny', b: 'It is raining', c: 'It is windy' },
        q6: { a: 'Winter', b: 'Summer', c: 'Autumn' },
        q7: { a: 'Eu vou de chapa para o trabalho', b: 'Eu conduzo para o trabalho', c: 'Eu vou a pé para o trabalho' },
        q8: { a: 'Está muito frio hoje', b: 'Está muito calor hoje', c: 'Está a chover hoje' },
        q9: { a: 'ruêil', b: 'uêil', c: 'uále' },
        q10: { a: 'rêining', b: 'râining', c: 'réining' },
        q11: { a: 'Dog', b: 'Cat', c: 'Lion', d: 'Fish' },
        q12: { a: 'Minibus', b: 'Bus', c: 'Car', d: 'Train' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você domina o vocabulário adicional em inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando!';
    if (percentage >= 50) return 'Bom! Revise as aulas anteriores.';
    return 'Precisa de mais prática. Recomendo revisar as aulas 25, 26 e 27.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica:</strong> Se você não atingiu pelo menos 70% de acertos, revise as aulas 25, 26 e 27 antes de prosseguir para o próximo módulo.</p>
</div>

<p>Parabéns por completar o Módulo 7! Na próxima aula, começaremos o Módulo 8: Prática de Conversação, onde vamos aprender diálogos simples em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 28, '2025-10-05 16:55:05'),
  ('ingles-basico', 41, 'Diálogos Simples', $mig$Nesta aula vamos praticar diálogos simples que você pode usar no dia a dia. Vamos focar em situações reais que acontecem aqui em Moçambique.$mig$, 'text', $mig$<h2>Diálogos Simples</h2>

<p>Bem-vindo ao Módulo 8: Prática de Conversação! Nesta aula vamos praticar diálogos simples que você pode usar no dia a dia. Vamos focar em situações reais que acontecem aqui em Moçambique.</p>

<h3>Diálogo 1: Cumprimentos no Bairro</h3>

<p>Encontrando um vizinho na rua:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>João</td>
                <td>Good morning, Dona Maria! How are you?</td>
                <td>gud mórning, dôna mariá! râu ár iu?</td>
                <td>Bom dia, Dona Maria! Como está?</td>
            </tr>
            <tr>
                <td>Dona Maria</td>
                <td>Good morning, João! I'm fine, thank you. And you?</td>
                <td>gud mórning, juão! áim fáin, thénk iu. énd iu?</td>
                <td>Bom dia, João! Estou bem, obrigada. E você?</td>
            </tr>
            <tr>
                <td>João</td>
                <td>I'm well, thanks. Where are you going?</td>
                <td>áim uél, thénks. ruêr ár iu gôuing?</td>
                <td>Estou bem, obrigado. Para onde vai?</td>
            </tr>
            <tr>
                <td>Dona Maria</td>
                <td>I'm going to the market. I need to buy food.</td>
                <td>áim gôuing tu thê márket. ái níd tu bái fúd.</td>
                <td>Vou ao mercado. Preciso comprar comida.</td>
            </tr>
            <tr>
                <td>João</td>
                <td>Okay, have a good day! See you later.</td>
                <td>ôukêi, hév êi gud dêi! sí iu lêiter.</td>
                <td>Está bem, tenha um bom dia! Até mais tarde.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo 2: Na Loja do Bairro</h3>

<p>Comprando na vendinha:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Cliente</td>
                <td>Good afternoon! Do you have bread?</td>
                <td>gud áfternun! du iu hév bréd?</td>
                <td>Boa tarde! Tem pão?</td>
            </tr>
            <tr>
                <td>Vendedor</td>
                <td>Yes, we have bread. How many do you want?</td>
                <td>iés, uí hév bréd. râu méni du iu uânt?</td>
                <td>Sim, temos pão. Quantos quer?</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>I want two breads, please. How much is it?</td>
                <td>ái uânt tú bréds, plíz. râu mâtch iz ít?</td>
                <td>Quero dois pães, por favor. Quanto custa?</td>
            </tr>
            <tr>
                <td>Vendedor</td>
                <td>It's ten meticais for two breads.</td>
                <td>íts ten metikáis for tú bréds.</td>
                <td>São dez meticais por dois pães.</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>Here you are. Thank you!</td>
                <td>rír iu ár. thénk iu!</td>
                <td>Aqui está. Obrigado!</td>
            </tr>
            <tr>
                <td>Vendedor</td>
                <td>Thank you! Come back again!</td>
                <td>thénk iu! kâm bék agên!</td>
                <td>Obrigado! Volte sempre!</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo 3: Na Paragem da Chapa</h3>

<p>Perguntando sobre o transporte:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Passageiro</td>
                <td>Excuse me, does this minibus go to Baixa?</td>
                <td>ekskiús mi, dâz thís mínibâs gôu tu báisha?</td>
                <td>Com licença, esta chapa vai para a Baixa?</td>
            </tr>
            <tr>
                <td>Cobrador</td>
                <td>Yes, it goes to Baixa. Get in, please.</td>
                <td>iés, ít gôus tu báisha. guét in, plíz.</td>
                <td>Sim, vai para a Baixa. Entre, por favor.</td>
            </tr>
            <tr>
                <td>Passageiro</td>
                <td>How much is the fare to Baixa?</td>
                <td>râu mâtch iz thê fêr tu báisha?</td>
                <td>Quanto custa a passagem para a Baixa?</td>
            </tr>
            <tr>
                <td>Cobrador</td>
                <td>It's fifteen meticais. Do you have change?</td>
                <td>íts fíftin metikáis. du iu hév tchéindj?</td>
                <td>São quinze meticais. Tem troco?</td>
            </tr>
            <tr>
                <td>Passageiro</td>
                <td>Yes, I have change. Here you are.</td>
                <td>iés, ái hév tchéindj. rír iu ár.</td>
                <td>Sim, tenho troco. Aqui está.</td>
            </tr>
            <tr>
                <td>Cobrador</td>
                <td>Thank you. We leave in five minutes.</td>
                <td>thénk iu. uí lív in fáiv mínits.</td>
                <td>Obrigado. Partimos em cinco minutos.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo 4: Na Farmácia</h3>

<p>Procurando remédio:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Cliente</td>
                <td>Good morning. I need medicine for headache.</td>
                <td>gud mórning. ái níd médsin for hédêik.</td>
                <td>Bom dia. Preciso de remédio para dor de cabeça.</td>
            </tr>
            <tr>
                <td>Farmacêutico</td>
                <td>Do you have a prescription?</td>
                <td>du iu hév êi priscrípion?</td>
                <td>Tem receita médica?</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>No, I don't have a prescription.</td>
                <td>nôu, ái dôunt hév êi priscrípion.</td>
                <td>Não, não tenho receita.</td>
            </tr>
            <tr>
                <td>Farmacêutico</td>
                <td>You can take this medicine. It's good for headache.</td>
                <td>iu kén têik thís médsin. íts gud for hédêik.</td>
                <td>Pode tomar este remédio. É bom para dor de cabeça.</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>How much is it? And how do I take it?</td>
                <td>râu mâtch iz ít? énd râu du ái têik ít?</td>
                <td>Quanto custa? E como tomo?</td>
            </tr>
            <tr>
                <td>Farmacêutico</td>
                <td>It's fifty meticais. Take one pill with water.</td>
                <td>íts fífti metikáis. têik uân pil uîth uóter.</td>
                <td>São cinquenta meticais. Tome um comprimido com água.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo 5: Conversa entre Amigos</h3>

<p>Encontrando um amigo na rua:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ana</td>
                <td>Hey, Carlos! Long time no see!</td>
                <td>rêi, kárlos! lóng táim nou sí!</td>
                <td>Ei, Carlos! Há quanto tempo!</td>
            </tr>
            <tr>
                <td>Carlos</td>
                <td>Ana! How are you? What are you doing here?</td>
                <td>aná! râu ár iu? ruât ár iu dúing rír?</td>
                <td>Ana! Como estás? O que estás a fazer aqui?</td>
            </tr>
            <tr>
                <td>Ana</td>
                <td>I'm visiting my aunt. She lives near here.</td>
                <td>áim víziting mai ant. chí lívs nír rír.</td>
                <td>Estou a visitar minha tia. Ela mora perto daqui.</td>
            </tr>
            <tr>
                <td>Carlos</td>
                <td>That's nice! How is your family?</td>
                <td>théts náis! râu iz ior fémili?</td>
                <td>Que bom! Como está tua família?</td>
            </tr>
            <tr>
                <td>Ana</td>
                <td>They are all fine, thank you. And your family?</td>
                <td>thêi ár ôl fáin, thénk iu. énd ior fémili?</td>
                <td>Estão todos bem, obrigada. E a tua família?</td>
            </tr>
            <tr>
                <td>Carlos</td>
                <td>They are good too. Well, I need to go now.</td>
                <td>thêi ár gud tú. uél, ái níd tu gôu nâu.</td>
                <td>Também estão bem. Bem, preciso ir agora.</td>
            </tr>
            <tr>
                <td>Ana</td>
                <td>Okay, see you later! Take care!</td>
                <td>ôukêi, sí iu lêiter! têik kêr!</td>
                <td>Está bem, até depois! Cuida-te!</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogo 6: No Mercado</h3>

<p>Comprando legumes e frutas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Personagem</th>
                <th>Diálogo em Inglês</th>
                <th>Pronúncia</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Cliente</td>
                <td>Good morning. How much are the tomatoes?</td>
                <td>gud mórning. râu mâtch ár thê tométous?</td>
                <td>Bom dia. Quanto custam os tomates?</td>
            </tr>
            <tr>
                <td>Vendedora</td>
                <td>They are twenty meticais per kilo.</td>
                <td>thêi ár tuênti metikáis per kílou.</td>
                <td>São vinte meticais o quilo.</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>Can I have half a kilo, please?</td>
                <td>kén ái hév háf êi kílou, plíz?</td>
                <td>Pode me dar meio quilo, por favor?</td>
            </tr>
            <tr>
                <td>Vendedora</td>
                <td>Of course. Do you want anything else?</td>
                <td>ov kôrs. du iu uânt énithing éls?</td>
                <td>Claro. Quer mais alguma coisa?</td>
            </tr>
            <tr>
                <td>Cliente</td>
                <td>Yes, I want onions and potatoes too.</td>
                <td>iés, ái uânt ânions and potétous tú.</td>
                <td>Sim, quero cebolas e batatas também.</td>
            </tr>
            <tr>
                <td>Vendedora</td>
                <td>Okay, wait a moment. I prepare everything.</td>
                <td>ôukêi, uêit êi môument. ái pripêr évrithing.</td>
                <td>Está bem, espere um momento. Eu preparo tudo.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete o Diálogo</h3>

<p>Complete este diálogo no hospital:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Personagem</th>
                <th>Diálogo Incompleto</th>
                <th>Sua Resposta</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Paciente</td>
                <td>Good morning. I need to see a doctor.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a continuação"></td>
            </tr>
            <tr>
                <td>Recepcionista</td>
                <td>Do you have an appointment?</td>
                <td><input type="text" class="form-control" placeholder="Escreva a resposta"></td>
            </tr>
            <tr>
                <td>Paciente</td>
                <td>No, I don't have an appointment.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a continuação"></td>
            </tr>
            <tr>
                <td>Recepcionista</td>
                <td>Please wait here. The doctor will see you soon.</td>
                <td><input type="text" class="form-control" placeholder="Escreva a resposta"></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Dicas para Diálogos</h3>

<p>Conselhos para ter conversas melhores em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Dica</th>
                <th>Exemplo</th>
                <th>Porque é Importante</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Fale devagar</td>
                <td>"Good... morning... how... are... you?"</td>
                <td>Dá tempo para pensar e pronunciar bem</td>
            </tr>
            <tr>
                <td>Use palavras simples</td>
                <td>"I need food" em vez de "I require sustenance"</td>
                <td>É mais fácil de entender e falar</td>
            </tr>
            <tr>
                <td>Repita se necessário</td>
                <td>"Sorry, can you repeat that?"</td>
                <td>Melhor entender do que fingir que entendeu</td>
            </tr>
            <tr>
                <td>Use gestos</td>
                <td>Apontar, mostrar números com dedos</td>
                <td>Ajuda na comunicação quando faltam palavras</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica de Pronúncia:</strong> Pratique os diálogos em voz alta. Grave a sua voz e ouça para melhorar a pronúncia. Não tenha medo de errar - errar é parte da aprendizagem!</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escolha dois diálogos desta aula e pratique com um amigo ou familiar. Se não tiver com quem praticar, grave a sua voz fazendo os dois papéis de cada diálogo.</p>
</div>

<p>Na próxima aula, vamos aprender a fazer e responder perguntas mais complexas em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 29, '2025-10-05 17:00:13'),
  ('ingles-basico', 42, 'Perguntas e Respostas Mais Complexas', $mig$Hoje vamos aprender a fazer e responder perguntas que precisam de respostas mais completas, não só &quot;sim&quot; ou &quot;não&quot;.$mig$, 'text', $mig$<h2>Perguntas e Respostas Mais Complexas</h2>

<p>Bem-vindo à aula sobre perguntas e respostas mais complexas! Hoje vamos aprender a fazer e responder perguntas que precisam de respostas mais completas, não só "sim" ou "não".</p>

<h3>Perguntas com "Why" (Porquê) e Respostas com "Because" (Porque)</h3>

<p>Quando alguém pergunta "porquê", precisamos dar uma explicação:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Simples</th>
                <th>Resposta Completa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Why are you learning English?</td>
                <td>Because I need it</td>
                <td>Because I need it for my job and to travel</td>
                <td>Porque preciso para o meu trabalho e para viajar</td>
            </tr>
            <tr>
                <td>Why do you like music?</td>
                <td>Because it's nice</td>
                <td>Because it makes me happy and helps me relax</td>
                <td>Porque me faz feliz e me ajuda a relaxar</td>
            </tr>
            <tr>
                <td>Why did you come to Maputo?</td>
                <td>Because of work</td>
                <td>Because I found a good job opportunity here</td>
                <td>Porque encontrei uma boa oportunidade de trabalho aqui</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas sobre Opiniões</h3>

<p>Perguntas que pedem a nossa opinião pessoal:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Básica</th>
                <th>Resposta Desenvolvida</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What do you think about this?</td>
                <td>It's good</td>
                <td>I think it's a good idea because it can help many people</td>
                <td>Acho que é uma boa ideia porque pode ajudar muitas pessoas</td>
            </tr>
            <tr>
                <td>How do you feel about the weather today?</td>
                <td>It's nice</td>
                <td>I like it because it's not too hot and there's a nice breeze</td>
                <td>Gosto porque não está muito calor e há uma brisa agradável</td>
            </tr>
            <tr>
                <td>What's your opinion on learning languages?</td>
                <td>It's important</td>
                <td>I believe it's very important for communication and understanding other cultures</td>
                <td>Acredito que é muito importante para comunicação e entender outras culturas</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas sobre Experiências</h3>

<p>Perguntas sobre coisas que já vivemos:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Curta</th>
                <th>Resposta Completa</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Have you ever been to Inhambane?</td>
                <td>Yes, I have</td>
                <td>Yes, I visited last year and I loved the beaches</td>
                <td>Sim, visitei no ano passado e adorei as praias</td>
            </tr>
            <tr>
                <td>Have you tried Mozambican food?</td>
                <td>Yes, of course</td>
                <td>Yes, I love matapa and frango à zambeziana</td>
                <td>Sim, adoro matapa e frango à zambeziana</td>
            </tr>
            <tr>
                <td>Did you enjoy the festival?</td>
                <td>Yes, it was great</td>
                <td>Yes, I really enjoyed the music and dancing</td>
                <td>Sim, gostei muito da música e da dança</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas sobre Planos Futuros</h3>

<p>Perguntas sobre o que vamos fazer:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Imediata</th>
                <th>Resposta com Detalhes</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What are you doing this weekend?</td>
                <td>Nothing special</td>
                <td>I'm planning to visit my family and maybe go to the market</td>
                <td>Estou a planear visitar minha família e talvez ir ao mercado</td>
            </tr>
            <tr>
                <td>What are your plans for the holiday?</td>
                <td>I'll rest</td>
                <td>I'm going to spend time with my family and we might go to the beach</td>
                <td>Vou passar tempo com minha família e talvez vamos à praia</td>
            </tr>
            <tr>
                <td>Where do you see yourself in 5 years?</td>
                <td>I don't know</td>
                <td>I hope to have a better job and maybe start a family</td>
                <td>Espero ter um trabalho melhor e talvez começar uma família</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas com "How" (Como) - Respostas Descritivas</h3>

<p>Perguntas que precisam de descrições detalhadas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Curta</th>
                <th>Resposta Descritiva</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>How was your day?</td>
                <td>It was good</td>
                <td>It was quite busy at work, but I finished all my tasks</td>
                <td>Foi bastante ocupado no trabalho, mas terminei todas as minhas tarefas</td>
            </tr>
            <tr>
                <td>How do you make matapa?</td>
                <td>With cassava leaves</td>
                <td>You cook cassava leaves with coconut milk and peanuts</td>
                <td>Cozinham-se folhas de mandioca com leite de coco e amendoins</td>
            </tr>
            <tr>
                <td>How did you learn English?</td>
                <td>I studied</td>
                <td>I studied at school and now I'm practicing with this course</td>
                <td>Estudei na escola e agora estou a praticar com este curso</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos com Perguntas Complexas</h3>

<p>Conversas com perguntas que precisam de respostas desenvolvidas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Entrevista de emprego</td>
                <td>A: Why do you want this job?<br>B: Because I have experience in this area and I believe I can help your company grow.<br>A: What are your strengths?<br>B: I'm hardworking, I learn quickly, and I work well in a team.</td>
                <td>A: Porque quer este trabalho?<br>B: Porque tenho experiência nesta área e acredito que posso ajudar sua empresa a crescer.<br>A: Quais são os seus pontos fortes?<br>B: Sou trabalhador, aprendo rápido e trabalho bem em equipa.</td>
            </tr>
            <tr>
                <td>Conversa entre amigos</td>
                <td>A: What did you think of the movie?<br>B: I really enjoyed it because the story was interesting and the acting was good.<br>A: How was your trip to Beira?<br>B: It was wonderful! The people were friendly and the food was delicious.</td>
                <td>A: O que achaste do filme?<br>B: Gostei muito porque a história era interessante e a atuação era boa.<br>A: Como foi a tua viagem à Beira?<br>B: Foi maravilhosa! As pessoas eram simpáticas e a comida estava deliciosa.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Estruturas para Respostas Completas</h3>

<p>Formas de construir respostas mais elaboradas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Estrutura</th>
                <th>Exemplo</th>
                <th>Quando Usar</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>I think... because...</td>
                <td>I think it's important because it helps us communicate</td>
                <td>Para dar opiniões com razões</td>
                <td>Acho que é importante porque nos ajuda a comunicar</td>
            </tr>
            <tr>
                <td>In my experience...</td>
                <td>In my experience, learning takes time but it's worth it</td>
                <td>Para falar sobre experiências pessoais</td>
                <td>Na minha experiência, aprender leva tempo mas vale a pena</td>
            </tr>
            <tr>
                <td>The main reason is...</td>
                <td>The main reason is that I want to improve my life</td>
                <td>Para destacar a razão principal</td>
                <td>A razão principal é que quero melhorar a minha vida</td>
            </tr>
            <tr>
                <td>On one hand... on the other hand...</td>
                <td>On one hand it's difficult, but on the other hand it's very useful</td>
                <td>Para mostrar dois lados de uma situação</td>
                <td>Por um lado é difícil, mas por outro lado é muito útil</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Desenvolva as Respostas</h3>

<p>Pratique desenvolvendo estas respostas simples:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Resposta Simples</th>
                <th>Sua Resposta Desenvolvida</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Why are you studying English?</td>
                <td>Because it's important</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva uma resposta mais completa"></textarea></td>
            </tr>
            <tr>
                <td>What do you like about Mozambique?</td>
                <td>The people and food</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva uma resposta mais completa"></textarea></td>
            </tr>
            <tr>
                <td>How do you spend your free time?</td>
                <td>I watch TV and rest</td>
                <td><textarea class="form-control" rows="2" placeholder="Escreva uma resposta mais completa"></textarea></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Perguntas para Conversas Profundas</h3>

<p>Perguntas que geram conversas mais significativas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Objetivo</th>
                <th>Exemplo de Resposta</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>What makes you happy?</td>
                <td>Conhecer valores pessoais</td>
                <td>Spending time with my family and helping others makes me happy</td>
                <td>Passar tempo com minha família e ajudar outros faz-me feliz</td>
            </tr>
            <tr>
                <td>What have you learned recently?</td>
                <td>Partilhar crescimento</td>
                <td>I've learned that patience is important when learning new things</td>
                <td>Aprendi que a paciência é importante quando aprendemos coisas novas</td>
            </tr>
            <tr>
                <td>What challenges have you overcome?</td>
                <td>Partilhar conquistas</td>
                <td>I overcame my fear of speaking English by practicing every day</td>
                <td>Superei o meu medo de falar inglês praticando todos os dias</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Dicas para Melhores Respostas</h3>

<p>Técnicas para melhorar suas respostas em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Dica</th>
                <th>Exemplo Ruim</th>
                <th>Exemplo Bom</th>
                <th>Porquê</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Dar razões</td>
                <td>I like it</td>
                <td>I like it because it's useful and interesting</td>
                <td>Mostra que pensaste na resposta</td>
            </tr>
            <tr>
                <td>Usar exemplos</td>
                <td>It's difficult</td>
                <td>It's difficult, for example when I try to understand fast speakers</td>
                <td>Torna a resposta mais clara</td>
            </tr>
            <tr>
                <td>Falar de sentimentos</td>
                <td>I went there</td>
                <td>I went there and I felt very happy to see my family</td>
                <td>Torna a resposta mais pessoal</td>
            </tr>
            <tr>
                <td>Mencionar detalhes</td>
                <td>I study English</td>
                <td>I study English for 30 minutes every day after work</td>
                <td>Dá mais informação</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> Quando não sabes uma palavra em inglês, tenta explicar com outras palavras. Por exemplo, se não sabes "library", podes dizer "the place where we borrow books".</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Escolhe 3 perguntas desta aula e escreve respostas completas para cada uma. Grava a tua voz a fazer as perguntas e a responder, depois ouve para praticar a pronúncia.</p>
</div>

<p>Na próxima aula, vamos praticar conversação com diálogos mais longos e situações reais.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 30, '2025-10-05 17:04:26'),
  ('ingles-basico', 43, 'Prática de Conversação', $mig$Hoje vamos pôr em prática tudo o que aprendemos até agora, focando em diálogos reais e situações do dia a dia.$mig$, 'text', $mig$<h2>Prática de Conversação</h2>

<p>Bem-vindo à aula de prática de conversação! Hoje vamos pôr em prática tudo o que aprendemos até agora, focando em diálogos reais e situações do dia a dia.</p>

<h3>Diálogos de Apresentação</h3>

<p>Vamos praticar como nos apresentar em inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered table-striped">
        <thead class="table-dark">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Dicas</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Primeiro encontro</td>
                <td>A: Hello! I'm Maria. What's your name?<br>B: Hi Maria! I'm João. Nice to meet you.<br>A: Nice to meet you too. Where are you from?<br>B: I'm from Maputo. And you?<br>A: I'm from Beira. What do you do?</td>
                <td>A: Olá! Eu sou a Maria. Qual é o teu nome?<br>B: Oi Maria! Eu sou o João. Prazer em conhecer-te.<br>A: Prazer em conhecer-te também. De onde és?<br>B: Eu sou de Maputo. E tu?<br>A: Eu sou da Beira. O que é que fazes?</td>
                <td>Use "I'm" para se apresentar. Pergunte "What do you do?" para saber a profissão.</td>
            </tr>
            <tr>
                <td>Apresentação formal</td>
                <td>A: Good morning. My name is Ana Silva.<br>B: Good morning, Ms. Silva. I'm Carlos Mendes.<br>A: Nice to meet you, Mr. Mendes.<br>B: Please, call me Carlos.<br>A: Okay, Carlos. I'm Ana.</td>
                <td>A: Bom dia. O meu nome é Ana Silva.<br>B: Bom dia, Senhora Silva. Eu sou Carlos Mendes.<br>A: Prazer em conhecê-lo, Senhor Mendes.<br>B: Por favor, chame-me Carlos.<br>A: Ok, Carlos. Eu sou a Ana.</td>
                <td>Em situações formais, use "Mr." para homens e "Ms." para mulheres.</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos no Mercado</h3>

<p>Prática de conversas enquanto fazemos compras:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Vocabulário Útil</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Comprando frutas</td>
                <td>A: How much are the bananas?<br>B: They're 50 meticais per kilo.<br>A: Can I have two kilos, please?<br>B: Of course. Anything else?<br>A: No, that's all. Thank you.</td>
                <td>A: Quanto custam as bananas?<br>B: São 50 meticais o quilo.<br>A: Posso levar dois quilos, por favor?<br>B: Claro. Mais alguma coisa?<br>A: Não, é tudo. Obrigado.</td>
                <td>How much? (Quanto?), per kilo (por quilo), anything else? (mais alguma coisa?)</td>
            </tr>
            <tr>
                <td>Negociando preço</td>
                <td>A: This is too expensive. Can you lower the price?<br>B: I can give you for 200 meticais.<br>A: How about 150?<br>B: Okay, for you 150.<br>A: Thank you!</td>
                <td>A: Isto é muito caro. Pode baixar o preço?<br>B: Posso dar por 200 meticais.<br>A: Que tal 150?<br>B: Ok, para si 150.<br>A: Obrigado!</td>
                <td>Too expensive (muito caro), lower the price (baixar o preço), how about...? (que tal...?)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos no Transporte</h3>

<p>Conversas enquanto usamos transporte público:</p>

<div class="table-responsive">
    <table class="table table-bordered table-hover">
        <thead class="table-info">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Expressões Importantes</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pegando chapa</td>
                <td>A: Does this minibus go to Baixa?<br>B: Yes, it does. Get in.<br>A: How much is the fare?<br>B: It's 15 meticais.<br>A: Here you are. Thank you.</td>
                <td>A: Esta chapa vai para a Baixa?<br>B: Sim, vai. Entra.<br>A: Quanto custa a passagem?<br>B: São 15 meticais.<br>A: Toma. Obrigado.</td>
                <td>Does...go to...? (Vai para...?), fare (passagem), Here you are (Toma/Aqui tem)</td>
            </tr>
            <tr>
                <td>Pedindo direções</td>
                <td>A: Excuse me, where is the train station?<br>B: It's straight ahead, then turn left.<br>A: How far is it?<br>B: About 10 minutes walking.<br>A: Thank you very much!</td>
                <td>A: Com licença, onde é a estação do comboio?<br>B: É em frente, depois vira à esquerda.<br>A: Fica longe?<br>B: Uns 10 minutos a pé.<br>A: Muito obrigado!</td>
                <td>Excuse me (Com licença), straight ahead (em frente), turn left (vira à esquerda)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos Sociais</h3>

<p>Conversas informais com amigos e conhecidos:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Gírias Úteis</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Encontro casual</td>
                <td>A: Hey! Long time no see!<br>B: Hi! How have you been?<br>A: I've been good. How about you?<br>B: Not bad. Just busy with work.<br>A: Same here!</td>
                <td>A: Ei! Há quanto tempo!<br>B: Oi! Como tens estado?<br>A: Tenho estado bem. E tu?<br>B: Nada mal. Só ocupado com trabalho.<br>A: Eu também!</td>
                <td>Long time no see (Há quanto tempo!), How have you been? (Como tens estado?), Same here (Eu também)</td>
            </tr>
            <tr>
                <td>Fazendo planos</td>
                <td>A: What are you doing this weekend?<br>B: Nothing special. Why?<br>A: Do you want to go to the beach?<br>B: That sounds great! What time?<br>A: How about Saturday morning?</td>
                <td>A: O que vais fazer este fim de semana?<br>B: Nada de especial. Porquê?<br>A: Queres ir à praia?<br>B> Isso parece ótimo! A que horas?<br>A: Que tal sábado de manhã?</td>
                <td>That sounds great (Isso parece ótimo), How about...? (Que tal...?), weekend (fim de semana)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Diálogos por Telefone</h3>

<p>Prática de conversas telefônicas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Situação</th>
                <th>Diálogo</th>
                <th>Tradução</th>
                <th>Expressões Telefónicas</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ligação pessoal</td>
                <td>A: Hello?<br>B: Hi, may I speak to Maria?<br>A: Speaking.<br>B: Hi Maria, it's João.<br>A: Oh, hi João! How are you?</td>
                <td>A: Estou?<br>B: Oi, posso falar com a Maria?<br>A: Sou eu.<br>B: Oi Maria, é o João.<br>A: Ah, oi João! Como estás?</td>
                <td>May I speak to...? (Posso falar com...?), Speaking (Sou eu), It's... (É o/a...)</td>
            </tr>
            <tr>
                <td>Deixando recado</td>
                <td>A: Hello, can I speak to Mr. Silva?<br>B: I'm sorry, he's not here.<br>A: Can I leave a message?<br>B: Of course.<br>A: Please tell him Carlos called.</td>
                <td>A: Olá, posso falar com o Senhor Silva?<br>B: Lamento, ele não está.<br>A: Posso deixar um recado?<br>B: Claro.<br>A: Por favor, diga-lhe que o Carlos ligou.</td>
                <td>Leave a message (deixar um recado), ...called (...ligou), I'm sorry (Lamento)</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício: Complete os Diálogos</h3>

<p>Complete estes diálogos com as palavras corretas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Diálogo Incompleto</th>
                <th>Palavras para Usar</th>
                <th>Seu Diálogo Completo</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>A: ______ me, where is the market?<br>B: It's ______ ahead, then turn right.<br>A: Thank you ______ much!<br>B: You're ______.</td>
                <td>Excuse, straight, very, welcome</td>
                <td><textarea class="form-control" rows="3" placeholder="Escreva o diálogo completo"></textarea></td>
            </tr>
            <tr>
                <td>A: How ______ is this shirt?<br>B: It's 300 ______.<br>A: That's too ______. Can you ______ the price?<br>B: Okay, 250 for you.</td>
                <td>much, meticais, expensive, lower</td>
                <td><textarea class="form-control" rows="3" placeholder="Escreva o diálogo completo"></textarea></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Role-Play: Pratique Estas Situações</h3>

<p>Pratique falando nestas situações (pode gravar a sua voz):</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Situação</th>
                <th>Seu Papel</th>
                <th>O que Dizer</th>
                <th>Grave sua Voz</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>No restaurante</td>
                <td>Cliente</td>
                <td>Pedir o menu, perguntar sobre pratos, fazer pedido, pedir conta</td>
                <td><button class="btn btn-sm btn-outline-primary">Gravar</button></td>
            </tr>
            <tr>
                <td>Na loja</td>
                <td>Comprador</td>
                <td>Perguntar preços, pedir para ver produtos, negociar, agradecer</td>
                <td><button class="btn btn-sm btn-outline-primary">Gravar</button></td>
            </tr>
            <tr>
                <td>Conhecendo alguém novo</td>
                <td>Você mesmo</td>
                <td>Apresentar-se, perguntar nome, origem, profissão, despedir-se</td>
                <td><button class="btn btn-sm btn-outline-primary">Gravar</button></td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Dicas para Melhorar a Conversação</h3>

<p>Conselhos práticos para falar melhor inglês:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Dica</th>
                <th>Como Fazer</th>
                <th>Exemplo</th>
                <th>Benefício</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pratique todos os dias</td>
                <td>Fale sozinho em inglês por 5 minutos por dia</td>
                <td>Descreva o que está a fazer: "I am cooking dinner"</td>
                <td>Aumenta confiança e fluência</td>
            </tr>
            <tr>
                <td>Use frases simples</td>
                <td>Comece com estruturas básicas SVO</td>
                <td>"I like coffee", "She works here"</td>
                <td>Comunicação mais clara</td>
            </tr>
            <tr>
                <td>Não tenha medo de errar</td>
                <td>Errar é normal quando se está a aprender</td>
                <td>Diga "I go" em vez de "I went" - está ok!</td>
                <td>Permite praticar mais</td>
            </tr>
            <tr>
                <td>Ouça e repita</td>
                <td>Repita frases de filmes ou músicas</td>
                <td>Repita "How are you?" com a pronúncia correta</td>
                <td>Melhora pronúncia</td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Expressões Úteis para Conversação</h3>

<p>Frases que ajudam a manter a conversa fluindo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Expressão</th>
                <th>Uso</th>
                <th>Exemplo</th>
                <th>Tradução</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Really?</td>
                <td>Mostrar interesse</td>
                <td>A: I have three brothers. B: Really?</td>
                <td>A sério?</td>
            </tr>
            <tr>
                <td>I see</td>
                <td>Mostrar que entendeu</td>
                <td>A: I work as a teacher. B: I see.</td>
                <td>Entendo</td>
            </tr>
            <tr>
                <td>That's interesting</td>
                <td>Mostrar que achou interessante</td>
                <td>A: I lived in Brazil for two years. B: That's interesting!</td>
                <td>Isso é interessante</td>
            </tr>
            <tr>
                <td>What about you?</td>
                <td>Devolver a pergunta</td>
                <td>A: I like music. What about you?</td>
                <td>E tu?</td>
            </tr>
        </tbody>
    </table>
</div>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Importante:</strong> A prática regular é a chave para melhorar a conversação. Tente falar inglês por pelo menos 10 minutos todos os dias, mesmo que seja sozinho!</p>
</div>

<div>
    <p><i class="fas fa-home text-primary"></i> <strong>Tarefa de Casa:</strong> Grave três diálogos curtos (30 segundos cada) sobre: 1) Compras no mercado, 2) Pedindo direções, 3) Apresentando-se a alguém novo. Ouça as gravações e identifique áreas para melhorar.</p>
</div>

<p>Na próxima aula, teremos a tarefa final do módulo de prática de conversação para testar todas as suas habilidades de comunicação.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 31, '2025-10-05 17:10:12'),
  ('ingles-basico', 44, 'Tarefas - Prática de Conversação', $mig$Vamos testar tudo que aprendemos através de exercícios práticos de conversação. Esta aula vai ajudar você a consolidar todo o conhecimento adquirido.$mig$, 'assignment', $mig$<h2>Tarefas - Prática de Conversação</h2>

<p>Nesta aula final do curso, vamos testar sua habilidade de usar o inglês em situações de conversação através de exercícios de múltipla escolha.</p>

<h3>Exercício 1: Cumprimentos e Despedidas</h3>

<p>Escolha a opção mais adequada para cada situação:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1. Você encontra um amigo às 9h da manhã. O que você diz?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1a" value="a">
                        <label class="form-check-label" for="q1a">A) Good morning</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1b" value="b">
                        <label class="form-check-label" for="q1b">B) Good evening</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q1" id="q1c" value="c">
                        <label class="form-check-label" for="q1c">C) Good night</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>2. Alguém diz "Nice to meet you". Qual a resposta correta?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2a" value="a">
                        <label class="form-check-label" for="q2a">A) Nice to meet you too</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2b" value="b">
                        <label class="form-check-label" for="q2b">B) Thank you</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q2" id="q2c" value="c">
                        <label class="form-check-label" for="q2c">C) You're welcome</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 2: Perguntas Pessoais</h3>

<p>Complete as perguntas de conversação:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-warning">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>3. Como se pergunta "De onde você é?" em inglês?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3a" value="a">
                        <label class="form-check-label" for="q3a">A) Where are you from?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3b" value="b">
                        <label class="form-check-label" for="q3b">B) Where you from?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q3" id="q3c" value="c">
                        <label class="form-check-label" for="q3c">C) From where you are?</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>4. Qual é a pergunta correta para saber a profissão de alguém?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4a" value="a">
                        <label class="form-check-label" for="q4a">A) What do you do?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4b" value="b">
                        <label class="form-check-label" for="q4b">B) What you do?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q4" id="q4c" value="c">
                        <label class="form-check-label" for="q4c">C) What does you do?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 3: Restaurante e Compras</h3>

<p>Situações em restaurantes e lojas:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-info">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>5. No restaurante, como você pede para ver o cardápio?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5a" value="a">
                        <label class="form-check-label" for="q5a">A) Can I see the menu, please?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5b" value="b">
                        <label class="form-check-label" for="q5b">B) I want menu</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q5" id="q5c" value="c">
                        <label class="form-check-label" for="q5c">C) Give me menu</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>6. Como se pergunta o preço de algo em uma loja?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6a" value="a">
                        <label class="form-check-label" for="q6a">A) How much is this?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6b" value="b">
                        <label class="form-check-label" for="q6b">B) How many is this?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q6" id="q6c" value="c">
                        <label class="form-check-label" for="q6c">C) How this cost?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 4: Direções e Transporte</h3>

<p>Situações pedindo informações:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-success">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>7. Como se pergunta onde fica o banheiro?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7a" value="a">
                        <label class="form-check-label" for="q7a">A) Where is the bathroom?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7b" value="b">
                        <label class="form-check-label" for="q7b">B) Where the bathroom is?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q7" id="q7c" value="c">
                        <label class="form-check-label" for="q7c">C) Bathroom where?</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>8. Como se pergunta sobre transporte para um lugar?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8a" value="a">
                        <label class="form-check-label" for="q8a">A) How can I get to the station?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8b" value="b">
                        <label class="form-check-label" for="q8b">B) How I get to station?</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q8" id="q8c" value="c">
                        <label class="form-check-label" for="q8c">C) Where is station?</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 5: Respostas Adequadas</h3>

<p>Escolha a resposta mais apropriada:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-primary">
            <tr>
                <th>Pergunta</th>
                <th>Opções</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>9. Alguém pergunta "How are you?". Qual a resposta mais comum?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9a" value="a">
                        <label class="form-check-label" for="q9a">A) I'm fine, thank you</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9b" value="b">
                        <label class="form-check-label" for="q9b">B) My name is John</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q9" id="q9c" value="c">
                        <label class="form-check-label" for="q9c">C) I am 25 years old</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>10. Alguém diz "Thank you very much". Qual a resposta correta?</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10a" value="a">
                        <label class="form-check-label" for="q10a">A) You're welcome</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10b" value="b">
                        <label class="form-check-label" for="q10b">B) Thank you too</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q10" id="q10c" value="c">
                        <label class="form-check-label" for="q10c">C) No problem</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<h3>Exercício 6: Diálogos Completos</h3>

<p>Selecione a opção que completa melhor o diálogo:</p>

<div class="table-responsive">
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Diálogo</th>
                <th>Opções para completar</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>11. A: "Excuse me, where is the bank?"<br>B: "______"<br>A: "Thank you very much."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11a" value="a">
                        <label class="form-check-label" for="q11a">A) It's straight ahead, then turn left</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11b" value="b">
                        <label class="form-check-label" for="q11b">B) I don't know</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q11" id="q11c" value="c">
                        <label class="form-check-label" for="q11c">C) The bank is money</label>
                    </div>
                </td>
            </tr>
            <tr>
                <td>12. A: "What would you like to drink?"<br>B: "______"<br>A: "OK, one coffee coming right up."</td>
                <td>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12a" value="a">
                        <label class="form-check-label" for="q12a">A) I'd like coffee, please</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12b" value="b">
                        <label class="form-check-label" for="q12b">B) I am coffee</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="q12" id="q12c" value="c">
                        <label class="form-check-label" for="q12c">C) Coffee like me</label>
                    </div>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<div class="text-center mt-4">
    <button id="checkAnswers" class="btn btn-primary btn-lg">
        <i class="fas fa-check-circle"></i> Verificar Respostas
    </button>
</div>

<div id="results" class="mt-4" style="display: none;">
    <h3>Resultados</h3>
    <div class="table-responsive">
        <table class="table table-bordered">
            <thead class="table-info">
                <tr>
                    <th>Pergunta</th>
                    <th>Sua Resposta</th>
                    <th>Resposta Correta</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody id="resultsBody">
                <!-- Results will be inserted here by JavaScript -->
            </tbody>
        </table>
    </div>
    <div id="score" class="alert alert-info text-center"></div>
</div>

<script>
document.getElementById('checkAnswers').addEventListener('click', function() {
    const answers = {
        q1: 'a',
        q2: 'a',
        q3: 'a',
        q4: 'a',
        q5: 'a',
        q6: 'a',
        q7: 'a',
        q8: 'a',
        q9: 'a',
        q10: 'a',
        q11: 'a',
        q12: 'a'
    };

    const correctAnswers = {
        q1: 'Good morning',
        q2: 'Nice to meet you too',
        q3: 'Where are you from?',
        q4: 'What do you do?',
        q5: 'Can I see the menu, please?',
        q6: 'How much is this?',
        q7: 'Where is the bathroom?',
        q8: 'How can I get to the station?',
        q9: "I'm fine, thank you",
        q10: "You're welcome",
        q11: "It's straight ahead, then turn left",
        q12: "I'd like coffee, please"
    };

    let score = 0;
    const totalQuestions = 12;
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Check each question
    for (let i = 1; i <= totalQuestions; i++) {
        const questionName = 'q' + i;
        const userAnswer = getUserAnswer(questionName);
        const isCorrect = checkAnswer(userAnswer, answers[questionName]);
        
        if (isCorrect) score++;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}</td>
            <td>${formatUserAnswer(userAnswer, questionName)}</td>
            <td>${correctAnswers[questionName]}</td>
            <td>${isCorrect ? '<span class="badge bg-success">✓ Correta</span>' : '<span class="badge bg-danger">✗ Errada</span>'}</td>
        `;
        resultsBody.appendChild(row);
    }

    // Show results
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').innerHTML = `
        <h4>Você acertou ${score} de ${totalQuestions} questões!</h4>
        <p>${getPerformanceMessage(score, totalQuestions)}</p>
    `;

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
});

function getUserAnswer(questionName) {
    const selected = document.querySelector(`input[name="${questionName}"]:checked`);
    return selected ? selected.value : null;
}

function checkAnswer(userAnswer, correctAnswer) {
    return userAnswer === correctAnswer;
}

function formatUserAnswer(userAnswer, questionName) {
    if (!userAnswer) return 'Não respondida';
    
    const optionLabels = {
        q1: { a: 'Good morning', b: 'Good evening', c: 'Good night' },
        q2: { a: 'Nice to meet you too', b: 'Thank you', c: "You're welcome" },
        q3: { a: 'Where are you from?', b: 'Where you from?', c: 'From where you are?' },
        q4: { a: 'What do you do?', b: 'What you do?', c: 'What does you do?' },
        q5: { a: 'Can I see the menu, please?', b: 'I want menu', c: 'Give me menu' },
        q6: { a: 'How much is this?', b: 'How many is this?', c: 'How this cost?' },
        q7: { a: 'Where is the bathroom?', b: 'Where the bathroom is?', c: 'Bathroom where?' },
        q8: { a: 'How can I get to the station?', b: 'How I get to station?', c: 'Where is station?' },
        q9: { a: "I'm fine, thank you", b: 'My name is John', c: 'I am 25 years old' },
        q10: { a: "You're welcome", b: 'Thank you too', c: 'No problem' },
        q11: { a: "It's straight ahead, then turn left", b: "I don't know", c: 'The bank is money' },
        q12: { a: "I'd like coffee, please", b: 'I am coffee', c: 'Coffee like me' }
    };
    
    return optionLabels[questionName] ? optionLabels[questionName][userAnswer] : userAnswer;
}

function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return 'Excelente! Você está preparado para conversações básicas em inglês!';
    if (percentage >= 70) return 'Muito bom! Continue praticando suas habilidades de conversação!';
    if (percentage >= 50) return 'Bom! Revise as aulas de conversação.';
    return 'Precisa de mais prática. Recomendo revisar as aulas de diálogos e conversação.';
}
</script>

<div>
    <p><i class="fas fa-lightbulb text-warning"></i> <strong>Dica Final:</strong> Continue praticando regularmente. A conversação melhora com a prática constante e a exposição ao idioma.</p>
</div>

<p>Parabéns por completar todo o Curso de Inglês para Iniciantes! Você agora tem uma base sólida para continuar seus estudos em inglês.</p>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">$mig$, NULL, NULL, true, 32, '2025-10-05 17:14:38'),
  ('introducao-ao-desenvolvimento-web', 46, 'O que é HTML?', $mig$HTML significa HyperText Markup Language (Linguagem de Marcação de Hipertexto). É a linguagem fundamental para criar páginas web, responsável pela estrutura e conteúdo da página.$mig$, 'text', $mig$Aula 2: HTML - A Estrutura da Página

<h1 class="text-center mt-4">Aula 2: HTML - A Estrutura da Página</h1>

<div class="container mt-4">
  <h2>Objetivos de Aprendizado</h2>
  <p>Aprender a criar a estrutura básica de uma página web com HTML.</p>

<h2>Conteúdo Teórico</h2>

<h3>O que é HTML e sua função</h3>

  <p>HTML (HyperText Markup Language) é a linguagem de marcação usada para criar a estrutura e o conteúdo das páginas web. Ele usa "tags" para definir diferentes elementos na página.</p>

<h3>Tags HTML básicas</h3>

  <p>As tags fundamentais de qualquer documento HTML:</p>
  <p>&lt;html&gt; - Define o documento HTML</p>
  <p>&lt;head&gt; - Contém metadados sobre a página</p>
  <p>&lt;title&gt; - Define o título da página (aparece na aba do navegador)</p>
  <p>&lt;body&gt; - Contém o conteúdo visível da página</p>

<h3>Tags de conteúdo</h3>

  <p>Tags para organizar e estruturar o conteúdo:</p>
  <p>&lt;h1&gt; a &lt;h6&gt; - Títulos e subtítulos (h1 é o mais importante)</p>
  <p>&lt;p&gt; - Parágrafos de texto</p>
  <p>&lt;div&gt; - Divisão ou seção genérica</p>
  <p>&lt;span&gt; - Elemento inline para estilizar partes do texto</p>

<h3>Listas</h3>

  <p>HTML oferece dois tipos principais de listas:</p>
  <p>&lt;ul&gt; - Lista não ordenada (com marcadores)</p>
  <p>&lt;ol&gt; - Lista ordenada (com números)</p>
  <p>&lt;li&gt; - Item de lista (usado dentro de ul ou ol)</p>

<h3>Links</h3>

  <p>A tag &lt;a&gt; cria links para outras páginas ou recursos:</p>
  <p>Atributo href especifica o destino do link</p>
  <p>Exemplo: &lt;a href="https://www.exemplo.com"&gt;Visite nosso site&lt;/a&gt;</p>

<h3>Imagens</h3>

  <p>A tag &lt;img&gt; insere imagens na página:</p>
  <p>Atributo src especifica o caminho da imagem</p>
  <p>Atributo alt fornece texto alternativo para acessibilidade</p>
  <p>Exemplo: &lt;img src="foto.jpg" alt="Descrição da imagem"&gt;</p>

<h3>Formulários básicos</h3>

  <p>Elementos para coletar entrada do usuário:</p>
  <p>&lt;form&gt; - Contêiner para elementos de formulário</p>
  <p>&lt;input&gt; - Campo de entrada (texto, email, senha, etc.)</p>
  <p>&lt;textarea&gt; - Área de texto multilinha</p>
  <p>&lt;button&gt; - Botão clicável</p>

<h2>Exemplo de Código</h2>

  <p>&lt;!DOCTYPE html&gt;</p>
  <p>&lt;html&gt;</p>
  <p>&lt;head&gt;</p>
  <p>&lt;title&gt;Minha Página de Perfil&lt;/title&gt;</p>
  <p>&lt;/head&gt;</p>
  <p>&lt;body&gt;</p>
  <p>&lt;h1&gt;Meu Perfil&lt;/h1&gt;</p>
  <p>&lt;h2&gt;Sobre Mim&lt;/h2&gt;</p>
  <p>&lt;p&gt;Olá! Eu sou um desenvolvedor web em aprendizado.&lt;/p&gt;</p>
  <p>&lt;h3&gt;Minhas Habilidades&lt;/h3&gt;</p>
  <p>&lt;ul&gt;</p>
  <p>&lt;li&gt;HTML&lt;/li&gt;</p>
  <p>&lt;li&gt;CSS&lt;/li&gt;</p>
  <p>&lt;li&gt;JavaScript&lt;/li&gt;</p>
  <p>&lt;/ul&gt;</p>
  <p>&lt;a href="contato.html"&gt;Entre em Contato&lt;/a&gt;</p>
  <p>&lt;/body&gt;</p>
  <p>&lt;/html&gt;</p>

<h2>Dicas e Boas Práticas</h2>

  <p>• Use indentação para organizar seu código</p>
  <p>• Sempre feche suas tags (exceto tags auto-fechantes como img)</p>
  <p>• Use tags semânticas quando possível</p>
  <p>• Mantenha a hierarquia correta de títulos (h1, h2, h3)</p>

<h2>Atividade Prática</h2>

  <p>Crie uma página de perfil pessoal simples com HTML. Inclua:</p>
  <p>• Um título principal com seu nome</p>
  <p>• Uma seção "Sobre Mim" com um parágrafo</p>
  <p>• Uma lista de seus interesses ou hobbies</p>
  <p>• Um link para uma página de contato (pode ser fictícia)</p>

<h2>Resumo dos Conceitos</h2>

  <p>• Aprendemos as tags HTML fundamentais</p>
  <p>• Vimos como estruturar conteúdo com títulos e parágrafos</p>
  <p>• Exploramos listas, links e imagens</p>
  <p>• Conhecemos elementos básicos de formulário</p>

<h2>Material Complementar</h2>

  <p>MDN HTML Reference: https://developer.mozilla.org/pt-BR/docs/Web/HTML</p>
  <p>HTML5 Tutorial: https://www.w3schools.com/html/</p>
</div>$mig$, NULL, NULL, false, 2, '2025-10-11 10:57:40'),
  ('introducao-ao-desenvolvimento-web', 47, 'CSS - Estilizando a Página', $mig$CSS significa Cascading Style Sheets (Folhas de Estilo em Cascata). É a linguagem que usamos para controlar a aparência visual das páginas HTML, incluindo cores, fontes, layouts e muito mais.$mig$, 'text', $mig$<h1>Aula 3: CSS - Estilizando a Página</h1>

<div>
    <h2>O que é CSS?</h2>
    <p>CSS significa Cascading Style Sheets (Folhas de Estilo em Cascata). É a linguagem que usamos para controlar a aparência visual das páginas HTML, incluindo cores, fontes, layouts e muito mais.</p>
</div>

<div>
    <h2>Formas de adicionar CSS</h2>
    <p>Existem três maneiras principais de aplicar CSS ao HTML:</p>
    <p>CSS Inline - Estilos aplicados diretamente nas tags HTML</p>
    <p>CSS Interno - Estilos definidos dentro da seção head do documento</p>
    <p>CSS Externo - Estilos em um arquivo separado vinculado ao HTML</p>
</div>

<div>
    <h2>Seletores básicos</h2>
    <p>Seletores são usados para "selecionar" os elementos HTML que queremos estilizar:</p>
    <p>Seletor de elemento - Seleciona por nome da tag (ex: p, h1, div)</p>
    <p>Seletor de classe - Seleciona por atributo class (ex: .minha-classe)</p>
    <p>Seletor de ID - Seleciona por atributo id (ex: #meu-id)</p>
</div>

<div>
    <h2>Propriedades de texto</h2>
    <p>CSS oferece diversas propriedades para estilizar texto:</p>
    <p>color - Define a cor do texto</p>
    <p>font-size - Controla o tamanho da fonte</p>
    <p>font-family - Define a família de fontes</p>
    <p>text-align - Alinha o texto (left, center, right)</p>
    <p>font-weight - Controla o peso da fonte (normal, bold)</p>
</div>

<div>
    <h2>Propriedades de caixa</h2>
    <p>Estas propriedades controlam o espaço ao redor dos elementos:</p>
    <p>margin - Espaço externo ao redor do elemento</p>
    <p>padding - Espaço interno dentro do elemento</p>
    <p>border - Borda ao redor do elemento</p>
    <p>width - Largura do elemento</p>
    <p>height - Altura do elemento</p>
</div>

<div>
    <h2>Propriedades de fundo</h2>
    <p>Para estilizar o fundo dos elementos:</p>
    <p>background-color - Cor de fundo do elemento</p>
    <p>background-image - Imagem de fundo</p>
    <p>background-repeat - Como a imagem se repete</p>
    <p>background-position - Posição da imagem de fundo</p>
</div>

<div>
    <h2>O modelo de caixa (Box Model)</h2>
    <p>Todo elemento HTML é tratado como uma caixa com as seguintes partes:</p>
    <p>Conteúdo - O conteúdo real do elemento</p>
    <p>Padding - Espaço entre o conteúdo e a borda</p>
    <p>Border - A borda ao redor do padding</p>
    <p>Margin - Espaço externo além da borda</p>
</div>

<div>
    <h2>Exemplo de sintaxe CSS</h2>
    <p>seletor { propriedade: valor; }</p>
    <p>h1 { color: blue; font-size: 24px; }</p>
    <p>.destaque { background-color: yellow; }</p>
    <p>#menu { width: 100%; padding: 10px; }</p>
</div>

<div>
    <h2>Atividade prática</h2>
    <p>Adicione estilos à página de perfil criada na aula anterior:</p>
    <p>Defina cores diferentes para o título e parágrafos</p>
    <p>Adicione margens e paddings para melhor espaçamento</p>
    <p>Altere o tamanho e família da fonte</p>
    <p>Adicione uma cor de fundo para algumas seções</p>
</div>

<div>
    <h2>Próxima aula</h2>
    <p>Na próxima aula, vamos aprender sobre layout com CSS, incluindo posicionamento, Flexbox e Grid para criar designs mais complexos.</p>
</div>$mig$, NULL, NULL, false, 3, '2025-10-11 11:04:13'),
  ('introducao-ao-desenvolvimento-web', 48, 'Layout com CSS', $mig$Nesta aula, vamos aprender sobre como criar layout usando CSS$mig$, 'text', $mig$<h1>Aula 4: Layout com CSS</h1>

<div>
    <h2>Propriedade Display</h2>
    <p>A propriedade display controla como um elemento é exibido na página:</p>
    <p>block - Ocupa toda a largura disponível, quebra linha</p>
    <p>inline - Ocupa apenas o espaço necessário, não quebra linha</p>
    <p>inline-block - Combina características de block e inline</p>
    <p>none - Esconde completamente o elemento</p>
</div>

<div>
    <h2>Propriedade Position</h2>
    <p>Controla o método de posicionamento dos elementos:</p>
    <p>static - Posicionamento normal do fluxo do documento</p>
    <p>relative - Posicionamento relativo à sua posição normal</p>
    <p>absolute - Posicionamento relativo ao elemento pai mais próximo</p>
    <p>fixed - Posicionamento relativo à viewport (tela visível)</p>
    <p>sticky - Combina relative e fixed baseado no scroll</p>
</div>

<div>
    <h2>Flexbox - Conceitos Básicos</h2>
    <p>Flexbox é um modelo de layout unidimensional para organizar itens:</p>
    <p>display: flex - Ativa o flexbox no container</p>
    <p>flex-direction - Define a direção dos itens (row, column)</p>
    <p>justify-content - Alinha itens no eixo principal</p>
    <p>align-items - Alinha itens no eixo cruzado</p>
    <p>flex-wrap - Controla se os itens quebram linha ou não</p>
</div>

<div>
    <h2>Grid - Conceitos Básicos</h2>
    <p>CSS Grid é um sistema de layout bidimensional:</p>
    <p>display: grid - Ativa o grid no container</p>
    <p>grid-template-columns - Define as colunas do grid</p>
    <p>grid-template-rows - Define as linhas do grid</p>
    <p>grid-gap - Espaço entre as células do grid</p>
    <p>grid-area - Define a área que um item ocupa</p>
</div>

<div>
    <h2>Responsividade</h2>
    <p>Design responsivo adapta o layout a diferentes tamanhos de tela:</p>
    <p>Viewport - Área visível da página no dispositivo</p>
    <p>Unidades relativas - %, em, rem, vw, vh</p>
    <p>Layouts fluidos - Que se adaptam ao container</p>
    <p>Imagens flexíveis - Que redimensionam adequadamente</p>
</div>

<div>
    <h2>Media Queries Básicas</h2>
    <p>Media queries aplicam estilos baseados nas características do dispositivo:</p>
    <p>@media screen and (max-width: 768px) { }</p>
    <p>@media screen and (min-width: 1200px) { }</p>
    <p>Orientação: @media (orientation: landscape) { }</p>
    <p>Breakpoints comuns: 768px, 992px, 1200px</p>
</div>

<div>
    <h2>Exemplos Práticos de Layout</h2>
    <p>Cabeçalho fixo no topo da página</p>
    <p>Menu de navegação horizontal com Flexbox</p>
    <p>Galeria de imagens com Grid</p>
    <p>Layout de duas colunas que vira uma em mobile</p>
    <p>Cards alinhados e responsivos</p>
</div>

<div>
    <h2>Atividade Prática</h2>
    <p>Organize o layout da página de perfil usando Flexbox:</p>
    <p>Crie um cabeçalho com display flex</p>
    <p>Organize as seções em colunas ou linhas</p>
    <p>Centralize elementos usando justify-content e align-items</p>
    <p>Adicione um media query para mobile</p>
</div>

<div>
    <h2>Próxima Aula</h2>
    <p>Na próxima aula, começaremos com JavaScript - introdução à programação, onde aprenderemos variáveis, tipos de dados e estruturas básicas.</p>
</div>$mig$, NULL, NULL, false, 4, '2025-10-11 11:08:00'),
  ('introducao-ao-desenvolvimento-web', 49, 'JavaScript - Introdução à programação', $mig$JavaScript é uma linguagem de programação que permite adicionar interatividade e comportamento dinâmico às páginas web. É a terceira tecnologia fundamental do desenvolvimento web frontend.$mig$, 'text', $mig$<h1>Aula 5: JavaScript - Introdução à Programação</h1>

<div>
    <h2>O que é JavaScript?</h2>
    <p>JavaScript é uma linguagem de programação que permite adicionar interatividade e comportamento dinâmico às páginas web. É a terceira tecnologia fundamental do desenvolvimento web frontend.</p>
</div>

<div>
    <h2>Variáveis</h2>
    <p>Variáveis são containers que armazenam valores. Em JavaScript moderno, usamos:</p>
    <p>let - Para variáveis que podem ser reatribuídas</p>
    <p>const - Para constantes (valores que não mudam)</p>
    <p>var - Forma antiga, evite usar em código novo</p>
</div>

<div>
    <h2>Tipos de Dados Básicos</h2>
    <p>JavaScript possui vários tipos de dados primitivos:</p>
    <p>string - Texto (ex: "Olá, mundo!")</p>
    <p>number - Números (ex: 42, 3.14)</p>
    <p>boolean - Valores lógicos (true ou false)</p>
    <p>undefined - Valor não definido</p>
    <p>null - Valor nulo intencional</p>
</div>

<div>
    <h2>Operadores Aritméticos</h2>
    <p>Para realizar cálculos matemáticos:</p>
    <p>+ Adição (e concatenação de strings)</p>
    <p>- Subtração</p>
    <p>* Multiplicação</p>
    <p>/ Divisão</p>
    <p>% Módulo (resto da divisão)</p>
</div>

<div>
    <h2>Operadores de Comparação</h2>
    <p>Para comparar valores:</p>
    <p>== Igualdade (com conversão de tipo)</p>
    <p>=== Igualdade estrita (mesmo tipo e valor)</p>
    <p>!= Diferente</p>
    <p>!== Diferente estrito</p>
    <p>> Maior que</p>
    <p>< Menor que</p>
</div>

<div>
    <h2>Estruturas Condicionais</h2>
    <p>Permitem executar código baseado em condições:</p>
    <p>if - Executa código se condição for verdadeira</p>
    <p>else - Executa código se condição for falsa</p>
    <p>else if - Testa múltiplas condições</p>
</div>

<div>
    <h2>Funções</h2>
    <p>Funções são blocos de código reutilizáveis:</p>
    <p>function - Palavra-chave para declarar funções</p>
    <p>Parâmetros - Valores que a função recebe</p>
    <p>return - Retorna um valor da função</p>
    <p>Chamada de função - Executa o código da função</p>
</div>

<div>
    <h2>Console.log para Depuração</h2>
    <p>O console.log é essencial para debug e desenvolvimento:</p>
    <p>Exibe mensagens no console do navegador</p>
    <p>Útil para ver valores de variáveis</p>
    <p>Ajuda a entender o fluxo do programa</p>
    <p>console.log("Mensagem", variavel)</p>
</div>

<div>
    <h2>Exemplos de Código</h2>
    <p>let nome = "João";</p>
    <p>const idade = 25;</p>
    <p>let ativo = true;</p>
    <p>function somar(a, b) { return a + b; }</p>
    <p>if (idade >= 18) { console.log("Maior de idade"); }</p>
</div>

<div>
    <h2>Atividade Prática</h2>
    <p>Crie funções simples que realizam cálculos básicos:</p>
    <p>Função para calcular área de um retângulo</p>
    <p>Função para converter Celsius para Fahrenheit</p>
    <p>Função que verifica se um número é par</p>
    <p>Use console.log para testar os resultados</p>
</div>

<div>
    <h2>Próxima Aula</h2>
    <p>Na próxima aula, aprenderemos a manipular a página HTML usando JavaScript - selecionar elementos, alterar conteúdo e responder a eventos do usuário.</p>
</div>$mig$, NULL, NULL, false, 5, '2025-10-11 11:10:43'),
  ('introducao-ao-desenvolvimento-web', 50, 'JavaScript - Manipulando a Página', $mig$Nesta aula, vamos aprender a manipular a pagina usando JavaScript$mig$, 'text', $mig$Aula 6: JavaScript - Manipulando a Página

<div class="container mt-4">
    <h1 class="display-4 text-primary mb-4"><i class="fas fa-magic me-3"></i>Aula 6: JavaScript - Manipulando a Página</h1>
<div class="card shadow-sm mb-4">
    <div class="card-header bg-primary text-white">
        <h2 class="h5 mb-0"><i class="fas fa-sitemap me-2"></i>DOM - Document Object Model</h2>
    </div>
    <div class="card-body">
        <p class="card-text">O DOM é uma representação em árvore da estrutura HTML da página. Através do JavaScript, podemos acessar e modificar qualquer elemento da página.</p>
        <div class="alert alert-info">
            <i class="fas fa-info-circle me-2"></i>
            <strong>Conceito:</strong> O DOM transforma o HTML em objetos que podem ser manipulados por JavaScript
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-success text-white">
        <h2 class="h5 mb-0"><i class="fas fa-mouse-pointer me-2"></i>Selecionando Elementos</h2>
    </div>
    <div class="card-body">
        <p class="card-text">Métodos para selecionar elementos HTML:</p>
        <div class="row">
            <div class="col-md-6">
                <div class="border p-3 rounded mb-3">
                    <code>document.getElementById('id')</code>
                    <small class="text-muted d-block">Seleciona por ID</small>
                </div>
            </div>
            <div class="col-md-6">
                <div class="border p-3 rounded mb-3">
                    <code>document.querySelector('.classe')</code>
                    <small class="text-muted d-block">Seleciona o primeiro elemento que corresponde</small>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-warning text-dark">
        <h2 class="h5 mb-0"><i class="fas fa-edit me-2"></i>Alterando Conteúdo</h2>
    </div>
    <div class="card-body">
        <p class="card-text">Propriedades para modificar o conteúdo dos elementos:</p>
        <div class="row">
            <div class="col-md-6">
                <div class="border p-3 rounded mb-3 bg-light">
                    <code>elemento.innerHTML</code>
                    <small class="text-muted d-block">Altera o HTML interno (aceita tags)</small>
                </div>
            </div>
            <div class="col-md-6">
                <div class="border p-3 rounded mb-3 bg-light">
                    <code>elemento.textContent</code>
                    <small class="text-muted d-block">Altera apenas texto (mais seguro)</small>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-info text-white">
        <h2 class="h5 mb-0"><i class="fas fa-palette me-2"></i>Alterando Estilos</h2>
    </div>
    <div class="card-body">
        <p class="card-text">Podemos modificar estilos CSS diretamente pelo JavaScript:</p>
        <div class="border p-3 rounded mb-3 bg-light">
            <code>elemento.style.property = 'valor'</code>
        </div>
        <div class="alert alert-secondary">
            <i class="fas fa-exclamation-triangle me-2"></i>
            Lembre-se: propriedades CSS com hífen tornam-se camelCase em JavaScript
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-danger text-white">
        <h2 class="h5 mb-0"><i class="fas fa-bolt me-2"></i>Eventos</h2>
    </div>
    <div class="card-body">
        <p class="card-text">Eventos permitem responder a ações do usuário:</p>
        <div class="row">
            <div class="col-md-4 text-center">
                <div class="border p-3 rounded mb-3">
                    <i class="fas fa-click fa-2x text-primary mb-2"></i>
                    <p class="mb-1"><code>onclick</code></p>
                    <small class="text-muted">Clique do mouse</small>
                </div>
            </div>
            <div class="col-md-4 text-center">
                <div class="border p-3 rounded mb-3">
                    <i class="fas fa-mouse-pointer fa-2x text-success mb-2"></i>
                    <p class="mb-1"><code>onmouseover</code></p>
                    <small class="text-muted">Mouse sobre o elemento</small>
                </div>
            </div>
            <div class="col-md-4 text-center">
                <div class="border p-3 rounded mb-3">
                    <i class="fas fa-keyboard fa-2x text-warning mb-2"></i>
                    <p class="mb-1"><code>onkeydown</code></p>
                    <small class="text-muted">Tecla pressionada</small>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-dark text-white">
        <h2 class="h5 mb-0"><i class="fas fa-ear-listen me-2"></i>Ouvintes de Evento</h2>
    </div>
    <div class="card-body">
        <p class="card-text">A melhor prática para lidar com eventos é usar <code>addEventListener</code>:</p>
        <div class="border p-3 rounded mb-3 bg-light">
            <code>elemento.addEventListener('evento', função)</code>
        </div>
        <div class="alert alert-success">
            <i class="fas fa-check-circle me-2"></i>
            <strong>Vantagem:</strong> Permite múltiplos ouvintes para o mesmo evento
        </div>
    </div>
</div>

<div class="card shadow-sm mb-4">
    <div class="card-header bg-secondary text-white">
        <h2 class="h5 mb-0"><i class="fas fa-laptop-code me-2"></i>Atividade Prática</h2>
    </div>
    <div class="card-body">
        <p class="card-text">Adicione interatividade à página de perfil:</p>
        <ul class="list-group list-group-flush">
            <li class="list-group-item">
                <i class="fas fa-toggle-on text-success me-2"></i>
                Botão para mostrar/esconder seções
            </li>
            <li class="list-group-item">
                <i class="fas fa-paint-brush text-primary me-2"></i>
                Alterar cores ao clicar em botões
            </li>
            <li class="list-group-item">
                <i class="fas fa-mouse text-warning me-2"></i>
                Efeitos ao passar o mouse sobre elementos
            </li>
            <li class="list-group-item">
                <i class="fas fa-plus-circle text-info me-2"></i>
                Adicionar novos itens dinamicamente
            </li>
        </ul>
    </div>
</div>

<div class="card shadow-sm">
    <div class="card-header bg-gradient text-white" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
        <h2 class="h5 mb-0"><i class="fas fa-arrow-right me-2"></i>Próxima Aula</h2>
    </div>
    <div class="card-body">
        <p class="card-text mb-0">Na próxima aula, vamos criar um projeto prático completo - uma página interativa que combina tudo que aprendemos em HTML, CSS e JavaScript.</p>
    </div>
</div>
</div>$mig$, NULL, NULL, false, 6, '2025-10-11 11:13:09'),
  ('fundamentos-de-programacao', 52, 'Abstração', $mig$Neste primeiro video, encontra uma introdução ao conceito primordial de programação - a abstração. Depois de dissecar a forma tradicional de resolver problemas, identificam-se os três passos necessários a este processo: a identificação dos dados do problema, a determinação da forma de resolução e a apresentação dos resultados. No seguimento desta discussão, apresentam-se as noções de abstração de dados e de abstração procedimental.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=lAsm4xvAqWU', 7, true, 1, '2025-10-14 09:33:37'),
  ('fundamentos-de-programacao', 53, 'Algoritmo', $mig$No segundo vídeo, é apresentado e debatido o conceito de algoritmo como uma forma de representar a resolução de problemas. Também são introduzidas duas maneiras de exibir algoritmos: fluxogramas e pseudocódigo.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=qQqIm8KrgmE', 6, true, 2, '2025-10-14 09:36:01'),
  ('fundamentos-de-programacao', 54, 'Execução', $mig$Neste último vídeo do primeiro tópico, introduzimos as linguagens de programação, com particular foco no Python, explicando superficialmente como funcionam os ambiente para a sua execução e como interagir com eles. Demonstramos a avaliação de comandos, identificação de erros e execução de programas num terminal.  É ainda apresentado o conceito de entidade computacional e identificadas as fases de execução do programa.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=j3b7Nk1iS0U', 7, true, 3, '2025-10-15 16:32:51'),
  ('fundamentos-de-programacao', 55, 'Expressões', $mig$No primeiro vídeo do segundo tópico, diversas expressões são apresentadas, destacando as regras que lhes são aplicáveis conforme o tipo. Introduzem-se os literais e os nomes, assim como o conceito de espaço de nomes global no Python, e alguns nomes pré-definidos. Finalmente, apresentam-se as expressões compostas.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=6EfKLYFUSrM', 9, true, 4, '2025-10-15 18:59:06'),
  ('fundamentos-de-programacao', 56, 'Booleanos', $mig$No segundo vídeo, exploramos o primeiro e mais fundamental tipo de dados em qualquer linguagem de programação: os booleanos, ou valores lógicos. Além de definir os valores que os constituem, examinamos as operações e regras de avaliação pertinentes, demonstrando como se realiza essa avaliação.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=lzOlw408ObA', 7, true, 5, '2025-10-15 19:00:57'),
  ('fundamentos-de-programacao', 57, 'Números', $mig$Neste vídeo, continuamos a explorar os tipos de dados elementares, especificamente para representar números, incluindo inteiros e reais. Apresentamos os operadores nativos do Python que os manipulam, com ênfase nos operadores aritméticos e comparadores. Por fim, discutimos a relação entre os conjuntos de inteiros e reais em Python, além das operações de conversão entre os dois tipos.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=FRHY-rU0chU', 8, true, 6, '2025-10-15 19:03:15'),
  ('fundamentos-de-programacao', 58, 'Strings', $mig$Neste último vídeo do segundo tópico, vamos explorar as cadeias de caracteres, mais conhecidas como strings! Discutimos como representar diversos caracteres usando o código ASCII e introduzimos as funções nativas ORD e CHR. O tipo string é detalhadamente apresentado, focando nas operações de concatenação e repetição, além da indexação em dados estruturados. Por fim, apresentamos métodos fundamentais, como o método find para procurar elementos, e as transformações entre maiúsculas e minúsculas!$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=IWVn8ZSYaRQ', 13, true, 7, '2025-10-22 14:52:54'),
  ('fundamentos-de-programacao', 59, 'Atribuição e Sequenciação', $mig$O terceiro tópico concentra-se nas instruções típicas de uma linguagem de programação. Este vídeo aborda a atribuição como a instrução fundamental, destacando sua contribuição para a expansão do vocabulário da linguagem. Além disso, enfatiza a escolha de nomes significativos e a legibilidade do código. A sequenciação, uma instrução essencial para o controle do fluxo do programa, também é apresentada.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=0sk9f1uSfOY', 8, true, 8, '2025-10-22 14:55:11'),
  ('fundamentos-de-programacao', 60, 'Instruções de Entrada e Saída', $mig$Neste vídeo, são apresentadas as instruções de interação, especificamente a entrada e saída de dados, com ênfase nas funções INPUT e PRINT do Python. A função EVAL é introduzida, discutindo-se a sua relevância na conversão dos dados de entrada para os elementos dos tipos necessários, como por exemplo transformar as strings recebidas em números.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=S2umjsEGuL4', 10, true, 9, '2025-10-22 14:57:30'),
  ('fundamentos-de-programacao', 61, 'Seleção', $mig$Neste terceiro vídeo, é apresentada mais uma instrução de fluxo de controlo - a seleção. A instrução IF do Python é discutida em detalhe, abordando a possibilidade de múltiplas alternativas. Para ilustrar a sua aplicação, é desenvolvido um programa que determina o número de dias de um ano, identificando se é bissexto ou comum.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=odsNpzb2ayQ', 11, true, 10, '2025-10-22 14:59:46'),
  ('fundamentos-de-programacao', 62, 'Repetição', $mig$Neste quarto vídeo, a repetição é apresentada como um mecanismo para gerar ciclos. A instrução WHILE é analisada detalhadamente, introduzindo a noção de guarda do ciclo, e as operações da sua iniciação, verificação e atualização.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=cXXtz5hb6Ls', 5, true, 11, '2025-10-22 15:04:24'),
  ('fundamentos-de-programacao', 63, 'Mais Ciclos', $mig$Neste quinto vídeo, continua-se a análise da instrução WHILE e a importância do correto posicionamento das operações sobre a guarda. Para facilitar a compreensão desta instrução essencial, são apresentados dois exemplos de programas que ilustram erros frequentes e maneiras de os evitar.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=rbF4No56mxc', 5, true, 12, '2025-10-22 15:06:52'),
  ('fundamentos-de-programacao', 64, 'Ciclos Contados - FOR', $mig$Neste vídeo, conclui-se o estudo da repetição com a introdução dos ciclos contados, especificamente a instrução FOR do Python. Apresenta-se a função RANGE para definir o conjunto de valores aceites pelo ciclo. A comparação entre as instruções WHILE e FOR é realizada, destacando as situações mais adequadas para cada uma. Os programas anteriores são reescritos utilizando a nova instrução, evidenciando a facilidade de conversão entre ambas.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=Ga5Xw40--ro', 6, true, 13, '2025-10-22 15:10:07'),
  ('fundamentos-de-programacao', 65, 'Exceções', $mig$O último vídeo do tópico dedica-se à apresentação das exceções como forma de evitar a interrupção indesejada da execução dos programas. São introduzidos e explicados alguns dos tipos de exceção mais comuns, além de exploradas estratégias para prevenir a sua ocorrência. A instrução TRY do Python é o foco deste vídeo.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=bmYRvHfhCxM', 12, true, 14, '2025-10-22 15:15:17'),
  ('fundamentos-de-programacao', 66, 'Abstração Procedimental', $mig$Este vídeo, enquadrado no tópico sobre funções, é  dedicado à abstração procedimental, um elemento fundamental para o sucesso de um programa. Associado a este conceito encontramos três outros também discutidos neste vídeo: modularidade, encapsulamento e reutilização. Introduz-se ainda a abordagem top-down como estratégia elementar da programação, destacando-se o conceito de assinatura de uma função como interface dos blocos de código.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=AodDuAP24kg', 9, true, 15, '2025-10-22 15:17:03'),
  ('fundamentos-de-programacao', 67, 'Definição de Funções', $mig$Neste vídeo, apresenta-se a definição de funções em Python, tanto na sua forma usual como tipificada. É dada especial importância ao conceito de parâmetros, destacando a necessidade de escolher nomes adequados e de documentá-los, garantindo assim a sua reutilização alargada.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=N1TftNH6-aQ', 6, true, 16, '2025-10-22 15:18:32'),
  ('fundamentos-de-programacao', 68, 'Primeira Função', $mig$Neste video escreve-se a primeira função para verificar se um dado ano é bissexto. Aproveitando a sua simplicidade, discutem-se vários aspetos relacionados com a documentação da mesma, dando particular atenção à sua assinatura.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=BBfcYwuOd9s', 4, true, 17, '2025-10-22 15:20:59'),
  ('fundamentos-de-programacao', 69, 'Chamada a Funções', $mig$Depois da definição de funções, este vídeo introduz o último tipo de expressão: a chamada a funções. É dada atenção especial à diferença entre parâmetros e argumentos, além de ser introduzido o tipo de passagem de argumentos por valor.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=xUhqTHsnFzM', 5, true, 18, '2025-10-22 15:22:27'),
  ('fundamentos-de-programacao', 70, 'Tipos de Parâmetros', NULL, 'video', NULL, 'https://www.youtube.com/watch?v=RQI0XipqO4Y', 6, true, 19, '2025-10-22 15:36:41'),
  ('fundamentos-de-programacao', 71, 'Recursão', $mig$No último vídeo dedicado às funções, discute-se um caso particular: as funções recursivas. Introduz-se a forma básica da definição de uma função recursiva em Python, mencionando os seus componentes fundamentais: a condição de paragem, o caso terminal e o passo da recursão. Apresentam-se ainda dois exemplos paradigmáticos, a função fatorial e a sucessão de Fibonacci, discutindo as diferenças e implicações resultantes da sua execução.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=IKqUcq_azmM', 10, true, 20, '2025-10-22 15:41:22'),
  ('fundamentos-de-programacao', 72, 'Dados Estruturados e Tuplos', $mig$O quinto tópico, dedicado aos tipos de dados estruturados, inicia-se com a introdução dos tuplos. Aproveitando a semelhança entre tuplos e strings, a apresentação das operações fundamentais dos tuplos é feita por comparação com as operações sobre strings, dada a sua similaridade estrutural. Discutem-se, assim, as operações de concatenação, repetição, indexação e os comparadores entre tuplos.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=pO5ehF3pqJI', 10, true, 21, '2025-10-22 15:43:42'),
  ('fundamentos-de-programacao', 73, 'Listas', $mig$Este vídeo, dedicado à apresentação das listas, explora em profundidade as diferenças e semelhanças entre listas e tuplos. É dada especial atenção à mutabilidade das listas e à sua natureza dinâmica, assim como os efeitos da função DEL.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=i-TkcKXU1QI', 7, true, 22, '2025-10-22 15:45:25'),
  ('fundamentos-de-programacao', 74, 'Mais Sobre Listas', $mig$Neste segundo vídeo, estudam-se os métodos de alteração do tipo lista, em particular o INSERT e o APPEND. Introduz-se ainda a passagem de argumentos por referência, que permite efeitos colaterais sobre os argumentos passados numa chamada a uma função.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=PXJx8EQvegU', 7, true, 23, '2025-10-22 15:46:40'),
  ('fundamentos-de-programacao', 75, 'Dicionários', $mig$Este vídeo introduz e explora um tipo de dados específico do Python: os dicionários. Assim como nos vídeos anteriores dedicados a tipos de dados estruturados, são definidos os elementos deste tipo e discutidos os seus métodos fundamentais, nomeadamente KEYS, VALUES e ITEMS. A natureza mutável dos dicionários é analisada, especialmente no contexto da utilização de cópias e dos efeitos de alteração dos valores armazenados.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=5yOkz2sLQN8', 6, true, 24, '2025-10-22 15:58:17'),
  ('fundamentos-de-programacao', 76, 'Ficheiros', $mig$Este quinto vídeo é dedicado ao tipo de dados que permite a manipulação de ficheiros, possibilitando a interação com o ambiente externo ao programa sem a necessidade de intervenção humana. Os ficheiros são apresentados como elementos comuns em diversas linguagens de programação, com ênfase nas particularidades do Python. São destacados os métodos que permitem a leitura e escrita de linhas completas ou do ficheiro completo, como os métodos READLINE, READLINES e WRITELINES. A cifra de César é introduzida, para ilustração de uma aplicação sobre ficheiros.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=GUktr6Wa6ho', 10, true, 25, '2025-10-22 15:59:38'),
  ('programacao-em-php', 77, 'História de PHP', $mig$A Linguagem PHP começou em 1994, quando Rasmus Lerdorf resolveu criar um gerenciador de visitas para o seu site. Sua primeira criação não era uma linguagem, e sim uma ferramenta. Batizada de Personal Home Page, usava comandos simples inspirados da linguagem PERL. A segunda versão da ferramenta já permitia a manipulação de formulários e pequenos livros de visita: o Personal Home Page/ Forms Interpreter, ou PHP/FI. Essa versão ficou bastante popular e começou a se espalhar em 1995.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=F7KzJ7e6EAc', 19, true, 1, '2025-10-23 21:47:03'),
  ('programacao-em-php', 78, 'Como funciona PHP?', $mig$Como funciona o PHP? Como transformar meu computador em um servidor? Como funciona tecnologias server-side? Qual é a diferença entre tecnologias PHP, ASP, JSP e etc? A segunda aula do seu Curso de PHP do Curso em Vídeo vai responder a essas e muitas outras perguntas que normalmente são feitas por quem está iniciando seus estudos em PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=Eup6utTPe2U', 10, true, 2, '2025-10-24 19:12:17'),
  ('programacao-em-php', 80, 'Variáveis em PHP', $mig$Como criar variáveis em PHP? Como declarar variáveis em PHP? Quais são os tipos primitivos do PHP? Como realizar conversões em PHP? A resposta para essas e muitas outras perguntas você vai ter nessa quarta aula do Curso Grátis de PHP para Iniciantes.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=DGZS9KrlrjI', 23, true, 4, '2025-10-24 19:23:33'),
  ('programacao-em-php', 81, 'Operadores Aritméticos', $mig$Como fazer contas no PHP? Como realizar somas, multiplicações e mais? Exponenciações em PHP? Raiz quadrada em PHP? São essas perguntas que responderemos nesta aula...$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=fCZdbl9-qkw', 26, true, 5, '2025-10-24 19:27:24'),
  ('programacao-em-php', 82, 'Como instalar PHP?', $mig$Nessa aula do Curso Grátis de PHP para Iniciantes você vai aprender como instalar um servidor PHP no seu computador e vai ver como criar o seu primeiro exemplo de código PHP: o “Olá, Mundo!”.

É possível instalar o PHP no seu PC, bem como todas as ferramentas necessárias para o desenvolvimento na linguagem, como o Apache, MySQL, PHPMyAdmin, interpretadores e etc.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=3ltZBbKACh4', 24, true, 3, '2025-10-24 19:31:03'),
  ('programacao-em-php', 83, 'Operadores de Atribuição', $mig$Uma atribuição acontece quando queremos colocar algum valor dentro de uma variável, seja ele um número ou string estática, o resultado de uma expressão, o retorno de uma função ou o conteúdo de outra variável.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=NuBt0B_GeEo', 30, true, 6, '2025-10-24 19:33:44'),
  ('programacao-em-php', 84, 'Operadores Relacionais', $mig$Nesta aula, vamos explorar as Operadores Relacionais. Vamos aprender como efectuar comparações em PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=YrmPk8zL9Qw', 27, true, 7, '2025-10-24 19:37:53'),
  ('programacao-em-php', 85, 'Integração: HTML5 + PHP', $mig$Nessa oitava aula do Curso de PHP, vamos aprender como aumentar a interatividade dos nossos scripts PHP com formulários HTML5.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=gvZfP2iBkw4', 34, true, 8, '2025-10-27 19:20:34'),
  ('programacao-em-php', 86, 'Estrutura Condicional IF', $mig$O PHP permite a criação de condicões. Nessa aula, veremos como utilizar a estrutura IF.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=qAisUeI5oKE', 29, true, 9, '2025-10-27 19:23:27'),
  ('programacao-em-php', 87, 'Estrutura Condicional SWITCH', $mig$Estruturas de condição de múltipla escolha em PHP. Switch case em PHP usa a mesma sintaxe do Java e da Linguagem C e C++.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=thElQ5IhM1Q', 24, true, 10, '2025-10-27 19:25:29'),
  ('programacao-em-php', 88, 'Estrutura de Repetição WHILE', $mig$Vamos agora começar as Estruturas de Repetição em PHP, partindo da estrutura WHILE (enquanto).

A Estrutura While (enquanto), também conhecida como Estrutura de Repetição com Teste Lógico no início, realiza o teste de uma expressão lógica sempre na primeira linha da estrutura. Vamos ver como realizar uma contagem progressiva de 1 até 10, utilizando a estrutura while em PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=3jk8fSWpQIg', 20, true, 11, '2025-10-27 19:27:17'),
  ('programacao-em-php', 89, 'Estrutura de Repetição WHILE - Parte 2', $mig$Na aula de hoje veremos como funciona a estrutura de repetição while.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=6QymvmX3YJU', 20, true, 12, '2025-10-27 19:30:36'),
  ('programacao-em-php', 90, 'Estrutura de Repetição FOR', $mig$Aprenda a utilizar a estrutura de repetição For do PHP com vários exercícios práticos, demonstrações detalhadas e exercícios de fixação.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=ancrPpEq9Rw', 19, true, 13, '2025-10-27 19:32:14'),
  ('programacao-em-php', 91, 'Rotinas em PHP', $mig$Nessa aula daremos início as Rotinas em PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=7V6MdZQFArc', 23, true, 14, '2025-10-27 19:34:30'),
  ('programacao-em-php', 92, 'Rotinas em PHP - Parte 2', $mig$Criando funções e procedimentos em PHP com passagem de parâmetros por valor e passagem de parâmetros por referência.

Aprenda como utilizar as instruções include, require, include_once, require_once para incluir arquivos externos em seu script PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=o3y8af8rSKM', 20, true, 15, '2025-10-27 19:36:08'),
  ('programacao-em-php', 93, 'Funções String em PHP', $mig$Nessa aula, veremos uma lista de funções para Strings usando PHP. São funções internas que já existem na linguagem.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=hQLyylI2LwI', 33, true, 16, '2025-10-27 19:38:48'),
  ('programacao-em-php', 94, 'Funções String em PHP - Parte 2', $mig$Hoje, vamos continuar nossos estudos sobre string em PHP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=1KdhIz0Gh5A', 24, true, 17, '2025-10-27 19:40:32'),
  ('programacao-em-php', 95, 'Vetores e Matrizes', $mig$Na aula de hoje vamos dar início as variáveis compostas.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=g8Gr2NIMxQQ', 25, true, 18, '2025-10-27 19:42:16'),
  ('programacao-em-php', 96, 'Vetores e Matrizes - Parte 2', $mig$Nessa aula vamos dar continuidade aos nossos estudos sobre variáveis compostas, e encerraremos o curso de PHP para iniciantes.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=1f5H4mqCGHo', 33, true, 19, '2025-10-27 19:44:19'),
  ('html5-e-css3-do-zero', 97, 'Site Completo', $mig$HTML5 é uma linguagem de marcação hipertexto utilizada para criar sites. A versão 5 da linguagem foi homologada e lançada a partir de 2009, mas só ganhou mercado no final de 2012 com o surgimento dos grandes navegadores compatíveis.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=epDCjksKMok', 13, true, 0, '2025-11-03 07:27:07'),
  ('html5-e-css3-do-zero', 98, 'História de Internet', $mig$Nesta primeira aula, aprenda como a Internet surgiu e evoluiu até o que temos hoje em dia. Um apanhado geral de todos os inventores e invenções que fizeram parte da evolução da maior rede mundial.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=rsFCVjr5yxc', 13, true, 1, '2025-11-03 07:42:52'),
  ('html5-e-css3-do-zero', 99, 'História da HTML', $mig$Você sabe como surgiu a linguagem HTML? Conhece a evolução desde a HTML1 até HTML5? Sabe quais são as principais funções W3C? Veja nessa aula a resposta para todas essas perguntas e muito mais.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=NSmapCNcSyI', 14, true, 2, '2025-11-03 07:44:40'),
  ('html5-e-css3-do-zero', 100, 'Como funciona a Internet?', $mig$Nesta Aula do Curso de HTML5 você vai aprender como funciona a infraestrutura da internet.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=LMfeZ6XD0No', 12, true, 3, '2025-11-06 18:21:49'),
  ('html5-e-css3-do-zero', 101, 'Primeiro Exemplo em HTML', $mig$Aula 100% prática de HTML5 com CSS3. Conheça as tags básicas e saiba como criar um documento no novo padrão.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=yCSSsBNBzso', 26, true, 4, '2025-11-06 18:29:34'),
  ('html5-e-css3-do-zero', 102, 'Tags Básicas em HTML', $mig$Nesta Aula do Curso de HTML5 você vai aprender:
- Como utilizar o !DOCTYPE para HTML5;
- Como definir as áreas de HEAD e BODY no HTML5;
- Diferença entre as tags H1, H2, H3, H4, H5 e H6 em documentos HTML5;
- Como definir as áreas DIV, HEADER e HGROUP no HTML5;
- Como definir um parágrafo no documento HTML5.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=EANOXuQsglo', 21, true, 5, '2025-11-06 18:33:26'),
  ('html5-e-css3-do-zero', 103, 'Parágrafos, Quebras e Símbolos Especiais', $mig$Curso de HTML5 é um projeto do site CursoEmVideo.com e vai criar um site completo utilizando a tecnologia mais recente do mercado: o HTML5. O professor Gustavo Guanabara chega na sexta aula e vai explicar um pouco mais sobre títulos, parágrafos, quebras de linha e símbolos especiais

Hierarquia de títulos em HTML5 com HGROUP: entenda que a hierarquia de títulos não depende apenas de ordem em um mesmo grupo de títulos. Tudo é uma questão de significado ou semântica HTML5. Parágrafos em HTML5 com P: Os parágrafos delimitam textos agrupados em HTML5. Todo parágrafo deve estar limitado com a tag P e /P. Quebras de linha usando HTML5 com BR: A quebra de linhas vai desviar a reprodução do texto no início da linha abaixo da atual. A tag BR não possui fechamento. Quebra de palavras em HTML5: Usando a nova tag WBR em HTML5, você consegue criar quebra de palavras em seu site. Qualquer palavra muito longa pode ser feita utilizando a tag WBR. Hifenização em HTML5: No caso de criar uma palavra grande, você pode utilizar a marca SHY para gerar a separação de sílabas com hifenização. É uma das maneiras mais simples de separar sílabas em HTML5. Caracteres especiais e símbolos em HTML5: Os caracteres especiais permitem criar alguns símbolos em seu site feito em HTML5, como nbsp lt gt le ge pound yen euro copy reg trade pernil sum infin times plusmn oplus radic ne delta lambda omega phi larr rarr uarr darr harr spades clubs hearts diams.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=wlgU9ltZwqc', 26, true, 6, '2025-11-06 18:36:30'),
  ('html5-e-css3-do-zero', 104, 'Formatação de Texto em HTML5 e CSS3', $mig$O HTML5 trouxe mudanças significativas em relação à versão anterior, com foco na semântica e separação da estrutura (HTML) da formatação (CSS). Algumas tags antigas foram depreciadas e substituídas por novas abordagens, como:

- Uso de CSS para formatação de texto (itálico, negrito, sublinhado, etc.)
- Tags semânticas para definir o significado de cada área do documento
- Novas propriedades CSS para controle de layout e formatação, como `text-align`, `text-indent` e `text-decoration`

Além disso, o HTML5 também trouxe novas tags para formatação de texto, como `SUP`, `SUB`, `CODE` e `PRE`. A abordagem mais semântica e organizada do HTML5 permite uma melhor estruturação e acessibilidade dos conteúdos web.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=oQExPqFT7ec', 19, true, 7, '2025-11-06 18:48:30'),
  ('html5-e-css3-do-zero', 105, 'Códigos de Cores em HTML5 e CSS3', $mig$O Curso de HTML5 está de volta com os códigos de cores utilizando o HTML5 e CSS3.

Algumas tags e parâmetros foram descontinuadas do HTML4 para o HTML5, incluindo o FONT COLOR e o BGCOLOR da tag BODY. A partir de agora, devemos utilizar o parâmetro STYLE de qualquer tag e utilizar as configurações de background-color e color do CSS.

A utilização de cores através de seus nomes (como red, green, blue, etc) é algo bastante limitado. Por conta disso, vamos aprender nesse vídeo, como utilizar o código para cores RGB.

Para o código de cores #60453E, por exemplo, temos as quantidades de vermelho/red (60), verde/green (45) e azul/blue (3E). A junção desses códigos vai gerar uma cor única, em um espectro que possui milhões de combinações. Cada valor é representado em base hexadecimal.

Outra maneira de utilizar cores em CSS é utilizando o modificador rgb(), passando as quantidades de vermelho, verde e azul em valores representados na base decimal.

Em HTML5 e CSS3, utilizando o rgba() nas CSS3, podemos ainda incluir a configuração do canal alpha, que vai de 0 até 1.

Em HTML5 e CSS3, também podemos criar cores utilizando a representação percentual de Matiz (Hue), saturação (Saturation) e luminosidade (Brightness) utilizando a função hlsa() das folhas de estilo.

De maneira similar, temos também a função hlsa() para indicar também o canal alpha.

Podemos também colocar imagens no fundo do site utilizando o parâmetro background e utilizar a função url() do CSS para carregar uma imagem.

Gostaríamos de pedir sinceras desculpas pela qualidade do áudio. Tivemos um problema durante a gravação, que impossibilitou capturar o áudio do microfone profissional. Tal situação pode causar certo desconforto, mas não impede o aprendizado. Provavelmente, tal falha não ocorrerá novamente. Sorry$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=KX3GLDvKJzI', 17, true, 8, '2025-11-06 18:53:58'),
  ('html5-e-css3-do-zero', 106, 'Imagens em HTML5', $mig$Como inserir uma imagem em HTML5? Nessa aula, veremos como utilizar a tag IMG para inserir fotos em um site feito em HTML5.

Qual a diferença entre PNG e JPG? O formato PNG é ligeiramente maior, mas possibilitam transparências. O formato JPEG é mais otimizado, pois suporta compressão sem uma perda perceptível na qualidade visual

Utilizando os parâmetros WIDTH ou HEIGHT, você pode redimensionar uma imagem pelo HTML. Porém, a melhor maneira de se diminuir o tamanho do arquivo é utilizar um editor de imagens para realizar o redimensionamento.

Outra coisa muito importante é utilizar a opção de “Exportar para Web” do seu editor de imagem. Isso gera um arquivo menor ainda, mais otimizado para ser utilizado em sites construídos com HTML5. Durante a aula, será mostrado como reduzir um arquivo de exemplo em praticamente 300KB.

Como carregar uma imagem em HTML5 que esteja em uma outra pasta?

Novos parâmetros FIGURE e FIGCAPTION. O HTML5 ganhou um caráter semântico, e utilizar legendas de imagens em HTML5 é um ótimo recurso para otimizar seu site para mecanismos de busca, técnicas conhecidas como SEO.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=w1Mf4hPXurs', 19, true, 9, '2025-11-07 09:04:36'),
  ('html5-e-css3-do-zero', 107, 'Formatação de Imagens com CSS3', $mig$Formatar imagens utilizando folhas de estilo CSS é algo muito simples e requer o conhecimento de alguns parâmetros específicos em HTML5 e CSS3. Nessa aula, você verá como criar um efeito de transparência e animação com CSS em uma legenda que vai flutuar sobre a foto, que também terá uma elegante borda simulando um retrato sobre a mesa.

Estilos CSS em arquivos separados Quando as formatações com folhas de estilo CSS começam a ficar grandes demais, o ideal é trabalhar com arquivos CSS externos. Para isso, utilizamos a tag LINK com o parâmetro REL de valor STYLESHEET.

Comentários em CSS Para comentar pedaços de código em CSS, utilizamos os caracteres /* e logo após a descrição do comentário, colocamos */

Referenciando CLASS e ID A diferença entre CLASS e ID dentro das CSS é na referência. Para usar o CLASS, utilizamos o caractere de ponto (.) e para o ID, utilizaremos a cerquilha (#)

Tamanho de objetos em CSS Utilizando os parâmetros WIDTH (largura) e HEIGHT (altura), você pode modificar o tamanho de um objeto utilizando CSS.

Posição de objetos em CSS Utilizando os parâmetros TOP (topo) e LEFT (esquerda)

Utilizando o POSITION em CSS – Diferença entre RELATIVE e ABSOLUTE Existem dois tipos de posicionamento para CSS: com o POSITION RELATIVE, ele terá a localização feita em relação à sua posição atual. Para POSITION ABSOLUTE, ele terá a localização feita em relação a todo o conteúdo.

CSS com BOX-SIZING com o parâmetro BORDER-BOX.

Modificando opacidade com CSS utilizando o parâmetro OPACITY.

Utilizando o HOVER em um objeto com CSS vai fazer com que uma formatação específica

TRANSITION com CSS adiciona efeitos de transição ao modificar características visuais em um objeto.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=A3mlsAk4G2k', 18, true, 10, '2025-11-07 09:06:50'),
  ('html5-e-css3-do-zero', 108, 'Listas em HTML5 com OL e UL', $mig$Nessa aula, vamos aprender como criar um menu em HTML5 utilizando a nova tag NAV.

Além disso, veremos como criar listas em HTML5 utilizando as tags OL UL e LI.

A tag OL (Ordered lists) vai criar uma lista ordenada. Utilizando os valores do parâmetro TYPE, você pode criar uma lista ordenada numérica (1), alfabética (a/A) ou em algarismos romanos (i/I). O parâmetro START da tag OL vai indicar onde vai começar a contagem dos itens. O parâmetro START aceita apenas valores numéricos, independente da maneira utilizada para numerar.

A tag UL (Unordered lists) vai criar uma lista com demarcadores ou lista não-ordenada. O parâmetro TYPE para OL suporta os valores CIRCLE, SQUARE ou DISC. Para a tag UL, o parâmetro START simplesmente não funciona.

Podemos também criar hierarquia com listas, utilizando tags OL e UL aninhadas. No vídeo, nós veremos como criar um menu utilizando uma lista.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=EbVG8_5Pyz0', 13, true, 11, '2025-11-07 09:09:08'),
  ('html5-e-css3-do-zero', 109, 'Links em HTML5', $mig$Vamos entender como realizar ligações entre sites ou entre páginas dentro de um mesmo site. Para criar um link em HTML5, basta criar uma âncora utilizando a tag A.

O parâmetro Hypertext Reference, ou HREF. Ele cria uma referência hipertexto para outras páginas.

O parâmetro TARGET da tag A vai permitir indicar em qual janela o conteúdo será aberto. O valor _blank vai permitir abrir em uma janela em branco, enquanto o parâmetro _self vai abrir o conteúdo na janela atual.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=WX9vucyEcJs', 11, true, 12, '2025-11-07 09:10:49'),
  ('html5-e-css3-do-zero', 110, 'Menu com CSS3', $mig$A partir do HTML5, a tag NAV é utilizada para criar áreas de navegação. Com o CSS3, podemos configurar posicionamento, cores, efeitos de transição e outros comportamentos. Nessa aula, veremos como transformar uma lista com demarcadores em um menu flutuante para o nosso site.

Para realizar essas configurações, aprenderemos alguns parâmetros de CSS3, como:

Modificar o formato da lista, eliminando os demarcadores com o LIST-STYLE Utilizando o TEXT-TRANSFORM com o valor UPPERCASE, alteramos todas as letras de cada item para maiúsculas, independente da maneira que foram escritas.

Com a configuração DISPLAY com o valor INLINE-BLOCK, você vai conseguir alterar a posição de cada item da lista.

As propriedades BACKGROUND-COLOR e COLOR modificam a cor do objeto

Com o PADDING, vamos configurar o espaço interno de cada objeto, enquanto o MARGIN vai definir o espaço externo de cada um deles.

O POSITION do CSS3, vai configurar qual será a base de movimentação em relação ao seu objeto container. Os valores aceitos são ABSOLUTE e RELATIVE.

As propriedades LEFT e TOP vão configurar a posição do objeto em suas grandezas em pixels para o lado esquerdo e borda superior, respectivamente.

Utilizando a propriedade DISPLAY com o valor NONE, podemos esconder determinados objetos utilizando CSS3.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=kU7b9olDWns', 11, true, 13, '2025-11-07 09:12:38'),
  ('html5-e-css3-do-zero', 111, 'Efeitos Visuais em CSS3', $mig$Vamos aprender alguns efeitos bem interessantes utilizando o CSS3.

Utilizando o modificador :HOVER aplica o efeito quando movemos o mouse por cima de um objeto.

Com o seletor TRANSITION, podemos monitorar alterações nos objetos e fazer efeitos de transição.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=fN3Gp9DOI7U', 13, true, 14, '2025-11-07 09:14:33'),
  ('html5-e-css3-do-zero', 112, 'Formatação de Interfaces com HTML5', $mig$Template HTML5 grátis. A construção de interfaces em HTML5 necessita da organização das áreas do nosso site. Podemos fazer isso em qualquer tag, incluindo DIV, HEADER, ARTICLE, FOOTER e muitas outras.

O modificador WIDTH vai configurar a largura de um objeto. O posicionamento em CSS pode ser ABSOLUTE ou RELATIVE.

A centralização de um objeto em CSS3 é utilizando o parâmetro MARGIN.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=mSmz6jy4YbI', 13, true, 15, '2025-11-07 09:17:03'),
  ('html5-e-css3-do-zero', 113, 'Cabeçalho em CSS3', $mig$Nessa aula, veremos como criar cabeçalhos para sites HTML5 utilizando CSS3 e alguns parâmetros adicionais para realizar uma formatação.

– Os modificadores BORDER-TOP, BORDER-BOTTOM, BORDER-LEFT e BORDER-RIGHT configura linhas em volta do objeto e aceita valores como SOLID, DOTTED, DASHED, etc.

Para carregar imagens via CSS, podemos utilizar o modificador BACKGROUND usando a função URL para carregar o arquivo no fundo dos objetos. Utilizando o parâmetro NO-REPEAT para que ele não repita o objeto.

Para a configuração de texto, utilizaremos FONT-FAMILY, FONT-SIZE, COLOR e TEXT-SHADOW.

Além disso, configuramos os espaços internos e periféricos dos objetos com os parâmetros MARGIN e PADDING e suas variações MARGIN-BOTTOM e MARGIN-TOP.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=1a5lQhBW2PI', 14, true, 16, '2025-11-07 09:19:16'),
  ('html5-e-css3-do-zero', 114, 'Fontes em CSS3', $mig$Como mudar a fonte de um site usando CSS3 e um arquivo True Type Font (TTF) com fontes personalizadas em CSS3.

Utilizando o modificador @FONT-FACE das CSS3, com o FONT-FAMILY e o SRC, poderemos criar fontes personalizadas utilizando CSS3.

O usuário que visita o seu site não precisa ter a fonte instalada. Ela é instalada automaticamente.

Como usar Google Fonts para inserir uma fonte personalizada do seu site utilizando o @IMPORT.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=tcrxYeE-67A', 11, true, 17, '2025-11-07 09:21:25'),
  ('html5-e-css3-do-zero', 115, 'Semântica em HTML5', $mig$Como usar as tags SECTION, ASIDE e FOOTER. O HTML5 possui algumas tags que dão significado ao conteúdo da página.

SECTION: Cria uma sessão que vai poder conter vários artigos (ARTICLE) ou objetos.

ASIDE: São conteúdos periféricos, que estão diretamente relacionados ao conteúdo do artigo principal.

FOOTER: É o rodapé da página ou do conteúdo específico.

Para configurar essas tags e utilizar o posicionamento correto, utilizaremos o CSS3 com os modificadores DISPLAY: BLOCK e o FLOAT para gerar uma flutuação.

Caso seja necessário interromper a flutuação, utilizaremos o modificador CSS CLEAR:BOTH para eliminá-la.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=unvKmK3wZEQ', 19, true, 18, '2025-11-07 09:23:17'),
  ('html5-e-css3-do-zero', 116, 'Tabelas em HTML5', $mig$Como criar tabelas em HTML5? Veremos nessa aula, como utilizar as tags TABLE, CAPTION, TR, TD e muitas outras usadas para criar tabelas em sites HTML.

Cada linha da tabela em HTML será uma Table Row, ou TR. Cada célula de dados será uma Table Data, ou TD.

Observação: A partir do HTML5, os fechamentos das tags /TR e /TD são opcionais e podem ser omitidas.

Utilizando CSS3, podemos utilizar alguns modificadores para formatar a tabela, usando BORDER para criar bordas sólidas para TABLE, TR e TD.

O modificador BORDER-SPACING das CSS modifica o espaço entre as células de uma tabela.

No HTML, podemos realizar ROWSPAN, que vai criar uma expansão de linha nas células.

De maneira similar, utilizando COLSPAN, teremos uma expansão de coluna nas células de uma tabela HTML5.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=PQzUj5Hd0jk', 19, true, 19, '2025-11-07 09:24:45'),
  ('html5-e-css3-do-zero', 117, 'Estilos CSS3 para Tabelas HTML5', $mig$Veja como criar estilos de formatação com CSS3 para tabelas feitas em HTML5.

Na aula anterior do Curso de HTML5, fizemos a criação de uma TABLE utilizando parâmetros como COLSPAN e ROWSPAN. Nessa aula, formataremos a tabela criada utilizando CSS3, com modificadores como VERTICAL-ALIGN.

Veja como formatar cada coluna de uma tabela com cores diferentes, utilizando o parâmetro CLASS diferentes para cada coluna..$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=-RCsJvfFKgw', 15, true, 20, '2025-11-07 09:26:56'),
  ('html5-e-css3-do-zero', 118, 'Interfaces em HTML5', $mig$Veja como construir interfaces complexas utilizando apenas HTML5 e CSS3. Na versão 5, temos várias tags semânticas como HEADER, SECTION, ASIDE, NAV, FOOTER e ARTICLE.

Para criar um artigo em HTML5, utilize a tag ARTICLE. Os conteúdos relacionados a esse artigo podem ser tratados como ASIDE.

É importante saber que podemos usar a tag HEADER para qualquer tipo de cabeçalho, não apenas para o cabeçalho do site. Nessa aula, veremos que um ARTICLE também pode possuir um cabeçalho HEADER.

Para formatar os componentes, utilizamos alguns modificadores das CSS3, como: margin, padding, color, background-color, font-family e muito mais.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=QMAe5GMT_Ew', 15, true, 21, '2025-11-07 09:28:28'),
  ('html5-e-css3-do-zero', 119, 'Introdução ao JavaScript', $mig$Introdução ao JavaScript. Veja como criar programas simples com a linguagem JS, criada e popularizada pela empresa Netscape.

Vamos aprender alguns comandos específicos e introdutórios do JavaScript, como o alert, document.write, Date

História do JavaScript: em 1992, a OpenWave estava criando a linguagem Cmm, rebatizada para ScriptEase, quando foi comprada pela Netscape. O projeto então passou a se chamar Mocha e logo em seguida (1995) teve seu nome modificado para LiveScript. Por conta de uma negociação com a Sun Microsystems (criadora do Java), uma jogada de marketing mudou o nome da linguagem para JavaScript.

JavaScript não é Java. Ela apenas usa nomes semelhantes por conta da jogada explicada anteriormente. Ambas se parecem por conta da origem, baseada em Linguagem C (C-like).

Atualmente, existe uma versão padronizada do JavaScript, o ECMAScript que está na versão 5.0.

O JavaScript atualmente está na versão 1.8.5. O JavaScript se popularizou e temos várias tecnologias relacionadas, como Ajax, jQuery e CommonJS.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=jXPU0uAzmYY', 20, true, 22, '2025-11-16 21:36:45'),
  ('html5-e-css3-do-zero', 120, 'JavaScript com Objetos', $mig$Entenda JavaScript e veja como trabalhar com FUNCTION para criar funções que são disparadas de acordo com alguns eventos no HTML5, como ONCLICK e ONMOUSEMOVE.

Aprenda a referenciar objeto dentro do JavaScript com DOCUMENT.GETELEMENTBYID().$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=zfrX_VZ5Fb4', 16, true, 23, '2025-11-16 21:38:51'),
  ('html5-e-css3-do-zero', 121, 'Funções JavaScript', $mig$Como criar funções em JavaScript que recebem parâmetros. Além disso, veremos o conceito de máquina de estados para aprimorar ainda mais nossos scripts.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=5fgd60pzKks', 13, true, 24, '2025-11-16 21:41:03'),
  ('html5-e-css3-do-zero', 122, 'Integrando JavaScript e HTML5', $mig$Como juntar JavaScript e HTML5 em uma mesma página. Veja como integrar scripts aos seus códigos estáticos em linguagem HTML.

Usando os métodos ONMOUSEOVER e ONMOUSEOUT do JavaScript para executar um procedimento em script chamado mudaFoto().$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=UrIWMJIhwTU', 19, true, 25, '2025-11-16 21:43:30'),
  ('html5-e-css3-do-zero', 123, 'Documentos Adicionais', $mig$Nessa aula, faremos uma breve revisão de alguns conceitos semânticos de HTML5 e CSS3 para começarmos a criar uma página completa para as especificações técnicas.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=fUFMHMWP9YM', 18, true, 26, '2025-11-16 21:47:17'),
  ('html5-e-css3-do-zero', 124, 'IFRAME em HTML5', $mig$1Veja como adaptar as suas páginas HTML5 ao padrão definido pela sua interface, seguindo o mesmo esquema em todos os documento.

Também vamos inserir uma imagem com a tag IMG, que será utilizada juntamente com um mapa de imagem (na próxima aula).

Veremos também como utilizar IFRAME em HTML5, utilizando os parâmetros NAME e ID. Além disso, faremos configurações de folha de estilo para formatar o IFRAME.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=WRcs8rebZtA', 15, true, 27, '2025-11-16 21:49:32'),
  ('html5-e-css3-do-zero', 125, 'Mapas de Imagem', $mig$Mapa de Imagem é uma técnica utilizada para criar múltiplos links em uma mesma imagem, criando áreas sensíveis ao clique em imagens para documentos HTML5.

Dentro da imagem criada com a tag IMG do HTML5, devemos usar um parâmetro USEMAP. A tag utilizada para criar um mapa de imagem é a tag MAP no HTML5.

A tag AREA do HTML5 permite que você defina o formato SHAPE e as coordenadas COORDS. Além disso, utilizaremos o TARGET para indicar o local onde o link será aberto.

Os SHAPE compatíveis com mapas MAP em HTML5 são RECT, CIRCLE e POLY.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=KcJzovbw_yY', 18, true, 28, '2025-11-16 21:52:14'),
  ('html5-e-css3-do-zero', 126, 'Albúm de Fotos em HTML5 - Parte 01', $mig$Como criar um álbum de fotos usando HTML5 e CSS3. Nessa aula, o professor Gustavo Guanabara (ou seria Optimus Prime?) vai mostrar uma maneira bem criativa de criar um álbum de fotos utilizando apenas listas e folhas de estilo.

Utilizando as tags UL e LI, criaremos listas em HTML5. Cada um dos LI serão utilizados para carregar fotos. Utilizando a tag SPAN, criaremos legendas interativas para as fotos.

Em CSS3, utilizaremos modificadores como WIDTH, PADDING, MARGIN, OVERFLOW e LIST-STYLE para configurar características da lista.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=Dvq1yWmrQNU', 17, true, 29, '2025-11-16 21:54:25'),
  ('html5-e-css3-do-zero', 127, 'Albúm de Fotos em HTML5 - Parte 02', $mig$Dando continuidade na Criação de um Álbum de Fotos usando apenas HTML5 e alguns efeitos em CSS3, incluindo efeito de Zoom com CSS.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=g7d8pbEu3oM', 10, true, 30, '2025-11-16 21:56:53'),
  ('html5-e-css3-do-zero', 128, 'Áudio e Vídeo em HTML5', $mig$Como adicionar Áudio e Vídeo com HTML5. A nova versão da linguagem suporta a inserção de conteúdo multimídia com HTML5.

Com a tag AUDIO é possível adicionar um áudio a um site com HTML5.

A tag VIDEO permite adicionar um vídeo a um site com HTML5.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=SDAr3NIbIVM', 17, true, 31, '2025-11-16 22:03:12'),
  ('html5-e-css3-do-zero', 129, 'Áudio e Vídeo em HTML5 - Avançado', $mig$Nessa aula você terá técnicas avançadas para a configuração de áudio e vídeo em um site em HTML5. Na verdade, aplicaremos um estilo CSS para tornar a visualização mais agradável.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=90uPbUirZ3I', 11, true, 32, '2025-11-16 22:04:42'),
  ('html5-e-css3-do-zero', 130, 'Formulários em HTML5 - Parte 01', $mig$Veja como criar formulários em HTML e conheça as tags novas para formulários no HTML5, como os tipos NUMBER, DATE e EMAIL. Essa será a primeira parte de três tutoriais sobre formulários HTML5.

A tag FORM serve para criar um formulário, onde o usuário vai poder interagir com seu site e fornecer dados.

A tag FIELDSET em HTML cria conjuntos de campos agrupados dentro de uma linha container que vai identificar cada uma das sessões.

A tag LEGEND cria uma legenda para cada FIELDSET, um texto que fica sobre as linhas.

A tag INPUT serve para criar a grande maioria dos campos de formulários em HTML5. Nessa aula, veremos alguns valores para o parâmetro TYPE:

A tag INPUT com o parâmetro TYPE = “text” cria uma caixa de texto.

O parâmetro SIZE indica a quantidade de caracteres exibidos simultaneamente em uma caixa de texto.

O parâmetro MAXLENGTH indica a quantidade de caracteres aceitos em uma caixa de texto.

Entenda a diferença entre SIZE e MAXLENGTH.

O parâmetro PLACEHOLDER configura um conteúdo informativo dentro de um objeto de formulário. Ao clicar sobre o objeto, o PLACEHOLDER desaparecerá.

Para criar uma caixa de senha em um formulário HTML, utilizaremos a tag INPUT com TYPE = “password”

Caixas de senha também suportam SIZE, MAXLENGTH e PLACEHOLDER.

Para solicitar um e-mail. utilizaremos INPUT com TYPE = “email”, que é exclusivo da HTML5.

Para criar opções a serem selecionadas na forma de botões de rádio, utilizaremos INPUT com parâmetro TYPE = “radio”. Para deixar uma opção previamente marcada, utilizamos o parâmetro CHECKED.

OBS: Para objetos do tipo RADIO que fazem parte de um mesmo grupo, todos devem ter o mesmo NAME. Isso é muito importante.

Para criar palavras relacionadas a objetos de formulário, utilizamos a tag LABEL com um ID. Para criar a relação entre objetos e LABEL, utilizamos o parâmetro FOR do objeto.

A tag INPUT com parâmetro TYPE = “date”, cria uma caixa de seleção de data, com um calendário (depende do navegador utilizado).

Para permitir a entrada de valores numéricos, utilizamos INPUT com parâmetro TYPE=”number”. Nesse caso, os parâmetros MIN e MAX definem os valores mínimo e máximo para caixas desse tipo.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=metoFY-x_yg', 21, true, 33, '2025-11-16 22:07:25'),
  ('html5-e-css3-do-zero', 131, 'Formulários em HTML5 - Parte 02', $mig$A aula de formulários em HTML5 tem continuidade com alguns objetos e propriedades novos.

Para a tag FORM, o parâmetro METHOD aceita os valores GET e POST:

– O método GET envia dados via URL (endereço do site). É um método mais rápido e menos seguro.                                                                                                   – O método POST envia dados por pacotes. É um método um pouco mais lento, mas possui uma segurança maior.

O parâmetro ACTION indica o local para onde os dados serão enviados. Quem utiliza MAILTO, deve ter um cliente de e-mail previamente configurado.

A tag SELECT cria caixas combinadas, utilizando a tag OPTION para criar as opções.

O parâmetro SELECTED serve para tornar um OPTION padrão. Os valores podem ser definidos com o parâmetro VALUE.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=lwuDJN9Udfc', 22, true, 34, '2025-11-16 22:09:44'),
  ('html5-e-css3-do-zero', 132, 'Como Hospedar um Site', $mig$1. Como enviar arquivos HTML para o servidor?
2. Como utilizar o FTP para enviar arquivos?
3. Como hospedar um site criado em HTML5?
4. Qual o melhor servidor de hospedagem de sites?
5. Qual é a diferença entre hospedagem e domínio?
6. Como comprar um domínio?
7. Como contratar uma hospedagem de sites?

A resposta para essas e muitas outras perguntas você vai encontrar nessa aula do Curso Grátis de HTML5. Veja como comprar um domínio, contratar um plano de hospedagem com desconto e enviar os arquivos HTML para o servidor, usando uma ferramenta FTP gratuita: o Filezilla.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=31eGheRQACI', 21, true, 35, '2025-11-16 22:12:43'),
  ('html5-e-css3-do-zero', 133, 'Formulários com JavaScript', NULL, 'video', NULL, 'https://www.youtube.com/watch?v=YY5hqlcbfoI', 17, true, 36, '2025-11-16 22:14:33'),
  ('programacao-em-javascript', 141, 'O que JavaScript é capaz de fazer?', $mig$Você sabe para que serve a linguagem JavaScript / ECMAScript? Sabe a diferença entre um cliente e um servidor para a Internet? Sabe para que servem as tecnologias HTML5, CSS3 e JavaScript? Consegue citar 4 sites que utilizam a linguagem JavaScript nos seus códigos?

Pois, para responder a essas e muitas outras perguntas, assista essa aula do Curso de JavaScript para Iniciantes até o final. E não se esqueça sempre de praticar todas as atividades que fizermos durante o vídeo no seu próprio computador.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=Ptbk2af68e8', 29, true, 1, '2025-12-27 01:06:21'),
  ('programacao-em-javascript', 142, 'Como chegamos até aqui?', $mig$Você sabe qual foi a empresa a criar o JavaScript? Sabe qual é a diferença entre as linguagens Java e JavaScript? Sabe qual é a relação que existe entre as linguagens JavaScript e ECMAScript? Sabia que, por exemplo, o programa usado para acessar WhatsApp no computador é feito em JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=rUTKomc2gG8', 25, true, 2, '2025-12-27 13:31:28'),
  ('programacao-em-javascript', 143, 'Dando os primeiros passos', $mig$Quais são os melhores livros de JavaScript em Português? Onde ter acesso à documentação oficial do JavaScript em Português e Inglês? Quais são os requisitos de software para aprender a programar em JavaScript? Qual é o melhor editor para códigos JavaScript? Como instalar o Node.js no seu computador? Como configurar o Node.js? Para aprender JavaScript, é realmente necessário saber muito Inglês? Você está precisando de dicas para estudar e aprender de verdade?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=FdePtO5JSd0', 33, true, 3, '2025-12-27 13:33:52'),
  ('programacao-em-javascript', 144, 'Criando seu primeiro script', $mig$Você já sabe diferenciar dentro do seu código, os trechos em HTML5, em CSS3 e em JavaScript? Sabe organizar as pastas do seu projeto dentro do Visual Studio Code? Sabe como testar se o Node.js está devidamente instalado? Já sabe utilizar os comandos alert, confirm e prompt do JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=OmmJBfcMJA8', 24, true, 4, '2025-12-27 13:35:47'),
  ('programacao-em-javascript', 145, 'Varáveis e tipos primitivos', $mig$Você sabe o que são variáveis? Sabe declarar variáveis em JavaScript? Sabe quais são os tipos primitivos do JavaScript? Consegue entender o que significa colocar um valor null dentro de uma variável em JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=Vbabsye7mWo', 32, true, 5, '2025-12-27 13:38:17'),
  ('programacao-em-javascript', 146, 'Tratamento de dados', $mig$Você já aprendeu a manipular dados em JavaScript? Sabe como guardar o resultado de um prompt dentro de uma variável? Sabe converter String para Número em JavaScript? Consegue formatar um número para que ele se pareça com um valor monetário usando JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=OJgu_KCCUSY', 39, true, 6, '2025-12-27 13:40:12'),
  ('programacao-em-javascript', 147, 'Operadores (parte 1)', $mig$Você já sabe como fazer cálculos usando JavaScript? Conhece os operadores aritméticos do JavaScript? Consegue entender a ordem de precedência dos operadores em JavaScript? Consegue utilizar os operadores de incremento (pré-incremento e pós-incremento) no JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=hZG9ODUdxHo', 26, true, 7, '2025-12-27 13:41:30'),
  ('programacao-em-javascript', 148, 'Operadores (parte 2)', $mig$Você já conhece os operadores relacionais e os operadores lógicos em JavaScript? Sabe a diferença entre usar = ou == ou === em JavaScript? Conhece a ordem de precedência dos operadores do JavaScript? Sabe como usar o operador ternário para atribuições em JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=BP63NhITvao', 24, true, 8, '2025-12-27 13:43:39'),
  ('programacao-em-javascript', 149, 'Introdução ao DOM', $mig$Você sabe o que significa a sigla DOM? Sabe para que serve o Document Object Model? Sabe como criar uma árvore DOM para o seu site? Sabe como usar o JavaScript para manipular o DOM? Sabe para que servem os elementos Parent e Child em um DOM? Sabe utilizar os métodos getElementByTagName, getElementById, getElementByName, getElementByClassName, querySelector de acesso ao DOM no JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=WWZX8RWLxIk', 28, true, 9, '2025-12-27 13:46:16'),
  ('programacao-em-javascript', 150, 'Eventos DOM', $mig$Você já entendeu como funciona o DOM com JavaScript? Sabe criar funções em JavaScript? Consegue ligar uma função a um evento em um formulário HTML5 usando JavaScript? Sabe como pegar valores dentro de caixas de texto e fazer cálculos com eles?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=wWnBB-mZIvY', 29, true, 10, '2025-12-27 13:47:52'),
  ('programacao-em-javascript', 151, 'Condições (parte 1)', $mig$Você sabe usar o comando if no JavaScript? Sabe diferenciar condições simples e condições compostas? Sabe como criar uma condição usando JavaScript? Sabe como instalar e configurar a extensão Node Exec no Visual Studio Code?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=cOdG4eACN2A', 27, true, 11, '2025-12-27 13:51:38'),
  ('programacao-em-javascript', 152, 'Condições (parte 2)', $mig$Você sabe mudar a cor de fundo de um site, dinamicamente, usando JavaScript? Sabe como inserir uma imagem usando JavaScript em um site, sem ter a tag img previamente definida? Sabe como utilizar condições simples (if), condições compostas (if..else), condições aninhadas (if..elseif..else) e condições múltiplas (switch..case) em JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=EEStcIe8rAM', 29, true, 12, '2025-12-27 13:53:07'),
  ('programacao-em-javascript', 153, 'Exercícios JavaScript (parte 1)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=b2K7eo5Jdj8', 15, true, 12, '2025-12-27 13:55:45'),
  ('programacao-em-javascript', 154, 'Exercícios JavaScript (parte 2)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=UXSWgnbSHxs', 18, true, 12, '2025-12-27 13:57:57'),
  ('programacao-em-javascript', 155, 'Exercícios JavaScript (parte 3)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=f5es-PpaUI8', 23, true, 12, '2025-12-27 14:00:29'),
  ('programacao-em-javascript', 156, 'Repetições (parte 1)', $mig$Você sabe como utilizar as estruturas while e do..while em JavaScript? Sabe como realizar repetições ou laços em JavaScript? Sabe como fazer um mesmo código ser executado várias vezes em um mesmo programa?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=5rZqYPKIwkY', 20, true, 13, '2025-12-27 14:02:00'),
  ('programacao-em-javascript', 157, 'Repetições (parte 2)', $mig$Você sabe utilizar a estrutura for para realizar repetições em JavaScript? Sabe como utilizar repetições com variáveis de controle em JavaScript? Sabe a diferença existente entre while, do..while e for?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=eX-lkN_Zahc', 20, true, 14, '2025-12-27 14:03:51'),
  ('programacao-em-javascript', 158, 'Exercícios JavaScript (parte 4)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=6tyHypeY4-8', 11, true, 14, '2025-12-27 14:06:26'),
  ('programacao-em-javascript', 159, 'Exercícios JavaScript (parte 5)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=oMNbc_LFz8w', 18, true, 14, '2025-12-27 14:08:05'),
  ('programacao-em-javascript', 160, 'Exercícios JavaScript (parte 6)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript.$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=mfHAQ-4Rspw', 13, true, 14, '2025-12-27 14:09:25'),
  ('programacao-em-javascript', 161, 'Varáveis Compostas', $mig$Você sabe como funciona um array em JavaScript? Sabe qual é a vantagem em usar variáveis compostas em JavaScript? Consegue pensar em uma maneira de simplificar seus códigos em JavaScript, tornando-os menores?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=XdkW62tkAgU', 33, true, 15, '2025-12-27 14:10:45'),
  ('programacao-em-javascript', 162, 'Funções', $mig$Você sabe usar funções em JavaScript? Sabe como aplicar o uso de rotinas em seus códigos para torná-los mais simples? Sabe como usar uma função como resposta a um determinado evento? Sabe como realizar a passagem de parâmetros entre códigos JavaScript?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=mc3TKp2XzhI', 26, true, 16, '2025-12-27 14:12:18'),
  ('programacao-em-javascript', 163, 'Exercícios JavaScript (parte 7)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=vEOEZ03ZyiE', 17, true, 16, '2025-12-27 14:14:19'),
  ('programacao-em-javascript', 164, 'Exercícios JavaScript (parte 8)', $mig$Vamos fazer alguns exercícios de JavaScript? Chegou a hora de provar a si mesmo que todo o seu esforço está valendo a pena até aqui. Quando aprendemos e praticamos, solicitamos os nossos conhecimentos adquiridos. Então vamos lá! Não pule esse vídeo e faça todas as atividades propostas em JavaScript$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=slLoLLCd-k0', 16, true, 16, '2025-12-27 14:16:27'),
  ('programacao-em-javascript', 165, 'Próximos passos', $mig$O que você precisa aprender sobre JavaScript a partir de agora? Você conseguiu assistir todas as aulas do curso para iniciantes em JavaScript? Quer aprender um pouco mais de JavaScript avançado?$mig$, 'video', NULL, 'https://www.youtube.com/watch?v=roP93FA-NgU', 21, true, 17, '2025-12-27 14:18:42')
) as v(course_slug, old_id, title, descr, ltype,
         content, vurl, dur, free, sord, created)
join public.courses c on c.slug = v.course_slug
where not exists (select 1 from public.lessons l where l.course_id = c.id and l.title = v.title);

-- ── 4. Resumo (aparece nas mensagens do SQL Editor) ──
do $mig_sum$
declare
  v_cursos_mig int; v_aulas_mig int; v_cat int; v_cur int; v_les int;
begin
  select count(*) into v_cursos_mig from public.courses where slug in (
       'introducao-ao-desenvolvimento-web',
       'lingua-inglesa-fundamentos',
       'ingles-basico',
       'fundamentos-de-programacao',
       'programacao-em-php',
       'html5-e-css3-do-zero',
       'programacao-em-javascript');
  select count(*) into v_aulas_mig
    from public.lessons l join public.courses c on c.id = l.course_id
    where c.slug in (
       'introducao-ao-desenvolvimento-web',
       'lingua-inglesa-fundamentos',
       'ingles-basico',
       'fundamentos-de-programacao',
       'programacao-em-php',
       'html5-e-css3-do-zero',
       'programacao-em-javascript');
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
