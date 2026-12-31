-- Inscriptions aux événements, réservées aux membres. La liste d'attente n'est pas une colonne : elle commence
-- après le nombre de places, dans l'ordre d'arrivée, et avance donc seule quand quelqu'un se désinscrit.

create table public.event_registrations
(
    event_id   uuid        not null references public.events (id) on delete cascade,
    user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
    arrival    bigint      not null generated always as identity,
    created_at timestamptz not null default now(),
    primary key (event_id, user_id)
);

create index event_registrations_user_id_idx on public.event_registrations (user_id);

alter table public.event_registrations
    enable row level security;

create policy "members read their registrations" on public.event_registrations
    for select to authenticated
    using (user_id = (select auth.uid()));

create policy "members register for upcoming events" on public.event_registrations
    for insert to authenticated
    with check (user_id = (select auth.uid())
        and exists (select 1
                    from public.events e
                    where e.id = event_id
                      and e.published
                      and not e.cancelled
                      and e.starts_at > now()));

create policy "members cancel their registrations" on public.event_registrations
    for delete to authenticated
    using (user_id = (select auth.uid()));

revoke all on table public.event_registrations from anon, authenticated;
grant select, insert (event_id), delete on table public.event_registrations to authenticated;

-- Colonne calculée de l'API : select=*,registered_count. Visible de tous, contrairement aux pseudos.
create function public.registered_count(event public.events)
    returns integer
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select count(*)::integer
from public.event_registrations r
where r.event_id = event.id
$$;

revoke execute on function public.registered_count(public.events) from public;
grant execute on function public.registered_count(public.events) to anon, authenticated;

-- Les inscrits d'un événement, dans l'ordre d'arrivée. security definer : avec la RLS, un membre ne lit que son
-- profil. Il n'obtient ici que le pseudo et le numéro des autres ; leur identifiant est réservé aux organisateurs.
create function public.list_event_members(of_event uuid)
    returns table
            (
                username  text,
                tag       smallint,
                waiting   boolean,
                mine      boolean,
                member_id uuid
            )
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select p.username,
       p.tag,
       coalesce(row_number() over (order by r.arrival) > e.seats, false),
       r.user_id = auth.uid(),
       case when public.has_permission('events') then r.user_id end
from public.event_registrations r
         join public.events e on e.id = r.event_id
         join public.profiles p on p.id = r.user_id
where r.event_id = of_event
  and (e.published or public.has_permission('events'))
order by r.arrival
$$;

revoke execute on function public.list_event_members(uuid) from public, anon;
grant execute on function public.list_event_members(uuid) to authenticated;

create function public.remove_event_member(from_event uuid, member_id uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('events');

    delete from public.event_registrations r where r.event_id = from_event and r.user_id = member_id;

    if found then
        perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title, 'Un inscrit retiré')
        from public.events e
        where e.id = from_event;
    end if;
end;
$$;

revoke execute on function public.remove_event_member(uuid, uuid) from public, anon;
grant execute on function public.remove_event_member(uuid, uuid) to authenticated;
