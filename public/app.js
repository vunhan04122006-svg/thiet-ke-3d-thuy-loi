const C=window.TLU_CONFIG||{},D=window.TLU_DATA;
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('vi-VN')+' ₫';
const query=new URLSearchParams(location.search), page=location.pathname.split('/').pop()||'index.html';
const storage={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const sessionStore={get(k,d){try{return JSON.parse(sessionStorage.getItem(k))??d}catch{return d}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};
let toastTimer;
function toast(message){const t=$('#toast');t.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',4000);}
function status(form,msg,error=false){let p=$('.status',form);if(p){p.textContent=msg;p.classList.toggle('error',error);}}
function fail(err){return err?.message||'Thao tác không thành công. Vui lòng thử lại.';}
let db=null,user=null,profile=null;
const configured=Boolean(/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(C.supabaseUrl||'')&&C.supabaseAnonKey);
let products=D.products.map(p=>({...p})),articles=D.articles.map(a=>({...a}));
let backendFailed=false;
const isDemo=()=>!configured;
const demoModeInfo='Chế độ thử nghiệm: không gửi thông tin cá nhân hoặc tạo giao dịch thật. Chỉ dùng dữ liệu giả để kiểm thử.';
function cart(){return storage.get('tlu_cart',[]).filter(id=>typeof id==='string');}
function saveCart(ids){storage.set('tlu_cart',[...new Set(ids)]);$('#cart-count').textContent=String(cart().length);}
const itemEvent=p=>({item_id:p.id,item_name:p.name,item_category:p.category,price:p.price,quantity:1});
let analyticsOn=false;
function enableAnalytics(){
 if(analyticsOn||!/^G-[A-Z0-9]+$/i.test(C.ga4Id||'')||isDemo()&&backendFailed)return;
 window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(C.ga4Id);document.head.append(script);
 window.gtag('js',new Date());window.gtag('config',C.ga4Id,{send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false});
 analyticsOn=true;
}
function event(name,params={}){if(analyticsOn)window.gtag('event',name,params);}
function setupConsent(){
 const banner=$('#cookie-banner'),enabled=/^G-[A-Z0-9]+$/i.test(C.ga4Id||'');
 if(enabled&&storage.get('tlu_analytics',null)===true)enableAnalytics();
 if(enabled&&storage.get('tlu_analytics',null)===null)banner.hidden=false;
 $('#accept-analytics').onclick=()=>{storage.set('tlu_analytics',true);banner.hidden=true;enableAnalytics();};
 $('#decline-analytics').onclick=()=>{storage.set('tlu_analytics',false);banner.hidden=true;if(analyticsOn)location.reload();};
 $('#consent-settings').onclick=()=>{if(enabled)banner.hidden=false;else toast('Chưa cấu hình mã GA4; hiện chưa bật đo lường từ Google.');};
}
function setupNav(){
 const nav=$('#nav'),toggle=$('.menu-toggle');toggle.onclick=()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));};
 $$('nav details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('nav details').filter(x=>x!==d).forEach(x=>x.open=false)}));
 document.addEventListener('click',e=>{if(!e.target.closest('nav'))$$('nav details').forEach(x=>x.open=false);});
 $$('nav a').forEach(a=>{if(a.getAttribute('href').split('?')[0]===page)a.setAttribute('aria-current','page');});
 const v=$('.hero-video'),b=$('.video-toggle');if(v&&b){if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.pause();b.hidden=true;}else b.onclick=()=>{if(v.paused){v.play().catch(()=>{});b.textContent='Ⅱ';b.setAttribute('aria-label','Tạm dừng video');}else{v.pause();b.textContent='▶';b.setAttribute('aria-label','Phát video');}};}
 for(const key of ['email','phone'])$$('[data-contact="'+key+'"]').forEach(el=>{if(C[key]) el.textContent=(key==='email'?'Email: ':'Điện thoại: ')+C[key];});
 saveCart(cart());
}
async function connect(){
 if(!configured){products=sessionStore.get('tlu_demo_products',products);articles=sessionStore.get('tlu_demo_articles',articles);return;}
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  db=createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const sess=await db.auth.getSession();if(sess.error)throw sess.error;user=sess.data.session?.user||null;
  if(user){const p=await db.from('profiles').select('id,display_name,role').eq('id',user.id).single();if(!p.error)profile=p.data;}
  const [p,a]=await Promise.all([db.from('products').select('id,name,category,price,format,image,file,description,license,active').eq('active',true),db.from('articles').select('id,type,title,image,excerpt,body').eq('published',true).order('created_at',{ascending:false})]);
  if(p.error||a.error)throw p.error||a.error;
  products=p.data;articles=a.data;
 }catch(e){console.error('Connection:',e);backendFailed=true;db=null;products=[];articles=[];toast('Không kết nối được Supabase. Kiểm tra config và SQL.');}
}
const validImage=src=>/^[a-zA-Z0-9._-]+\.png$/.test(src||'')?src:'hero.png';
const productUrl=id=>'san-pham.html?id='+encodeURIComponent(id);
const articleUrl=id=>'bai-viet.html?id='+encodeURIComponent(id);
function productCard(p){return `<article class="card product-card"><a href="${productUrl(p.id)}"><img src="assets/${esc(validImage(p.image))}" alt="${esc(p.name)}" loading="lazy"></a><div class="card-body"><div class="meta"><span class="tag ${p.price?'paid':''}">${p.price?'TRẢ PHÍ':'MIỄN PHÍ'}</span><span>${esc(p.format)}</span></div><h3><a href="${productUrl(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.category)} · File kỹ thuật số</p><div class="price">${p.price?fmt(p.price):'Miễn phí'}</div>${p.price?`<button class="btn secondary" data-add="${esc(p.id)}">Thêm vào giỏ</button>`:`<a href="${productUrl(p.id)}" class="btn secondary">Xem & tải file →</a>`}</div></article>`;}
function articleCard(a){return `<article class="card"><a href="${articleUrl(a.id)}"><img src="assets/${esc(validImage(a.image))}" alt="${esc(a.title)}" loading="lazy"></a><div class="card-body"><div class="meta">${esc(a.type)}</div><h3><a href="${articleUrl(a.id)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p><a href="${articleUrl(a.id)}" class="textlink">Đọc bài viết →</a></div></article>`;}
function empty(text){return '<div class="empty"><p>'+esc(text)+'</p><a href="kho-file.html" class="btn secondary">Khám phá kho file</a></div>';}
function renderLists(){
 $$('[data-products]').forEach(el=>{let t=el.dataset.products,p=products.filter(x=>x.active!==false);p=t==='free'?p.filter(x=>!x.price):t==='paid'?p.filter(x=>x.price):p.filter(x=>x.id!==query.get('id'));el.innerHTML=p.slice(0,el.closest('.free-files-showcase')?8:3).map(productCard).join('')||empty('Chưa có sản phẩm.');});
 $$('[data-articles]').forEach(el=>{let t=el.dataset.articles,a=t==='latest'?articles.filter(x=>x.published!==false).slice(0,el.dataset.showAll==='true'?undefined:3):articles.filter(x=>x.published!==false&&x.type===t);el.innerHTML=a.map(articleCard).join('')||'<p>Chưa có bài viết.</p>';});
}
function add(id){
 const p=products.find(x=>x.id===id&&x.price>0&&x.active!==false);if(!p)return;
 if(cart().includes(id)){toast('File đã có trong giỏ hàng.');return;}
 saveCart([...cart(),id]);event('add_to_cart',{currency:'VND',value:p.price,items:[itemEvent(p)]});toast('Đã thêm '+p.name+' vào giỏ hàng.');if($('#cart-view'))renderCart();
}
function remove(id){const p=products.find(x=>x.id===id);saveCart(cart().filter(x=>x!==id));if(p)event('remove_from_cart',{currency:'VND',value:p.price,items:[itemEvent(p)]});renderCart();}
function renderCatalog(){
 const el=$('#catalog');if(!el)return;const kind=$('#kind'),category=$('#category'),search=$('#search'),sort=$('#sort');
 if(['free','paid'].includes(query.get('loai')))kind.value=query.get('loai');
 const run=()=>{let p=products.filter(x=>x.active!==false);if(kind.value==='free')p=p.filter(x=>x.price===0);if(kind.value==='paid')p=p.filter(x=>x.price>0);if(category.value!=='all')p=p.filter(x=>x.category===category.value);const q=search.value.trim().toLocaleLowerCase('vi');if(q)p=p.filter(x=>[x.name,x.description,x.format].join(' ').toLocaleLowerCase('vi').includes(q));if(sort.value==='asc')p.sort((a,b)=>a.price-b.price);if(sort.value==='desc')p.sort((a,b)=>b.price-a.price);$('#catalog-count').textContent=p.length+' file 3D';el.innerHTML=p.map(productCard).join('')||'<p>Không tìm thấy mẫu phù hợp.</p>';};
 [kind,category,sort].forEach(x=>x.onchange=run);search.oninput=run;$('#clear-filter').onclick=()=>{kind.value=category.value='all';sort.value='default';search.value='';run();};run();
}
function safeFree(file){return /^downloads\/[a-z0-9-]+\.(zip|stl|obj|glb)$/.test(file||'');}
function renderProduct(){
 const el=$('#product-detail');if(!el)return;
 const p=products.find(x=>x.id===query.get('id'));if(!p){el.innerHTML=empty('Không tìm thấy file.');return;}
 document.title=p.name+' | 3D THỦY LỢI';$('meta[name=description]').content=p.description;
 el.innerHTML=`<div class="product-detail"><img class="product-image" src="assets/${esc(validImage(p.image))}" alt="${esc(p.name)}"><div class="product-info"><span class="eyebrow" style="color:#b75910">${esc(p.category)} · SẢN PHẨM SỐ</span><h1>${esc(p.name)}</h1><div class="price">${p.price?fmt(p.price):'Miễn phí'}</div><p>${esc(p.description)}</p><dl><dt>Định dạng</dt><dd>${esc(p.format)}</dd><dt>Giấy phép</dt><dd>${esc(p.license)}</dd><dt>Bàn giao</dt><dd>File kỹ thuật số — không bao gồm sản phẩm vật lý.</dd></dl><div class="actions">${p.price?`<button class="btn primary" data-add="${esc(p.id)}">Thêm vào giỏ hàng</button><button class="btn secondary" data-buy="${esc(p.id)}">Đặt mua file</button>`:safeFree(p.file)?`<a class="btn primary" data-download="${esc(p.id)}" href="${esc(p.file)}" download>Tải file miễn phí ↓</a>`:'<p>File đang cập nhật.</p>'}<a href="dieu-khoan.html" class="textlink">Điều khoản sử dụng</a></div><p class="muted" style="margin-top:17px">Kiểm tra đơn vị, tỷ lệ và lưới hình học trước khi in; không dùng như hồ sơ xây dựng.</p></div></div>`;
 event('view_item',{currency:'VND',value:p.price,items:[itemEvent(p)]});
}
function renderArticle(){const el=$('#article-detail');if(!el)return;if(!query.get('id')&&el.querySelector('[data-article-drafts]'))return;const a=articles.find(x=>x.id===query.get('id')&&x.published!==false);if(!a){el.innerHTML='<h1>Không tìm thấy bài viết</h1><a href="tin-tuc.html" class="btn secondary">Về Tin tức</a>';return;}document.title=a.title+' | 3D THỦY LỢI';el.innerHTML=`<span class="eyebrow" style="color:#b75910">${esc(a.type)}</span><h1>${esc(a.title)}</h1><p>${esc(a.excerpt)}</p><img src="assets/${esc(validImage(a.image))}" alt="${esc(a.title)}">${a.body.map(t=>'<p>'+esc(t)+'</p>').join('')}<div class="actions"><a href="kho-file.html" class="btn primary">Khám phá kho file</a><a href="bao-gia.html" class="btn secondary">Gửi yêu cầu</a></div>`;}
function selected(){return cart().map(id=>products.find(x=>x.id===id&&x.price>0&&x.active!==false)).filter(Boolean);}
function renderCart(){
 const el=$('#cart-view');if(!el)return;const list=selected(),total=list.reduce((s,p)=>s+p.price,0);
 if(!list.length){el.innerHTML=empty('Giỏ hàng chưa có file trả phí.');return;}
 el.innerHTML=`<div class="cart-layout"><section class="panel"><h2>File đã chọn (${list.length})</h2>${list.map(p=>`<div class="cart-row"><a href="${productUrl(p.id)}"><img src="assets/${esc(validImage(p.image))}" alt="${esc(p.name)}"></a><div><strong>${esc(p.name)}</strong><span class="muted">${esc(p.format)} · 1 giấy phép</span></div><strong>${fmt(p.price)}</strong><button class="remove" data-remove="${esc(p.id)}" aria-label="Xóa ${esc(p.name)}">Xóa</button></div>`).join('')}</section><aside class="panel"><h2>Tóm tắt đơn</h2><p>File số không phát sinh phí vận chuyển.</p><hr><div class="summary-total"><span>Tạm tính</span><span>${fmt(total)}</span></div><p class="muted">Giá tham khảo; chưa thu tiền.</p><a class="btn primary full" href="thanh-toan.html">Tiếp tục đặt mua →</a><a class="textlink" href="kho-file.html">Tiếp tục xem file</a></aside></div>`;
 event('view_cart',{currency:'VND',value:total,items:list.map(itemEvent)});
}
function demoOrders(){return sessionStore.get('tlu_demo_orders',[]);}
function demoSigned(){return sessionStore.get('tlu_demo_signed',false);}
function renderCheckout(){
 const el=$('#checkout-view');if(!el)return;const list=selected(),total=list.reduce((s,p)=>s+p.price,0);
 if(!list.length){el.innerHTML=empty('Bạn chưa chọn file.');return;}
 event('begin_checkout',{currency:'VND',value:total,items:list.map(itemEvent)});
 if(backendFailed){el.innerHTML='<div class="notice">Không kết nối được dữ liệu. Chưa thể đặt hàng.</div>';return;}
 if(!(user||isDemo()&&demoSigned())){el.innerHTML=`<div class="panel"><p>Đăng nhập để theo dõi đơn và nhận file sau khi được duyệt.</p><a href="tai-khoan.html?next=thanh-toan.html" class="btn primary">Đăng nhập / đăng ký</a></div>`;return;}
 el.innerHTML=`<form id="checkout-form" class="panel stack"><div class="notice">${isDemo()?demoModeInfo:'Đây là yêu cầu mua, không phải thanh toán tự động. Nhóm quản trị sẽ xác nhận trước khi cấp file.'}</div><h2>Đơn yêu cầu</h2>${list.map(p=>`<div class="summary-total"><span>${esc(p.name)}</span><span>${fmt(p.price)}</span></div>`).join('')}<hr><div class="summary-total"><span>Tổng dự kiến</span><span>${fmt(total)}</span></div><label class="check"><input type="checkbox" required> Tôi hiểu đây là sản phẩm số và đồng ý với <a href="dieu-khoan.html">điều khoản sử dụng file</a>.</label><button class="btn primary" type="submit">Gửi yêu cầu mua file</button><p class="status" role="status"></p></form>`;
 $('#checkout-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,btn=$('button[type=submit]',form);btn.disabled=true;try{
  let id;
  if(isDemo()){id='DEMO-'+Date.now().toString(36);sessionStore.set('tlu_demo_orders',[{id,status:'pending',total,items:list.map(p=>({product_id:p.id,name:p.name,price:p.price})),created_at:new Date().toISOString()},...demoOrders()]);}
  else{const r=await db.rpc('create_order',{product_ids:list.map(p=>p.id)});if(r.error)throw r.error;id=r.data;}
  event(isDemo()?'demo_lead':'generate_lead',{lead_type:'file_order',currency:'VND',value:total});saveCart([]);el.innerHTML=`<div class="panel"><h2>Đã ghi nhận yêu cầu ${isDemo()?'thử nghiệm':'mua file'}</h2><p>Mã yêu cầu: ${esc(id)}</p><p>Trạng thái: Chờ xác nhận. Chưa có thanh toán phát sinh.</p><a href="tai-khoan.html" class="btn primary">Theo dõi đơn của bạn →</a></div>`;
 }catch(err){status(form,fail(err),true);btn.disabled=false;}};
}
const nextPage=()=>query.get('next')==='thanh-toan.html'?'thanh-toan.html':'tai-khoan.html';
async function renderAccount(){
 const el=$('#account-view');if(!el)return;
 if(backendFailed){el.innerHTML='<div class="notice">Chưa kết nối được Supabase. Kiểm tra cấu hình.</div>';return;}
 if(isDemo()&&!demoSigned()){el.innerHTML=`<div class="panel stack"><h1>Thành viên</h1><div class="notice">${demoModeInfo}</div><p>Dùng tài khoản trải nghiệm để kiểm thử giỏ hàng, yêu cầu và khu vực thành viên. Không nhập mật khẩu hoặc email thật.</p><button class="btn primary" id="demo-login">Vào tài khoản demo</button><a href="quan-tri.html" class="textlink">Xem quản trị thử nghiệm</a></div>`;$('#demo-login').onclick=()=>{sessionStore.set('tlu_demo_signed',true);location.href=nextPage();};return;}
 if(!isDemo()&&!user){
  el.innerHTML=`<form id="auth-form" class="panel auth-grid"><h1 id="auth-title">Đăng nhập</h1><label class="field" id="display-field" hidden>Tên hiển thị<input name="display_name" maxlength="80"></label><label class="field">Email<input name="email" type="email" required autocomplete="email"></label><label class="field">Mật khẩu<input name="password" type="password" minlength="8" required autocomplete="current-password"></label><label class="check" id="register-consent" hidden><input type="checkbox" name="consent"> Đồng ý chính sách bảo mật.</label><button type="submit" class="btn primary" id="auth-submit">Đăng nhập</button><button type="button" id="auth-switch" class="btn secondary">Chưa có tài khoản? Đăng ký</button><p class="status" role="status"></p></form>`;
  let registering=false;const f=$('#auth-form');
  $('#auth-switch').onclick=()=>{registering=!registering;$('#auth-title').textContent=$('#auth-submit').textContent=registering?'Đăng ký':'Đăng nhập';$('#display-field').hidden=$('#register-consent').hidden=!registering;f.elements.display_name.required=registering;f.elements.consent.required=registering;f.elements.password.autocomplete=registering?'new-password':'current-password';$('#auth-switch').textContent=registering?'Đã có tài khoản? Đăng nhập':'Chưa có tài khoản? Đăng ký';};
  f.onsubmit=async e=>{e.preventDefault();let btn=$('#auth-submit');btn.disabled=true;try{let data=new FormData(f),email=data.get('email'),password=data.get('password'),r;if(registering){r=await db.auth.signUp({email,password,options:{data:{display_name:data.get('display_name')},emailRedirectTo:new URL('tai-khoan.html',location.href).href}});}else r=await db.auth.signInWithPassword({email,password});if(r.error)throw r.error;event(registering?'sign_up':'login',{method:'email'});if(r.data.session)location.href=nextPage();else status(f,'Kiểm tra email để xác nhận tài khoản.');}catch(err){status(f,fail(err),true);}finally{btn.disabled=false;}};
  return;
 }
 let orders=[];
 if(isDemo())orders=demoOrders();else{
  const r=await db.from('orders').select('id,status,total,created_at,order_items(product_id,name,price)').eq('user_id',user.id).order('created_at',{ascending:false});
  if(r.error){toast(fail(r.error));}else orders=r.data.map(o=>({...o,items:o.order_items}));
 }
 const statusText={pending:'Chờ xác nhận',approved:'Đã duyệt',cancelled:'Đã hủy'};
 el.innerHTML=`<div class="panel"><h1>Xin chào, ${esc(isDemo()?'Thành viên demo':profile?.display_name||'Thành viên')}</h1>${isDemo()?'<div class="notice">'+demoModeInfo+'</div>':''}<p>Vai trò: ${esc(isDemo()?'member':profile?.role||'member')}</p><div class="actions"><button id="logout" class="btn secondary">Đăng xuất</button>${isDemo()||['admin','editor'].includes(profile?.role)?'<a href="quan-tri.html" class="btn primary">Quản trị</a>':''}</div><hr><h2>Đơn yêu cầu của bạn</h2>${orders.map(o=>`<article class="order-card"><h3>Đơn ${esc(String(o.id).slice(0,12))} · ${esc(statusText[o.status]||o.status)}</h3><p>Tổng: ${fmt(o.total)}</p>${o.items.map(i=>`<p>${esc(i.name)} ${o.status==='approved'?(isDemo()?'— Quyền tải mô phỏng':`<button class="btn small secondary" data-paid-download="${esc(i.product_id)}">Tải file</button>`):''}</p>`).join('')}</article>`).join('')||'<p>Chưa có đơn yêu cầu.</p>'}<a href="kho-file.html" class="textlink">Khám phá kho file →</a></div>`;
 $('#logout').onclick=async()=>{if(isDemo())sessionStore.set('tlu_demo_signed',false);else await db.auth.signOut();location.reload();};
}
async function downloadPaid(id){
 if(!db||!user)return;
 const p=products.find(x=>x.id===id);
 try{const r=await db.from('product_files').select('object_path').eq('product_id',id).single();if(r.error)throw r.error;
 const s=await db.storage.from('paid-files').createSignedUrl(r.data.object_path,60,{download:true});if(s.error)throw s.error;
 event('tlu_file_download',{file_name:id,file_extension:p?.format||'file',file_type:'paid'});const a=document.createElement('a');a.href=s.data.signedUrl;a.rel='noopener';a.click();
 }catch(e){toast('Chưa có quyền tải hoặc file chưa được tải lên.');}
}
function setupForms(){
 $$('[data-lead]').forEach(f=>{
  $('.form-mode',f).textContent=isDemo()?demoModeInfo:backendFailed?'Chưa kết nối được dịch vụ gửi yêu cầu.':'Nhóm sẽ tiếp nhận yêu cầu của bạn qua hệ thống quản trị.';
  f.onsubmit=async e=>{e.preventDefault();let button=$('button[type=submit]',f);button.disabled=true;try{
   if(backendFailed)throw Error('Chưa kết nối dữ liệu. Vui lòng thử lại sau.');
   const data=Object.fromEntries(new FormData(f)),kind=f.dataset.lead;if(data.file_url&&!/^https:\/\//i.test(data.file_url))throw Error('Vui lòng sử dụng đường dẫn HTTPS.');
   if(isDemo()){const leads=sessionStore.get('tlu_demo_leads',[]);sessionStore.set('tlu_demo_leads',[{id:Date.now(),kind,name:'Người dùng thử',email:'demo@example.invalid',details:{service:data.service||kind,message:'Yêu cầu kiểm thử (không lưu nội dung cá nhân)'},status:'new'},...leads]);}
   else{const {name,email,phone,consent,...details}=data;const r=await db.from('leads').insert({kind,name,email,phone:phone||null,details});if(r.error)throw r.error;}
   event(isDemo()?'demo_lead':'generate_lead',{lead_type:kind});f.reset();status(f,isDemo()?'Đã ghi nhận thử nghiệm trong phiên này.':'Đã gửi yêu cầu. Nhóm sẽ phản hồi qua thông tin bạn cung cấp.');
  }catch(err){status(f,fail(err),true);}finally{button.disabled=false;}};
 });
 $$('[data-newsletter]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=$('button',f);b.disabled=true;try{if(backendFailed)throw Error('Chưa kết nối hệ thống.');if(isDemo()){sessionStore.set('tlu_demo_newsletters',sessionStore.get('tlu_demo_newsletters',0)+1);status(f,'Đã ghi nhận thử nghiệm; email không được lưu.');}else{const r=await db.from('newsletter').insert({email:new FormData(f).get('email')});if(r.error&&r.error.code!=='23505')throw r.error;status(f,'Đã ghi nhận đăng ký bản tin.');}event(isDemo()?'demo_lead':'generate_lead',{lead_type:'newsletter'});f.reset();}catch(err){status(f,fail(err),true);}finally{b.disabled=false;}});
}
async function renderAdmin(){
 const el=$('#admin-view');if(!el)return;
 if(backendFailed){el.innerHTML='<div class="notice">Chưa kết nối cơ sở dữ liệu.</div>';return;}
 if(!isDemo()&&!['admin','editor'].includes(profile?.role)){el.innerHTML='<div class="notice">Bạn cần tài khoản có quyền quản trị.</div><a href="tai-khoan.html" class="btn primary">Đăng nhập</a>';return;}
 const admin=isDemo()||profile?.role==='admin';
 el.innerHTML=`<div class="notice">${isDemo()?'Quản trị thử nghiệm: ai cũng có thể xem màn hình này; mọi thay đổi chỉ trong phiên trình duyệt. Không sử dụng dữ liệu thật.':'Quyền hiện tại: '+esc(profile.role)}</div><div class="admin-tabs">${['Sản phẩm','Bài viết',...(admin?['Đơn hàng','Khách hàng','Thành viên','Bản tin']:[])].map((t,i)=>`<button class="btn secondary" data-tab="${esc(t)}" aria-pressed="${i===0}">${esc(t)}</button>`).join('')}</div><div class="panel" id="admin-panel"></div>`;
 const panel=$('#admin-panel');
 async function show(tab){
  $$('[data-tab]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));panel.innerHTML='<p>Đang tải...</p>';
  try{
   if(tab==='Sản phẩm'){
    let rows;if(isDemo())rows=products;else{const r=await db.from('products').select('*').order('id');if(r.error)throw r.error;rows=r.data;}
    panel.innerHTML='<h2>Danh mục file</h2><p class="muted">Sửa tên, giá và trạng thái hiển thị. File trả phí được quản lý trong Storage riêng tư.</p><div class="table-scroll"><table class="admin-table"><thead><tr><th>Tên</th><th>Giá (VNĐ)</th><th>Hiển thị</th><th></th></tr></thead><tbody>'+rows.map(p=>`<tr data-admin-product="${esc(p.id)}"><td><input class="edit-name" value="${esc(p.name)}" maxlength="120"></td><td><input class="edit-price" type="number" min="0" max="100000000" value="${p.price}" ${p.file?'readonly':''}></td><td><input class="edit-active" type="checkbox" ${p.active?'checked':''}></td><td><button class="btn small primary" data-save-product="${esc(p.id)}">Lưu</button></td></tr>`).join('')+'</tbody></table></div><p class="status"></p>';
    $$('[data-save-product]',panel).forEach(b=>b.onclick=async()=>{try{const row=b.closest('tr'),id=b.dataset.saveProduct,name=$('.edit-name',row).value.trim(),price=Number($('.edit-price',row).value),active=$('.edit-active',row).checked;if(!name||!Number.isInteger(price)||price<0||price>100000000||(!rows.find(p=>p.id===id)?.file&&price===0))throw Error('Tên hoặc giá không hợp lệ.');if(isDemo()){products=products.map(p=>p.id===id?{...p,name,price,active}:p);sessionStore.set('tlu_demo_products',products);}else{const r=await db.from('products').update({name,price,active}).eq('id',id);if(r.error)throw r.error;}toast('Đã lưu sản phẩm.');}catch(e){toast(fail(e));}});
   }else if(tab==='Bài viết'){
    let rows;if(isDemo())rows=articles;else{const r=await db.from('articles').select('*').order('created_at',{ascending:false});if(r.error)throw r.error;rows=r.data;}
    panel.innerHTML=`<h2>Quản lý bài viết</h2><form id="post-form" class="stack"><label class="field">Mã bài viết (để trống tạo mới)<input name="id" placeholder="ma-bai-viet"></label><label class="field">Tiêu đề<input name="title" required maxlength="160"></label><label class="field">Loại<select name="type"><option>Tin tức</option><option>Kiến thức 3D</option></select></label><label class="field">Tóm tắt<input name="excerpt" required maxlength="260"></label><label class="field">Nội dung<textarea rows="5" name="body" required maxlength="10000"></textarea></label><label class="check"><input name="published" type="checkbox" checked> Xuất bản</label><button class="btn primary" type="submit">Lưu bài viết</button><p class="status"></p></form><hr><h3>Danh sách bài viết</h3>${rows.map(a=>`<div class="cart-row"><div><strong>${esc(a.title)}</strong><small>${esc(a.id)}</small></div><button class="btn small secondary" data-edit-post="${esc(a.id)}">Sửa</button></div>`).join('')}`;
    const f=$('#post-form');$$('[data-edit-post]',panel).forEach(b=>b.onclick=()=>{const a=rows.find(x=>x.id===b.dataset.editPost);for(let key of ['id','title','type','excerpt'])f.elements[key].value=a[key];f.elements.body.value=a.body.join('\n\n');f.elements.published.checked=a.published!==false;f.scrollIntoView({behavior:'smooth'});});
    f.onsubmit=async e=>{e.preventDefault();try{let d=Object.fromEntries(new FormData(f));let id=(d.id||'bai-'+Date.now().toString(36)).trim();if(!/^[a-z0-9-]+$/.test(id))throw Error('Mã chỉ gồm chữ thường, số, dấu gạch ngang.');const old=rows.find(x=>x.id===id),a={id,title:d.title,type:d.type,excerpt:d.excerpt,body:d.body.split(/\n\s*\n/).filter(Boolean),image:old?.image||'Bai-noi-bat-tu-file-den-mo-hinh.png',published:!!d.published};if(isDemo()){articles=[a,...articles.filter(x=>x.id!==id)];sessionStore.set('tlu_demo_articles',articles);}else{const r=await db.from('articles').upsert(a);if(r.error)throw r.error;}toast('Đã lưu bài viết');show(tab);}catch(err){status(f,fail(err),true);}};
   }else if(tab==='Đơn hàng'){
    let orders;if(isDemo())orders=demoOrders();else{const r=await db.from('orders').select('id,status,total,created_at,user_id,order_items(product_id,name,price)').order('created_at',{ascending:false});if(r.error)throw r.error;orders=r.data.map(o=>({...o,items:o.order_items}));}
    panel.innerHTML='<h2>Đơn hàng</h2><p class="muted">Chỉ duyệt đơn thật sau khi đã kiểm tra điều kiện và thỏa thuận thanh toán ngoài hệ thống. Demo không cấp file trả phí.</p>'+orders.map(o=>`<article class="order-card"><h3>${esc(o.id)} · ${fmt(o.total)}</h3><p>${o.items.map(i=>esc(i.name)).join(', ')}</p><p>Trạng thái: ${esc(o.status)}</p><button data-order-status="approved" data-order-id="${esc(o.id)}" class="btn small primary">Duyệt</button> <button data-order-status="cancelled" data-order-id="${esc(o.id)}" class="btn small secondary">Hủy</button></article>`).join('')+(orders.length?'':'<p>Chưa có đơn hàng.</p>');
    $$('[data-order-status]',panel).forEach(b=>b.onclick=async()=>{if(!confirm('Xác nhận thay đổi trạng thái đơn?'))return;try{if(isDemo())sessionStore.set('tlu_demo_orders',demoOrders().map(o=>o.id===b.dataset.orderId?{...o,status:b.dataset.orderStatus}:o));else{const r=await db.from('orders').update({status:b.dataset.orderStatus}).eq('id',b.dataset.orderId);if(r.error)throw r.error;}show(tab);}catch(e){toast(fail(e));}});
   }else if(tab==='Khách hàng'){
    let rows;if(isDemo())rows=sessionStore.get('tlu_demo_leads',[]);else{const r=await db.from('leads').select('*').order('created_at',{ascending:false});if(r.error)throw r.error;rows=r.data;}
    panel.innerHTML='<h2>Yêu cầu & phản hồi</h2>'+rows.map(l=>`<article class="order-card"><h3>${esc(l.name)} · ${esc(l.kind)}</h3><p>${esc(l.email)} ${esc(l.phone||'')}</p><div>${Object.entries(l.details||{}).map(([k,v])=>'<p><strong>'+esc(k)+'</strong>: '+esc(v)+'</p>').join('')}</div><label>Trạng thái <select data-lead-status="${esc(l.id)}"><option value="new"${l.status==='new'?' selected':''}>Mới</option><option value="responded"${l.status==='responded'?' selected':''}>Đã phản hồi</option></select></label></article>`).join('')+(rows.length?'':'<p>Chưa có yêu cầu.</p>');
    $$('[data-lead-status]',panel).forEach(s=>s.onchange=async()=>{try{if(isDemo())sessionStore.set('tlu_demo_leads',rows.map(l=>String(l.id)===s.dataset.leadStatus?{...l,status:s.value}:l));else{const r=await db.from('leads').update({status:s.value}).eq('id',s.dataset.leadStatus);if(r.error)throw r.error;}toast('Đã cập nhật phản hồi.');}catch(e){toast(fail(e));}});
   }else if(tab==='Thành viên'){
    if(isDemo()){panel.innerHTML='<h2>Phân quyền</h2><p>Admin — toàn quyền; Editor — sản phẩm và bài viết; Member — tài khoản và đơn của mình.</p><p>Danh sách tài khoản thật sẽ xuất hiện sau khi kết nối Supabase.</p>';return;}
    const r=await db.from('profiles').select('id,display_name,role');if(r.error)throw r.error;
    panel.innerHTML='<h2>Thành viên & phân quyền</h2>'+r.data.map(p=>`<div class="cart-row"><div><strong>${esc(p.display_name||'Thành viên')}</strong><small>${esc(p.id)}</small></div><select data-role="${esc(p.id)}" ${p.id===user.id?'disabled':''}>${['member','editor','admin'].map(v=>'<option'+(p.role===v?' selected':'')+'>'+v+'</option>').join('')}</select></div>`).join('');
    $$('[data-role]',panel).forEach(s=>s.onchange=async()=>{if(!confirm('Thay đổi quyền của người dùng này?')){show(tab);return;}const r=await db.rpc('set_member_role',{target_user:s.dataset.role,new_role:s.value});if(r.error)toast(fail(r.error));else toast('Đã cập nhật quyền');show(tab);});
   }else if(tab==='Bản tin'){
    if(isDemo()){panel.innerHTML='<h2>Bản tin</h2><p>Lượt đăng ký thử nghiệm: '+sessionStore.get('tlu_demo_newsletters',0)+'</p>';return;}
    const r=await db.from('newsletter').select('email,created_at').order('created_at',{ascending:false});if(r.error)throw r.error;
    panel.innerHTML='<h2>Người đăng ký bản tin</h2>'+r.data.map(n=>'<p>'+esc(n.email)+'</p>').join('');
   }
  }catch(e){panel.innerHTML='<p class="status error">'+esc(fail(e))+'</p>';}
 }
 $$('[data-tab]',el).forEach(b=>b.onclick=()=>show(b.dataset.tab));show('Sản phẩm');
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add],[data-buy],[data-remove],[data-download],[data-paid-download]');if(!a)return;
 if(a.dataset.add)add(a.dataset.add);else if(a.dataset.buy){add(a.dataset.buy);location.href='thanh-toan.html';}else if(a.dataset.remove)remove(a.dataset.remove);else if(a.dataset.download){const p=products.find(x=>x.id===a.dataset.download);if(p)event('tlu_file_download',{file_name:p.id,file_extension:p.file.split('.').pop(),file_type:'free'});}else if(a.dataset.paidDownload)downloadPaid(a.dataset.paidDownload);
});
const allArticlesButton=$('#show-all-articles');
if(allArticlesButton)allArticlesButton.addEventListener('click',()=>{
 const list=$('#home-articles');if(!list)return;
 const expanded=allArticlesButton.getAttribute('aria-expanded')==='true';
 list.dataset.showAll=String(!expanded);
 allArticlesButton.setAttribute('aria-expanded',String(!expanded));
 allArticlesButton.textContent=expanded?'Xem tất cả bài viết →':'Thu gọn bài viết ↑';
 const visible=articles.filter(x=>x.published!==false).slice(0,expanded?3:undefined);
 list.innerHTML=visible.map(articleCard).join('')||'<p>Chưa có bài viết.</p>';
});
setupNav();setupConsent();await connect();window.TLU_RUNTIME_DATA={products,articles,user,profile};window.dispatchEvent(new Event('tlu:data-ready'));renderLists();renderCatalog();renderProduct();renderArticle();renderCart();renderCheckout();setupForms();await renderAccount();await renderAdmin();
