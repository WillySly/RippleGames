begin;

create or replace function public.list_website_content_authors()
returns table (
  section_id uuid,
  locale text,
  updated_by_email text,
  published_by_email text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  return query
  select
    localizations.section_id,
    localizations.locale,
    draft_users.email::text,
    publisher_users.email::text
  from public.website_section_localizations as localizations
  left join auth.users as draft_users on draft_users.id = localizations.updated_by
  left join auth.users as publisher_users on publisher_users.id = localizations.published_by;
end;
$$;

revoke all on function public.list_website_content_authors() from public, anon, authenticated;
grant execute on function public.list_website_content_authors() to authenticated;

commit;
