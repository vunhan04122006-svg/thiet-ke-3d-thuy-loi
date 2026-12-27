-- Install after schema.sql and existing upgrade scripts. No service_role key in client.
begin;
create table if not exists public.chat_threads(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references auth.users(id) on delete cascade,
 customer_name text not null check(char_length(customer_name)<=100),
 status text not null default 'waiting' check(status in ('waiting','open','closed')),
 bot_enabled boolean not null default true,
 updated_at timestamptz not null default now()
);
create table if not exists public.chat_messages(
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.chat_threads(id) on delete cascade,
 sender text not null check(sender in ('customer','admin','bot')),
 body text not null check(char_length(btrim(body)) between 1 and 1600),
 link text not null default '' check(link in ('','bao-gia.html','kho-file.html','sa-ban.html','do-an.html','tai-khoan.html','lien-he.html')),
 created_at timestamptz not null default clock_timestamp()
);
create index if not exists chat_messages_thread_time on public.chat_messages(thread_id,created_at);
create index if not exists chat_threads_status_time on public.chat_threads(status,updated_at desc);
create table if not exists public.chat_faq(
 id text primary key check(char_length(id) between 1 and 80),
 question text not null check(char_length(btrim(question)) between 1 and 70),
 keywords text not null check(char_length(btrim(keywords)) between 1 and 300),
 answer text not null check(char_length(btrim(answer)) between 1 and 1200),
 link text not null default '' check(link in ('','bao-gia.html','kho-file.html','sa-ban.html','do-an.html','tai-khoan.html','lien-he.html')),
 enabled boolean not null default true
);
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_faq enable row level security;
revoke all on public.chat_threads,public.chat_messages,public.chat_faq from anon,authenticated;
grant select on public.chat_threads,public.chat_messages to authenticated;
grant update(status,bot_enabled) on public.chat_threads to authenticated;
grant select on public.chat_faq to anon,authenticated;
grant insert,update on public.chat_faq to authenticated;
drop policy if exists chat_threads_read on public.chat_threads;
create policy chat_threads_read on public.chat_threads for select to authenticated using(user_id=(select auth.uid()) or (select public.my_role())='admin');
drop policy if exists chat_threads_admin_update on public.chat_threads;
create policy chat_threads_admin_update on public.chat_threads for update to authenticated using((select public.my_role())='admin') with check((select public.my_role())='admin');
drop policy if exists chat_messages_read on public.chat_messages;
create policy chat_messages_read on public.chat_messages for select to authenticated using(exists(select 1 from public.chat_threads t where t.id=thread_id and (t.user_id=(select auth.uid()) or (select public.my_role())='admin')));
drop policy if exists chat_faq_read on public.chat_faq;
create policy chat_faq_read on public.chat_faq for select to anon,authenticated using(enabled or (select public.my_role())='admin');
drop policy if exists chat_faq_admin_insert on public.chat_faq;
create policy chat_faq_admin_insert on public.chat_faq for insert to authenticated with check((select public.my_role())='admin');
drop policy if exists chat_faq_admin_update on public.chat_faq;
create policy chat_faq_admin_update on public.chat_faq for update to authenticated using((select public.my_role())='admin') with check((select public.my_role())='admin');
create or replace function public.chat_touch_thread() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=clock_timestamp(); return new; end $$;
drop trigger if exists chat_touch_thread on public.chat_threads;
create trigger chat_touch_thread before update on public.chat_threads for each row execute function public.chat_touch_thread();
-- Authenticated customers can only write to their own thread. Sender role is derived on server.
create or replace function public.chat_customer_send(p_body text) returns uuid
language plpgsql security definer set search_path='' as $$
declare t public.chat_threads; f public.chat_faq; v_user uuid:=auth.uid(); v_body text:=btrim(p_body); n text;
begin
 if v_user is null or public.my_role() in ('admin','editor') then raise exception 'Vui lòng đăng nhập tài khoản khách hàng.'; end if;
 if v_body is null or char_length(v_body) not between 1 and 1600 then raise exception 'Tin nhắn cần từ 1 đến 1600 ký tự.'; end if;
 select coalesce(nullif(btrim(display_name),''),'Khách hàng') into n from public.profiles where id=v_user;
 insert into public.chat_threads(user_id,customer_name) values(v_user,left(coalesce(n,'Khách hàng'),100)) on conflict(user_id) do nothing;
 select * into t from public.chat_threads where user_id=v_user for update;
 if (select count(*) from public.chat_messages where thread_id=t.id and sender='customer' and created_at>now()-interval '1 minute')>=20 then raise exception 'Bạn gửi quá nhanh. Vui lòng đợi một phút.';end if;
 insert into public.chat_messages(thread_id,sender,body) values(t.id,'customer',v_body);
 update public.chat_threads set status='waiting' where id=t.id;
 if t.bot_enabled then
  select faq.* into f from public.chat_faq faq
  cross join lateral (select coalesce(sum(char_length(btrim(k))),0) as score from unnest(string_to_array(faq.keywords,',')) k where btrim(k)<>'' and position(lower(btrim(k)) in lower(v_body))>0) match
  where faq.enabled and match.score>0 order by match.score desc,faq.id limit 1;
  if found then
   insert into public.chat_messages(thread_id,sender,body,link) values(t.id,'bot',f.answer,f.link);
  else
   insert into public.chat_messages(thread_id,sender,body) values(t.id,'bot','Tôi chưa có câu trả lời phù hợp. Yêu cầu của bạn sẽ được chuyển tới quản trị viên để tư vấn thêm.');
  end if;
 end if;
 return t.id;
