create schema if not exists private;

-- auth.user/client 
create function private.handle_new_client()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.clients (client_id, name)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'name', '')
    );

    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function private.handle_new_client();

revoke all on schema private from public, anon, authenticated;


insert into public.clients (client_id, name)
select
    id,
    coalesce(raw_user_meta_data ->> 'name', '')
from auth.users
on conflict (client_id) do nothing;

-- row lvl security
revoke all on
    public.clients,
    public.runs,
    public.dashboards,
    public.widgets,
    public.dashboard_widgets
from public, anon, authenticated;

grant select on public.clients to authenticated;
grant update (name) on public.clients to authenticated;
grant select on public.runs to authenticated;
grant select, insert, update, delete on
    public.dashboards,
    public.widgets,
    public.dashboard_widgets
to authenticated;

create policy "Read own profile"
on public.clients
for select
to authenticated
using (client_id = (select auth.uid()));

create policy "Update own profile"
on public.clients
for update
to authenticated
using (client_id = (select auth.uid()))
with check (client_id = (select auth.uid()));

create policy "Read own runs"
on public.runs
for select
to authenticated
using (client_id = (select auth.uid()));

create policy "Manage own dashboards"
on public.dashboards
for all
to authenticated
using (client_id = (select auth.uid()))
with check (client_id = (select auth.uid()));

create policy "Manage own widgets"
on public.widgets
for all
to authenticated
using (client_id = (select auth.uid()))
with check (client_id = (select auth.uid()));

create policy "Manage own dashboard widgets"
on public.dashboard_widgets
for all
to authenticated
using (
    exists (
        select 1
        from public.dashboards d
        where d.dashboard_id = dashboard_widgets.dashboard_id
          and d.client_id = (select auth.uid())
    )
    and exists (
        select 1
        from public.widgets w
        where w.widget_id = dashboard_widgets.widget_id
          and w.client_id = (select auth.uid())
    )
)
with check (
    exists (
        select 1
        from public.dashboards d
        where d.dashboard_id = dashboard_widgets.dashboard_id
          and d.client_id = (select auth.uid())
    )
    and exists (
        select 1
        from public.widgets w
        where w.widget_id = dashboard_widgets.widget_id
          and w.client_id = (select auth.uid())
    )
);

-- dashbord timestamp automated
create function private.update_dashboard_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_date = now();
    return new;
end;
$$;

create trigger on_dashboard_updated
before update on public.dashboards
for each row
execute function private.update_dashboard_timestamp();