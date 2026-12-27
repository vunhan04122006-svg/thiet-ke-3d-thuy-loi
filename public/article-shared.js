export const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function slugify(v){return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'');}
// Browser modules live beside the public pages. Pinegrow serves them under /public/.
const siteBase=typeof document!=='undefined'?new URL('.',import.meta.url).pathname:'/';
export const sitePath=value=>siteBase+String(value||'').replace(/^\/+/, '');
const newsArticleIds = [
 'top-5-sai-lam-khi-in-3d-mo-hinh-do-an',
 'huong-dan-chuan-bi-file-in-3d-do-an-kien-truc',
 'quy-trinh-lam-sa-ban-kien-truc-tich-hop-den-led',
];
export const articleSection = a => newsArticleIds.includes(a.id) ? 'Tin tức' : 'Kiến thức 3D';
export function listedArticles(articles, section) {
 const published = articles.filter(a => a.published !== false);
 if (section === 'latest') return published;
 if (section === 'Tin tức') return newsArticleIds.map(id => published.find(a => a.id === id)).filter(Boolean);
 return published.filter(a => articleSection(a) === section);
}
export function safeImage(value,projectUrl=''){
 const v=String(value||'');
 if(!projectUrl&&v.length<1200000&&/^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(v))return v;
 if(/^[\p{L}\p{N} ._()~-]+\.(png|jpe?g|webp|avif|gif)$/iu.test(v)&&!v.includes('..'))return sitePath('assets/'+encodeURIComponent(v));
 if(projectUrl){try{const u=new URL(v),p=new URL(projectUrl);if(u.protocol==='https:'&&u.origin===p.origin&&u.pathname.startsWith('/storage/v1/object/public/article-media/')&&/\.(png|jpe?g|webp|avif|gif)$/i.test(u.pathname))return u.href;}catch{}}
 return sitePath('assets/hero.png');
}
export function blocksFrom(body){return (Array.isArray(body)?body:[]).map(x=>typeof x==='string'?{type:'p',text:x}:x&&typeof x==='object'?{type:['p','h2','h3','quote','list','link','ordered','image','intro','caption','table'].includes(x.type)?x.type:'p',text:String(x.text||''),href:String(x.href||''),src:String(x.src||''),alt:String(x.alt||''),caption:String(x.caption||''),headers:Array.isArray(x.headers)?x.headers.slice(0,12).map(v=>String(v??'')):undefined,rows:Array.isArray(x.rows)?x.rows.slice(0,100).filter(Array.isArray).map(r=>r.slice(0,12).map(v=>String(v??''))):undefined,runs:Array.isArray(x.runs)?x.runs.filter(r=>r&&typeof r==='object').map(r=>({text:String(r.text||''),...(r.bold?{bold:true}:{}),...(r.italic?{italic:true}:{}),...(r.href?{href:String(r.href)}:{})})):undefined}:null).filter(Boolean);}
export function safeLink(v){const s=String(v||'').trim();return /^\/?[a-z0-9-]+\.html(?:\?[a-z0-9%=&_-]+)?$/i.test(s)||/^\/bai-viet\/[a-z0-9-]+\/?$/i.test(s)?'/'+s.replace(/^\//,''):null;}
function inlineRuns(runs,text,editor=false){if(!runs?.length)return escapeHTML(text).replace(/\n/g,'<br>');return runs.map(r=>{let t=escapeHTML(r.text).replace(/\n/g,'<br>');if(r.bold)t='<strong>'+t+'</strong>';if(r.italic)t='<em>'+t+'</em>';const url=safeLink(r.href);if(url)t='<a href="'+escapeHTML(editor?url:sitePath(url))+'">'+t+'</a>';return t}).join('');}
export function renderBlocks(body,projectUrl='',editor=false){return blocksFrom(body).map(({type,text,href,runs,src,alt,caption,headers,rows})=>{
 if(type==='image'){if(!src)return '';return imageBlockMarkup({src,alt,caption},projectUrl,editor);}
 if(type==='table'){
  if(!headers?.length||!rows?.length)return '';
  return '<div class="article-table-wrap"><table class="article-data-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+escapeHTML(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+headers.map((_,i)=>'<td>'+escapeHTML(r[i]??'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 if(!text.trim())return '';const t=inlineRuns(runs,text,editor);
 if(type==='intro')return editor?'<p data-article-block="intro" class="article-excerpt">'+t+'</p>':'';
 if(type==='caption')return '<p data-article-block="caption" class="article-cover-caption">'+t+'</p>';
 if(type==='h2'||type==='h3')return '<'+type+'>'+t+'</'+type+'>';
 if(type==='quote')return '<blockquote>'+t+'</blockquote>';
 if(type==='list'||type==='ordered'){const tag=type==='ordered'?'ol':'ul';return '<'+tag+'>'+text.split('\n').filter(x=>x.trim()).map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</'+tag+'>';}
 if(type==='link'){const url=safeLink(href);return url?'<p><a class="textlink" href="'+escapeHTML(editor?url:sitePath(url))+'">'+t+'</a></p>':'<p>'+t+'</p>';}
 return '<p>'+t+'</p>';
 }).join('');}
export function imageBlockMarkup({src,alt,caption},projectUrl='',editor=false){const e=escapeHTML;return '<figure class="article-inline-image"'+(editor?' contenteditable="false" data-src="'+e(src)+'" data-alt="'+e(alt)+'" data-caption="'+e(caption)+'"':'')+'><img src="'+e(safeImage(src,projectUrl))+'" alt="'+e(alt)+'" loading="lazy">'+(caption?'<figcaption>'+e(caption)+'</figcaption>':'')+(editor?'<div class="av-figure-actions"><button type="button" data-edit-figure>Sửa ảnh / chú thích</button><button type="button" data-remove-figure>Xóa ảnh</button></div>':'')+'</figure>'; }
export function articleMarkup(a,projectUrl=''){
 const e=escapeHTML;const section=articleSection(a),cat=section==='Tin tức'?'tin-tuc.html':'kien-thuc.html';const time=a.published_at&&Number.isFinite(Date.parse(a.published_at))?new Date(a.published_at).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'';
 const blocks=blocksFrom(a.body),intro=blocks.find(b=>b.type==='intro'),caption=blocks.find(b=>b.type==='caption');
 const coverUrl=safeLink(caption?.href||caption?.runs?.find(r=>r.href)?.href);
 const cover='<img class="article-cover" src="'+e(safeImage(a.image,projectUrl))+'" alt="'+e(a.image_alt||a.title)+'">';
 return `<a class="textlink" href="${e(sitePath(cat))}">← ${e(section)}</a><h1>${e(a.title)}</h1><p class="article-byline">${e(a.author||'3D THỦY LỢI')}${time?' · '+e(time):''}</p><p class="article-excerpt">${intro?inlineRuns(intro.runs,intro.text):e(a.excerpt)}</p>${coverUrl?'<a class="article-cover-link" href="'+e(sitePath(coverUrl))+'">'+cover+'</a>':cover}${renderBlocks(a.body,projectUrl)}<div class="actions article-cta"><a href="${e(sitePath('kho-file.html'))}" class="btn primary">Khám phá kho file</a><a href="${e(sitePath('bao-gia.html'))}" class="btn secondary">Nhận tư vấn dịch vụ 3D</a></div>`;
}
export function seoFields(a,origin,projectUrl=''){
 const title=(a.seo_title||a.title)+' | 3D THỦY LỢI',description=a.seo_description||a.excerpt,canonical=new URL('/bai-viet/'+a.id+'/',origin).href,image=new URL(safeImage(a.image,projectUrl),origin).href;
 const ld={'@context':'https://schema.org','@type':'Article',headline:a.title,description,mainEntityOfPage:canonical,image:[image],author:{'@type':'Organization',name:a.author||'3D THỦY LỢI'},publisher:{'@type':'Organization',name:'3D THỦY LỢI'},...(a.published_at?{datePublished:a.published_at}:{}),...(a.updated_at?{dateModified:a.updated_at}:{})};return {title,description,canonical,image,ld};
}
export function seoHead(a,origin,projectUrl=''){const {title,description,canonical,image,ld}=seoFields(a,origin,projectUrl),e=escapeHTML;return `<title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${e(canonical)}"><meta property="og:type" content="article"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(canonical)}"><meta property="og:image" content="${e(image)}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`;}
