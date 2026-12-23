begin;

do $$
declare
  previous_brand text := concat('RIPPLE', chr(32), 'GAMES');
begin
  update public.website_section_localizations as localizations
  set draft_content = case
        when localizations.draft_content ->> 'brandTitle' = previous_brand
          then jsonb_set(localizations.draft_content, '{brandTitle}', to_jsonb('RIPPLEGAMES'::text))
        else localizations.draft_content
      end,
      published_content = case
        when localizations.published_content ->> 'brandTitle' = previous_brand
          then jsonb_set(localizations.published_content, '{brandTitle}', to_jsonb('RIPPLEGAMES'::text))
        else localizations.published_content
      end
  from public.website_sections as sections
  join public.website_pages as pages on pages.id = sections.page_id
  where localizations.section_id = sections.id
    and pages.page_key = 'home'
    and sections.section_key = 'brand-contact'
    and (
      localizations.draft_content ->> 'brandTitle' = previous_brand
      or localizations.published_content ->> 'brandTitle' = previous_brand
    );

  update public.website_section_revisions as revisions
  set content = jsonb_set(revisions.content, '{brandTitle}', to_jsonb('RIPPLEGAMES'::text))
  from public.website_sections as sections
  join public.website_pages as pages on pages.id = sections.page_id
  where revisions.section_id = sections.id
    and pages.page_key = 'home'
    and sections.section_key = 'brand-contact'
    and revisions.content ->> 'brandTitle' = previous_brand;
end;
$$;

commit;
