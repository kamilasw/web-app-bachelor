begin;

select plan(10);

select has_table('public'::name, 'clients'::name);
select has_table('public'::name, 'runs'::name);
select has_table('public'::name, 'dashboards'::name);
select has_table('public'::name, 'widgets'::name);
select has_table('public'::name, 'dashboard_widgets'::name);


select ok(
    (select relrowsecurity from pg_class
     where oid = 'public.clients'::regclass),
    'Clients RLS enabled'
);

select ok(
    (select relrowsecurity from pg_class
     where oid = 'public.runs'::regclass),
    'Runs RLS enabled'
);

select ok(
    (select relrowsecurity from pg_class
     where oid = 'public.dashboards'::regclass),
    'Dashboards RLS enabled'
);

select ok(
    (select relrowsecurity from pg_class
     where oid = 'public.widgets'::regclass),
    'Widgets RLS enabled'
);

select ok(
    (select relrowsecurity from pg_class
     where oid = 'public.dashboard_widgets'::regclass),
    'Dashboard widgets RLS enabled'
);

select * from finish();

rollback;