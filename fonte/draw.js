const cv=$('cv');let g=cv.getContext('2d'),cam={x:82,y:13,z:1.7},VW=0,VH=0,DPR=1,HX=16,HY=8,hov=null,drag=null,pv=null,clock=0,parts=[];
function size(){VW=innerWidth;VH=innerHeight;DPR=Math.max(1,Math.min(2,devicePixelRatio||1,Math.sqrt(3.4e6/(VW*VH))));cv.width=VW*DPR;cv.height=VH*DPR}
let ox=0,oy=0,Z=1;
// vista: a e b são os eixos da tela (b para a esquerda e a para a direita, ambos para baixo). VR gira o mundo, M gira um prédio
let VR=0,VA1=1,VA2=0,VA0=0,VB1=0,VB2=1,VB0=0,rec=null;
const vbase=()=>{[VA1,VA2,VB1,VB2]=[[1,0,0,1],[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]][VR];VA0=VB0=0};
function setV(v){VR=((v%4)+4)%4;vbase()}
function giraV(d){setV(VR+d);if(S)S.vw=VR;tlv=-1;pan=null}
// daqui até vbase(), as coordenadas são locais do prédio: de 0 a n, com a frente em +y
function setM(o,n,q){const[m1,m2,m3,m4]=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]][q&3],c=n/2,x0=o.x+c-m1*c-m2*c,y0=o.y+c-m3*c-m4*c,a1=VA1,a2=VA2,b1=VB1,b2=VB2;
 VA0=a1*x0+a2*y0;VB0=b1*x0+b2*y0;VA1=a1*m1+a2*m3;VA2=a1*m2+a2*m4;VB1=b1*m1+b2*m3;VB2=b1*m2+b2*m4}
const va=(x,y)=>VA1*x+VA2*y+VA0,vb=(x,y)=>VB1*x+VB2*y+VB0,dep=(x,y)=>va(x,y)+vb(x,y);
const X=(x,y)=>ox+(va(x,y)-vb(x,y))*HX*Z,Y=(x,y,z)=>oy+dep(x,y)*HY*Z-(z||0)*HX*Z;
function pos(){Z=cam.z;ox=VW/2-(va(cam.x,cam.y)-vb(cam.x,cam.y))*HX*Z;oy=VH/2-dep(cam.x,cam.y)*HY*Z}
const dw=(a,b)=>[VA1*a+VB1*b,VA2*a+VB2*b];
const unp=(sx,sy)=>{const a=(sx-ox)/(HX*Z),b=(sy-oy)/(HY*Z);return dw((a+b)/2,(b-a)/2)};
// prédios: as peças entram em grupos (uma caixa e seus detalhes) e são pintadas de trás para a frente
function grupo(x,y,w,d,z,h){const p=va(x,y),q=va(x+w,y+d),u=vb(x,y),v=vb(x+w,y+d);rec.push({a0:Math.min(p,q),a1:Math.max(p,q),b0:Math.min(u,v),b1:Math.max(u,v),z0:z,z1:z+h,f:[]})}
const antes=(p,q)=>p.a1<=q.a0+.01||p.b1<=q.b0+.01||p.z1<=q.z0+.01;
function raw(f){if(rec)rec[rec.length-1].f.push(f);else f()}
function pinta(fn){rec=[{base:1,f:[]}];fn();const l=rec;rec=null;for(const f of l[0].f)f();const L=l.slice(1);while(L.length){let k=L.findIndex(p=>L.every(q=>q===p||!antes(q,p)||antes(p,q)));if(k<0)k=0;for(const f of L.splice(k,1)[0].f)f()}}
function poly(c,...p){if(rec)return raw(()=>poly(c,...p));g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=3)g[i?'lineTo':'moveTo'](X(p[i],p[i+1]),Y(p[i],p[i+1],p[i+2]));g.closePath();g.fill()}
const flat=(c,x,y,w,h,z=0)=>poly(c,x,y,z,x+w,y,z,x+w,y+h,z,x,y+h,z);
function quad(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<12;i+=3){const a=ox+(p[i]-p[i+1])*HX*Z,b=oy+(p[i]+p[i+1])*HY*Z-p[i+2]*HX*Z;g[i?'lineTo':'moveTo'](a,b)}g.closePath();g.fill()}
function box(x,y,w,d,z,h,t,l,r){if(rec){grupo(x,y,w,d,z,h);const f=rec[rec.length-1].f;f.push(()=>box(x,y,w,d,z,h,t,l,r));return}
 const p=va(x,y),q=va(x+w,y+d),u=vb(x,y),v=vb(x+w,y+d),a0=Math.min(p,q),a1=Math.max(p,q),b0=Math.min(u,v),b1=Math.max(u,v),k=z+h;quad(l,a0,b1,z,a1,b1,z,a1,b1,k,a0,b1,k);quad(r,a1,b0,z,a1,b1,z,a1,b1,k,a1,b0,k);quad(t,a0,b0,k,a1,b0,k,a1,b1,k,a0,b1,k)}
// faces: 0 frente (+y), 1 (+x), 2 fundos (-y), 3 (-x); só desenha as que estão viradas para a tela
const NV=[[0,1],[1,0],[0,-1],[-1,0]],esq=n=>VB1*NV[n][0]+VB2*NV[n][1]>0,vis4=n=>(VA1+VB1)*NV[n][0]+(VA2+VB2)*NV[n][1]>0;
function fc(n,x,y,w,d,u,l,z,h,c){if(!vis4(n))return;const e=n===0?y+d:n===1?x+w:n===2?y:x;n%2?poly(c,e,y+u,z,e,y+u+l,z,e,y+u+l,z+h,e,y+u,z+h):poly(c,x+u,e,z,x+u+l,e,z,x+u+l,e,z+h,x+u,e,z+h)}
const lf=(c,x,y,w,z,h)=>{if(vis4(0))poly(c,x,y,z,x+w,y,z,x+w,y,z+h,x,y,z+h)},rf=(c,x,y,w,z,h)=>{if(vis4(1))poly(c,x,y,z,x,y+w,z,x,y+w,z+h,x,y,z+h)};
function line(c,w,p,dash){if(rec)return raw(()=>line(c,w,p,dash));g.strokeStyle=c;g.lineWidth=w*Z;g.setLineDash(dash?dash.map(v=>v*Z):[]);g.beginPath();for(let i=0;i<p.length;i+=3)g[i?'lineTo':'moveTo'](X(p[i],p[i+1]),Y(p[i],p[i+1],p[i+2]));g.stroke();g.setLineDash([])}
function vis(x,y,m=90){const a=X(x,y),b=Y(x,y);return a>-m*Z&&a<VW+m*Z&&b>-m*Z&&b<VH+m*Z}
const LC={mata:['#86ab52','#7ea34c'],trigo:['#d9c069','#d0b55d'],pasto:['#a9c067','#a2b961'],sitio:['#c9a674','#b7bd66']};
function ground(){g.fillStyle='#b5bd72';g.fillRect(0,0,VW,VH);
 for(let p=0;p<PW*PH;p++){const x=(p%PW)*PL,y=((p/PW)|0)*PL;if(!vis(x+6,y+6,220))continue;
  if(S.land.includes(p)){flat('#97c255',x,y,PL,PL);for(let i=0;i<PL;i+=4)flat('#91bc50',x+i,y,2,PL)}
  else{const t=ltype(p),c=LC[t];flat(c[0],x,y,PL,PL);if(t!=='mata')for(let i=0;i<PL;i+=2)(hash(p,3)>.5)?flat(c[1],x+i,y,1,PL):flat(c[1],x,y+i,PL,1)}}
 // rodovia
 flat('#5b6067',0,0,W,2);line('#f4e9c0',.8,[0,1,0,W,1,0],[7,6]);line('#e9e6da',.7,[0,2,0,W,2,0]);
 // cerca
 for(const p of S.land){const x=(p%PW),y=(p/PW)|0;for(const[a,b]of N4){const q=(y+b)*PW+x+a;if(x+a>=0&&x+a<PW&&y+b>=0&&y+b<PH&&S.land.includes(q))continue;const x0=(x+(a>0))*PL,y0=(y+(b>0))*PL;if(b<0&&y===0)continue;const e=a?[x0,y0,.25,x0,y0+PL,.25]:[x0,y0,.25,x0+PL,y0,.25];line('#6d7076',1,e);line('#6d7076',3,[e[0],e[1],.1,e[3],e[4],.1],[1,9])}}
 for(const i of S.via){const x=i%W,y=(i/W)|0;if(!vis(x,y))continue;flat('#6a6f76',x,y,1,1);const k=(a,b)=>inb(x+a,y+b)&&(K[ix(x+a,y+b)]==='via'||K[ix(x+a,y+b)]==='rod');const h=k(1,0)||k(-1,0),v=k(0,1)||k(0,-1);if(h&&!v)line('#e9e6da',.6,[x+.1,y+.5,0,x+.6,y+.5,0]);else if(v&&!h)line('#e9e6da',.6,[x+.5,y+.1,0,x+.5,y+.6,0])}
 for(const i of S.calc){const x=i%W,y=(i/W)|0;if(!vis(x,y))continue;flat('#d9d3c3',x,y,1,1);if(Z>.8){line('#bdb6a4',.5,[x+.5,y,0,x+.5,y+1,0]);line('#bdb6a4',.5,[x,y+.5,0,x+1,y+.5,0])}}
 // faixa de pedestre onde a calçada continua do outro lado da rua
 {const c=(x,y)=>inb(x,y)&&['calc','term'].includes(K[ix(x,y)]);for(const i of S.via){const x=i%W,y=(i/W)|0;if(!vis(x,y))continue;const h=c(x-1,y)&&c(x+1,y)&&(K[ix(x-1,y)]==='calc'||K[ix(x+1,y)]==='calc'),v=c(x,y-1)&&c(x,y+1)&&(K[ix(x,y-1)]==='calc'||K[ix(x,y+1)]==='calc');if(h||v)for(let k=0;k<4;k++)v?flat('#f3f1e8',x+.2,y+.08+k*.24,.6,.12):flat('#f3f1e8',x+.08+k*.24,y+.2,.12,.6)}}
 for(const i of S.taxi){const x=i%W,y=(i/W)|0;if(vis(x,y))flat('#8a9097',x-.02,y-.02,1.04,1.04)}
 for(const i of S.taxi){const x=i%W,y=(i/W)|0;if(!vis(x,y))continue;for(const[a,b]of N4){const k=inb(x+a,y+b)&&K[ix(x+a,y+b)];if(k==='taxi'||k==='pista'||isG(k))line('#ffcb1f',.9,[x+.5,y+.5,0,x+.5+a*.5,y+.5+b*.5,0])}}
 for(const o of S.objs){if(o.k==='pista')runway(o);else if(isG(o.k))stand(o);else if(o.k==='est')parking(o)}}
