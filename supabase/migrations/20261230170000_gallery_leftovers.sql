-- Fichiers de la galerie que plus aucun média n'utilise : envoi abandonné, compte supprimé, suppression qui a
-- échoué. La base ne peut pas supprimer un fichier elle-même : le back office le fait avec cette liste

create function public.list_gallery_leftovers()
    returns table
            (
                bucket text,
                path   text
            )
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('gallery');

    return query
        select o.bucket_id, o.name
        from storage.objects o
        where o.bucket_id in ('gallery-pending', 'gallery')
          -- Laisse le temps à un envoi ou à une validation en cours de se terminer
          and o.updated_at < now() - interval '1 hour'
          and not exists (select 1
                          from public.gallery_items i
                          where i.file_path = o.name
                            and i.status <> 'refused')
        limit 100;
end;
$$;

revoke execute on function public.list_gallery_leftovers() from public, anon;
grant execute on function public.list_gallery_leftovers() to authenticated;
