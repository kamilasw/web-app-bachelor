
begin;

select plan(2);

insert into auth.users (id, email, raw_user_meta_data)
values (
    '00000000-0000-4000-8000-000000000101',
    'auth-test@example.com',
    '{"name": "Test User"}'
);

select ok(
    exists (
        select 1 from public.clients
        where client_id = '00000000-0000-4000-8000-000000000101'
    ),
    'Client profile created'
);

select is(
    (select name from public.clients
     where client_id = '00000000-0000-4000-8000-000000000101'),
    'Test User',
    'Client name matches'
);

select * from finish();

rollback;