function runway(o){const dk=o.cond<35?'#5a5752':'#454a51';flat('#6f747b',o.x-.12,o.y-.12,o.w+.24,o.h+.24);flat(dk,o.x,o.y,o.w,o.h);const q=(a,b,c,d,col='#f3f1e8')=>o.d?flat(col,o.x+b,o.y+a,d,c):flat(col,o.x+a,o.y+b,c,d);
 for(const e of[.25,o.len-1.15])for(let i=0;i<6;i++)q(e,.2+i*.28,.9,.13);for(let a=2.6;a<o.len-2.6;a+=1.4)q(a,.95,.8,.1);
 for(const e of[2.1,o.len-2.7])q(e,.45,.6,.18),q(e,1.37,.6,.18);q(0,.06,o.len,.05);q(0,1.89,o.len,.05);
 if(o.cond<60)for(let i=0;i<(60-o.cond)/4;i++){const a=hash(i,o.id)*o.len,b=.3+hash(o.id,i)*1.3;q(Math.min(a,o.len-1),b,.5,.07,'#2f3338')}
 if(o.ils>1)for(const e of[-.7,-1.2,-1.7,o.len+.6,o.len+1.1,o.len+1.6])for(const b of[.5,1,1.5])o.d?dot(o.x+b,o.y+e,.12,'#fff6cf',1.8):dot(o.x+e,o.y+b,.12,'#fff6cf',1.8);
 if(o.ils)for(const e of[-.5,o.len+.2])if(o.d)box(o.x+.8,o.y+e,.4,.3,0,.4,'#e8502d','#b93c1f','#cf4726');else box(o.x+e,o.y+.8,.3,.4,0,.4,'#e8502d','#b93c1f','#cf4726');
 const cl2=blocked()||!okWx(o);if(cl2){const m=o.len/2;g.globalAlpha=.9;const a=o.d?[o.x+.3,o.y+m-1,0,o.x+1.7,o.y+m+1,0]:[o.x+m-1,o.y+.3,0,o.x+m+1,o.y+1.7,0],b=o.d?[o.x+1.7,o.y+m-1,0,o.x+.3,o.y+m+1,0]:[o.x+m+1,o.y+.3,0,o.x+m-1,o.y+1.7,0];line('#ffcb1f',4,a);line('#ffcb1f',4,b);g.globalAlpha=1}}
function stand(o){flat('#b9bdbd',o.x,o.y,o.w,o.h);flat('#c5c8c7',o.x+.12,o.y+.12,o.w-.24,o.h-.24);const c=o.w/2,h=o.nose||0,dx=Math.cos(h),dy=Math.sin(h);line('#e0a800',1,[o.x+c-dx*c,o.y+c-dy*c,0,o.x+c+dx*c*.7,o.y+c+dy*c*.7,0]);
 line('#c92a1e',.7,[o.x+.15,o.y+.15,0,o.x+o.w-.15,o.y+.15,0,o.x+o.w-.15,o.y+o.h-.15,0,o.x+.15,o.y+o.h-.15,0,o.x+.15,o.y+.15,0],[4,3])}
const CARS=['#c92a1e','#f4f2ea','#1f4e79','#e0a800','#54585f','#2f7d32'];
function parking(o){flat('#777c83',o.x,o.y,o.w,o.h);for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)for(let i=0;i<3;i++)line('#dcdad0',.4,[x+i/3,y+.1,0,x+i/3,y+.42,0])}
function parkCars(o,x,y){const occ=o.err?0:cl(ocup(o)+.05,0,1);for(let k=0;k<3;k++){const i=VA1+VB1>0?k:2-k;if(hash(x*3+i,y)<occ)car(x+.06+i/3,y+.1,.2,.36,CARS[(hash(x+i*9,y*2)*6)|0])}}
function car(x,y,w,d,c){box(x,y,w,d,.02,.12,c,'#2b2e33',c);box(x+w*.15,y+d*.2,w*.7,d*.55,.14,.08,c,'#35404a','#4a5966')}
let SP={};
function tree(x,y,s,k){const key=k+'|'+((Z*8)|0);let c=SP[key];if(!c){if(Object.keys(SP).length>50)SP={};c=SP[key]=document.createElement('canvas');const u=Z*HX*DPR,w=Math.ceil(u*1.5);c.width=w;c.height=Math.ceil(u*2);const q=c.getContext('2d');q.translate(w/2,c.height-u*.3);
   const cs=[['#4f8a3a','#6aa548','#89bf5b'],['#3f7a3c','#57964a','#74b05a'],['#c98a1b','#e3ab2c','#f2c84d']][k];q.fillStyle='rgba(30,50,20,.22)';q.beginPath();q.ellipse(u*.16,0,u*.5,u*.2,0,0,7);q.fill();q.fillStyle='#7a5a3a';q.fillRect(-u*.05,-u*.45,u*.1,u*.45);
   if(k===1){for(const[a,b,z]of[[.42,.3,0],[.34,.65,0],[.24,1,0]]){q.fillStyle=cs[0];q.beginPath();q.moveTo(-u*a,-u*b);q.lineTo(u*a,-u*b);q.lineTo(0,-u*(b+.62));q.fill();q.fillStyle=cs[2];q.beginPath();q.moveTo(-u*a,-u*b);q.lineTo(-u*a*.1,-u*b);q.lineTo(0,-u*(b+.62));q.fill()}}
   else for(const[a,b,r,m]of[[0,.75,.42,0],[-.07,.84,.34,1],[-.14,.95,.19,2]]){q.fillStyle=cs[m];q.beginPath();q.arc(u*a,-u*b,u*r,0,7);q.fill()}}
 const w=c.width/DPR*s,h=c.height/DPR*s;g.drawImage(c,X(x,y)-w/2,Y(x,y)-h+Z*HX*.3*s,w,h)}
function parede(n,x,y,w,d,u,l,h){const e=esq(n);fc(n,x,y,w,d,u,l,0,h,e?'#d9d6cc':'#efece2');fc(n,x,y,w,d,u+.06,l-.12,.16,.62,e?'#4f93b3':'#6bb0cd');fc(n,x,y,w,d,u+.06,(l-.12)*.39,.16,.62,e?'#8cc6dc':'#a5d8e8');fc(n,x,y,w,d,u,l,.84,.09,'#17181a')}
const borda=(n,x,y,h)=>{const[a,b]=NV[n];return n%2?[x+(a>0),y,h,x+(a>0),y+1,h]:[x,y+(b>0),h,x+1,y+(b>0),h]};
function termTile(x,y,o){const T=n=>inb(x+NV[n][0],y+NV[n][1])&&K[ix(x+NV[n][0],y+NV[n][1])]==='term',h=1.05,bh=bt(o);if(bh<1){box(x,y,1,1,0,h*bh,'#d8d4c8','#b9b4a6','#c9c4b5');return}
 const L=[0,1,2,3].filter(n=>vis4(n)&&!T(n));for(const n of L)parede(n,x,y,1,1,0,1,h);
 flat('#f7f5ee',x-.01,y-.01,1.02,1.02,h);if((x+y*2)%3===0)flat('#9fd0e0',x+.2,y+.25,.6,.5,h+.01);
 for(const n of L)line('#ffcb1f',1.4,borda(n,x,y,h));if(hash(x,y)>.84)box(x+.3,y+.3,.35,.35,h,.2,'#d5d8d8','#9da2a5','#b7bcbe')}
// terminal redondo: um prisma de oito lados com claraboia
const oito=(x,y,w,h,c)=>[[x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]];
function lados(P,f){P.map((p,i)=>{const q=P[(i+1)%8],nx=q[1]-p[1],ny=p[0]-q[0];return{p,q,d:(VA1+VB1)*nx+(VA2+VB2)*ny,e:(VA1*nx+VA2*ny)/Math.hypot(nx,ny)}}).filter(l=>l.d>.001).sort((a,b)=>dep(...a.p)+dep(...a.q)-dep(...b.p)-dep(...b.q)).forEach(f)}
const fx8=(c,p,q,a,b,z,h)=>{const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],u=m(a),v=m(b);poly(c,...u,z,...v,z,...v,z+h,...u,z+h)};
function redondo(o){const b=bt(o),H2=1.2;if(b<1)return box(o.x+.2,o.y+.2,o.w-.4,o.h-.4,0,b,'#d8d4c8','#b9b4a6','#c9c4b5');const c=corte(o.w),P=oito(o.x,o.y,o.w,o.h,c),tom=(e,a)=>a[e<.2?0:e<.8?1:2];
 lados(P,({p,q,e})=>{const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])));fx8(tom(e,['#d3d0c5','#e2dfd4','#efece2']),p,q,0,1,0,H2);for(let i=0;i<n;i++){fx8(tom(e,['#4f93b3','#5ea3c1','#6bb0cd']),p,q,(i+.06)/n,(i+.94)/n,.16,.75);fx8(tom(e,['#8cc6dc','#99d0e3','#a5d8e8']),p,q,(i+.06)/n,(i+.38)/n,.16,.75)}fx8('#17181a',p,q,0,1,.99,.1)});
 poly('#f7f5ee',...P.flatMap(p=>[...p,H2]));lados(P,({p,q})=>line('#ffcb1f',1.6,[...p,H2,...q,H2]));
 const k=o.w*.27,D=oito(o.x+k,o.y+k,o.w-2*k,o.h-2*k,c*.46);lados(D,({p,q,e})=>fx8(tom(e,['#5ea3c1','#6bb0cd','#8cc6dc']),p,q,0,1,H2,.35));poly('#b5dfec',...D.flatMap(p=>[...p,H2+.35]));const m=[o.x+o.w/2,o.y+o.h/2];for(const p of D)line('#f7f5ee',.9,[...p,H2+.35,...m,H2+.35])}
