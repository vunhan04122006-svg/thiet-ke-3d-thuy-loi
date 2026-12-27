import {escapeHTML as e,slugify,safeLink,renderBlocks,articleMarkup,safeImage,imageBlockMarkup} from './article-shared.js';
import {q,qa,head,btn,pill,date,field,thumb,empty,coverControl} from './admin-ui.js';

// Store structured text, never raw HTML. Every rendered run is escaped.
function serialize(root){
 const out=[];
 function runs(node,style={},a=[]){
  if(node.nodeType===Node.TEXT_NODE){if(node.textContent)a.push({text:node.textContent,...style});return a}
  if(node.nodeType!==Node.ELEMENT_NODE)return a;
  const t=node.tagName,st={...style};
  if(['B','STRONG'].includes(t)||node.style.fontWeight==='bold'||Number(node.style.fontWeight)>=600)st.bold=true;
  if(['I','EM'].includes(t)||node.style.fontStyle==='italic')st.italic=true;
  if(t==='A'){const url=safeLink(node.getAttribute('href'));if(url)st.href=url}
  if(t==='BR'){a.push({text:'\n',...st});return a}
  for(const child of node.childNodes)runs(child,st,a);return a;
 }
 function block(node){if(node.nodeType===Node.TEXT_NODE){const text=node.textContent.trim();if(text)out.push({type:'p',text});return}if(node.nodeType!==Node.ELEMENT_NODE)return;
  const tag=node.tagName;
  if(tag==='FIGURE'&&node.dataset.src){out.push({type:'image',src:node.dataset.src,alt:node.dataset.alt||'',caption:node.dataset.caption||''});return}
  if(tag==='DIV'&&node.classList.contains('article-table-wrap')){const table=node.querySelector('table');if(table)block(table);return}
  if(tag==='TABLE'){
   const headers=[...node.querySelectorAll('thead th')].map(c=>c.textContent.trim());
   const rows=[...node.querySelectorAll('tbody tr')].map(r=>[...r.cells].map(c=>c.textContent.trim()));
   if(headers.length&&rows.length)out.push({type:'table',headers,rows});
   return;
  }
  if(tag==='UL'||tag==='OL'){const text=[...node.children].filter(x=>x.tagName==='LI').map(x=>x.innerText.trim()).filter(Boolean).join('\n');if(text)out.push({type:tag==='OL'?'ordered':'list',text});return}
  // Pasted/newline blocks can be nested under DIV; preserve their headings and lists.
  if(tag==='DIV'&&[...node.children].some(x=>['DIV','P','H2','H3','UL','OL','BLOCKQUOTE','FIGURE'].includes(x.tagName))){for(const c of node.childNodes)block(c);return;}
  const r=runs(node),text=r.map(x=>x.text).join('').trim();if(!text)return;
  const type=['intro','caption'].includes(node.dataset.articleBlock)?node.dataset.articleBlock:({H2:'h2',H3:'h3',BLOCKQUOTE:'quote'})[tag]||'p';
  const rich=r.some(x=>x.bold||x.italic||x.href);
  out.push({type,text,...(rich?{runs:r}:{})});
 }
 let inline=[];function flush(){if(!inline.length)return;const r=inline.flatMap(n=>runs(n)),text=r.map(x=>x.text).join('').trim();if(text)out.push({type:'p',text,...(r.some(x=>x.bold||x.italic||x.href)?{runs:r}:{})});inline=[];}
 for(const child of root.childNodes){if(child.nodeType===Node.TEXT_NODE||child.nodeType===Node.ELEMENT_NODE&&['SPAN','A','B','STRONG','I','EM','BR'].includes(child.tagName))inline.push(child);else{flush();block(child)}}flush();return out;
}

