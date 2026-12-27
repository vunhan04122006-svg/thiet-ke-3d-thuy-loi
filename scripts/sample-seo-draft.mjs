import fs from 'node:fs';import {SAMPLE_ARTICLE as a} from '../public/demo-content.js';import {fileURLToPath} from 'node:url';
let q=x=>"'"+String(x).replace(/'/g,"''")+"'";
const cols=['id','type','title','image','excerpt','body','published','author','image_alt','seo_title','seo_description'];
const vals=cols.map(k=>k==='body'?q(JSON.stringify(a.body))+'::jsonb':k==='published'?'false':q(a[k]));
fs.writeFileSync(fileURLToPath(new URL('../supabase/sample-seo-draft.sql',import.meta.url)),'-- Optional: insert an SEO draft after upgrade-v2 and upgrade-v3. No fake accounts.\ninsert into public.articles('+cols.join(',')+') values ('+vals.join(',')+') on conflict(id) do nothing;\n');
