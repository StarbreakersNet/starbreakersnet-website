-- La même règle que delete_own_account, à connaître avant : le site supprime d'abord les fichiers du membre, ce
-- que la base ne peut pas faire, et ne doit pas y toucher si le compte reste

create function public.can_delete_own_account()
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select auth.uid() is not null
           and (not exists (select 1
                            from public.user_roles ur
                                     join public.roles r on r.id = ur.role_id
                            where ur.user_id = auth.uid()
                              and r.full_access)
        or exists (select 1
                   from public.user_roles ur
                            join public.roles r on r.id = ur.role_id
                   where ur.user_id <> auth.uid()
                     and r.full_access))
$$;

revoke execute on function public.can_delete_own_account() from public, anon;
grant execute on function public.can_delete_own_account() to authenticated;
