-- Run once after schema.sql and upgrades V2/V3. Back up first.
-- Service requests only; orders for paid digital files are unchanged.
begin;
alter table public.leads add column if not exists quote_amount bigint check(quote_amount between 0 and 1000000000);
alter table public.leads add column if not exists quote_due date;
alter table public.leads add column if not exists quote_note text not null default '' check(char_length(quote_note)<=2000);
alter table public.leads add column if not exists quote_sent_at timestamptz;
alter table public.leads add column if not exists customer_reply text not null default '' check(char_length(customer_reply)<=2000);
alter table public.leads add column if not exists workflow_history jsonb not null default '[]'::jsonb check(jsonb_typeof(workflow_history)='array' and jsonb_array_length(workflow_history)<=80);
alter table public.leads add column if not exists updated_at timestamptz not null default now();
alter table public.leads drop constraint if exists leads_status_check;
update public.leads set status='processing' where status='responded';
alter table public.leads add constraint leads_status_check check(status in ('new','processing','quoted','accepted','declined','production','ready','closed','cancelled'));
-- Direct updates are replaced by narrowly scoped RPCs. Existing insert/read RLS still applies.
revoke update on public.leads from anon,authenticated;
revoke update(status,response_note,quote_amount,quote_due,quote_note,quote_sent_at,customer_reply,workflow_history,updated_at) on public.leads from anon,authenticated;

create or replace function public.service_admin_step(
 p_id uuid,p_action text,p_note text,p_amount bigint,p_due date,p_expected_status text,p_expected_quote timestamptz
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 l public.leads%rowtype;
 n text := btrim(coalesce(p_note,''));
 next_status text;
 activity jsonb;
 stamp timestamptz := clock_timestamp();
 new_note text;
 actor text := 'Quản trị';
begin
 if (select public.my_role()) is distinct from 'admin' then raise exception 'Không có quyền quản trị yêu cầu';end if;
 if char_length(n)>2000 then raise exception 'Ghi chú tối đa 2000 ký tự';end if;
 select * into l from public.leads where id=p_id for update;
 if not found then raise exception 'Không tìm thấy yêu cầu';end if;
 if l.status is distinct from p_expected_status or l.quote_sent_at is distinct from p_expected_quote then raise exception 'Yêu cầu đã thay đổi, vui lòng tải lại';end if;
 new_note := n;
 case
 when p_action='receive' and l.status='new' then
  next_status:='processing';new_note:=coalesce(nullif(n,''),'Chúng tôi đã tiếp nhận yêu cầu và đang kiểm tra thông tin.');
 when p_action='quote' and l.status='processing' then
  if p_amount is null or p_amount<0 or p_amount>1000000000 or p_due is null or p_due<(timezone('Asia/Ho_Chi_Minh',now()))::date or n='' then raise exception 'Nhập giá, thời hạn và phạm vi báo giá hợp lệ';end if;
  next_status:='quoted';l.quote_amount:=p_amount;l.quote_due:=p_due;l.quote_note:=n;l.quote_sent_at:=stamp;l.customer_reply:='';new_note:='Đã gửi báo giá, vui lòng xác nhận.';
 when p_action='revise' and l.status in ('quoted','declined') then
  next_status:='processing';l.quote_amount:=null;l.quote_due:=null;l.quote_note:='';l.quote_sent_at:=null;l.customer_reply:='';
 when p_action in ('guest_accept','guest_decline') and l.status='quoted' and l.user_id is null then
  next_status:=case when p_action='guest_accept' then 'accepted' else 'declined' end;l.customer_reply:=n;actor:='Quản trị (qua liên hệ)';
 when p_action='start' and l.status='accepted' then next_status:='production';
 when p_action='ready' and l.status='production' then next_status:='ready';
 when p_action='complete' and l.status='ready' then next_status:='closed';
 when p_action='support_close' and l.status='processing' and l.kind='lien-he' then next_status:='closed';
 when p_action='cancel' and l.status in ('new','processing','quoted','declined','accepted') then next_status:='cancelled';
 when p_action='note' and l.status not in ('closed','cancelled') then next_status:=l.status;
 else raise exception 'Không được chuyển yêu cầu sang trạng thái này';
 end case;
 if p_action<>'receive' and n='' then raise exception 'Vui lòng ghi rõ thông tin cho khách hàng';end if;
 activity:=l.workflow_history||jsonb_build_array(jsonb_build_object('status',next_status,'at',stamp,'actor',actor,'note',case when p_action='quote' then '' else n end));
 if jsonb_array_length(activity)>80 then activity:=activity-0;end if;
 update public.leads set status=next_status,response_note=new_note,quote_amount=l.quote_amount,quote_due=l.quote_due,quote_note=l.quote_note,quote_sent_at=l.quote_sent_at,customer_reply=l.customer_reply,workflow_history=activity,updated_at=stamp where id=p_id returning * into l;
 return to_jsonb(l);
end $$;
revoke all on function public.service_admin_step(uuid,text,text,bigint,date,text,timestamptz) from public,anon,authenticated;
grant execute on function public.service_admin_step(uuid,text,text,bigint,date,text,timestamptz) to authenticated;

create or replace function public.service_customer_answer(
 p_id uuid,p_choice text,p_reply text,p_expected_quote timestamptz
) returns jsonb language plpgsql security definer set search_path='' as $$
declare l public.leads%rowtype; n text:=btrim(coalesce(p_reply,'')); next_status text; activity jsonb; stamp timestamptz:=clock_timestamp(); result_note text;
begin
 if (select auth.uid()) is null then raise exception 'Cần đăng nhập';end if;
 select * into l from public.leads where id=p_id and user_id=(select auth.uid()) for update;
 if not found then raise exception 'Không tìm thấy yêu cầu của bạn';end if;
 if l.status<>'quoted' or l.quote_sent_at is null or l.quote_sent_at is distinct from p_expected_quote then raise exception 'Báo giá đã thay đổi, vui lòng xem lại';end if;
 if p_choice not in ('accept','decline') or p_choice is null or char_length(n)>500 then raise exception 'Phản hồi không hợp lệ';end if;
 next_status:=case when p_choice='accept' then 'accepted' else 'declined' end;
 result_note:=case when p_choice='accept' then 'Khách đã đồng ý báo giá. Chờ xác nhận lịch thực hiện.' else 'Khách đã từ chối báo giá. Chờ trao đổi thêm.' end;
 n:=coalesce(nullif(n,''),case when p_choice='accept' then 'Đồng ý báo giá' else 'Từ chối báo giá' end);
 activity:=l.workflow_history||jsonb_build_array(jsonb_build_object('status',next_status,'at',stamp,'actor','Khách hàng','note',n));
 if jsonb_array_length(activity)>80 then activity:=activity-0;end if;
 update public.leads set status=next_status,customer_reply=n,response_note=result_note,workflow_history=activity,updated_at=stamp where id=p_id returning * into l;
 return to_jsonb(l);
end $$;
revoke all on function public.service_customer_answer(uuid,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.service_customer_answer(uuid,text,text,timestamptz) to authenticated;
commit;