const bt=o=>o&&o.bt?Math.min(1,(Date.now()-o.bt)/900+.05):1;
function abob(x,y,w,d,h,hh,n,cols,cw){box(x,y,w,d,0,h,...cw);rec[rec.length-1].z1=h+hh;raw(()=>{const f=j=>[x+w*j/n,h+Math.sin(Math.PI*j/n)*hh],I=[...Array(n).keys()];if(VA1+VB1<0)I.reverse();for(const i of I){const[a,c]=f(i),[p,e]=f(i+1);poly(cols[i%cols.length],a,y,c,p,y,e,p,y+d,e,a,y+d,c)}const yy=VA2+VB2>0?y+d:y;poly(esq(VA2+VB2>0?0:2)?'#c6c2b4':'#d6d2c5',...[...Array(n+1).keys()].flatMap(i=>{const[a,c]=f(i);return[a,yy,c]}))})}
function bld(o){if(o.sh==='O')return redondo(o);setM(o,o.w,o.r||0);pinta(()=>bld2(o));vbase()}
const TXC=['#ffcb1f','#f4d44a'];
function bld2(o){const x=0,y=0,b=bt(o);if(b<1){const w=o.w;box(x+.1,y+.1,w-.2,w-.2,0,b*.9,'#d8d4c8','#b9b4a6','#c9c4b5');return}
 if(o.k==='gar'){flat('#777c83',x,y,3,3);const n=lv(o)+2,q=.4;for(let i=0;i<n;i++){const z=i*q;box(x+.22,y+.22,2.56,2.3,z,q*.5,'#3d4349','#33383d','#43494f');box(x+.15,y+.15,2.7,2.44,z+q*.5,q*.5,i===n-1?'#b9bdbd':'#8f989d','#d9d6cc','#f0ede3')}
  const z=n*q,oc=o.id>0&&!o.err?cl(ocup(o)+.1,0,1):.5;for(let i=0;i<8;i++)if(hash(i+o.x,o.y)<oc){const a=x+.35+(i%4)*.62,c=y+.4+(i>3?1.25:0);box(a,c,.3,.6,z,.13,CARS[(hash(o.id,i)*6)|0],'#2b2e33','#4a5966')}
  lf('#17181a',x+.45,y+2.59,.8,0,.5);lf('#0a5f9e',x+1.75,y+2.59,.8,z-.62,.52);lf('#fff',x+1.98,y+2.59,.1,z-.56,.4);lf('#fff',x+1.98,y+2.59,.32,z-.24,.08);lf('#fff',x+1.98,y+2.59,.32,z-.4,.08);lf('#fff',x+2.22,y+2.59,.08,z-.4,.24)}
 if(o.k==='oni'){flat('#777c83',x,y,3,3);flat('#c9c4b5',x+.1,y+.1,2.8,.85);for(const c of[1.35,2.1,2.85])line('#f3f1e8',.8,[x+.15,y+c,0,x+2.85,y+c,0],[4,3]);box(x+.25,y+.25,2.5,.4,0,.45,'#e9e6db','#4f93b3','#8cc6dc');box(x+.1,y+.1,2.8,1.15,.75,.1,'#1d7f4f','#145c39','#186c43');for(const a of[.2,2.7])box(x+a,y+1.1,.08,.08,0,.75,'#8f989d','#6d7076','#8f989d');lf('#fff',x+.9,y+1.25,1.2,.77,.06);const n=demoMode||!S||!S.onf?2:Math.min(3,1+(S.onf>>2));for(let i=0;i<n;i++)onibus(x+.35+(i%2)*1.25,y+1.5+(i>1?.8:0),1.15,.36)}
 if(o.k==='met'){if(o.ob){flat('#b08d57',x,y,3,3);flat('#6b4f2a',x+.5,y+.5,2,2);flat('#3a2a16',x+.75,y+.75,1.5,1.5);for(const[a,c]of[[.1,.1],[2.7,.1],[.1,2.7],[2.7,2.7]])box(x+a,y+c,.2,.2,0,.4,'#ffcb1f','#e8502d','#e8502d');box(x+2.05,y+.35,.22,.22,0,2.6,'#ffcb1f','#c99700','#e0ad00');box(x+.2,y+.38,2.4,.16,2.6,.16,'#ffcb1f','#c99700','#e0ad00');line('#17181a',.8,[x+.6,y+.46,2.6,x+.6,y+.46,1.1]);return}
  flat('#c9c4b5',x,y,3,3);flat('#b9b4a6',x+.15,y+.15,2.7,2.7);abob(x+.4,y+.4,2.2,1.5,.35,.7,6,['#9fd0e0','#8cc6dc','#b5dfec'],['#4f93b3','#4f93b3','#8cc6dc']);lf('#17181a',x+.95,y+1.9,1.1,0,.62);for(let i=0;i<3;i++)flat(['#8f989d','#6d7076','#4a4f55'][i],x+1,y+2.55-i*.2,1,.18);box(x+2.45,y+2.3,.12,.12,0,1.5,'#8f989d','#6d7076','#8f989d');box(x+2.2,y+2.28,.62,.16,1.5,.6,'#123a6b','#123a6b','#0d2a4e');for(const n of[0,2]){const q=(u,l,z,h)=>fc(n,x+2.2,y+2.28,.62,.16,u,l,z,h,'#fff');q(.1,.09,1.6,.4);q(.43,.09,1.6,.4);q(.19,.1,1.78,.16);q(.33,.1,1.78,.16);q(.27,.08,1.7,.14)}}
 if(o.k==='txp'){flat('#777c83',x,y,2,2);line('#ffcb1f',1,[x+.1,y+1.05,0,x+1.9,y+1.05,0],[4,3]);box(x+.2,y+.2,1.6,.55,0,.5,'#e9e6db','#9fd0e0','#b5dfec');box(x+.1,y+.1,1.8,.8,.5,.12,'#ffcb1f','#17181a','#2b2e33');lf('#ffcb1f',x+.1,y+.9,1.8,.53,.05);const n=S&&S.veh&&!demoMode?(S.txm==='coop'?4:Math.min(5,S.veh.tax)):4;for(let i=0;i<n;i++){const a=x+.12+(i%3)*.62,c=y+1.15+(i>2?.42:0);box(a,c,.5,.26,.02,.12,'#ffcb1f','#c99700','#e0ad00');box(a+.12,c+.04,.26,.18,.14,.09,'#ffcb1f','#35404a','#4a5966')}}
 if(o.k==='torre'){flat('#a9aeb0',x,y,2,2);box(x+.25,y+.25,1.5,1.5,0,.55,'#e9e6db','#bdb9ac','#d6d2c5');box(x+.68,y+.68,.64,.64,.55,2.5,'#eee','#c3bfb2','#e6e2d6');for(let n=0;n<4;n++)fc(n,x+.68,y+.68,.64,.64,0,.64,2.1,.35,esq(n)?'#c92a1e':'#e0402f');box(x+.42,y+.42,1.16,1.16,3.05,.14,'#e9e6db','#a5a193','#c6c2b4');box(x+.48,y+.48,1.04,1.04,3.19,.5,'#8fd0e6','#3d7f9d','#62aac6');box(x+.4,y+.4,1.2,1.2,3.69,.14,'#f7f5ee','#b5b1a4','#d9d5c8');line('#c92a1e',1.2,[x+1,y+1,3.8,x+1,y+1,4.7])}
 if(o.k==='fogo'){flat('#a9aeb0',x,y,3,3);box(x+.2,y+.2,2.4,1.5,0,1,'#e9e6db','#c92a1e','#a82016');for(let i=0;i<3;i++){lf('#f3f1e8',x+.35+i*.76,y+1.7,.6,0,.72);for(let j=1;j<4;j++)lf('#c9c5b8',x+.35+i*.76,y+1.7,.6,j*.17,.03)}box(x+1.9,y+.4,.5,.5,1,.9,'#f7f5ee','#b5b1a4','#d9d5c8');truck(x+.45,y+1.95,'#d8301f');truck(x+1.5,y+1.95,'#d8301f')}
 if(o.k==='comb'){flat('#b5b09f',x,y,2,2);const n=lv(o),T=n===1?[[.62,.62],[1.42,1.15]]:n===2?[[.55,.55],[1.45,.55],[1,1.4]]:[[.52,.52],[1.48,.52],[.52,1.44],[1.48,1.44]];for(const[a,c]of T)tank(x+a,y+c,n===1?.46:.43,n>3?1.5:n>2?1.15:.95);line('#54585f',1.5,[x+.3,y+1.7,.1,x+1.7,y+1.7,.1])}
 if(o.k==='carga'){flat('#a2a7aa',x,y,4,4);box(x+.2,y+.2,3.2,2.6,0,1.2,'#7fa3b8','#48697d','#6188a0');for(let i=0;i<4;i++)line('#8fb3c7',1,[x+.2+i*.8+.4,y+.2,1.2,x+.2+i*.8+.4,y+2.8,1.2]);for(let i=0;i<3;i++){lf('#ffcb1f',x+.45+i,y+2.8,.7,0,.75);lf('#2f3338',x+.52+i,y+2.8,.56,0,.66)}for(const[a,c,k]of[[.4,3.2,'#d8301f'],[1.2,3.25,'#1f7a5c'],[1.25,3.7,'#e0a800'],[2.4,3.3,'#0a5f9e']])box(x+a,y+c,.65,.3,0,.32,k,k,k),lf('rgba(0,0,0,.25)',x+a,y+c+.3,.65,0,.32)}
 if(o.k==='out'){const L=S.objs.filter(q=>q.k==='out'&&!q.err),a=S.ads&&S.ads.at.filter(a=>a.t==='out')[L.findIndex(q=>q.id===o.id)],c=a?a.c:'#b9b4a6';line('#54585f',2.2,[x+.25,y+.5,0,x+.25,y+.5,1]);line('#54585f',2.2,[x+.8,y+.5,0,x+.8,y+.5,1]);box(x-.05,y+.4,1.1,.14,.7,.95,'#e9e6db',c,'#8f989d');for(const n of[0,2]){const q=(u,l,z,h,k)=>fc(n,x-.05,y+.4,1.1,.14,u,l,z,h,k);q(.11,.88,.8,.75,'#fff');q(.15,.8,.85,.65,c);if(a){q(.23,.64,1.2,.1,'#fff');q(.31,.48,1.02,.07,'#fff')}}}
 if(o.k==='heli'){flat('#6f747b',x,y,2,2);flat('#8a9097',x+.12,y+.12,1.76,1.76);raw(()=>{g.strokeStyle='#ffcb1f';g.lineWidth=2*Z;g.beginPath();g.ellipse(X(x+1,y+1),Y(x+1,y+1),.72*HX*Z*1.41,.72*HY*Z*1.41,0,0,7);g.stroke()});flat('#fff',x+.66,y+.6,.14,.8);flat('#fff',x+1.2,y+.6,.14,.8);flat('#fff',x+.8,y+.93,.4,.14)}
 if(o.k==='mro'){flat('#a2a7aa',x,y,5,5);for(let q=0;q<2;q++){const a0=x+.25+q*2.3;abob(a0,y+.2,2.2,3.7,1.25,.7,6,['#f3c53a','#ffcb1f','#ffd95a','#f0bd24','#d9a612','#b98f00'],['#c6c2b4','#c6c2b4','#b9c3c8']);lf('#2f3338',a0+.25,y+3.9,1.7,0,1.2)}for(const[a,c]of[[.5,4.3],[1.2,4.4],[3.2,4.3]])box(x+a,y+c,.4,.3,0,.3,'#c92a1e','#8e1d14','#a82016');box(x+4.1,y+4.2,.6,.5,0,.5,'#e9e6db','#bdb9ac','#d6d2c5')}
 if(o.k==='exec'){flat('#a2a7aa',x,y,3,3);flat('#8fb35f',x+.15,y+2.45,2.7,.4);box(x+.25,y+.3,2.4,1.9,0,.8,'#f7f5ee','#2d3a45','#3d4d5a');for(let n=0;n<4;n++)fc(n,x+.25,y+.3,2.4,1.9,.15,n%2?1.6:2.1,.14,.5,esq(n)?'#9fd0e0':'#b5dfec');box(x+.1,y+.15,2.75,2.2,.8,.1,'#e8dfc8','#a8843a','#c79d48');box(x+1,y+2.2,.8,.45,0,.5,'#e8dfc8','#a8843a','#c79d48');car(x+2.2,y+2.4,.5,.26,'#17181a')}
 if(o.k==='hotel'){flat('#9cab7f',x,y,3,3);flat('#c9c4b5',x+.2,y+2.2,2.6,.6);box(x+.4,y+.4,2.2,1.7,0,3,'#f0e6d2','#c98f5a','#e0aa74');for(let f=0;f<5;f++)for(let n=0;n<4;n++)for(let i=0;i<5-n%2;i++)fc(n,x+.4,y+.4,2.2,1.7,.12+i*(n%2?.4:.42),.26,.3+f*.54,.3,night()>.3&&hash(i+o.x+n,f+o.y)>.4?'#ffe08a':esq(n)?'#4f7f95':'#74aac0');box(x+.9,y+2.1,1.2,.4,0,.4,'#c92a1e','#8e1d14','#a82016')}
 if(o.k==='sub'){flat('#b8b4a5',x,y,2,2);box(x+.2,y+.2,.8,.8,0,.6,'#e9e6db','#bdb9ac','#d6d2c5');for(const[a,c]of[[1.3,.5],[.6,1.35],[1.4,1.35]]){box(x+a-.2,y+c-.2,.4,.4,0,.45,'#8b949a','#5f686e','#757f85');for(const d of[-.1,.1])line('#b86a3a',1.4,[x+a+d,y+c,.45,x+a+d,y+c,.75])}line('#54585f',.7,[x+.1,y+1.9,1.4,x+1.9,y+1.9,1.4]);line('#54585f',1.2,[x+.15,y+1.9,0,x+.15,y+1.9,1.5]);line('#54585f',1.2,[x+1.85,y+1.9,0,x+1.85,y+1.9,1.5])}
 if(o.k==='hang'){flat('#a2a7aa',x,y,4,4);abob(x+.3,y+.2,3.4,3.3,1.1,.95,8,['#e9eef0','#e9eef0','#e9eef0','#cfd8dc','#cfd8dc','#aab7be','#aab7be','#aab7be'],['#c6c2b4','#c6c2b4','#d6d2c5']);lf('#2f3338',x+.7,y+3.5,2.6,0,1.25);lf('#0a5f9e',x+.7,y+3.5,2.6,1.25,.2)}}