export function renderCms(panel,{initial,db,demo,projectUrl,onSaved,notify,assetNames=[],startNew=false}){
 let rows=initial.slice(),search='',filter='all',cover=null,editing=false,dirty=false;
 const status=a=>a.published===false?pill('Bản nháp'):pill('Đã xuất bản','live');
 function list(){
  cover?.dispose();cover=null;editing=false;dirty=false;
  panel.innerHTML=head('Bài viết','Quản lý tin tức và kiến thức 3D.',btn('+ Tạo bài viết','data-create',true))+'<div class="av-card flush"><div class="av-filters"><input type="search" data-search aria-label="Tìm bài viết" placeholder="Tìm bài viết" value="'+e(search)+'"><select data-filter aria-label="Trạng thái"><option value="all">Tất cả trạng thái</option><option value="published">Đã xuất bản</option><option value="draft">Bản nháp</option></select><span data-count class="av-count"></span></div><div data-list class="av-grid-scroll"></div></div>';
  q('[data-filter]',panel).value=filter;
  function draw(){const data=rows.filter(a=>(filter==='all'||(filter==='published')===(a.published!==false))&&[a.title,a.type].join(' ').toLowerCase().includes(search.toLowerCase()));q('[data-count]',panel).textContent=data.length+' bài viết';
   q('[data-list]',panel).innerHTML=data.length?'<table class="av-table"><thead><tr><th>Bài viết</th><th>Chuyên mục</th><th>Trạng thái</th><th>Cập nhật</th><th></th></tr></thead><tbody>'+data.map(a=>'<tr><td>'+thumb(a.image,a.title,'',projectUrl)+'</td><td>'+e(a.type)+'</td><td>'+status(a)+'</td><td>'+date(a.updated_at||a.published_at||a.created_at)+'</td><td><div class="av-actions">'+btn('Chỉnh sửa','data-edit="'+e(a.id)+'"')+'</div></td></tr>').join('')+'</tbody></table>':empty('Chưa có bài viết phù hợp','Thêm bài mới hoặc thay đổi bộ lọc.');
   qa('[data-edit]',panel).forEach(b=>b.onclick=()=>editor(rows.find(a=>a.id===b.dataset.edit)));
  }
  q('[data-create]',panel).onclick=()=>editor(null);q('[data-search]',panel).oninput=ev=>{search=ev.target.value;draw()};q('[data-filter]',panel).onchange=ev=>{filter=ev.target.value;draw()};draw();
 }
 function editor(a){editing=true;dirty=false;cover?.dispose();
  const val=v=>e(v||''),published=a&&a.published!==false;
  panel.innerHTML='<form data-form><div class="av-editor-head"><div><button type="button" class="av-back" data-back>← Tất cả bài viết</button><h2>'+(a?'Chỉnh sửa bài viết':'Tạo bài viết mới')+'</h2></div><div class="av-actions">'+(a?status(a):'')+btn('Xem trước','data-preview')+'<button class="av-btn" type="submit" value="draft">Lưu nháp</button><button class="av-btn primary" type="submit" value="publish">'+(published?'Cập nhật':'Xuất bản')+'</button></div></div><div class="av-message" role="status" data-message></div><div class="av-editor"><div><div class="av-card"><textarea class="av-title" aria-label="Tiêu đề bài viết" name="title" placeholder="Nhập tiêu đề bài viết..." rows="1" maxlength="160" required>'+val(a?.title)+'</textarea><div class="av-toolbar" role="toolbar" aria-label="Định dạng bài viết"><button type="button" data-block="p" aria-label="Đoạn văn">Đoạn văn</button><button type="button" data-block="h2" aria-label="Tiêu đề H2">H2</button><button type="button" data-block="h3" aria-label="Tiêu đề H3">H3</button><button type="button" data-cmd="bold" title="In đậm" aria-label="In đậm"><b>B</b></button><button type="button" data-cmd="italic" title="In nghiêng" aria-label="In nghiêng"><i>I</i></button><button type="button" data-cmd="insertUnorderedList" aria-label="Danh sách gạch đầu dòng">• Danh sách</button><button type="button" data-cmd="insertOrderedList" aria-label="Danh sách số">1. 2. 3.</button><button type="button" data-link>Liên kết</button><button type="button" class="av-add-figure" data-insert-image>+ Ảnh</button><button type="button" data-cmd="undo" aria-label="Hoàn tác">↶</button></div><div class="av-rich" data-rich contenteditable="true" role="textbox" aria-label="Nội dung bài viết" aria-multiline="true" data-placeholder="Bắt đầu viết nội dung của bạn…">'+renderBlocks(a?.body||[],projectUrl,true)+'</div><p class="av-hint">Gõ hoặc dán trực tiếp nội dung vào đây. Bôi đen hoặc đặt con trỏ trong đoạn rồi chọn H2/H3. Chọn + Ảnh để chèn ảnh ngay sau đoạn đang viết.</p></div><div class="av-preview" data-preview-area hidden></div></div><aside><div class="av-card"><h3>Thông tin bài viết</h3>'+field('Chuyên mục','<select name="type"><option'+(a?.type==='Tin tức'?' selected':'')+'>Tin tức</option><option'+(a?.type!=='Tin tức'?' selected':'')+'>Kiến thức 3D</option></select>')+field('Tác giả','<input name="author" value="'+val(a?.author||'3D THỦY LỢI')+'" maxlength="100">')+'<h3>Ảnh đại diện</h3><div data-cover></div></div><div class="av-card"><h3>SEO & hiển thị</h3><p class="av-hint">Tự động tạo SEO từ tiêu đề và nội dung. Bạn có thể tùy chỉnh khi cần.</p><div class="av-google"><span data-google-url></span><strong data-google-title></strong><p data-google-desc></p></div><details class="av-seo"><summary>Tùy chỉnh SEO</summary><div class="av-seo-body">'+field('Đường dẫn bài viết','<input name="id" value="'+val(a?.id)+'" '+(a?'readonly':'')+' placeholder="Tự động tạo">')+field('Tiêu đề SEO','<input name="seo_title" maxlength="160" value="'+val(a?.seo_title)+'" placeholder="Tự động">')+field('Mô tả Google','<textarea name="seo_description" maxlength="260" rows="3" placeholder="Tự động">'+val(a?.seo_description)+'</textarea>')+field('Tóm tắt bài viết','<textarea name="excerpt" maxlength="260" rows="3" placeholder="Tự động lấy từ nội dung">'+val(a?.excerpt)+'</textarea>')+field('Mô tả ảnh (ALT)','<input name="image_alt" maxlength="180" value="'+val(a?.image_alt)+'" placeholder="Tự động lấy tiêu đề">')+'</div></details></div></aside></div></form>';
  const f=q('[data-form]',panel),rich=q('[data-rich]',f),msg=q('[data-message]',f),get=k=>f.elements[k].value.trim();
  cover=coverControl(q('[data-cover]',f),{assetNames,initial:a?.image||'Bai-noi-bat-tu-file-den-mo-hinh.png',projectUrl,demo,kind:'articles'});
  const message=(t,bad=false)=>{msg.textContent=t;msg.classList.toggle('error',bad)};
  let selection=null;const remember=()=>{const s=window.getSelection();if(s.rangeCount&&rich.contains(s.anchorNode))selection=s.getRangeAt(0).cloneRange()};rich.addEventListener('mouseup',remember);rich.addEventListener('keyup',remember);rich.addEventListener('input',remember);
  const restore=()=>{rich.focus();if(selection&&rich.contains(selection.startContainer)){const s=window.getSelection();s.removeAllRanges();s.addRange(selection)}};
  qa('[data-cmd],[data-link],[data-block],[data-insert-image]',f).forEach(b=>b.onmousedown=ev=>ev.preventDefault());
  qa('[data-cmd]',f).forEach(b=>b.onclick=()=>{restore();document.execCommand(b.dataset.cmd,false,null);remember();dirty=true;update()});
  qa('[data-block]',f).forEach(b=>b.onclick=()=>{restore();document.execCommand('formatBlock',false,b.dataset.block);remember();dirty=true;update()});
  q('[data-link]',f).onclick=()=>{remember();const raw=prompt('Nhập đường dẫn nội bộ, ví dụ bao-gia.html');if(raw===null)return;const href=safeLink(raw);if(!href){message('Vui lòng nhập đường dẫn nội bộ hợp lệ.',true);return}restore();if(window.getSelection().isCollapsed)document.execCommand('insertText',false,href);else document.execCommand('createLink',false,href);dirty=true;update()};

  // Insert a structured image after the currently selected editor block.
  let mediaPicker=null;
  function pickImage(existing=null){
   remember();let marker=selection?.startContainer;
   if(marker?.nodeType===Node.TEXT_NODE)marker=marker.parentElement;
   while(marker&&marker!==rich&&marker.parentElement!==rich)marker=marker.parentElement;
   if(!marker||marker===rich||!rich.contains(marker))marker=null;
   mediaPicker?.remove();
   const dialog=document.createElement('dialog');dialog.className='av-media-dialog';dialog.setAttribute('aria-label','Chèn ảnh bài viết');
   const esc=e;dialog.innerHTML='<div class="av-dialog-head"><h3>'+(existing?'Sửa ảnh và chú thích':'Chèn ảnh vào bài viết')+'</h3><button type="button" class="av-btn" data-cancel>Đóng</button></div><div data-media-control></div><label class="av-field">Mô tả ảnh (ALT)<input data-alt maxlength="180" placeholder="Ví dụ: Mô hình kiến trúc trên bàn" value="'+esc(existing?.dataset.alt||'')+'"></label><label class="av-field">Chú thích bên dưới ảnh<input data-caption maxlength="220" placeholder="Ví dụ: Ảnh minh họa mô hình đồ án" value="'+esc(existing?.dataset.caption||'')+'"></label><p role="status" class="av-message" data-media-message></p><button type="button" class="av-btn primary" data-confirm-image>'+(existing?'Cập nhật ảnh':'Chèn ảnh')+'</button>';
   f.append(dialog);mediaPicker=dialog;
   const picker=coverControl(q('[data-media-control]',dialog),{assetNames,initial:existing?.dataset.src||'Kiem-tra-file-truoc-khi-in.png',projectUrl,demo,kind:'articles'});
   const cancel=()=>{picker.dispose();dialog.close();dialog.remove();mediaPicker=null};
   q('[data-cancel]',dialog).onclick=cancel;dialog.addEventListener('cancel',ev=>{ev.preventDefault();cancel()});
   q('[data-confirm-image]',dialog).onclick=async ev=>{
    const b=ev.currentTarget;b.disabled=true;try{
     const src=await picker.save(a?.id||makeId(get('title')),db);
     const alt=q('[data-alt]',dialog).value.trim()||get('title')||'Ảnh minh họa bài viết',caption=q('[data-caption]',dialog).value.trim();
     const holder=document.createElement('div');holder.innerHTML=imageBlockMarkup({src,alt,caption},projectUrl,true);const figure=holder.firstElementChild;
     if(existing&&rich.contains(existing))existing.replaceWith(figure);
     else{if(marker&&rich.contains(marker))marker.after(figure);else rich.append(figure);if(!figure.nextElementSibling){const para=document.createElement('p');para.append(document.createElement('br'));figure.after(para)}}
     dirty=true;cancel();update();
    }catch(err){q('[data-media-message]',dialog).textContent=err.message||'Không thể chèn ảnh.';b.disabled=false}
   };
   dialog.showModal();
  }
  q('[data-insert-image]',f).onclick=()=>pickImage();
  rich.addEventListener('click',ev=>{
   const remove=ev.target.closest('[data-remove-figure]'),edit=ev.target.closest('[data-edit-figure]');
   if(remove){remove.closest('figure').remove();dirty=true;update()}
   else if(edit)pickImage(edit.closest('figure'));
  });
   rich.onpaste=ev=>{ev.preventDefault();document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'));dirty=true;update()};
  rich.ondrop=ev=>ev.preventDefault();
  function makeId(title){let base=slugify(title)||'bai-viet',id=base,i=2;while(rows.some(r=>r.id===id&&r.id!==a?.id)){id=base.slice(0,93)+'-'+i++}return id}
  function payload(publish){const title=get('title').replace(/\s+/g,' '),body=serialize(rich),desc=body.filter(b=>b.type!=='image').map(b=>b.text).join(' ').replace(/\s+/g,' ').trim().slice(0,160);
   return {id:a?.id||get('id')||makeId(title),title,type:get('type'),author:get('author')||'3D THỦY LỢI',image:cover.value(),image_alt:get('image_alt')||title,excerpt:get('excerpt')||desc,seo_title:get('seo_title')||title,seo_description:get('seo_description')||get('excerpt')||desc,body,published:publish};
  }
  function update(){const p=payload(false);q('[data-google-url]',f).textContent=location.host+'/bai-viet/'+(p.id||'ten-bai-viet')+'/';q('[data-google-title]',f).textContent=(p.seo_title||'Tiêu đề bài viết')+' | 3D THỦY LỢI';q('[data-google-desc]',f).textContent=p.seo_description||'Mô tả bài viết sẽ được tạo tự động.';}
  f.addEventListener('input',()=>{dirty=true;if(!a&&!f.elements.id.dataset.manual)f.elements.id.value=makeId(get('title'));update()});f.elements.id.addEventListener('input',()=>f.elements.id.dataset.manual='1');
  q('[data-back]',f).onclick=()=>{if(!dirty||confirm('Thoát mà không lưu những thay đổi?'))list()};
  q('[data-preview]',f).onclick=()=>{const area=q('[data-preview-area]',f);area.hidden=!area.hidden;if(!area.hidden){area.innerHTML=articleMarkup(payload(false),projectUrl);const img=area.querySelector('img');if(img)img.src=cover.preview();area.scrollIntoView({behavior:'smooth',block:'start'})}};
  f.onsubmit=async ev=>{ev.preventDefault();const publish=ev.submitter?.value==='publish',p=payload(publish),buttons=qa('button[type=submit]',f);try{if(!p.title)throw Error('Nhập tiêu đề bài viết.');if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)||p.id.length>100)throw Error('Đường dẫn SEO không hợp lệ.');if(!a&&rows.some(r=>r.id===p.id))throw Error('Đường dẫn này đã được sử dụng.');if(publish&&!p.body.some(b=>b.type!=='image'&&b.text?.trim()))throw Error('Hãy viết nội dung bài viết trước khi xuất bản.');if(JSON.stringify(p.body.map(b=>b.type==='image'?{...b,src:b.src.startsWith('data:')?'demo-image':b.src}:b)).length>18000)throw Error('Nội dung quá dài, vui lòng chia bài.');buttons.forEach(b=>b.disabled=true);message('Đang lưu...');p.image=await cover.save(p.id,db);
   let saved;if(demo){saved={...p,published_at:publish?(a?.published_at||new Date().toISOString()):null,updated_at:new Date().toISOString()}}else{const res=await (a?db.from('articles').update(p).eq('id',a.id):db.from('articles').insert(p)).select().single();if(res.error)throw res.error;saved=res.data}
   const next=[saved,...rows.filter(x=>x.id!==p.id)];onSaved(next);rows=next;dirty=false;list();notify(publish?'Đã xuất bản bài viết'+(demo?' (thử nghiệm)':''):'Đã lưu bản nháp');
  }catch(err){message(err.message||'Không thể lưu bài viết.',true)}finally{buttons.forEach(b=>b.disabled=false)}};
  const titleBox=f.elements.title;const fitTitle=()=>{titleBox.style.height="auto";titleBox.style.height=titleBox.scrollHeight+"px"};titleBox.addEventListener("input",fitTitle);requestAnimationFrame(fitTitle);update();
 }
 list();if(startNew)editor(null);
}

