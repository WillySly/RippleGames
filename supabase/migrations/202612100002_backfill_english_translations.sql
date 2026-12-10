begin;

insert into public.project_group_translations (
  project_group_id,
  locale,
  name,
  short_description,
  status,
  published_at,
  created_at,
  updated_at
)
select
  id,
  'en',
  name,
  short_description,
  'published',
  created_at,
  created_at,
  updated_at
from public.project_groups
on conflict (project_group_id, locale) do nothing;

insert into public.project_translations (
  project_id,
  locale,
  title,
  short_summary,
  overview_html,
  challenge_html,
  what_we_did_html,
  status,
  published_at,
  created_at,
  updated_at
)
select
  id,
  'en',
  title,
  short_summary,
  overview_html,
  challenge_html,
  what_we_did_html,
  status,
  published_at,
  created_at,
  updated_at
from public.projects
on conflict (project_id, locale) do nothing;

insert into public.news_post_translations (
  news_id,
  locale,
  title,
  short_summary,
  body_html,
  status,
  published_at,
  created_at,
  updated_at
)
select
  id,
  'en',
  title,
  short_summary,
  body_html,
  status,
  published_at,
  created_at,
  updated_at
from public.news_posts
on conflict (news_id, locale) do nothing;

insert into public.game_translations (
  game_id,
  locale,
  title,
  status,
  published_at,
  created_at,
  updated_at
)
select
  id,
  'en',
  title,
  case when is_active then 'published' else 'draft' end,
  case when is_active then created_at else null end,
  created_at,
  updated_at
from public.games
on conflict (game_id, locale) do nothing;

insert into public.tag_translations (
  tag_id,
  locale,
  name,
  status,
  published_at,
  created_at,
  updated_at
)
select
  id,
  'en',
  name,
  'published',
  created_at,
  created_at,
  created_at
from public.tags
on conflict (tag_id, locale) do nothing;

commit;