function onibus(x,y,w,d){const h=w>d;box(x,y,w,d,.05,.36,'#f3f1e8','#1d7f4f','#24925d');fc(0,x,y,w,d,.06,w-.12,.2,.14,'#35404a');fc(1,x,y,w,d,.05,d-.1,.2,.14,'#4a5966');fc(2,x,y,w,d,.06,w-.12,.2,.14,'#35404a');fc(3,x,y,w,d,.05,d-.1,.2,.14,'#4a5966')}
function tank(x,y,r,h){if(rec){grupo(x-r,y-r,2*r,2*r,0,h);return raw(()=>tank(x,y,r,h))}const a=r*HX*Z*1.4,b=a/2;g.fillStyle='#c9ccca';g.beginPath();g.ellipse(X(x,y),Y(x,y),a,b,0,0,Math.PI);g.lineTo(X(x,y)-a,Y(x,y,h));g.ellipse(X(x,y),Y(x,y,h),a,b,0,Math.PI,0,true);g.fill();g.fillStyle='#eceeea';g.fillRect(X(x,y)-a*.6,Y(x,y,h),a*.45,h*HX*Z+b*.7);g.fillStyle='#f7f5ee';g.beginPath();g.ellipse(X(x,y),Y(x,y,h),a,b,0,0,7);g.fill();g.strokeStyle='#c92a1e';g.lineWidth=2*Z;g.beginPath();g.ellipse(X(x,y),Y(x,y,h*.7),a,b,0,0,Math.PI);g.stroke()}
function truck(x,y,c){box(x,y,.3,.6,.06,.26,c,'#8e1d14',c);box(x,y+.6,.3,.2,.06,.34,'#f3f1e8','#4f7f95','#74aac0')}
function plane(f){const c=C[f.cls],L=c.L,S2=c.S/2,r=c.r,ch=Math.cos(f.h),sh=Math.sin(f.h),col=(airl(f.a)||AIR[0]).c;let x=f.x,y=f.y;if(f.st==='ti'||f.st==='to'){x-=sh*.14;y+=ch*.14}
 const z=f.z+r*1.5,q=(a,b,u)=>[x+a*ch-b*sh,y+a*sh+b*ch,u],P=(col,...p)=>poly(col,...p.flat());
 const wr=f.cls==='P'?.06:.1,sw=f.cls==='P'?.04:.24,wz=f.cls==='P'?z+r*.8:z-r*.4;
 const sz=.02;g.globalAlpha=.25*cl(1-f.z/14,.2,1);const sx=f.z*.35;const Q=(a,b)=>{const p=q(a,b,sz);return[p[0]+sx,p[1]+sx*.3,sz]};P('#1a2416',Q(L*.5,0),Q(L*.4,r),Q(L*.08,r),Q(-L*sw+.0,S2),Q(-L*sw-.12,S2),Q(-L*.12,r),Q(-L*.4,r*.6),Q(-L*.48,S2*.36),Q(-L*.5,0),Q(-L*.48,-S2*.36),Q(-L*.4,-r*.6),Q(-L*.12,-r),Q(-L*sw-.12,-S2),Q(-L*sw,-S2),Q(L*.08,-r),Q(L*.4,-r));g.globalAlpha=1;
 const wing=s=>{P(s*((VA2+VB2)*ch-(VA1+VB1)*sh)>0?'#c9d0d4':'#dfe4e6',q(L*wr,s*r*.6,wz),q(-L*sw+L*.06,s*S2,wz+.08),q(-L*sw-.04*L,s*S2,wz+.08),q(-L*(wr+.04),s*r*.6,wz))};
 const eng=s=>{const a=q(L*.1-L*sw*.3,s*S2*.38,wz-r*.5),b=q(-L*.04-L*sw*.3,s*S2*.38,wz-r*.5);g.lineCap='round';line('#7d878d',r*13,[...a,...b]);line('#eceeea',r*6,[...a,...b]);if(f.cls==='P'){const p=q(L*.16,s*S2*.38,wz);line('rgba(60,64,70,.6)',1,[p[0],p[1],p[2]-.2,p[0],p[1],p[2]+.2])}};
 const far=(ch>=0)===(sh<0||ch>Math.abs(sh))?1:-1; // asa mais distante primeiro
 const s1=dep(...q(0,1,0))<dep(...q(0,-1,0))?1:-1,fwd=(VA1+VB1)*ch+(VA2+VB2)*sh;
 const tailp=()=>{P('#d3d9dc',q(-L*.4,0,z+.04),q(-L*.5,S2*.36,z+.06),q(-L*.55,S2*.36,z+.06),q(-L*.5,0,z+.04),q(-L*.55,-S2*.36,z+.06),q(-L*.5,-S2*.36,z+.06));P(col,q(-L*.33,0,z+r*.5),q(-L*.47,0,z+r*.6+L*.2),q(-L*.55,0,z+r*.6+L*.2),q(-L*.5,0,z+r*.3))};
 if(f.cls!=='P'){eng(s1);wing(s1);wing(-s1);eng(-s1)}
 if(fwd>0)tailp();
 const a=q(L*.5-r,0,z),b=q(-L*.22,0,z),t=q(-L*.5,0,z+r*.55),w=r*2*HX*1.25;g.lineCap='round';
 const bd=(cc,k,dy)=>{g.save();g.translate(0,-dy*Z);line(cc,w*k,[...a,...b]);const dx=X(t[0],t[1])-X(b[0],b[1]),dyy=Y(...t)-Y(...b),n=Math.hypot(dx,dyy)||1,nx=-dyy/n*w*k*Z/2,ny=dx/n*w*k*Z/2;g.fillStyle=cc;g.beginPath();g.moveTo(X(b[0],b[1])+nx,Y(...b)+ny);g.lineTo(X(t[0],t[1])+nx*.25,Y(...t)+ny*.25);g.lineTo(X(t[0],t[1])-nx*.25,Y(...t)-ny*.25);g.lineTo(X(b[0],b[1])-nx,Y(...b)-ny);g.fill();g.restore()};
 bd('#a3adb3',1,0);bd('#fbfaf5',.8,w*.09);
 if(f.kind==='pax'){g.lineCap='butt';const v=w*.08*-1;g.save();g.translate(0,-w*.06*Z);line('#35566a',w*.15,[...q(L*.34,0,z),...q(-L*.25,0,z+r*.1)],[r*5,r*4]);g.restore()}else line(col,w*.2,[...q(L*.2,0,z),...q(-L*.2,0,z)]);
 const nn=q(L*.5-r*.6,0,z+r*.55);g.fillStyle='#2b3f4c';g.beginPath();g.arc(X(nn[0],nn[1]),Y(...nn),w*.17*Z,0,7);g.fill();
 if(f.cls==='P'){wing(s1);eng(s1);wing(-s1);eng(-s1)}
 if(fwd<=0)tailp();g.lineCap='butt';
 if(f.id===ui.selF){g.strokeStyle='#ffcb1f';g.lineWidth=3;g.beginPath();g.ellipse(X(x,y),Y(x,y,f.z),L*HX*Z*.75,L*HY*Z*.75,0,0,7);g.stroke()}}
