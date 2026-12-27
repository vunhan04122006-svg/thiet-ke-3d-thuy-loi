import {escapeHTML as e,safeImage} from './article-shared.js';
export const q=(s,r)=>r.querySelector(s),qa=(s,r)=>[...r.querySelectorAll(s)];
const paths={
 home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 post:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 box:'<path d="m12 3 9 5-9 5-9-5 9-5zm-9 5v8l9 5 9-5V8M12 13v8"/>',
 message:'<path d="M20 11a8 8 0 0 1-8 8H4l2.2-3.3A8 8 0 1 1 20 11z"/><path d="M8 9h8M8 13h5"/>',
 cart:'<path d="M3 4h2l2.2 11h11.7L22 7H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>'
};
export function ico(name){return '<span class="av-ico" aria-hidden="true"><svg viewBox="0 0 24 24">'+(paths[name]||paths.arrow)+'</svg></span>'}
export const icons={'Tổng quan':'home','Bài viết':'post','Sản phẩm':'box','Yêu cầu dịch vụ':'message','Đơn mua file':'cart','Thành viên':'users','Bản tin':'mail','Hộp thư & chatbot':'message'};
export function shell({admin,demo}){const group=(title,items)=>'<div class="av-group">'+e(title)+'</div>'+items.map(x=>'<button type="button" data-tab="'+e(x)+'" aria-pressed="false">'+ico(icons[x])+'<span>'+e(x)+'</span></button>').join('');
 return '<div class="admin-v3"><aside class="av-sidebar"><a href="index.html" class="av-brand"><img src="assets/tlu-brand.svg" alt=""><span><strong>3D THỦY LỢI</strong><small>Quản lý website</small></span></a><div class="av-menu" aria-label="Quản trị">'+group('Không gian làm việc',['Tổng quan'])+group('Nội dung & cửa hàng',['Bài viết','Sản phẩm'])+(admin?group('Kinh doanh',['Yêu cầu dịch vụ','Đơn mua file'])+group('Khách hàng',['Hộp thư & chatbot','Thành viên','Bản tin']):'')+'</div><div class="av-sidebottom"><a href="index.html">↗ Xem website</a><button id="admin-logout" type="button">↪ Đăng xuất / đổi vai trò</button></div></aside><div class="av-work"><div class="av-top"><strong data-section>Tổng quan</strong><div class="av-top-right"><span class="av-status '+(demo?'':'live')+'">'+(demo?'Thử nghiệm':'Đã kết nối')+'</span><a href="index.html" class="av-preview-link">Xem website ↗</a><span class="av-user" aria-label="Quản trị viên">QT</span></div></div><div class="av-main" id="admin-panel"></div></div></div>';
}
export const head=(title,secondary='',action='')=>'<div class="av-pagehead"><div><h2>'+e(title)+'</h2>'+(secondary?'<p>'+e(secondary)+'</p>':'')+'</div>'+action+'</div>';
export const btn=(label,attr='',primary=false)=>'<button type="button" class="av-btn '+(primary?'primary':'')+'" '+attr+'>'+e(label)+'</button>';
export const pill=(label,state='')=>'<span class="av-pill '+state+'">'+e(label)+'</span>';
export const fmt=n=>Number(n||0).toLocaleString('vi-VN')+' ₫';
export const date=v=>v&&!isNaN(Date.parse(v))?new Date(v).toLocaleDateString('vi-VN'):'—';
export const empty=(title,sub='')=>'<div class="av-empty"><strong>'+e(title)+'</strong>'+e(sub)+'</div>';
export const field=(label,input,help='')=>'<label class="av-field">'+e(label)+input+(help?'<small>'+e(help)+'</small>':'')+'</label>';
export const thumb=(src,title,sub='',projectUrl='')=>'<div class="av-thumbtitle"><img src="'+e(safeImage(src,projectUrl))+'" alt=""><div><strong>'+e(title)+'</strong>'+(sub?'<small>'+e(sub)+'</small>':'')+'</div></div>';
export function coverControl(root,{assetNames,initial,projectUrl,demo,kind='article'}){
 let value=initial||'hero.png',file=null,temporary=null;
 root.innerHTML='<div class="av-image-chooser"><img class="av-cover" data-image-preview src="'+e(safeImage(value,projectUrl))+'" alt="Ảnh đại diện"><label class="av-upload">Tải ảnh từ máy<input type="file" data-image-file accept="image/png,image/jpeg,image/webp,image/gif,image/avif"></label><select aria-label="Chọn ảnh có sẵn" data-image-asset><option value="">Chọn ảnh có sẵn</option>'+assetNames.map(n=>'<option value="'+e(n)+'"'+(value===n?' selected':'')+'>'+e(n)+'</option>').join('')+'</select><small class="av-hint">'+(demo?'Ảnh demo tối đa 800 KB; chỉ lưu trong phiên.':'Ảnh JPEG, PNG, WEBP, GIF, AVIF tối đa 5 MB. Ảnh này sẽ công khai.')+'</small><p class="av-message error" data-image-error hidden></p></div>';
 const pic=q('[data-image-preview]',root),status=q('[data-image-error]',root),upload=q('[data-image-file]',root),select=q('[data-image-asset]',root);
 function clear(){if(temporary)URL.revokeObjectURL(temporary);temporary=null;file=null;upload.value='';status.hidden=true}
 select.onchange=()=>{if(select.value){clear();value=select.value;pic.src=safeImage(value,projectUrl)}};
 upload.onchange=()=>{const f=upload.files[0];if(!f)return;const limit=demo?800*1024:5*1024*1024;if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)||f.size>limit){upload.value='';status.hidden=false;status.textContent='Ảnh không hợp lệ hoặc vượt quá dung lượng cho phép.';return;}if(temporary)URL.revokeObjectURL(temporary);temporary=URL.createObjectURL(f);pic.src=temporary;file=f;select.value='';status.hidden=true;};
 return {async save(id,db){if(!file)return value;if(demo){value=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(file)});return value}const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','image/gif':'gif'})[file.type],path=kind+'/'+id+'/'+crypto.randomUUID()+'.'+ext;const result=await db.storage.from('article-media').upload(path,file,{contentType:file.type,upsert:false});if(result.error)throw result.error;value=db.storage.from('article-media').getPublicUrl(path).data.publicUrl;return value;},preview(){return temporary||safeImage(value,projectUrl)},value(){return value},dispose:clear}
}
