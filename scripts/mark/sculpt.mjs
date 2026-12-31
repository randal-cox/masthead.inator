// The logo's mastodon, as a solid shape with a light on it. No packages. To draw it again:
//   node scripts/mark/sculpt.mjs 420 /tmp/head.json && node scripts/mark/trace.mjs /tmp/head.json /tmp/mark.svg .09
// then put its paths in site/mark.svg (viewBox 20 12 600 600) and site/icon.svg.
import fs from 'node:fs';
const N=+process.argv[2]||420;
const {hypot,abs,min,max,sin,cos,sqrt,exp}=Math;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4};
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k=hypot(x/a,y/b,z/c),g=hypot(x/a/a,y/b/b,z/c/c);return g<1e-6?-min(a,b,c):k*(k-1)/g};
const cone=(x,y,z,p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];const t=max(0,min(1,((x-p[0])*dx+(y-p[1])*dy+(z-p[2])*dz)/(dx*dx+dy*dy+dz*dz)));return hypot(x-p[0]-dx*t,y-p[1]-dy*t,z-p[2]-dz*t)-(p[3]+(q[3]-p[3])*t)};
const spline=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const t=j/n,a=P[max(i-1,0)],b=P[i],c=P[i+1],d=P[min(i+2,P.length-1)];o.push(b.map((_,k)=>.5*((2*b[k])+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}o.push(P.at(-1));return o};
const TUSK=spline([[.2,-.1,.36,.105],[.29,-.36,.52,.103],[.45,-.63,.68,.094],[.68,-.77,.8,.079],[.89,-.65,.87,.058],[.96,-.38,.86,.035],[.86,-.1,.78,.008]],5);
const TRUNK=spline([[0,.3,.3,.2],[0,.05,.44,.175],[0,-.25,.52,.145],[0,-.55,.52,.118],[0,-.82,.5,.098],[.0,-1.02,.55,.085]],4);
function head(x0,y,z){const x=abs(x0);
  let d=ell(x,y,z,0,.36,0,.4,.47,.42);
  d=smin(d,ell(x,y,z,0,.79,-.03,.22,.21,.25),.16);            // the high dome
  d=smin(d,ell(x,y,z,.17,.6,.12,.2,.22,.24),.15);
  d=smin(d,ell(x,y,z,.2,.3-.25*(x-.2),.33,.15,.06,.12),.09);            // brow
  d=smin(d,ell(x,y,z,.3,.04,.16,.16,.22,.2),.14);             // cheek
  d=max(d,-(ell(x,y,z,.47,.4,.3,.13,.2,.16)));
  d=smin(d,cone(x,y,z,[.17,.1,.3,.14],[.21,-.2,.41,.125]),.1);// the tusk's socket
  d=max(d,-ell(x,y,z,.275,.2,.42,.085,.06,.1)+.0)*1;          // eye hollow
  let t=9;for(let i=0;i<TRUNK.length-1;i++)t=min(t,cone(x,y,z,TRUNK[i],TRUNK[i+1]));
  const low=max(0,min(1,(.12-y)/.4));
  t+=low*(.0042*sin(y*78-9*x*x+1.3*sin(y*11))+.0025*sin(y*43));             // its rings
  d=smin(d,t,.09);
  const up=max(0,min(1,(y-.25)/.4));
  const c=max(0,min(1,(y-.52)/.3)),q=x0*(1+.8*(y-.4));d-=.0045*sin(q*88+5*sin(y*7+x0*3))*(.3+up)*(.6+.4*sin(y*19+x0*23))+c*.02*max(0,sin(q*46+2.5*sin(y*6)))**2;       // hide and hair
  return d}
function ear(x0,y,z){const x=abs(x0),a=-.42,X=(x-.47)*cos(a)-(y-.2)*sin(a),Y=(x-.47)*sin(a)+(y-.2)*cos(a);
  const w=.135+.05*Y-.25*max(0,-Y-.05);let d=ell(X,Y,z,0,0,-.08,max(.05,w),.27,.05);d=max(d,-ell(X,Y,z,-.01,.03,.02,.085,.19,.085));return d+.004*sin(X*75+4*sin(Y*12))}
function tusk(x0,y,z){const x=abs(x0);let d=9;for(let i=0;i<TUSK.length-1;i++)d=min(d,cone(x,y,z,TUSK[i],TUSK[i+1]));return d+.0016*sin(hypot(x-.62,y+.25)*150)}
const eye=(x0,y,z)=>hypot(abs(x0)-.268,(y-.2)*1.5,z-.335)-.043;
const map=(x,y,z)=>{const h=head(x,y,z),e=ear(x,y,z),t=tusk(x,y,z),i=eye(x,y,z);const b=smin(h,e,.05);let d=b,m=e<h?2:1;if(t<d){d=t;m=3}if(i<d){d=i;m=4}return[d,m]};
const norm=v=>{const l=hypot(...v);return v.map(c=>c/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const K=norm([-.55,.75,.7]),R=norm([.9,.25,-.35]),F=norm([.5,-.1,.8]);
const mat=new Uint8Array(N*N),lum=new Float32Array(N*N),W=2.2;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*W-W/2,y=1.07-(j+.5)/N*W;let z=1.5,hit=0;
  for(let s=0;s<110&&z>-.7;s++){const[d,m]=map(x,y,z);if(d<.0012){hit=m;break}z-=max(d*.75,.0012)}
  if(!hit)continue;const e=.0025,g=(a,b,c)=>map(a,b,c)[0];
  const n=norm([g(x+e,y,z)-g(x-e,y,z),g(x,y+e,z)-g(x,y-e,z),g(x,y,z+e)-g(x,y,z-e)]);
  let ao=1;for(const h of[.04,.1,.2])ao-=max(0,h-g(x+n[0]*h,y+n[1]*h,z+n[2]*h))*1.5;ao=max(.2,ao);
  let sh=1;for(let t=.03;t<1.1;){const d=g(x+n[0]*.01+K[0]*t,y+n[1]*.01+K[1]*t,z+n[2]*.01+K[2]*t);if(d<.001){sh=0;break}sh=min(sh,9*d/t);t+=max(d,.015)}
  const h=norm([K[0],K[1],K[2]+1]),sp=max(0,dot(n,h))**(hit===3?38:14);
  lum[j*N+i]=(.13+.86*max(0,dot(n,K))*(.25+.75*sh)+.17*max(0,dot(n,F)))*ao+(hit===3?.4:.08)*sp*sh+.32*max(0,dot(n,R))**2*(1-max(0,n[2]))*1.2;
  mat[j*N+i]=hit}
fs.writeFileSync(process.argv[3],JSON.stringify({N,mat:[...mat],lum:[...lum].map(v=>+v.toFixed(3))}));
