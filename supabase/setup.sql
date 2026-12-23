-- Foliofy database. Paste all of this into Supabase > SQL Editor and press Run.
-- It is safe to run again: nothing is deleted.

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table if not exists public.drafts (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (octet_length(data::text) < 200000),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  user_id uuid primary key references auth.users on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$'),
  data jsonb not null check (octet_length(data::text) < 200000),
  hidden boolean not null default false,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.themes (
  key text primary key check (key ~ '^[a-z0-9-]{2,40}$'),
  name text not null check (length(name) between 1 and 40),
  for_text text not null default '' check (length(for_text) <= 60),
  category text not null default 'Simple',
  mood text not null default 'quiet',
  price text not null default '' check (length(price) <= 20),
  visible boolean not null default true,
  base text not null check (base ~ '^[a-z]{2,20}$'),
  accents text[] not null default '{}',
  bg text not null default '' check (bg ~ '^(#[0-9A-Fa-f]{6})?$'),
  ink text not null default '' check (ink ~ '^(#[0-9A-Fa-f]{6})?$'),
  font text not null default '',
  anim text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.visits (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default current_date,
  n integer not null default 0,
  primary key (user_id, day)
);

-- user_id is empty for messages sent from the site's own contact page
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 80),
  email text not null check (length(email) <= 120 and email ~ '^\S+@\S+\.\S+$'),
  body text not null check (length(body) between 1 and 3000),
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_owner on public.messages (user_id, created_at desc);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Who can read and change what
alter table public.admins enable row level security;
alter table public.drafts enable row level security;
alter table public.pages enable row level security;
alter table public.themes enable row level security;
alter table public.visits enable row level security;
alter table public.messages enable row level security;

revoke all on public.admins, public.drafts, public.pages, public.themes, public.visits, public.messages from anon, authenticated;
grant select, insert, update, delete on public.drafts to authenticated;
grant select, delete on public.pages to authenticated;
grant select on public.themes to anon, authenticated;
grant insert, update, delete on public.themes to authenticated;
grant select on public.visits to authenticated;
grant select, delete on public.messages to authenticated;
grant update (seen) on public.messages to authenticated;

drop policy if exists "own draft" on public.drafts;
create policy "own draft" on public.drafts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own page" on public.pages;
create policy "own page" on public.pages for select to authenticated using (user_id = auth.uid());
drop policy if exists "remove own page" on public.pages;
-- a page the admin has hidden can't be removed and published again
create policy "remove own page" on public.pages for delete to authenticated using (user_id = auth.uid() and not hidden);

drop policy if exists "read themes" on public.themes;
create policy "read themes" on public.themes for select to anon, authenticated using (true);
drop policy if exists "admin themes" on public.themes;
create policy "admin themes" on public.themes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own visits" on public.visits;
create policy "own visits" on public.visits for select to authenticated using (user_id = auth.uid());

drop policy if exists "own messages" on public.messages;
create policy "own messages" on public.messages for all to authenticated
  using (user_id = auth.uid() or (user_id is null and public.is_admin()))
  with check (user_id = auth.uid() or (user_id is null and public.is_admin()));

-- Addresses
create or replace function public.slug_state(p_slug text) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when p_slug !~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$' then 'bad'
    when p_slug = any (array['themes','build','contact','login','account','admin','reset','api','css','js','vendor','assets','help','about','privacy','terms','index','foliofy','support','pricing','www','home']) then 'taken'
    when exists (select 1 from public.pages where slug = p_slug and user_id = auth.uid()) then 'mine'
    when exists (select 1 from public.pages where slug = p_slug) then 'taken'
    else 'free' end
$$;

create or replace function public.publish_page(p_slug text, p_data jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare s text := public.slug_state(p_slug);
begin
  if auth.uid() is null then raise exception 'login'; end if;
  if s not in ('free','mine') then raise exception '%', s; end if;
  insert into public.pages (user_id, slug, data) values (auth.uid(), p_slug, p_data)
  on conflict (user_id) do update set slug = excluded.slug, data = excluded.data, updated_at = now();
  return p_slug;
exception when unique_violation then raise exception 'taken';
end $$;

-- Anyone with the address can read one page. Nobody can list them all.
create or replace function public.get_page(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('data', p.data, 'updated', p.updated_at, 'theme',
    (select to_jsonb(t) from public.themes t where t.key = p.data->>'theme'))
  from public.pages p where p.slug = p_slug and not p.hidden
$$;

create or replace function public.add_visit(p_slug text) returns void
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  select user_id into o from public.pages where slug = p_slug and not hidden;
  if o is null or o = auth.uid() then return; end if;
  insert into public.visits (user_id, n) values (o, 1)
  on conflict (user_id, day) do update set n = public.visits.n + 1;
end $$;

create or replace function public.send_message(p_slug text, p_name text, p_email text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if coalesce(p_slug, '') <> '' then
    select user_id into o from public.pages
      where slug = p_slug and not hidden and coalesce((data->>'form')::boolean, false);
    if o is null then raise exception 'closed'; end if;
  end if;
  if (select count(*) from public.messages where user_id is not distinct from o and created_at > now() - interval '1 hour') >= 20
    then raise exception 'busy'; end if;
  insert into public.messages (user_id, name, email, body) values (o, trim(p_name), trim(p_email), trim(p_body));
end $$;

-- Admin
create or replace function public.admin_pages() returns table (slug text, name text, theme text, hidden boolean, updated_at timestamptz, views bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin'; end if;
  return query select p.slug, p.data->>'name', p.data->>'theme', p.hidden, p.updated_at,
    coalesce((select sum(v.n) from public.visits v where v.user_id = p.user_id), 0)::bigint
  from public.pages p order by p.updated_at desc limit 500;
end $$;

create or replace function public.admin_hide(p_slug text, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin'; end if;
  update public.pages set hidden = p_hidden where slug = p_slug;
end $$;

create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'login'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.publish_page(text, jsonb), public.admin_pages(), public.admin_hide(text, boolean), public.delete_me() from public, anon;
grant execute on function public.publish_page(text, jsonb), public.admin_pages(), public.admin_hide(text, boolean), public.delete_me() to authenticated;
grant execute on function public.is_admin(), public.slug_state(text), public.get_page(text), public.add_visit(text), public.send_message(text, text, text, text) to anon, authenticated;

-- Total visits to the main sites, shown at the bottom of each one
create table if not exists public.site_visits (
  site text primary key check (site in ('foliofy', 'portfolio')),
  n bigint not null default 0
);
alter table public.site_visits enable row level security;
revoke all on public.site_visits from anon, authenticated;

create or replace function public.site_count(p_site text, p_add boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare t bigint;
begin
  if p_add then
    insert into public.site_visits (site, n) values (p_site, 1)
    on conflict (site) do update set n = public.site_visits.n + 1 returning n into t;
  else
    select n into t from public.site_visits where site = p_site;
  end if;
  return coalesce(t, 0);
end $$;
revoke execute on function public.site_count(text, boolean) from public;
grant execute on function public.site_count(text, boolean) to anon, authenticated;

-- Photos and CVs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','application/pdf'];

drop policy if exists "own media" on storage.objects;
create policy "own media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