function service(f,o){const c=o.w/2,n=o.nose,dx=Math.cos(n),dy=Math.sin(n),cx=o.x+c,cy=o.y+c,px=-dy,py=dx,k=C[f.cls].r*3;
 if(f.cls!=='P'&&o.touch==='term'){const a=[cx+dx*c+px*c*.55,cy+dy*c+py*c*.55],b=[cx+dx*c*.55+px*k*.7,cy+dy*c*.55+py*k*.7];g.lineCap='butt';line('#8f989d',9,[a[0],a[1],.55,b[0],b[1],.5]);line('#eceeea',6,[a[0],a[1],.66,b[0],b[1],.6])}
 if(f.crew&&f.prog<TR(f)){const a=.5*c;box(cx-dx*c*.35+px*(k+.12)-.15,cy-dy*c*.35+py*(k+.12)-.15,.3,.3,.04,.18,'#ffcb1f','#b98f00','#e0ad00');if(f.kind!=='exec'&&f.kind!=='mro')for(let i=0;i<BAG[f.cls];i++)box(cx-dx*c*(.62+i*.22)+px*(k+.12)-.12,cy-dy*c*(.62+i*.22)+py*(k+.12)-.12,.25,.25,.04,.1,'#0a5f9e','#06406b','#084f84');if(!f.fu&&net.comb)box(cx-px*(k+.3)-.2,cy-py*(k+.3)-.2,.4,.4,.05,.28,'#f3f1e8','#c92a1e','#e0402f')}}
function heli(h){const{x,y,z}=h,c=Math.cos(h.h),s=Math.sin(h.h),q=(f,r,u)=>[x+f*c-r*s,y+f*s+r*c,z+u];g.lineCap='round';
 g.globalAlpha=.22;const a=X(x+z*.35,y+z*.1),b=Y(x+z*.35,y+z*.1);g.fillStyle='#1a2416';g.beginPath();g.ellipse(a,b,11*Z,5.5*Z,0,0,7);g.fill();g.globalAlpha=1;
 line('#17181a',1.2,[...q(.35,.22,.06),...q(-.35,.22,.06)]);line('#17181a',1.2,[...q(.35,-.22,.06),...q(-.35,-.22,.06)]);
 line(h.c,3,[...q(-.2,0,.34),...q(-1.05,0,.44)]);line(h.c,2.2,[...q(-1,0,.4),...q(-1.1,0,.72)]);line(h.c,11,[...q(.22,0,.32),...q(-.18,0,.34)]);line('#fff',3,[...q(.15,0,.24),...q(-.2,0,.24)]);line('#2b3f4c',6,[...q(.4,0,.36),...q(.34,0,.38)]);line('#17181a',1.6,[...q(0,0,.5),...q(0,0,.68)]);
 const on=h.st!=='so'||h.t<6,r=clock*(on?26:0)+h.id;if(on){g.globalAlpha=.16;g.fillStyle='#17181a';g.beginPath();g.ellipse(X(x,y),Y(x,y,z+.7),17*Z,8.5*Z,0,0,7);g.fill();g.globalAlpha=1}
 for(const k of[0,1.57])line('#2b2e33',1.3,[x+Math.cos(r+k)*.75,y+Math.sin(r+k)*.75,z+.7,x-Math.cos(r+k)*.75,y-Math.sin(r+k)*.75,z+.7]);g.lineCap='butt'}
let tl=null,tlv=-1;
function statics(){const kv=ver+S.seed*1e4+VR/8;if(tlv===kv)return tl;tlv=kv;tl=[];
 for(let y=2;y<H;y++)for(let x=0;x<W;x++){if(K[ix(x,y)])continue;const o=own(x,y),p=((y/PL)|0)*PW+((x/PL)|0),t=ltype(p),h=hash(x*1.7,y*2.3);const pr=o?.018:t==='mata'?.34:t==='sitio'?.07:.025;if(h<pr)tl.push({x:x+.5,y:y+.5,t:1,s:.75+hash(y,x)*.45,c:hash(x+5,y)<.35?1:hash(x,y+9)>.95?2:0})}
 for(let p=0;p<PW*PH;p++)if(!S.land.includes(p)&&ltype(p)==='sitio'){const x=(p%PW)*PL+3+(hash(p,1)*5|0),y=((p/PW)|0)*PL+4+(hash(1,p)*4|0);tl.push({t:3,x:x+1,y:y+1,c:p%2?'#c65a35':'#8d4a2f'})}
 for(const o of S.objs){const c={x:o.x+o.w/2,y:o.y+o.h/2,t:4,o};if(o.k==='term'&&o.sh!=='O'||o.k==='est')for(const[x,y]of tls(o))tl.push({x:x+.5,y:y+.5,t:o.k==='est'?5:2,o});else if(!isG(o.k)&&o.k!=='pista')tl.push(c)}
 for(const q of tl)q.k=dep(q.x,q.y);tl.sort((a,b)=>a.k-b.k);return tl}
function house(x,y,c){box(x,y,1.6,1.1,0,.55,'#eee','#cfc7b2','#efe8d6');poly(c,x-.1,y+1.2,.5,x+1.7,y+1.2,.5,x+1.7,y+.55,1.05,x-.1,y+.55,1.05);poly('#efe8d6',x+1.6,y,.55,x+1.6,y+1.1,.55,x+1.6,y+.55,1);lf('#6b4423',x+.65,y+1.1,.3,0,.4)}
const night=()=>{const t=tod();return t<290?.7:t<365?(365-t)/75*.7:t<1060?0:t<1170?(t-1060)/110*.75:.75};
function glow(x,y,z,r,c){const a=X(x,y),b=Y(x,y,z),q=r*HX*Z,k=g.createRadialGradient(a,b,0,a,b,q);k.addColorStop(0,c);k.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=k;g.fillRect(a-q,b-q,q*2,q*2)}
const dot=(x,y,z,c,r)=>{const a=X(x,y),b=Y(x,y,z);if(a<0||b<0||a>VW||b>VH)return;g.fillStyle=c;g.beginPath();g.arc(a,b,r*Z,0,7);g.fill()};
function fx(x,y,k,t){if(parts.length<60)for(let i=0;i<(k==='poeira'?7:1);i++)parts.push({x:x+rnd(-.3,.3),y:y+rnd(-.3,.3),z:.1,l:1,k,t})}
// ---------- movimento nas ruas e calçadas: só visual, acompanha o número de passageiros
let carros=[],gente=[],trv=-1,alvos=null,spawn=0,andam=0,busT=.8,colT=0;const ROUPA=['#c92a1e','#0a5f9e','#1d7f4f','#5b3a9b','#e0a800','#2d3a45','#d1477a'];
const passa=(b,x)=>carros.push({p:b?[[-2,1.5],[W+2,1.5]]:[[W+2,.5],[-2,.5]],i:0,x,y:b?1.5:.5,c:pk0(CARS),w:0,reto:b?1:2});
function destinos(){trv=rv;carros=[];gente=[];for(let i=0;i<22;i++){const b=i%2,x=(i+hash(i,4)*.7)*W/22;passa(b,x)}alvos={bus:[],col:[],porta:[],vaga:[],taxi:[]};const v=o=>ring(o).map(([x,y])=>ix(x,y)).filter(i=>K[i]==='via'&&ROAD[i]);
 for(const o of S.objs)if(!o.err){if(o.k==='term')alvos.porta.push(...v(o));if(o.k==='est'||o.k==='gar'){const l=v(o);if(l.length)alvos.vaga.push({o,l})}if(o.k==='txp')alvos.taxi.push(...v(o));if(o.k==='oni')alvos.bus.push(...v(o));if((o.k==='oni'||o.k==='met')&&!o.ob)alvos.col.push(o)}}
