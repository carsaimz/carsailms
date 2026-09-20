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
-- Fim do schema — Carsai LMS v2.24
-- ============================================================
