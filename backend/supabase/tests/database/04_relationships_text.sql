
begin;

select plan(4);

insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000301', 'rel-a@example.com'),
    ('00000000-0000-4000-8000-000000000302', 'rel-b@example.com');

insert into public.runs (run_id, client_id, algorithm, name)
values
    ('00000000-0000-4000-8000-000000000311',
     '00000000-0000-4000-8000-000000000301', 'dbscan', 'Run A'),
    ('00000000-0000-4000-8000-000000000312',
     '00000000-0000-4000-8000-000000000302', 'kmeans', 'Run B');

select throws_ok(
    $$insert into public.widgets (client_id, run_id, name, type)
      values (
        '00000000-0000-4000-8000-000000000301',
        '00000000-0000-4000-8000-000000000312',
        'Invalid Widget', 'scatter'
      )$$,
    '23503',
    null,
    'Widget cannot reference another client run'
);

insert into public.dashboards
    (dashboard_id, client_id, name, grid_width, grid_height)
values (
    '00000000-0000-4000-8000-000000000321',
    '00000000-0000-4000-8000-000000000301',
    'Test Dashboard', 12, 8
);

insert into public.widgets
    (widget_id, client_id, run_id, name, type)
values (
    '00000000-0000-4000-8000-000000000331',
    '00000000-0000-4000-8000-000000000301',
    '00000000-0000-4000-8000-000000000311',
    'Test Widget', 'scatter'
);

insert into public.dashboard_widgets
    (dashboard_id, widget_id, grid_x, grid_y)
values (
    '00000000-0000-4000-8000-000000000321',
    '00000000-0000-4000-8000-000000000331',
    0, 0
);

select is(
    (select count(*) from public.dashboard_widgets),
    1::bigint,
    'Widget linked to dashboard'
);

update public.dashboards
set updated_date = '2000-01-01'
where dashboard_id = '00000000-0000-4000-8000-000000000321';

select is(
    (select updated_date from public.dashboards
     where dashboard_id = '00000000-0000-4000-8000-000000000321'),
    now(),
    'Dashboard timestamp updated automatically'
);

delete from public.runs
where run_id = '00000000-0000-4000-8000-000000000311';

select is(
    (select count(*) from public.dashboard_widgets),
    0::bigint,
    'Deleting run removes dependent widget placement'
);

select * from finish();

rollback;
