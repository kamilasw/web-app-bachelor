alter table public.clients
    alter column name drop default;

alter table public.clients
    add constraint clients_name_valid
    check (
        char_length(name) between 1 and 100
        and name ~ '[^[:space:]]'
    );