// Tones to smooth SVG paths: each level is the region at least that bright, painted over the darker one.
import fs from 'node:fs';
const {N,mat,lum}=JSON.parse(fs.readFileSync(process.argv[2])),V=64,tol=+process.argv[4]||.05;
const RAMP={1:['#38200c','#623b14','#8f6024','#b07c30','#cd9a47','#e5b762','#f2cf89','#fbe6b8'],3:['#0b4f74','#0f7597','#17a0c2','#28cce6','#74e4f4','#c4f7fd','#ffffff']};
const CUT={1:[.2,.31,.43,.56,.69,.82,.95],3:[.24,.38,.54,.72,.9,1.1]};
RAMP[2]=RAMP[1];CUT[2]=CUT[1];
const blur=(a,ok)=>{const o=new Float32Array(a.length);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!ok(k))continue;let s=0,w=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const q=(j+y)*N+i+x;if(i+x<0||i+x>=N||q<0||q>=N*N||!ok(q))continue;const g=Math.exp(-(x*x+y*y)/3);s+=a[q]*g;w+=g}o[k]=s/w}return o};
function contours(f){ // marching squares at 0, joined into loops
  const g=(i,j)=>i<0||j<0||i>=N||j>=N?-1:f[j*N+i],next=new Map(),pt=(a,b,x,y,X,Y)=>{const t=a/(a-b);return[x+(X-x)*t,y+(Y-y)*t]};
  for(let j=-1;j<N;j++)for(let i=-1;i<N;i++){const a=g(i,j),b=g(i+1,j),c=g(i+1,j+1),d=g(i,j+1),s=(a>0)|(b>0)<<1|(c>0)<<2|(d>0)<<3;if(!s||s===15)continue;
    const T=['h'+i+','+j,()=>pt(a,b,i,j,i+1,j)],Rr=['v'+(i+1)+','+j,()=>pt(b,c,i+1,j,i+1,j+1)],B=['h'+i+','+(j+1),()=>pt(d,c,i,j+1,i+1,j+1)],L=['v'+i+','+j,()=>pt(a,d,i,j,i,j+1)];
    const E={1:[[L,T]],2:[[T,Rr]],3:[[L,Rr]],4:[[Rr,B]],5:[[L,T],[Rr,B]],6:[[T,B]],7:[[L,B]],8:[[B,L]],9:[[B,T]],10:[[T,Rr],[B,L]],11:[[B,Rr]],12:[[Rr,L]],13:[[Rr,T]],14:[[T,L]]}[s];
    for(const[p,q]of E)next.set(p[0],[q[0],p[1]()])}
  const loops=[];for(const k of[...next.keys()]){if(!next.has(k))continue;const l=[];let q=k;while(next.has(q)){const[n,p]=next.get(q);next.delete(q);l.push(p);q=n}if(l.length>5)loops.push(l)}return loops}
const area=l=>{let s=0;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)};
const dp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6?Math.hypot(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i}}return m>e?[...dp(p.slice(0,k+1),e).slice(0,-1),...dp(p.slice(k),e)]:[a,b]};
const n2=v=>+v.toFixed(1)+'';
function path(l){const k=V/N;let p=l.map(([x,y])=>[(x+.5)*k*10,(y+.5)*k*10]);p=dp([...p,p[0]],tol*10).slice(0,-1);if(p.length<3)return'';
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],r=q=>q.map(v=>Math.round(v));let c=r(mid(p.at(-1),p[0])),d='M'+c.join(' ')+'q';const o=[];
  for(let i=0;i<p.length;i++){const a=r(p[i]),b=r(mid(p[i],p[(i+1)%p.length]));o.push(`${a[0]-c[0]} ${a[1]-c[1]} ${b[0]-c[0]} ${b[1]-c[1]}`);c=b}return d+o.join(' ').replace(/ -/g,'-')+'z'}
let out='';const add=(f,c,minA)=>{const d=contours(f).filter(l=>area(l)>minA).map(path).join('');if(d)out+=`<path fill="${c}" d="${d}"/>\n`};
const px=(N/V)**2;
for(const group of[[2,1],[3]]){const ok=k=>group.includes(mat[k])||(group[0]===2&&mat[k]===4),m=group[0]===2?1:3;let l=blur(lum,ok);l=blur(l,ok);
  add(Float32Array.from(mat,(v,k)=>ok(k)?1:-1),RAMP[m][0],px*.3);
  CUT[m].forEach((c,i)=>add(Float32Array.from(l,(v,k)=>ok(k)&&mat[k]!==4?v-c:-.05),RAMP[m][i+1],px*.12))}
add(Float32Array.from(mat,v=>v===4?1:-1),'#071f4a',1);
const gl=[];for(const s of[-1,1])gl.push(`<circle cx="${((s*.268-.012+1.1)/2.2*640).toFixed(0)}" cy="${((1.07-.212)/2.2*640).toFixed(0)}" r="3" fill="#fff"/>`);
out+=gl.join('')+'\n';
fs.writeFileSync(process.argv[3],`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">\n${out}</svg>\n`);console.log(out.length);
