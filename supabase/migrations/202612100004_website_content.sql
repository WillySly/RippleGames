begin;

create table public.website_pages (
  id uuid primary key default gen_random_uuid(),
  page_key text not null unique check (page_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null check (char_length(trim(label)) between 1 and 120),
  path text not null unique check (char_length(trim(path)) between 1 and 300),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.website_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.website_pages(id) on delete cascade,
  section_key text not null check (section_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null check (char_length(trim(label)) between 1 and 160),
  field_definitions jsonb not null default '[]'::jsonb check (jsonb_typeof(field_definitions) = 'array'),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page_id, section_key)
);

create table public.website_section_localizations (
  section_id uuid not null references public.website_sections(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  draft_content jsonb not null default '{}'::jsonb check (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb check (published_content is null or jsonb_typeof(published_content) = 'object'),
  updated_by uuid references auth.users(id) on delete set null,
  published_by uuid references auth.users(id) on delete set null,
  draft_updated_at timestamptz not null default now(),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (section_id, locale)
);

create index website_pages_order_idx
on public.website_pages (sort_order, page_key);
create index website_sections_page_order_idx
on public.website_sections (page_id, sort_order, section_key);
create index website_section_localizations_locale_idx
on public.website_section_localizations (locale, section_id);

create trigger website_pages_set_updated_at
before update on public.website_pages
for each row execute function private.set_updated_at();

create trigger website_sections_set_updated_at
before update on public.website_sections
for each row execute function private.set_updated_at();

create trigger website_section_localizations_set_updated_at
before update on public.website_section_localizations
for each row execute function private.set_updated_at();

alter table public.website_pages enable row level security;
alter table public.website_sections enable row level security;
alter table public.website_section_localizations enable row level security;

revoke all on table public.website_pages from anon, authenticated;
revoke all on table public.website_sections from anon, authenticated;
revoke all on table public.website_section_localizations from anon, authenticated;

grant select, insert, update, delete on table public.website_pages to authenticated;
grant select, insert, update, delete on table public.website_sections to authenticated;
grant select on table public.website_section_localizations to authenticated;

create policy "Admins can read website pages"
on public.website_pages for select to authenticated
using ((select private.is_admin()));

create policy "Owners can create website pages"
on public.website_pages for insert to authenticated
with check ((select private.is_owner()));
create policy "Owners can update website pages"
on public.website_pages for update to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));
create policy "Owners can delete website pages"
on public.website_pages for delete to authenticated
using ((select private.is_owner()));

create policy "Admins can read website sections"
on public.website_sections for select to authenticated
using ((select private.is_admin()));

create policy "Owners can create website sections"
on public.website_sections for insert to authenticated
with check ((select private.is_owner()));
create policy "Owners can update website sections"
on public.website_sections for update to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));
create policy "Owners can delete website sections"
on public.website_sections for delete to authenticated
using ((select private.is_owner()));

create policy "Admins can read website section localizations"
on public.website_section_localizations for select to authenticated
using ((select private.is_admin()));

create or replace function public.save_website_section_draft(
  target_section_id uuid,
  target_locale text,
  target_content jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  locale_value text := lower(trim(target_locale));
begin
  if not private.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if locale_value is null or locale_value !~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$' then
    raise exception 'Invalid locale.' using errcode = '22023';
  end if;
  if target_content is null or jsonb_typeof(target_content) <> 'object' then
    raise exception 'Website section content must be a JSON object.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.website_sections where id = target_section_id) then
    raise exception 'Website section not found.' using errcode = 'P0002';
  end if;

  insert into public.website_section_localizations (
    section_id,
    locale,
    draft_content,
    updated_by,
    draft_updated_at
  ) values (
    target_section_id,
    locale_value,
    target_content,
    auth.uid(),
    now()
  )
  on conflict (section_id, locale) do update
  set draft_content = excluded.draft_content,
      updated_by = excluded.updated_by,
      draft_updated_at = excluded.draft_updated_at;
end;
$$;

create or replace function public.publish_website_section(
  target_section_id uuid,
  target_locale text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected_rows integer;
  locale_value text := lower(trim(target_locale));
begin
  if not private.can_publish() then
    raise exception 'Publisher or Owner access is required.' using errcode = '42501';
  end if;
  if locale_value is null or locale_value !~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$' then
    raise exception 'Invalid locale.' using errcode = '22023';
  end if;

  update public.website_section_localizations
  set published_content = draft_content,
      published_by = auth.uid(),
      published_at = now()
  where section_id = target_section_id
    and locale = locale_value;

  get diagnostics affected_rows = row_count;
  if affected_rows = 0 then
    raise exception 'Save a draft before publishing this section.' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.unpublish_website_section(
  target_section_id uuid,
  target_locale text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected_rows integer;
  locale_value text := lower(trim(target_locale));
begin
  if not private.can_publish() then
    raise exception 'Publisher or Owner access is required.' using errcode = '42501';
  end if;
  if locale_value is null or locale_value !~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$' then
    raise exception 'Invalid locale.' using errcode = '22023';
  end if;

  update public.website_section_localizations
  set published_content = null,
      published_by = null,
      published_at = null
  where section_id = target_section_id
    and locale = locale_value;

  get diagnostics affected_rows = row_count;
  if affected_rows = 0 then
    raise exception 'Website section translation not found.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.save_website_section_draft(uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.publish_website_section(uuid, text) from public, anon, authenticated;
revoke all on function public.unpublish_website_section(uuid, text) from public, anon, authenticated;
grant execute on function public.save_website_section_draft(uuid, text, jsonb) to authenticated;
grant execute on function public.publish_website_section(uuid, text) to authenticated;
grant execute on function public.unpublish_website_section(uuid, text) to authenticated;

commit;
