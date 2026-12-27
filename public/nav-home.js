(() => {
  const header=document.querySelector('header'), searchForm=document.getElementById('nav-search');
  if(!header||!searchForm)return;
  const input=document.getElementById('nav-search-input');
  const favButton=document.getElementById('nav-favorites');
  const bellButton=document.getElementById('nav-notifications');
  const favCount=document.getElementById('favorite-count');
  const bellCount=document.getElementById('notification-count');
  const account=document.getElementById('nav-account');
  const cartCount=document.getElementById('cart-count');
  if(cartCount){
    const syncCartBadge=()=>{cartCount.hidden=(Number(cartCount.textContent)||0)===0};
    new MutationObserver(syncCartBadge).observe(cartCount,{childList:true,characterData:true,subtree:true});
    syncCartBadge();
  }
  const staticPages=[
    {title:'Trang chủ',href:'index.html',kind:'Trang'},
    {title:'Giới thiệu',href:'gioi-thieu.html',kind:'Trang'},
    {title:'Dịch vụ 3D',href:'dich-vu.html',kind:'Trang'},
    {title:'Kho file 3D',href:'kho-file.html',kind:'Trang'},
    {title:'Tin tức',href:'tin-tuc.html',kind:'Trang'},
    {title:'Kiến thức 3D',href:'kien-thuc.html',kind:'Trang'},
    {title:'Liên hệ',href:'lien-he.html',kind:'Trang'}
  ];
  let runtime=window.TLU_RUNTIME_DATA||window.TLU_DATA||{products:[],articles:[]};
  const get=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback}catch{return fallback}};
  const set=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const products=()=>Array.isArray(runtime.products)?runtime.products.filter(p=>p.active!==false):[];
  const articles=()=>Array.isArray(runtime.articles)?runtime.articles.filter(a=>a.published!==false):[];
  const favorites=()=>get('tlu_favorites',[]).filter(x=>typeof x==='string');
  const news=()=>articles().filter(a=>a.type==='Tin tức');
  const badge=(element,count)=>{element.textContent=String(count);element.hidden=count===0};
  const title=document.createElement('h2'),close=document.createElement('button'),head=document.createElement('div'),list=document.createElement('div'),panel=document.createElement('div');
  panel.className='nav-popover';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-live','polite');
  head.className='nav-popover-head';close.className='nav-popover-close';close.type='button';close.setAttribute('aria-label','Đóng');close.textContent='×';head.append(title,close);
  list.className='nav-popover-list';panel.append(head,list);header.append(panel);
  const searchPanel=document.createElement('div');
  searchPanel.id='nav-search-suggestions';searchPanel.className='nav-search-suggestions';searchPanel.hidden=true;
  searchPanel.setAttribute('role','region');searchPanel.setAttribute('aria-label','Gợi ý tìm kiếm');
  input.setAttribute('aria-controls',searchPanel.id);searchForm.append(searchPanel);
  let mode='';
  function closePanel(){panel.hidden=true;searchPanel.hidden=true;mode='';favButton.setAttribute('aria-expanded','false');bellButton.setAttribute('aria-expanded','false')}
  function openPanel(nextMode,label){closePanel();mode=nextMode;title.textContent=label;list.replaceChildren();panel.hidden=false;favButton.setAttribute('aria-expanded',String(nextMode==='favorites'));bellButton.setAttribute('aria-expanded',String(nextMode==='notifications'))}
  function empty(message){const p=document.createElement('p');p.className='nav-popover-empty';p.textContent=message;list.append(p)}
  function row(label,href,kind,action){const item=document.createElement('div');item.className='nav-popover-row';const a=document.createElement('a');a.href=href;a.textContent=label;if(kind){const small=document.createElement('small');small.textContent=kind;a.append(small)}item.append(a);if(action){const button=document.createElement('button');button.type='button';button.textContent=action.label;button.setAttribute('aria-label',action.aria);button.addEventListener('click',action.onClick);item.append(button)}list.append(item)}
  function updateFavoriteUI(){const ids=favorites();badge(favCount,ids.length);document.querySelectorAll('.nav-save').forEach(b=>{const active=ids.includes(b.dataset.favoriteId);b.setAttribute('aria-pressed',String(active));const symbol=active?'♥':'♡';if(b.textContent!==symbol)b.textContent=symbol;b.setAttribute('aria-label',active?'Bỏ khỏi yêu thích':'Thêm vào yêu thích')})}
  function showFavorites(){openPanel('favorites','File yêu thích');const ids=favorites();const found=ids.map(id=>products().find(p=>p.id===id)).filter(Boolean);if(!found.length){empty('Chưa có file yêu thích. Hãy nhấn biểu tượng trái tim trên một file 3D.');return}found.forEach(p=>row(p.name,'san-pham.html?id='+encodeURIComponent(p.id),p.price?'File trả phí':'File miễn phí',{label:'Xóa',aria:'Bỏ '+p.name+' khỏi yêu thích',onClick:()=>{set('tlu_favorites',favorites().filter(id=>id!==p.id));updateFavoriteUI();showFavorites()}}))}
  function updateNotifications(){const seen=get('tlu_seen_news',[]);badge(bellCount,news().filter(a=>!seen.includes(a.id)).length)}
  function showNotifications(){openPanel('notifications','Thông báo');const items=news();if(!items.length)empty('Hiện chưa có thông báo mới.');items.forEach(a=>row(a.title,(window.TLU_ARTICLE_URL?.(a.id)||'bai-viet.html?id='+encodeURIComponent(a.id)),'Tin tức'));set('tlu_seen_news',items.map(a=>a.id));updateNotifications()}
  const normalize=value=>String(value??'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim();
  const productHref=p=>'san-pham.html?id='+encodeURIComponent(p.id);
  const money=p=>Number(p.price)>0?Number(p.price).toLocaleString('vi-VN')+' ₫':'Miễn phí';
  function searchImage(value){
    const v=String(value||''),projectUrl=window.TLU_CONFIG?.supabaseUrl;
    if(!projectUrl&&v.length<1200000&&/^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(v))return v;
    if(/^[\p{L}\p{N} ._()~-]+\.(png|jpe?g|webp|avif|gif)$/iu.test(v)&&!v.includes('..'))return new URL('assets/'+encodeURIComponent(v),document.baseURI).href;
    if(projectUrl){try{const u=new URL(v),p=new URL(projectUrl);if(u.protocol==='https:'&&u.origin===p.origin&&u.pathname.startsWith('/storage/v1/object/public/article-media/')&&/\.(png|jpe?g|webp|avif|gif)$/i.test(u.pathname))return u.href}catch{}}
    return new URL('assets/hero.png',document.baseURI).href;
  }
  function suggestionRow(item){
    const a=document.createElement('a');a.href=item.href;a.className='nav-suggestion-row';
    if(item.image){const img=document.createElement('img');img.src=searchImage(item.image);img.alt='';img.loading='lazy';img.width=42;img.height=42;a.append(img)}
    const label=document.createElement('span');label.className='nav-suggestion-label';
    const name=document.createElement('strong');name.textContent=item.title;
    const detail=document.createElement('small');detail.textContent=item.kind;
    label.append(name,detail);a.append(label);
    if(item.price){const price=document.createElement('span');price.className='nav-suggestion-price';price.textContent=item.price;a.append(price)}
    searchPanel.append(a);
  }
  function showSearch(){
    const q=normalize(input.value);
    if(!q){if(mode==='search')closePanel();return}
    closePanel();mode='search';searchPanel.replaceChildren();
    const words=q.split(' ');
    const score=(name,fields)=>{const heading=normalize(name),all=normalize([name,...fields].join(' '));if(!words.every(w=>all.includes(w)))return 0;return heading===q?5:heading.startsWith(q)?4:heading.includes(q)?3:words.every(w=>heading.includes(w))?2:1};
    const matches=[
      ...products().map(p=>({title:p.name,href:productHref(p),kind:p.category||'File 3D',price:money(p),image:p.image,score:score(p.name,[p.category,p.description,p.format])})),
      ...articles().map(a=>({title:a.title,href:(window.TLU_ARTICLE_URL?.(a.id)||'bai-viet.html?id='+encodeURIComponent(a.id)),kind:a.type||'Bài viết',image:a.image,score:score(a.title,[a.excerpt,a.type])})),
      ...staticPages.map(p=>({...p,score:score(p.title,[])}))
    ].filter(m=>m.score>0).sort((a,b)=>b.score-a.score).slice(0,7);
    if(matches.length){matches.forEach(suggestionRow)}
    else{
      const message=document.createElement('p');message.className='nav-search-empty';message.setAttribute('role','status');message.textContent='Không tìm thấy kết quả phù hợp.';searchPanel.append(message);
      const available=products().slice(0,3);
      if(available.length){const heading=document.createElement('p');heading.className='nav-search-label';heading.textContent='Sản phẩm gợi ý';searchPanel.append(heading);available.forEach(p=>suggestionRow({title:p.name,href:productHref(p),kind:p.category||'File 3D',price:money(p),image:p.image}))}
    }
    searchPanel.hidden=false;
  }
  function decorateCards(){document.querySelectorAll('.product-card').forEach(card=>{if(card.querySelector('.nav-save'))return;const href=card.querySelector('a[href*="san-pham.html?id="]')?.getAttribute('href');if(!href)return;const id=new URL(href,location.href).searchParams.get('id');if(!id)return;const button=document.createElement('button');button.className='nav-save';button.type='button';button.dataset.favoriteId=id;card.append(button)});updateFavoriteUI()}
  searchForm.addEventListener('submit',e=>{e.preventDefault();showSearch()});
  input.addEventListener('input',showSearch);
  input.addEventListener('focus',()=>{if(input.value.trim())showSearch()});
  searchForm.addEventListener('focusout',e=>{if(mode==='search'&&!searchForm.contains(e.relatedTarget))closePanel()});
  favButton.addEventListener('click',()=>mode==='favorites'?closePanel():showFavorites());
  bellButton.addEventListener('click',()=>mode==='notifications'?closePanel():showNotifications());
  close.addEventListener('click',closePanel);
  document.addEventListener('click',e=>{const save=e.target.closest('.nav-save');if(save){const ids=favorites(),id=save.dataset.favoriteId;set('tlu_favorites',ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);updateFavoriteUI();if(mode==='favorites')showFavorites();return}if(!e.target.closest('.nav-popover,.nav-search,.nav-favorite,.nav-notification'))closePanel()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='search'&&searchPanel.contains(document.activeElement))input.focus();closePanel()}});
  window.addEventListener('tlu:data-ready',()=>{runtime=window.TLU_RUNTIME_DATA||runtime;updateFavoriteUI();updateNotifications();decorateCards();if(mode==='search')showSearch();if(runtime.profile?.display_name||runtime.user?.email){const name=runtime.profile?.display_name||runtime.user.email;account.textContent=name.trim().charAt(0).toLocaleUpperCase('vi');account.setAttribute('aria-label','Tài khoản: '+name)}});
  const main=document.querySelector('main');if(main)new MutationObserver(decorateCards).observe(main,{childList:true,subtree:true});
  decorateCards();updateNotifications();
})();
