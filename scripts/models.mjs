import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const root=new URL('../',import.meta.url);
const target=(p)=>new URL(p,root);
const tri=(a,b,c,color)=>({v:[a,b,c],color});
function box(x,y,z,w,h,d,color){
  const p=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]];
  return [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]].flatMap(([a,b,c,e])=>[tri(p[a],p[b],p[c],color),tri(p[a],p[c],p[e],color)]);
}
const base=[213,222,230], blue=[104,150,172], white=[240,239,231], orange=[224,130,62], green=[124,164,142];
const block=[...box(-52,0,-29,104,5,58,base),...box(-42,5,-19,25,36,27,blue),...box(-9,5,-22,25,58,33,white),...box(23,5,-15,20,24,24,orange)];
const bridge=[...box(-68,0,-26,136,4,52,base),...box(-62,43,-15,124,6,30,blue),...box(-60,49,-15,120,4,3,white),...box(-60,49,12,120,4,3,white)];
for(const side of [-13,10]){
  // A continuous segmented arch with closed faces.
  for(let i=0;i<18;i++){
    let a=Math.PI*i/18,b=Math.PI*(i+1)/18;
    let p=(t,r,z)=>[r*Math.cos(t),4+r*.72*Math.sin(t),z];
    let q=[p(a,56,side),p(b,56,side),p(b,49,side),p(a,49,side),p(a,56,side+4),p(b,56,side+4),p(b,49,side+4),p(a,49,side+4)];
    for(let [x,y,z,w] of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7]]) bridge.push(tri(q[x],q[y],q[z],white),tri(q[x],q[z],q[w],white));
    if(i===0)bridge.push(tri(q[0],q[3],q[7],white),tri(q[0],q[7],q[4],white));
    if(i===17)bridge.push(tri(q[1],q[5],q[6],white),tri(q[1],q[6],q[2],white));
  }
}
for(const x of [-45,-25,0,25,45])for(const z of [-13,10]){let y=4+Math.sqrt(56*56-x*x)*.72;bridge.push(...box(x-1.5,y,z,3,Math.max(1,43-y),4,blue));}
const tower=[...box(-56,0,-40,112,5,80,base),...box(-52,5,-35,104,2,70,green)];
for(const [x,z,w,d,n] of [[-40,-25,29,32,11],[0,-24,23,29,15],[19,13,26,19,7]]){
  tower.push(...box(x,7,z,w,n*5,d,blue));
  for(let j=0;j<=n;j++)tower.push(...box(x-1,7+j*5,z-1,w+2,1.2,d+2,white));
  tower.push(...box(x+4,8+n*5,z+4,w-8,4,d-8,base));
}
const vase=[];
const n=96,levels=48, height=100;
function ring(j,i,inner){const t=j/levels,a=i/n*Math.PI*2,r=26+8*Math.sin(t*Math.PI)+3*Math.cos(12*a+2.4*t);const radius=r-(inner?2.4:0);return [radius*Math.cos(a),inner?3+t*(height-3):t*height,radius*Math.sin(a)];}
for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
  for(const inner of [false,true]){
    const a=ring(j,i,inner),b=ring(j,i+1,inner),c=ring(j+1,i+1,inner),d=ring(j+1,i,inner);
    vase.push(inner?tri(a,c,b,orange):tri(a,b,c,orange),inner?tri(a,d,c,orange):tri(a,c,d,orange));
  }
}
for(let i=0;i<n;i++){
 const a=ring(levels,i,false),b=ring(levels,i+1,false),c=ring(levels,i+1,true),d=ring(levels,i,true);
 vase.push(tri(a,d,c,orange),tri(a,c,b,orange),tri([0,0,0],ring(0,i+1,false),ring(0,i,false),orange),tri([0,3,0],ring(0,i,true),ring(0,i+1,true),orange));
}
function normal(v){const [a,b,c]=v,u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);let r=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...r)||1;return r.map(x=>x/l);}
function stl(mesh,file){
  let b=Buffer.alloc(84+mesh.length*50);b.write("3D THUY LOI - study model");b.writeUInt32LE(mesh.length,80);
  mesh.forEach((t,i)=>{let a=[...normal(t.v),...t.v.flat()];a.forEach((v,j)=>b.writeFloatLE(v,84+i*50+j*4));});
  fs.writeFileSync(target(file),b);
}
// Render the actual geometry as an isometric PNG, with a software z-buffer.
function png(mesh,file){
 const W=640,H=440;const rgba=Buffer.alloc(W*H*4);const zbuf=new Float32Array(W*H).fill(-Infinity);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let o=(y*W+x)*4;rgba[o]=239-Math.round(y/H*11);rgba[o+1]=244-Math.round(y/H*9);rgba[o+2]=247-Math.round(y/H*7);rgba[o+3]=255;}
 const project=([x,y,z])=>[(x-z)*.78,(x+z)*.33-y,y*.42+(x+z)*.8];
 let pts=mesh.flatMap(t=>t.v.map(project));
 const lo=[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1]))],hi=[Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
 const s=Math.min((W-100)/(hi[0]-lo[0]),(H-76)/(hi[1]-lo[1]));
 const proj=v=>{const q=project(v);return [(q[0]-(lo[0]+hi[0])/2)*s+W/2,(q[1]-(lo[1]+hi[1])/2)*s+H/2,q[2]];};
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 for(let t of mesh){
  const [a,b,c]=t.v.map(proj),den=cross(a,b,c);if(Math.abs(den)<.001)continue;
  const N=normal(t.v),shade=.68+.32*Math.abs(N[0]*.35+N[1]*.85+N[2]*.38);
  for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)
   for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));x++){
    const p=[x+.5,y+.5],u=cross(b,c,p)/den,v=cross(c,a,p)/den,w=1-u-v;if(Math.min(u,v,w)<-.0001)continue;
    const z=u*a[2]+v*b[2]+w*c[2],ind=y*W+x;if(z<=zbuf[ind])continue;zbuf[ind]=z;const o=ind*4;
    for(let j=0;j<3;j++)rgba[o+j]=Math.round(t.color[j]*shade);
   }
 }
 const crc=(b)=>{let c=0xffffffff;for(let x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(type,data)=>{let tp=Buffer.from(type),h=Buffer.alloc(8),f=Buffer.alloc(4);h.writeUInt32BE(data.length);tp.copy(h,4);f.writeUInt32BE(crc(Buffer.concat([tp,data])));return Buffer.concat([h,data,f]);};
 const header=Buffer.alloc(13);header.writeUInt32BE(W);header.writeUInt32BE(H,4);header[8]=8;header[9]=6;
 const raw=Buffer.alloc(H*(W*4+1));for(let y=0;y<H;y++)rgba.copy(raw,y*(W*4+1)+1,y*W*4,(y+1)*W*4);
 fs.writeFileSync(target(file),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
for(const [mesh,name,file] of [[block,"block-preview","public/downloads/khoi-kien-truc.stl"],[bridge,"bridge-preview","public/downloads/cau-vom.stl"],[tower,"tower-preview","private-models/thap-van-phong.stl"],[vase,"vase-preview","private-models/binh-decor.stl"]]){
 stl(mesh,file);png(mesh,"public/assets/"+name+".png");
}
