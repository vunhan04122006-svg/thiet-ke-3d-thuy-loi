import {escapeHTML as e} from './article-shared.js';
import {SAMPLE_MEMBERS} from './demo-content.js';
import {q,qa,head,btn,pill,date,empty,field} from './admin-ui.js';
const roles={member:'Khách hàng',editor:'Biên tập viên',admin:'Quản trị viên'};
const states={active:'Hoạt động',pending:'Chờ xác minh',paused:'Tạm khóa'};
export function renderDemoMembers(panel,{sessionStore,notify}){
 let rows=sessionStore.get('tlu_demo_members_v4',SAMPLE_MEMBERS),filter='all',search='',statusFilter='all';
 const opt=(obj,value)=>Object.entries(obj).map(([k,v])=>'<option value="'+e(k)+'"'+(value===k?' selected':'')+'>'+e(v)+'</option>').join('');
 function list(){
  const active=rows.filter(m=>m.status==='active').length;
  panel.innerHTML=head('Thành viên','Quản lý các tài khoản mẫu, trạng thái và phân quyền.')+'<p class="av-alert">Dữ liệu giả định phục vụ học tập. Email không tồn tại; không tạo tài khoản đăng nhập thật.</p><div class="av-member-summary"><div><small>Tổng thành viên</small><strong>'+rows.length+'</strong></div><div><small>Đang hoạt động</small><strong>'+active+'</strong></div><div><small>Chờ xác minh</small><strong>'+rows.filter(m=>m.status==='pending').length+'</strong></div><div><small>Tạm khóa</small><strong>'+rows.filter(m=>m.status==='paused').length+'</strong></div></div><div class="av-card flush"><div class="av-filters"><input type="search" data-search aria-label="Tìm thành viên" placeholder="Tìm tên hoặc email…" value="'+e(search)+'"><select aria-label="Vai trò" data-filter><option value="all">Tất cả vai trò</option>'+opt(roles,filter)+'</select><select aria-label="Trạng thái" data-state><option value="all">Tất cả trạng thái</option>'+opt(states,statusFilter)+'</select><span class="av-count" data-count></span></div><div class="av-grid-scroll" data-list></div></div>';
  function draw(){
   const items=rows.filter(m=>(filter==='all'||m.role===filter)&&(statusFilter==='all'||m.status===statusFilter)&&[m.name,m.email,m.id].join(' ').toLowerCase().includes(search.toLowerCase()));
   q('[data-count]',panel).textContent=items.length+' thành viên';
   q('[data-list]',panel).innerHTML=items.length?'<table class="av-table"><thead><tr><th>Thành viên</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tham gia</th><th></th></tr></thead><tbody>'+items.map(m=>'<tr><td><div class="av-person"><span class="av-avatar">'+e(m.name.split(' ').slice(-2).map(n=>n[0]).join(''))+'</span><div><strong>'+e(m.name)+'</strong><small>'+e(m.email)+'</small></div></div></td><td>'+e(roles[m.role])+'</td><td>'+pill(states[m.status],m.status==='active'?'live':'')+'</td><td>'+date(m.joined)+'</td><td>'+btn('Quản lý','data-member="'+e(m.id)+'"')+'</td></tr>').join('')+'</tbody></table>':empty('Không tìm thấy thành viên','Thử đổi bộ lọc hoặc từ khóa.');
   qa('[data-member]',panel).forEach(b=>b.onclick=()=>edit(rows.find(m=>m.id===b.dataset.member)));
  }
  q('[data-filter]',panel).value=filter;q('[data-state]',panel).value=statusFilter;
  q('[data-search]',panel).oninput=ev=>{search=ev.target.value;draw()};
  q('[data-filter]',panel).onchange=ev=>{filter=ev.target.value;draw()};
  q('[data-state]',panel).onchange=ev=>{statusFilter=ev.target.value;draw()};draw();
 }
 function edit(m){
  panel.innerHTML='<button type="button" class="av-back" data-back>← Tất cả thành viên</button>'+head(m.name,'Mã thành viên '+m.id+' · Tài khoản giả định')+'<div class="av-card"><h3>Hồ sơ thành viên</h3><p><strong>Email:</strong> '+e(m.email)+'</p><p><strong>Nhóm khách hàng:</strong> '+e(m.group)+'</p><p><strong>Ngày tham gia:</strong> '+date(m.joined)+'</p><form data-member-form><div class="av-duo">'+field('Vai trò','<select name="role">'+opt(roles,m.role)+'</select>')+field('Trạng thái','<select name="status">'+opt(states,m.status)+'</select>')+'</div>'+field('Ghi chú quản trị','<textarea name="note" rows="3" maxlength="500" placeholder="Ghi chú nội bộ (không dùng thông tin thật)">'+e(m.note||'')+'</textarea>')+'<button class="av-btn primary" type="submit">Lưu thay đổi</button><p role="status" data-msg></p></form></div>';
  q('[data-back]',panel).onclick=list;
  q('[data-member-form]',panel).onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,next=rows.map(x=>x.id===m.id?{...x,role:f.elements.role.value,status:f.elements.status.value,note:f.elements.note.value.trim()}:x);if(!sessionStore.set('tlu_demo_members_v4',next)){q('[data-msg]',f).textContent='Không thể lưu phiên thử nghiệm.';return;}rows=next;list();notify('Đã cập nhật thành viên mẫu.')};
 }
 list();
}