function rotaC(i){const p=[];while(i>=0&&p.length<400){p.push(ctr(i));i=RP[i]}p.reverse();const x=p[0][0],s=R0v()<.5?-1:1;p.unshift([cl(x+s*40,-2,W+2),s>0?.5:1.5]);p[1]=[x,s>0?.5:1.5];return p}
const R0v=()=>Math.random(),pk0=a=>a[(R0v()*a.length)|0];
function pessoa(o,vai){if(o.pe<0||gente.length>70)return;const p=[];let i=o.pe,n=0;while(i>=0&&n++<400){const[x,y]=ctr(i),l=K[i]==='via'||K[i]==='rod'?.38:.16;p.push([x+(hash(n,gente.length)-.5)*.1+l*(vai?1:-1)*.6,y+l*(vai?1:-1)*.6]);i=WP[i]}const[ex,ey]=p[p.length-1],t=N4.find(([a,b])=>inb((ex|0)+a,(ey|0)+b)&&K[ix((ex|0)+a,(ey|0)+b)]==='term');if(t)p.push([ex+t[0]*.6,ey+t[1]*.6]);if(p.length<2)return;if(!vai)p.reverse();gente.push({p,i:0,x:p[0][0],y:p[0][1],c:pk0(ROUPA),m:R0v()<.5})}
function anda(a,d){while(d>0&&a.i<a.p.length-1){const[x,y]=a.p[a.i+1],u=x-a.x,v=y-a.y,q=Math.hypot(u,v);if(q<=d){a.x=x;a.y=y;a.i++;d-=q}else{a.x+=u/q*d;a.y+=v/q*d;a.dx=u/q;a.dy=v/q;d=0}}return a.i>=a.p.length-1}
function transito(dt){if(trv!==rv)destinos();const sp=demoMode?1:S.sp?1+Math.log2(S.sp)*.5:0;dt*=sp;if(!dt)return;const t=tod(),h=t>270&&t<1380?1:.15;spawn+=dt*h*cl(dpax()/900,.5,6);andam+=dt*h*cl(dpax()/900,.6,5);while(andam>1){andam--;const l=alvos.vaga.filter(a=>R0v()<.2+ocup(a.o));if(l.length)pessoa(pk0(l).o,R0v()<.5)}
 if(alvos.bus.length){busT+=dt*h*S.onf*net.oni/30;if(busT>1){busT=0;const c={p:rotaC(pk0(alvos.bus)),i:0,bus:1,w:3};c.x=c.p[0][0];c.y=c.p[0][1];if(!carros.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<1.6)&&carros.filter(q=>q.bus).length<10)carros.push(c)}}
 if(alvos.col.length){colT+=dt*h*cl(dpax()*(onQ()+mtQ())/350,.15,2.5);while(colT>1){colT--;pessoa(pk0(alvos.col),R0v()<.5)}}
 while(spawn>1){spawn--;if(carros.length>=66)continue;const u=R0v(),tx=net.taxi&&alvos.porta.length&&u<.22,vg=!tx&&alvos.vaga.length&&u<.5;if(vg){const a=pk0(alvos.vaga);carros.push({p:rotaC(pk0(a.l)),i:0,c:pk0(CARS),o:a.o,w:.4})}else if(alvos.porta.length){const p=tx&&alvos.taxi.length?rotaC(pk0(alvos.taxi)):null;if(p&&R0v()<.4)carros.push({p,i:0,c:'#ffcb1f',tx,w:1.5});else carros.push({p:rotaC(pk0(alvos.porta)),i:0,c:tx?'#ffcb1f':pk0(CARS),tx,w:2.5})}const c=carros[carros.length-1];if(c&&c.x==null){c.x=c.p[0][0];c.y=c.p[0][1];if(carros.some(q=>q!==c&&Math.hypot(q.x-c.x,q.y-c.y)<.9))carros.pop()}}
 for(const c of carros){if(c.f>0){c.f-=dt;if(c.f<=0){if(c.o){for(let k=0;k<1+(R0v()*2|0);k++)pessoa(c.o,1);c.fim=1}else{c.p=[...c.p].reverse().map((q,k,l)=>k>l.length-3?[q[0],2-q[1]]:q);c.i=0;c.volta=1}}continue}
  let pr=0;for(const q of carros)if(q!==c&&!q.f&&q.dx===c.dx&&q.dy===c.dy){const u=(q.x-c.x)*(c.dx||0)+(q.y-c.y)*(c.dy||0),v=Math.abs((q.x-c.x)*(c.dy||0))+Math.abs((q.y-c.y)*(c.dx||0));if(u>.01&&u<(q.bus||c.bus?1.3:.75)&&v<.2)pr=1}
  if(pr&&(c.pr=(c.pr||0)+dt)<3)continue;if(!pr)c.pr=0;if(anda(c,dt*3.2)){if(c.reto)c.x=c.reto===1?-2:W+2,c.i=0;else if(c.volta)c.fim=1;else c.f=c.w}}
 for(const a of gente)if(anda(a,dt*.9))a.fim=1;carros=carros.filter(c=>!c.fim);gente=gente.filter(a=>!a.fim)}
function carroR(c){const u=c.dx||0,v=c.dy||0,e=c.y<2?0:.22,x=c.x-v*e,y=c.y+u*e,h=Math.abs(u)>=Math.abs(v),L=c.bus?1.15:.5,A=c.bus?.34:.26,w=h?L:A,d=h?A:L;if(c.bus)return onibus(x-w/2,y-d/2,w,d);car(x-w/2,y-d/2,w,d,c.c);if(c.tx)box(x-.05,y-.05,.1,.1,.22,.07,'#fff','#17181a','#17181a')}
function gentinha(a){const b=Math.abs(Math.sin(clock*9+a.x*3))*.02;box(a.x-.04,a.y-.04,.08,.08,b,.17,a.c,a.c,a.c);if(a.m)box(a.x+.05,a.y+.02,.06,.06,0,.09,'#17181a','#17181a','#2b2e33');dot(a.x,a.y,.23+b,'#b98560',1)}
function render(dt){clock+=dt;transito(Math.min(dt,.1));g.setTransform(DPR,0,0,DPR,0,0);pos();ground();
 if(pv)preview();
 const L=statics(),P=S.fl.filter(f=>f.st!=='ag').map(f=>({k:dep(f.x,f.y),f,x:f.x,y:f.y}));const D=P.filter(p=>p.f.z<1.2);
 for(const f of S.fl)if(f.st==='so'||f.st==='ti'&&0){const o=obj(f.g);if(o&&f.st==='so')D.push({k:dep(f.x,f.y)+.01,sv:1,f,o,x:f.x,y:f.y})}
 for(const h of S.hl)if(h.z<1.2)D.push({k:dep(h.x,h.y)+1.1,hl:h,x:h.x,y:h.y});for(const f of S.fl)if(f.st==='to'&&f.tugT>S.T)D.push({k:dep(f.x,f.y)+.4,tg:f,x:f.x,y:f.y});
 for(const c of carros)D.push({k:dep(c.x,c.y)+.05,cr:c,x:c.x,y:c.y});if(Z>.75)for(const a of gente)D.push({k:dep(a.x,a.y)+.02,ge:a,x:a.x,y:a.y});
 D.sort((a,b)=>a.k-b.k);let j=0;
 for(const s of L){while(j<D.length&&D[j].k<=s.k)dyn(D[j++]);if(!vis(s.x,s.y,70))continue;if(s.t===1)tree(s.x,s.y,s.s,s.c);else if(s.t===2)termTile(s.x-.5,s.y-.5,s.o);else if(s.t===3){setM({x:s.x-1,y:s.y-1},2,4-VR);house(0,0,s.c);vbase()}else if(s.t===5)parkCars(s.o,s.x-.5,s.y-.5);else bld(s.o)}
 while(j<D.length)dyn(D[j++]);
 const n=night();if(n>0){g.fillStyle=`rgba(22,20,58,${n*.78})`;g.fillRect(0,0,VW,VH);lights(n)}
 for(const p of P)if(p.f.z>=1.2)plane(p.f);for(const h of S.hl)if(h.z>=1.2)heli(h);
 if(n>.2)for(const{f}of P){const b=(clock*1.5+f.id)%1<.15;const L2=C[f.cls].L;if(b)dot(f.x,f.y,f.z+.5,'#ff5a4a',2.4);if(f.st!=='so')glow(f.x+Math.cos(f.h)*L2*.6,f.y+Math.sin(f.h)*L2*.6,f.z+.1,1.5,'rgba(255,246,200,.75)')}
 weather(dt);
 for(const p of parts){p.l-=dt*(p.k==='poeira'?1.4:.7);p.z+=dt*(p.k==='poeira'?.5:1.2);if(p.k==='poeira'){g.globalAlpha=Math.max(0,p.l*.5);dot(p.x,p.y,p.z,'#eceeea',5*(1.6-p.l));g.globalAlpha=1}}parts=parts.filter(p=>p.l>0);
 if(pv&&pv.t==='demo'&&pv.tiles)preview();
 if(!demoMode)badges()}
