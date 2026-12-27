-- Bản nâng cấp quản trị/CMS v2. Chạy SAU schema.sql và seed.sql trong Supabase.
-- Không dùng service_role trên trình duyệt. Kiểm thử RLS với hai người dùng thật trước khi mở dữ liệu thật.
begin;
alter table public.articles add column if not exists seo_title text not null default '' check(char_length(seo_title)<=160);
alter table public.articles add column if not exists seo_description text not null default '' check(char_length(seo_description)<=260);
alter table public.articles add column if not exists image_alt text not null default '' check(char_length(image_alt)<=180);
alter table public.articles add column if not exists author text not null default '3D THỦY LỢI' check(char_length(author)<=100);
alter table public.articles add column if not exists published_at timestamptz;
alter table public.articles add column if not exists updated_at timestamptz not null default now();
update public.articles set published_at=created_at where published and published_at is null;
create or replace function public.set_article_timestamps() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at=now();
 if new.published and new.published_at is null then new.published_at=now(); end if;
 return new;
end $$;
drop trigger if exists article_timestamps on public.articles;
create trigger article_timestamps before insert or update on public.articles for each row execute function public.set_article_timestamps();
-- Update only the visible display name, NOT role.
grant update(display_name) on public.profiles to authenticated;
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
-- Customer requests are visible only to their owner (or admin).
alter table public.leads add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.leads add column if not exists response_note text not null default '' check(char_length(response_note)<=2000);
alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check check(status in ('new','processing','responded','closed'));
create index if not exists leads_user_created_idx on public.leads(user_id,created_at desc);
grant insert(user_id) on public.leads to anon,authenticated;
grant update(response_note) on public.leads to authenticated;
drop policy if exists leads_insert on public.leads;
drop policy if exists leads_insert_customer on public.leads;
create policy leads_insert_customer on public.leads for insert to authenticated with check(status='new' and response_note='' and user_id=(select auth.uid()));
drop policy if exists leads_insert_guest_contact on public.leads;
create policy leads_insert_guest_contact on public.leads for insert to anon with check(status='new' and response_note='' and user_id is null and kind='lien-he');
drop policy if exists leads_read on public.leads;
drop policy if exists leads_owner_or_admin_read on public.leads;
create policy leads_owner_or_admin_read on public.leads for select to authenticated using(user_id=(select auth.uid()) or (select public.my_role())='admin');
-- Existing leads_update policy remains admin only. Editors cannot view customer requests or orders.
-- Article cover images are for PUBLIC marketing only; never upload confidential customer drawings here.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('article-media','article-media',true,5242880,array['image/png','image/jpeg','image/webp','image/avif','image/gif']) on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists article_media_upload on storage.objects;
create policy article_media_upload on storage.objects for insert to authenticated with check(bucket_id='article-media' and (select public.my_role()) in ('admin','editor'));
drop policy if exists article_media_editor_read on storage.objects;
create policy article_media_editor_read on storage.objects for select to authenticated using(bucket_id='article-media' and (select public.my_role()) in ('admin','editor'));
-- Only admins may view contact details of customers who placed an order.
create or replace function public.admin_order_contacts() returns table(user_id uuid, display_name text, email text)
language plpgsql security definer set search_path='' as $$
begin
 if (select public.my_role()) is distinct from 'admin' then raise exception 'Not authorized'; end if;
 return query select u.id,coalesce(p.display_name,''),u.email::text
 from auth.users u left join public.profiles p on p.id=u.id
 where exists(select 1 from public.orders o where o.user_id=u.id);
end $$;
revoke all on function public.admin_order_contacts() from public,anon;
grant execute on function public.admin_order_contacts() to authenticated;
commit;
