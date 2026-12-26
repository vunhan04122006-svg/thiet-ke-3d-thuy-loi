-- Run once in a NEW Supabase project (SQL Editor). No secret keys in frontend.
-- Set the first admin manually in the SQL editor after signup (see README).
begin;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=80),
 role text not null default 'member' check (role in ('member','editor','admin')),
 created_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id,display_name) values(new.id,left(coalesce(new.raw_user_meta_data->>'display_name',''),80));
 return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles(id,display_name) select id,left(coalesce(raw_user_meta_data->>'display_name',''),80) from auth.users on conflict do nothing;
create function public.my_role() returns text language sql stable security definer set search_path = '' as $$
 select coalesce((select role from public.profiles where id=(select auth.uid())),'guest')
$$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
revoke all on function public.my_role() from public;
grant execute on function public.my_role() to authenticated,anon;

create table public.products (
 id text primary key check(id ~ '^[a-z0-9-]+$'),
 name text not null check(char_length(name) between 1 and 120),
 category text not null check(category in ('Kiến trúc','Sa bàn','Kỹ thuật','Trang trí')),
 price integer not null check(price between 0 and 100000000),
 format text not null, image text not null,
 file text not null default '',
 description text not null, license text not null,
 active boolean not null default true,
 check ((price=0 and file ~ '^downloads/[a-z0-9-]+\.(zip|stl|obj|glb)$') or (price>0 and file=''))
);
create table public.articles (
 id text primary key check(id ~ '^[a-z0-9-]+$'),
 type text not null check(type in ('Tin tức','Kiến thức 3D')),
 title text not null check(char_length(title) between 1 and 160),
 image text not null, excerpt text not null check(char_length(excerpt)<=260),
 body jsonb not null check(jsonb_typeof(body)='array' and octet_length(body::text)<=40000),
 published boolean not null default true, created_at timestamptz not null default now()
);
create table public.leads (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('sa-ban','do-an','bao-gia','lien-he')),
 name text not null check(char_length(name) between 1 and 160),
 email text not null check(char_length(email)<=160 and position('@' in email)>1),
 phone text check(char_length(phone)<=160),
 details jsonb not null check(jsonb_typeof(details)='object' and octet_length(details::text)<=12000),
 status text not null default 'new' check(status in ('new','responded')),
 created_at timestamptz not null default now()
);
create table public.newsletter (
 email text primary key check(char_length(email)<=160 and position('@' in email)>1),
 created_at timestamptz not null default now()
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 total integer not null check(total>0),
 status text not null default 'pending' check(status in ('pending','approved','cancelled')),
 created_at timestamptz not null default now()
);
create table public.order_items (
 order_id uuid references public.orders(id) on delete cascade,
 product_id text references public.products(id),
 name text not null, price integer not null check(price>0),
 primary key(order_id,product_id)
);
create table public.product_files (
 product_id text primary key references public.products(id) on delete cascade,
 object_path text not null unique check(object_path not like '%..%')
);
create function public.can_download(p_id text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.orders o join public.order_items i on i.order_id=o.id
 where o.user_id=(select auth.uid()) and o.status='approved' and i.product_id=p_id)