function dyn(d){if(!vis(d.x,d.y,110))return;if(d.cr)return carroR(d.cr);if(d.ge)return gentinha(d.ge);if(d.hl)return heli(d.hl);if(d.tg){const f=d.tg,q=C[f.cls].L*.5+.35,a=f.x+Math.cos(f.h)*q,b=f.y+Math.sin(f.h)*q;line('#17181a',1.5,[a,b,.12,f.x+Math.cos(f.h)*q*.7,f.y+Math.sin(f.h)*q*.7,.12]);return box(a-.25,b-.2,.5,.4,.05,.26,'#ffcb1f','#b98f00','#e0ad00')}
 if(d.c){const tx=!demoMode&&net.taxi&&d.i%4===1,c=tx?'#ffcb1f':CARS[d.i%6];car(d.x,d.y,.5,.26,c);if(tx)box(d.x+.2,d.y+.08,.1,.1,.22,.06,'#fff','#17181a','#17181a')}else if(d.sv)service(d.f,d.o);else plane(d.f)}
function lights(n){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,n*1.35);
 for(const o of S.objs){if(!vis(o.x+o.w/2,o.y+o.h/2,400))continue;
  if(o.k==='pista'){for(let a=0;a<=o.len;a+=1){const c=a===0||a===o.len?'#59ff9b':'#fff2c4';for(const b of[-.1,2.1])o.d?dot(o.x+b,o.y+a,.05,c,1.5):dot(o.x+a,o.y+b,.05,c,1.5)}}
  if(o.k==='term'&&o.sh==='O'){if(bt(o)>=1){const c=corte(o.w);lados(oito(o.x,o.y,o.w,o.h,c),({p,q})=>fx8('rgba(255,210,120,.7)',p,q,.04,.96,.16,.75));glow(o.x+o.w/2,o.y+o.h/2,1.4,o.w*.5,'rgba(190,235,255,.45)')}}
  else if(o.k==='term')for(const[x,y]of tls(o))for(let n=0;n<4;n++){const a=x+NV[n][0],b=y+NV[n][1];if(!vis4(n)||inb(a,b)&&K[ix(a,b)]==='term')continue;fc(n,x,y,1,1,.06,.88,.16,.62,esq(n)?'rgba(255,206,110,.75)':'rgba(255,216,130,.75)');if(esq(n)&&(x+y)%2)glow(a+.5,b+.5,.1,1.5,'rgba(255,200,110,.28)')}
  if(isG(o.k))glow(o.x+o.w/2,o.y+o.h/2,.2,o.w*1.1,'rgba(255,225,160,.35)');
  if(o.k==='torre'){glow(o.x+1,o.y+1,3.4,1.7,'rgba(150,230,255,.6)');if(clock%1<.5)dot(o.x+1,o.y+1,4.7,'#ff4a3a',2.5)}
  if(['fogo','carga','hang','hotel','sub','comb','exec','heli','mro','gar','txp','oni','met'].includes(o.k))glow(o.x+o.w/2,o.y+o.h/2,.5,o.w*.9,'rgba(255,205,120,.35)');
  if(o.k==='est')glow(o.x+o.w/2,o.y+o.h/2,.8,1.8,'rgba(255,225,160,.35)')}
 if(Z>.8)for(const i of S.taxi){const x=i%W,y=(i/W)|0;if((x+y)%2===0)dot(x+.08,y+.08,.05,'#4aa8ff',1.2)}
 for(const c of carros)if(c.dx!=null)glow(c.x+c.dx*.5,c.y+c.dy*.5,.1,.7,'rgba(255,246,200,.5)');
 for(let i=0;i<W;i+=6)glow(i,2.2,.8,1.4,'rgba(255,200,110,.4)');
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function weather(){const w=demoMode?'sol':wnow();if(w==='nuvem'){g.fillStyle='rgba(90,100,110,.12)';g.fillRect(0,0,VW,VH)}
 if(w==='chuva'||w==='tempestade'){g.fillStyle=w==='chuva'?'rgba(50,64,80,.26)':'rgba(28,34,52,.46)';g.fillRect(0,0,VW,VH);g.strokeStyle='rgba(215,230,240,.5)';g.lineWidth=1.2;g.beginPath();const n=w==='chuva'?130:240;for(let i=0;i<n;i++){const x=(hash(i,1)*VW*1.2+clock*-160)%(VW*1.1),y=(hash(1,i)*VH+clock*900)%VH,a=x<0?x+VW*1.1:x;g.moveTo(a,y);g.lineTo(a-4,y+17)}g.stroke();if(w==='tempestade'&&hash((clock*3)|0,5)>.95){g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,0,VW,VH)}}
 if(w==='neblina'){g.fillStyle='rgba(232,234,230,.42)';g.fillRect(0,0,VW,VH);for(let i=0;i<5;i++){const x=((hash(i,8)*VW+clock*14)%(VW*1.6))-VW*.3,y=hash(8,i)*VH,k=g.createRadialGradient(x,y,0,x,y,VW*.3);k.addColorStop(0,'rgba(245,246,242,.5)');k.addColorStop(1,'rgba(245,246,242,0)');g.fillStyle=k;g.fillRect(0,0,VW,VH)}}}
