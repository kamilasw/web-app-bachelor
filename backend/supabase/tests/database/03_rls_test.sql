
begin;

select plan(4);

insert into auth.users (id, email)
values
    ('00000000-0000-4000-8000-000000000201', 'rls-a@example.com'),
    ('00000000-0000-4000-8000-000000000202', 'rls-b@example.com');

insert into public.dashboards
    (client_id, name, grid_width, grid_height)
values
    ('00000000-0000-4000-8000-000000000201', 'Dashboard A', 12, 8),
    ('00000000-0000-4000-8000-000000000202', 'Dashboard B', 12, 8);

set local role authenticated;
set local request.jwt.claim.sub =
    '00000000-0000-4000-8000-000000000201';

select results_eq(
    'select name from public.dashboards',
    array['Dashboard A'],
    'User sees only their dashboard'
);

select lives_ok(
    $$insert into public.dashboards
        (client_id, name, grid_width, grid_height)
      values
        ('00000000-0000-4000-8000-000000000201', 'New Dashboard', 12, 8)$$,
    'User can create own dashboard'
);

select is_empty(
    $$update public.dashboards
      set name = 'Modified'
      where client_id = '00000000-0000-4000-8000-000000000202'
      returning dashboard_id$$,
    'User cannot update another dashboard'
);

select throws_ok(
    $$insert into public.dashboards
        (client_id, name, grid_width, grid_height)
      values
        ('00000000-0000-4000-8000-000000000202', 'Invalid', 12, 8)$$,
    '42501',
    null,
    'User cannot create dashboard for another client'
);

select * from finish();

rollback;
