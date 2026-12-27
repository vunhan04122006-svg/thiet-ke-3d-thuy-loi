-- After schema.sql, seed.sql and upgrade-v2.sql. Back up before running.
-- Public images use article-media; paid models remain exclusively in paid-files.
begin;
-- Replace only the original combined price/file check; do not alter other checks.
do $$
declare c record;
begin
 for c in select conname from pg_constraint
 where conrelid='public.products'::regclass and contype='c'
 and pg_get_constraintdef(oid) ilike '%price%' and pg_get_constraintdef(oid) ilike '%file%'
 loop execute format('alter table public.products drop constraint %I',c.conname); end loop;
end $$;
alter table public.products add constraint products_delivery_check check(
 (price>0 and file='') or
 (price=0 and (
 file ~ '^downloads/[a-z0-9-]+\.(zip|stl|obj|glb)$' or
 file ~ '^free-files/[a-z0-9-]+/[a-z0-9-]+\.(zip|stl|obj|glb)$' or
 (not active and file='')
 )));
-- Free files are intentionally PUBLIC. Do not upload confidential or paid files here.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('free-files','free-files',true,52428800,array['application/octet-stream','application/zip','model/stl','model/obj','model/gltf-binary'])
on conflict(id) do update set public=true,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists free_files_editor_upload on storage.objects;
create policy free_files_editor_upload on storage.objects for insert to authenticated
with check(bucket_id='free-files' and (select public.my_role()) in ('admin','editor') and name ~ '^[a-z0-9-]+/[a-z0-9-]+\.(zip|stl|obj|glb)$');
drop policy if exists free_files_editor_read on storage.objects;
create policy free_files_editor_read on storage.objects for select to authenticated
using(bucket_id='free-files' and (select public.my_role()) in ('admin','editor'));
-- Prevent newly activated paid listings without a private-file mapping.
-- The mapping is only editable by administrators under existing RLS.
create or replace function public.require_paid_delivery() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if NEW.active and NEW.price>0 and not exists(select 1 from public.product_files f where f.product_id=NEW.id) then
  raise exception 'Attach a private model file before publishing';
 end if;
 return NEW;
end $$;
drop trigger if exists required_paid_delivery on public.products;
create trigger required_paid_delivery before insert or update of active,price on public.products for each row execute function public.require_paid_delivery();
revoke all on function public.require_paid_delivery() from public,anon,authenticated;
commit;
