#!/usr/bin/env python3
"""v2.26 — Acrescenta a secção v2.26 ao supabase/schema.sql (idempotente):
  • prem_grants (quota de cursos + cupão gerado automaticamente)
  • profiles.vip_source (loja vs assinatura premium)
  • shop_items: shape/animation/media_url/text_color (cosméticos avançados)
  • course_wishlist (favoritos)
  • 12 novos cosméticos (GIFs animados embutidos em base64)
Substitui o marcador final antigo pelo novo."""
import base64, os

ROOT = '/home/z/my-project'
SCHEMA = f'{ROOT}/supabase/schema.sql'
ASSETS = f'{ROOT}/assets/cosmetics'


def b64(name):
    with open(f'{ASSETS}/{name}', 'rb') as f:
        return 'data:image/gif;base64,' + base64.b64encode(f.read()).decode()


gif_rainbow = b64('gif_rainbow.gif')
gif_gold = b64('gif_gold.gif')
gif_neon = b64('gif_neon.gif')
gif_fire = b64('gif_fire.gif')
gif_stars = b64('gif_stars.gif')
gif_wave = b64('gif_wave.gif')

src = open(SCHEMA).read()

# remove marcador final antigo (será re-colocado no fim)
old_marker = '-- ============================================================\n-- Fim do schema — Carsai LMS v2.24\n-- ============================================================'
if old_marker in src:
    src = src.replace(old_marker, '')
if 'Fim do schema — Carsai LMS v2.26' in src:
    print('schema já contém v2.26 — nada a fazer')
    raise SystemExit(0)

section = f"""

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
select 'tag', 'Fogo Vivo', 'Tag animada com chamas a tremular (GIF)', '🔥', '#f97316', '#dc2626', 'epic', 450, null, 'pill', 'glow', '{gif_fire}', null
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
select 'frame', 'Moldura Arco-íris', 'Moldura animada com gradiente arco-íris (GIF)', '🌈', '#f43f5e', '#3b82f6', 'legendary', 1100, null, 'ring', 'none', '{gif_rainbow}', null
where not exists (select 1 from shop_items where name = 'Moldura Arco-íris');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Ouro', 'Moldura dourada com brilho a atravessar (GIF)', '🏆', '#92400e', '#fbbf24', 'legendary', 1000, null, 'ring', 'none', '{gif_gold}', null
where not exists (select 1 from shop_items where name = 'Moldura Ouro');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Neon', 'Moldura neon pulsante ciano-magenta (GIF)', '💎', '#22d3ee', '#e879f9', 'epic', 800, null, 'ring', 'none', '{gif_neon}', null
where not exists (select 1 from shop_items where name = 'Moldura Neon');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Estrelas', 'Moldura noite estrelada com estrela cadente (GIF)', '✨', '#312e81', '#8b5cf6', 'epic', 750, null, 'ring', 'none', '{gif_stars}', null
where not exists (select 1 from shop_items where name = 'Moldura Estrelas');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Oceano', 'Moldura quadrada com ondas animadas (GIF)', '🌊', '#0ea5e9', '#2563eb', 'rare', 500, null, 'square', 'none', '{gif_wave}', null
where not exists (select 1 from shop_items where name = 'Moldura Oceano');

insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)
select 'frame', 'Moldura Hexágono', 'Moldura hexagonal em verde esmeralda', '🔯', '#10b981', '#84cc16', 'rare', 480, null, 'hexagon', 'pulse', null, null
where not exists (select 1 from shop_items where name = 'Moldura Hexágono');

-- ============================================================
-- Fim do schema — Carsai LMS v2.26
-- ============================================================
"""

open(SCHEMA, 'w').write(src + section)
print('schema.sql actualizado —', len(section) // 1024, 'KB acrescentados;', os.path.getsize(SCHEMA) // 1024, 'KB total')
