-- ============================================================
-- Carsai LMS v2 — Schema completo do Supabase (PostgreSQL)
-- Plataforma de formação online da Carsai Mozambique
-- Importar via: SQL Editor do Supabase, instalador web ou CLI
-- ============================================================

-- ─── Extensões ────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Perfil de utilizadores (ligado ao auth.users) ────────────
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text,
  avatar_base64 text,
  role text not null default 'student' check (role in ('admin','instructor','student')),
  bio text,
  status text not null default 'active' check (status in ('active','suspended')),
  fcm_token text,
  preferences jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Trigger: cria perfil automaticamente no signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.email, 'student')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ─── Categorias ───────────────────────────────────────────────
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  icon text default 'BookOpen',
  status smallint not null default 1,
  created_at timestamptz not null default now()
);

-- ─── Cursos ───────────────────────────────────────────────────
create table if not exists courses (
  id uuid primary key default uuid_generate_v4(),
  instructor_id uuid not null references profiles(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  title text not null,
  slug text not null,
  description text,
  short_description text,
  thumbnail_base64 text,
  price numeric(10,2) not null default 0,
  discount_price numeric(10,2),
  currency text not null default 'MZN',
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  language text not null default 'Português',
  duration integer,
  is_featured boolean not null default false,
  is_free boolean not null default false,
  status text not null default 'draft' check (status in ('draft','pending','published','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_courses_instructor on courses(instructor_id);
create index if not exists idx_courses_status on courses(status);

-- ─── Aulas ────────────────────────────────────────────────────
create table if not exists lessons (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references courses(id) on delete cascade,
  title text not null,
  description text,
  lesson_type text not null default 'video' check (lesson_type in ('video','text','pdf','quiz','assignment')),
  content text,
  video_url text,
  pdf_base64 text,
  quiz_id uuid,
  duration integer default 15,
  is_free boolean not null default false,
  sort_order integer not null default 0,
  status smallint not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists idx_lessons_course on lessons(course_id);

-- ─── Quizzes / Testes ─────────────────────────────────────────
create table if not exists quizzes (
  id uuid primary key default uuid_generate_v4(),
  lesson_id uuid references lessons(id) on delete set null,
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  passing_score integer not null default 70,
  time_limit integer,
  created_at timestamptz not null default now()
);

create table if not exists quiz_questions (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  question_type text not null default 'multiple_choice' check (question_type in ('multiple_choice','short_answer')),
  question_text text not null,
  options jsonb,
  correct_answer text not null default '',
  points integer not null default 10,
  sort_order integer not null default 0
);

create table if not exists quiz_attempts (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  lesson_id uuid references lessons(id) on delete set null,
  user_id uuid not null references profiles(id) on delete cascade,
  answers jsonb,
  score numeric(5,2) not null default 0,
  status text not null default 'submitted' check (status in ('in_progress','submitted','graded')),
  feedback text,
  created_at timestamptz not null default now()
);

-- ─── Inscrições e progresso ───────────────────────────────────
create table if not exists enrollments (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references courses(id) on delete cascade,
  student_id uuid not null references profiles(id) on delete cascade,
  progress integer not null default 0 check (progress between 0 and 100),
  is_completed boolean not null default false,
  status text not null default 'active' check (status in ('active','cancelled','completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(course_id, student_id)
);

create table if not exists lesson_progress (
  id uuid primary key default uuid_generate_v4(),
  enrollment_id uuid references enrollments(id) on delete cascade,
  lesson_id uuid not null references lessons(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  is_completed boolean not null default false,
  completed_at timestamptz,
  unique(lesson_id, user_id)
);

-- ─── Pagamentos e cupons ──────────────────────────────────────
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  method text not null,
  reference text,
  proof_base64 text,
  amount numeric(10,2) not null default 0,
  currency text not null default 'MZN',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_payments_status on payments(status);

create table if not exists coupons (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique,
  discount_percent integer not null default 0,
  max_uses integer not null default 100,
  uses integer not null default 0,
  valid_until timestamptz,
  status smallint not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  payment_id uuid references payments(id) on delete set null,
  number text not null,
  amount numeric(10,2) not null default 0,
  currency text not null default 'MZN',
  status text not null default 'pending' check (status in ('paid','pending','cancelled')),
  created_at timestamptz not null default now()
);

-- ─── Certificados ─────────────────────────────────────────────
create table if not exists certificates (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  serial text not null unique,
  issued_at timestamptz not null default now()
);

-- ─── Avaliações ───────────────────────────────────────────────
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references courses(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique(course_id, user_id)
);

-- ─── Blog ─────────────────────────────────────────────────────
create table if not exists posts (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  slug text not null,
  excerpt text,
  content text,
  cover_base64 text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

create table if not exists comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- ─── Notificações ─────────────────────────────────────────────
create table if not exists notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade, -- null = global
  title text not null,
  message text not null default '',
  link text,
  type text default 'info',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ─── Mensagens (chat interno) ─────────────────────────────────
create table if not exists conversations (
  id uuid primary key default uuid_generate_v4(),
  participant1 uuid not null references profiles(id) on delete cascade,
  participant2 uuid not null references profiles(id) on delete cascade,
  updated_at timestamptz not null default now(),
  unique(participant1, participant2)
);

create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_messages_conv on messages(conversation_id);

-- ─── Suporte (tickets) ────────────────────────────────────────
create table if not exists tickets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  subject text not null,
  category text default 'Geral',
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now()
);

create table if not exists ticket_replies (
  id uuid primary key default uuid_generate_v4(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─── Trabalhos práticos ───────────────────────────────────────
create table if not exists assignments (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references courses(id) on delete cascade,
  lesson_id uuid references lessons(id) on delete set null,
  title text not null,
  description text,
  due_date timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists assignment_submissions (
  id uuid primary key default uuid_generate_v4(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text,
  file_base64 text,
  grade numeric(5,2),
  feedback text,
  status text not null default 'submitted' check (status in ('submitted','graded')),
  created_at timestamptz not null default now()
);

-- ─── Logs e chatbot IA ────────────────────────────────────────
create table if not exists activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete set null,
  user_name text,
  action text not null,
  details text,
  created_at timestamptz not null default now()
);

create table if not exists ai_conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  scope text not null default 'public' check (scope in ('public','student','instructor','admin')),
  provider text default 'zai',
  updated_at timestamptz not null default now()
);

create table if not exists ai_messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid references ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  tokens integer,
  created_at timestamptz not null default now()
);

create table if not exists api_tokens (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  token text not null unique,
  permissions jsonb default '[]'::jsonb,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ─── Configurações do site (key-value) ────────────────────────
create table if not exists site_settings (
  key text primary key,
  value jsonb
);

insert into site_settings (key, value) values
  ('site_name', '"Carsai LMS"'),
  ('site_tagline', '"Aprende hoje, lidera amanhã"'),
  ('currency', '"MZN"'),
  ('contact_email', '"carsaimozambique@gmail.com"'),
  ('support_email', '"suporte.carsaimz@gmail.com"'),
  ('installed', 'false')
on conflict (key) do nothing;

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
alter table profiles enable row level security;
alter table categories enable row level security;
alter table courses enable row level security;
alter table lessons enable row level security;
alter table quizzes enable row level security;
alter table quiz_questions enable row level security;
alter table quiz_attempts enable row level security;
alter table enrollments enable row level security;
alter table lesson_progress enable row level security;
alter table payments enable row level security;
alter table coupons enable row level security;
alter table invoices enable row level security;
alter table certificates enable row level security;
alter table reviews enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table notifications enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table tickets enable row level security;
alter table ticket_replies enable row level security;
alter table assignments enable row level security;
alter table assignment_submissions enable row level security;
alter table activity_logs enable row level security;
alter table ai_conversations enable row level security;
alter table ai_messages enable row level security;
alter table api_tokens enable row level security;
alter table site_settings enable row level security;

-- Helper: é admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- Helper: instrutor dono do curso
create or replace function public.owns_course(course_uuid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from courses where id = course_uuid and instructor_id = auth.uid());
$$;

-- profiles
drop policy if exists "profiles_public_read" on profiles;
create policy "profiles_public_read" on profiles for select using (true);
drop policy if exists "profiles_self_update" on profiles;
create policy "profiles_self_update" on profiles for update using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_admin_insert" on profiles;
create policy "profiles_admin_insert" on profiles for insert with check (public.is_admin());
drop policy if exists "profiles_admin_delete" on profiles;
create policy "profiles_admin_delete" on profiles for delete using (public.is_admin());

-- categorias: leitura pública, escrita admin
drop policy if exists "cats_read" on categories;
create policy "cats_read" on categories for select using (true);
drop policy if exists "cats_admin_write" on categories;
create policy "cats_admin_write" on categories for all using (public.is_admin()) with check (public.is_admin());

-- cursos: leitura pública de publicados, escrita pelo dono
drop policy if exists "courses_read" on courses;
create policy "courses_read" on courses for select using (status = 'published' or instructor_id = auth.uid() or public.is_admin());
drop policy if exists "courses_owner_write" on courses;
create policy "courses_owner_write" on courses for insert with check (instructor_id = auth.uid() or public.is_admin());
drop policy if exists "courses_owner_update" on courses;
create policy "courses_owner_update" on courses for update using (instructor_id = auth.uid() or public.is_admin());
drop policy if exists "courses_owner_delete" on courses;
create policy "courses_owner_delete" on courses for delete using (instructor_id = auth.uid() or public.is_admin());

-- aulas/quizzes: leitura pública, escrita pelo dono do curso
drop policy if exists "lessons_read" on lessons;
create policy "lessons_read" on lessons for select using (true);
drop policy if exists "lessons_write" on lessons;
create policy "lessons_write" on lessons for all using (
  public.is_admin() or exists(select 1 from courses c where c.id = lessons.course_id and c.instructor_id = auth.uid())
) with check (
  public.is_admin() or exists(select 1 from courses c where c.id = lessons.course_id and c.instructor_id = auth.uid())
);

drop policy if exists "quizzes_read" on quizzes;
create policy "quizzes_read" on quizzes for select using (true);
drop policy if exists "quizzes_write" on quizzes;
create policy "quizzes_write" on quizzes for all using (
  public.is_admin() or exists(select 1 from courses c where c.id = quizzes.course_id and c.instructor_id = auth.uid())
) with check (
  public.is_admin() or exists(select 1 from courses c where c.id = quizzes.course_id and c.instructor_id = auth.uid())
);

drop policy if exists "qq_read" on quiz_questions;
create policy "qq_read" on quiz_questions for select using (true);
drop policy if exists "qq_write" on quiz_questions;
create policy "qq_write" on quiz_questions for all using (
  public.is_admin() or exists(select 1 from quizzes q join courses c on c.id = q.course_id where q.id = quiz_questions.quiz_id and c.instructor_id = auth.uid())
) with check (
  public.is_admin() or exists(select 1 from quizzes q join courses c on c.id = q.course_id where q.id = quiz_questions.quiz_id and c.instructor_id = auth.uid())
);

-- tentativas de quiz: cada utilizador gerencia as suas; instrutor do curso lê
drop policy if exists "qa_read" on quiz_attempts;
create policy "qa_read" on quiz_attempts for select using (user_id = auth.uid() or public.is_admin() or exists(select 1 from quizzes q join courses c on c.id = q.course_id where q.id = quiz_attempts.quiz_id and c.instructor_id = auth.uid()));
drop policy if exists "qa_insert" on quiz_attempts;
create policy "qa_insert" on quiz_attempts for insert with check (user_id = auth.uid());
drop policy if exists "qa_update" on quiz_attempts;
create policy "qa_update" on quiz_attempts for update using (public.is_admin() or exists(select 1 from quizzes q join courses c on c.id = q.course_id where q.id = quiz_attempts.quiz_id and c.instructor_id = auth.uid()));

-- inscrições
drop policy if exists "enr_read" on enrollments;
create policy "enr_read" on enrollments for select using (student_id = auth.uid() or public.is_admin() or public.owns_course(course_id));
drop policy if exists "enr_insert" on enrollments;
create policy "enr_insert" on enrollments for insert with check (student_id = auth.uid() or public.is_admin());
drop policy if exists "enr_update" on enrollments;
create policy "enr_update" on enrollments for update using (student_id = auth.uid() or public.is_admin() or public.owns_course(course_id));
drop policy if exists "enr_delete" on enrollments;
create policy "enr_delete" on enrollments for delete using (public.is_admin());

-- progresso
drop policy if exists "lp_all" on lesson_progress;
create policy "lp_all" on lesson_progress for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "lp_read_instructor" on lesson_progress;
create policy "lp_read_instructor" on lesson_progress for select using (public.owns_course(course_id));

-- pagamentos: utilizador cria/lê os seus; admin gerencia tudo
drop policy if exists "pay_read" on payments;
create policy "pay_read" on payments for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "pay_insert" on payments;
create policy "pay_insert" on payments for insert with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "pay_admin_update" on payments;
create policy "pay_admin_update" on payments for update using (public.is_admin());
drop policy if exists "pay_admin_delete" on payments;
create policy "pay_admin_delete" on payments for delete using (public.is_admin());

-- cupons
drop policy if exists "coupon_read" on coupons;
create policy "coupon_read" on coupons for select using (true);
drop policy if exists "coupon_admin" on coupons;
create policy "coupon_admin" on coupons for all using (public.is_admin()) with check (public.is_admin());

-- faturas
drop policy if exists "inv_read" on invoices;
create policy "inv_read" on invoices for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "inv_admin" on invoices;
create policy "inv_admin" on invoices for all using (public.is_admin()) with check (public.is_admin());

-- certificados
drop policy if exists "cert_read" on certificates;
create policy "cert_read" on certificates for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "cert_admin" on certificates;
create policy "cert_admin" on certificates for all using (public.is_admin()) with check (public.is_admin());

-- avaliações
drop policy if exists "rev_read" on reviews;
create policy "rev_read" on reviews for select using (true);
drop policy if exists "rev_insert" on reviews;
create policy "rev_insert" on reviews for insert with check (user_id = auth.uid());
drop policy if exists "rev_delete" on reviews;
create policy "rev_delete" on reviews for delete using (user_id = auth.uid() or public.is_admin());
drop policy if exists "rev_update" on reviews;
create policy "rev_update" on reviews for update using (user_id = auth.uid() or public.is_admin());

-- blog
drop policy if exists "posts_read" on posts;
create policy "posts_read" on posts for select using (status = 'published' or author_id = auth.uid() or public.is_admin());
drop policy if exists "posts_write" on posts;
create policy "posts_write" on posts for insert with check (author_id = auth.uid());
drop policy if exists "posts_update" on posts;
create policy "posts_update" on posts for update using (author_id = auth.uid() or public.is_admin());
drop policy if exists "posts_delete" on posts;
create policy "posts_delete" on posts for delete using (author_id = auth.uid() or public.is_admin());

drop policy if exists "comments_read" on comments;
create policy "comments_read" on comments for select using (true);
drop policy if exists "comments_insert" on comments;
create policy "comments_insert" on comments for insert with check (user_id = auth.uid());
drop policy if exists "comments_delete" on comments;
create policy "comments_delete" on comments for delete using (user_id = auth.uid() or public.is_admin());

-- notificações: lê as suas + globais
drop policy if exists "notif_read" on notifications;
create policy "notif_read" on notifications for select using (user_id = auth.uid() or user_id is null);
drop policy if exists "notif_staff_insert" on notifications;
create policy "notif_staff_insert" on notifications for insert with check (
  public.is_admin() or exists(select 1 from profiles where id = auth.uid() and role = 'instructor')
);
drop policy if exists "notif_update" on notifications;
create policy "notif_update" on notifications for update using (user_id = auth.uid() or public.is_admin());
drop policy if exists "notif_admin_delete" on notifications;
create policy "notif_admin_delete" on notifications for delete using (public.is_admin());

-- chat
drop policy if exists "conv_read" on conversations;
create policy "conv_read" on conversations for select using (participant1 = auth.uid() or participant2 = auth.uid());
drop policy if exists "conv_insert" on conversations;
create policy "conv_insert" on conversations for insert with check (participant1 = auth.uid() or participant2 = auth.uid());
drop policy if exists "msg_read" on messages;
create policy "msg_read" on messages for select using (
  exists(select 1 from conversations c where c.id = messages.conversation_id and (c.participant1 = auth.uid() or c.participant2 = auth.uid()))
);
drop policy if exists "msg_insert" on messages;
create policy "msg_insert" on messages for insert with check (sender_id = auth.uid());

-- tickets
drop policy if exists "tick_read" on tickets;
create policy "tick_read" on tickets for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "tick_insert" on tickets;
create policy "tick_insert" on tickets for insert with check (user_id = auth.uid());
drop policy if exists "tick_update" on tickets;
create policy "tick_update" on tickets for update using (user_id = auth.uid() or public.is_admin());
drop policy if exists "tr_read" on ticket_replies;
create policy "tr_read" on ticket_replies for select using (
  public.is_admin() or exists(select 1 from tickets t where t.id = ticket_replies.ticket_id and t.user_id = auth.uid())
);
drop policy if exists "tr_insert" on ticket_replies;
create policy "tr_insert" on ticket_replies for insert with check (user_id = auth.uid());

-- assignments
drop policy if exists "asg_read" on assignments;
create policy "asg_read" on assignments for select using (true);
drop policy if exists "asg_write" on assignments;
create policy "asg_write" on assignments for all using (
  public.is_admin() or exists(select 1 from courses c where c.id = assignments.course_id and c.instructor_id = auth.uid())
) with check (
  public.is_admin() or exists(select 1 from courses c where c.id = assignments.course_id and c.instructor_id = auth.uid())
);
drop policy if exists "sub_read" on assignment_submissions;
create policy "sub_read" on assignment_submissions for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "sub_insert" on assignment_submissions;
create policy "sub_insert" on assignment_submissions for insert with check (user_id = auth.uid());
drop policy if exists "sub_update" on assignment_submissions;
create policy "sub_update" on assignment_submissions for update using (
  public.is_admin() or exists(select 1 from assignments a join courses c on c.id = a.course_id where a.id = assignment_submissions.assignment_id and c.instructor_id = auth.uid())
);

-- logs
drop policy if exists "logs_admin_read" on activity_logs;
create policy "logs_admin_read" on activity_logs for select using (public.is_admin());
drop policy if exists "logs_insert" on activity_logs;
create policy "logs_insert" on activity_logs for insert with check (auth.uid() is not null);

-- IA
drop policy if exists "aiconv_all" on ai_conversations;
create policy "aiconv_all" on ai_conversations for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "aimsg_all" on ai_messages;
create policy "aimsg_all" on ai_messages for all using (
  public.is_admin() or exists(select 1 from ai_conversations c where c.id = ai_messages.conversation_id and c.user_id = auth.uid())
) with check (
  public.is_admin() or exists(select 1 from ai_conversations c where c.id = ai_messages.conversation_id and c.user_id = auth.uid())
);

-- api_tokens
drop policy if exists "tokens_admin" on api_tokens;
create policy "tokens_admin" on api_tokens for all using (public.is_admin()) with check (public.is_admin());

-- site_settings: leitura pública (chaves sensíveis filtradas pela aplicação)
drop policy if exists "settings_read" on site_settings;
create policy "settings_read" on site_settings for select using (true);
drop policy if exists "settings_admin" on site_settings;
create policy "settings_admin" on site_settings for all using (public.is_admin()) with check (public.is_admin());


-- ============================================================
-- v2.3 — Depoimentos, Parceiros, Doações, Candidaturas
-- (idempotente: pode ser re-executado numa base existente)
-- ============================================================

-- ─── Depoimentos (testemunhos dos estudantes) ────────────────
create table if not exists testimonials (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete set null,
  name text not null,
  role text,
  avatar_base64 text,
  rating int not null default 5 check (rating between 1 and 5),
  content text not null,
  course_id uuid references courses(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists idx_testimonials_status on testimonials(status, created_at desc);

-- ─── Parceiros / Apoio / Financiadores ───────────────────────
create table if not exists partners (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  kind text not null default 'partner' check (kind in ('partner','supporter','funder')),
  logo_base64 text,
  website text,
  description text,
  sort_order int not null default 0,
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now()
);
create index if not exists idx_partners_kind on partners(kind, sort_order);

-- ─── Doações ─────────────────────────────────────────────────
create table if not exists donations (
  id uuid primary key default uuid_generate_v4(),
  donor_name text not null,
  email text,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  currency text not null default 'MZN',
  method text,
  reference text,
  proof_base64 text,
  message text,
  anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists idx_donations_status on donations(status, created_at desc);

-- ─── Candidaturas a parceria / financiamento ─────────────────
create table if not exists partner_applications (
  id uuid primary key default uuid_generate_v4(),
  org_name text not null,
  contact_name text,
  email text,
  phone text,
  kind text not null default 'partner' check (kind in ('partner','supporter','funder')),
  message text,
  status text not null default 'new' check (status in ('new','handled')),
  created_at timestamptz not null default now()
);

-- ─── RLS ─────────────────────────────────────────────────────
alter table testimonials enable row level security;
alter table partners enable row level security;
alter table donations enable row level security;
alter table partner_applications enable row level security;

-- testimonials: público lê aprovados; qualquer um submete (fica pendente); admin gere
drop policy if exists "testim_read" on testimonials;
create policy "testim_read" on testimonials for select using (status = 'approved' or public.is_admin());
drop policy if exists "testim_insert" on testimonials;
create policy "testim_insert" on testimonials for insert with check (status = 'pending');
drop policy if exists "testim_admin" on testimonials;
create policy "testim_admin" on testimonials for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "testim_del" on testimonials;
create policy "testim_del" on testimonials for delete using (public.is_admin());

-- partners: público lê activos; admin gere tudo
drop policy if exists "partners_read" on partners;
create policy "partners_read" on partners for select using (status = 'active' or public.is_admin());
drop policy if exists "partners_admin" on partners;
create policy "partners_admin" on partners for all using (public.is_admin()) with check (public.is_admin());

-- donations: público lê confirmadas; qualquer um doa (fica pendente); admin gere
drop policy if exists "donations_read" on donations;
create policy "donations_read" on donations for select using (status = 'confirmed' or public.is_admin());
drop policy if exists "donations_insert" on donations;
create policy "donations_insert" on donations for insert with check (status = 'pending');
drop policy if exists "donations_admin" on donations;
create policy "donations_admin" on donations for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "donations_del" on donations;
create policy "donations_del" on donations for delete using (public.is_admin());

-- partner_applications: qualquer um candidata-se; admin lê e gere
drop policy if exists "papps_insert" on partner_applications;
create policy "papps_insert" on partner_applications for insert with check (true);
drop policy if exists "papps_admin" on partner_applications;
create policy "papps_admin" on partner_applications for all using (public.is_admin()) with check (public.is_admin());

-- ─── Recuperação de palavra-passe (v2.7) ─────────────────────
-- Tokens guardados apenas como hash; sem políticas RLS → só a service
-- role (API) acede. Expira em 1 hora e é invalidado após uso.
create table if not exists password_resets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_password_resets_token on password_resets(token_hash);
alter table password_resets enable row level security;
-- (sem políticas: apenas service role pode ler/gravar)

-- ─── Migração: slugs garantidos (v2.7) ───────────────────────
-- Cursos/posts/categorias criados sem slug ficam com um fallback
-- determinístico baseado no id (a API também gera slug a partir do título).
update courses set slug = 'curso-' || left(replace(id::text, '-', ''), 12) where coalesce(slug, '') = '';
update posts set slug = 'post-' || left(replace(id::text, '-', ''), 12) where coalesce(slug, '') = '';
update categories set slug = 'cat-' || left(replace(id::text, '-', ''), 12) where coalesce(slug, '') = '';

-- ============================================================
-- Gamificação (v2.8) — pontos, medalhas e leaderboard
-- ============================================================

-- Livro-razão de pontos: cada acção vale pontos uma única vez
-- (unique(user_id, action, ref_id) garante idempotência).
create table if not exists points_ledger (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('lesson','quiz','enrollment','course','certificate','review','manual')),
  ref_id text,
  points integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists idx_points_ledger_unique on points_ledger(user_id, action, coalesce(ref_id, ''));
create index if not exists idx_points_ledger_user on points_ledger(user_id, created_at desc);
alter table points_ledger enable row level security;
drop policy if exists "ledger_read_own" on points_ledger;
create policy "ledger_read_own" on points_ledger for select using (auth.uid() = user_id or public.is_admin());

-- Totais por utilizador (alimentam o leaderboard público)
create table if not exists user_points (
  user_id uuid primary key references auth.users(id) on delete cascade,
  points integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table user_points enable row level security;
drop policy if exists "upoints_read" on user_points;
create policy "upoints_read" on user_points for select using (true);

-- Catálogo de medalhas (admin edita; códigos reservados ao auto-award)
create table if not exists badges (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique,
  name text not null,
  description text,
  icon text not null default 'award',
  points_required integer not null default 0,
  auto_award boolean not null default true,
  created_at timestamptz not null default now()
);
alter table badges enable row level security;
drop policy if exists "badges_read" on badges;
create policy "badges_read" on badges for select using (true);
drop policy if exists "badges_admin" on badges;
create policy "badges_admin" on badges for all using (public.is_admin()) with check (public.is_admin());

-- Medalhas conquistadas
create table if not exists user_badges (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique(user_id, badge_id)
);
create index if not exists idx_user_badges_user on user_badges(user_id);
alter table user_badges enable row level security;
drop policy if exists "ubadges_read" on user_badges;
create policy "ubadges_read" on user_badges for select using (true);
drop policy if exists "ubadges_admin" on user_badges;
create policy "ubadges_admin" on user_badges for all using (public.is_admin()) with check (public.is_admin());

-- Catálogo inicial (nomes editáveis pelo admin; seeds em PT)
insert into badges (code, name, description, icon, points_required) values
  ('first_lesson', 'Primeiros Passos', 'Concluiu a primeira lição', 'play', 0),
  ('first_quiz', 'Mestre do Quiz', 'Passou no primeiro quiz', 'help-circle', 0),
  ('first_course', 'Formação Concluída', 'Concluiu o primeiro curso', 'graduation-cap', 0),
  ('first_certificate', 'Certificado Obtido', 'Recebeu o primeiro certificado', 'award', 0),
  ('points_100', '100 Pontos', 'Acumulou 100 pontos', 'star', 100),
  ('points_500', '500 Pontos', 'Acumulou 500 pontos', 'trophy', 500),
  ('points_1000', '1000 Pontos', 'Acumulou 1000 pontos', 'crown', 1000),
  ('points_2500', '2500 Pontos', 'Acumulou 2500 pontos', 'gem', 2500)
on conflict (code) do nothing;

-- ── RPC: adicionar pontos de forma idempotente ───────────────
create or replace function public.add_points(p_user uuid, p_action text, p_ref text, p_points integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into points_ledger (user_id, action, ref_id, points)
  values (p_user, p_action, p_ref, p_points)
  on conflict (user_id, action, coalesce(ref_id, '')) do nothing;
  if found then
    insert into user_points (user_id, points)
    values (p_user, p_points)
    on conflict (user_id) do update
      set points = user_points.points + excluded.points,
          updated_at = now();
  end if;
end;
$$;

-- ── RPC: atribuir automaticamente medalhas por critério ──────
create or replace function public.check_badges(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_badge uuid;
  v_count integer;
  v_points integer;
  v_code text;
begin
  -- primeira lição concluída
  if exists (select 1 from lesson_progress where user_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_lesson';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro quiz realizado
  if exists (select 1 from quiz_attempts where user_id = p_user) then
    select id into v_badge from badges where code = 'first_quiz';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro curso concluído
  if exists (select 1 from enrollments where student_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_course';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro certificado
  if exists (select 1 from certificates where user_id = p_user) then
    select id into v_badge from badges where code = 'first_certificate';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- limiares de pontos (badges points_N com auto_award activo)
  select coalesce((select points from user_points where user_id = p_user), 0) into v_points;
  foreach v_code in array array['points_100','points_500','points_1000','points_2500'] loop
    if exists (
      select 1 from badges
      where code = v_code and auto_award and points_required <= v_points
    ) then
      select id into v_badge from badges where code = v_code;
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end loop;
end;
$$;


-- ============================================================
-- v2.9 — Banco de perguntas reutilizável + streak de estudo
-- ============================================================

-- Banco de perguntas: formadores guardam perguntas reutilizáveis entre quizzes
create table if not exists question_bank (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  question_type text not null default 'multiple_choice' check (question_type in ('multiple_choice','short_answer')),
  question_text text not null,
  options jsonb,
  correct_answer text not null default '',
  points integer not null default 10,
  tags text,
  created_at timestamptz not null default now()
);
create index if not exists idx_question_bank_owner on question_bank(owner_id, created_at desc);
alter table question_bank enable row level security;
drop policy if exists "qbank_read" on question_bank;
create policy "qbank_read" on question_bank for select
  using (auth.uid() = owner_id or public.is_admin());
drop policy if exists "qbank_write" on question_bank;
create policy "qbank_write" on question_bank for all
  using (auth.uid() = owner_id or public.is_admin())
  with check (auth.uid() = owner_id or public.is_admin());

-- Streak de estudo: dias seguidos com actividade (lição/quiz concluídos)
create table if not exists study_streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_study_date date,
  updated_at timestamptz not null default now()
);
alter table study_streaks enable row level security;
drop policy if exists "streak_read" on study_streaks;
create policy "streak_read" on study_streaks for select
  using (auth.uid() = user_id or public.is_admin());

-- v2.9: acção 'streak' entra na tabela de pontos (migração do check constraint)
alter table points_ledger drop constraint if exists points_ledger_action_check;
alter table points_ledger add constraint points_ledger_action_check
  check (action in ('lesson','quiz','enrollment','course','certificate','review','streak','manual'));

-- RPC: actualiza o streak diário (chamada pelo servidor após concluir lição/quiz).
-- Idempotente no mesmo dia; bónus de marcos idempotentes via points_ledger.
create or replace function public.touch_streak(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := current_date;
  v_last date;
  v_current integer;
  v_longest integer;
begin
  select last_study_date, current_streak, longest_streak
    into v_last, v_current, v_longest
  from study_streaks where user_id = p_user;

  if v_last is null then
    insert into study_streaks (user_id, current_streak, longest_streak, last_study_date)
    values (p_user, 1, 1, v_today)
    on conflict (user_id) do nothing;
    v_current := 1;
  elsif v_last = v_today then
    return; -- actividade de hoje já contabilizada
  elsif v_last = v_today - 1 then
    v_current := v_current + 1;
    v_longest := greatest(coalesce(v_longest, 0), v_current);
    update study_streaks
      set current_streak = v_current, longest_streak = v_longest,
          last_study_date = v_today, updated_at = now()
    where user_id = p_user;
  else
    v_current := 1;
    update study_streaks
      set current_streak = 1, longest_streak = greatest(coalesce(v_longest, 0), 1),
          last_study_date = v_today, updated_at = now()
    where user_id = p_user;
  end if;

  -- bónus em marcos (uma única vez por marco, idempotente)
  if v_current = 3 then perform public.add_points(p_user, 'streak', 'streak-3', 10);
  elsif v_current = 7 then perform public.add_points(p_user, 'streak', 'streak-7', 30);
  elsif v_current = 14 then perform public.add_points(p_user, 'streak', 'streak-14', 50);
  elsif v_current = 30 then perform public.add_points(p_user, 'streak', 'streak-30', 100);
  end if;

  perform public.check_badges(p_user);
end;
$$;

-- Medalhas de constância (points_required = dias de streak necessários)
insert into badges (code, name, description, icon, points_required) values
  ('streak_3', 'Constância', 'Estudou 3 dias seguidos', 'flame', 3),
  ('streak_7', 'Semana Perfeita', 'Estudou 7 dias seguidos', 'flame', 7),
  ('streak_14', 'Duas Semanas de Ferro', 'Estudou 14 dias seguidos', 'flame', 14),
  ('streak_30', 'Hábito de Campeão', 'Estudou 30 dias seguidos', 'flame', 30)
on conflict (code) do nothing;

-- v2.9: check_badges actualizado — inclui medalhas de streak
create or replace function public.check_badges(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_badge uuid;
  v_points integer;
  v_code text;
  v_streak integer;
begin
  if exists (select 1 from lesson_progress where user_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_lesson';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  if exists (select 1 from quiz_attempts where user_id = p_user) then
    select id into v_badge from badges where code = 'first_quiz';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  if exists (select 1 from enrollments where student_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_course';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  if exists (select 1 from certificates where user_id = p_user) then
    select id into v_badge from badges where code = 'first_certificate';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  select coalesce((select points from user_points where user_id = p_user), 0) into v_points;
  foreach v_code in array array['points_100','points_500','points_1000','points_2500'] loop
    if exists (select 1 from badges where code = v_code and auto_award and points_required <= v_points) then
      select id into v_badge from badges where code = v_code;
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end loop;

  -- v2.9: streak_N → points_required é o número de dias necessários
  select coalesce((select current_streak from study_streaks where user_id = p_user), 0) into v_streak;
  foreach v_code in array array['streak_3','streak_7','streak_14','streak_30'] loop
    if exists (select 1 from badges where code = v_code and auto_award and points_required <= v_streak) then
      select id into v_badge from badges where code = v_code;
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end loop;
end;
$$;


-- ============================================================
-- v2.10 — Logs do CarsaiBot + Desafios semanais
-- ============================================================

-- 1) Registo de conversas do CarsaiBot. Escrita/leitura apenas via service-role
--    (RLS activo sem políticas — a UI do admin lê através de /api/views).
create table if not exists chat_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  question text not null,
  reply text,
  provider text,
  page_route text,
  created_at timestamptz not null default now()
);
create index if not exists idx_chat_logs_created on chat_logs(created_at desc);
alter table chat_logs enable row level security;

-- 2) Acção 'challenge' entra no livro-razão de pontos (bónus semanal idempotente)
alter table points_ledger drop constraint if exists points_ledger_action_check;
alter table points_ledger add constraint points_ledger_action_check
  check (action in ('lesson','quiz','enrollment','course','certificate','review','streak','challenge','manual'));

-- 3) RPC claim_challenges: avalia os desafios da semana e atribui bónus ainda
--    não atribuídos (idempotente via points_ledger: 1 bónus por desafio/semana).
--    Desafios fixos: 3 lições +50 · 5 lições +80 · 2 quizzes +40 (semana = seg–dom).
create or replace function public.claim_challenges(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_week_start timestamptz := date_trunc('week', now());
  v_ref text := to_char(v_week_start, 'IYYY-"W"IW');
  v_lessons integer;
  v_quizzes integer;
begin
  select count(*) into v_lessons from points_ledger
    where user_id = p_user and action = 'lesson' and created_at >= v_week_start;
  select count(*) into v_quizzes from points_ledger
    where user_id = p_user and action = 'quiz' and created_at >= v_week_start;

  if v_lessons >= 3 then
    perform public.add_points(p_user, 'challenge', 'lessons_3:' || v_ref, 50);
  end if;
  if v_lessons >= 5 then
    perform public.add_points(p_user, 'challenge', 'lessons_5:' || v_ref, 80);
  end if;
  if v_quizzes >= 2 then
    perform public.add_points(p_user, 'challenge', 'quizzes_2:' || v_ref, 40);
  end if;

  perform public.check_badges(p_user);
end;
$$;

-- ============================================================
-- Fim do schema — Carsai LMS v2.10
-- ============================================================

-- ============================================================
-- v2.12 — Cupões end-to-end, notificações de medalha
-- (idempotente — seguro re-executar, não perde dados)
-- ============================================================

-- 1) Cupões restritos a curso/categoria (null = aplica a todos) e registo do
--    cupom usado no pagamento
alter table coupons add column if not exists course_id uuid references courses(id) on delete cascade;
alter table coupons add column if not exists category_id uuid references categories(id) on delete cascade;
alter table payments add column if not exists coupon_code text;
create index if not exists idx_payments_coupon on payments(coupon_code) where coupon_code is not null;
create index if not exists idx_coupons_course on coupons(course_id) where course_id is not null;

-- 2) check_badges v2.12 — ao conquistar uma medalha NOVA, cria notificação
--    in-app para o utilizador (tipo 'badge' → /student/leaderboard).
--    RETURNING id detecta se o insert criou linha (on conflict do nothing).
create or replace function public.check_badges(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_badge uuid;
  v_new uuid;
  v_points integer;
  v_streak integer;
  v_codes text[] := '{}';
begin
  if exists (select 1 from lesson_progress where user_id = p_user and is_completed) then
    v_codes := v_codes || 'first_lesson';
  end if;
  if exists (select 1 from quiz_attempts where user_id = p_user) then
    v_codes := v_codes || 'first_quiz';
  end if;
  if exists (select 1 from enrollments where student_id = p_user and is_completed) then
    v_codes := v_codes || 'first_course';
  end if;
  if exists (select 1 from certificates where user_id = p_user) then
    v_codes := v_codes || 'first_certificate';
  end if;

  select coalesce((select points from user_points where user_id = p_user), 0) into v_points;
  foreach v_code in array array['points_100','points_500','points_1000','points_2500'] loop
    if v_points >= coalesce((select points_required from badges where code = v_code), 2147483647) then
      v_codes := v_codes || v_code;
    end if;
  end loop;

  -- streak_N: points_required guarda o número de dias necessários
  select coalesce((select current_streak from study_streaks where user_id = p_user), 0) into v_streak;
  foreach v_code in array array['streak_3','streak_7','streak_14','streak_30'] loop
    if v_streak >= coalesce((select points_required from badges where code = v_code), 2147483647) then
      v_codes := v_codes || v_code;
    end if;
  end loop;

  foreach v_code in array v_codes loop
    select id into v_badge from badges where code = v_code and auto_award;
    if v_badge is not null then
      v_new := null;
      insert into user_badges (user_id, badge_id) values (p_user, v_badge)
        on conflict do nothing returning id into v_new;
      if v_new is not null then
        insert into notifications (user_id, title, message, link, type)
          select p_user, b.name, coalesce(b.description, ''), '/student/leaderboard', 'badge'
          from badges b where b.id = v_badge;
      end if;
    end if;
  end loop;
end;
$$;

-- 3) RPC increment_coupon_use: consome 1 uso do cupom quando um pagamento
--    com cupom é aprovado (só decrementa quando ainda há usos disponíveis)
create or replace function public.increment_coupon_use(p_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update coupons set uses = uses + 1
  where code = upper(p_code) and uses < max_uses;
$$;

-- ============================================================
-- v2.13 — Base de conhecimento do CarsaiBot (RAG próprio)
-- Chunks de conteúdo dos cursos (lições + descrição) com embeddings
-- opcionais (jsonb) e busca lexical via tsvector quando não há
-- provedor de embeddings — a IA responde com base nas aulas reais.
-- ============================================================

create table if not exists knowledge_chunks (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid references courses(id) on delete cascade,
  lesson_id uuid references lessons(id) on delete cascade,
  source text not null default 'lesson' check (source in ('lesson','course')),
  title text not null default '',
  content text not null,
  embedding jsonb,
  emb_model text,
  token_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_kc_course on knowledge_chunks(course_id);
create index if not exists idx_kc_lesson on knowledge_chunks(lesson_id);
alter table knowledge_chunks enable row level security;
drop policy if exists "kc_read" on knowledge_chunks;
create policy "kc_read" on knowledge_chunks for select using (true);

-- Coluna gerada para busca lexical em português (fallback quando não há embeddings)
alter table knowledge_chunks add column if not exists fts tsvector
  generated always as (to_tsvector('portuguese', coalesce(title, '') || ' ' || content)) stored;
create index if not exists idx_kc_fts on knowledge_chunks using gin (fts);

-- RPC de busca lexical (security definer — funciona com a chave pública)
create or replace function public.search_knowledge(p_query text, p_limit int default 6)
returns table (id uuid, course_id uuid, lesson_id uuid, source text, title text, content text)
language sql stable
security definer
set search_path = public
as $$
  select k.id, k.course_id, k.lesson_id, k.source, k.title, k.content
  from knowledge_chunks k
  where k.fts @@ websearch_to_tsquery('portuguese', p_query)
  order by ts_rank(k.fts, websearch_to_tsquery('portuguese', p_query)) desc
  limit least(greatest(p_limit, 1), 20);
$$;

grant execute on function public.search_knowledge(text, int) to anon, authenticated;

-- ============================================================
-- v2.14 — Programa de referências
-- ============================================================

-- Código de convite único por utilizador + quem convidou
alter table profiles add column if not exists referral_code text;
alter table profiles add column if not exists referred_by uuid references public.profiles(id) on delete set null;

create unique index if not exists profiles_referral_code_key
  on public.profiles(referral_code) where referral_code is not null;
create index if not exists profiles_referred_by_idx on public.profiles(referred_by);

-- ============================================================
-- v2.17 — Trilhas de aprendizagem (learning paths)
-- ============================================================

create table if not exists learning_paths (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text,
  short_description text,
  description text,
  thumbnail_base64 text,
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  status text not null default 'draft' check (status in ('draft','published')),
  is_featured boolean not null default false,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz default now()
);
create unique index if not exists learning_paths_slug_key on learning_paths(slug) where slug is not null;
create index if not exists idx_learning_paths_status on learning_paths(status);

-- cursos ordenados dentro da trilha
create table if not exists learning_path_items (
  id uuid primary key default uuid_generate_v4(),
  path_id uuid not null references learning_paths(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique(path_id, course_id)
);
create index if not exists idx_lpi_path on learning_path_items(path_id);
create index if not exists idx_lpi_course on learning_path_items(course_id);

-- inscrição do estudante na trilha (progresso é calculado dos enrollments dos cursos)
create table if not exists learning_path_enrollments (
  id uuid primary key default uuid_generate_v4(),
  path_id uuid not null references learning_paths(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique(path_id, user_id)
);
create index if not exists idx_lpe_path on learning_path_enrollments(path_id);
create index if not exists idx_lpe_user on learning_path_enrollments(user_id);

-- RLS (o servidor usa service-role; políticas mantêm leitura pública consistente)
alter table learning_paths enable row level security;
drop policy if exists "lp_read" on learning_paths;
create policy "lp_read" on learning_paths for select using (true);
alter table learning_path_items enable row level security;
drop policy if exists "lpi_read" on learning_path_items;
create policy "lpi_read" on learning_path_items for select using (true);
alter table learning_path_enrollments enable row level security;
drop policy if exists "lpe_read" on learning_path_enrollments;
create policy "lpe_read" on learning_path_enrollments for select using (true);

-- ── RAG institucional: chunks de páginas/blog no índice de conhecimento ──
alter table knowledge_chunks drop constraint if exists knowledge_chunks_source_check;
alter table knowledge_chunks add constraint knowledge_chunks_source_check
  check (source in ('lesson','course','page'));
create index if not exists idx_kc_source on knowledge_chunks(source);

-- ============================================================
-- v2.18 — Pagamentos automáticos, Loja (tags/molduras/VIP),
--         Anúncios e ficheiros na base de conhecimento
-- (idempotente — seguro re-executar, não perde dados)
-- ============================================================

-- ── Pagamentos automáticos: provedor + referência de checkout ──
alter table payments add column if not exists provider text;
alter table payments add column if not exists checkout_ref text;
create index if not exists idx_payments_checkout on payments(checkout_ref) where checkout_ref is not null;
alter table donations add column if not exists provider text;
alter table donations add column if not exists checkout_ref text;
create index if not exists idx_donations_checkout on donations(checkout_ref) where checkout_ref is not null;

-- ── RAG: ficheiros (PDF/TXT/MD) como fonte de conhecimento ──
alter table knowledge_chunks drop constraint if exists knowledge_chunks_source_check;
alter table knowledge_chunks add constraint knowledge_chunks_source_check
  check (source in ('lesson','course','page','file'));
alter table knowledge_chunks add column if not exists file_name text;
create index if not exists idx_kc_file on knowledge_chunks(file_name) where file_name is not null;

-- ── Loja: itens (tags, molduras de avatar, VIP) ──
create table if not exists shop_items (
  id uuid primary key default uuid_generate_v4(),
  kind text not null check (kind in ('tag','frame','vip')),
  name text not null,
  description text,
  icon text not null default '✨',
  color_from text not null default '#f97316',
  color_to text not null default '#e11d48',
  rarity text not null default 'common' check (rarity in ('common','rare','epic','legendary')),
  price_points integer not null default 100,
  duration_days integer,
  vip_only boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_shop_items_kind on shop_items(kind);

create table if not exists shop_purchases (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  item_id uuid not null references shop_items(id) on delete cascade,
  price_paid integer not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, item_id)
);
create index if not exists idx_shop_purchases_user on shop_purchases(user_id);

-- posse de cosméticos (tag/moldura) + estado equipado
create table if not exists user_cosmetics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  item_id uuid not null references shop_items(id) on delete cascade,
  equipped boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, item_id)
);
create index if not exists idx_user_cosmetics_user on user_cosmetics(user_id);

-- item de tag/moldura equipado + assinatura VIP
alter table profiles add column if not exists equipped_tag_id uuid references shop_items(id) on delete set null;
alter table profiles add column if not exists equipped_frame_id uuid references shop_items(id) on delete set null;
alter table profiles add column if not exists vip_until timestamptz;

alter table shop_items enable row level security;
drop policy if exists "shop_items_read" on shop_items;
create policy "shop_items_read" on shop_items for select using (true);
alter table shop_purchases enable row level security;
drop policy if exists "shop_purchases_read" on shop_purchases;
create policy "shop_purchases_read" on shop_purchases for select using (true);
alter table user_cosmetics enable row level security;
drop policy if exists "user_cosmetics_read" on user_cosmetics;
create policy "user_cosmetics_read" on user_cosmetics for select using (true);

-- ── Anúncios (HTML, JS, texto, imagem, vídeo — em base64 quando binário) ──
create table if not exists ads (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  placement text not null default 'home_top'
    check (placement in ('home_top','home_mid','home_bottom','courses_top','blog_top','student_dashboard','instructor_dashboard')),
  kind text not null default 'html' check (kind in ('html','js','text','image','video')),
  content text not null default '',
  link_url text,
  is_active boolean not null default true,
  priority integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_ads_placement on ads(placement) where is_active;
alter table ads enable row level security;
drop policy if exists "ads_read" on ads;
create policy "ads_read" on ads for select using (true);

-- ============================================================
-- v2.19 — Notificações (auditoria de envio) + Push (FCM-ready)
-- ============================================================

-- rastreio de envio: quem criou e por que canais foi entregue
alter table notifications add column if not exists created_by uuid references profiles(id) on delete set null;
alter table notifications add column if not exists emailed_at timestamptz;
alter table notifications add column if not exists pushed_at timestamptz;

-- tokens push multi-dispositivo (Firebase FCM depois; API já preparada)
create table if not exists push_tokens (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  token text not null unique,
  platform text not null default 'web', -- web | android | ios
  provider text not null default 'fcm',
  created_at timestamptz not null default now()
);
create index if not exists idx_push_tokens_user on push_tokens(user_id);
alter table push_tokens enable row level security;
drop policy if exists "push_tokens_own" on push_tokens;
create policy "push_tokens_own" on push_tokens for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ============================================================
-- Fim do schema — Carsai LMS v2.19
-- ============================================================

-- ============================================================
-- v2.20 — Editor SQL (gestor de base de dados do admin)
-- ============================================================
-- Permite ao painel de administração executar SQL directamente
-- (mesmo trabalho do editor do Supabase, sem sair da plataforma).
-- Segurança:
--  • SECURITY DEFINER, mas com verificação interna do papel do JWT:
--    apenas a service_role (chave do servidor, nunca exposta ao browser)
--    consegue executar; anon/authenticated ficam bloqueados (REVOKE + guard).
--  • SELECT devolve até max_rows linhas (omissão 500) em JSONB;
--    outras instruções (INSERT/UPDATE/DELETE/DDL) devolvem ok.
--  • A API /api/admin-db exige sessão de administrador e regista em activity_logs.
create or replace function public.exec_sql(query text, max_rows int default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  q text := btrim(coalesce(query, ''));
  cur refcursor;
  rec record;
  rows jsonb := '[]'::jsonb;
  n int := 0;
  lim int := greatest(coalesce(max_rows, 500), 1);
  first_word text;
begin
  -- guard: apenas service_role/postgres (a API do servidor usa a service key)
  if coalesce(current_setting('request.jwt.claim.role', true), '') not in ('service_role', 'postgres') then
    raise exception 'exec_sql: apenas o serviço pode executar SQL (usa a chave de serviço)';
  end if;
  if q = '' then
    raise exception 'exec_sql: consulta vazia';
  end if;
  -- detecta a primeira palavra útil (salta comentários de linha e de bloco)
  first_word := q;
  loop
    first_word := ltrim(first_word);
    exit when first_word = '';
    if left(first_word, 2) = '--' then
      if strpos(first_word, chr(10)) = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, chr(10)) + 1); end if;
    elsif left(first_word, 2) = '/*' then
      if strpos(first_word, '*/') = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, '*/') + 2); end if;
    else
      exit;
    end if;
  end loop;
  first_word := lower(split_part(coalesce(first_word, ' '), ' ', 1));
  if first_word in ('select', 'with', 'table', 'values', 'show') then
    open cur for execute q;
    loop
      fetch cur into rec;
      exit when not found;
      rows := rows || to_jsonb(rec);
      n := n + 1;
      exit when n >= lim;
    end loop;
    close cur;
    return jsonb_build_object('kind', 'select', 'rows', rows, 'count', n, 'truncated', (n >= lim));
  else
    execute q;
    return jsonb_build_object('kind', 'exec', 'ok', true);
  end if;
exception
  when others then
    begin
      if cur%isopen then close cur; end if;
    exception when others then null;
    end;
    raise;
end;
$$;

revoke all on function public.exec_sql(text, integer) from public;
revoke all on function public.exec_sql(text, integer) from anon;
revoke all on function public.exec_sql(text, integer) from authenticated;
grant execute on function public.exec_sql(text, integer) to service_role;

-- ============================================================
-- Fim do schema — Carsai LMS v2.20
-- ============================================================

-- ============================================================
-- v2.21 — Trabalhos (correcções) + Aulas ao vivo (webinars)
-- ============================================================

-- aula ao vivo: quando começa e onde entra (Google Meet / Zoom / Teams / Jitsi)
alter table lessons add column if not exists scheduled_at timestamptz;
alter table lessons add column if not exists live_url text;

-- o tipo 'live' passa a ser válido (constraint inline antiga chama-se lessons_lesson_type_check)
alter table lessons drop constraint if exists lessons_lesson_type_check;
alter table lessons add constraint lessons_lesson_type_check
  check (lesson_type in ('video','text','pdf','quiz','assignment','live'));

-- correcções: quando o formador atribuiu nota (auditoria + ordenação)
alter table assignment_submissions add column if not exists graded_at timestamptz;
alter table assignment_submissions add column if not exists updated_at timestamptz default now();

-- índice para a página "Trabalhos" do estudante
create index if not exists idx_submissions_user on assignment_submissions(user_id);

-- ============================================================
-- v2.22 — Trilhas sequenciais (pré-requisitos rígidos),
--         Facturação (número fiscal) e matrícula em lote
-- (idempotente — seguro re-executar, não perde dados)
-- ============================================================

-- ── Trilhas: modo sequencial — cada curso só abre depois de concluir o anterior ──
alter table learning_paths add column if not exists sequential boolean not null default false;

-- ── Facturação: metadados na tabela invoices (v1) que passa a ser usada ──
alter table invoices add column if not exists kind text not null default 'course';
alter table invoices add column if not exists donation_id uuid references donations(id) on delete set null;
alter table invoices add column if not exists seq integer not null default 0;
alter table invoices add column if not exists invoice_meta jsonb;

-- número único (INV-2026-000123) — usado pela função issue_invoice com retry
create unique index if not exists invoices_number_key on public.invoices(number);
create index if not exists idx_invoices_payment on public.invoices(payment_id);
create index if not exists idx_invoices_donation on public.invoices(donation_id);
create index if not exists idx_invoices_user on public.invoices(user_id);

-- Emite (ou devolve) a factura de um pagamento aprovado — idempotente, com
-- snapshot fiscal (dados da organização no momento da emissão) em invoice_meta.
create or replace function public.issue_invoice(p_payment_id uuid default null, p_donation_id uuid default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from now());
  v_seq int;
  v_number text;
  v_existing text;
  v_user uuid;
  v_amount numeric;
  v_currency text;
  v_meta jsonb;
  v_org text; v_nif text; v_addr text; v_note text;
  v_attempt int := 0;
begin
  -- idempotência: já existe factura para este pagamento/doação?
  if p_payment_id is not null then
    select number into v_existing from invoices where payment_id = p_payment_id limit 1;
  elsif p_donation_id is not null then
    select number into v_existing from invoices where donation_id = p_donation_id limit 1;
  end if;
  if v_existing is not null then
    return v_existing;
  end if;

  -- snapshot dos dados fiscais da organização (site_settings)
  select
    coalesce((select value #>> '{}' from site_settings where key = 'bill_org_name'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_nif'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_address'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_footer_note'), '')
  into v_org, v_nif, v_addr, v_note;

  if p_payment_id is not null then
    select p.user_id, p.amount, p.currency,
      jsonb_build_object(
        'buyer_name', coalesce(pr.full_name, ''),
        'buyer_email', coalesce(pr.email, ''),
        'item_title', coalesce(c.title, ''),
        'method', p.method,
        'reference', p.reference,
        'org_name', v_org, 'org_nif', v_nif, 'org_address', v_addr, 'footer_note', v_note
      )
      into v_user, v_amount, v_currency, v_meta
      from payments p
      left join profiles pr on pr.id = p.user_id
      left join courses c on c.id = p.course_id
      where p.id = p_payment_id;
    if v_user is null then
      return null;
    end if;
  elsif p_donation_id is not null then
    select null::uuid, d.amount, d.currency,
      jsonb_build_object(
        'buyer_name', coalesce(d.donor_name, ''),
        'buyer_email', coalesce(d.email, ''),
        'item_title', 'donation',
        'method', d.method,
        'reference', d.reference,
        'org_name', v_org, 'org_nif', v_nif, 'org_address', v_addr, 'footer_note', v_note
      )
      into v_user, v_amount, v_currency, v_meta
      from donations d
      where d.id = p_donation_id;
    if v_amount is null then
      return null;
    end if;
  else
    return null;
  end if;

  -- número sequencial por ano com retry (defesa contra corridas)
  loop
    v_attempt := v_attempt + 1;
    select coalesce(max(seq), 0) + 1 into v_seq from invoices where number like 'INV-' || v_year || '-%';
    v_number := 'INV-' || v_year || '-' || lpad(v_seq::text, 6, '0');
    begin
      insert into invoices (user_id, payment_id, donation_id, kind, number, seq, amount, currency, status, invoice_meta)
        values (v_user, p_payment_id, p_donation_id,
                case when p_payment_id is not null then 'course' else 'donation' end,
                v_number, v_seq, v_amount, coalesce(v_currency, 'MZN'), 'paid', v_meta);
      return v_number;
    exception when unique_violation then
      if v_attempt >= 5 then
        return null;
      end if;
    end;
  end loop;
end;
$$;

revoke all on function public.issue_invoice(uuid, uuid) from public, anon, authenticated;
grant execute on function public.issue_invoice(uuid, uuid) to service_role;

-- ============================================================
-- v2.23 — Assinatura Premium, Bolsas por mérito, IVA nas facturas
-- (idempotente — seguro re-executar, não perde dados)
-- ============================================================

-- ── Premium: pagamentos de assinatura (mensal/anual) — course_id fica a null ──
alter table payments add column if not exists prem_plan text
  check (prem_plan is null or prem_plan in ('monthly','yearly'));
create index if not exists idx_payments_prem on payments(prem_plan) where prem_plan is not null;

-- ── Bolsas por mérito: regras de desconto/inscrição grátis por critérios ──
create table if not exists merit_rules (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  kind text not null default 'percent' check (kind in ('percent','free')),
  percent integer not null default 0 check (percent between 0 and 100),
  min_points integer not null default 0,
  min_streak integer not null default 0,
  min_courses integer not null default 0,
  scope text not null default 'all' check (scope in ('all','course')),
  course_id uuid references courses(id) on delete cascade,
  status smallint not null default 1,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_merit_rules_status on merit_rules(status);
alter table merit_rules enable row level security;
drop policy if exists "merit_rules_read" on merit_rules;
create policy "merit_rules_read" on merit_rules for select using (true);
-- escrita apenas via service_role (API /api/data com políticas de admin)

-- ── Facturas com IVA: recomputa issue_invoice com taxa snapshot e itens premium ──
create or replace function public.issue_invoice(p_payment_id uuid default null, p_donation_id uuid default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from now());
  v_seq int;
  v_number text;
  v_existing text;
  v_user uuid;
  v_amount numeric;
  v_currency text;
  v_meta jsonb;
  v_org text; v_nif text; v_addr text; v_note text;
  v_tax_name text; v_tax_rate numeric;
  v_prem_plan text;
  v_attempt int := 0;
begin
  -- idempotência: já existe factura para este pagamento/doação?
  if p_payment_id is not null then
    select number into v_existing from invoices where payment_id = p_payment_id limit 1;
  elsif p_donation_id is not null then
    select number into v_existing from invoices where donation_id = p_donation_id limit 1;
  end if;
  if v_existing is not null then
    return v_existing;
  end if;

  -- snapshot dos dados fiscais da organização (site_settings)
  select
    coalesce((select value #>> '{}' from site_settings where key = 'bill_org_name'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_nif'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_address'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_footer_note'), ''),
    coalesce((select value #>> '{}' from site_settings where key = 'bill_tax_name'), 'IVA'),
    coalesce((select (value #>> '{}')::numeric from site_settings where key = 'bill_tax_rate'), 0)
  into v_org, v_nif, v_addr, v_note, v_tax_name, v_tax_rate;

  if p_payment_id is not null then
    select p.user_id, p.amount, p.currency, p.prem_plan,
      jsonb_build_object(
        'buyer_name', coalesce(pr.full_name, ''),
        'buyer_email', coalesce(pr.email, ''),
        'item_title', case
          when p.prem_plan = 'monthly' then 'premium_monthly'
          when p.prem_plan = 'yearly' then 'premium_yearly'
          else coalesce(c.title, '') end,
        'method', p.method,
        'reference', p.reference,
        'org_name', v_org, 'org_nif', v_nif, 'org_address', v_addr, 'footer_note', v_note
      )
      into v_user, v_amount, v_currency, v_prem_plan, v_meta
      from payments p
      left join profiles pr on pr.id = p.user_id
      left join courses c on c.id = p.course_id
      where p.id = p_payment_id;
    if v_user is null then
      return null;
    end if;
  elsif p_donation_id is not null then
    select null::uuid, d.amount, d.currency,
      jsonb_build_object(
        'buyer_name', coalesce(d.donor_name, ''),
        'buyer_email', coalesce(d.email, ''),
        'item_title', 'donation',
        'method', d.method,
        'reference', d.reference,
        'org_name', v_org, 'org_nif', v_nif, 'org_address', v_addr, 'footer_note', v_note
      )
      into v_user, v_amount, v_currency, v_meta
      from donations d
      where d.id = p_donation_id;
    if v_amount is null then
      return null;
    end if;
  else
    return null;
  end if;

  -- IVA (preço com imposto incluído — prática comum em Moçambique):
  -- líquido = total / (1 + taxa), imposto = total − líquido
  if v_tax_rate > 0 then
    v_meta := v_meta
      || jsonb_build_object(
        'tax_name', v_tax_name,
        'tax_rate', v_tax_rate,
        'net_amount', round(v_amount / (1 + v_tax_rate / 100.0), 2),
        'tax_amount', round(v_amount - (v_amount / (1 + v_tax_rate / 100.0)), 2)
      );
  end if;

  -- número sequencial por ano com retry (defesa contra corridas)
  loop
    v_attempt := v_attempt + 1;
    select coalesce(max(seq), 0) + 1 into v_seq from invoices where number like 'INV-' || v_year || '-%';
    v_number := 'INV-' || v_year || '-' || lpad(v_seq::text, 6, '0');
    begin
      insert into invoices (user_id, payment_id, donation_id, kind, number, seq, amount, currency, status, invoice_meta)
        values (v_user, p_payment_id, p_donation_id,
                case when p_payment_id is not null then 'course' else 'donation' end,
                v_number, v_seq, v_amount, coalesce(v_currency, 'MZN'), 'paid', v_meta);
      return v_number;
    exception when unique_violation then
      if v_attempt >= 5 then
        return null;
      end if;
    end;
  end loop;
end;
$$;

revoke all on function public.issue_invoice(uuid, uuid) from public, anon, authenticated;
grant execute on function public.issue_invoice(uuid, uuid) to service_role;

-- ============================================================
-- v2.24 — Rate limiting distribuído (RPC atómica) +
--         Medalha por avaliação de formadores
-- (idempotente — seguro re-executar, não perde dados)
-- ============================================================

-- Contadores de rate limit partilhados entre instâncias (Vercel serverless):
-- a API chama rate_limit_hit a cada pedido sensível — janela deslizante atómica.
create table if not exists public.rate_limits (
  bucket text primary key,
  hits integer not null default 0,
  window_start timestamptz not null default now()
);

alter table public.rate_limits enable row level security;
drop policy if exists "rl_service_only" on public.rate_limits;
-- sem políticas → apenas service_role (que ignora RLS) acede

create or replace function public.rate_limit_hit(p_bucket text, p_limit integer, p_window_secs integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_hits integer;
  v_retry integer := 0;
  v_ok boolean;
begin
  -- limpeza oportunista (1% dos pedidos): janelas de mais de 1 hora
  if random() < 0.01 then
    delete from public.rate_limits where window_start < v_now - interval '1 hour';
  end if;

  insert into public.rate_limits (bucket, hits, window_start)
  values (p_bucket, 0, v_now)
  on conflict (bucket) do nothing;

  -- SELECT ... FOR UPDATE garante atomicidade entre instâncias
  select hits into v_hits from public.rate_limits where bucket = p_bucket for update;

  if v_hits >= p_limit then
    -- dentro da janela actual? se a janela expirou, reinicia
    if (select window_start from public.rate_limits where bucket = p_bucket) + make_interval(secs => p_window_secs) < v_now then
      update public.rate_limits set hits = 1, window_start = v_now where bucket = p_bucket;
      v_ok := true; v_hits := 1;
    else
      v_ok := false;
      v_retry := ceil(extract(epoch from (
        (select window_start from public.rate_limits where bucket = p_bucket) + make_interval(secs => p_window_secs) - v_now
      )));
    end if;
  else
    update public.rate_limits set hits = hits + 1 where bucket = p_bucket returning hits into v_hits;
    v_ok := true;
  end if;

  return jsonb_build_object(
    'ok', v_ok,
    'remaining', case when v_ok then greatest(0, p_limit - v_hits) else 0 end,
    'retry_after', greatest(0, v_retry)::int
  );
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- v2.24: medalha por avaliar formadores (incentivo a feedback de qualidade)
insert into badges (code, name, description, icon, points_required) values
  ('first_review', 'Crítico Construtivo', 'Avaliou um formador pela primeira vez', 'star', 0)
on conflict (code) do nothing;

-- check_badges actualizado — reconhece a primeira avaliação de formador
create or replace function public.check_badges(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_badge uuid;
  v_count integer;
  v_points integer;
  v_code text;
begin
  -- primeira lição concluída
  if exists (select 1 from lesson_progress where user_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_lesson';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro quiz realizado
  if exists (select 1 from quiz_attempts where user_id = p_user) then
    select id into v_badge from badges where code = 'first_quiz';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro curso concluído
  if exists (select 1 from enrollments where student_id = p_user and is_completed) then
    select id into v_badge from badges where code = 'first_course';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- primeiro certificado
  if exists (select 1 from certificates where user_id = p_user) then
    select id into v_badge from badges where code = 'first_certificate';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- v2.24: primeira avaliação de formador
  if exists (select 1 from reviews where user_id = p_user) then
    select id into v_badge from badges where code = 'first_review';
    if v_badge is not null then
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end if;

  -- limiares de pontos (badges points_N com auto_award activo)
  select coalesce((select points from user_points where user_id = p_user), 0) into v_points;
  foreach v_code in array array['points_100','points_500','points_1000','points_2500'] loop
    if exists (
      select 1 from badges
      where code = v_code and auto_award and points_required <= v_points
    ) then
      select id into v_badge from badges where code = v_code;
      insert into user_badges (user_id, badge_id) values (p_user, v_badge) on conflict do nothing;
    end if;
  end loop;
end;
$$;




-- ============================================================
-- v2.26 — Premium por quota/cupão · cosméticos avançados · favoritos
-- ============================================================

-- ─── Assinatura Premium: benefícios em vez de acesso total ───
-- Em vez de desbloquear todos os cursos pagos, cada aprovação de
-- assinatura cria um "grant" com: quota de cursos à escolha (3-5,
-- configurável) + cupão gerado automaticamente com N usos (3-5).
-- O cupão vive na tabela coupons (discount 100%, usos limitados).
create table if not exists prem_grants (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  payment_id uuid references payments(id) on delete set null,
  plan text not null default 'monthly',
  course_quota integer not null default 4,
  courses_used integer not null default 0,
  coupon_code text,
  coupon_uses_total integer not null default 4,
  coupon_uses_left integer not null default 4,
  status text not null default 'active' check (status in ('active','expired','cancelled')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_prem_grants_user on prem_grants(user_id);
alter table prem_grants enable row level security;
drop policy if exists "prem_grants_own" on prem_grants;
create policy "prem_grants_own" on prem_grants for select
  using (user_id = auth.uid() or public.is_admin());

-- origem do VIP: 'shop' (comprado na loja, acesso total mantido) ou
-- 'premium' (assinatura — dá cosméticos VIP mas cursos só pela quota).
-- null = VIP antigo (pré-v2.26) → tratado como shop para não retirar acessos.
alter table profiles add column if not exists vip_source text;

-- ─── Cosméticos avançados: formas, animações, GIFs ───────────
-- shape: pill | rounded | square | hexagon | shield (tags) / ring | square | hexagon (molduras)
-- animation: none | shine | pulse | rainbow | bounce | float | glow
-- media_url: GIF/imagem (base64 data: ou URL) — moldura animada ou ícone animado da tag
-- text_color: cor do texto da tag (contraste com o gradiente)
alter table shop_items add column if not exists shape text not null default 'pill';
alter table shop_items add column if not exists animation text not null default 'none';
alter table shop_items add column if not exists media_url text;
alter table shop_items add column if not exists text_color text;

-- ─── Favoritos de cursos (wishlist) ──────────────────────────
create table if not exists course_wishlist (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, course_id)
);
create index if not exists idx_course_wishlist_user on course_wishlist(user_id);
create index if not exists idx_course_wishlist_course on course_wishlist(course_id);
alter table course_wishlist enable row level security;
drop policy if exists "course_wishlist_own" on course_wishlist;
create policy "course_wishlist_own" on course_wishlist for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ─── Novos cosméticos v2.26 (GIFs animados + formas + efeitos) ───
insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'Fogo Vivo', 'Tag animada com chamas a tremular (GIF)', '🔥', '#f97316', '#dc2626', 'epic', 450, null, 'pill', 'glow', 'data:image/gif;base64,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', null
where not exists (select 1 from shop_items where name = 'Fogo Vivo');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'Arco-íris', 'Tag lendária com arco-íris animado', '🌈', '#f43f5e', '#3b82f6', 'legendary', 900, null, 'pill', 'rainbow', null, null
where not exists (select 1 from shop_items where name = 'Arco-íris');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'Neon Cyber', 'Tag hexagonal neon com brilho ciano-magenta', '⚡', '#22d3ee', '#e879f9', 'epic', 600, null, 'hexagon', 'shine', null, '#0b1220'
where not exists (select 1 from shop_items where name = 'Neon Cyber');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'VIP Ouro', 'Tag blindada dourada com brilho — só para VIP', '👑', '#b45309', '#fbbf24', 'legendary', 1200, null, 'shield', 'shine', null, '#1c1917'
where not exists (select 1 from shop_items where name = 'VIP Ouro');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'Foguete', 'Tag com foguete a saltar', '🚀', '#6366f1', '#ec4899', 'rare', 350, null, 'rounded', 'bounce', null, null
where not exists (select 1 from shop_items where name = 'Foguete');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'tag', 'Raio Verde', 'Tag simples pulsante em verde', '💚', '#10b981', '#a3e635', 'common', 180, null, 'pill', 'pulse', null, null
where not exists (select 1 from shop_items where name = 'Raio Verde');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Arco-íris', 'Moldura animada com gradiente arco-íris (GIF)', '🌈', '#f43f5e', '#3b82f6', 'legendary', 1100, null, 'ring', 'none', 'data:image/gif;base64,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', null
where not exists (select 1 from shop_items where name = 'Moldura Arco-íris');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Ouro', 'Moldura dourada com brilho a atravessar (GIF)', '🏆', '#92400e', '#fbbf24', 'legendary', 1000, null, 'ring', 'none', 'data:image/gif;base64,R0lGODlhQABAAIUAAPzTWPjPVvXMVfHIUu7FUOzDT+rBTei+TOa8S+K5Sd61R9uyRdivQ9WrQdOpQNGnPs2kPcqhO8ifOcWbOMKYNsCWNLyTM7mQMbeOL7WLLrOJLbCGK6yCKah/J6Z9JaN5JKB2Ip50IJtxH5duHZVsG5NpGpFnGY5kF4thFYlfFIddE4RaEYBWD35UDntRDHhOCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQABwAAACwAAAAAQABAAAAI/wBfCBxIsKDBgwgTKkzooqHDhxAjSpxIsaLFixgzapzYoqPHjyBDihxJsiRJFihTqlzJsqXLlzBfrphJs6bNmzhz6tzJs6fPn0BzqhhKtKjRo0iTKl2qNIXTp1CjSp1KtarVqiiyat3KtavXr2DDgj1BtqzZs2jTql3Ltq3bt3DjqjVBt67du3jz6t3Ld2+Jv4ADCx5MuLDhw4ZJKF7MuLHjx5AjS448orLly5gza97MuTNnEaBDix5NurTp06hTq17NurXpELBjy55Nu7bt27hvg9jNu7fv38CDCx8u/IPx48iTK1/OvLnz59CjS5/O3IP169iza9/Ovbv37h3Ci/8fT768+fPo06PnwL69+/fw48ufT7++/fv488vfwL+///8ABijggAQWaOCBCCYooAYMNujggxBGKOGEFE6YwYUYZqjhhhx26OGHHmIg4ogklmjiiSimqGKKF7To4oswxijjjDTWSKMFOOao44489ujjj0AGKeSQRBbpYwVIJqnkkkw26eSTUD5JwZRUVmnllVhmqeWWWk7g5ZdghinmmGSWaeaZaKap5ppkSuDmm3DGKeecdNZpZ50R5Knnnnz26eefgAYKKASEFmrooYgmquiijDbq6KOQRqroA5RWaumlmGaq6aacburAp6CGKuqopJZq6qmmNqDqqqy26uqrsMbdKmusDNRq66245qrrrrz26uuvwAYr7K4LFGvsscgmq+yyzDbLrALQRivttNRWa+212Gar7bbcdmttAuCGK+645JZr7rnopqvuuuy2ay4C8MYr77z01mvvvfjee8C+/Pbr778AByzwwAIbYPDBCCes8MIMN+xwwwVELPHEFFds8cUYZ4wxARx37PHHIIcs8sgkjzzAySinrPLKLLfs8sswxyzzzDS3LMDNOOes88489+zzz0AHLfTQRPccwNFIJ6300kw37fTTTgMg9dRUV2311VhnrfXWXHft9ddYBwQAIfkEAQcALwAsAAAAAEAAQACF/NNY+M9W9cxU8chS7sVQ68JO571M47pK4LdI3bRG2rFE161C1atB0qg/zqU9y6I7x545xJo3wZc1vJMzuZAxto0vsogsr4UqrYMpqYAnpn0lpHokoXcjnXMgmW8elGsbkWcZjGIWiGMkh2EiiV8UhV8fhVwXg1oVglgQgFgWf1YSfVMPfFIMelALd04LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8ARYgYUcJEihQqVrRo4aKhw4cQI0qcSHGiQIIGESpcyLGjx48gQ4ocebHgwYQLWahcybKly5cwY8IsmRElixU4c+rcybOnz58+aZ5UyAKF0aNIkypdyrQpU6EaWxR1SrWqVaVQbZ64yrXr0qwKV5AYS7as2bNo06pNC7bFihdw48qdS7eu3bt2264Iwbev37+AAwseLLgtCsKIEysObBiE48eQI0ueTLkyZcN4M2veXNfwh8+gQ4seTbq06dKeT6tezXq0YQ+wY8ueTbu27du2DXfAzbu3b9ptT3QYTry48ePIkytPHpzD8ufQox9va4KD9evYs2vfzr0797YkNnj/H0++vHawLkho2MC+vfv38OPLnx8fPYkMnPPr7zzQpMb0GQQo4IAEFmjggQgeaB8GCTbo4IMF2ncBBhRWaOGFGGao4YYZoheCBReEKOKIJJZo4okomuihBSy26OKLMMYo44wyelgBjTjmqCOMNlbg449ABinkkEQWOaSHFBip5JJMCunhBPtFuR96IEhpJWdUSnDllndRGYEEYIYp5phklmnmmWV6ieaabLZJJpUQRCDnnHTWaeedeOZ5J5UPQODnn4AGKuighBY6KHof9Gnooow2GiiiDjwg6aSUVmrppZhmeimiDWjq6aegWsqpA6SWauqpqKaq6qqpIspAA7DG3yrrrLTWauuttaLnwQK49urrr7TqqgCXxM4l7ALIJqvsssw26+yzzeqagALUVmvttdhmq+222eqKALfghisutroekMC56Kar7rrstusuu+UiIO+89NZr77345nsveh0YoO+/AAdsL78GHGDwwQgnrPDCDDe8ML8FGCDxxBRXbPHFGGd8McQad+zxxxbzS0ABJJds8skop6zyyinzOwDLMMcsM8rocTBAsTi/ULMAORdbcwA9E/uzAEQXbfTRSCet9NJJ1wwA01BHLTXS6G0AQNBcVo111v3VtIILG2y9ZUAAIfkEAQcALAAsAAAAAEAAQACF/NNY985W8slS7MNP5rxL4LdI3LNF161C0ac+y6I8x545xJo3wZc1vZQzupExt44vtIotsYcsroQqq4EoqH8nm3tBo3kknXMglXQ4mW8elWwbkm8yjmoujGcokmgajWMWiGIjiV8UhF4dhFwXg1oVglgQf1cWflURflQOe1MQe1EMd00KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AKwisgAHDhg0cOHToAAKEiBEmTJxIoWKFxYsYM2rcyHHjQIIGESpk6BCiRIoqUqpcybKly5cuPxY8mHBhw4cRJ8LcybNnSpkha5LEeVIFiqNIkypdyrQpU6A0R940qRPFiatYs2rdyrXrVqgibZbMSREFi7No06pdy7btWrBCp5JV4bau3bss4EodW7QE3r+A9YolqtMv4MN1BQ+lSpHEhxCQI0ueTLmy5cmK5RZ1/KGz58+gQ4seDTozX50hPJBezZq1acIUU3uYTbu27du4c9t+zXhFCA26gwsXzpvsig8akitfzry58+fNi588jrg6W+kTqVvffhZ7ihUeuHP/9w5e/HbyHiyoX8++vfv38N2T1xC/vv378ync389ffX4KAAYo4IAEFmjggORlMMGBDDbYYIISTCDhhBRWaOGFGFZI3gUSdOjhhyCGKOKIIW4YAYkoppjihhBE4OKLMMYo44w0xkieBRDkqOOOPPbo44893vgAkEQWWeSNDjyg5JJMNunkk1A2eWMDDlRp5ZVYZqnlllhOyeWXYIJJHgUMNGDmmWimqeaabKY55gLmVUfeBHDGedicCth550AzhbWYcRLouadAfcZ12ncSJCDoX+QlmsCjkEYq6aSUViopeREgYOmmnHKKKQKghirqqKSWaiqp5EFwwKmsttpqqqu6vCrrrAiQ98ABuOaq66689uorr7YasChe5DlgwK/IJptssQUY4Oyz0EYr7bTURkteA81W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W0//h80ZMW3QjHGThswbNWXgrDETJn949ufFt0c/3n168u/Vlw322mb1HYddevox1517/0Un3nwEGncdevktx117/kEXnnwDFmfdefgptx17/T0HXnwCEledefclp916/Dn3HXwBDkddefYhl516+zXn3XsASgehhyzqiKCFJMoIpIMcqoijgRSKCKOPDGqIoo30SQiiizwqiKGJNArZ4Yo5HljhiDH+2OCGKd5Y4IQhvtjjghmeWON4EX7Y4o4JXljijEE+OOaTcHLZZ5JqWnnnkGRCGWeXfiq55pV4EllmlHJ6+eeSbGKZZ5FmSjnnl4Ay2WaWehp55pR0ghlok25q/7nnkWhSWWeYgjr55pZ8IplmlXaKqausqoqqqaSKChtrqqFmGmmiwea6LKiYQooosLjCiiq1jx76662vnvrppd36aqurpnpqqaOGmttqqZ1W2mihvdb6LqeUMkoor7SySiq+iw6666yrjrrppAEPy2y13p4Lb74CE9ustd+iG6++Axfr7LXgpivvvgQb+yy24ao7L78FHwtttuKuS2+/BiMbrbbjsluvvwcnK+225LZr778IK8uzzTCrTLLHGEvMsLtA60yzyyiLzLHFECvMrc84y8yyySBrTLHDAAtd88spj9zxxREvXO7POc/c8skhb1zxwwlP2/PNMa9c8scZT0jc8L1B7zx21HKDHfjTcHv9d9Nuc9330mxrvXfSamOd99FoW3130WZTXffQZEs9d9iCQx3314A7/XbXfjPd9tZ8K7121npbFhAAIfkEAQcAMAAsAAAAAEAAQACF6d+76Ny35tq15Niz4taw4NOs3tGq3c6n28yl2cqh18if1sWc1MOa0sGW0L+Uz7yQzbqOy7iMybaJx7OFxbGDxK6Awat8vqh4vKRzuKBvtZxps5pnsphksJZirpNerJFbqo1Yp4pTpYhRpIVNooNLoIFJnn9Gm3tBmXg9l3Y7lXM3k3E0km4ykGwwjmosjGgqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFSRAcMAADAIDBAQAACCAgAEEChg4gCCBggUMGjh4ACGChAkUKliwcAEDhgwZNGzg0MHDBxAgQogYQaKEiRMnUKRQsYJFCxcvBBI0iFAhQ4cQJVK0iFEjR48gRZI0iVIlS5cwZdK0iVMnT59AhRY8mHBhw4cRJ1a8mHFjx48hR5Y8mXJly5cxZ9a8mXNnz59BB44tahZp2qVsnb6NKpdq3at4te7t6hds4KFkjZ5NqpZp26dwpc6tahdr3q18vf4NK5ho2aNola5t6hZq3Kl0rd7Nqpdr36+AxbrWbFi2Z8W2RTvWbVqyb9WWhWcuHLtz4tqhG+cuHbl36srBW0//h80ZMW3QjHGThswbNWXgrDETJn949ufFt0c/3n168u/Vlw322mb1HYddevox1517/0Un3nwEGncdevktx117/kEXnnwDFmfdefgptx17/T0HXnwCEledefclp916/Dn3HXwBDkddefYhl516+zXn3XsASgehhyzqiKCFJMoIpIMcqoijgRSKCKOPDGqIoo30SQiiizwqiKGJNArZ4Yo5HljhiDH+2OCGKd5Y4IQhvtjjghmeWON4EX7Y4o4JXljijEE+OOaTcHLZZ5JqWnnnkGRCGWeXfiq55pV4EllmlHJ6+eeSbGKZZ5FmSjnnl4Ay2WaWehp55pR0ghlok25q/7nnkWhSWWeYgjr55pZ8IplmlXaKqausqoqqqaSKChtrqqFmGmmiwea6LKiYQooosLjCiiq1jx76662vnvrppd36aqurpnpqqaOGmttqqZ1W2mihvdb6LqeUMkoor7SySiq+iw6666yrjrrppAEPy2y13p4Lb74CE9ustd+iG6++Axfr7LXgpivvvgQb+yy24ao7L78FHwtttuKuS2+/BiMbrbbjsluvvwcnK+225LZr778IK8uzzTCrTLLHGEvMsLtA60yzyyiLzLHFECvMrc84y8yyySBrTLHDAAtd88spj9zxxREvXO7POc/c8skhb1zxwwlP2/PNMa9c8scZT0jc8L1B7zx21HKDHfjTcHv9d9Nuc9330mxrvXfSamOd99FoW3130WZTXffQZEs9d9iCQx3314A7/XbXfjPd9tZ8K7121npbFhAAIfkEAQcAMAAsAAAAAEAAQACF6t+76N2559y35tu25dm049ey49aw4tWu4dSu4NOr39Gq3tCp3c+o3M2m28uj2cmh2Mif18ed1cWb08KZ0cCV0L6Sz72RzryQzLmNy7mNyreLyraIyLSGxrGDxbCCxK+Bwat8v6l6vqd2vKV0uqJxuKBvt55rtZxosphlrpRfrJBaqY1XpolTpYdPooRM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ChtrqqFmGmmiwea6LKiYQooosLjCiiq1jx76662vnvrppd36aqurpnpqqaOGmttqqZ1W2mihvdb6LqeUMkoor7SySiq+iw6666yrjrrppAEPy2y13p4Lb74CE9ustd+iG6++Axfr7LXgpivvvgQb+yy24ao7L78FHwtttuKuS2+/BiMbrbbjsluvvwcnK+225LZr778IK8uzzTCrTLLHGEvMsLtA60yzyyiLzLHFECvMrc84y8yyySBrTLHDAAtd88spj9zxxREvXO7POc/c8skhb1zxwwlP2/PNMa9c8scZT0jc8L1B7zx21HKDHfjTcHv9d9Nuc9330mxrvXfSamOd99FoW3130WZTXffQZEs9d9iCQx3314A7/XbXfjPd9tZ8K7121npbFhAAIfkEAQcAMAAsAAAAAEAAQACF6t+76N2559y35dm049ey49aw4tWu4dSu4NOr39Gq3c+o3M2m28uj2cmh2Mif1sad1MOZ0b+Uz72RzLqOyraJyLSHxbCCw61/wat8v6h4vaZ1uqNyt55stJtnspllsJVirZJcq5BaqYxWpohRpIZOooRMoIJKnn5Fm3tAmXk+mHY8lXM3knAzkG0wjmosi2YoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AX7hw0YLFihUqUqA4ccJECRIjRIgIAeLDBw8dOHDYsEFDBgwXLFioQGHCBAkRIEB44IDBAgUJDhQYICAAAAACBhAwgCDBAgYNBBI0iFAhQ4cQJVK0iFEjR48gRZI0iVIlS5cwZdK0iVMnT59AhRY8mHBhw4cRJ1a8mHFjx48hR5Y8mXJly5cxZ9a8mXNnz59BB44tahZp2qVsnb6NKpdq3at4te7t6hds4KFkjZ5NqpZp26dwpc6tahdr3q18vf4NK5ho2aNola5t6hZq3Kl0rd7Nqpdr36+AxbrWbFi2Z8W2RTvWbVqyb9WWhWcuHLtz4tqhG+cuHbl36srBW0//h80ZMW3QjHGThswbNWXgrDETJn949ufFt0c/3n168u/Vlw322mb1HYddevox1517/0Un3nwEGncdevktx117/kEXnnwDFmfdefgptx17/T0HXnwCEledefclp916/Dn3HXwBDkddefYhl516+zXn3XsASgehhyzqiKCFJMoIpIMcqoijgRSKCKOPDGqIoo30SQiiizwqiKGJNArZ4Yo5HljhiDH+2OCGKd5Y4IQhvtjjghmeWON4EX7Y4o4JXljijEE+OOaTcHLZZ5JqWnnnkGRCGWeXfiq55pV4EllmlHJ6+eeSbGKZZ5FmSjnnl4Ay2WaWehp55pR0ghlok25q/7nnkWhSWWeYgjr55pZ8IplmlXaKqausqoqqqaSKChtrqqFmGmmiwea6LKiYQooosLjCiiq1jx76662vnvrppd36aqurpnpqqaOGmttqqZ1W2mihvdb6LqeUMkoor7SySiq+iw6666yrjrrppAEPy2y13p4Lb74CE9ustd+iG6++Axfr7LXgpivvvgQb+yy24ao7L78FHwtttuKuS2+/BiMbrbbjsluvvwcnK+225LZr778IK8uzzTCrTLLHGEvMsLtA60yzyyiLzLHFECvMrc84y8yyySBrTLHDAAtd88spj9zxxREvXO7POc/c8skhb1zxwwlP2/PNMa9c8scZT0jc8L1B7zx21HKDHfjTcHv9d9Nuc9330mxrvXfSamOd99FoW3130WZTXffQZEs9d9iCQx3314A7/XbXfjPd9tZ8K7121npbFhAAIfkEAQcAMAAsAAAAAEAAQACF/NNY+M9W9cxV8chS7sVQ7MNP6sFN6L5M5rxL4rlJ3rVH27JF2K9D1atB06lA0ac+zaQ9yqE7yJ85xZs4wpg2wJY0vJMzuZAxt44vtYsus4ktsIYrrIIpqH8npn0lo3kkoHYinnQgm3Efl24dlWwbk2kakWcZjmQXi2EViV8Uh10ThFoRgFYPflQOe1EMeE4KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AXwgcSLCgwYMIEypM6KKhw4cQI0qcSLGixYsYM2qc2KKjx48gQ4ocSbIkSRYoU6pcybKly5cwX66YSbOmzZs4c+rcybOnz59Ac6oYSrSo0aNIkypdqjSF06dQo0qdSrWq1aoosmrdyrWr169gw4I9Qbas2bNo06pdy7at27dw46o1Qbeu3bt48+rdy3dvib+AAwseTLiw4cOGSShezLix48eQI0uOPKKy5cuYM2vezLkzZxGgQ4seTbq06dOoU6tezbq16RCwY8ueTbu27du4b4PYzbu379/AgwsfLvyD8ePIkytfzry58+fQo0ufztyD9evYs2vfzr279+4dwov/H0++vPnz6NOj58C+vfv38OPLn0+/vv37+PPL38C/v///AAYo4IAEFmjggQgmKKAGDDbo4IMQRijhhBROmMGFGGao4YYcdujhhx5iIOKIJJZo4okopqhiihe06OKLMMYo44w01kijBTjmqOOOPPbo449ABinkkEQW6WMFSCap5JJMNunkk1A+ScGUVFZp5ZVYZqnlllpO4OWXYIYp5phklmnmmWimqeaaZErg5ptwxinnnHTWaWedEeSp55589unnn4AGCigEhBZq6KGIJqrooow26uijkEaq6AOUVmrppZhmqummnG7qwKeghirqqKSWauqppjag6qqsturqq7DG3SprrAzUauutuOaq66689urrr8AGK+yuCxRr7LHIJqvsssw2y6wC0EYr7bTUVmvttdhmq+223HZrbQLghivuuOSWa+656Kar7rrstmsuAvDGK++89NZr77343nvAvvz26++/AAcs8MACG2DwwQgnrPDCDDfscMMFRCzxxBRXbPHFGGeMMQEcd+zxxyCHLPLIJI88wMkop6zyyiy37PLLMMcs88w0tyzAzTjnrPPOPPfs889ABy300ET3HMDRSCet9NJMN+30004DIPXUVFdt9dVYZ6311lx37fXXWAcEACH5BAEHAC0ALAAAAABAAEAAhfzTWPjPVvXMVPLJUu/GUezDT+nATeW7SuG4SN61R9qxRNasQdKoP86lPcuiPMedOMOZNr+VNLuSMriPMLSKLbCGK6yCKah/J6V8JaF3I550IJtxH5ZtHJNpGpBmGYthFYdiI4ddE4RdHYJYEIBZF35WFYBWD35UDnxUEnxSDXpQDHlQDHhOCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/AEGAECGCBIkSKFKsaMGwocOHECNKnDhRIEGDCBWq2Mixo8ePIEOKFGmx4MGEK1KoXMmypcuXMGPGLIkxoQqKOHPqlEjzZIqbO4MK5TnQZEYVI5IqXcq0qdOnUKH2PDoihNWrWLNq3cq1K9epNoeKHQv2Z4gPaNOqXcu2rdu3bssCHUtXp1y4ePPqjVu05k8PgAMLHky4sOHDh+UiXsy4sWG5dSPjlNuBg+XLmDNr3sy5M2e5nkOLHv25r08VHCSrhgh5tWuGZVNseO06toYMuHPr3s27t+/fvsGqSAG8uPHjwU0jHJ4Bg/Pn0KNLn069OnXhKaxr3879unIUwzHQ/16N/cJ41djPo/8+3IL6yNjdv6eLvQKF+/jz69/Pv7///tj9J+CABALIXgoUTKDgggw26OCDEEYIIXYSVmjhhRMeOIEEHHbo4YcghijiiCJiJ0EEKKao4oostujiiy6aCOOMNNbYonAnRADBjjz26OOPQAYpZJA4RvDAkEgmqeSPOELwwJNQRinllFRWaWWVTV6p5ZZcUonjAw6EKeaYZJZp5plonvllA2m26eabZeLoQAN01mnnnXjmqeeeesrJwJ+ABirooIQWamihODZw6KKMNkoojgwsIOmklFZq6aWYZooppJp26umnl+K4gAKklmrqqaimquqqqorK6quwxqKaKo4KzEcfeycogICtYtGKwK/ABivssMQWa2yxOCZwwLLMNuvss9BGK220OCIw7bXYZgtttQZ06+234IYr7rjkjovjAQWUq+667IYrnAkG8Nore/ASYO+9+Oar77789svvuwYM4O/ABBes77sFDKDwwgw37PDDEEcM8bsECGDxxRhnrPHGHHfMMcUBeCzyyCRr/O4A8g71rgApC/VuAC0HFRAAIfkEAQcALAAsAAAAAEAAQACF/NNY985W8slS7MNP5rxL4LdI3LNF161C0ac+y6I8x545xJo3wZc1vZQzupExt44vtIotsYcsroQqq4EoqH8nm3tBo3kknXMglXQ4mW8elWwbkm8yjmoujGcokmgajWMWiGIjiV8UhF4dhFwXg1oVglgQf1cWflURflQOe1MQe1EMd00KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AKwisgAHDhg0cOHToAAKEiBEmTJxIoWKFxYsYM2rcyHHjQIIGESpk6BCiRIoqUqpcybKly5cuPxY8mHBhw4cRJ8LcybNnSpkha5LEeVIFi6NIkypdyrQpU6A0R940qRPFiatYs2rdyrXrVqgibZbMSRGF07No04IVOpWsihJw48qdS7eu3bprpY4tWiKE37+AAwseTFhwXrFEdfYtzLhx48NDqVIk8cGx5ct+IbctSvmD58+gQ4seTTq05r06Q3gozbp169OJKar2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', null
where not exists (select 1 from shop_items where name = 'Moldura Ouro');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Neon', 'Moldura neon pulsante ciano-magenta (GIF)', '💎', '#22d3ee', '#e879f9', 'epic', 800, null, 'ring', 'none', 'data:image/gif;base64,R0lGODlhYABgAIYAAButxxurxBuowRqlvhqiuxmfuBmctRiashiXrxeUrBeRqRaOphaLoxWIoBWGnRSDmhSAlxR9lRN6khN3jxJ0jBJyiRFvhhFsgxBpgMUzxMIywb8xv70wvBBmfQ9jeg9hdw5edA5bcQ1Ybg1Vaw1SaAxPZQxNYgtKXwtHXApEWQpBVgk+Uwk7UAg5TQg2SgczRwcwRLovubcutrQts7EssK4srqsrq6gqqKYppaMooqAnn50mnJolmpckl5QjlJIjkY8ijowhi4kgiIYfhoMeg4AdgH0cfXsbengad3UadXIZcm8Yb2wXbGkWaWcVZmQUY2ETYV4SXlsRW1gRWFUQVVIPUlAOT00NTUoMSkcLR0QKRAYtQQYqPgYoPEEJQT4IPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACgAAACwAAAAAYABgAAAI/wC7CBxIsKDBgwgTKlzIsGFBLhAjSpxIsaLFixgzatw4cYvHjyBDihxJsqTJkyhThoTBsqXLlzBjypxJs6bNmy9f6NzJs6fPn0CDCh1KtGhPF0iTKl3KtKnTp1CjSp26tIXVq1izat3KtavXr2DDZmVBtqzZs2jTql3Ltq3bt2dXyJ1Lt67du3jz6t3Lt29dFYADCx5MuLDhw4gTK148OIXjx5AjS55MubLly5gzR0bBubPnz6BDix5NurTp059PqF7NurXr17Bjy55Nu3ZrE7hz697Nu7fv38CDCx++u4Tx48iTK1/OvLnz59CjJydBvbr169iza9/Ovbv379dHiP8fT768+fPo06tfz759eRHw48ufT7++/fv48+vfPz+E//8ABijggAQWaOCBCCYYIAgMNujggxBGKOGEFFZo4YUPfqDhhhx26OGHIIYo4ogkltihByimqOKKLLbo4oswxijjjCt2YOONOOao44489ujjj0AGmSMGRBZp5JFIJqnkkkw26eSTR14g5ZRUVmnllVhmqeWWXHZZpQVghinmmGSWaeaZaKap5ppjVuDmm3DGKeecdNZp55145hknBXz26eefgAYq6KCEFmrooX9OoOiijDbq6KOQRirppJRW2qgEmGaq6aacdurpp6CGKuqom0Zg6qmopqrqqqy26uqrsMb/mioEtNZq66245qrrrrz26uuvtz4g7LDEFmvsscgmq+yyzDZbrAPQRivttNRWa+212Gar7bbTNuDtt+CGK+645JZr7rnophsuA+y26+678MYr77z01mvvve8uoO++/Pbr778AByzwwAQX3K8CCCes8MIMN+zwwxBHLPHECydg8cUYZ6zxxhx37PHHIIecMQIkl2zyySinrPLKLLfs8ssnHyDzzDTXbPPNOOes884891yzAUAHLfTQRBdt9NFIJ6300kMX4PTTUEct9dRUV2311VhnHTUBXHft9ddghy322GSXbfbZXw+g9tpst+3223DHLffcdNfdtgB456333nz3/+3334AHLvjgewdg+OGIJ6744ow37vjjkEeeOACUV2755ZhnrvnmnHfu+eeXZyD66KSXbvrpqKeu+uqst166BrDHLvvstNdu++2456777rNv4PvvwAcv/PDEF2/88cgnHzwHzDfv/PPQRy/99NRXb/31z8eg/fbcd+/99+CHL/745JffvQzop6/++uy37/778Mcv//zrz2D//fjnr//+/Pfv//8ADGD+aEDAAhrwgAhMoAIXyMAGOvCBB6yBBCdIwQpa8IIYzKAGN8jBDlbQBiAMoQhHSMISmvCEKEyhClc4whu48IUwjKEMZ0jDGtrwhjjMYQxxwMMe+vCHQAyiEP+HSMQiGvGIP8yBEpfIxCY68YlQjKIUp0jFKjZRB1jMoha3yMUuevGLYAyjGMe4xR2Y8YxoTKMa18jGNrrxjXCMYxp5QMc62vGOeMyjHvfIxz768Y937IEgB0nIQhrykIhMpCIXychGFtIHkIykJCdJyUpa8pKYzKQmNznJH3jyk6AMpShHScpSmvKUqExlKIHAyla68pWwjKUsZ0nLWtrylq8Mgi53ycte+vKXwAymMIdJzGL2UgjITKYyl8nMZjrzmdCMpjSnucwhWPOa2MymNrfJzW5685vgDGc2iUDOcprznOhMpzrXyc52uvOd5yyCPOdJz3ra8574zKc+98n/z37W0wgADahAB0rQghr0oAhNqEIXOtAjOPShEI2oRCdK0Ypa9KIYzWhEkcDRjnr0oyANqUhHStKSmvSkH02CSlfK0pa69KUwjalMZ0rTmrZUCTjNqU53ytOe+vSnQA2qUIe60yUY9ahITapSl8rUpjr1qVCNalKZQNWqWvWqWM2qVrfK1a569atXbYJYx0rWspr1rGhNq1rXyta2ltUJcI2rXOdK17ra9a54zate9zrXJ/j1r4ANrGAHS9jCGvawiE1sYKHA2MY69rGQjaxkJ0vZylr2so+NgmY3y9nOevazoA2taEdL2tJ2VgqoTa1qV8va1rr2tbCNrWxnu9opwdj2trjNrW53y9ve+va3wA1ubqlA3OIa97jITa5yl8vc5jr3ucetgnSnS93qWve62M2udrfL3e5W1wrgDa94x0ve8pr3vOhNr3rXO94ruPe98I2vfOdL3/ra9774zW98scDf/vr3vwAOsIAHTOACG/jA/82CghfM4AY7+MEQjrCEJ0zhCjdYCxjOsIY3zOEOe/jDIA6xiEe8YS+Y+MQoTrGKV8ziFrv4xTCOcYq/QOMa2/jGOM6xjnfM4x77+Mc3DggAIfkEAQoAYQAsAAAAAGAAYACG////HbjSHbXPHLLLHK/IG6zFG6jCGqW/GqK7GZ+4GZy1GJmyGJavF5OrF5CoFo2lFoqiFYefFYSbFIGYFH2VE3qSE3ePEnSLEnGIEW6FEWuCEGh/EGV7D2J4D191DlxyDllvDVZrDVJoDE9lDExiC0lfC0ZbCkNYCkBV0DbPzTXMyjTJxjPGwzLDwDHAvTC8ui+5ty62tC2zsSywriutqyqqqCmnpCikoSehnieemyabmCWYlSSVkiORjyKOjCGLiSCIhh+Fgx6Cfx1/fBx8eRt5dhp2cxlzcBhwbRdtahZqZxVmZBRjYRNgXRJdWhFaVxBXVA9UUQ5RTg1OCT1SCTpPCDdLCDRIBzFFBy5CBis/SwxLSAtIRQpFQglCBig8Pwg/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AAQgcSJBgmIMIEypcyLChw4cQIyYsSHGglosYM2rcyLGjx48gQ2asWDGLyZMoU6pcybKly5cwUZKkiKWmzZs4c+rcybOnz583Zxa8QrSo0aNIkypdyrSpU6NCCVqZSrWq1atYs2rdyrVr1agDq4gdS7as2bNo06pdy5YsWIFU4sqdS7eu3bt48+rdO/ctABSAAwseTLiw4cOIEysW7PeE48eQI0ueTLmy5cuYIfs1wbmz58+gQ4seTbq0ac9+S6hezbq169ewY8ueTZu1XxK4c+vezbu379/AgwvX7XeE8ePIkytfzry58+fQkfsVQb269evYs2vfzr27d+t+Q4j/H0++vPnz6NOrX8+evF8Q8OPLn0+/vv37+PPrl+/3g///AAYo4IAEFmjggQgC6JcHDDbo4IMQRijhhBRWaKGDfnWg4YYcdujhhyCGKOKIJHLoFwcopqjiiiy26OKLMMYoo4p+bWDjjTjmqOOOPPbo449A4uiXBkQWaeSRSCap5JJMNumkkX5lIOWUVFZp5ZVYZqnlllxS6RcGYIYp5phklmnmmWimqaaYfl3g5ptwxinnnHTWaeedeMLplwV89unnn4AGKuighBZqqJ9+VaDooow26uijkEYq6aSUMuoXBZhmqummnHbq6aeghiqqpn5NYOqpqKaq6qqsturqq7Ci/+qXBLTWauutuOaq66689uqrrX5FIOywxBZr7LHIJqvssswS6xcE0EYr7bTUVmvttdhmq620fj3g7bfghivuuOSWa+656ILrlwPstuvuu/DGK++89NZrr7t+NaDvvvz26++/AAcs8MAE8+sXAwgnrPDCDDfs8MMQRyyxwn4tYPHFGGes8cYcd+zxxyBj7JcCJJds8skop6zyyiy37LLJfiUg88w012zzzTjnrPPOPNPsFwJABy300EQXbfTRSCettNB+HeD001BHLfXUVFdt9dVYQ+2XAVx37fXXYIct9thkl222134VoPbabLft9ttwxy333HSz7RcBeOet99589//t99+ABy643n4NYPjhiCeu+OKMN+7445Aj7pcAlFdu+eWYZ6755px37rnlfgUg+uikl2766ainrvrqrJPuVwqwxy777LTXbvvtuOeuu+x+qeD778AHL/zwxBdv/PHIA+/XCsw37/zz0Ecv/fTUV2+9836xoP323Hfv/ffghy/++ORz71cL6Kev/vrst+/++/DHL7/6frlg//3456///vz37///AMSfX15AwAIa8IAITKACF8jABjrQgH6BgQQnSMEKWvCCGMygBjfIQQr6JQYgDKEIR0jCEprwhChMoQpF6BcZuPCFMIyhDGdIwxra8IY4hKFfZsDDHvrwh0AMohD/h0jEIhrRh36hgRKXyMQmOvGJUIyiFKdIRSb6pQZYzKIWt8jFLnrxi2AMoxi16BcbmPGMaEyjGtfIxja68Y1wRKNfbkDHOtrxjnjMox73yMc++tGOfsGBIAdJyEIa8pCITKQiF8lIQvolB5CMpCQnSclKWvKSmMykJiXpFx148pOgDKUoR0nKUprylKgEpV92wMpWuvKVsIylLGdJy1ra0pV+4YEud8nLXvryl8AMpjCHSUxe+qUHyEymMpfJzGY685nQjKY0lekXH1jzmtjMpja3yc1uevOb4MSmX35AznKa85zoTKc618nOdrrTnH4BgjznSc962vOe+MynPvfJ/096+iUIAA2oQAdK0IIa9KAITahCBeoXITj0oRCNqEQnStGKWvSiGIWoX4bA0Y569KMgDalIR0rSkprUo34hgkpXytKWuvSlMI2pTGdKU5b6pQg4zalOd8rTnvr0p0ANqlB16hcjGPWoSE2qUpfK1KY69alQRapfjkDVqlr1qljNqla3ytWuetWqfkGCWMdK1rKa9axoTata18pWsvolCXCNq1znSte62vWueM2rXuXqFyX49a+ADaxgB0vYwhr2sIgFrF+WwNjGOvaxkI2sZCdL2cpa1rF+YYJmN8vZznr2s6ANrWhHS1rO+qUJqE2talfL2ta69rWwja1sVesXJ9PY9ra4za1ud8vb3vr2t8DFrV+eQNziGve4yE2ucpfL3OY617h+gYJ0p0vd6lr3utjNrna3y13q+iUK4A2veMdL3vKa97zoTa96xesXKbj3vfCNr3znS9/62ve++IWvX6bA3/76978ADrCAB0zgAhvYv37ZgoIXzOAGO/jBEI6whCdMYQb7hQsYzrCGN8zhDnv4wyAOsYg17JcumPjEKE6xilfM4ha7+MUwRrFfvEDjGtv4xjjOsY53zOMe+9jGfgGDkIdM5CIb+chITrKSl8xkIgcEACH5BAEKAGEALA4AAABSAGAAhv///x/B2x6+2B671R230R20zhyxyhuuxxuqxBqnwBqkvRmguRmdthiasxiXrxeTrBeQqBaNpRaKohWGnhSDmxSAlxN8lBN5kRJ2jRJzihFvhhFsgxBpgBBmfNk52NY41dM30s82z8w1y8k0yMYzxcIywr8xvrwwu7gvuLUutLItsa8srqsrq6gqp6UppKEnoZ4mnpslmpgkl5QjlJEikI4hjYogiocfh4Qeg4EdgH0cfXobencadnMZc3AYcG0XbQ9ieQ9fdQ5ccg5Zbw1VawxSaAxPZAtLYQtIXgpFWgpCVwk+Uwk7UAg4TQg1SQcxRgcuQmoWaWYVZmMUY2ATX1wSXFkRWVYQVlMPUk8OT0wNTEkMSUULRUIKQgYrPwYoPD8JPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/AAEIHEiQYJiDCBMqXMiwocOHEA8WnDgwosWLGC9SpJixo8eOGyc+GUmypMmTKFOqXMlyZMiCTmLKnEmzps2bOHPqjPmSYJOfQIMKHUq0qNGjSH/2HMikqdOnUKNKnUq1qtWmSwUu2cq1q9evYMOKHUt2a1YAStKqXcu2rdu3cOPKTXs2id27ePPq3cu3r9+/ds8iGUy4sOHDiBMrXsx48NkjkCNLnky5suXLmDNDPmuks+fPoEOLHk26tOnOZ4uoXs26tevXsGPLnq36LJHbuHPr3s27t+/fwG+fHUK8uPHjyJMrX868OfGzQqJLn069uvXr2LNrj342iPfv4MOL/x9Pvrz5897PAlnPvr379/Djy59Pf/3ZDvjz69/Pv7///wAGiN9ZHBRo4IEIJqjgggw26GCBZ20g4YQUVmjhhRhmqOGGEp6lwYcghijiiCSWaOKJKH54VgYstujiizDGKOOMNNbI4lkY5Kjjjjz26OOPQAYpZI5nXWDkkUgmqeSSTDbp5JNGnmXBlFRWaeWVWGap5ZZcTnlWBWCGKeaYZJZp5plopgnmWRS06eabcMYp55x01mlnm2dNoOeefPbp55+ABirooHqeJcGhiCaq6KKMNuroo5AeelYElFZq6aWYZqrpppx2SulZEIQq6qiklmrqqaimqmqoZz3g6quwxv8q66y01mrrra6e5cCuvPbq66/ABivssMTuelYDyCar7LLMNuvss9BGi+xZDFRr7bXYZqvtttx26221Zy0g7rjklmvuueimq+664p6lwLvwxivvvPTWa++9+L57VgL89uvvvwAHLPDABBfM71kIJKzwwgw37PDDEEcsccJnHWDxxRhnrPHGHHfs8ccWn2XAyCSXbPLJKKes8sosj3xWATDHLPPMNNds88045wzzWQT07PPPQAct9NBEF210z2cNoPTSTDft9NNQRy311EqfJcDVWGet9dZcd+3112BffVYAZJdt9tlop6322my3TfZZHsQt99x012333XjnrXfcZ33/4PffgAcu+OCEF2744X6fBcLijDfu+OOQRy755JQvflYImGeu+eacd+7556CHjvlZIpRu+umop6766qy37nrpZ40g++y012777bjnrvvusp9Fwu/ABy/88MQXb/zxyP9+VgnMN+/889BHL/301FfP/FkmZK/99tx37/334IcvfvZnnWD++einr/767Lfv/vvmn4XC/PTXb//9+Oev//78z39WCgAMoAAHSMACGvCACEwgAM+iggY68IEQjKAEJ0jBClqwgWdZgQY3yMEOevCDIAyhCEeowbOw4IQoTKEKV8jCFrrwhTA84VlaQMMa2vCGOMyhDnfIwx7S8CwuCKIQ/4dIxCIa8YhITKISg3iWFzjxiVCMohSnSMUqWvGKTjwLDLbIxS568YtgDKMYx0jGLZ4lBmhMoxrXyMY2uvGNcIwjGs8igzra8Y54zKMe98jHPvqxjmeZgSAHSchCGvKQiEykIhcpyLPQ4JGQjKQkJ0nJSlrykph85FlqwMlOevKToAylKEdJylJy8iw2SKUqV8nKVrrylbCMpSxTeZYb2PKWuMylLnfJy1768pe2PAsOhknMYhrzmMhMpjKXycxhniUH0IymNKdJzWpa85rYzCY0z6KDbnrzm+AMpzjHSc5ymrObZ9mBOtfJzna6853wjKc856nOs/DgnvjMpz73yf/PfvrznwC951l6QNCCGvSgCE2oQhfK0IYS9Cw+iKhEJ0rRilr0ohjNqEYjepYfePSjIA2pSEdK0pKa9KQePUsUVsrSlrr0pTCNqUxnStOVnkUKOM2pTnfK05769KdADSpOzzKFohr1qEhNqlKXytSmOrWoZ6GCVKdK1apa9apYzapWtyrVs1Thq2ANq1jHStaymvWsaP3qWazA1ra69a1wjatc50rXurL1LFfIq173yte++vWvgA2sYPN6FiwY9rCITaxiF8vYxjr2sYY9SxYmS9nKWvaymM2sZjfL2cmeRQugDa1oR0va0pr2tKhNLWjPsoXWuva1sI2tbGdL29o62ra1Z+GCbnfL29769rfADa5wh6vbs3ThuMhNrnKXy9zmOve50D3uWcBA3epa97rYza52t8vd7lI3IAAh+QQBCgBhACwcAAAARABgAIb///8gyeMfxeAfwtwevtgeu9Udt9EdtM4cscobrccbqsMapr8ao7wZn7gZnLUYmbEXla4XkqoWjqcWi6MVh58VhJwUgZgUfZUTepESdo4Sc4oRb4YRbIMQaX8QZXwPYngOXnUOW3HhO+DdOt3aOdnXONbTN9LQNs/MNcvJNMjFM8XCMsENV20NVGoMUWYMTWMLSl8LRlwKQ1gJP1QJPFEIOU0INUoHMka+Mb67MLq4Lre0LbOxLLCtK62qKqmmKaajKKKfJ5+cJpuZJZiVJJWSI5GOIY6LIIqHH4eEHoOAHYB9HH16G3l2GnZzGXJvGG9sF2toFmhlFGVhE2FeEl5bEVpXEFdUD1NQDlBNDU1JDElGC0ZCCkIHLkMGKz8GKDw/CT8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI/wABCBxIsGCYgwgTKlzIsKHDhgUjEnxIsaJFhhIzdtnIsaPHjyBDigyZUeKNkyhTqlzJsqXLliUj2phJs6bNmzhz6swZs2CNn0CDCh1KtKjRoj0J0ljKtKnTp1CjSo2adOCMq1izat3KtavXrlUFyhhLtqzZs2jTqk0bFkCMt3Djyp1Lt67dum1h6N3Lt6/fv4ADA277orDhw4gTK17MeHFbF5AjS55MubLly5bbttjMubPnz6BDiw7dloXp06hTq17NujXrtiFiy55Nu7bt27hvtwXBu7fv38CDCx8uvO2H48iTK1/OvLnz5m09SJ9Ovbr169izY2/bobv37+DDi/8fT358Ww7o06tfz769+/fu226YT7++/fv48+vP31aD//8ABijggAQWSGBbGSSo4IIMNujggxA+2BYGFFZo4YUYZqjhhhq2dcGHIIYo4ogklmhiiW1ZoOKKLLbo4oswxghjWxXUaOONOOao44487tgWBUAGKeSQRBZp5JFGtjXBkkw26eSTUEYpZZRtSWDllVhmqeWWXHbJZVsRhCnmmGSWaeaZaJ7ZFgRstunmm3DGKeeccrb1wJ145qnnnnz26WefbTkg6KCEFmrooYgmimhbDTTq6KOQRirppJRO2hYDmGaq6aacdurpp562tcCopJZq6qmopqpqqm0p4OqrsMb/KuustNZKa1sJ5Krrrrz26uuvwP7aFgLEFmvsscgmq+yyyrZ1wLPQRivttNRWa221bRmg7bbcduvtt+CGC25bBZRr7rnopqvuuuyu2xYB8MYr77z01mvvvfa2NcC+/Pbr778AByxwwG0JYPDBCCes8MIMN8xwWwFELPHEFFds8cUYX9yWCBx37PHHIIcs8sgitzXCySinrPLKLLfscsttkSDzzDTXbPPNOOeMc1sl9Ozzz0AHLfTQRA/dlglIJ6300kw37fTTTrd1wtRUV2311VhnrXXWbaHg9ddghy322GSXTXZbKaSt9tpst+3223C/3ZYKdNdt991456333nq3/7XC34AHLvjghBdueOFt4aD44ow37vjjkEcOeVs5VG755ZhnrvnmnG/elg6ghy766KSXbvrppre1w+qst+7667DHLnvsbfFg++2456777rz3zntbPQQv/PDEF2/88cgf35YPzDfv/PPQRy/99NK39cP12Gev/fbcd+99920BIf745Jdv/vnop49+W0G07/778Mcv//z0z9+WEPjnr//+/Pfv///+a8sQBkjAAhrwgAhMoAIT2BYiOPCBEIygBCdIwQpSsC1FyKAGN8jBDnrwgyD8YFuMQMISmvCEKEyhCleowrYc4YUwjKEMZ0jDGtqwhm1Bgg53yMMe+vCHQAwiEP/bkoQiGvGISEyiEpfIxCW2RQlQjKIUp0jFKlrxilZsyxK2yMUuevGLYAyjGMPYFiaY8YxoTKMa18jGNrKxLU2IoxznSMc62vGOeLxjW5zAxz768Y+ADKQgBynItjzhkIhMpCIXychGOrKRbYGCJCdJyUpa8pKYzCQm2xKFTnryk6AMpShHScpRtkUKqEylKlfJyla68pWubMsUZknLWtrylrjMpS5z2RYq+PKXwAymMIdJzGISsy1VSKYyl8nMZjrzmdB8ZlusQM1qWvOa2MymNrepzbZc4ZvgDKc4x0nOcpqznG3BgjrXyc52uvOd8IwnPNuShXra8574zKc+98klz3225SIADShEwrKFghr0oAhNqEIXytCF/lOgEBXoQyNK0YoEBAAh+QQBCgBhACwrAAAANQBgAIb///8hzeggyuQfxuEfw90ev9kevNYduNIdtc4cscsbrscbqsMapsAao7wZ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o8ePIEOKBBmjpMmTKFOqRAmjpcuXMGPKhPmips2bOHPqxOmip8+fQIMKBdqiqNGjSJMqRcqiqdOnUKNKhbqiqtWrWLNqxaqiq9evYMOKBZuirNmzaNOqRYuirdu3cOPKhXuirt27ePPqxWuir9+/gAMLBlyisOHDiBMrRkyisePHkCNLhjyisuXLmDNrxiyis+fPoEOLBh2itOnTqFOrRg2itevXsGPLhv2htu3buHPrxp2ht+/fwIMLB46huPHjyJMrR36hufPn0KNLh26huvXr2LNrx16hu/fv4MOL/wdPobz58+jTq0c/ob379/Djy4cvob79+/jz68cfob///wAGKCCAEBRo4IEIJqgggg806OCDEEYoIYQOVGjhhRhmqCGGDXTo4YcghigiiAyUaOKJKKaoIooLtOjiizDGKCOMCtRo44045qgjjgn06OOPQAYpJJAIFGnkkUgmqSSSBzTp5JNQRikllAZUaeWVWGapJZYFdOnll2CGKSaYBJRp5plopqkmmgO06eabcMYpJ5wC1GnnnXjmqSeeAfTp55+ABioooBoUauihiCaqKKIbNOroo5BGKimkHFRq6aWYZqopph106umnoIYqKqgelGrqqaimqiqqMrTq6quwxv8qK6wz1GrrrbjmqiuuNPTq66/ABisssDUUa+yxyCarLLI2NOvss9BGKy20N1Rr7bXYZqsttjh06+234IYrLrg5lGvuueimqy66OrTr7rvwxisvvDvUa++9+OarL7489OvvvwAHLDDAPRRs8MEIJ6wwwj407PDDEEcsMcQ/VGzxxRhnrDHGQHTs8ccghywyyEGUbPLJKKesMspCtOzyyzDHLDPMQ9Rs880456wzzkT07PPPQActNNBFFG300UgnrTTSRjTt9NNQRy011EdUbfXVWGetNdZIdO3112CHLTbYSZRt9tlop6022kq07fbbcMctN9xL1G333XjnrTfeTPSq7fffgAcuOOBNFG744YgnrjjiTjTu+OOQRy455E9UbvnlmGeuOeZQdO7556CHLjroUZRu+umop6466lK07vrrsMcuO+xT1G777bjnrjvuVPTu++/ABy888FUUb/zxyCevPPJWNO/889BHLz30V1Rv/fXYZ6899lx07/334IcvPvhdlG/++einrz76XrTv/vvwxy8//F/Ub//9+OevP/5g9O///wAMoAABGBAAIfkEAQoAYQAsAAAAADAAYACG////G63HG6vEG6jBGqW+GqK7GZ+4GZy1GJqyGJevF5SsF5GpFo6mFoujFYigFYadFIOaFICXFH2VE3qSE3ePEnSMEnKJEW+GEWyDEGmAEGZ9xTPEwjLBvzG/vTC8D2N6D2F3Dl50DltxDVhuDVVrDVJoDE9lDE1iC0pfC0dcCkRZCkFWCT5TCTtQCDlNCDZKBzNHBzBEui+5ty62tC2zsSywriyuqyurqCqopimloyiioCefnSacmiWalySXlCOUkiORjyKOjCGLiSCIhh+Ggx6DgB2AfRx9ext6eBp3dRp1chlybxhvbBdsaRZpZxVmZBRjYRNhXhJeWxFbWBFYVRBVUg9SUA5PTQ1NSgxKRwtHRApEBi1BBio+Big8QQlBPgg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AwwgcSLCgwYMFvShcyLBhl4cQI0qcSLGiRYhcMmrcyLGjx48gNcYYSbKkyZMoU6okCaOly5cwY8qcSdPli5s4c+rcybOnT5wuggodSrSo0aNIhbZYyrSp06dQo0plyqKq1atYs2rdytXqiq9gw4odS7asWbAq0qpdy7at27dw1aaYS7eu3bt48+qli6Kv37+AAwseTNjvicOIEytezLixY8QmIkueTLmy5cuYJZfYzLmz58+gQ4vmTKK06dOoU6tezdr0iNewY8ueTbu2bdgicuvezbu379/AdYcYTry48ePIkysnDqK58+fQo0ufTt35h+vYs2vfzr27d+wawov/H0++vPnz6MVnWM++vfv38OPLZ4+hvv37+PPr38/f/oX/AAYo4IAEFmgggBYkqOCCDDbo4IMQKljBhBRWaOGFGGaoIYUUdOjhhyCGKOKIJHo4wYkopqjiiiy26CKKEsQo44w01mjjjTjKGMGOPPbo449ABikkjxAUaeSRSCap5JJMGvnAk1BGKeWUVFZpJZQOZKnlllx26eWXYGrZwJhklmnmmWimqSaZDLTp5ptwxinnnHS6ucCdeOap55589uknngoEKuighBZq6KGICprAoow26uijkEYqKaMIVGrppZhmqummnFp6wKeghirqqKSWaiqoBqSq6qqsturqq7Cq/1rArLTWauutuOaqK60E9Orrr8AGK+ywxPo6wLHIJqvsssw26yyyAkQr7bTUVmvttdhKG8C23Hbr7bfghisutxuUa+656Kar7rrsmsvBu/DGK++89NZrL7wd5Kvvvvz26++/AOvrwcAEF2zwwQgnrDDBMjTs8MMQRyzxxBQ7PMPFGGes8cYcd+wxxjSELPLIJJds8skoi1zDyiy37PLLMMcsM8s21GzzzTjnrPPOPNt8w89ABy300EQXbTTQOCSt9NJMN+3001ArncPUVFdt9dVYZ6011Tp07fXXYIct9thke73D2WinrfbabLftNto8xC333HTXbffdeMvdw9589//t99+ABy443z4UbvjhiCeu+OKMG/7D45BHLvnklFduOeRAZK755px37vnnoGsexOikl2766ainrjrpQrTu+uuwxy777LS7PsTtuOeu++689+477kQEL/zwxBdv/PHIC1/E8sw37/zz0EcvPfNGVG/99dhnr/323Ft/xPfghy/++OSXbz74SKSv/vrst+/++/Crn8T89Ndv//34568//Ur07///AAygAAdIQP8t4YAITKACF8jABjoQgUyIoAQnSMEKWvCCGJRgEzbIwQ568IMgDKEIOeiEEprwhChMoQpXyEITPuGFMIyhDGdIwxraEIZQyKEOd8jDHvrwh0DUYRSzhkjEIhrxiEhMohKJKIUmOvGJUIyiFKdIRSdO4YpYzKIWt8jFLnoRi1QIoxjHSMYymvGMaBRjFdbIxja68Y1wjKMc2WiFOtrxjnjMox73yEc7XuGPgAykIAdJyEIaEpBYSKQiF8nIRjrykZBUZBYmSclKWvKSmMykJimphU568pOgDKUoR0lKT27hlKhMpSpXycpWuhKVX4ilLGdJy1ra8pa4lCUYdsnLXvryl8AMpjB5GRAAIfkEAQoAYQAsAAAAAD4AYACG////GqO8GaC5GZ63GJu0GJmxGJauF5OsF5GpFo6mFoukFYmhFYaeFYSbFIGZFH6WE3yTE3mQEnaOEnSLEnGIEW+FEWyDui+6uC+3tS60sy2ysCyvrSutqyqqqCqnpSmloyiioCefnSadEGmAEGd9D2R6D2F4D191DlxyDllwDVdtDVRqDFJnDE9lDExiC0pfC0dcCkRaCkJXCT9UCT1RCTpPCDdMCDVJBzJGBy9EBi1BBio+Big8myWamCWYlSSVkyOSkCKQjiGNiyCKiCCIhh+Fgx6DgB2Afhx9ext7eBt4dhp1cxlzcBhwbhdtaxZraBZoZhVmYxRjYRNgXhJeWxFbWRFYVhBWUw9TUQ5RTg1OSwxLSQxJRgtGQwpDQQlBPgg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AwwgcSLCgwYMIEw7kwbChQ4cKI0qcKHCHxYsYMVLcyHGgjo8gQ4bMQbKkyZMoU6pcyTIljpcwY8qcSbOmzZs0b+jcybOnz59Agwr9aaOo0aNIkypdyrSp0hpQo0qdSrWq1atYq9LYyrWr169gw4odC3aG2bNo06pdy7at27Uy4sqdS7eu3bt489qNwbev37+AAwseTDgwjMOIEytezLix48eMX0ieTLmy5cuYM2u+7KKz58+gQ4seTbq06BaoU6tezbq169ewW7OYTbu27du4c+vejXuF79/AgwsfTry48eEqkitfzry58+fQoztPQb269evYs2vfzj07iu/gw4v/H0++vPnz5E+oX8++vfv38OPLf2+ivv37+PPr38+/v/4SAAYo4IAEFmjggQgWSMKCDDbo4IMQRijhhBCOYOGFGGao4YYcdujhhhaEKOKIJJZo4okopmhiBSy26OKLMMYo44w0xkjBjTjmqOOOPPbo4488TiDkkEQWaeSRSCap5JESNOnkk1BGKeWUVFYpZQRYZqnlllx26eWXYHYJwZhklmnmmWimqeaaaD7g5ptwxinnnHTWaeecDuSp55589unnn4AG6mcDhBZq6KGIJqrooowmysCjkEYq6aSUVmrppZQuoOmmnHbq6aeghirqpwqUauqpqKaq6qqstqpqArDG/yrrrLTWauutuNaKwK689urrr8AGK+ywwB5g7LHIJqvsssw26+yyBkQr7bTUVmvttdhma20B3Hbr7bfghivuuOSGS8C56Kar7rrstuvuu+wOIO+89NZr77345qvvvQL06++/AAcs8MAEFyxwAAgnrPDCDDfs8MMQN3zBxBRXbPHFGGes8cYYY+DxxyCHLPLIJJds8sgZpKzyyiy37PLLMMfssgY012zzzTjnrPPOPOe8wc9ABy300EQXbfTRRHOg9NJMN+3001BHLfXTHVRt9dVYZ6311lx3rbUHYIct9thkl2322WiX/cHabLft9ttwxy333HCDYPfdeOet99589//t994hBC744IQXbvjhiCduuAiMN+7445BHLvnklEfew+WYZ6755px37vnnnPsg+uikl2766ainrvrpP7Tu+uuwxy777LTXLjsQuOeu++689+7778D3HsTwxBdv/PHIJ6/88sgL4fzz0Ecv/fTUV2/99ENkr/323Hfv/ffgh+89EeSXb/756Kev/vrsp1/E+/DHL//89Ndv//30G6H//vz37///AAygAP93hAIa8IAITKACF8jABioQCRCMoAQnSMEKWvCCGKxgEjbIwQ568IMgDKEIRwhCJZjwhChMoQpXyMIWunCFS4ihDGdIwxra8IY4zKENmcDDHvrwh0AMohD/h0jEIDbhiEhMohKXyMQmOvGJTHSCFKdIxSpa8YpYzKIWr/iELnrxi2AMoxjHSMYyihEKaEyjGtfIxja68Y1wbGMU5kjHOtrxjnjMox73iEcp+PGPgAykIAdJyEIacpBTSKQiF8nIRjrykZCMpCOpQMlKWvKSmMykJjfJyUxW4ZOgDKUoR0nKUprylKS0gipXycpWuvKVsIylLF95hVra8pa4zKUud8nLXuoSC8AMpjCHScxiGvOYyCxmFpbJzGY685nQjKY0pwlNLVjzmtjMpja3yc1uenObWwinOMdJznKa85zoTKc5ucDOdrrznfCMpzznSc94duGe+MynPvfJLc9++vOf/PSCQAdK0IIa9KAITahCD9qRhk7kCxCNqEQl6tCKJgQMGM2oRjUaEAAh+QQBCgBhACwAAAAATABgAIb///8YmrIYl7AXla0XkqsXkKgWjqYWi6MViaEVhp4VhJwUgZkUf5cTfZQTepITeI8SdYwSc4oRcIcRboURbIIQaYAQZ30PZHsPYngPX3YOXXMOW3ENWG4NVmwNU2kMUWcMTmQLTGELSl8LR1wKRVqxLLCuLK6sK6uqKqmnKaalKaSiKKKgJ5+dJp2bJZqYJZiWJJWUI5ORIpGPIo6MIYyKIImHH4eFH4SCHoKAHYB+HH17G3t5G3h2GnZ0GXNxGHFvGG9sF2xqFmpoFWdlFWVjFGIKQldgE2AJQFUJPVIJO1AIOU0INksHNEgHMUYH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kCKQjiGNjCGLiSCJhx+HhR6Egh6CgB2Afhx9fBx7eRt5dxp3dRl0chlycBhwbhdubBdraRZpZxVnZRRkYhRiYBNgXhJeXBJbWRFZVxBXVQ9VUg9SUA5QTg1OTA1LSQxJRwtHRQpFBio+Big8QgpCQAlAPgg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AwwgcSLCgwYMIEypcqLCLw4cQIzKcSLGiRYNcMmrcyNGFx48gQ4ocSbKkyZMoU7ZYybKly5cwY8qcSbOmTRY4c+rcybOnz59AgwoduqKo0aNIkypdyrSp06dQVUidSrWq1atYs2rdyrVriq9gw4odS7as2bNo06pFwbat27dw48qdS7eu3bsn8urdy7ev37+AAwseTNiE4cOIEytezLix48eQI5eYTLmy5cuYM2vezLmzZxKgQ4seTbq06dOoU6tePaK169ewY8ueTbu27du4Rejezbu379/AgwsfTrx4iOPIkytfzry58+fQo0sHQb269evYs2vfzr279+8fwov/H0++vPnz6NOrX8/eg/v38OPLn0+/vv37+PN32M+/v///AAYo4IAEFmggBwgmqOCCDDbo4IMQRijhhBtUaOGFGGao4YYcdujhhyBqIOKIJJZo4okopqjiiiy2mMGLMMYo44w01mjjjTjmqCMGPPbo449ABinkkEQWaeSRFySp5JJMNunkk1BGKeWUVFpg5ZVYZqnlllx26eWXYIZZwZhklmnmmWimqeaabLbpJgVwxinnnHTWaeedeOap554T9Onnn4AGKuighBZq6KGISqDooow26uijkEYq6aSUVhrBpZhmqummnHbq6aeghioqBKSWauqpqKaq6qqsturqqw/E/yrrrLTWauutuOaq6668OuDrr8AGK+ywxBZr7LHIJtvAssw26+yz0EYr7bTUVmstA9hmq+223Hbr7bfghivuuAuUa+656Kar7rrstuvuu/AqIO+89NZr77345qvvvvz2m8C/AAcs8MAEF2zwwQgnrDACDDfs8MMQRyzxxBRXbPHFB2Ss8cYcd+zxxyCHLPLIJBtg8skop6zyyiy37PLLMMdcwMw012zzzTjnrPPOPPfsMwFABy300EQXbfTRSCet9NIDNO3001BHLfXUVFdt9dVYC6D11lx37fXXYIct9thklx3A2WinrfbabLft9ttwxy33C3TXbffdeOet99589//t998wBC744IQXbvjhiCeu+OKMx+D445BHLvnklFdu+eWYZy7D5px37vnnoIcu+uikl276DKinrvrqrLfu+uuwxy777DTUbvvtuOeu++689+7778DXIPzwxBdv/PHIJ6/88sw3b8Pz0Ecv/fTUV2/99dhnr/0N3Hfv/ffghy/++OSXb/75OKSv/vrst+/++/DHL//89Odg//3456///vz37///AAygDgZIwAIa8IAITKACF8jABjpwBxCMoAQnSMEKWvCCGMygBjfIgw568IMgDKEIR0jCEprwhCjsgQpXyMIWuvCFMIyhDGdIwxr64IY4zKEOd8jDHvrwh0AMohD/f0DEIhrxiEhMohKXyMQmOvGJQIiiFKdIxSpa8YpYzKIWt8jFIHjxi2AMoxjHSMYymvGMaEyjENbIxja68Y1wjKMc50jHOtpxCHjMox73yMc++vGPgAykIAdJhEIa8pCITKQiF8nIRjrykZAsgiQnSclKWvKSmMykJjfJyU4a4ZOgDKUoR0nKUprylKhMpSqPwMpWuvKVsIylLGdJy1ra8pZIyKUud8nLXvryl8AMpjCHScwkGPOYyEymMpfJzGY685nQjKYSpknNalrzmtjMpja3yc1uenMJ4AynOMdJznKa85zoTKc618mEdrrznfCMpzznSc962vOe+GyCPvfJ/89++vOfAA2oQAdK0II64aAITahCF8rQhjr0oRCNqESfQNGKWvSiGM2oRjfK0Y569KNQCKlIR0rSkpr0pChNqUpXytIouPSlMI2pTGdK05ra9KY4zakUdsrTnvr0p0ANqlCHStSiGnUKSE2qUpfK1KY69alQjapUp0qFqlr1qljNqla3ytWuevWrYK2CWMdK1rKa9axoTata18rWtlrhrXCNq1znSte62vWueM2rXq/A17769a+ADaxgB0vYwhr2sFhIrGIXy9jGOvaxkI2sZCdL2SxY9rKYzaxmN8vZznr2s6ANrRZGS9rSmva0qE2talfL2ta6dguwja1sZ0vb2jba9ra4za1ud+uF3vr2t8ANrnCHS9ziGve4yL2IcpfLXIF84bnQja50m0vd6ioEDNjNrna3GxAAIfkEAQoAYQAsAAAAAGAAYACG////Fo6mFoukFomhFYefFYWdFIOaFIGYFH6WE3yUE3qRE3iPEnaNEnSLEnGIEW+GEW2EEWuCEGl/EGZ9D2R7D2J5D2B2Dl50DlxyDllwDVdtDVVrDVNpDFFmDE9kDExiC0pgC0hdCkZbCkRZCkJXCT9UCT1SCTtQCDlOCDdLCDVJBzJHBzBFpCikoiiioCefniadnCabmSWZlySXlSSVkyOSkSKQjyKOjCGMiiCKiCCIhh+FhB6DgR2Bfx1/fRx9ext6eRt4dhp2dBl0chlycBhwbhdtbBdraRZpZxVnZRVlYxRjYRNgXhJeXBJcWhFaWBBYVhBWVA9TUQ5RTw5PTQ1NSwxLSQxJBy5CBixABio+Big8RgtGRApEQgpCQAlAPgg+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AAQgcODCMwYMIEypcyLChw4cQEW6ZOJGgxYgYM2rcuFCLR48WCXIcSbIkwiwoUYYciKWly5cwY8qcSbOmzZs0VwpkwbOnz59AgwodSrSo0aE6AaxYyrSp06dQo0qdSrWq1KQqsmrdyrWr169gw4odCzZpirNo06pdy7at27dw47pNiqKu3bt48+rdy7ev3798k54YTLiw4cOIEytezLix4qQmIkueTLmy5cuYM2vejDlpic+gQ4seTbq06dOoU5tOSqK169ewY8ueTbu27du0k47Yzbu379/AgwsfTry48KQikitfzry58+fQo0ufDj1piOvYs2vfzr279+/gw3v/TwqivPnz6NOrX8++vfv37JN+mE+/vv37+PPr38+/v/6kHgQo4IAEFmjggQgmqOCCCCbVwYMQRijhhBRWaOGFGGZoYVIcdOjhhyCGKOKIJJZo4okkJrXBiiy26OKLMMYo44w01ihjUhrkqOOOPPbo449ABinkkEAmlcGRSCap5JJMNunkk1BG6WRSGFRp5ZVYZqnlllx26eWXXCZ1wZhklmnmmWimqeaabLapZlIWxCnnnHTWaeedeOap5554JlXBn4AGKuighBZq6KGIJmpoUhQ06uijkEYq6aSUVmrppZQmNcGmnHbq6aeghirqqKSWKmpSEqSq6qqsturqq7DG/yrrrLAmFcGtuOaq66689urrr8AG62tSEBRr7LHIJqvsssw26+yzzCb1wLTUVmvttdhmq+223HarbVIOhCvuuOSWa+656Kar7rroJtXAu/DGK++89NZr77345mtvUgz06++/AAcs8MAEF2zwwQQntcDCDDfs8MMQRyzxxBRXLHFSCmSs8cYcd+zxxyCHLPLIICeVwMkop6zyyiy37PLLMMfsclII1GzzzTjnrPPOPPfs8888J3XA0EQXbfTRSCet9NJMN610UgZELfXUVFdt9dVYZ6311lgnVcDXYIct9thkl2322WinbXZSBLTt9ttwxy333HTXbffddCc1wN589//t99+ABy744IQXLnhSAiSu+OKMN+7445BHLvnkkCcVwOWYZ6755px37vnnoIfueVItlG766ainrvrqrLfu+uusJ+XC7LTXbvvtuOeu++689657Ui8EL/zwxBdv/PHIJ6/88sgnBcPz0Ecv/fTUV2/99dhnb31SMXTv/ffghy/++OSXb/755Cclw/rst+/++/DHL//89Ncvf1Iz5K///vz37///AAygAAcIwKTQ4IAITKACF8jABjrwgRCMoAOTUoMKWvCCGMygBjfIwQ568IMcTIoNRkjCEprwhChMoQpXyMIWqjApN4ihDGdIwxra8IY4zKEOd4jDpODgh0AMohD/h0jEIhrxiEhMohGTkoMmOvGJUIyiFKdIxSpa8YpUTIoOtsjFLnrxi2AMoxjHSMYyijEpO0ijGtfIxja68Y1wjKMc5wjHpPDgjnjMox73yMc++vGPgAykH5PSg0Ia8pCITKQiF8nIRjrykYxMig8mSclKWvKSmMykJjfJyU5qMik/CKUoR0nKUprylKhMpSpXicqkAOGVsIylLGdJy1ra8pa4zKUtkxKEXvryl8AMpjCHScxiGvOYxEyKEJbJzGY685nQjKY0p0nNakozKUPIpja3yc1uevOb4AynOMcJzqQQ4ZzoTKc618nOdrrznfCMpzuTUoR62vOe+MynPvfJ/89++vOf/EyKEQZK0IIa9KAITahCF8rQhio0KUeIqEQnStGKWvSiGM2oRjeK0aQg4aMgDalIR0rSkpr0pChNqUmTkoSWuvSlMI2pTGdK05ra9KY0TYoSdsrTnvr0p0ANqlCHStSiCjUpS0iqUpfK1KY69alQjapUpwrVpDDhqljNqla3ytWuevWrYA2rV5PShLKa9axoTata18rWtrr1rWxNihPmSte62vWueM2rXvfK177qNSlPCKxgB0vYwhr2sIhNrGIXi9ikQOGxkI2sZCdL2cpa9rKYzaxlkxKFznr2s6ANrWhHS9rSmva0pE2KFFbL2ta69rWwja1sZ0vb2qDKNilTyK1ud8vb3vr2t8ANrnCHC9ykUOG4yE2ucpfL3OY697nQja5zk1KF6lr3utjNrna3y93ueve73E2KFcZL3vKa97zoTa9618ve9qo3KSaJr3wjcoX61jcpXMivfvfL3/76978ADrCABwzgpHThwAhOsIIXzOAGO/jBEI6wg+E73wpb+CBeyHCGKXzhDsf3CyAGMYc9TGKOgOHEJw4IACH5BAEKAGEALAkAAABXAGAAhv///xaMpBaKohWIoBWGnRWDmxSBmRR/lxR9lRN7khN5kBJ3jhJ0jBJyiRFwhxFuhRFsgxBqgBBofhBlfA9jeg9heA9fdQ5dcw5bcQ5Zbw1XbA1Uag1SaAxQZgxOZAtMYQtKXwtIXaMooqEnoJ4nnpwmnJolmpgll5YklZQjk5IjkY8ij40hjYsgi4kgiIcfhoUehIIegoAdgH4cfnwcfHobeXgad3YadXMZc3EYcW8Yb20XbWsWa2kWaGcVZmQUZGIUYmATYApFWwpDWApBVgk/VAk9Ugk7UAg5TQg2Swg0SV4SXlwSXAcyRwcwRAcuQgYsQAYqPgYoPFoRWVcQV1UQVVMPU1EOUU8OT00NTUsMSkgMSEYLRkQKREIKQkAJQD4IPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/AAEIHEiwYJiDCBMqXMiwocOHEBcWnEgwosWLGDMepMhRo8ePHjlSBEmypEORE52oXMmypcuXMGPKnOkSpUGTOHHaJKikp8+fQIMKHUq0qNGgOwcmWcq0qdOnUKNKnUr1aVKBSLJq3cq1q9evYMOK7XoVQM6zJMuiXatRLdu3EcsSmUu3rt27ePPq3cv3btkhgAMLHky4sOHDiBMTLiuksePHkCNLnky5suXIbuFqZlgWhOfPoEOLHk26tOnTost+WM26tevXsGPLnk37dVkPuHPr3s27t+/fwIPzLtuhuPHjyJMrX868ufPkZTlIn069uvXr2LNr32697Ibv4MOL/x9Pvrz58+jHl9XAvr379/Djy59Pvz78shny69/Pv7///wAGKGB/ZWFg4IEIJqjgggw26OCDCpZ1wYQUVmjhhRhmqOGGHF5YlgUghijiiCSWaOKJKKZIYlkVtOjiizDGKOOMNNZoY4xlUaDjjjz26OOPQAYp5JA+ljXBkUgmqeSSTDbp5JNQLlmWBFRWaeWVWGap5ZZcdollWRGEKeaYZJZp5plopqlmmWVB4OabcMYp55x01mnnnXKW9cCefPbp55+ABirooIT+WZYDiCaq6KKMNuroo5BGymhZDVRq6aWYZqrpppx26mmmZTEg6qiklmrqqaimquqqppa1wKuwxv8q66y01mrrrbjOWpYCvPbq66/ABivssMQWC2xZCSSr7LLMNuvss9BGK22zZSFg7bXYZqvtttx26+232pZ1wLjklmvuueimq+667J5blgHwxivvvPTWa++9+OZLb1kF9OvvvwAHLPDABBdscMBlEaDwwgw37PDDEEcs8cQOlzXAxRhnrPHGHHfs8ccgb1yWACSXbPLJKKes8sost4xyWQHELPPMNNds880456xzzWWJ4PPPQAct9NBEF2300UKXNcLSTDft9NNQRy311FQ/XRYJWGet9dZcd+3112CHzXVZJZRt9tlop6322my37XbaZZkg99x012333Xjnrffedpf/dcLfgAcu+OCEF2744YgPXhYKjDfu+OOQRy755JRXDnlZKWSu+eacd+7556CHLnrnZalg+umop6766qy37vrrqpe1wuy012777bjnrvvuvN9eFgvABy/88MQXb/zxyCdPfFktNO/889BHL/301FdvffRluaD99tx37/334Icv/vjel/XC+einr/767Lfv/vvwr18WDPTXb//9+Oev//78949/WTEIoAAHSMACGvCACEygAgtYFhk48IEQjKAEJ0jBClrwghIsyww2yMEOevCDIAyhCEdIwg+WhQYoTKEKV8jCFrrwhTCMIQvLUoMa2vCGOMyhDnfIwx76MIdlsYEQ/4dIxCIa8YhITKISl2jEstzgiVCMohSnSMUqWvGKWJxiWXDAxS568YtgDKMYx0jGMoKxLDlIoxrXyMY2uvGNcIyjHNtYFh3Y8Y54zKMe98jHPvrxj3osyw4GSchCGvKQiEykIhfJyEOWhQeQjKQkJ0nJSlrykpjMJCXL0oNOevKToAylKEdJylKaMpRl8YEqV8nKVrrylbCMpSxn6cqy/OCWuMylLnfJy1768pfA3GVZgEDMYhrzmMhMpjKXycxmIrMsQYimNKdJzWpa85rYzKY2q5mZzXhzI1f5pjjDUJYpmPOc6EynOtfJzna6853qLAsV5knPetrznvjMpz73yW3Pe5alCgANqEAHStCCGvSgCE0oQctihYY69KEQjahEJ0rRilo0ot0cJ1wyqlG2cLSjaCmLFkZK0pKa9KQoTalKV8rSk5ZlCzCNqUxnStOa2vSmOM0pTT8K0pzwtKcm+SlQ0xLOoa5FqEb1SEAAACH5BAEKAGEALBgAAABIAGAAhv///xaOphaLpBaJoRWHnxWFnRSDmhSBmBR+lhN8lBN6kRN4jxJ2jRJ0ixJxiBFvhhFthBFrgqQopKIooqAnn54mnZwmm5klmZckl5UklRBpfxBmfQ9kew9ieZMjkg9gdg5edA5ccg5ZcA1XbQ1Vaw1TaQxRZgxPZAxMYgtKYAtIXQpGWwpEWQpCVwk/VAk9Ugk7UAg5Tgg3Swg1SQcyRwcwRQcuQgYsQAYqPgYoPJEikI8ijowhjIogioggiIYfhYQeg4EdgX8df30cfXsbenkbeHYadnQZdHIZcnAYcG4XbWwXa2kWaWcVZ2UVZWMUY2ETYF4SXlwSXFoRWlgQWFYQVlQPU1EOUU8OT00NTUsMS0kMSUYLRkQKREIKQkAJQD4IPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/AAEIHEiQYJiDCBMqXMiwocOHCAtKHAixosWLDSdOxMix40ONEj2KHBkGZMEaKFOqXMmypcuXMFOaNEiy5sWZA2fo3Mmzp8+fQIMK3YlToIyjSJMqXcq0qdOnSIsCiEG1qtWrWLNq3cq1qlSbYCF+DUt24diyaEsWbcG2rdu3cOPKnUu3rVQWePPq3cu3r9+/gPNKXUG4sOHDiBMrXsy48Nm0ZKWmmEy5suXLmDNr3kxZKorPoEOLHk26tOnToKWeWM26tevXsGPLns1aqonbuHPr3s27t+/fuKWWGE68uPHjyJMrX05cKonn0KNLn069uvXr0KWO2M69u/fv4MOL/x/PXaqI8+jTq1/Pvr379+ilhphPv779+/jz699PXyqI/wAGKOCABBZo4IEASvXBggw26OCDEEYo4YQMStXBhRhmqOGGHHbo4YcYSsXBiCSWaOKJKKao4ookSrXBizDGKOOMNNZo440wSqXBjjz26OOPQAYp5JA8ShXBkUgmqeSSTDbp5JNISgXBlFRWaeWVWGap5ZZUSvXAl2CGKeaYZJZp5plgSuXAmmy26eabcMYp55xsStXAnXjmqeeefPbp5594SsXAoIQWauihiCaq6KKESrXAo5BGKumklFZq6aWQSqXAppx26umnoIYq6qicSpXAqaimquqqrLbq6quoSv+FwKy01mrrrbjmquuutEp1wK/ABivssMQWa+yxwEplwLLMNuvss9BGK+20zEpVwLXYZqvtttx26+232EpFwLjklmvuueimq+665Eo1wLvwxivvvPTWa++98EolwL789uvvvwAHLPDA/EoVwMEIJ6zwwgw37PDDCEslwcQUV2zxxRhnrPHGFEs1wccghyzyyCSXbPLJIEtFwcost+zyyzDHLPPMLEtVwc0456zzzjz37PPPOEtlwdBEF2300UgnrfTSREt1wdNQRy311FRXbfXVUEuFwdZcd+3112CHLfbYXEuVwdlop6322my37fbbaEvlwdx012333XjnrffedEv/pcPfgAcu+OCEF2744YBLtcPijDfu+OOQRy755IxLxcPlmGeu+eacd+7555hL1cPopJdu+umop6766qRL5cPrsMcu++y012777bBL9cPuvPfu++/ABy/88LxLBcTxyCev/PLMN+/888hLFcT01Fdv/fXYZ6/99tRLJcT34Icv/vjkl2/++eBLNcT67Lfv/vvwxy///OxLRcT9+Oev//789+////iTShEGSMACGvCACEygAhdIQKkY4YEQjKAEJ0jBClrwghCUyhE2yMEOevCDIAyhCEfIQakg4YQoTKEKV8jCFrrwhSiUShJmSMMa2vCGOMyhDndIQ6ko4YdADKIQ+YdIxCIa8YhAlMoSlsjEJjrxiVCMohSnyESpMOGKWMyiFrfIxS568YtYlEoTxkjGMprxjGhMoxrXSEapOOGNcIyjHOdIxzra8Y5wlMoT9sjHPvrxj4AMpCAHyUepQOGQiEykIhfJyEY68pGIfAxkwCLJSdZEKlPIpCY3yclOevKToAylJqVChVKa8pSoTKUqV8nKVppSKlWIpSxnScta2vKWuMylLKVihV768pfADKYwh0nMYvqykpYcCTKT6ZFlMpMjUtGCNKdJzWpa85rYzKY2pymVLXjzm+AMpzjHSc5ymvObznzmTYqizkuys53KfCc8mynPeXIkIAAh+QQBCgBhACwmAAAAOgBgAIb///8XkqsXkKgWjqYWjKQWiaEVh58VhZ0UgpoUgJgUfpUTfJMTeZETd44SdYwSc4oRcIcRboURbIIQaYAQZ34QZXsPY3kPYHcOXnQOXHIOWnCpKqmnKaalKaQNV20NVWsNU2gMUGYMTmQLTGELSl8LR10KRVoKQ1gKQVYJPlMJPFEIOk4IN0wINUoHM0cHMUUHLkMGLEAGKj6iKKKgJ6CeJp2cJpuZJZmXJJaVJJSSI5KQIpCOIY2MIYuJIImHH4eFHoSCHoKAHYB+HH18HHt5G3l3Gnd1GXRyGXJwGHBuF25sF2tpFmlnFWdlFGRiFGJgE2BeEl5cEltZEVlXEFdVD1VSD1JQDlBODU5MDUtJDElHC0dFCkVCCkIGKDxACUA+CD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI/wABCBxIkGCYgwgTKlzIsGHDghAHOpxIseLBiBEtatx4EWNBGCBDihxJsqRJkx4LvljJsqXLlzBjxkxJ0IXNmzhz6tzJkyfNgS2CCh1KtKjRo0d/CmTBtKnTp1CjSpWqFMCKq1izat3KtWvXqirCih1LtqzZs2erpljLtq3bt3Djxq2Koq7du3jz6t27t+qJv4ADCx5MuHDhqiYSK17MuLHjx4+rlphMubLly5gzZ65KorPnz6BDix49uuqI06hTq17NunXrqiJiy55Nu7bt27erhtjNu7fv38CDB68Korjx48iTK1++vOqH59CjS59OvXr1qh6ya9/Ovbv379+rav8YT768+fPo06evmqG9+/fw48ufP78qhvv48+vfz79//6oXBCjggAQWaOCBB1ZlwYIMNujggxBGGGFVFVRo4YUYZqjhhhtWRcGHIIYo4ogkllhiVROkqOKKLLbo4osvViXBjDTWaOONOOaYY1UR9Ojjj0AGKeSQQ1YFwZFIJqnkkkw22WRVD0Qp5ZRUVmnllVdW5cCWXHbp5ZdghhlmVQ2UaeaZaKap5pprVsXAm3DGKeecdNZZZ1UL5Knnnnz26eeff1alwKCEFmrooYgmmmhVCTTq6KOQRirppJNWhcClmGaq6aacdtppVQeEKuqopJZq6qmnVmXAqqy26uqrsMb/GmtVBdRq66245qrrrrtWRcCvwAYr7LDEFltsVQMkq+yyzDbr7LPPViXAtNRWa+212GabbVUBdOvtt+CGK+6441a1wbnopqvuuuy2225VHMQr77z01mvvvfdW1cG+/Pbr778ABxxwVTMUbPDBCCes8MILV0XDwxBHLPHEFFdccVU1ZKzxxhx37PHHH1dlw8gkl2zyySinnHJVN7Ts8sswxyzzzDNXhcPNOOes884899xzVTkELfTQRBdt9NFHV6XD0kw37fTTUEcddVU7VG311VhnrfXWW1fFw9dghy322GSXXXZVPaSt9tpst+32229X5cPcdNdt99145513VT/0/+3334AHLvjgg1cFxOGIJ6744ow33nhVQUQu+eSUV2755ZdXJcTmnHfu+eeghx56VUOUbvrpqKeu+uqrV0XE67DHLvvstNdee1VF5K777rz37vvvv1dlxPDEF2/88cgnn3xVRzTv/PPQRy/99NNXhcT12Gev/fbcd999VUmEL/745Jdv/vnnV6XE+uy37/778Mcff1VL1G///fjnr//++1fFxP8ADKAAB0jAAhawKk1IoAIXyMAGOvCBD6yKEyZIwQpa8IIYzGAGq/KEDnrwgyAMoQhHOMKqQOGEKEyhClfIwha2sCpRiKEMZ0jDGtrwhjesihR2yMMe+vCHQAxiEJKrMoUiGvGISEyiEpe4xKpQ4YlQjKIUp0jFKlaxKlXIoha3yMUuevGLX6yKFcZIxjKa8YxoTGMaq3KFNrrxjXCMoxznOMeqYOGOeMyjHvfIxz72sSpZCKQgB0nIQhrykIesCkcWSZGqbOGRkIykJCdJyUpWsipcyKQmN8nJTnryk59UJCNHuRBRkvKUYTAlKkcZEAAh+QQBCgBhACw0AAAALABgAIb///8YmrIYl7AXla0XkqsXkKgWjqYWi6MViaEVhp4VhJwUgZkUf5cTfZQTepITeI8SdYwSc4oRcIcRboURbIIQaYAQZ30PZHsPYngPX3axLLCuLK6sK6sOXXMOW3ENWG4NVmwNU2kMUWcMTmQLTGELSl8LR1wKRVoKQlcJQFUJPVIJO1AIOU0INksHNEgHMUYHL0MGLEGqKqmnKaalKaSiKKKgJ5+dJp2bJZqYJZiWJJWUI5ORIpGPIo6MIYyKIImHH4eFH4SCHoKAHYB+HH17G3t5G3h2GnZ0GXNxGHFvGG9sF2xqFmpoFWdlFWVjFGJgE2BeEl5bEVtZEVlWEFZUD1RSDlFPDk9NDU1KDEpIC0hFC0UGKj4GKDxDCkNACUA+CD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI/wABCBxIsGCYgwgTKlzIMEzBhwQbSpx4EKLFGBgzatzIsWMMixBhiBxJsqTJkzBAPnzBsqXLlzBjvlBZ0IXNmzhz6tzpgibBFkCDCh1KtGgLnwNZKF3KtKnTpyyQClxBtarVq1izrpAKQIXXr2DDih2rgmuKs2jTql3LNgVXFHDjyp1Lty4Krify6t3Lt6/fE1xNCB5MuLDhwya4lljMuLHjx5BLcCVBubLly5gzk+A6orPnz6BDix7BVYTp06hTq14tgmuI17Bjy55NOwRXELhz697NuzcIrh+CCx9OvLjxD1w9KF/OvLnz5x64dphOvbr169g7cM3Avbv37+DDZ//giqG8+fPo06vHwPWC+/fw48uff4Grhfv48+vfz98C1woABijggAQWWAFXFCSo4IIMNuggBVxNIOGEFFZo4YUTcCXBhhx26OGHIErAVQQklmjiiSimGAFXELTo4oswxigjBFw9YOONOOao444PcOXAj0AGKeSQRDrAVQNIJqnkkkw22QBXDEQp5ZRUVmklA1wtoOWWXHbp5ZcLcKXAmGSWaeaZaCrAVQJstunmm3DGmQBXCNRp55145qknAlwd4OefgAYq6KAHcGXAoYgmquiijBrAVQGQRirppJRWWgBXBGSq6aacduopAVwNIOqopJZq6qkDcCXAqqy26uqrsAr/wFUAtNZq66245hoAVxr06uuvwAYrrAZcbWDsscgmq+yyG3DFwbPQRivttNRywJUM2Gar7bbcdisDVzOEK+645JZr7gxc0aDuuuy26+67NHBVw7z01mvvvfjWwJUN/Pbr778AB2wDVzcUbPDBCCes8A1c4eDwwxBHLPHEOHCVw8UYZ6zxxhznwJUOIIcs8sgkl6wDVzukrPLKLLfs8g5c8SDzzDTXbPPNPHDVw8489+zzz0D3wJUPRBdt9NFIJ+0DVz807fTTUEct9Q9cAWH11VhnrfXWQHAVxNdghy322GQHwZUQaKet9tpsty0EV0PELffcdNdt9xBcEaH33nz3/+3330RwVcTghBdu+OGIF8GVEYw37vjjkEduBFdHVG755ZhnrvkRXCHh+eeghy766EhwlcTpqKeu+uqsJ8GVErDHLvvstNeuBFdL5K777rz37vsSXDEh/PDEF2/88Uxw1cTyzDfv/PPQN8GVE9RXb/312GfvBFdPdO/99+CHL/4TXEFh/vnop6/++lBwFcX78Mcv//z0R8GVFPjnr//+/PcvBVdTCKAAB0jAAhpwClyhggIXyMAGOvCBVOBKFSZIwQpa8IIYrAJXrMDBDnrwgyAMoRW4coUSmvCEKEyhCq/AFSy48IUwjKEMZ4gFrmThhjjMoQ53yMMscEULQAyiECuHSMQiaoErW0iiEpfIxCY6cQtc8YIUp0jFKlrxil7gCkW2uBAtcvGLYQgIACH5BAEKAGEALEMAAAAdAGAAhv///xqjvBmguRmetxibtBiZsRiWrheTrBeRqRaOphaLpBWJoRWGnhWEmxSBmRR+lhN8kxN5kBJ2jhJ0ixJxiBFvhRFsgxBpgBBnfQ9keg9heLovurgvt7UutLMtsg9fdQ5ccg5ZcA1XbQ1UagxSZwxPZQxMYgtKXwtHXApEWgpCVwk/VAk9UQk6Twg3TAg1SQcyRgcvRAYtQbAsr60rrasqqqgqp6UppaMooqAnn50mnZslmpglmJUklZMjkpAikI4hjYsgioggiIYfhYMeg4AdgH4cfXsbe3gbeHYadXMZc3AYcG4XbWsWa2gWaGYVZmMUY2ETYF4SXlsRW1kRWFYQVlMPU1EOUU4NTksMS0kMSUYLRkMKQwYqPgYoPEEJQT4IPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/AAEIHEiQYJiDCBMqLMhwoMKHCRs2lEGxosWLEhnG2Mixo8eMBWGIHEmyJEiCL1KqXMny5EAXMGPKnOlSYIubOHPqrAmAhc+fQIPyXEG0qNGjPFUoXcq0Kc8UUKNKncoThdWrWLPyPMG1q9evPE2IHUu2LM8SaNOqXcuThNu3cOPyHEG3rt27PEXo3cu3L88QgAMLHswThOHDiBPz/MC4sePHPDVInky5Ms8MmDNr3swTg+fPoEPzvEC6tOnTPC2oXs26Nc8KsGPLns2Tgu3buHPznMC7t+/fPCUIH068OM8IyJMrX84TgvPn0KPzfEC9uvXrPB1o3869O88G4MOL/x/Pk4H58+jT81zAvr379zwVyJ9Pvz7PBPjz69/PE4H//wAGyNMBBBZo4IE8GaDgggw2yFMBEEYo4YQ8EWDhhRhmyNMAHHbo4Yc8CSDiiCSWyFMAKKao4oo8beDiizDGyBMHNNZo4408daDjjjz2yJMHQAYp5JA8zWDkkUgmyRMNTDbp5JM81SDllFRWyZMNWGap5ZY83eDll2CGyRMOZJZp5pk85aDmmmy2yZMOcMYp55w87WDnnXjmyRMPfPbp55889SDooIQWypMPiCaq6KI8/eDoo5BGyhMQlFZq6aU8BaHpppx2ypMQoIYq6qg8DWHqqaimyhMRrLbq6qs8Fbsh66y01sqTEbjmquuuPB3h66/ABssTEsQWa+yxPCWh7LLMNsuTEtBGK+20PC1h7bXYZssTE9x26+23PDUh7rjklsuTE+imq+66PD3h7rvwxssTFPTWa++9PEWh77789suTFAAHLPDAPE1h8MEIJ8wTFQw37PDDPFUh8cQUV8yTFRhnrPHGPF3h8ccgh8wTFiSXbPLJPGWh8sost8yTFjDHLPPMPG1h880458wTRDzz9MXPQAct9M48PxQQADs=', null
where not exists (select 1 from shop_items where name = 'Moldura Neon');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Estrelas', 'Moldura noite estrelada com estrela cadente (GIF)', '✨', '#312e81', '#8b5cf6', 'epic', 750, null, 'ring', 'none', 'data:image/gif;base64,R0lGODlhYABgAIMAAP395fX13+3u2trbzcDCvb/BvKKlqZOWoHV5jFleelldeUJHaywyXCguWgoMHgAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACwAAACwAAAAAYABgAAAI/wAPHHBAsKDBgwgTKlzIsKHDhwUHQpxIsaLFixgzatzIsaPHjyBDihTZoMHIkyRLmkTJkqPKlS0bBggQM2HJmjJn0sTJ86FOnT2DLvw5U6hRhD+PKjVYdKnTjQSiPlUaVepUoVUJXMVadWvQrE4XLDDadalYsV57nh2blifatnDjyp1Lt67du3jvIkCQN+TevX0//uUb2CPgwogTK17MuLFdAAAcX4QMWTJFypQtQ8RcWfNDzJ4ndg5NurTp06hTM1agQHVC1qyfChAgFHbrpbNn176tNHdu1wV96wZO0Ddxg8OPK1/OMkEC5s6dL4/+3KkBA0alW7+OXTn37t7BM0gfT768+fPoEzNgwHz9+uXu2cOXn76+/fv4ew4YwHz/fuX++XdcgP8NKOByBean4IIMglRAAcw9+KByEkp4XIUTXmjhchk+FRAAIfkEAQsADwAsAAAAAFsAYACD+fri9vbg7O3a5ufV2NnMr7GypKerkZSehomXc3eLQ0hsNz1kMjhgKzFcCgweAAAACP8ACwh8QLCgwYMIEypcyLChQ4YCCzycSLGixYcDL2rcyLGjx48gQ4ocSZJhgwYlU4o8eVKly44sUb58OGDAzIItbzasWVOnz508e/4cejCoUKJIHwRNylSpzaZQKRKYGpXoVKpVfV4lkFXr1a46t0ZlwMArV6hkyYK9mbbs2plq38qdS7eu3bt48+rVeeDAXpB9+/71GNjv4I6CDytezLix48c+AwSATFGyZMoOLVvGzFDzZc4LNYNu+Hm06dOoU6tenVWBAtYFXbtOCgAAUtmvidaufTv30N27WQPnLTw47AfEjytfPjJBAuXOnR+P/hwpAgRJpVu/jh029+7ewTNMH0++vPnz6OcuWKB8/frj7tnDl5++vv37+EEKEKB8/37Y/vnHWoD/DSjgcQXmp+CCDFLkgAPKOWCAARCyJuGEFFqIYYYacgjbg00FBAAh+QQBCwAQACwAAAAAWwBfAIP+/uX//9L5+eLr69nn6NbR08jJysOtr7COkp2IjJlrb4VJTm82PGMzOWEpL1sKDB4I/wANCIRAkGCAgwUTKlzIsKHDhxAjKhRooODBABIzatzIkeFAgwg7ihxJsuHFkihTdjypsqVLkyE1MmDwsiZEljJn0rTJMyHOnDN7bixQYGNMjkGFZiRKVCNGpVCZMoVKdanUolWzPpSqtavDpl7DohxAVqxZCGTLnvWadsBatmnfdm371oGDrHHX2rUrV+veu32z8g1MuLDhw4gTK17MuDHDAwccu4QMWbJKypEtp6ysubPnz6BDiy5MgMBojqVLn86YOvXqiK1Vv4bYerZE2bZz697Nu7dvyw0a/FYYPLhYAADCFhfuFTly5cy7Onc+HML059WnVy+Ifbv37zwRIFz4Ll689/LjwypQINa8+vXst8OPL58++Pv48+vfz1/yggXf/fefdwICSKCB/SWo4IIM2iSAAN89+OB2EkpYXYUTXmihdxk26OGHIIaoUAIJfEciid6dWGKKK4oVEAAh+QQBCwAQACwAAAAAWwBfAIP+/uX8/OT//9L4+OHf4NHT1MnHyMG4uriqra9tcYdgZH5SV3VHTG4qMFsoLloKDB4I/wAJCIRAkOCDgwUTEhTAUKHDhxAjSpxIUSCBggcfSGQogKLHjyBBDjSIMCLHkChTqkyYcWPDlTBjSmxp8qXMmzhpQjxZkAEDnEBR6nTIs6fPn0GTziz5sKhRn0pVHjgQkilRmwqhRkU5dSpIjTuxbpXZtatMp2PJlqUKE21atV7bin17M+5Kt3TzKhzAN2FHvYAf8u0buLDgwYYTJxw8QLFjxo4LOnAAGHFkCJMnXzacmfLmwpo/ix5NurTp06hTmzZgQPVW1qxdJ4UNWzZQ2rFt46StO2ju3sCDCx9OPHGBAsVXHj+eHOXy5c1BPmce/ePz6iGpY9/Ovbv37+DDJ4ls0ED8Q/LkFQcIkBh9ecPr17d/Xzh+fPMF7cvHT9A+/4T7/SfggG8hgACBBho4YIIHJrbAAoop6OCDEApIYYUWYkjghhx26OGHICangAIEjjjigCaSiKKKIbbo4osw0gUAAATOOKOANtr4X4437qjjgD3GKOSQRBYpUQIJEIgkkgMumWSTTyoWEAAh+QQBCwAQACwAAAAAWwBfAIP+/uX8/eT//9Lz897w8Nzd3tDFxsC7vbmdoKZ6fo9eYn1UWXc+RGgtM10oLloKDB4I/wAJCIRAsKDBgwQfKERIUADDhxAjSpxIUCABigUVPngooCPGjyApDvyokaPHkChTqoRQkmFHhytjyoTYEuHLmThzslxYUIGChid1CkVZk6BPnzeHKiXJ0+DRpEspNp1Z1CnUqBIfIECwkepUgy9hYs26dWvXlVULXh0bUWvZsynTAhXLdqJbuES/qg1aVyrekHIhrO07FIBhg3/nEh5r+HDEwYuFNgbwmG9kpZMhQr6sM7Pmug0aEG7M+WDo0KVTnxadujTq1rBjy55Nu7bt27hzFiiQG+vu3b2V/v4dXOhw4MV1Dk8+FDnz59CjS5+O+8AB6jGtW8eeUrt27iG9b6IHD9I7eZTjz6tfz769+/fwVTpwEB/i/PmlBwzgfJ/+Zf368edfZAACWN9BBQZ4oEEFLoiQgg5GOJYBBkhYEIUUWoghhhJumOFlDDDA2YachRjiiBWWaKKFBJ3I4oswxijjjDTCl0ACL954I4s64sijjzUGKeSQREYWQAAvHnmkhUoqKWGTSz7pJItRFmnllVhm+dECC7zIJZcsftllmGOWFhAAIfkEAQsAEAAsAAAAAFsAXwCD///S/f3k+/vj9PTe7+/b4+PT3N3Pn6KolpmhgYWUeHuOQEVpOkBmMDZfLTNdCgweCP8ABQiEQLCgwYMIEz5IyLChw4cQCQoUELHig4sVM2qMOHBjw4sLPYocSZIhyJIoU3o8qbKlS4MKFBBkmRDAy5saY8akiRCAT5xAH+pUgJGhT5tBkzLcGbLmT6UJEigtCLJpz6dJo0adyvMqUqhalXY9eHRqwa1Jxxosa7at2oJs24oMQDfiW4Jx5XqkW9fhXQh59W7kG8BvUaNYBe/l+/Gw06+KF/c16TCwRwYM5DIeaXkjZsyRPXb2/Dm0xtGXM5uuiHr1VMiuY8ueTbu2bZQECNyemjv37qC9e//GGdz38JvBjwM1rry58+fQo0ufaXW6yAcHDlS3nhF7du3cV36mBx9+o/ft5e2iT8++vfv38OPLR+nAwXyH9euHLlAgcn77ivHHn38ACiaggPchdOCACR50YIMJMQjhhGYZYACFBlloIYYQaKghhh5uqFgDDUTmYWQkkmjihSimyCFBKr4o44w01mjjjfMhgICMOur4Yo87/hgkjkQWaeSRgg0wgIxKKslhk01iCKWTUkb5IpVIZqnlllxmtMACMn755YtigkmmmaEFBAAh+QQBCwAQACwAAAAAXABfAIP//+b//9L6+uP19d/u7tvk5dTNzsWxtLOTlqCDh5Vma4JNUnI5PmUxN2ApL1oKDB4I/wABCIRAsKDBgwgTKlzIsKHDhgIBPJxIsaLFiQMvatzIsaPHjyBDihxJ8iECBBMflFxp8iTKhg9ispyp0OXLhTFV0tx58CRMmTQVKOBJMafCACGFCiXq0GjCAFBBKh3KFCdQhFCRJqVaNaFTrFG78vx6MKvYhAPShiRr0OxZhGnVemRb0O3bg3EHzL1aNuxdvHE70iVo96/BvBwHQyiscMGCqoE3Kmac0LFjw0X5tvXL0PJjzE011+Xc8DLonzrBaj09MnXf1ax3Uo69cjZtkrZv4xage6eA37x7rwQOXHhJ4r+NHy+ufHnz59CjS59OvfrIBAmsd8SOXftG7tm9a6LsLr68+fPo06tfz/40AwbtGb5/f9eAgbPz4Z+1bx+/frH88RcfQgH2N+BBAR6YkIEKNsgTAQQ4aBCEEEoIAYUUSohhhWc54MBZGL7loYcgRijiiBYSRGKKLLbo4oswxnfAASzOOKOFNtooYY437qhjij3GKOSQRNJWQAEsHnmkhUoqKWGTSz7pZIpRFmnllVhmGVIDDbDIJZcpftllmGPeFRAAIfkEAQsAEAAsAAAAAFwAXwCD///S/v7l+/vj+vri5ubVz9DHy83EtLa1r7GyaG2EZGiBTlNzS1BxKS9aKC5aCgweCP8ABQiEQLCgwYMIEypcyLChw4YCBTycSLGixYkDL2rcyLGjx48gQx5EgECkyZMjSZZEyRKkSpUtY3J8SVKmzYsvbzpcsEAnwZobH4TkydNnxwdIQRLtaVQjUqFDmTa1+HSq1YNVrxokwFVn1oQAjHLtKvMrQgBofY4lUDapQrRh1Y6NafYg3KZrW9Y1CFeBArFkUe4t2NfvX60iBxO8a/gw4o+KIdwl6PcxyMiTLSd2Czat5s1QO8f9fJnzWc+kIZu2izr1xwAB3rZ23RE27NOjade2fZvwbN0befeW/Bt4cNu+cxv3OHzx8ufQo0ufTr26zwQJrH/Ejl17R+7ZvXOj7C6+vPnz6NOrX8/eOwMG7R2+f6/1wAGr8+FbtW8fv/6p/PEXn0IB9jdgQgEeuJCBCjbY1AADOIgQhBBKWBCFFFoIAYYVWuWAA1ZheNWHH4YY4YgkalhQiSq26OKLMMaooQEGuEgjjSreeOOMOtbII44tAinjkEQWaVwBBbiIJJIqLrmkhk4yCeWTLUpp5JVYZqklSw004GKXXbYIppdikqlVQAAh+QQBCwAQACwAAAAAXABfAIP//9L+/uX7++Pw8Nzh4tLR0sjJy8O2uLaYm6N/gpJiZoBQVXQ7QWYvNV8oLloKDB4I/wAHCIRAsKDBgwgTKlzIsKHDhgIHPJxIsaLFiQMvatzIsaPHjyBDHjRgQKTJkyNJlkTJEqRKlS1jcnxJUqbNiy9vOmTAQCfBmj4X8uQZtKjQoUaTIiSqtKnTpx0LSIVK8EFQqVOfPtjqE2sBrVy7YnW61erVsUrLJkiQEABLtEnVrmVrEIBdqibLQphLl6Bdt3hD6iW4tu7dwCAHtz2M2KNihH8bf3x8MLLkjpQNA768MXNBy5wXChCg0DOEv5tDJxw9GqFp0KpXs25d8DXj2LJn1w4L+Tbu3KSr8q7s+7fsg2Z7pzbuETbzjs6fb4wufXr16xUXLMDeUbt27hu9b6UHr/E7+fPo06tfz769e7wKFLxnGD9+0+E+68uPiwBB8qD28deff/O5NiCBBSLX338J7tbggz4FEACEBkkoIYUQWGghhRpemFQDDSSloVIggijihCSWiCFBJq7o4oswxijjfAQQ4GKNNWKII44U7phjjzyu+OOMRBZpZGMHHOBikkliyCSTFD7ZZJRQrjjlkVhmqeWWITnggIteerlimF+OWWZTAQEAIfkEAQsADQAsAAAAAFwAXwCD/Pzk///S8fLd3+DRuLq4m56lmp2kfYCRfICRPUJoPUJnLjReCgweAAAAAAAAAAAACP8ABwhsQLCgwYMIEypcyLChw4YCBzycSLGixYkDL2rcyLGjx48gQx7MKLKkyYIRJZ5cCTIlSZYwL7pUGbNmxZQ2HS5YkJPgy54Id+4ESnShUJ5Fkx4cqrSp06cdCUiFmlTqVKpArRLAmtUq155aoRYokJDBSq9Px449yKDtV5NqyRZsa/YtXLkE6dqtqXcvzL4JA/j1CBhhgMODNxY+eFhw4ouLDTbeK0CARrp1AyO2W7myxciSN7/t3Jki6IKTKZO2/PA0wdR+SU903QD2YM+t3S60/Th3Zs2Oe8/WrZC3cIa0jR9HzlD5co3OaypQoDR6zOnTi1q/jp3odunUtT+YH0++vPnz6NOrT3/gwHqL7du/pxjfvVIECJTKv48///yH/fn3n0P4DWjggeUBAACCDCmoIIMJOegghAdJ+GBSCSSQlIRKZZjhhgt26CGFCX1I4okopqjiiixyhJuKsqW4GmsnzghjaSu+2OKOPPZoHnEpMmCAAb+RKOSQRAaJZJJKMqkikD5GKeWUVDbFlIpHrZillkg1FRAAIfkEAQsAEAAsAAAAAFwAXwCD/Pzk///S8vPe8PHc4eHSycrDtri3nZ+mmZujfoKSYmZ/UVZ0PEFnLzVeKC5aCgweCP8ACwiEQLCgwYMIEypcyLChw4YCCzycSLGixYkDL2rcyLGjx48gQx4cMECkyZMjSZZEyRKkSpUtY3J8SVKmzYsvbzp04EAnwZo+F/LkGbSo0KFGkyIkqrSp06cdH0iFmvTBgalUgx7Y+iCrVq5QDRgIahVrU7FifUrt6hQtWq833aaFa9MtXZ1z78Jlq1fm2r4x/wJmKZguAQItCx8M4PTwYZSKDQaYrNSxY5ORC05mXNky4pCZCW5+allkaAijoT4GbXYx5cEaT6eGbVH2a9oVbXPGTVE379ytJd8+2aCBUt8sixc3ijy58qLNWy5nrnD2b4/Wr3PMrl0j9+7ewYuTH0/eJAIE5TWeP5/e4nr0ShUoUMo+vvz57Snex59/ovz+AAbYngACCOgQgQQauBCCCCqYEIMJJrXAAkkxqNSEE1ZY4IUYOrhQhh6GKOKIJJZook0AAHAiBCmmaGKLLZYIo4syxngijSvmqOOOPKaXQAIr/vjjiUICSaSRPSap5JJMNhkUAwysCCWUJ04ZZZVXNhUQACH5BAELABAALAAAAABcAF8Ag/7+5f//0vv74+Lj08/Rx8vMxLS2ta+xsoGElGlthGRogU9Uc0tQcCkvWiguWgoMHgj/AA8IhECwoMGDCBMqXMiwocOGAg88nEixosWJAy9q3Mixo8ePIEMeFCBApMmTI0mWRMkSpEqVLWNyfElSps2LL286bNBAJ8GaPhfy5Bm0qNChRpMiJKq0qdOnUKNuRCDVKIKrVYNepQqVAIGiXJ969Zr15tixZWWeJZs25tm2NtnCnUu3rt27eE0WKKD0gdO9e40+GKwUMOCgg/0WNsxXZ+Knhn0+hhrYMWGFAfJWnJwwgGfNDzkj9JwZdEPRB0mbPn258+fVC1EbVK3RgYO2sgvSvmjbdtncBHfz7p0VOAThtW9XNY4ctkHmr50jhF5a+kHq1hUqdl09+8Tm3hmCmD9owED449EXli/vfbzB9evbP4TPPikDBknhK71/P7/5/fydR1F/AhZooHMDDHBgQwkmuKBCDTb4IEIROphUAgkkFaFSGGKooYIcdjihQh6OaOKJKKao4oomAQAAiy66qGKMMaZIo4w21rgijiz26OOPQGangAIsDjnkikYSiaSSQTbp5JNQRhnUAguwSCWVK15ZZZZbNhUQACH5BAELABAALAAAAABcAF8Ag/7+5f//0vr64+Tl1M3Pxs3OxbGzs5OWoISHlmdrg2ZqgkxRcjk+ZTE3YCkvWgoMHgj/AA8ceAChoMGDCBMqXMiwocOHDgcShEixosWLEB9MxMixo8ePIEOKHHkQAACSKFMiNGlSpcuRLFm+nOkxZkuaOC/GzPmwQQOeBW8CXejT59CjDIv+RMoUodGmUKNKnUq1o4KqSBVoxTpU69WpAwYc/So1bFiuOc2aRUtT7Vm2M9XCxfl2rt27ePPq3YvSgAG+JP36BRxSsGDCHw0PRuzRMGOQi6lufNxR42TKFi1j5qh588XOCgN4Vgg6YYDTCx04YFwa4WnRClWrJtz64GuGslfzrW3wdsPZuzUy9D26IO+CxIsfh5B89PLmno+/hl0cgnTU1Y0LD42aAIHq10V7lvfufLvp7uPJR1/oO716pAwY4Eyevmn8+DOhv4d//yV0qvjll92ABNJUQAEFOnTggQkutOCCDSb0IINMIYAAUw82ZaGFGCKo4YYRLsRhiCSWaOKJKKaIkgACqMgiiyi++OKJMsJI44wp2qjijjz26KNnCyygYpBBpkikkEYi+eOSTDbp5JNDJZCAilJKmWKVU16ZJVQBAQAh+QQBCwAQACwAAAAAYABfAIP//9L7++P09N/v79vj5NOztbSgo6iVmKGChZR3e41OU3NARWo6P2UwNl8tMl0KDB4I/wATJIBAsKDBgwgTKlzIsKHDhwUHQpxIsaLFixgzatzIsaPHjxkDBABJsiRCkSJNqgSJEuXKlxtbpoRJ82LLmg0XLMB5cCbPhDp1/hyaMyjRowqFIl3KtKnTpyUVQEWqoOpUolWlNhUggKpTrlyv8gQLVmxNsmHN0iSrFmfatnDjyp1Lt+7QBw/slnxw4EBevR759vULuKPgvn8LbxScWPHixo4jS55MufJEyJYv43XYoEHmgngxI+zc+XPoh6Q9Wz4NsfTqzQkBfE7IGiEA2bMN1j54G3duCLsN9v4NPHjB4b+NH79N/DQBAraZJ9/8/Llw6bmdV7dOEPts1tu5e5jn6cABzN3bu4+vWb78SuPi17Nvr1L5ct9E3b9niJw4f/n+XYefYgUUcFF/jhVYYEUIEqjgghQN6OCDTRlgAFEUMmWhhRgaWOGGATbEYYgklmjiiSimuNQAA6hYEIssuggjjCrOGGONNLoIwY069ujjj0ASxwADPQ45pI5GEomkkkE26eSTUEb5FAII9EgllTpeWWWWWzoVEAAh+QQBCwAQACwAAAAAYABfAIP9/eT//9Lz897w8Nzd3tC7vbqeoKaYmqJ5fY9dYn1VWXc/RGk7QWYtM10oLloKDB4I/wATJIBAsKDBgwgTKlzIsKHDhwUHQpxIsaLFixgzatzIsaPHjxkHDABJsiRCkSJNqgSJEuXKlxtbpoRJ82LLmg0VKMB5cCbPhDp1/hyaMyjRowqFIl3KtKnTpyUZQEXKoOpUolWlNgUAgKpTrlyv8gQLVmxNsmHN0iSrFmfatnDjyp1Lt67duwwRIMALUq9evh797gXc8S/hw4gTK17MuHHjBQscV4QMWfJEypEtQ6ysGeGDzhAffAbdUPRo0gpNo16oenXC1qQFCPAserVs2QZhg759u2Bt27xnQ/g91IEDorwJ6sZp3Dhy4cuZN18anWAAms6RVocQ4Dro7d29a40G330ucYrkxcN9cODA6dDnDYY33779+4f3C86vWKDAUPb15XfRfhT1199/9nVE4EQGGvifgBYtyGCD/hGmHn8OupbQgRp26OGHIIaIEQEEiAgBiSSGiCKKIK6YYossiviiiTTWaOONjTXQgIk66ihijzv+GCSORBZp5JFIHmWAASYuuaSITjIJpZROBQQAIfkEAQsAEAAsAAAAAGAAYACD/v7l/Pzk///S3+DR1NXKxsjBubu4fH+QbnKHX2R+U1h2R0xuLjReKjBbKC5aCgweCP8AFyyAQLCgwYMIEypcyLChw4cFB0KcSLGixYsYM2rcyLGjx48ZBwwASbIkQpEiTaoEiRLlypcbW6aESfNiy5oNESDAeXAmz4Q6df4cmjMo0aMKhSJdyrSp06clGUBFyqDqVKJVpTYFAICqU65cr/IEC1ZsTbJhzdIkqxZn2rZw48qdS7eu3bsMEyTAC1KvXr4e/e4F3PEv4cOIEytezLhxYwUKHFeEDFnyRMqRLUOsrLmz58+gQ4teHCDA6ISlS582mDr1aoKtVTNt0IBo66a0ads2jTt32wc0dat9APx1QeLFjSM3TnD53AMHSDqXCx36x+kTCRAgWj16R+wQtWtm5+6dI/iH4sUTPo8+/fb1GdMzJzjesoD5BAXcn69/P3/88xVQAH4CCshcgQUah6CBCiYY4IAARijhhBQm5oAD+F144XwaYsihhxWGKOKIJC5lgAH4nXgicyqqaFyLK77o4nwxOhUQACH5BAELAA8ALAAAAABgAGAAg/7+5fn54ujo19LTyMjKwqyusImMmWtvhmFmf0lObzY8YzM5YSovWyguWgoMHgAAAAj/ABUoeECwoMGDCBMqXMiwocOHBQdCnEixosWLGDNq3Mixo8ePGQkQAEmyJEKRIk2qBIkS5cqXG1umhEnzYsuaDQ0YwHlwJs+EOnX+HJozKNGjCoUiXcq0qdOnJRtARdqg6lSiVaU2DRCAqlOuXK/yBAtWbE2yYc3SJKsWZ9q2cOPKnUu3rt27DBMkwAtSr16+Hv3uBdzxL+HDiBMrXsy4ceMDBxxXhAxZ8kTKkS1DrKy5s+fPoEOLXgwAwOiEpUufNpg69WqCrVUzXbCAaOumtGnbNo0792uDun8LH04cJwIExI8fdypAAFHlyJk2b/48+tLp039jp649+3Dukh0UUHcgfjj58uaLCydP3EGBAuhXu38P//f89/FPz88vn7/6/wAGKCBdDDBAXIEFDoeggQoyOOCDEEYo4U8DDEBchRUKhyGGv22YYYccDvehUwEBACH5BAELAA8ALAAAAABbAGAAg/n54vb24Ozs2ebn1q6xsaWnq5CTnoeKl0pPcENJbDc9ZDI4YSsxXCkvWwoMHgAAAAj/ABkweECwoMGDCBMqXMiwocOGAx9KnEixosWLGDNq3Mixo0eMBAh8HEnSYMiQJVN2PHlSpUuQLEW+nEmRJU2HBQrcfIBy58KcOX0KVQhU59CjBoMiXcq0qdOnFBtAFdqg6tSdVaU6FSDAp9amXLlenRk27FiXZcWeVVl27Uu1buPKnUu3rt27YxUowNtRr16+G/3uBazxL+HDiBMrXsy4cdwDBxxLhAxZskPKkS03rKy5s+fPoEOLlgsAwGiDpUuffpA69enWqocmSHC09dHZs2ubvo17NcHcvoMLH14SAYLgxo0jDRDgaPLjQ5kzdw5dqHTpp69Pz47d93bi4MOLPh9P3q0BA8HPn/etHj179+Xjy59Pv77EBQuC48fve3/+/v/ZJ+CABNY3wADBHXjgagoqeFqDCz7ooG8RIhUQACH5BAELAA8ALAAAAABbAGAAg/395fX13+3u2tnazcDBvaOlqpOWn3V4jFleekJHazg+ZDE3YCwyXCguWgoMHgAAAAj/ABs0eECwoMGDCBMqXMiwocOGAx9KnEixosWLGDNq3Mixo0eMDhx8HEnSoAMDBkSWXMnxJMqULGOCfAlTpkMCBGwSdKlS50KcOH2G9MkQKFCiSBUaDZq0qUGjTqMWZCq1qtWrExdgbbqg61akXbVeHTAALFayZL/qRItWrUy2ad3GZCvXZty6ePPq3cu3r9++DBj89Rg48GCOhQUf3mh4sePHkCNLnkz5cIEClSdevpz54WbMnR1yDk26tOnTqFMfFiBA9UHWrF0ThA1bNu3YTREgcErbqW7dvFv7/i27IPDiyJMrl6lAQfLmzaMCAOAUuvOm06dXv540e3bZ3rWDR/+OXPzy8+jTq1/v98CB5O7dI4//fn599vjz69/PH2OCBMn99x9yAgJIoIH9JajgggwGEEByDjpYXIQRykahhBZWiByGUQUEACH5BAELABAALAAAAABbAGAAg/7+5f395f//0tvcztjZzMLEvr6/u3d7jXJ2iltfe1dceEBGaiwyXSsxXCguWgoMHgj/ABs0gECQoICDBRMqXMiwocOHECMuHJjwoACJGDNq3BjRIsePIEM69CiypMmNJE+qXMkwJcYDB1jKhOhSIkyYM3MqrGnzpk6NBAhoRPgR50+MQYNmvHi0adKkTaMifSpUqtWHT69qdah0q9evYFkuCAt2gVmyXs2ORVugwNW1ZNu2RXtVrly6Uu3OxRvVLl+re/8KHky4sOHDiBOfdOBAMUvGjB2rhNxY8uLKljNr3sy5s2fEBgx85hg69OiMpUuflpja9OqIqV9jdC27tu3buHMrHjBAN0PevH0nBA5cOEHiwbciQOCVuNfly5v3fg7deMLo1rNr326VAYPt3r1/XQUAwGv471vJkzePXqt69dbfr48PX/t87vjz69/Pn3OCBNv99592AgJIoIH9Jajgggw2qJICCmwHIYTaTRhhhRc6qOGGHHaoUAABbAciiNmNOKJ1JpKI4onaqfhVQAAh+QQBCwAQACwAAAAAWwBgAIP+/uX//9L39+Dr69nW18vExr+nqq2OkZxwdIldYXxVWndFSm02PGMrMVwoLloKDB4I/wAZMIBAkOCDgwUTQgjAUKHDhxAjSpxIkeDAhAcfQGQYoKLHjyBDQsi4saHIkyhFknzIMaXLlxJXOmwJs6ZNmQlpKkyQwKbPjzgL6kzIk+fPoxGDEhxKtChSkQMGgEQ40yREo09BRo0KlKXVrDW3bk3JFOxLsVxPljV7dqzar2xtpkXZMa7du3hrKsjLF6KCv30DF/y7V3BBqnYLGx5pwIDGxXgfNG78GHJcyZMrW2aLWfNmzp4/ix5NurTp06hTP23QQPVR1qxd+4TdWrbN2LZz697Nu7dv3gQI/D4ZPPhwkMWLH/eY3Pjyismff3Quvbr169iz8y5QQDtE7ty9K4MED158QfLh+R440Jd83/Xr23d/D9+8wvj28+vf39eBA/7++ReYAAL0F2BfBBJoIIIJKmhfgw4+mCB/EfJn4YUYZqjhcgsswF+HHe4HoocikrjhiSimqOKKWSGAAH8uurhfjC/OWCOLOOao444SAQAAfz76qF+QQeZHpJBGFrkfkoEFBAAh+QQBCwANACwAAAAAWwBgAIP//9L4+OHp6tjp6teqrK6prK6Mj5uLjppucodHTG41OmIqMFsKDB4AAAAAAAAAAAAI/wATJGhAsKDBgw0YKERIEADDhxAjSpxocCBFggoZPATA8aLHjyAvZtzYMaTJkyFHMuToEKXLlxBVImQJs6ZNmRUT0LTJEyXOggJ39hz68SdQoUQ9BghQ02hBpEkpLl360mnDklEvTp3qcyHJllm1bmVq0moDqGEnbj1pFm1atWTZQnT7tu5KrHazIphINy9PBIAj9vVrE/Der4TfHp5b98CBxJALOnYcGfLkx5UTU87MubPnz6BDix5NujRoBQpMJ0WNWvVQ1qld92wtu7bt27hz695NUYAA3id9+wYOUrhw4h6ND0d+0Tjzj8ufS59Ovbp15l6vM2RQoIBG7Qe5d4D3Dt6g+O7f/RIgkFh8+rzr17d/Dz9+eYTy7+vfzz/zggX9NfDff5ANMEBiAwJImIEGIqigXwwyuF+EDU4oYX8VBqjhhhx26OFztPEHW38jkhjbhyimqOKKLEZlgAEBvvhifzLCSKONLeao4448RkRVf2vtN1Zc5Q3JX5BHEklYQAAh+QQBCwAQACwAAAAAWwBgAIP+/uX//9L39+Hq69jV1svExsCoqq2NkZyJjZlwdIhdYnxFS202O2M0OWEqMFsKDB4I/wAVKIBAsKDBgwgRPkjIsKHDhxANDowY8YFFihgzatyY0OJCjiBDijTocaTJkxhLMgyAsqVIBgxUJgxA06XNjDBhfpxZ86ZPiDkZNKTJ8mdBAACMkoQ5tKdSpEiVQpCJkKhUCFChGqV60OrVrFF9cjXo9SpWrWIvrnRq9uzPsQSJFm0rFS6EsnRDIoBoF29ejggCO+zL9i9gwQwJzzWs9+HOroVDJkjAOKNfyZMpV4Z4GfPkzQ87i/wMOnTp06hTq17NurXr13QXLIDtU7Zs2jZtz8bt8jbv38CDCx9OvHhEAQKMg0SOXLlG5sydY4TeXDpF6NYzVs/Ovbv37+DDi5E3eODA+ITlyzMuUMBwevN/2bN3Dz+vfPnnC96fn5/g/f4G8QfggAQq1UADBR54IGMEEGCYggj+1WCDD0aY14QTAoghhRpmSCCHBYYo4ogklpidAw4UiCKKBK6YYosvmijjjDTWaONPBhhQYI45Esijjj4CeeOQRBZppEMDDFBgkkkOyCSTAD7ZZJRQEjglYwEBACH5BAELABAALAAAAABbAGAAg/7+5f//0v395dvcz9fYzMLEvr2/u6Woq3d7jXJ2iltge1dbeERJbCsxXCguWgoMHgj/ABEggECwoMGDCBMqXMiwocOGAx9KnEixosWLGDNq3Mixo8ePCh+AHGmxQQOHD1KSXOnQpEmGKUWynKnQ5cmQKmlCECBAZ8GXOGUiDPCRJ0+fDWMqDMC0o1GjSIMuber0ac+oB5UmZEq0KFSsBrUOpQryKFiCMYUe5HqWptixXdsmPLDx7Vqycg8e2JvRrkG2eefyvej3b9zACOkSzjlV4oIFiB8WLgi44ePHkWEy3oqX4WXImRNOJlj5IebQIRmWRj1zNeuVrl+PjC37I+3atnH7VKBAN0vevH2TBN5b+MjgxpMrX868ufPnGQEAgB5d+nTqFa1bx05Ru3Tu3beDoQ8/vrz58+jTq18vMUEC9grdu5c7YEBb+e/P1q9/Pz/Y/fvBZxCA/AlYEIAGHlRgggw2iBQDDDgIAYQQymWAAW1RGOFZF16Y4YZgddghgyJ6SOKIDpoo4Yostujii+U54ICEMsroYI0z3pgjjDz26OOPYBVQgIRCCtlgkUUyiKSRSibpIJNARinllB8RQICEVlrZYJZZMsilll526SCYcgUEADs=', null
where not exists (select 1 from shop_items where name = 'Moldura Estrelas');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Oceano', 'Moldura quadrada com ondas animadas (GIF)', '🌊', '#0ea5e9', '#2563eb', 'rare', 500, null, 'square', 'none', 'data:image/gif;base64,R0lGODlhYABgAIYAAPD9/w2j5w2i5g2h5Q2g4w2f4g2e4Q2d4A2c3g2b3Q2a3A2Y2g2X2Q2W2A2V1w2U1Q2T1AyS0wyR0QyQ0AyPzwyOzgyMzAyLywyKygyJyAyIxwyHxgyGxQyFwwyEwgyDwQyCwAuAvgt/vQt+vAt9ugt8uQt7uAt6twt5tQt4tAt3swt1sQt0sAtzrwtyrgtxrAtwqwpvqgpuqAptpwpspgprpQppowpoogpnoQpmnwplngpknQpjnApimgphmQpgmApflwldlQlclAlbkwlakQlZkAlYjwlXjglWjAlViwlUiglSiAlRhwlQhglPhQlOgwlNgghMgQhLfwhKfghJfQhIfAhGeghFeQhEeAhDdghCdQhBdAhAcwg/cQg+cAg9bwg8bgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACgAAACwAAAAAYABgAAAI/wDBCBxIsKDBgwgTKlzIsGHBLxAjSpxIsaLFixgzatw40YvHjyBDihxJsqTJkyhThuzCsqXLlzBjypxJs6bNmy+56NzJs6fPn0CDCh1KtGjPLUiTKl3KtKnTp1CjSp26VIvVq1izat3KtavXr2DDZs1CtqzZs2jTql3Ltq3bt2exyJ1Lt67du3jz6t3Lt2/dK4ADCx5MuLDhw4gTK1482Irjx5AjS55MubLly5gzR67CubPnz6BDix5NurTp05+pqF7NurXr17Bjy55Nu3brKbhz697Nu7fv38CDCx++W4rx48iTK1/OvLnz59CjJ49Cvbr169iza9/Ovbv379ehiP8fT768+fPo06tfz759+Sfw48ufT7++/fv48+vfP9+J//8ABijggAQWaOCBCCYYYBMMNujggxBGKOGEFFZo4YUPMqHhhhx26OGHIIYo4ogkltjhEiimqOKKLLbo4oswxijjjCsqYeONOOao44489ujjj0AGmWMSRBZp5JFIJqnkkkw26eSTRyIh5ZRUVmnllVhmqeWWXHZZ5RFghinmmGSWaeaZaKap5ppjGuHmm3DGKeecdNZp55145hlnEXz26eefgAYq6KCEFmrooX8SoeiijDbq6KOQRirppJRW2ugQmGaq6aacdurpp6CGKuqomwph6qmopqrqqqy26uqrsMb/mmoQtNZq66245qrrrrz26uuvtwIh7LDEFmvsscgmq+yyzDZb7A/QRivttNRWa+212Gar7bbT+uDtt+CGK+645JZr7rnophtuD+y26+678MYr77z01mvvve/yoO++/Pbr778AByzwwAQX3O8OCCes8MIMN+zwwxBHLPHEC+tg8cUYZ6zxxhx37PHHIIeccQ4kl2zyySinrPLKLLfs8ssn4yDzzDTXbPPNOOes884891zzDUAHLfTQRBdt9NFIJ30DAEw37TQAShNtw9RUV2311VhnrfXWWjfNtddcU13D2GSXbfbZaKet9tpoM8322W6/TcPcdNdt991456333nYz/8333n7vPcPghBdu+OGIJ6744oQzzfjjgzueuAyUV2755ZhnrvnmnFMOQOegY/555jGUbvrpqKeu+uqst85067C7DkDqMNRu++2456777rzzDkDvwAdf+++3v2D88cgnr/zyzDe/PNPORy898tAb78L12Gev/fbcd+/99gB8L/743YfvQgvop6/++uy37/776wMA//z0wy8/ACzkr//+/Pfv//8AzB/TAkjAAhYQACtA4AoWyMAGOvCBEIxgBBUowQpa8IINVIEKAKDBDnrwgyAMoQhFyMERmvCEKARhClbItBW68IUwjKEMZ/jCFtLwhjjMoQxRwEMeAqCHQAyiEP+HSEQg/rCISEyiEot4giY6kWlOjKIUp0jFKkKxiljMoha32EQTePGLXgQAGMdIxjKa0QRiPKMa18hGNpbgjXCEI9PiSMc62pGOc7yjHvfIxz7SkQSADKQgScC0QRrykIMsJCIXychGOvKQI4ikJCcpSaZR8pKYHIElM8nJTnryk5wUgShHScpSMq2UqCTl05qWyla68pWwhGUIZknLWtpylk67ZQiepkum6fKXwAymMHsJABAY85jITKYyV1nMYiozmUx7pjSnSc1qItOZH8imNrfJzW52k2neDCcAwknOcppTnOPMpgfWyc52uvOd7gQAPOfJTqbR8574zKcH5Nn/zg74858ADahAAQqAgRpUoAU9qEIXqtCEApQDEI2oRCdK0YgCoKIYxehFM8rRjmq0ohsIqUhHStKSboBpJk2pSk+60pa6VKQoNakGZkrTmtr0pgC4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', null
where not exists (select 1 from shop_items where name = 'Moldura Oceano');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Hexágono', 'Moldura hexagonal em verde esmeralda', '🔯', '#10b981', '#84cc16', 'rare', 480, null, 'hexagon', 'pulse', null, null
where not exists (select 1 from shop_items where name = 'Moldura Hexágono');

-- ============================================================
-- Fim do schema — Carsai LMS v2.26
-- ============================================================
