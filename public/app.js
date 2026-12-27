import {mountChatWidget,renderChatAdmin} from './chat.js';
import {safeImage,articleMarkup,articleSection,listedArticles,seoFields,sitePath,escapeHTML as htmlEscape} from './article-shared.js';
import {renderCms} from './cms-v3.js';
import {renderProducts,freeHref} from './products-v3.js';
import {shell,head,btn,ico,icons,empty as avEmpty,pill as avPill} from './admin-ui.js';
import {renderAccountV2,leadStatus,leadKinds,allowedNext} from './account-v2.js';
import {ASSET_NAMES} from './cms-assets.js';
import {SAMPLE_ARTICLE} from './demo-content.js';
import {renderDemoMembers} from './demo-members.js';
import {renderServiceAdmin,demoLeadRows,saveDemoLeadRows} from './service-workflow.js';
const C=window.TLU_CONFIG||{},D=window.TLU_DATA;
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('vi-VN')+' ₫';
const query=new URLSearchParams(location.search), page=location.pathname.startsWith(sitePath('bai-viet/'))?'bai-viet.html':location.pathname.split('/').pop()||'index.html';
const storage={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const sessionStore={get(k,d){try{return JSON.parse(sessionStorage.getItem(k))??d}catch{return d}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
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
 if(!configured){const old=sessionStore.get('tlu_demo_products',[]);const byId=new Map((Array.isArray(old)?old:[]).map(p=>[p.id,p]));const retired=new Set(["nha-hai-tang", "khoi-kien-truc", "cau-vom", "sa-ban-do-thi", "thap-van-phong", "binh-decor"]);products=[...D.products.map(p=>({...p,...byId.get(p.id),...(retired.has(p.id)?{active:false,file:''}:{})})),...Array.from(byId.values()).filter(p=>!D.products.some(s=>s.id===p.id))];articles=sessionStore.get('tlu_demo_articles',articles);for(const article of D.articles.filter(x=>((x.id==='top-5-sai-lam-khi-in-3d-mo-hinh-do-an'||x.id==='huong-dan-chuan-bi-file-in-3d-do-an-kien-truc')||x.id==='quy-trinh-lam-sa-ban-kien-truc-tich-hop-den-led')))if(!articles.some(x=>x.id===article.id))articles=[article,...articles];if(!articles.some(a=>a.id===SAMPLE_ARTICLE.id))articles=[SAMPLE_ARTICLE,...articles];return;}
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  db=createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const sess=await db.auth.getSession();if(sess.error)throw sess.error;user=sess.data.session?.user||null;
  if(user){const p=await db.from('profiles').select('id,display_name,role').eq('id',user.id).single();if(!p.error)profile=p.data;}
  const [p,a]=await Promise.all([db.from('products').select('id,name,category,price,format,image,file,description,license,active').eq('active',true),db.from('articles').select('id,type,title,image,excerpt,body,published,author,image_alt,seo_title,seo_description,published_at,updated_at').eq('published',true).order('created_at',{ascending:false})]);
  if(p.error||a.error)throw p.error||a.error;
  products=p.data;articles=a.data;
 }catch(e){console.error('Connection:',e);backendFailed=true;db=null;products=[];articles=[];toast('Không kết nối được Supabase. Kiểm tra config và SQL.');}
}
const validImage=src=>/^[a-zA-Z0-9._-]+\.png$/.test(src||'')?src:'hero.png';
const productUrl=id=>'san-pham.html?id='+encodeURIComponent(id);
const articleUrl=id=>(C.seoRoutes===true&&configured||isDemo()&&!sessionStore.get('tlu_demo_articles',null)&&D.articles.some(a=>a.id===id))?sitePath('bai-viet/'+encodeURIComponent(id)+'/'):sitePath('bai-viet.html?id='+encodeURIComponent(id));
window.TLU_ARTICLE_URL=articleUrl;
function productCard(p){return `<article class="card product-card catalog-product"><a class="catalog-product-media" href="${productUrl(p.id)}"><img src="${esc(safeImage(p.image,C.supabaseUrl))}" alt="${esc(p.name)} — file 3D" loading="lazy"></a><div class="card-body"><div class="meta"><span>${esc(p.category)}</span><span class="catalog-format">${esc(p.format)}</span></div><h3><a href="${productUrl(p.id)}">${esc(p.name)}</a></h3><p>File thiết kế 3D kỹ thuật số</p><div class="catalog-product-bottom"><span class="price ${p.price?'':'catalog-free'}">${p.price?fmt(p.price):'Miễn phí'}</span>${p.price?`<button type="button" class="btn secondary" data-add="${esc(p.id)}">Thêm vào giỏ</button>`:`<a href="${productUrl(p.id)}" class="btn secondary">Xem &amp; tải file</a>`}</div></div></article>`;}
function articleCard(a){const href=articleUrl(a.id);return `<article class="card"><a href="${esc(href)}"><img src="${esc(safeImage(a.image,C.supabaseUrl))}" alt="${esc(a.image_alt||a.title)}" loading="lazy"></a><div class="card-body"><div class="meta">${esc(articleSection(a))}</div><h3><a href="${esc(href)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p><a href="${esc(href)}" class="textlink">Đọc bài viết →</a></div></article>`; }

const staticCardCache=new WeakMap();
function unchanged(row,kind){
 const source=(kind==='product'?D.products:D.articles).find(item=>item.id===row.id);
 return !configured&&!!source&&JSON.stringify(source)===JSON.stringify(row);
}
function cardRows(el,rows,kind){
 let cached=staticCardCache.get(el);
 if(!cached){
   cached=new Map($$('[data-static-'+kind+']',el).map(node=>[node.getAttribute('data-static-'+kind),node.cloneNode(true)]));
   staticCardCache.set(el,cached);
 }
 return rows.map(row=>{
   if(!unchanged(row,kind)||!cached.has(row.id))return kind==='product'?productCard(row):articleCard(row);
   const card=cached.get(row.id).cloneNode(true);
   $$('a[href]',card).forEach(a=>a.setAttribute('href',kind==='product'?productUrl(row.id):articleUrl(row.id)));
   if(kind==='article'){const meta=card.querySelector('.meta');if(meta)meta.textContent=articleSection(row);}
   // Prices and transactional IDs remain controlled by the data source.
   if(kind==='product'){
     const price=$('.price',card);if(price)price.textContent=row.price?fmt(row.price):'Miễn phí';
     $$('[data-add]',card).forEach(b=>b.dataset.add=row.id);
   }
   return card.outerHTML;
 }).join('');
}
function empty(text){return '<div class="empty"><p>'+esc(text)+'</p><a href="kho-file.html" class="btn secondary">Khám phá kho file</a></div>';}
function renderLists(){
 $$('[data-products]').forEach(el=>{let t=el.dataset.products,p=products.filter(x=>x.active!==false);if(t==='featured'){const ids=["tlu-den-1", "tlu-moc-khoa-2", "tlu-khay-hop-3", "tlu-hoa-3d-1", "tlu-binh-hoa-2", "tlu-nhan-vat-3"];const selected=ids.map(id=>p.find(x=>x.id===id)).filter(Boolean);p=[...selected,...p.filter(x=>!selected.some(y=>y.id===x.id))].slice(0,6);}else if(t==='free')p=p.filter(x=>!x.price);else if(t==='paid')p=p.filter(x=>x.price);else{const id=query.get('id')||$('#product-detail')?.dataset.defaultId,source=p.find(x=>x.id===id);p=p.filter(x=>x.id!==id).sort((a,b)=>Number(b.category===source?.category)-Number(a.category===source?.category));}el.innerHTML=cardRows(el,p.slice(0,t==='featured'?6:el.closest('.free-files-showcase')?8:3),'product')||empty('Chưa có sản phẩm.');});
 $$('[data-articles]').forEach(el=>{let t=el.dataset.articles,a=listedArticles(articles,t);if(t==='latest'&&el.dataset.showAll!=='true')a=a.slice(0,3);el.innerHTML=cardRows(el,a,'article')||'<p>Chưa có bài viết.</p>';});
}
function setupBlogSearch(){if(!['tin-tuc.html','kien-thuc.html'].includes(page))return;const list=$('[data-articles]',document);if(!list)return;let ui=list.previousElementSibling;if(!ui?.classList.contains('blog-filter')){ui=document.createElement('div');ui.className='blog-filter';ui.innerHTML='<label class="field">Tìm kiếm bài viết<input type="search" placeholder="Nhập từ khóa hoặc chủ đề…" aria-label="Tìm kiếm bài viết"></label><span class="muted" data-count></span>';list.before(ui);}const input=$('input',ui);if(!input)return;const run=()=>{const q=input.value.trim().toLocaleLowerCase('vi'),cat=list.dataset.articles;const found=listedArticles(articles,cat).filter(a=>[a.title,a.excerpt,articleSection(a)].join(' ').toLocaleLowerCase('vi').includes(q));list.innerHTML=cardRows(list,found,'article')||'<p>Không tìm thấy bài viết phù hợp.</p>';const count=$('[data-count]',ui);if(count)count.textContent=found.length+' bài viết';};input.oninput=run;run();}
function add(id){
 const p=products.find(x=>x.id===id&&x.price>0&&x.active!==false);if(!p)return;
 if(cart().includes(id)){toast('File đã có trong giỏ hàng.');return;}
 saveCart([...cart(),id]);event('add_to_cart',{currency:'VND',value:p.price,items:[itemEvent(p)]});toast('Đã thêm '+p.name+' vào giỏ hàng.');if($('#cart-view'))renderCart();
}
function remove(id){const p=products.find(x=>x.id===id);saveCart(cart().filter(x=>x!==id));if(p)event('remove_from_cart',{currency:'VND',value:p.price,items:[itemEvent(p)]});renderCart();}
function renderCatalog(){
 const el=$('#catalog');if(!el)return;const search=$('#search'),sort=$('#sort'),bar=$('.catalog-category-list'),rec=$('#catalog-recommend'),suggest=$('#catalog-suggestions');
 const norm=s=>String(s??'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');let selected='all';const categories=[...new Set(products.filter(p=>p.active!==false).map(p=>p.category))];
 for(const cat of categories){if(!$$('[data-category]',bar).some(b=>b.dataset.category===cat)){const b=document.createElement('button');b.type='button';b.className='catalog-chip';b.dataset.category=cat;b.textContent=cat;bar.append(b);}}
 const fromUrl=query.get('danh-muc');if(categories.includes(fromUrl))selected=fromUrl;
 const run=()=>{const all=products.filter(p=>p.active!==false);let p=all.filter(x=>(selected==='all'||x.category===selected)&&norm([x.name,x.category,x.description,x.format].join(' ')).includes(norm(search.value.trim())));if(sort.value==='asc')p.sort((a,b)=>a.price-b.price);if(sort.value==='desc')p.sort((a,b)=>b.price-a.price);$$('[data-category]',bar).forEach(b=>{b.classList.toggle('is-active',b.dataset.category===selected);b.setAttribute('aria-pressed',String(b.dataset.category===selected));});$('#catalog-count').textContent=p.length+' file 3D';el.innerHTML=cardRows(el,p,'product')||'<div class="catalog-empty"><strong>Không tìm thấy file phù hợp.</strong><p>Thử từ khóa khác hoặc xem các mẫu gợi ý.</p></div>';rec.hidden=Boolean(p.length)||!all.length;suggest.innerHTML=rec.hidden?'':cardRows(suggest,all.slice(0,4),'product');};
 bar.addEventListener('click',ev=>{const btn=ev.target.closest('[data-category]');if(!btn)return;selected=btn.dataset.category;run();});sort.onchange=run;search.oninput=run;$('#clear-filter').onclick=()=>{selected='all';sort.value='default';search.value='';run();};run();
}
function safeFree(file){return freeHref(file,C.supabaseUrl);}
function renderProduct(){
 const el=$('#product-detail');if(!el)return;
 const id=query.get('id')||el.dataset.defaultId;const p=products.find(x=>x.id===id&&x.active!==false);if(!p){el.innerHTML=empty('Không tìm thấy file.');return;}
 document.title=p.name+' | 3D THỦY LỢI';$('meta[name=description]').content=p.description;
 if(!(unchanged(p,'product')&&el.querySelector('[data-static-product-detail]')?.dataset.staticProductDetail===p.id))el.innerHTML=`<div class="product-detail"><div class="catalog-detail-media"><img class="product-image" src="${esc(safeImage(p.image,C.supabaseUrl))}" alt="${esc(p.name)}"></div><div class="product-info"><span class="eyebrow" style="color:#b75910">${esc(p.category)} · SẢN PHẨM SỐ</span><h1>${esc(p.name)}</h1><div class="price">${p.price?fmt(p.price):'Miễn phí'}</div><p>${esc(p.description)}</p><dl><dt>Định dạng</dt><dd>${esc(p.format)}</dd><dt>Giấy phép</dt><dd>${esc(p.license)}</dd><dt>Bàn giao</dt><dd>File kỹ thuật số — không bao gồm sản phẩm vật lý.</dd></dl><div class="actions">${p.price?`<button class="btn primary" data-add="${esc(p.id)}">Thêm vào giỏ hàng</button><button class="btn secondary" data-buy="${esc(p.id)}">Đặt mua file</button>`:safeFree(p.file)?`<a class="btn primary" data-download="${esc(p.id)}" href="${esc(safeFree(p.file))}" download>Tải file miễn phí ↓</a>`:'<p>File đang cập nhật.</p>'}<a href="dieu-khoan.html" class="textlink">Điều khoản sử dụng</a></div><p class="muted" style="margin-top:17px">Kiểm tra đơn vị, tỷ lệ, lưới hình học và thông số slicing trước khi in. Mẫu chưa được in thử thực tế.</p></div></div>`;
 event('view_item',{currency:'VND',value:p.price,items:[itemEvent(p)]});
}
function renderArticle(){const el=$('#article-detail');if(!el||el.dataset.seoRendered==='true')return;const id=query.get('id')||el.dataset.defaultId;if(!id){el.innerHTML='<h1>Tin tức và kiến thức 3D</h1><p>Khám phá bài viết, hướng dẫn và cập nhật mới từ 3D THỦY LỢI.</p><div class="grid three">'+articles.filter(a=>a.published!==false).map(articleCard).join('')+'</div>';return;}const a=articles.find(x=>x.id===id&&x.published!==false);if(!a){el.innerHTML='<h1>Không tìm thấy bài viết</h1><a href="tin-tuc.html" class="btn secondary">Về Tin tức</a>';return;}document.title=(a.seo_title||a.title)+' | 3D THỦY LỢI';const desc=$('meta[name=description]');if(desc)desc.content=a.seo_description||a.excerpt;if(!(el.dataset.defaultId===id&&unchanged(a,'article')))el.innerHTML=articleMarkup(a,C.supabaseUrl);}
function selected(){return cart().map(id=>products.find(x=>x.id===id&&x.price>0&&x.active!==false)).filter(Boolean);}
function renderCart(){
 const el=$('#cart-view');if(!el)return;const list=selected(),total=list.reduce((s,p)=>s+p.price,0);
 if(!list.length){el.innerHTML=empty('Giỏ hàng chưa có file trả phí.');return;}
 el.innerHTML=`<div class="cart-layout"><section class="panel"><h2>File đã chọn (${list.length})</h2>${list.map(p=>`<div class="cart-row"><a href="${productUrl(p.id)}"><img src="${esc(safeImage(p.image,C.supabaseUrl))}" alt="${esc(p.name)}"></a><div><strong>${esc(p.name)}</strong><span class="muted">${esc(p.format)} · 1 giấy phép</span></div><strong>${fmt(p.price)}</strong><button class="remove" data-remove="${esc(p.id)}" aria-label="Xóa ${esc(p.name)}">Xóa</button></div>`).join('')}</section><aside class="panel"><h2>Tóm tắt đơn</h2><p>File số không phát sinh phí vận chuyển.</p><hr><div class="summary-total"><span>Tạm tính</span><span>${fmt(total)}</span></div><p class="muted">Giá tham khảo; chưa thu tiền.</p><a class="btn primary full" href="thanh-toan.html">Tiếp tục đặt mua →</a><a class="textlink" href="kho-file.html">Tiếp tục xem file</a></aside></div>`;
 event('view_cart',{currency:'VND',value:total,items:list.map(itemEvent)});
}
function demoOrders(){return sessionStore.get('tlu_demo_orders',[]);}
function demoRole(){return sessionStore.get('tlu_demo_role',sessionStore.get('tlu_demo_signed',false)?'member':'');}
function setDemoRole(role){sessionStore.set('tlu_demo_role',role);sessionStore.set('tlu_demo_signed',role==='member');}
function demoSigned(){return demoRole()==='member';}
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
async function renderAccount(){return renderAccountV2($('#account-view'),{db,user,profile,demo:isDemo(),demoRole,setDemoRole,sessionStore,demoOrders,backendFailed,query,notify:toast,track:event});}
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
  const mode=$('.form-mode',f),needAccount=f.dataset.lead!=='lien-he',signed=isDemo()?demoSigned():Boolean(user);if(mode){mode.textContent=backendFailed?'Chưa kết nối được dịch vụ gửi yêu cầu.':isDemo()?demoModeInfo:'Yêu cầu của bạn sẽ được chuyển tới bộ phận quản trị.';if(needAccount&&!signed){const a=document.createElement('a');a.href='tai-khoan.html?next='+encodeURIComponent(page);a.className='textlink';a.textContent='Đăng nhập khách hàng trước khi gửi yêu cầu →';mode.after(a);}}
  f.onsubmit=async e=>{e.preventDefault();let button=$('button[type=submit]',f);button.disabled=true;try{
   if(backendFailed)throw Error('Chưa kết nối dữ liệu. Vui lòng thử lại sau.');
   const data=Object.fromEntries(new FormData(f)),kind=f.dataset.lead;if(kind!=='lien-he'&&!(isDemo()?demoSigned():user)){location.href='tai-khoan.html?next='+encodeURIComponent(page);return;}if(data.file_url&&!/^https:\/\//i.test(data.file_url))throw Error('Vui lòng sử dụng đường dẫn HTTPS.');
   if(isDemo()){const leads=demoLeadRows(sessionStore);saveDemoLeadRows(sessionStore,[{id:'YC-'+Date.now().toString(36),kind,name:'Khách hàng demo',email:'demo@example.invalid',demo_customer:true,user_id:'demo-customer',details:{service:data.service||kind,...(data.material?{material:data.material}:{}),...(data.quantity?{quantity:data.quantity}:{}),...(data.deadline?{deadline:data.deadline}:{}),message:'Yêu cầu kiểm thử (không lưu nội dung cá nhân)'},status:'new',created_at:new Date().toISOString(),response_note:''},...leads]);}
   else{const {name,email,phone,consent,...details}=data;const r=await db.from('leads').insert({kind,name,email,phone:phone||null,details,user_id:user?.id||null});if(r.error)throw r.error;}
   event(isDemo()?'demo_lead':'generate_lead',{lead_type:kind});f.reset();status(f,isDemo()?'Đã ghi nhận thử nghiệm trong phiên này.':'Đã gửi yêu cầu. Nếu đã đăng nhập, bạn có thể theo dõi trạng thái tại Tài khoản.');
  }catch(err){status(f,fail(err),true);}finally{button.disabled=false;}};
 });
 $$('[data-newsletter]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=$('button',f);b.disabled=true;try{if(backendFailed)throw Error('Chưa kết nối hệ thống.');if(isDemo()){sessionStore.set('tlu_demo_newsletters',sessionStore.get('tlu_demo_newsletters',0)+1);status(f,'Đã ghi nhận thử nghiệm; email không được lưu.');}else{const r=await db.from('newsletter').insert({email:new FormData(f).get('email')});if(r.error&&r.error.code!=='23505')throw r.error;status(f,'Đã ghi nhận đăng ký bản tin.');}event(isDemo()?'demo_lead':'generate_lead',{lead_type:'newsletter'});f.reset();}catch(err){status(f,fail(err),true);}finally{b.disabled=false;}});
}
async function renderAdmin(){
 const el=$('#admin-view');if(!el)return;
 if(backendFailed){el.innerHTML='<div class="notice">Chưa kết nối cơ sở dữ liệu.</div>';return;}
 if(isDemo()?demoRole()!=='admin':!['admin','editor'].includes(profile?.role)){el.innerHTML='<div class="notice">Khu vực dành riêng cho tài khoản được cấp quyền quản trị.</div><a href="tai-khoan.html?mode=admin&next=quan-tri.html" class="btn primary">Đăng nhập quản trị</a>'+(isDemo()&&demoSigned()?'<button class="btn secondary" id="switch-role">Đăng xuất khách hàng để thử vai trò quản trị</button>':'');const sw=$('#switch-role');if(sw)sw.onclick=()=>{setDemoRole("");location.href="tai-khoan.html?mode=admin&next=quan-tri.html";};return;}
 const admin=isDemo()||profile?.role==='admin';
 document.body.classList.add('admin-console');el.innerHTML=shell({admin,demo:isDemo()});
 $('#admin-logout').onclick=async()=>{if(isDemo())setDemoRole('');else await db.auth.signOut();location.href='tai-khoan.html';};
 const panel=$('#admin-panel');
 let cleanupChat=null;
 async function show(tab,startNew=false){
  if(cleanupChat){cleanupChat();cleanupChat=null;}
  $('[data-section]',el).textContent=tab;
  $$('[data-tab]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));panel.innerHTML='<p>Đang tải...</p>';
  try{
   if(tab==='Tổng quan'){let counts;if(isDemo()){counts=[['Bài viết',articles.length],['Sản phẩm',products.filter(p=>p.active!==false).length],...(admin?[['Yêu cầu dịch vụ',demoLeadRows(sessionStore).length],['Đơn mua file',demoOrders().length]]:[])];}else{const tables=[['Bài viết','articles'],['Sản phẩm','products'],...(admin?[['Yêu cầu dịch vụ','leads'],['Đơn mua file','orders']]:[])];const res=await Promise.all(tables.map(t=>db.from(t[1]).select('*',{count:'exact',head:true})));counts=res.map((r,i)=>[tables[i][0],r.error?'—':r.count??0]);}panel.innerHTML=head('Tổng quan',isDemo()?'Xin chào! Đây là dữ liệu thử nghiệm của website.':'Xin chào! Quản lý website của bạn tại đây.')+'<div class="av-metrics">'+counts.map(([label,n])=>'<button type="button" class="av-metric" data-jump="'+esc(label)+'">'+ico(icons[label])+'<span>'+esc(label)+'</span><strong>'+esc(n)+'</strong></button>').join('')+'</div><div class="av-card"><h3>Thao tác nhanh</h3><div class="av-quick"><button class="av-action" data-quick="Bài viết">'+ico('post')+' Tạo bài viết mới</button><button class="av-action" data-quick="Sản phẩm">'+ico('box')+' Thêm sản phẩm mới</button>'+(admin?'<button class="av-action" data-jump="Yêu cầu dịch vụ">'+ico('message')+' Xem yêu cầu của khách</button><button class="av-action" data-jump="Hộp thư &amp; chatbot">'+ico('message')+' Hộp thư &amp; chatbot</button>':'')+'</div></div><div class="av-card"><h3>Phân tích website</h3><p class="av-hint">Xem số lượt truy cập và hành vi người dùng thực tế trong Google Analytics.</p><a class="av-btn" href="https://analytics.google.com/" target="_blank" rel="noopener">Mở Google Analytics ↗</a></div>';$$('[data-jump]',panel).forEach(b=>b.onclick=()=>show(b.dataset.jump));$$('[data-quick]',panel).forEach(b=>b.onclick=()=>show(b.dataset.quick,true));
   }else if(tab==='Sản phẩm'){
    let rows;if(isDemo())rows=products;else{const r=await db.from('products').select('*').order('id');if(r.error)throw r.error;rows=r.data;}
    renderProducts(panel,{initial:rows,db,demo:isDemo(),admin,projectUrl:C.supabaseUrl,assetNames:ASSET_NAMES,startNew,notify:toast,onSaved:newRows=>{if(isDemo()){if(!sessionStore.set('tlu_demo_products',newRows))throw Error('Phiên thử nghiệm hết dung lượng. Chọn ảnh nhỏ hơn.');products=newRows;}else products=newRows.filter(p=>p.active!==false);window.TLU_RUNTIME_DATA={products,articles,user,profile};window.dispatchEvent(new Event('tlu:data-ready'));}});
   }else if(tab==='Bài viết'){
    let rows;if(isDemo())rows=articles;else{const r=await db.from('articles').select('*').order('created_at',{ascending:false});if(r.error)throw r.error;rows=r.data;}
    renderCms(panel,{initial:rows,db,demo:isDemo(),projectUrl:C.supabaseUrl,assetNames:ASSET_NAMES,startNew,notify:toast,onSaved:newRows=>{if(isDemo()){if(!sessionStore.set('tlu_demo_articles',newRows))throw Error('Phiên thử nghiệm hết dung lượng. Chọn ảnh nhỏ hơn.');articles=newRows;}else articles=newRows.filter(a=>a.published!==false);window.TLU_RUNTIME_DATA={products,articles,user,profile};window.dispatchEvent(new Event('tlu:data-ready'));}});
   }else if(tab==='Đơn mua file'){
    let orders,contacts=[];if(isDemo())orders=demoOrders();else{const r=await db.from('orders').select('id,status,total,created_at,user_id,order_items(product_id,name,price)').order('created_at',{ascending:false});if(r.error)throw r.error;orders=r.data.map(o=>({...o,items:o.order_items||[]}));const c=await db.rpc('admin_order_contacts');if(c.error)throw c.error;contacts=c.data||[];}
    panel.innerHTML=head('Đơn hàng','Kiểm tra và xác nhận yêu cầu mua file.')+'<p class="av-alert">Chỉ duyệt đơn thật sau khi đã xác nhận thanh toán. Demo không cấp file trả phí.</p>'+orders.map(o=>`<article class="order-card"><h3>${esc(o.id)} · ${fmt(o.total)}</h3><p>${o.items.map(i=>esc(i.name)).join(', ')}</p><p>Khách hàng: ${esc(isDemo()?'Khách hàng demo':(contacts.find(c=>c.user_id===o.user_id)?.display_name||'Khách hàng'))} ${esc(isDemo()?'':(contacts.find(c=>c.user_id===o.user_id)?.email||''))}</p><p>Trạng thái: ${esc(({pending:'Chờ xác nhận',approved:'Đã duyệt',cancelled:'Đã hủy'})[o.status]||o.status)}</p><button data-order-status="approved" data-order-id="${esc(o.id)}" class="btn small primary">Duyệt</button> <button data-order-status="cancelled" data-order-id="${esc(o.id)}" class="btn small secondary">Hủy</button></article>`).join('')+(orders.length?'':'<p>Chưa có đơn hàng.</p>');
    $$('[data-order-status]',panel).forEach(b=>b.onclick=async()=>{if(!confirm('Xác nhận thay đổi trạng thái đơn?'))return;try{if(isDemo())sessionStore.set('tlu_demo_orders',demoOrders().map(o=>o.id===b.dataset.orderId?{...o,status:b.dataset.orderStatus}:o));else{const r=await db.from('orders').update({status:b.dataset.orderStatus}).eq('id',b.dataset.orderId);if(r.error)throw r.error;}show(tab);}catch(e){toast(fail(e));}});
   }else if(tab==='Yêu cầu dịch vụ'){
    let rows;if(isDemo())rows=demoLeadRows(sessionStore);else{const r=await db.from('leads').select('*').order('created_at',{ascending:false});if(r.error)throw r.error;rows=r.data;}
    renderServiceAdmin(panel,{initial:rows,db,demo:isDemo(),sessionStore,notify:toast});
   }else if(tab==='Thành viên'){
    if(isDemo()){renderDemoMembers(panel,{sessionStore,notify:toast});return;}
    const r=await db.from('profiles').select('id,display_name,role');if(r.error)throw r.error;
    panel.innerHTML=head('Thành viên','Quản lý tài khoản và phân quyền.')+r.data.map(p=>`<div class="cart-row"><div><strong>${esc(p.display_name||'Thành viên')}</strong><small>${esc(p.id)}</small></div><select data-role="${esc(p.id)}" ${p.id===user.id?'disabled':''}>${['member','editor','admin'].map(v=>'<option'+(p.role===v?' selected':'')+'>'+v+'</option>').join('')}</select></div>`).join('');
    $$('[data-role]',panel).forEach(s=>s.onchange=async()=>{if(!confirm('Thay đổi quyền của người dùng này?')){show(tab);return;}const r=await db.rpc('set_member_role',{target_user:s.dataset.role,new_role:s.value});if(r.error)toast(fail(r.error));else toast('Đã cập nhật quyền');show(tab);});
   }else if(tab==='Hộp thư & chatbot'&&admin){
    cleanupChat=renderChatAdmin(panel,{db,demo:isDemo(),user,profile,notify:toast});
   }else if(tab==='Bản tin'){
    if(isDemo()){panel.innerHTML=head('Bản tin','Quản lý người đăng ký nhận thông tin.')+'<div class="av-card"><p>Lượt đăng ký thử nghiệm: '+sessionStore.get('tlu_demo_newsletters',0)+'</p></div>';return;}
    const r=await db.from('newsletter').select('email,created_at').order('created_at',{ascending:false});if(r.error)throw r.error;
    panel.innerHTML=head('Người đăng ký bản tin')+r.data.map(n=>'<p>'+esc(n.email)+'</p>').join('');
   }
  }catch(e){panel.innerHTML='<p class="status error">'+esc(fail(e))+'</p>';}
 }
 $$('[data-tab]',el).forEach(b=>b.onclick=()=>show(b.dataset.tab));show(admin&&query.get('tab')==='chat'?'Hộp thư & chatbot':'Tổng quan');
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
 list.innerHTML=cardRows(list,visible,'article')||'<p>Chưa có bài viết.</p>';
});
setupNav();setupConsent();await connect();window.TLU_RUNTIME_DATA={products,articles,user,profile};window.dispatchEvent(new Event('tlu:data-ready'));renderLists();setupBlogSearch();renderCatalog();renderProduct();renderArticle();renderCart();renderCheckout();setupForms();await renderAccount();await renderAdmin();mountChatWidget({db,demo:isDemo(),user,profile,backendFailed,demoRole,page});
