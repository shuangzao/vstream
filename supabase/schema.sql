-- VStream schema. Jalankan di Supabase SQL Editor (satu kali, idempotent sebisa mungkin).
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null,
  avatar_url text,
  bio text,
  role text not null default 'user' check (role in ('user','creator','moderator','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique, description text,
  created_at timestamptz not null default now()
);
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null check (char_length(title) between 3 and 120),
  slug text not null unique,
  description text not null default '',
  thumbnail_url text, playback_url text, storage_path text,
  duration integer check (duration is null or duration >= 0),
  views_count bigint not null default 0 check (views_count >= 0),
  visibility text not null default 'public' check (visibility in ('public','unlisted','private')),
  processing_status text not null default 'pending' check (processing_status in ('pending','processing','ready','failed')),
  search_vector tsvector generated always as (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.video_tags (
  video_id uuid not null references public.videos(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (video_id, tag_id)
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like','dislike')),
  created_at timestamptz not null default now(),
  unique (video_id, user_id)
);
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null, description text not null default '',
  visibility text not null default 'private' check (visibility in ('public','unlisted','private')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.playlist_videos (
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (playlist_id, video_id)
);
create table if not exists public.watch_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  watched_at timestamptz not null default now(),
  progress_seconds integer not null default 0 check (progress_seconds >= 0),
  unique (user_id, video_id)
);
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscriber_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (subscriber_id, creator_id),
  check (subscriber_id <> creator_id)
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null, payload jsonb not null default '{}'::jsonb,
  read_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reason text not null, description text not null default '',
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null, target_type text not null, target_id uuid,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists videos_public_idx on public.videos (visibility, processing_status, created_at desc);
create index if not exists videos_trending_idx on public.videos (views_count desc);
create index if not exists videos_user_idx on public.videos (user_id, created_at desc);
create index if not exists videos_category_idx on public.videos (category_id);
create index if not exists videos_search_idx on public.videos using gin (search_vector);
create index if not exists comments_video_idx on public.comments (video_id, created_at desc);
create index if not exists reactions_video_idx on public.reactions (video_id);
create index if not exists playlists_user_idx on public.playlists (user_id);
create index if not exists history_user_idx on public.watch_history (user_id, watched_at desc);
create index if not exists subscriptions_creator_idx on public.subscriptions (creator_id);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists reports_status_idx on public.reports (status, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
do $$ declare t text; begin
  foreach t in array array['profiles','videos','comments','playlists','reports'] loop
    execute format('drop trigger if exists %I_updated_at on public.%I', t, t);
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare base text; uname text;
begin
  base := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)), '[^a-z0-9_]', '_', 'g'));
  if char_length(base) < 3 then base := base || '_user'; end if;
  uname := left(base, 30);
  if exists (select 1 from public.profiles where username = uname) then
    uname := left(base, 22) || '_' || left(replace(new.id::text,'-',''), 7);
  end if;
  insert into public.profiles (id, username, display_name, role)
  values (new.id, uname, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)), 'user')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_moderator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('moderator','admin'));
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
-- Cegah eskalasi peran oleh diri sendiri
create or replace function public.prevent_role_escalation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Hanya admin yang dapat mengubah peran';
  end if;
  return new;
end; $$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update on public.profiles
  for each row execute function public.prevent_role_escalation();

create or replace function public.increment_video_views(p_video_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.videos set views_count = views_count + 1
  where id = p_video_id and visibility in ('public','unlisted') and processing_status = 'ready';
$$;
grant execute on function public.increment_video_views(uuid) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.videos enable row level security;
alter table public.video_tags enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_videos enable row level security;
alter table public.watch_history enable row level security;
alter table public.subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.admin_logs enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (true);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());

drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists tags_read on public.tags;
create policy tags_read on public.tags for select using (true);
drop policy if exists tags_auth_insert on public.tags;
create policy tags_auth_insert on public.tags for insert to authenticated with check (true);
drop policy if exists tags_auth_update on public.tags;
create policy tags_auth_update on public.tags for update to authenticated using (true) with check (true);

drop policy if exists videos_read on public.videos;
create policy videos_read on public.videos for select using (
  (visibility in ('public','unlisted') and processing_status = 'ready')
  or auth.uid() = user_id or public.is_moderator()
);
drop policy if exists videos_insert_own on public.videos;
create policy videos_insert_own on public.videos for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists videos_update_own on public.videos;
create policy videos_update_own on public.videos for update using (auth.uid() = user_id or public.is_moderator()) with check (auth.uid() = user_id or public.is_moderator());
drop policy if exists videos_delete_own on public.videos;
create policy videos_delete_own on public.videos for delete using (auth.uid() = user_id or public.is_moderator());

