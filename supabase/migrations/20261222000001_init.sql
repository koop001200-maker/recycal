-- لا ترمها: المخطط الأساسي + صلاحيات الصفوف

create type idea_status as enum ('draft', 'tested', 'published', 'rejected');

create table items (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  material text[] not null,
  size text not null default '',
  aliases text[] not null default '{}',
  tint text not null default '#EEEEEE',
  scene jsonb not null default '[]',
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table tools (
  id text primary key,
  name text not null,
  position int not null default 0
);

create table ideas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  item_slug text not null references items (slug),
  material text not null check (material in ('plastic', 'film', 'cardboard', 'metal', 'glass', 'other')),
  title text not null check (length(title) between 2 and 80),
  benefit text not null check (length(benefit) between 5 and 300),
  minutes int not null check (minutes between 1 and 600),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  extras text[] not null default '{}',
  tags text[] not null default '{}' check (tags <@ array['kids', 'kitchen', 'storage', 'garden', 'decor']),
  storage boolean not null default false,
  status idea_status not null default 'draft',
  origin text not null default 'admin' check (origin in ('library', 'admin')),
  notes text[] not null default '{}',
  search_ar text not null default '',
  search_en text not null default '',
  result jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- قاعدة سلامة: الأكياس لا تظهر للأطفال
  constraint film_not_for_kids check (not (material = 'film' and 'kids' = any (tags)))
);
create index ideas_item_idx on ideas (item_slug, status);

create table steps (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references ideas (id) on delete cascade,
  position int not null check (position >= 1),
  text text not null check (length(text) between 3 and 400),
  measure text,
  sharp boolean not null default false,
  scene jsonb not null default '[]',
  unique (idea_id, position)
);

create table idea_tools (
  idea_id uuid not null references ideas (id) on delete cascade,
  tool_id text not null references tools (id),
  primary key (idea_id, tool_id)
);

create table sources (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references ideas (id) on delete cascade,
  url text not null check (url ~ '^https?://'),
  platform text not null,
  author text,
  note text,
  created_at timestamptz not null default now()
);
create index sources_idea_idx on sources (idea_id);

create table saved_ideas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  idea_id uuid not null references ideas (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, idea_id)
);

create table completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  idea_id uuid not null references ideas (id) on delete cascade,
  photo_path text,
  is_private boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, idea_id),
  check (photo_path is null or photo_path like user_id::text || '/%')
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  idea_slug text not null check (length(idea_slug) <= 120),
  reason text not null check (reason in ('unsafe', 'unclear', 'wrong_drawing', 'other')),
  details text check (length(details) <= 1000),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- جداول مساندة
create table admins (user_id uuid primary key references auth.users (id) on delete cascade);
create table ai_cache (
  key text primary key,
  value jsonb not null,
  expires_at timestamptz not null
);
create table ai_usage (
  key text not null,
  day date not null,
  count int not null default 0,
  primary key (key, day)
);

create function is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

create function touch_updated_at() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;
create trigger ideas_touch before update on ideas for each row execute function touch_updated_at();

-- عدّاد ذرّي: يحجز طلبًا واحدًا من كل المفاتيح، أو لا يحجز شيئًا
create function consume_ai_quota(p_keys text[], p_limits int[]) returns boolean
language plpgsql security definer set search_path = '' as $$
declare i int; n int; today date := (now() at time zone 'Asia/Riyadh')::date;
begin
  delete from public.ai_usage where day < today - 7;
  for i in 1 .. array_length(p_keys, 1) loop
    insert into public.ai_usage as u (key, day, count) values (p_keys[i], today, 1)
      on conflict (key, day) do update set count = u.count + 1 returning count into n;
    if n > p_limits[i] then raise exception 'quota' using errcode = 'P0001'; end if;
  end loop;
  return true;
exception when sqlstate 'P0001' then return false;
end $$;