function tag(x,y,z,t,c,f){const a=X(x,y),b=Y(x,y,z);g.font='600 14px "Barlow Semi Condensed",sans-serif';const w=g.measureText(t).width+14;g.fillStyle=c;g.beginPath();g.roundRect(a-w/2,b-22,w,21,5);g.fill();g.strokeStyle='#17181a';g.lineWidth=1.5;g.stroke();g.fillStyle=f;g.textAlign='center';g.fillText(t,a,b-7);g.textAlign='left'}
function badges(){if(Z>.85)for(const o of S.objs)if(isG(o.k)){const n=gname(o),c=o.w/2-.35,sx=VA1+VB1>0?1:-1,sy=VA2+VB2>0?1:-1,a=X(o.x+o.w/2+c*sx,o.y+o.h/2+c*sy),b=Y(o.x+o.w/2+c*sx,o.y+o.h/2+c*sy);g.font=`700 ${cl(8*Z,11,20)}px "Barlow Semi Condensed",sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#17181a';g.strokeText(n,a,b);g.fillStyle='#ffcb1f';g.fillText(n,a,b);g.textAlign='left'}
 for(const o of S.objs)if(o.err)tag(o.x+o.w/2,o.y+o.h/2,o.k==='pista'||isG(o.k)?.4:1.5,Z>1?o.err:'!','#c92a1e','#fff');
 for(const o of S.objs)if(o.ob&&!o.err)tag(o.x+o.w/2,o.y+o.h/2,2.2,`Obra: ${o.ob} ${o.ob>1?'dias':'dia'}`,'#ffcb1f','#17181a');
 for(const f of S.fl)if(f.st!=='ag'&&f.cau&&f.cau!=='pista'&&(f.st==='so'||f.st==='fi'))tag(f.x,f.y,f.z+1.2,Z>1.2?CAU[f.cau]:'!','#ffcb1f','#17181a');
 if(ui.sel){const o=obj(ui.sel);if(o){const q=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h],[o.x,o.y]];line('#ffcb1f',3,q.flatMap(p=>[p[0],p[1],.05]))}}}
function preview(){if(pv.mv){const o=pv.mv,q=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h],[o.x,o.y]];line('#ffcb1f',3,q.flatMap(p=>[p[0],p[1],.05]),[6,4])}
 if(pv.land!=null){const p=pv.land,x=(p%PW)*PL,y=((p/PW)|0)*PL,m=S.land.includes(p),a=adjLand(p);g.globalAlpha=.4;flat(m?'#fff':a?'#ffcb1f':'#c92a1e',x,y,PL,PL);g.globalAlpha=1;return}
 g.globalAlpha=.6;for(const[x,y]of pv.tiles)flat(pv.err?'#e0402f':'#ffe27a',x+.04,y+.04,.92,.92);g.globalAlpha=1;
 if(pv.rect&&B[pv.t]&&(B[pv.t].s&&!isG(pv.t)||pv.sh==='O')){const[x,y,w,h]=pv.rect;g.globalAlpha=pv.err?.35:.75;bld({id:-9,k:pv.t,x,y,w,h,r:pv.r||0,sh:pv.sh,lv:pv.mv&&pv.mv.lv});g.globalAlpha=1;
  if(pv.sh!=='O'){const f=[[0,1],[-1,0],[0,-1],[1,0]][(pv.r||0)&3],a=x+w/2+f[0]*(w/2+.25),b=y+w/2+f[1]*(w/2+.25);poly('#17181a',a+f[0]*.7,b+f[1]*.7,0,a-f[1]*.4,b+f[0]*.4,0,a+f[1]*.4,b-f[0]*.4,0)}}}
function pvTag(){if(!pv)return;if(pv.land!=null){const p=pv.land,x=(p%PW)*PL+6,y=((p/PW)|0)*PL+6;tag(x,y,1,S.land.includes(p)?'Já é seu':adjLand(p)?`${{mata:'Mata',trigo:'Lavoura',pasto:'Pasto',sitio:'Sítio com casa'}[ltype(p)]}: ${money(lprice(p))}`:'Só lotes vizinhos ao seu','#fffdf6','#17181a');return}
 const t=pv.tiles[pv.tiles.length-1];if(!t)return;if(isG(pv.t)&&!pv.err&&pv.rect){const o={x:pv.rect[0],y:pv.rect[1],w:pv.rect[2],h:pv.rect[3]},r=ring(o).map(([x,y])=>K[ix(x,y)]);const m=!r.some(k=>k==='term'||k==='carga'||k==='exec'||k==='mro')?'Encoste em um terminal':!r.includes('taxi')?'Falta taxiway ao lado':'';tag(t[0]+.5,t[1]+.5,1.4,money(pv.cost)+(m?' · '+m:''),m?'#ffcb1f':'#fffdf6','#17181a');return}const ex=pv.len?` · ${pv.len} quadras`:pv.rect&&!B[pv.t].s?` · ${pv.rect[2]} x ${pv.rect[3]}${pv.sh&&pv.sh!=='R'?`, ${pv.tiles.length} quadras`:''}`:'';tag(t[0]+.5,t[1]+.5,1.4,pv.err||pv.lb||money(pv.cost)+ex,pv.err?'#c92a1e':'#fffdf6',pv.err?'#fff':'#17181a')}

// ---------- câmera do raio X: um guichê por equipamento, com a fila real dividida entre os que têm equipe
const RXN=6,RXF=13;let rxFase=[],rxId=[];
function rxLin(){const L=[...Array(S.ct).fill('ct'),...Array(S.rx).fill('rx')],n=Math.floor(act('seg')/2);let v=0;const l=L.map((t,i)=>{const on=i<n||i===n&&act('seg')%2===1,q=i<n?1:on?.5:0;v+=RXE[t].v*2*q;return{t,i,on,v:RXE[t].v*2*q}});const q=Math.round(net.secq||0);let re=q;l.forEach(a=>{a.q=v?Math.min(re,Math.round(q*a.v/v)):0;re-=a.q});for(let i=0;re>0&&v;i=(i+1)%l.length)if(l[i].on){l[i].q++;re--}return l}
function rxCam(dt){const c=$('rxc');if(!c)return;const sv=[g,ox,oy,Z],v0=VR,L=rxLin(),pg=cl(ui.rxp||0,0,Math.max(0,Math.ceil(L.length/RXN)-1)),V=L.slice(pg*RXN,pg*RXN+RXN),cw=c.width,ch=c.height,LX=2.5,w=Math.max(2,V.length)*LX+.4,y0=-1.2,y1=10.6;
 VR=0;vbase();g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);try{
 Z=Math.min((cw-30)/((w+y1-y0)*HX),(ch-90)/((w+y1-y0)*HY+26));ox=cw/2-((w/2)-(y0+y1)/2)*HX*Z;oy=ch/2+26-((w/2)+(y0+y1)/2)*HY*Z+10*Z;
 g.fillStyle='#22262b';g.fillRect(0,0,cw,ch);flat('#dcdfdf',0,y0,w,y1-y0);for(let i=1;i<w;i++)line('#cdd1d1',.35,[i,y0,0,i,y1,0]);for(let j=Math.ceil(y0);j<y1;j++)line('#cdd1d1',.35,[0,j,0,w,j,0]);
 // paredes do fundo
 poly('#c3c9cb',0,y0,0,w,y0,0,w,y0,1.7,0,y0,1.7);poly('#b3babd',0,y0,0,0,y1,0,0,y1,1.7,0,y0,1.7);for(let i=0;i<w-.6;i+=1.25)poly('#9fd0e0',i+.15,y0,.55,i+1.1,y0,.55,i+1.1,y0,1.4,i+.15,y0,1.4);for(let j=y0+.3;j<y1-1;j+=1.6)poly('#8cc0d2',0,j,.55,0,j+1.2,.55,0,j+1.2,1.4,0,j,1.4);
 const D=[],P=(x,y,f)=>D.push({k:x+y,f}),sp=S.sp?S.sp:0;
 const gente2=(x,y,id,o={})=>P(x,y,()=>{const b=o.pa?0:Math.abs(Math.sin(clock*7+id))*.03,co=o.g?'#123a6b':ROUPA[(hash(id,3)*7)|0],a=X(x,y),q=Y(x,y,0),u=HX*Z;g.fillStyle='rgba(20,24,28,.18)';g.beginPath();g.ellipse(a,q,.26*u,.13*u,0,0,7);g.fill();g.fillStyle='#2b2e33';g.fillRect(a-.13*u,q-.3*u-b*u,.11*u,.3*u);g.fillRect(a+.02*u,q-.3*u-b*u,.11*u,.3*u);g.fillStyle=co;g.beginPath();g.roundRect(a-.19*u,q-.72*u-b*u,.38*u,.46*u,.1*u);g.fill();g.fillStyle=['#e8b98f','#b98560','#8a5a3c','#f0cba6'][(hash(id,9)*4)|0];g.beginPath();g.arc(a,q-.87*u-b*u,.145*u,0,7);g.fill();g.fillStyle=o.g?'#0b2342':['#3a2a1c','#17181a','#8a5a2c','#5d5a50'][(hash(id,5)*4)|0];g.beginPath();g.arc(a,q-.9*u-b*u,.15*u,Math.PI,0);g.fill();if(!o.g&&hash(id,7)>.45){g.fillStyle=['#c92a1e','#2d3a45','#0a5f9e'][(hash(id,8)*3)|0];g.beginPath();g.roundRect(a+.2*u,q-.36*u,.2*u,.32*u,.04*u);g.fill();g.strokeStyle='#54585f';g.lineWidth=.03*u;g.strokeRect(a+.25*u,q-.5*u,.1*u,.15*u)}});
 V.forEach((l,i)=>{const x=i*LX+.5,ct=l.t==='ct',id0=l.i;if(rxFase[id0]==null){rxFase[id0]=hash(id0,1);rxId[id0]=id0*97}
  if(l.q>0&&sp){rxFase[id0]+=dt*Math.min(l.v*1.5*sp,2.4);while(rxFase[id0]>=1){rxFase[id0]--;rxId[id0]++}}const f=rxFase[id0],id=rxId[id0];
  // esteira, máquina e bandejas
  P(x+.35,.2,()=>box(x,-.5,.7,1.4,.0,.42,'#4a4f55','#2f3338','#3d4349'));P(x+.35,1.7,()=>{box(x-.12,1,.94,1.45,0,ct?1.25:1.1,l.on?(ct?'#e9f3f6':'#f3f1e8'):'#b9bdbd',l.on?(ct?'#1d7f9e':'#8f989d'):'#858b8f',l.on?(ct?'#2a9bbd':'#b9c3c8'):'#9aa0a4');poly('#17181a',x+.02,2.45,.42,x+.68,2.45,.42,x+.68,2.45,.82,x+.02,2.45,.82);poly(l.on?'#59ff9b':'#e0402f',x+.3,2.45,.92,x+.42,2.45,.92,x+.42,2.45,1,x+.3,2.45,1)});P(x+.35,3.2,()=>box(x,2.5,.7,1.4,0,.42,'#4a4f55','#2f3338','#3d4349'));
  if(l.on&&l.q>0)for(let k=0;k<3;k++){const y=3.7-((k+f)/3)*4.1;if(y>2.5||y<.9)P(x+.35,y+.02+(y>2.5?.4:.3),()=>box(x+.12,y-.2,.46,.4,.42,.14,['#c92a1e','#0a5f9e','#e0a800','#54585f'][((id-k)%4+4)%4],'#2b2e33','#3d4349'))}
  // pórtico detector
  P(x+1.1,1.55,()=>box(x+1,1.5,.1,.3,0,1.15,'#e9e6db','#9da2a5','#b7bcbe'));P(x+1.85,1.85,()=>{box(x+1.75,1.5,.1,.3,0,1.15,'#e9e6db','#9da2a5','#b7bcbe');box(x+1,1.5,.85,.3,1.15,.16,'#f7f5ee',l.on?'#1d7f4f':'#8e1d14',l.on?'#24925d':'#a82016')});
  // equipe: um no monitor, outro no pórtico
  if(l.on){gente2(x+1.02,.75,900+id0,{g:1,pa:1});if(l.v>RXE[l.t].v)gente2(x+1.95,2.55,950+id0,{g:1,pa:1})}
  // fitas da fila
  for(const a of[.95,1.9])for(let j=0;j<4;j++){const y=4.1+j*1.9;P(x+a,y,()=>{line('#6d7076',1.3,[x+a,y,0,x+a,y,.6]);if(j<3)line(l.on?'#0a5f9e':'#8f989d',1.5,[x+a,y,.55,x+a,y+1.9,.55])})}
  // passageiros: o primeiro atravessa, os outros avançam um lugar
  const n=Math.min(l.q,RXF);if(n>0){const y=3.9-f*4.6;gente2(x+1.42,y,id);for(let k=1;k<n;k++)gente2(x+1.42+(hash(id+k,2)-.5)*.16,3.9+(k-f)*.5,id+k)}
  const tx=l.on?`${l.q} na fila`:'Sem equipe',ac=l.q/Math.max(.1,l.v)>30;D.push({k:1e3+i,f:()=>{const a=X(x+1.42,y1-.1),b=Y(x+1.42,y1-.1,0);const f2=(t,y,cor,fu,s)=>{g.font=`600 ${s}px "Barlow Semi Condensed",sans-serif`;const q=g.measureText(t).width+20;g.fillStyle=fu;g.beginPath();g.roundRect(a-q/2,y,q,s+12,7);g.fill();g.fillStyle=cor;g.textAlign='center';g.fillText(t,a,y+s+1);g.textAlign='left'};f2(`Guichê ${l.i+1}: ${tx}`,b-12,l.on?(ac?'#fff':'#17181a'):'#fff',l.on?(ac?'#c92a1e':'#ffcb1f'):'#54585f',V.length>4?21:25);if(l.q>RXF&&V.length<3)f2(`+${l.q-RXF}`,b-12-(V.length>4?36:42),'#17181a','#fffdf6',V.length>4?19:22)}})});
 D.sort((a,b)=>a.k-b.k);for(const d of D)d.f();
 // moldura de câmera
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,cw,46);g.font='600 25px "Barlow Semi Condensed",sans-serif';g.fillStyle='#fff';g.fillText(`Câmera ${pg+1}: raio X`,48,32);g.textAlign='right';g.fillText(`Dia ${day()+1}, ${hm(S.T)}`,cw-18,32);g.textAlign='left';if(!sp||clock%1.2<.75){g.fillStyle=sp?'#ff4a3a':'#9aa0a4';g.beginPath();g.arc(27,23,9,0,7);g.fill()}
 if(!L.length){g.fillStyle='#17181a';g.font='600 30px "Barlow Semi Condensed",sans-serif';g.textAlign='center';g.fillText('Nenhum equipamento instalado',cw/2,ch/2);g.textAlign='left'}
 }finally{[g,ox,oy,Z]=sv;VR=v0;vbase()}}
