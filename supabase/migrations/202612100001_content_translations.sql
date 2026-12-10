begin;

create table public.project_group_translations (
  project_group_id uuid not null references public.project_groups(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  name text not null default '' check (char_length(name) <= 160),
  short_description text not null default '' check (char_length(short_description) <= 600),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (project_group_id, locale),
  check (status = 'draft' or char_length(trim(name)) between 1 and 160)
);

create table public.project_translations (
  project_id uuid not null references public.projects(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  title text not null default '' check (char_length(title) <= 200),
  short_summary text not null default '' check (char_length(short_summary) <= 1000),
  overview_html text not null default '',
  challenge_html text not null default '',
  what_we_did_html text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (project_id, locale),
  check (status = 'draft' or char_length(trim(title)) between 1 and 200)
);

create table public.news_post_translations (
  news_id uuid not null references public.news_posts(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  title text not null default '' check (char_length(title) <= 200),
  short_summary text not null default '' check (char_length(short_summary) <= 1000),
  body_html text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (news_id, locale),
  check (status = 'draft' or char_length(trim(title)) between 1 and 200)
);

create table public.game_translations (
  game_id uuid not null references public.games(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  title text not null default '' check (char_length(title) <= 200),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (game_id, locale),
  check (status = 'draft' or char_length(trim(title)) between 1 and 200)
);

create table public.tag_translations (
  tag_id uuid not null references public.tags(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  name text not null default '' check (char_length(name) <= 80),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tag_id, locale),
  check (status = 'draft' or char_length(trim(name)) between 1 and 80)
);

create index project_group_translations_locale_status_idx
on public.project_group_translations (locale, status, project_group_id);
create index project_translations_locale_status_idx
on public.project_translations (locale, status, project_id);
create index news_post_translations_locale_status_idx
on public.news_post_translations (locale, status, news_id);
create index game_translations_locale_status_idx
on public.game_translations (locale, status, game_id);
create index tag_translations_locale_status_idx
on public.tag_translations (locale, status, tag_id);

create or replace function private.set_translation_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  elsif new.status = 'draft' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

revoke execute on function private.set_translation_published_at() from public, anon, authenticated;

create trigger project_group_translations_set_updated_at
before update on public.project_group_translations
for each row execute function private.set_updated_at();
create trigger project_group_translations_set_published_at
before insert or update of status on public.project_group_translations
for each row execute function private.set_translation_published_at();

create trigger project_translations_set_updated_at
before update on public.project_translations
for each row execute function private.set_updated_at();
create trigger project_translations_set_published_at
before insert or update of status on public.project_translations
for each row execute function private.set_translation_published_at();

create trigger news_post_translations_set_updated_at
before update on public.news_post_translations
for each row execute function private.set_updated_at();
create trigger news_post_translations_set_published_at
before insert or update of status on public.news_post_translations
for each row execute function private.set_translation_published_at();

create trigger game_translations_set_updated_at
before update on public.game_translations
for each row execute function private.set_updated_at();
create trigger game_translations_set_published_at
before insert or update of status on public.game_translations
for each row execute function private.set_translation_published_at();

create trigger tag_translations_set_updated_at
before update on public.tag_translations
for each row execute function private.set_updated_at();
create trigger tag_translations_set_published_at
before insert or update of status on public.tag_translations
for each row execute function private.set_translation_published_at();

alter table public.project_group_translations enable row level security;
alter table public.project_translations enable row level security;
alter table public.news_post_translations enable row level security;
alter table public.game_translations enable row level security;
alter table public.tag_translations enable row level security;

revoke all on table public.project_group_translations from anon, authenticated;
revoke all on table public.project_translations from anon, authenticated;
revoke all on table public.news_post_translations from anon, authenticated;
revoke all on table public.game_translations from anon, authenticated;
revoke all on table public.tag_translations from anon, authenticated;

grant select on table public.project_group_translations to anon;
grant select on table public.project_translations to anon;
grant select on table public.news_post_translations to anon;
grant select on table public.game_translations to anon;
grant select on table public.tag_translations to anon;

grant select, insert, update, delete on table public.project_group_translations to authenticated;
grant select, insert, update, delete on table public.project_translations to authenticated;
grant select, insert, update, delete on table public.news_post_translations to authenticated;
grant select, insert, update, delete on table public.game_translations to authenticated;
grant select, insert, update, delete on table public.tag_translations to authenticated;

create policy "Admins can manage project group translations"
on public.project_group_translations for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage project translations"
on public.project_translations for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage news post translations"
on public.news_post_translations for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage game translations"
on public.game_translations for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage tag translations"
on public.tag_translations for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Public can read published project group translations"
on public.project_group_translations for select to anon, authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.projects
    join public.project_translations
      on project_translations.project_id = projects.id
     and project_translations.locale = project_group_translations.locale
     and project_translations.status = 'published'
    where projects.project_group_id = project_group_translations.project_group_id
      and projects.status = 'published'
  )
);

create policy "Public can read published project translations"
on public.project_translations for select to anon, authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.projects
    where projects.id = project_translations.project_id
      and projects.status = 'published'
  )
);

create policy "Public can read published news post translations"
on public.news_post_translations for select to anon, authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.news_posts
    where news_posts.id = news_post_translations.news_id
      and news_posts.status = 'published'
  )
);

create policy "Public can read published game translations"
on public.game_translations for select to anon, authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.games
    where games.id = game_translations.game_id
      and games.is_active
  )
);

create policy "Public can read published tag translations"
on public.tag_translations for select to anon, authenticated
using (
  status = 'published'
  and (
    exists (
      select 1
      from public.project_tags
      join public.projects on projects.id = project_tags.project_id
      join public.project_translations
        on project_translations.project_id = projects.id
       and project_translations.locale = tag_translations.locale
       and project_translations.status = 'published'
      where project_tags.tag_id = tag_translations.tag_id
        and projects.status = 'published'
    )
    or exists (
      select 1
      from public.news_tags
      join public.news_posts on news_posts.id = news_tags.news_id
      join public.news_post_translations
        on news_post_translations.news_id = news_posts.id
       and news_post_translations.locale = tag_translations.locale
       and news_post_translations.status = 'published'
      where news_tags.tag_id = tag_translations.tag_id
        and news_posts.status = 'published'
    )
    or exists (
      select 1
      from public.game_tags
      join public.games on games.id = game_tags.game_id
      join public.game_translations
        on game_translations.game_id = games.id
       and game_translations.locale = tag_translations.locale
       and game_translations.status = 'published'
      where game_tags.tag_id = tag_translations.tag_id
        and games.is_active
    )
  )
);

commit;