$$;
revoke all on function public.can_download(text) from public;
grant execute on function public.can_download(text) to authenticated;
create function public.can_download_object(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.product_files f where f.object_path=p_path and public.can_download(f.product_id))
$$;
revoke all on function public.can_download_object(text) from public;
grant execute on function public.can_download_object(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.articles enable row level security;
alter table public.leads enable row level security;
alter table public.newsletter enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.product_files enable row level security;
revoke all on public.profiles,public.products,public.articles,public.leads,public.newsletter,public.orders,public.order_items,public.product_files from anon,authenticated;
grant select on public.products,public.articles to anon,authenticated;
grant insert,update on public.products,public.articles to authenticated;
grant select on public.profiles,public.orders,public.order_items,public.product_files to authenticated;
grant insert(name,email,phone,kind,details) on public.leads to anon,authenticated;
grant select,update(status) on public.leads to authenticated;
grant insert(email) on public.newsletter to anon,authenticated;
grant select on public.newsletter to authenticated;
grant update(status) on public.orders to authenticated;
grant insert,update,delete on public.product_files to authenticated;
create policy profiles_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select public.my_role())='admin');
create policy products_public on public.products for select to anon,authenticated using(active or (select public.my_role()) in ('admin','editor'));
create policy products_insert on public.products for insert to authenticated with check((select public.my_role()) in ('admin','editor'));
create policy products_update on public.products for update to authenticated using((select public.my_role()) in ('admin','editor')) with check((select public.my_role()) in ('admin','editor'));
create policy articles_public on public.articles for select to anon,authenticated using(published or (select public.my_role()) in ('admin','editor'));
create policy articles_insert on public.articles for insert to authenticated with check((select public.my_role()) in ('admin','editor'));
create policy articles_update on public.articles for update to authenticated using((select public.my_role()) in ('admin','editor')) with check((select public.my_role()) in ('admin','editor'));
create policy leads_insert on public.leads for insert to anon,authenticated with check(status='new');
create policy leads_read on public.leads for select to authenticated using((select public.my_role())='admin');
create policy leads_update on public.leads for update to authenticated using((select public.my_role())='admin') with check((select public.my_role())='admin');
create policy newsletter_insert on public.newsletter for insert to anon,authenticated with check(true);
create policy newsletter_read on public.newsletter for select to authenticated using((select public.my_role())='admin');
create policy orders_read on public.orders for select to authenticated using(user_id=(select auth.uid()) or (select public.my_role())='admin');
create policy orders_update on public.orders for update to authenticated using((select public.my_role())='admin') with check((select public.my_role())='admin');
create policy order_items_read on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=(select auth.uid()) or (select public.my_role())='admin')));
create policy files_read on public.product_files for select to authenticated using((select public.my_role())='admin' or public.can_download(product_id));
create policy files_admin on public.product_files for all to authenticated using((select public.my_role())='admin') with check((select public.my_role())='admin');

create function public.set_member_role(target_user uuid,new_role text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role()<>'admin' or target_user=(select auth.uid()) then raise exception 'Not authorized';end if;
 if new_role not in ('member','editor','admin') then raise exception 'Invalid role';end if;
 update public.profiles set role=new_role where id=target_user;
end $$;
revoke all on function public.set_member_role(uuid,text) from public;
grant execute on function public.set_member_role(uuid,text) to authenticated;

-- The browser sends product IDs only; prices and eligibility are checked in the database.
create function public.create_order(product_ids text[]) returns uuid
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); new_id uuid; ids text[]; expected int; found_count int; sum_price bigint;
begin
 if uid is null then raise exception 'Login required'; end if;
 select array_agg(distinct x) into ids from unnest(product_ids) x where x is not null;
 expected:=coalesce(cardinality(ids),0);
 if expected<1 or expected>20 then raise exception 'Invalid cart'; end if;
 -- Lock quoted products until order items are inserted to prevent concurrent price edits.
 perform 1 from public.products where id=any(ids) and active and price>0 for share;
 select count(*),sum(price) into found_count,sum_price from public.products where id=any(ids) and active and price>0;
 if found_count<>expected or sum_price<=0 or sum_price>2147483647 then raise exception 'Cart has invalid products';end if;
 insert into public.orders(user_id,total,status) values(uid,sum_price::int,'pending') returning id into new_id;
 insert into public.order_items(order_id,product_id,name,price) select new_id,id,name,price from public.products where id=any(ids);
 return new_id;
end $$;
revoke all on function public.create_order(text[]) from public;
grant execute on function public.create_order(text[]) to authenticated;

-- Private bucket. Do not create public links for paid models.
insert into storage.buckets(id,name,public) values('paid-files','paid-files',false) on conflict(id) do update set public=false;
create policy paid_objects_read on storage.objects for select to authenticated using(bucket_id='paid-files' and ((select public.my_role())='admin' or public.can_download_object(name)));
create policy paid_objects_insert on storage.objects for insert to authenticated with check(bucket_id='paid-files' and (select public.my_role())='admin');
create policy paid_objects_update on storage.objects for update to authenticated using(bucket_id='paid-files' and (select public.my_role())='admin') with check(bucket_id='paid-files' and (select public.my_role())='admin');
create policy paid_objects_delete on storage.objects for delete to authenticated using(bucket_id='paid-files' and (select public.my_role())='admin');
commit;