end $$;
create or replace function public.chat_admin_reply(p_thread uuid,p_body text) returns uuid
language plpgsql security definer set search_path='' as $$
declare t public.chat_threads; v_body text:=btrim(p_body); msg uuid;
begin
 if auth.uid() is null or public.my_role()<>'admin' then raise exception 'Bạn không có quyền quản trị hội thoại.'; end if;
 if v_body is null or char_length(v_body) not between 1 and 1600 then raise exception 'Tin nhắn cần từ 1 đến 1600 ký tự.'; end if;
 select * into t from public.chat_threads where id=p_thread for update;
 if not found then raise exception 'Không tìm thấy hội thoại.';end if;
 if t.status='closed' then raise exception 'Mở lại hội thoại trước khi trả lời.';end if;
 insert into public.chat_messages(thread_id,sender,body) values(t.id,'admin',v_body) returning id into msg;
 update public.chat_threads set status='open',bot_enabled=false where id=t.id;
 return msg;
end $$;
revoke all on function public.chat_customer_send(text), public.chat_admin_reply(uuid,text),public.chat_touch_thread() from public,anon,authenticated;
grant execute on function public.chat_customer_send(text),public.chat_admin_reply(uuid,text) to authenticated;
insert into public.chat_faq(id,question,keywords,answer,link) values
 ('gia','Báo giá in 3D','giá,báo giá,chi phí,bao nhiêu','Chi phí phụ thuộc vào kích thước, vật liệu, tỷ lệ và độ phức tạp. Gửi thông số tại trang Báo giá in 3D để nhóm xem xét và phản hồi.','bao-gia.html'),
 ('file','Tải file 3D','file 3d,tải file,miễn phí,mua file,stl,obj,glb','Kho file có cả mẫu miễn phí và trả phí, kèm định dạng và điều kiện sử dụng. Xem chi tiết từng mẫu trước khi tải hoặc đặt mua.','kho-file.html'),
 ('saban','Thiết kế sa bàn','sa bàn,kiến trúc,dựng mô hình,thiết kế','Nhóm hỗ trợ thiết kế file mô hình, sa bàn từ bản vẽ và yêu cầu của bạn. Gửi brief, tỷ lệ, định dạng cần nhận và thời hạn để được tư vấn.','sa-ban.html'),
 ('student','Ưu đãi sinh viên','sinh viên,đồ án,ưu đãi,30%','Website có chương trình hỗ trợ sinh viên. Điều kiện và mức ưu đãi cụ thể được xác nhận khi tư vấn, báo giá.','do-an.html'),
 ('order','Theo dõi đơn hàng','đơn hàng,tiến độ,đã gửi,yêu cầu,khi nào','Bạn có thể xem trạng thái yêu cầu, báo giá và đơn mua file tại khu vực Tài khoản sau khi đăng nhập.','tai-khoan.html')
on conflict(id) do nothing;
commit;
