begin;

update public.website_sections as sections
set field_definitions = jsonb_set(sections.field_definitions, '{0,translationKey}', '"home.featuredTitle"'::jsonb)
from public.website_pages as pages
where pages.id = sections.page_id
  and pages.page_key = 'home'
  and sections.section_key = 'featured-game';

update public.website_sections as sections
set field_definitions = jsonb_set(
  jsonb_set(sections.field_definitions, '{1,translationKey}', '"home.mariaName"'::jsonb),
  '{3,translationKey}',
  '"home.ziziName"'::jsonb
)
from public.website_pages as pages
where pages.id = sections.page_id
  and pages.page_key = 'home'
  and sections.section_key = 'team';

create or replace function public.get_published_website_content(requested_locale text default 'en')
returns table (
  page_key text,
  section_key text,
  resolved_locale text,
  field_definitions jsonb,
  content jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with locale_input as (
    select case
      when lower(trim(requested_locale)) ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'
        then lower(trim(requested_locale))
      else 'en'
    end as locale
  )
  select
    pages.page_key,
    sections.section_key,
    coalesce(requested.locale, english.locale) as resolved_locale,
    sections.field_definitions,
    coalesce(requested.published_content, english.published_content) as content
  from public.website_pages as pages
  join public.website_sections as sections
    on sections.page_id = pages.id
   and sections.is_active
  cross join locale_input
  left join public.website_section_localizations as requested
    on requested.section_id = sections.id
   and requested.locale = locale_input.locale
   and requested.published_content is not null
  left join public.website_section_localizations as english
    on english.section_id = sections.id
   and english.locale = 'en'
   and english.published_content is not null
  where pages.is_active
    and coalesce(requested.published_content, english.published_content) is not null
  order by pages.sort_order, sections.sort_order, sections.section_key;
$$;

revoke all on function public.get_published_website_content(text) from public, anon, authenticated;
grant execute on function public.get_published_website_content(text) to anon, authenticated;

commit;
