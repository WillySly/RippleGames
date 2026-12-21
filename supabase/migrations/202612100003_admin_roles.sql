begin;

alter table public.admin_users
add column role text not null default 'owner';

alter table public.admin_users
add constraint admin_users_role_check
check (role in ('owner', 'publisher', 'editor'));

alter table public.admin_users
alter column role set default 'editor';

create or replace function private.admin_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.admin_users
  where user_id = (select auth.uid());
$$;

create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.admin_role()) = 'owner', false);
$$;

create or replace function private.can_publish()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.admin_role()) in ('owner', 'publisher'), false);
$$;

revoke execute on function private.admin_role() from public, anon;
revoke execute on function private.is_owner() from public, anon;
revoke execute on function private.can_publish() from public, anon;
grant execute on function private.admin_role() to authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.can_publish() to authenticated;

create or replace function private.enforce_content_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_role_value text;
begin
  if (select auth.uid()) is null then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  admin_role_value := private.admin_role();
  if admin_role_value is null then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if admin_role_value in ('owner', 'publisher') then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    raise exception 'Editors cannot delete content.' using errcode = '42501';
  end if;

  if tg_table_name in (
    'project_group_translations',
    'project_translations',
    'news_post_translations',
    'game_translations',
    'tag_translations'
  ) and new.status <> 'draft' then
    raise exception 'Editors can only save Draft translations.' using errcode = '42501';
  end if;

  if tg_table_name in ('projects', 'news_posts') and new.status = 'published' then
    if tg_op = 'INSERT' then
      raise exception 'Editors cannot publish content.' using errcode = '42501';
    elsif old.status <> 'published' then
      raise exception 'Editors cannot publish content.' using errcode = '42501';
    end if;
  end if;

  if tg_table_name = 'games' and new.is_active then
    if tg_op = 'INSERT' then
      raise exception 'Editors cannot activate Games.' using errcode = '42501';
    elsif not old.is_active then
      raise exception 'Editors cannot activate Games.' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function private.enforce_content_role() from public, anon, authenticated;

create trigger project_groups_enforce_content_role
before insert or update or delete on public.project_groups
for each row execute function private.enforce_content_role();
create trigger projects_enforce_content_role
before insert or update or delete on public.projects
for each row execute function private.enforce_content_role();
create trigger news_posts_enforce_content_role
before insert or update or delete on public.news_posts
for each row execute function private.enforce_content_role();
create trigger games_enforce_content_role
before insert or update or delete on public.games
for each row execute function private.enforce_content_role();
create trigger tags_enforce_content_role
before insert or update or delete on public.tags
for each row execute function private.enforce_content_role();
create trigger project_group_translations_enforce_content_role
before insert or update or delete on public.project_group_translations
for each row execute function private.enforce_content_role();
create trigger project_translations_enforce_content_role
before insert or update or delete on public.project_translations
for each row execute function private.enforce_content_role();
create trigger news_post_translations_enforce_content_role
before insert or update or delete on public.news_post_translations
for each row execute function private.enforce_content_role();
create trigger game_translations_enforce_content_role
before insert or update or delete on public.game_translations
for each row execute function private.enforce_content_role();
create trigger tag_translations_enforce_content_role
before insert or update or delete on public.tag_translations
for each row execute function private.enforce_content_role();

create or replace function public.list_admin_users()
returns table (user_id uuid, email text, role text, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_owner() then
    raise exception 'Only Owners can manage the team.' using errcode = '42501';
  end if;
  return query
  select admins.user_id, users.email::text, admins.role, admins.created_at
  from public.admin_users as admins
  join auth.users as users on users.id = admins.user_id
  order by lower(users.email);
end;
$$;

create or replace function public.grant_admin_user(target_email text, target_role text default 'editor')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  existing_role text;
begin
  if not private.is_owner() then
    raise exception 'Only Owners can manage the team.' using errcode = '42501';
  end if;
  lock table public.admin_users in share row exclusive mode;
  if target_role is null or target_role not in ('owner', 'publisher', 'editor') then
    raise exception 'Invalid administrator role.' using errcode = '22023';
  end if;
  if nullif(trim(target_email), '') is null then
    raise exception 'An email address is required.' using errcode = '22023';
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;
  if target_user_id is null then
    raise exception 'Create this user in Supabase Authentication first.' using errcode = 'P0002';
  end if;

  select role into existing_role from public.admin_users where user_id = target_user_id;
  if existing_role = 'owner' and target_role <> 'owner'
    and (select count(*) from public.admin_users where role = 'owner') <= 1 then
    raise exception 'The last Owner cannot be demoted.' using errcode = '23514';
  end if;

  insert into public.admin_users (user_id, role)
  values (target_user_id, target_role)
  on conflict (user_id) do update set role = excluded.role;
end;
$$;

create or replace function public.set_admin_user_role(target_user_id uuid, target_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_role text;
begin
  if not private.is_owner() then
    raise exception 'Only Owners can manage the team.' using errcode = '42501';
  end if;
  lock table public.admin_users in share row exclusive mode;
  if target_role is null or target_role not in ('owner', 'publisher', 'editor') then
    raise exception 'Invalid administrator role.' using errcode = '22023';
  end if;

  select role into existing_role from public.admin_users where user_id = target_user_id;
  if existing_role is null then
    raise exception 'Administrator not found.' using errcode = 'P0002';
  end if;
  if existing_role = 'owner' and target_role <> 'owner'
    and (select count(*) from public.admin_users where role = 'owner') <= 1 then
    raise exception 'The last Owner cannot be demoted.' using errcode = '23514';
  end if;

  update public.admin_users set role = target_role where user_id = target_user_id;
end;
$$;

create or replace function public.remove_admin_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_role text;
begin
  if not private.is_owner() then
    raise exception 'Only Owners can manage the team.' using errcode = '42501';
  end if;
  lock table public.admin_users in share row exclusive mode;

  select role into existing_role from public.admin_users where user_id = target_user_id;
  if existing_role is null then
    raise exception 'Administrator not found.' using errcode = 'P0002';
  end if;
  if existing_role = 'owner'
    and (select count(*) from public.admin_users where role = 'owner') <= 1 then
    raise exception 'The last Owner cannot be removed.' using errcode = '23514';
  end if;

  delete from public.admin_users where user_id = target_user_id;
end;
$$;

revoke all on function public.list_admin_users() from public, anon, authenticated;
revoke all on function public.grant_admin_user(text, text) from public, anon, authenticated;
revoke all on function public.set_admin_user_role(uuid, text) from public, anon, authenticated;
revoke all on function public.remove_admin_user(uuid) from public, anon, authenticated;
grant execute on function public.list_admin_users() to authenticated;
grant execute on function public.grant_admin_user(text, text) to authenticated;
grant execute on function public.set_admin_user_role(uuid, text) to authenticated;
grant execute on function public.remove_admin_user(uuid) to authenticated;

commit;