drop policy if exists video_tags_read on public.video_tags;
create policy video_tags_read on public.video_tags for select using (true);
drop policy if exists video_tags_write_own on public.video_tags;
create policy video_tags_write_own on public.video_tags for all to authenticated
  using (exists (select 1 from public.videos v where v.id = video_id and v.user_id = auth.uid()))
  with check (exists (select 1 from public.videos v where v.id = video_id and v.user_id = auth.uid()));

drop policy if exists comments_read on public.comments;
create policy comments_read on public.comments for select using (true);
drop policy if exists comments_insert_own on public.comments;
create policy comments_insert_own on public.comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists comments_update_own on public.comments;
create policy comments_update_own on public.comments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists comments_delete_own on public.comments;
create policy comments_delete_own on public.comments for delete using (auth.uid() = user_id or public.is_moderator());

drop policy if exists reactions_read on public.reactions;
create policy reactions_read on public.reactions for select using (true);
drop policy if exists reactions_write_own on public.reactions;
create policy reactions_write_own on public.reactions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists playlists_read on public.playlists;
create policy playlists_read on public.playlists for select using (visibility = 'public' or auth.uid() = user_id);
drop policy if exists playlists_write_own on public.playlists;
create policy playlists_write_own on public.playlists for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists playlist_videos_read on public.playlist_videos;
create policy playlist_videos_read on public.playlist_videos for select using (
  exists (select 1 from public.playlists p where p.id = playlist_id and (p.visibility = 'public' or p.user_id = auth.uid()))
);
drop policy if exists playlist_videos_write_own on public.playlist_videos;
create policy playlist_videos_write_own on public.playlist_videos for all to authenticated
  using (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid()));

drop policy if exists history_own on public.watch_history;
create policy history_own on public.watch_history for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists subscriptions_read on public.subscriptions;
create policy subscriptions_read on public.subscriptions for select using (true);
drop policy if exists subscriptions_write_own on public.subscriptions;
create policy subscriptions_write_own on public.subscriptions for all to authenticated
  using (auth.uid() = subscriber_id) with check (auth.uid() = subscriber_id);

drop policy if exists notifications_own on public.notifications;
create policy notifications_own on public.notifications for select using (auth.uid() = user_id);
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists reports_insert_own on public.reports;
create policy reports_insert_own on public.reports for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists reports_read on public.reports;
create policy reports_read on public.reports for select using (auth.uid() = reporter_id or public.is_moderator());
drop policy if exists reports_update_mod on public.reports;
create policy reports_update_mod on public.reports for update using (public.is_moderator()) with check (public.is_moderator());

drop policy if exists admin_logs_mod on public.admin_logs;
create policy admin_logs_mod on public.admin_logs for all using (public.is_moderator()) with check (public.is_moderator());

-- Storage buckets + policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('videos','videos',true,524288000,array['video/mp4','video/webm','video/quicktime','application/vnd.apple.mpegurl']),
  ('thumbnails','thumbnails',true,5242880,array['image/jpeg','image/png','image/webp']),
  ('avatars','avatars',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists storage_public_read on storage.objects;
create policy storage_public_read on storage.objects for select
  using (bucket_id in ('videos','thumbnails','avatars'));
drop policy if exists storage_auth_insert_own on storage.objects;
create policy storage_auth_insert_own on storage.objects for insert to authenticated
  with check (bucket_id in ('videos','thumbnails','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists storage_auth_update_own on storage.objects;
create policy storage_auth_update_own on storage.objects for update to authenticated
  using (bucket_id in ('videos','thumbnails','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists storage_auth_delete_own on storage.objects;
create policy storage_auth_delete_own on storage.objects for delete to authenticated
  using (bucket_id in ('videos','thumbnails','avatars') and ((storage.foldername(name))[1] = auth.uid()::text or public.is_moderator()));

insert into public.categories (name, slug, description) values
  ('Musik','musik','Video musik dan penampilan'),
  ('Gaming','gaming','Permainan dan siaran game'),
  ('Teknologi','teknologi','Gadget, pemrograman, dan sains'),
  ('Edukasi','edukasi','Pembelajaran dan tutorial'),
  ('Hiburan','hiburan','Komedi dan hiburan'),
  ('Olahraga','olahraga','Olahraga dan kebugaran'),
  ('Berita','berita','Berita dan informasi'),
  ('Kuliner','kuliner','Makanan dan memasak'),
  ('Travel','travel','Perjalanan dan wisata'),
  ('Film','film','Film dan animasi')
on conflict (slug) do nothing;

-- Grants (Supabase baru tidak memberi akses tabel otomatis; RLS tetap menyaring baris)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.categories, public.tags, public.videos, public.video_tags, public.comments, public.reactions, public.playlists, public.playlist_videos, public.subscriptions to anon;
grant select, insert, update, delete on public.profiles, public.categories, public.tags, public.videos, public.video_tags, public.comments, public.reactions, public.playlists, public.playlist_videos, public.watch_history, public.subscriptions, public.notifications, public.reports, public.admin_logs to authenticated;
