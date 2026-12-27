import {escapeHTML as e,sitePath} from './article-shared.js';
export const FAQ_DEFAULT=[
 {id:'gia',question:'Báo giá in 3D',keywords:'giá,báo giá,chi phí,bao nhiêu',answer:'Chi phí phụ thuộc vào kích thước, vật liệu, tỷ lệ và độ phức tạp. Bạn có thể gửi thông số tại trang Báo giá in 3D để nhóm xem xét và phản hồi.',link:'bao-gia.html',enabled:true},
 {id:'file',question:'Tải file 3D',keywords:'file 3d,tải file,miễn phí,mua file,stl,obj,glb',answer:'Kho file có cả mẫu miễn phí và trả phí, kèm định dạng và điều kiện sử dụng. Bạn có thể xem chi tiết từng mẫu trước khi tải hoặc đặt mua.',link:'kho-file.html',enabled:true},
 {id:'saban',question:'Thiết kế sa bàn',keywords:'sa bàn,kiến trúc,dựng mô hình,thiết kế',answer:'Nhóm hỗ trợ thiết kế file mô hình, sa bàn từ bản vẽ và yêu cầu của bạn. Gửi brief, tỷ lệ, định dạng cần nhận và thời hạn để được tư vấn.',link:'sa-ban.html',enabled:true},
 {id:'student',question:'Ưu đãi sinh viên',keywords:'sinh viên,đồ án,ưu đãi,30%',answer:'Website có chương trình hỗ trợ sinh viên. Điều kiện và mức ưu đãi cụ thể được xác nhận khi tư vấn, báo giá.',link:'do-an.html',enabled:true},
 {id:'order',question:'Theo dõi đơn hàng',keywords:'đơn hàng,tiến độ,đã gửi,yêu cầu,khi nào',answer:'Bạn có thể xem trạng thái yêu cầu, báo giá và đơn mua file tại khu vực Tài khoản sau khi đăng nhập.',link:'tai-khoan.html',enabled:true}
];
const LINK_LABEL={'bao-gia.html':'Gửi yêu cầu báo giá','kho-file.html':'Khám phá kho file','sa-ban.html':'Xem dịch vụ sa bàn','do-an.html':'Xem hỗ trợ sinh viên','tai-khoan.html':'Mở tài khoản','lien-he.html':'Liên hệ'};
const LS='tlu_chat_demo_v1', guestId='demo-visitor';
const fallback='Tôi chưa có câu trả lời phù hợp. Yêu cầu của bạn sẽ được chuyển tới quản trị viên để tư vấn thêm.';
const normalize=s=>String(s||'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const stamp=()=>new Date().toISOString();
const uid=()=>globalThis.crypto?.randomUUID?.()||'demo-'+Date.now().toString(36)+Math.random().toString(36).slice(2);
const $=(s,r)=>r.querySelector(s), $$=(s,r)=>[...r.querySelectorAll(s)];
const clock=v=>v?new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(v)):'';
const safeLink=l=>Object.hasOwn(LINK_LABEL,l)?l:'';
const statusLabel={waiting:'Chờ phản hồi',open:'Đang trao đổi',closed:'Đã kết thúc'};
const chatIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4.5a8.5 8.5 0 1 1 14.5-4z"/><path d="M8 10h8M8 14h5"/></svg>';
const sendIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 3-7 18-4-8-8-4 19-6zM10 13 21 3"/></svg>';
export function answerQuestion(text,faq=FAQ_DEFAULT){
 const t=normalize(text);
 const hit=faq.filter(f=>f.enabled!==false).map(f=>({f,score:String(f.keywords||'').split(',').map(k=>normalize(k.trim())).filter(k=>k&&t.includes(k)).reduce((a,k)=>a+k.length,0)})).sort((a,b)=>b.score-a.score)[0];
 return hit?.score?{body:hit.f.answer,link:safeLink(hit.f.link)}:null;
}
function initialDemo(){
 const now=Date.now(),seed=(id,name,body,minutes,status)=>({id,customer_name:name,user_id:id,status,bot_enabled:true,updated_at:new Date(now-minutes*60000).toISOString(),messages:[{id:'seed-'+id,sender:'customer',body,created_at:new Date(now-minutes*60000).toISOString(),link:''}]});
 return {faq:FAQ_DEFAULT.map(x=>({...x})),threads:[seed('sample-1','Minh Anh (demo)','Mình muốn hỏi giá in sa bàn tỷ lệ 1:200.',18,'waiting'),seed('sample-2','Quang Huy (demo)','File STL của mình có cần sửa trước khi in không?',75,'open'),seed('sample-3','Thảo Vy (demo)','Cảm ơn, mình đã tải được file rồi.',150,'closed')]};
}
function readDemo(){
 try{const raw=JSON.parse(localStorage.getItem(LS));if(raw&&Array.isArray(raw.threads)&&Array.isArray(raw.faq))return raw;}catch{}
 return initialDemo();
}
function writeDemo(d){try{localStorage.setItem(LS,JSON.stringify(d));}catch{throw Error('Không lưu được chat thử nghiệm. Hãy kiểm tra dung lượng trình duyệt.');}}
function appendMessage(thread,sender,body,link=''){thread.messages.push({id:uid(),sender,body,link,created_at:stamp()});thread.updated_at=stamp();}
function checkText(t){t=String(t||'').trim();if(!t||t.length>1600)throw Error('Tin nhắn cần từ 1 đến 1.600 ký tự.');return t;}
function normalizeRow(t){return {...t,messages:[...(t.chat_messages||t.messages||[])].sort((a,b)=>a.created_at.localeCompare(b.created_at))};}
function result(r){if(r.error)throw Error(r.error.message);return r.data;}
export function chatAPI({db,demo,user,profile}){
 if(demo)return {
  async faq(){return readDemo().faq;},
  async list(){return readDemo().threads.slice().sort((a,b)=>b.updated_at.localeCompare(a.updated_at));},
  async mine(){return readDemo().threads.find(t=>t.id===guestId)||null;},
  async sendCustomer(text){text=checkText(text);const d=readDemo();let t=d.threads.find(x=>x.id===guestId);if(!t){t={id:guestId,user_id:guestId,customer_name:'Khách hàng thử nghiệm',status:'waiting',bot_enabled:true,updated_at:stamp(),messages:[]};d.threads.unshift(t);}appendMessage(t,'customer',text);t.status='waiting';if(t.bot_enabled){const a=answerQuestion(text,d.faq);appendMessage(t,'bot',a?.body||fallback,a?.link||'');}writeDemo(d);return t;},
  async reply(id,text){text=checkText(text);const d=readDemo(),t=d.threads.find(x=>x.id===id);if(!t)throw Error('Không tìm thấy hội thoại.');if(t.status==='closed')throw Error('Mở lại hội thoại trước khi trả lời.');appendMessage(t,'admin',text);t.status='open';t.bot_enabled=false;writeDemo(d);return t;},
  async update(id,patch){const d=readDemo(),t=d.threads.find(x=>x.id===id);if(!t)throw Error('Không tìm thấy hội thoại.');if('status' in patch)t.status=patch.status;if('bot_enabled' in patch)t.bot_enabled=patch.bot_enabled;t.updated_at=stamp();writeDemo(d);return t;},
  async saveFaq(f){const d=readDemo();d.faq=[...d.faq.filter(x=>x.id!==f.id),f];writeDemo(d);return f;}
 };
 const rows=()=>db.from('chat_threads').select('id,user_id,customer_name,status,bot_enabled,updated_at,chat_messages(id,sender,body,link,created_at)');
 return {
  async faq(){return result(await db.from('chat_faq').select('id,question,keywords,answer,link,enabled').order('id'));},
  async list(){return result(await rows().order('updated_at',{ascending:false}).limit(150)).map(normalizeRow);},
  async mine(){if(!user)return null;const data=result(await rows().eq('user_id',user.id).maybeSingle());return data?normalizeRow(data):null;},
  async sendCustomer(text){result(await db.rpc('chat_customer_send',{p_body:checkText(text)}));return this.mine();},
  async reply(id,text){result(await db.rpc('chat_admin_reply',{p_thread:id,p_body:checkText(text)}));return null;},
  async update(id,patch){result(await db.from('chat_threads').update(patch).eq('id',id));},
  async saveFaq(f){return result(await db.from('chat_faq').upsert(f).select().single());}
 };
}
function bubbles(messages,admin=false){
 if(!messages?.length)return '<div class="chat-empty-note">Chưa có tin nhắn.</div>';
 return messages.map(m=>{const own=admin?m.sender==='admin':m.sender==='customer',who=m.sender==='customer'?'Khách hàng':m.sender==='admin'?'Quản trị viên':'Trợ lý tự động';const link=safeLink(m.link);return '<div class="chat-msg '+(own?'own':'')+'"><span class="chat-msg-meta">'+e(who)+(m.created_at?' · '+e(clock(m.created_at)):'')+'</span><div class="chat-bubble">'+e(m.body)+(link?'<a href="'+e(sitePath(link))+'">'+e(LINK_LABEL[link])+' ↗</a>':'')+'</div></div>';}).join('');
}
export function mountChatWidget({db,demo,user,profile,backendFailed,demoRole,page}){
 if(page==='quan-tri.html'||document.querySelector('#tlu-chat-widget'))return;
 const isAdmin=demo?demoRole()==='admin':profile?.role==='admin',canSend=demo||Boolean(user&&!backendFailed&&db),api=!backendFailed?chatAPI({db,demo,user,profile}):null;
 const root=document.createElement('div');root.id='tlu-chat-widget';root.className='tlu-chat-widget';
 root.innerHTML='<button class="chat-launch" type="button" aria-label="Mở trợ lý 3D Thủy Lợi" aria-expanded="false">'+chatIcon+'<span>Chat với chúng tôi</span><i hidden data-chat-dot></i></button><section class="chat-window" aria-label="Trợ lý 3D Thủy Lợi" hidden><div class="chat-top"><div class="chat-logo"><img src="'+e(sitePath('assets/tlu-brand.svg'))+'" alt=""></div><div><strong>3D THỦY LỢI</strong><small>Trợ lý tư vấn & hỗ trợ khách hàng</small></div><button type="button" class="chat-close" aria-label="Đóng hộp chat">×</button></div><div class="chat-intro"><strong>Xin chào! Tôi có thể giúp gì cho bạn?</strong><p>Chọn câu hỏi nhanh hoặc nhập nội dung bên dưới.</p><div class="chat-chips" data-chat-chips></div></div><div class="chat-state" data-chat-state hidden></div><div class="chat-log" data-chat-log role="log" aria-live="polite"></div><div class="chat-actions"><button type="button" data-chat-human>Gặp tư vấn viên</button><a href="'+e(sitePath('lien-he.html'))+'">Liên hệ</a></div><form class="chat-form"><textarea rows="1" maxlength="1600" placeholder="Nhập tin nhắn…" aria-label="Tin nhắn" required></textarea><button type="submit" aria-label="Gửi tin nhắn">'+sendIcon+'</button></form><div class="chat-foot"><span>'+ (demo?'Demo · Không gửi thông tin thật':canSend?'Hội thoại chỉ dành cho bạn và quản trị viên':'Câu trả lời tự động · Đăng nhập để gửi tư vấn')+'</span><a href="'+e(sitePath('bao-mat.html'))+'">Bảo mật</a></div></section>';
 document.body.append(root);
 const popup=$('.chat-window',root),launch=$('.chat-launch',root),form=$('.chat-form',root),log=$('[data-chat-log]',root),notice=$('[data-chat-state]',root),chips=$('[data-chat-chips]',root),input=$('textarea',form);
 let opened=false,faq=FAQ_DEFAULT,messages=[],state=null,signature='',busy=false,guestMessages=[];
 function note(t){notice.hidden=!t;notice.textContent=t||'';}
 function drawChips(){chips.innerHTML=faq.filter(f=>f.enabled!==false).slice(0,5).map(f=>'<button type="button" data-quick-question="'+e(f.question)+'">'+e(f.question)+'</button>').join('');}
 function display(){const sig=JSON.stringify([messages,state?.status]);if(sig===signature)return;signature=sig;log.innerHTML=bubbles(messages);log.scrollTop=log.scrollHeight;note(state?.status==='waiting'?'Đã tiếp nhận · chờ tư vấn viên':state?.status==='closed'?'Hội thoại đã kết thúc. Gửi tin nhắn để mở lại.':state?.status==='open'&&!state.bot_enabled?'Đang trao đổi với quản trị viên':'');}
 async function refresh(){if(!api||!opened||busy)return;try{faq=(await api.faq()).filter(f=>f.enabled!==false);drawChips();if(canSend&&!isAdmin){state=await api.mine();messages=state?.messages||[];display();}}catch{note('Chưa kết nối hộp thư. Bạn vẫn có thể xem câu trả lời nhanh.');}}
 async function send(text){if(busy)return;try{const t=checkText(text);busy=true;form.querySelector('button').disabled=true;
  if(isAdmin){note('Bạn đang đăng nhập quản trị. Hãy mở Hộp thư & chatbot để trả lời khách hàng.');return;}
  if(canSend&&api){state=await api.sendCustomer(t);messages=state?.messages||[];if(!state)throw Error('Chưa nhận được xác nhận từ hệ thống.');}
  else{guestMessages.push({sender:'customer',body:t,created_at:stamp()});const a=answerQuestion(t,faq);guestMessages.push({sender:'bot',body:a?.body||'Để được tư vấn riêng, vui lòng đăng nhập hoặc dùng trang Liên hệ.',link:a?.link||'tai-khoan.html',created_at:stamp()});messages=guestMessages;}
  input.value='';display();
 }catch(err){note(err.message||'Chưa gửi được tin nhắn.')}finally{busy=false;form.querySelector('button').disabled=false;}}
 function toggle(on){opened=on;popup.hidden=!on;launch.setAttribute('aria-expanded',String(on));root.classList.toggle('is-open',on);if(on){drawChips();display();refresh();input.focus();}else launch.focus();}
 launch.onclick=()=>toggle(!opened);$('.chat-close',root).onclick=()=>toggle(false);
 form.onsubmit=ev=>{ev.preventDefault();send(input.value);};
 input.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();send(input.value);}};
 chips.onclick=ev=>{const b=ev.target.closest('[data-quick-question]');if(b)send(b.dataset.quickQuestion);};
 $('[data-chat-human]',root).onclick=()=>{if(isAdmin){location.href=sitePath('quan-tri.html?tab=chat');return;}if(!canSend){location.href=sitePath('tai-khoan.html?mode=member');return;}send('Tôi muốn trao đổi trực tiếp với tư vấn viên.');};
 if(isAdmin){$('.chat-intro p',root).textContent='Bạn đang ở chế độ quản trị. Mở hộp thư để xử lý hội thoại.';$('[data-chat-human]',root).textContent='Mở hộp thư quản trị';}
 root.onkeydown=ev=>{if(ev.key==='Escape'&&opened)toggle(false)};
 setInterval(()=>{if(opened&&document.visibilityState!=='hidden')refresh();},4500);
 if(new URLSearchParams(location.search).get('chat')==='1')toggle(true);
}
export function renderChatAdmin(panel,{db,demo,user,profile,notify}){
 const api=chatAPI({db,demo,user,profile});
 let threads=[],faq=[],chosen='',filter='all',term='',view='inbox',signature='',loading=false,disposed=false;
 panel.innerHTML='<div class="av-pagehead"><div><h2>Hộp thư & chatbot</h2><p>Đọc tin nhắn, tư vấn trực tiếp và quản lý câu trả lời tự động.</p></div><button class="av-btn" type="button" data-refresh>↻ Làm mới</button></div><div class="chat-admin-metrics"><div><span>Chờ phản hồi</span><strong data-count="waiting">0</strong></div><div><span>Đang trao đổi</span><strong data-count="open">0</strong></div><div><span>Đã kết thúc</span><strong data-count="closed">0</strong></div></div><div class="chat-admin-tabs"><button data-view="inbox" aria-pressed="true">Hộp thư</button><button data-view="faq" aria-pressed="false">Cài đặt chatbot</button></div><div class="chat-admin-note">'+(demo?'Dữ liệu mô phỏng để thử quy trình. Hội thoại được lưu cục bộ trong trình duyệt này, không phải khách hàng thật.':'Chỉ tài khoản có vai trò quản trị mới được xem và trả lời toàn bộ hội thoại.')+'</div><div data-chat-admin-area></div><p class="av-message error" data-chat-error hidden></p>';
 const area=$('[data-chat-admin-area]',panel),err=$('[data-chat-error]',panel);
 function error(message){err.hidden=!message;err.textContent=message||'';}
 function updateCounts(){for(const s of ['waiting','open','closed'])$('[data-count="'+s+'"]',panel).textContent=threads.filter(t=>t.status===s).length;}
 function inbox(){
  signature='';area.innerHTML='<div class="chat-inbox"><aside class="chat-inbox-list"><div class="chat-inbox-tools"><input type="search" placeholder="Tìm khách hàng…" aria-label="Tìm khách hàng"><select aria-label="Lọc hội thoại"><option value="all">Tất cả hội thoại</option><option value="waiting">Chờ phản hồi</option><option value="open">Đang trao đổi</option><option value="closed">Đã kết thúc</option></select></div><div data-thread-list></div></aside><section class="chat-inbox-detail" data-thread-detail></section></div>';
  $('input',area).value=term;$('select',area).value=filter;$('input',area).oninput=ev=>{term=ev.target.value;renderList();};$('select',area).onchange=ev=>{filter=ev.target.value;renderList();};renderList();renderDetail(true);
 }
 function filtered(){return threads.filter(t=>(filter==='all'||t.status===filter)&&normalize(t.customer_name+' '+(t.messages.at(-1)?.body||'')).includes(normalize(term)));}
 function renderList(){const list=$('[data-thread-list]',area);if(!list)return;const rows=filtered();if(!rows.some(t=>t.id===chosen))chosen=rows[0]?.id||'';list.innerHTML=rows.map(t=>{const n=t.customer_name||'Khách hàng',last=t.messages.at(-1);return '<button type="button" class="chat-thread '+(chosen===t.id?'active':'')+'" data-thread="'+e(t.id)+'"><span class="chat-thread-avatar">'+e(n.slice(0,2).toUpperCase())+'</span><span><strong>'+e(n)+'</strong><small>'+e(last?.body||'Chưa có tin nhắn')+'</small><i class="chat-status '+e(t.status)+'">'+e(statusLabel[t.status])+'</i></span></button>';}).join('')||'<p class="chat-empty-note">Không có hội thoại phù hợp.</p>';$$('[data-thread]',list).forEach(b=>b.onclick=()=>{chosen=b.dataset.thread;renderList();renderDetail(true);});}
 function renderDetail(force=false){const detail=$('[data-thread-detail]',area);if(!detail)return;const t=threads.find(x=>x.id===chosen);const sig=JSON.stringify(t);if(!force&&signature===sig)return;signature=sig;const draft=$('textarea',detail)?.value||'';if(!t){detail.innerHTML='<div class="chat-empty-note chat-center">Chọn một hội thoại để xem nội dung.</div>';return;}
  detail.innerHTML='<div class="chat-detail-top"><div><strong>'+e(t.customer_name||'Khách hàng')+'</strong><small><i class="chat-status '+e(t.status)+'">'+e(statusLabel[t.status])+'</i></small></div><div class="chat-detail-actions"><button type="button" data-toggle-bot class="av-btn">'+(t.bot_enabled?'Tắt chatbot':'Bật chatbot')+'</button><button type="button" data-close-thread class="av-btn">'+(t.status==='closed'?'Mở lại':'Kết thúc')+'</button></div></div><div class="chat-log admin-chat-log">'+bubbles(t.messages,true)+'</div><div class="chat-takeover">Chatbot: '+(t.bot_enabled?'Đang bật · tự động trả lời câu hỏi thường gặp':'Đã tắt · bạn đang trực tiếp tư vấn')+'</div><form class="chat-admin-form"><textarea required maxlength="1600" rows="2" placeholder="Nhập câu trả lời cho khách…" aria-label="Trả lời khách hàng" '+(t.status==='closed'?'disabled':'')+'></textarea><button class="av-btn primary" type="submit" '+(t.status==='closed'?'disabled':'')+'>Gửi trả lời '+sendIcon+'</button></form>';
  const l=$('.chat-log',detail);l.scrollTop=l.scrollHeight;const form=$('form',detail);$('textarea',form).value=draft;
  form.onsubmit=async ev=>{ev.preventDefault();const b=$('button',form);b.disabled=true;try{await api.reply(t.id,$('textarea',form).value);$('textarea',form).value='';notify('Đã gửi phản hồi.');await refresh(true);}catch(ex){error(ex.message);}finally{b.disabled=false;}};
  $('[data-toggle-bot]',detail).onclick=async()=>{try{await api.update(t.id,{bot_enabled:!t.bot_enabled});await refresh(true);}catch(ex){error(ex.message);}};
  $('[data-close-thread]',detail).onclick=async()=>{try{await api.update(t.id,{status:t.status==='closed'?'open':'closed'});await refresh(true);}catch(ex){error(ex.message);}};
 }
 function settings(){area.innerHTML='<div class="chat-faq-head"><div><h3>Câu trả lời tự động</h3><p>Thêm từ khóa, câu hỏi và nội dung trả lời bằng tiếng Việt. Nếu không khớp, chatbot chuyển tin nhắn cho bạn.</p></div><button type="button" class="av-btn primary" data-add-faq>+ Thêm câu hỏi</button></div><div data-faq-list></div>';const list=$('[data-faq-list]',area);function card(f){const div=document.createElement('form');div.className='chat-faq-card';div.innerHTML='<div class="chat-faq-line"><label>Tiêu đề câu hỏi<input name="question" required maxlength="70" value="'+e(f.question)+'"></label><label class="chat-faq-enabled"><input name="enabled" type="checkbox" '+(f.enabled!==false?'checked':'')+'> Bật câu trả lời</label></div><label>Từ khóa (phân cách bằng dấu phẩy)<input name="keywords" required maxlength="300" value="'+e(f.keywords)+'"></label><label>Nội dung trả lời<textarea name="answer" required maxlength="1200" rows="3">'+e(f.answer)+'</textarea></label><label>Liên kết gợi ý<select name="link"><option value="">Không có</option>'+Object.entries(LINK_LABEL).map(([v,n])=>'<option value="'+e(v)+'" '+(f.link===v?'selected':'')+'>'+e(n)+'</option>').join('')+'</select></label><div><button class="av-btn primary" type="submit">Lưu câu trả lời</button></div>';div.onsubmit=async ev=>{ev.preventDefault();const b=$('button',div);b.disabled=true;try{const d=new FormData(div);await api.saveFaq({id:f.id,question:String(d.get('question')).trim(),keywords:String(d.get('keywords')).trim(),answer:String(d.get('answer')).trim(),link:safeLink(d.get('link')),enabled:d.has('enabled')});notify('Đã lưu câu trả lời tự động.');faq=await api.faq();settings();}catch(ex){error(ex.message);}finally{b.disabled=false;}};list.append(div);}
 faq.forEach(card);$('[data-add-faq]',area).onclick=()=>card({id:uid(),question:'',keywords:'',answer:'',link:'',enabled:true});
 }
 async function refresh(force=false){if(loading||disposed||!panel.contains(area))return;loading=true;try{threads=await api.list();if(disposed||!panel.contains(area))return;updateCounts();if(view==='inbox'){if(!$('[data-thread-list]',area))inbox();else{renderList();renderDetail(force);}}else if(force){faq=await api.faq();settings();}error('');}catch(ex){error('Không tải được hộp thư: '+ex.message);}finally{loading=false;}}
 $$('[data-view]',panel).forEach(b=>b.onclick=async()=>{view=b.dataset.view;$$('[data-view]',panel).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(view==='inbox'){inbox();refresh(true);}else{try{faq=await api.faq();settings();}catch(ex){error(ex.message);}}});
 $('[data-refresh]',panel).onclick=()=>refresh(true);
 refresh(true);const timer=setInterval(()=>{if(!panel.contains(area)){clearInterval(timer);disposed=true;return;}if(view==='inbox'&&document.visibilityState!=='hidden')refresh();},3500);
 return ()=>{disposed=true;clearInterval(timer);};
}