-- حفظ فكرة كاملة في معاملة واحدة، بصلاحيات المستخدم نفسه
create function save_idea(p jsonb) returns text
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid; s jsonb; n int := 0;
begin
  insert into public.ideas (slug, item_slug, material, title, benefit, minutes, difficulty, extras, tags, storage, status, origin, notes, search_ar, search_en, result)
  values (p->>'slug', p->>'item', p->>'material', p->>'title', p->>'benefit', (p->>'minutes')::int, p->>'difficulty',
    array(select jsonb_array_elements_text(p->'extras')), array(select jsonb_array_elements_text(p->'tags')), (p->>'storage')::boolean,
    'draft', 'admin', array(select jsonb_array_elements_text(p->'notes')), p#>>'{search,ar}', p#>>'{search,en}', p->'result')
  returning id into v_id;
  for s in select * from jsonb_array_elements(p->'steps') loop
    n := n + 1;
    insert into public.steps (idea_id, position, text, measure, sharp, scene)
    values (v_id, n, s->>'text', s->>'measure', coalesce((s->>'sharp')::boolean, false), s->'scene');
  end loop;
  insert into public.idea_tools (idea_id, tool_id) select v_id, jsonb_array_elements_text(p->'tools');
  if p->'source' is not null and jsonb_typeof(p->'source') = 'object' then
    insert into public.sources (idea_id, url, platform, author, note)
    values (v_id, p#>>'{source,url}', p#>>'{source,platform}', p#>>'{source,author}', p#>>'{source,note}');
  end if;
  return p->>'slug';
end $$;

-- ───── الصلاحيات ─────
alter table items enable row level security;
alter table tools enable row level security;
alter table ideas enable row level security;
alter table steps enable row level security;
alter table idea_tools enable row level security;
alter table sources enable row level security;
alter table saved_ideas enable row level security;
alter table completions enable row level security;
alter table reports enable row level security;
alter table admins enable row level security;
alter table ai_cache enable row level security;
alter table ai_usage enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on items, tools, ideas, steps, idea_tools, sources to anon, authenticated;
grant insert, update, delete on items, ideas, steps, idea_tools, sources to authenticated;
grant select, insert, delete on saved_ideas to authenticated;
grant select, insert, update, delete on completions to authenticated;
grant select, update on reports to authenticated;
grant select on admins to authenticated;
grant all on all tables in schema public to service_role;

revoke execute on function consume_ai_quota(text[], int[]), save_idea(jsonb) from public, anon, authenticated;
grant execute on function consume_ai_quota(text[], int[]) to service_role;
grant execute on function save_idea(jsonb) to authenticated;
grant execute on function is_admin() to anon, authenticated;

create policy "read items" on items for select using (true);
create policy "read tools" on tools for select using (true);
create policy "read visible ideas" on ideas for select using (status <> 'rejected' or is_admin());
create policy "read visible steps" on steps for select using (exists (select 1 from ideas i where i.id = idea_id));
create policy "read visible idea_tools" on idea_tools for select using (exists (select 1 from ideas i where i.id = idea_id));
create policy "read visible sources" on sources for select using (exists (select 1 from ideas i where i.id = idea_id));

create policy "admin items" on items for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin ideas" on ideas for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin steps" on steps for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin idea_tools" on idea_tools for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin sources" on sources for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin read reports" on reports for select to authenticated using (is_admin());
create policy "admin resolve reports" on reports for update to authenticated using (is_admin()) with check (is_admin());
create policy "see own admin row" on admins for select to authenticated using (user_id = (select auth.uid()));

create policy "own saved" on saved_ideas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own completions" on completions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- reports وai_cache وai_usage: الكتابة من الخادم فقط (service_role)

-- ───── صور النتائج: خاصة، كل مستخدم في مجلده ─────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('results', 'results', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "own result photos" on storage.objects for all to authenticated
  using (bucket_id = 'results' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'results' and (storage.foldername(name))[1] = (select auth.uid())::text);
