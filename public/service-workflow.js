import {escapeHTML as e} from './article-shared.js';
import {q,qa,head,btn,pill,empty,field} from './admin-ui.js';
export const SERVICE_STATES={new:'Yêu cầu mới',processing:'Đã tiếp nhận',responded:'Đã tiếp nhận',quoted:'Chờ khách xác nhận',accepted:'Khách đã đồng ý',declined:'Khách từ chối',production:'Đang thực hiện',ready:'Chờ bàn giao',closed:'Hoàn tất',cancelled:'Đã hủy'};
export const SERVICE_KINDS={'sa-ban':'Thiết kế sa bàn','do-an':'Hỗ trợ đồ án','bao-gia':'Báo giá in 3D','lien-he':'Liên hệ & hỗ trợ'};
const steps=['new','processing','quoted','accepted','production','ready','closed'];
const norm=s=>s==='responded'?'processing':s;
const now=()=>new Date().toISOString();
const fmt=n=>Number(n).toLocaleString('vi-VN')+' ₫';
const date=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
const time=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
const labels={service:'Dịch vụ',scale:'Tỷ lệ / kích thước',size:'Kích thước',material:'Vật liệu',quantity:'Số lượng',deadline:'Thời hạn khách cần',message:'Nội dung yêu cầu',organization:'Đơn vị',student_id:'Mã sinh viên',student_discount:'Đề nghị ưu đãi',file_url:'Liên kết file',file_link:'Liên kết file'};
const seeds=[
 {id:'YC-2601',kind:'bao-gia',name:'Khách hàng demo',email:'demo@example.invalid',demo_customer:true,user_id:'demo-customer',status:'new',created_at:'2026-12-27T01:30:00Z',details:{service:'In mô hình kiến trúc từ file có sẵn',scale:'1:100 · 250 × 180 mm',material:'PLA trắng',quantity:1,deadline:'2027-01-05',message:'In mô hình nhà 3 tầng phục vụ đồ án. Cần kiểm tra tỷ lệ và chi tiết ban công trước khi báo giá.'}},
 {id:'YC-2602',kind:'do-an',name:'Nguyễn Minh Anh',email:'minh-anh@example.invalid',demo_customer:false,user_id:'demo-other',status:'processing',created_at:'2026-12-26T08:00:00Z',details:{service:'Hỗ trợ kiểm tra file đồ án',scale:'1:200',material:'PLA',quantity:1,deadline:'2027-01-08',message:'Kiểm tra file STL mô hình công trình để dự kiến in.'},response_note:'Đã nhận thông số ban đầu; đang kiểm tra hình học mô hình.',workflow_history:[{status:'processing',at:'2026-12-26T08:30:00Z',actor:'Quản trị'}]},
 {id:'YC-2603',kind:'lien-he',name:'Lê Thu Phương',email:'thu-phuong@example.invalid',demo_customer:false,user_id:null,status:'quoted',created_at:'2026-12-25T02:10:00Z',details:{service:'Sa bàn khu dân cư',scale:'1:500',quantity:1,message:'Cần báo giá dựng file sa bàn, bàn giao file số.'},quote_amount:1250000,quote_due:'2027-01-12',quote_note:'Dựng mô hình khối tích theo bản vẽ, bao gồm 1 lần chỉnh sửa, bàn giao file GLB.',quote_sent_at:'2026-12-26T04:00:00Z',response_note:'Đã gửi báo giá; chờ khách xác nhận thông qua liên hệ.',workflow_history:[{status:'processing',at:'2026-12-25T04:00:00Z',actor:'Quản trị'},{status:'quoted',at:'2026-12-26T04:00:00Z',actor:'Quản trị'}]},
 {id:'YC-2604',kind:'bao-gia',name:'Trần Đức Huy',email:'duc-huy@example.invalid',demo_customer:false,user_id:'demo-other',status:'production',created_at:'2026-12-23T06:30:00Z',details:{service:'In mô hình cầu',scale:'Dài 220 mm',material:'PLA',quantity:2,message:'Mô hình cầu để trưng bày đồ án kỹ thuật.'},quote_amount:480000,quote_due:'2026-12-31',quote_note:'In hai mô hình; xử lý bề mặt cơ bản.',quote_sent_at:'2026-12-24T02:30:00Z',customer_reply:'Đồng ý báo giá',response_note:'Đang kiểm tra sản phẩm sau khi in.',workflow_history:[{status:'quoted',at:'2026-12-24T02:30:00Z',actor:'Quản trị'},{status:'accepted',at:'2026-12-24T05:10:00Z',actor:'Khách hàng'},{status:'production',at:'2026-12-25T01:00:00Z',actor:'Quản trị'}]},
 {id:'YC-2605',kind:'sa-ban',name:'Phạm Quang Minh',email:'quang-minh@example.invalid',demo_customer:false,user_id:'demo-other',status:'ready',created_at:'2026-12-20T03:00:00Z',details:{service:'Thiết kế file 3D sa bàn',scale:'1:200',quantity:1,message:'Bàn giao file mô hình số để trình diễn.'},quote_amount:850000,quote_due:'2026-12-29',quote_note:'File mô hình 3D và hình xem trước.',quote_sent_at:'2026-12-21T07:00:00Z',customer_reply:'Đồng ý báo giá',response_note:'Đã hoàn thiện file, vui lòng thống nhất lịch nhận.',workflow_history:[{status:'accepted',at:'2026-12-21T09:00:00Z',actor:'Khách hàng'},{status:'production',at:'2026-12-22T02:00:00Z',actor:'Quản trị'},{status:'ready',at:'2026-12-27T01:00:00Z',actor:'Quản trị'}]}
];
export function demoLeadRows(store){
 const existing=store.get('tlu_demo_leads',[]);
 const ids=new Set(existing.map(x=>x.id));
 return [...existing,...seeds.filter(x=>!ids.has(x.id))].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
}
export const ownDemoLead=l=>l.demo_customer===true||l.demo_customer===undefined&&!String(l.id).startsWith('YC-26');
export function saveDemoLeadRows(store,rows){if(!store.set('tlu_demo_leads',rows))throw Error('Không thể lưu phiên thử nghiệm.');}
function append(l,status,actor,note=''){return {...l,status,updated_at:now(),workflow_history:[...(Array.isArray(l.workflow_history)?l.workflow_history:[]),{status,at:now(),actor,...(note?{note}:{} )}].slice(-80)}}
function needNote(s){if(!s.trim())throw Error('Vui lòng ghi rõ thông tin để khách hàng theo dõi.');return s.trim();}
function quoteValid(amount,due,note){if(amount===''||amount===null||!Number.isInteger(Number(amount))||Number(amount)<0||Number(amount)>1000000000)throw Error('Nhập giá báo hợp lệ (VNĐ).');if(!/^\d{4}-\d{2}-\d{2}$/.test(due||'')||!Number.isFinite(Date.parse(due)))throw Error('Chọn ngày dự kiến bàn giao.');if(due<new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'}))throw Error('Ngày bàn giao không được ở quá khứ.');needNote(note);}
export function adminStep(l,action,{note='',amount=null,due=null}={}){
 let s=norm(l.status),n=note.trim(),next;
 if(n.length>2000)throw Error('Ghi chú tối đa 2000 ký tự.');
 if(action==='receive'&&s==='new')next={...append(l,'processing','Quản trị',n),response_note:n||'Chúng tôi đã tiếp nhận yêu cầu và đang kiểm tra thông tin.'};
 else if(action==='quote'&&s==='processing'){quoteValid(amount,due,n);next={...append(l,'quoted','Quản trị'),quote_amount:Number(amount),quote_due:due,quote_note:n,quote_sent_at:now(),customer_reply:'',response_note:'Đã gửi báo giá, vui lòng xác nhận.'};}
 else if(action==='revise'&&['quoted','declined'].includes(s))next={...append(l,'processing','Quản trị',needNote(n)),quote_amount:null,quote_due:null,quote_note:'',quote_sent_at:null,customer_reply:'',response_note:n};
 else if(['guest_accept','guest_decline'].includes(action)&&s==='quoted'&&!l.user_id)next={...append(l,action==='guest_accept'?'accepted':'declined','Quản trị (qua liên hệ)',needNote(n)),customer_reply:n,response_note:n};
 else if(action==='start'&&s==='accepted')next={...append(l,'production','Quản trị',needNote(n)),response_note:n};
 else if(action==='ready'&&s==='production')next={...append(l,'ready','Quản trị',needNote(n)),response_note:n};
 else if(action==='complete'&&s==='ready')next={...append(l,'closed','Quản trị',needNote(n)),response_note:n};
 else if(action==='support_close'&&s==='processing'&&l.kind==='lien-he')next={...append(l,'closed','Quản trị',needNote(n)),response_note:n};
 else if(action==='cancel'&&['new','processing','quoted','declined','accepted'].includes(s))next={...append(l,'cancelled','Quản trị',needNote(n)),response_note:n};
 else if(action==='note'&&!['closed','cancelled'].includes(s))next={...append(l,s,'Quản trị',needNote(n)),response_note:n};
 else throw Error('Trạng thái đã thay đổi hoặc thao tác không phù hợp. Hãy làm mới danh sách.');
 return next;
}
export function customerAnswer(l,choice,reply='',quoteVersion=l.quote_sent_at){
 if(norm(l.status)!=='quoted'||!l.quote_sent_at||quoteVersion!==l.quote_sent_at)throw Error('Báo giá đã thay đổi. Vui lòng xem lại.');
 if(!['accept','decline'].includes(choice))throw Error('Lựa chọn không hợp lệ.');
 const r=reply.trim();if(r.length>500)throw Error('Phản hồi tối đa 500 ký tự.');
 const text=choice==='accept'?'Đồng ý báo giá':'Từ chối báo giá';
 return {...append(l,choice==='accept'?'accepted':'declined','Khách hàng',r||text),customer_reply:r||text,response_note:choice==='accept'?'Khách đã đồng ý báo giá. Chờ xác nhận lịch thực hiện.':'Khách đã từ chối báo giá. Chờ trao đổi thêm.'};
}
function stateBadge(l){return pill(SERVICE_STATES[l.status]||l.status,['accepted','ready','closed'].includes(l.status)?'live':'')}
function track(l){const s=norm(l.status),idx=steps.indexOf(s==='declined'?'quoted':s);return '<div class="sw-track" aria-label="Tiến độ yêu cầu">'+steps.map((x,i)=>'<div class="sw-step '+(idx>i?'done':idx===i?'current':'')+'"><span>'+(idx>i?'✓':i+1)+'</span><small>'+e(SERVICE_STATES[x])+'</small></div>').join('')+'</div>'+(s==='declined'?'<p class="sw-note">Khách đã từ chối báo giá; cần trao đổi hoặc báo giá lại.</p>':s==='cancelled'?'<p class="sw-note">Yêu cầu đã hủy.</p>':'')}
function quoteCard(l){return l.quote_amount!=null?'<div class="sw-quote"><div><small>Giá báo</small><strong>'+fmt(l.quote_amount)+'</strong></div><div><small>Dự kiến bàn giao</small><strong>'+date(l.quote_due)+'</strong></div><p><strong>Phạm vi công việc:</strong> '+e(l.quote_note||'')+'</p>'+(l.customer_reply?'<p><strong>Phản hồi của khách:</strong> '+e(l.customer_reply)+'</p>':'')+'<small>Đây là báo giá, không phải xác nhận đã thanh toán.</small></div>':''}
function history(l){const h=Array.isArray(l.workflow_history)?l.workflow_history:[];return '<div class="sw-history"><div><span></span><div><strong>Yêu cầu được gửi</strong><small>'+time(l.created_at)+'</small></div></div>'+h.map(x=>'<div><span></span><div><strong>'+e(SERVICE_STATES[x.status]||x.status)+' · '+e(x.actor||'Cập nhật')+'</strong><small>'+time(x.at)+'</small>'+(x.note?'<p>'+e(x.note)+'</p>':'')+'</div></div>').join('')+'</div>'}
const actions={
 receive:{label:'Xác nhận tiếp nhận',title:'Xác nhận yêu cầu',desc:'Kiểm tra thông tin ban đầu. Sau khi tiếp nhận, chuẩn bị báo giá hoặc hỏi thêm khách hàng.',optional:true,placeholder:'Ví dụ: Đã nhận yêu cầu và sẽ kiểm tra file.'},
 quote:{label:'Gửi báo giá',title:'Lập báo giá',desc:'Nhập giá, ngày bàn giao và phạm vi công việc cụ thể. Khách sẽ nhận báo giá trong Tài khoản.',quote:true,placeholder:'Hạng mục, vật liệu, số lượng, chỉnh sửa, phương thức nhận và điều kiện thanh toán…'},
 revise:{label:'Mở lại để báo giá lại',title:'Điều chỉnh báo giá',desc:'Báo giá cũ không còn hiệu lực. Trao đổi lại với khách rồi gửi báo giá mới.',placeholder:'Lý do mở lại yêu cầu'},
 guest_accept:{label:'Ghi nhận khách đồng ý',title:'Xác nhận qua liên hệ',desc:'Chỉ ghi nhận sau khi khách không có tài khoản đã thực sự đồng ý báo giá qua kênh liên hệ.',placeholder:'Ghi lại nội dung khách xác nhận'},
 guest_decline:{label:'Ghi nhận khách từ chối',title:'Ghi nhận phản hồi qua liên hệ',desc:'Chỉ ghi nhận nếu khách thực sự từ chối báo giá.',placeholder:'Lý do khách từ chối'},
 start:{label:'Bắt đầu thực hiện',title:'Đưa yêu cầu vào thực hiện',desc:'Sau khi khách đồng ý, thống nhất file, vật liệu, điều kiện thanh toán và lịch giao trước khi bắt đầu. Website không tự xác minh thanh toán.',placeholder:'Ví dụ: Đã thống nhất mẫu, lịch giao và điều kiện thanh toán; bắt đầu in.'},
 ready:{label:'Đánh dấu sẵn sàng bàn giao',title:'Hoàn thiện và kiểm tra chất lượng',desc:'Kiểm tra kích thước, số lượng, file và chất lượng sản phẩm. Ghi rõ cách nhận hoặc lịch bàn giao.',placeholder:'Ví dụ: Đã kiểm tra 2 mô hình, hẹn khách nhận vào ngày…'},
 complete:{label:'Xác nhận đã bàn giao',title:'Hoàn tất yêu cầu',desc:'Chỉ xác nhận khi đã bàn giao sản phẩm/file hoặc hoàn thành dịch vụ đã thống nhất.',placeholder:'Ghi thông tin bàn giao, thời gian, kết quả cuối cùng'},
 support_close:{label:'Hoàn tất hỗ trợ',title:'Giải quyết yêu cầu liên hệ',desc:'Đóng yêu cầu hỏi đáp không cần báo giá; ghi phản hồi cuối cùng cho khách.',placeholder:'Nội dung đã giải đáp'},
 cancel:{label:'Hủy yêu cầu',title:'Hủy yêu cầu',desc:'Hủy trước khi thực hiện. Nêu rõ lý do để khách theo dõi.',placeholder:'Lý do hủy'},
 note:{label:'Gửi cập nhật cho khách',title:'Cập nhật tiến độ',desc:'Có thể hỏi thêm thông tin hoặc thông báo tình hình mà không chuyển giai đoạn.',placeholder:'Viết nội dung gửi khách hàng'}
};
function available(l){let s=norm(l.status);return ({new:['receive','cancel'],processing:['quote',...(l.kind==='lien-he'?['support_close']:[]),'note','cancel'],quoted:[...(!l.user_id?['guest_accept','guest_decline']:[]),'note','revise','cancel'],accepted:['start','note','cancel'],declined:['revise','note','cancel'],production:['ready','note'],ready:['complete','note'],closed:[],cancelled:[]})[s]||[]}
export function renderServiceAdmin(panel,{initial,db,demo,sessionStore,notify}){
 let rows=initial.slice(),filter='all',search='';
 function list(){
  const active=rows.filter(l=>['processing','accepted','production','ready'].includes(norm(l.status))).length;
  panel.innerHTML=head('Yêu cầu dịch vụ','Tiếp nhận, báo giá, thực hiện và bàn giao theo từng yêu cầu.')+(demo?'<p class="av-alert">Có yêu cầu giả định để thực hành. Không gửi email, thu tiền hoặc tạo giao dịch thật.</p>':'')+'<div class="av-member-summary"><div><small>Yêu cầu mới</small><strong>'+rows.filter(l=>l.status==='new').length+'</strong></div><div><small>Chờ khách xác nhận</small><strong>'+rows.filter(l=>l.status==='quoted').length+'</strong></div><div><small>Đang xử lý</small><strong>'+active+'</strong></div><div><small>Hoàn tất</small><strong>'+rows.filter(l=>l.status==='closed').length+'</strong></div></div><div class="av-card flush"><div class="av-filters"><input type="search" data-search aria-label="Tìm yêu cầu" placeholder="Tìm mã, tên hoặc dịch vụ" value="'+e(search)+'"><select data-filter aria-label="Lọc trạng thái"><option value="all">Tất cả trạng thái</option>'+Object.entries(SERVICE_STATES).filter(([k])=>k!=='responded').map(([k,v])=>'<option value="'+k+'">'+e(v)+'</option>').join('')+'</select><span data-count class="av-count"></span></div><div class="av-grid-scroll" data-list></div></div>';
  q('[data-filter]',panel).value=filter;
  function draw(){const data=rows.filter(l=>(filter==='all'||norm(l.status)===filter)&&[l.id,l.name,l.email,SERVICE_KINDS[l.kind],l.details?.service].join(' ').toLowerCase().includes(search.toLowerCase()));q('[data-count]',panel).textContent=data.length+' yêu cầu';q('[data-list]',panel).innerHTML=data.length?'<table class="av-table"><thead><tr><th>Yêu cầu</th><th>Khách hàng</th><th>Giá báo</th><th>Trạng thái</th><th></th></tr></thead><tbody>'+data.map(l=>'<tr><td><strong>'+e(SERVICE_KINDS[l.kind]||l.kind)+'</strong><small class="sw-sub">'+e(String(l.id).slice(0,12))+' · '+date(l.created_at)+'</small></td><td>'+e(l.name)+'<small class="sw-sub">'+e(l.email)+'</small></td><td>'+(l.quote_amount!=null?fmt(l.quote_amount):'—')+'</td><td>'+stateBadge(l)+'</td><td>'+btn('Xử lý','data-open="'+e(l.id)+'"',true)+'</td></tr>').join('')+'</tbody></table>':empty('Không có yêu cầu phù hợp','Thử đổi bộ lọc hoặc từ khóa.');qa('[data-open]',panel).forEach(b=>b.onclick=()=>detail(rows.find(l=>String(l.id)===b.dataset.open)))}
  q('[data-search]',panel).oninput=ev=>{search=ev.target.value;draw()};q('[data-filter]',panel).onchange=ev=>{filter=ev.target.value;draw()};draw();
 }
 function detail(l){
  const choices=available(l),stage=norm(l.status),primary=choices[0],wait=stage==='quoted'&&l.user_id;
  panel.innerHTML='<button type="button" class="av-back" data-back>← Tất cả yêu cầu</button>'+head(SERVICE_KINDS[l.kind]||l.kind,'Mã '+String(l.id).slice(0,12)+' · '+time(l.created_at),stateBadge(l))+'<div class="av-card">'+track(l)+'</div><div class="sw-detail"><div><section class="av-card"><h3>Thông tin khách hàng</h3><p><strong>'+e(l.name)+'</strong><br>'+e(l.email)+(l.phone?'<br>'+e(l.phone):'')+'</p><h3>Nội dung yêu cầu</h3><dl class="sw-details">'+Object.entries(l.details||{}).filter(([k,v])=>v!==''&&v!=null).map(([k,v])=>'<dt>'+e(labels[k]||k)+'</dt><dd>'+e(v)+'</dd>').join('')+'</dl></section>'+(l.quote_amount!=null?'<section class="av-card"><h3>Báo giá đã gửi</h3>'+quoteCard(l)+'</section>':'')+'<section class="av-card"><h3>Lịch sử xử lý</h3>'+history(l)+'</section></div><aside><section class="av-card"><h3>Bước tiếp theo</h3><div data-action></div>'+(choices.length?'<div class="sw-alternatives">'+choices.slice(wait?0:1).filter(k=>!wait||k!=='note').map(k=>btn(actions[k].label,'data-act="'+k+'"')).join('')+'</div>':'')+'</section>'+(l.response_note?'<section class="av-card"><h3>Thông báo gần nhất cho khách</h3><p class="sw-preserve">'+e(l.response_note)+'</p></section>':'')+'</aside></div>';
  q('[data-back]',panel).onclick=list;
  function actionForm(k){
   const host=q('[data-action]',panel);
   if(!k||wait&&k==='wait'){host.innerHTML='<div class="sw-note">'+(wait?'Đang chờ khách hàng xác nhận trong Tài khoản. Bạn có thể gửi cập nhật hoặc mở lại báo giá.':'Yêu cầu đã kết thúc. Có thể xem lại lịch sử xử lý.')+'</div>'+(wait?btn('Gửi cập nhật cho khách','data-wait-note'):'');if(wait)q('[data-wait-note]',host).onclick=()=>actionForm('note');return;}
   const a=actions[k];host.innerHTML='<h4>'+e(a.title)+'</h4><p class="av-hint">'+e(a.desc)+'</p><form data-step>'+ (a.quote?field('Giá báo (VNĐ)','<input type="number" name="amount" required min="0" max="1000000000" step="1" placeholder="Ví dụ: 350000">')+field('Dự kiến bàn giao','<input type="date" name="due" required>'):'')+field(a.quote?'Phạm vi & điều kiện báo giá':'Thông báo cho khách','<textarea name="note" rows="4" maxlength="2000" '+(a.optional?'':'required')+' placeholder="'+e(a.placeholder)+'"></textarea>')+'<button type="submit" class="av-btn primary">'+e(a.label)+'</button><p role="status" class="av-message error" data-error></p></form>';
   const form=q('[data-step]',host);
   form.onsubmit=async ev=>{ev.preventDefault();const b=q('button[type=submit]',form),err=q('[data-error]',form),data={note:form.elements.note.value.trim(),amount:form.elements.amount?.value??null,due:form.elements.due?.value??null};if(k==='cancel'&&!confirm('Bạn xác nhận hủy yêu cầu này?'))return;b.disabled=true;err.textContent='';
    try{const local=adminStep(l,k,data);let next;if(demo){next=local;const fresh=demoLeadRows(sessionStore),cur=fresh.find(x=>x.id===l.id);if(!cur||cur.status!==l.status||cur.quote_sent_at!==l.quote_sent_at)throw Error('Yêu cầu đã thay đổi. Hãy mở lại.');saveDemoLeadRows(sessionStore,fresh.map(x=>x.id===l.id?next:x));}else{const r=await db.rpc('service_admin_step',{p_id:l.id,p_action:k,p_note:data.note,p_amount:data.amount===null?null:Number(data.amount),p_due:data.due||null,p_expected_status:l.status,p_expected_quote:l.quote_sent_at||null});if(r.error)throw r.error;next=r.data;}
     if(!next||next.id!==l.id)throw Error('Không nhận được kết quả lưu.');rows=rows.map(x=>x.id===l.id?next:x);notify('Đã cập nhật: '+SERVICE_STATES[next.status]);detail(next);
    }catch(ex){err.textContent=ex.message||'Không thể cập nhật yêu cầu.';b.disabled=false;}
   };
  }
  qa('[data-act]',panel).forEach(b=>b.onclick=()=>actionForm(b.dataset.act));actionForm(wait?'wait':primary);
 }
 list();
}
export function renderCustomerRequests(area,{initial,db,demo,sessionStore,notify}){
 let rows=initial;
 function draw(){
  area.innerHTML='<div class="sw-customer-head"><h2>Yêu cầu đã gửi</h2><button class="btn small secondary" type="button" data-refresh>Làm mới</button></div>'+rows.map(l=>'<article class="order-card sw-customer"><div class="cms-heading"><h3>'+e(SERVICE_KINDS[l.kind]||l.kind)+'</h3>'+stateBadge(l)+'</div><small>Mã '+e(String(l.id).slice(0,12))+' · '+time(l.created_at)+'</small>'+track(l)+quoteCard(l)+(l.response_note?'<p class="account-response sw-preserve"><strong>Cập nhật từ 3D THỦY LỢI:</strong><br>'+e(l.response_note)+'</p>':'<p class="muted">Yêu cầu đang chờ tiếp nhận.</p>')+(l.status==='quoted'?'<form data-answer="'+e(l.id)+'"><label class="field">Phản hồi cho người quản trị (không bắt buộc)<textarea name="reply" maxlength="500" rows="2" placeholder="Ghi yêu cầu hoặc lý do cần điều chỉnh"></textarea></label><div class="actions"><button class="btn small primary" type="submit" value="accept">Đồng ý báo giá</button><button class="btn small secondary" type="submit" value="decline">Từ chối báo giá</button></div><p class="status" role="status"></p><small>Việc đồng ý báo giá không thực hiện thanh toán tự động.</small></form>':'')+'<details class="sw-history-details"><summary>Lịch sử xử lý</summary>'+history(l)+'</details></article>').join('')+(rows.length?'':'<p>Chưa có yêu cầu dịch vụ.</p><a class="btn primary" href="bao-gia.html">Gửi yêu cầu đầu tiên</a>');
  q('[data-refresh]',area).onclick=()=>location.reload();
  qa('[data-answer]',area).forEach(f=>f.onsubmit=async ev=>{ev.preventDefault();const l=rows.find(x=>String(x.id)===f.dataset.answer),choice=ev.submitter?.value,reply=f.elements.reply.value.trim(),buttons=qa('button[type=submit]',f);if(choice==='accept'&&!confirm('Đồng ý với giá '+fmt(l.quote_amount)+' và ngày dự kiến bàn giao '+date(l.quote_due)+'? Chưa phát sinh thanh toán.'))return;buttons.forEach(b=>b.disabled=true);try{
   let next;if(demo){const full=demoLeadRows(sessionStore),fresh=full.find(x=>x.id===l.id&&ownDemoLead(x));if(!fresh)throw Error('Không tìm thấy yêu cầu của bạn.');next=customerAnswer(fresh,choice,reply,l.quote_sent_at);saveDemoLeadRows(sessionStore,full.map(x=>x.id===l.id?next:x));}else{const r=await db.rpc('service_customer_answer',{p_id:l.id,p_choice:choice,p_reply:reply,p_expected_quote:l.quote_sent_at});if(r.error)throw r.error;next=r.data;}
   if(!next||next.id!==l.id)throw Error('Không nhận được xác nhận.');rows=rows.map(x=>x.id===l.id?next:x);initial.splice(0,initial.length,...rows);notify(choice==='accept'?'Đã gửi xác nhận báo giá.':'Đã gửi phản hồi từ chối.');draw();
  }catch(ex){q('.status',f).textContent=ex.message||'Không thể gửi phản hồi.';buttons.forEach(b=>b.disabled=false);}});
 }
 draw();
}

