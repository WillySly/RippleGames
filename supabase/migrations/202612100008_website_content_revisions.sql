begin;

create table public.website_section_revisions (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.website_sections(id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz not null default now()
);

create index website_section_revisions_history_idx
on public.website_section_revisions (section_id, locale, published_at desc);

alter table public.website_section_revisions enable row level security;
revoke all on table public.website_section_revisions from anon, authenticated;
grant select on table public.website_section_revisions to authenticated;

create policy "Admins can read website content revisions"
on public.website_section_revisions for select to authenticated
using ((select private.is_admin()));

insert into public.website_section_revisions (
  section_id,
  locale,
  content,
  published_by,
  published_at
)
select
  section_id,
  locale,
  published_content,
  published_by,
  coalesce(published_at, now())
from public.website_section_localizations
where published_content is not null;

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
  locale_value text := lower(trim(target_locale));
  published_content_value jsonb;
  published_at_value timestamptz := now();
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
      published_at = published_at_value
  where section_id = target_section_id
    and locale = locale_value
  returning published_content into published_content_value;

  if not found then
    raise exception 'Save a draft before publishing this section.' using errcode = 'P0002';
  end if;

  insert into public.website_section_revisions (
    section_id,
    locale,
    content,
    published_by,
    published_at
  ) values (
    target_section_id,
    locale_value,
    published_content_value,
    auth.uid(),
    published_at_value
  );
end;
$$;

create or replace function public.list_website_section_revisions(
  target_section_id uuid,
  target_locale text
)
returns table (
  id uuid,
  content jsonb,
  published_at timestamptz,
  published_by uuid,
  published_by_email text
)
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
  return query
  select
    revisions.id,
    revisions.content,
    revisions.published_at,
    revisions.published_by,
    users.email::text
  from public.website_section_revisions as revisions
  left join auth.users as users on users.id = revisions.published_by
  where revisions.section_id = target_section_id
    and revisions.locale = locale_value
  order by revisions.published_at desc;
end;
$$;

create or replace function public.restore_website_section_revision_to_draft(
  target_revision_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision_row public.website_section_revisions%rowtype;
begin
  if not private.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  select * into revision_row
  from public.website_section_revisions
  where id = target_revision_id;
  if not found then
    raise exception 'Website content revision not found.' using errcode = 'P0002';
  end if;

  insert into public.website_section_localizations (
    section_id,
    locale,
    draft_content,
    updated_by,
    draft_updated_at
  ) values (
    revision_row.section_id,
    revision_row.locale,
    revision_row.content,
    auth.uid(),
    now()
  )
  on conflict (section_id, locale) do update
  set draft_content = excluded.draft_content,
      updated_by = excluded.updated_by,
      draft_updated_at = excluded.draft_updated_at;
end;
$$;

create or replace function public.get_website_content_preview(
  requested_locale text default 'en',
  preview_section_id uuid default null
)
returns table (
  page_key text,
  section_key text,
  resolved_locale text,
  field_definitions jsonb,
  content jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  locale_value text := case
    when lower(trim(requested_locale)) ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'
      then lower(trim(requested_locale))
    else 'en'
  end;
begin
  if not private.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  return query
  select
    pages.page_key,
    sections.section_key,
    case when requested.section_id is not null then locale_value else 'en' end,
    sections.field_definitions,
    coalesce(english.published_content, '{}'::jsonb)
      || coalesce(requested.published_content, '{}'::jsonb)
      || case
        when sections.id = preview_section_id then coalesce(requested.draft_content, '{}'::jsonb)
        else '{}'::jsonb
      end
  from public.website_pages as pages
  join public.website_sections as sections
    on sections.page_id = pages.id
   and sections.is_active
  left join public.website_section_localizations as requested
    on requested.section_id = sections.id
   and requested.locale = locale_value
  left join public.website_section_localizations as english
    on english.section_id = sections.id
   and english.locale = 'en'
  where pages.is_active
  order by pages.sort_order, sections.sort_order, sections.section_key;
end;
$$;

revoke all on function public.list_website_section_revisions(uuid, text) from public, anon, authenticated;
revoke all on function public.restore_website_section_revision_to_draft(uuid) from public, anon, authenticated;
revoke all on function public.get_website_content_preview(text, uuid) from public, anon, authenticated;
grant execute on function public.list_website_section_revisions(uuid, text) to authenticated;
grant execute on function public.restore_website_section_revision_to_draft(uuid) to authenticated;
grant execute on function public.get_website_content_preview(text, uuid) to authenticated;

commit;
