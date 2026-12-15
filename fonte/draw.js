const cv=$('cv');let g=cv.getContext('2d'),cam={x:46,y:13,z:1.7},VW=0,VH=0,DPR=1,HX=16,HY=8,hov=null,drag=null,pv=null,clock=0,parts=[];
function size(){VW=innerWidth;VH=innerHeight;DPR=Math.max(1,Math.min(2,devicePixelRatio||1,Math.sqrt(3.4e6/(VW*VH))));cv.width=VW*DPR;cv.height=VH*DPR}
let ox=0,oy=0,Z=1;
const X=(x,y)=>ox+(x-y)*HX*Z,Y=(x,y,z)=>oy+(x+y)*HY*Z-(z||0)*HX*Z;
function pos(){Z=cam.z;ox=VW/2-(cam.x-cam.y)*HX*Z;oy=VH/2-(cam.x+cam.y)*HY*Z}
const unp=(sx,sy)=>{const a=(sx-ox)/(HX*Z),b=(sy-oy)/(HY*Z);return[(a+b)/2,(b-a)/2]};
function poly(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=3)g[i?'lineTo':'moveTo'](X(p[i],p[i+1]),Y(p[i],p[i+1],p[i+2]));g.closePath();g.fill()}
const flat=(c,x,y,w,h,z=0)=>poly(c,x,y,z,x+w,y,z,x+w,y+h,z,x,y+h,z);
function box(x,y,w,d,z,h,t,l,r){poly(l,x,y+d,z,x+w,y+d,z,x+w,y+d,z+h,x,y+d,z+h);poly(r,x+w,y,z,x+w,y+d,z,x+w,y+d,z+h,x+w,y,z+h);flat(t,x,y,w,d,z+h)}
const lf=(c,x,y,w,z,h)=>poly(c,x,y,z,x+w,y,z,x+w,y,z+h,x,y,z+h),rf=(c,x,y,w,z,h)=>poly(c,x,y,z,x,y+w,z,x,y+w,z+h,x,y,z+h);
function line(c,w,p,dash){g.strokeStyle=c;g.lineWidth=w*Z;g.setLineDash(dash?dash.map(v=>v*Z):[]);g.beginPath();for(let i=0;i<p.length;i+=3)g[i?'lineTo':'moveTo'](X(p[i],p[i+1]),Y(p[i],p[i+1],p[i+2]));g.stroke();g.setLineDash([])}
function vis(x,y,m=90){const a=X(x,y),b=Y(x,y);return a>-m*Z&&a<VW+m*Z&&b>-m*Z&&b<VH+m*Z}
const LC={mata:['#86ab52','#7ea34c'],trigo:['#d9c069','#d0b55d'],pasto:['#a9c067','#a2b961'],sitio:['#c9a674','#b7bd66']};
function ground(){g.fillStyle='#b5bd72';g.fillRect(0,0,VW,VH);
 for(let p=0;p<48;p++){const x=(p%8)*PL,y=((p/8)|0)*PL;if(!vis(x+6,y+6,220))continue;
  if(S.land.includes(p)){flat('#97c255',x,y,PL,PL);for(let i=0;i<PL;i+=4)flat('#91bc50',x+i,y,2,PL)}
  else{const t=ltype(p),c=LC[t];flat(c[0],x,y,PL,PL);if(t!=='mata')for(let i=0;i<PL;i+=2)(hash(p,3)>.5)?flat(c[1],x+i,y,1,PL):flat(c[1],x,y+i,PL,1)}}
 // rodovia
 flat('#5b6067',0,0,W,2);line('#f4e9c0',.8,[0,1,0,W,1,0],[7,6]);line('#e9e6da',.7,[0,2,0,W,2,0]);
 // cerca
 for(const p of S.land){const x=(p%8),y=(p/8)|0;for(const[a,b]of N4){const q=(y+b)*8+x+a;if(x+a>=0&&x+a<8&&y+b>=0&&y+b<6&&S.land.includes(q))continue;const x0=(x+(a>0))*PL,y0=(y+(b>0))*PL;if(b<0&&y===0)continue;const e=a?[x0,y0,.25,x0,y0+PL,.25]:[x0,y0,.25,x0+PL,y0,.25];line('#6d7076',1,e);line('#6d7076',3,[e[0],e[1],.1,e[3],e[4],.1],[1,9])}}
 for(const i of S.via){const x=i%W,y=(i/W)|0;if(!vis(x,y))continue;flat('#6a6f76',x,y,1,1);const k=(a,b)=>inb(x+a,y+b)&&(K[ix(x+a,y+b)]==='via'||K[ix(x+a,y+b)]==='rod');const h=k(1,0)||k(-1,0),v=k(0,1)||k(0,-1);if(h&&!v)line('#e9e6da',.6,[x+.1,y+.5,0,x+.6,y+.5,0]);else if(v&&!h)line('#e9e6da',.6,[x+.5,y+.1,0,x+.5,y+.6,0])}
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
function parkCars(o,x,y){const occ=net.park?cl((S.pkn||0)/net.park+.06,0,1):0;for(let i=0;i<3;i++)if(hash(x*3+i,y)<occ)car(x+.06+i/3,y+.1,.2,.36,CARS[(hash(x+i*9,y*2)*6)|0])}
function car(x,y,w,d,c){box(x,y,w,d,.02,.12,c,'#2b2e33',c);box(x+w*.15,y+d*.2,w*.7,d*.55,.14,.08,c,'#35404a','#4a5966')}
let SP={};
function tree(x,y,s,k){const key=k+'|'+((Z*8)|0);let c=SP[key];if(!c){if(Object.keys(SP).length>50)SP={};c=SP[key]=document.createElement('canvas');const u=Z*HX*DPR,w=Math.ceil(u*1.5);c.width=w;c.height=Math.ceil(u*2);const q=c.getContext('2d');q.translate(w/2,c.height-u*.3);
   const cs=[['#4f8a3a','#6aa548','#89bf5b'],['#3f7a3c','#57964a','#74b05a'],['#c98a1b','#e3ab2c','#f2c84d']][k];q.fillStyle='rgba(30,50,20,.22)';q.beginPath();q.ellipse(u*.16,0,u*.5,u*.2,0,0,7);q.fill();q.fillStyle='#7a5a3a';q.fillRect(-u*.05,-u*.45,u*.1,u*.45);
   if(k===1){for(const[a,b,z]of[[.42,.3,0],[.34,.65,0],[.24,1,0]]){q.fillStyle=cs[0];q.beginPath();q.moveTo(-u*a,-u*b);q.lineTo(u*a,-u*b);q.lineTo(0,-u*(b+.62));q.fill();q.fillStyle=cs[2];q.beginPath();q.moveTo(-u*a,-u*b);q.lineTo(-u*a*.1,-u*b);q.lineTo(0,-u*(b+.62));q.fill()}}
   else for(const[a,b,r,m]of[[0,.75,.42,0],[-.07,.84,.34,1],[-.14,.95,.19,2]]){q.fillStyle=cs[m];q.beginPath();q.arc(u*a,-u*b,u*r,0,7);q.fill()}}
 const w=c.width/DPR*s,h=c.height/DPR*s;g.drawImage(c,X(x,y)-w/2,Y(x,y)-h+Z*HX*.3*s,w,h)}
function termTile(x,y,o){const T=(a,b)=>K[ix(x+a,y+b)]==='term',h=1.05,bh=bt(o);if(bh<1){box(x,y,1,1,0,h*bh,'#d8d4c8','#b9b4a6','#c9c4b5');return}
 if(!T(0,1)){lf('#d9d6cc',x,y+1,1,0,h);lf('#4f93b3',x+.06,y+1,.88,.16,.62);lf('#8cc6dc',x+.06,y+1,.34,.16,.62);lf('#17181a',x,y+1,1,.84,.09)}
 if(!T(1,0)){rf('#efece2',x+1,y,1,0,h);rf('#6bb0cd',x+1,y+.06,.88,.16,.62);rf('#a5d8e8',x+1,y+.06,.34,.16,.62);rf('#17181a',x+1,y,1,.84,.09)}
 flat('#f7f5ee',x-.01,y-.01,1.02,1.02,h);if((x+y*2)%3===0)flat('#9fd0e0',x+.2,y+.25,.6,.5,h+.01);
 if(!T(0,1))line('#ffcb1f',1.4,[x,y+1,h,x+1,y+1,h]);if(!T(1,0))line('#ffcb1f',1.4,[x+1,y,h,x+1,y+1,h]);if(hash(x,y)>.84)box(x+.3,y+.3,.35,.35,h,.2,'#d5d8d8','#9da2a5','#b7bcbe')}
const bt=o=>o&&o.bt?Math.min(1,(Date.now()-o.bt)/900+.05):1;
function bld(o){const{x,y}=o,b=bt(o);if(b<1){const w=o.w;box(x+.1,y+.1,w-.2,w-.2,0,b*.9,'#d8d4c8','#b9b4a6','#c9c4b5');return}
 if(o.k==='torre'){flat('#a9aeb0',x,y,2,2);box(x+.25,y+.25,1.5,1.5,0,.55,'#e9e6db','#bdb9ac','#d6d2c5');box(x+.68,y+.68,.64,.64,.55,2.5,'#eee','#c3bfb2','#e6e2d6');lf('#c92a1e',x+.68,y+1.32,.64,2.1,.35);rf('#e0402f',x+1.32,y+.68,.64,2.1,.35);box(x+.42,y+.42,1.16,1.16,3.05,.14,'#e9e6db','#a5a193','#c6c2b4');box(x+.48,y+.48,1.04,1.04,3.19,.5,'#8fd0e6','#3d7f9d','#62aac6');box(x+.4,y+.4,1.2,1.2,3.69,.14,'#f7f5ee','#b5b1a4','#d9d5c8');line('#c92a1e',1.2,[x+1,y+1,3.8,x+1,y+1,4.7])}
 if(o.k==='fogo'){flat('#a9aeb0',x,y,3,3);box(x+.2,y+.2,2.4,1.5,0,1,'#e9e6db','#c92a1e','#a82016');for(let i=0;i<3;i++){lf('#f3f1e8',x+.35+i*.76,y+1.7,.6,0,.72);for(let j=1;j<4;j++)lf('#c9c5b8',x+.35+i*.76,y+1.7,.6,j*.17,.03)}box(x+1.9,y+.4,.5,.5,1,.9,'#f7f5ee','#b5b1a4','#d9d5c8');truck(x+.45,y+1.95,'#d8301f');truck(x+1.5,y+1.95,'#d8301f')}
 if(o.k==='comb'){flat('#b5b09f',x,y,2,2);for(const[a,c]of[[.62,.62],[1.42,1.15]]){tank(x+a,y+c,.46,.95)}line('#54585f',1.5,[x+.3,y+1.7,.1,x+1.7,y+1.7,.1])}
 if(o.k==='carga'){flat('#a2a7aa',x,y,4,4);box(x+.2,y+.2,3.2,2.6,0,1.2,'#7fa3b8','#48697d','#6188a0');for(let i=0;i<4;i++)line('#8fb3c7',1,[x+.2+i*.8+.4,y+.2,1.2,x+.2+i*.8+.4,y+2.8,1.2]);for(let i=0;i<3;i++){lf('#ffcb1f',x+.45+i,y+2.8,.7,0,.75);lf('#2f3338',x+.52+i,y+2.8,.56,0,.66)}for(const[a,c,k]of[[.4,3.2,'#d8301f'],[1.2,3.25,'#1f7a5c'],[1.25,3.7,'#e0a800'],[2.4,3.3,'#0a5f9e']])box(x+a,y+c,.65,.3,0,.32,k,k,k),lf('rgba(0,0,0,.25)',x+a,y+c+.3,.65,0,.32)}
 if(o.k==='out'){const L=S.objs.filter(q=>q.k==='out'&&!q.err),a=S.ads&&S.ads.at.filter(a=>a.t==='out')[L.indexOf(o)],c=a?a.c:'#b9b4a6';line('#54585f',2.2,[x+.25,y+.5,0,x+.25,y+.5,1]);line('#54585f',2.2,[x+.8,y+.5,0,x+.8,y+.5,1]);box(x-.05,y+.4,1.1,.14,.7,.95,'#e9e6db',c,'#8f989d');lf('#fff',x+.06,y+.54,.88,.8,.75);lf(c,x+.1,y+.54,.8,.85,.65);if(a){lf('#fff',x+.18,y+.54,.64,1.2,.1);lf('#fff',x+.26,y+.54,.48,1.02,.07)}}
 if(o.k==='heli'){flat('#6f747b',x,y,2,2);flat('#8a9097',x+.12,y+.12,1.76,1.76);g.strokeStyle='#ffcb1f';g.lineWidth=2*Z;g.beginPath();g.ellipse(X(x+1,y+1),Y(x+1,y+1),.72*HX*Z*1.41,.72*HY*Z*1.41,0,0,7);g.stroke();flat('#fff',x+.66,y+.6,.14,.8);flat('#fff',x+1.2,y+.6,.14,.8);flat('#fff',x+.8,y+.93,.4,.14)}
 if(o.k==='mro'){flat('#a2a7aa',x,y,5,5);const h=1.25,y0=y+.2,y1=y+3.9;for(let q=0;q<2;q++){const a0=x+.25+q*2.3;rf('#b9c3c8',a0+2.2,y0,y1-y0,0,h);lf('#c6c2b4',a0,y1,2.2,0,h);for(let i=0;i<6;i++){const f=j=>[a0+2.2*j/6,h+Math.sin(Math.PI*j/6)*.7],[a,c]=f(i),[d,e]=f(i+1);poly(['#f3c53a','#ffcb1f','#ffd95a','#f0bd24','#d9a612','#b98f00'][i],a,y0,c,d,y0,e,d,y1,e,a,y1,c);poly('#c6c2b4',a,y1,h,a,y1,c,d,y1,e,d,y1,h)}lf('#2f3338',a0+.25,y1,1.7,0,1.2)}for(const[a,c]of[[.5,4.3],[1.2,4.4],[3.2,4.3]])box(x+a,y+c,.4,.3,0,.3,'#c92a1e','#8e1d14','#a82016');box(x+4.1,y+4.2,.6,.5,0,.5,'#e9e6db','#bdb9ac','#d6d2c5')}
 if(o.k==='exec'){flat('#a2a7aa',x,y,3,3);flat('#8fb35f',x+.15,y+2.45,2.7,.4);box(x+.25,y+.3,2.4,1.9,0,.8,'#f7f5ee','#2d3a45','#3d4d5a');lf('#9fd0e0',x+.4,y+2.2,2.1,.14,.5);rf('#b5dfec',x+2.65,y+.45,1.6,.14,.5);box(x+.1,y+.15,2.75,2.2,.8,.1,'#e8dfc8','#a8843a','#c79d48');box(x+1,y+2.2,.8,.45,0,.5,'#e8dfc8','#a8843a','#c79d48');car(x+2.2,y+2.4,.5,.26,'#17181a')}
 if(o.k==='hotel'){flat('#9cab7f',x,y,3,3);flat('#c9c4b5',x+.2,y+2.2,2.6,.6);box(x+.4,y+.4,2.2,1.7,0,3,'#f0e6d2','#c98f5a','#e0aa74');for(let f=0;f<5;f++){for(let i=0;i<5;i++)lf(night()>.3&&hash(i+x,f+y)>.4?'#ffe08a':'#4f7f95',x+.52+i*.42,y+2.1,.26,.3+f*.54,.3);for(let i=0;i<4;i++)rf(night()>.3&&hash(i+y,f+x)>.4?'#ffe08a':'#74aac0',x+2.6,y+.5+i*.4,.25,.3+f*.54,.3)}box(x+.9,y+2.1,1.2,.4,0,.4,'#c92a1e','#8e1d14','#a82016')}
 if(o.k==='sub'){flat('#b8b4a5',x,y,2,2);box(x+.2,y+.2,.8,.8,0,.6,'#e9e6db','#bdb9ac','#d6d2c5');for(const[a,c]of[[1.3,.5],[.6,1.35],[1.4,1.35]]){box(x+a-.2,y+c-.2,.4,.4,0,.45,'#8b949a','#5f686e','#757f85');for(const d of[-.1,.1])line('#b86a3a',1.4,[x+a+d,y+c,.45,x+a+d,y+c,.75])}line('#54585f',.7,[x+.1,y+1.9,1.4,x+1.9,y+1.9,1.4]);line('#54585f',1.2,[x+.15,y+1.9,0,x+.15,y+1.9,1.5]);line('#54585f',1.2,[x+1.85,y+1.9,0,x+1.85,y+1.9,1.5])}
 if(o.k==='hang'){flat('#a2a7aa',x,y,4,4);const h=1.1,y0=y+.2,y1=y+3.5;rf('#d6d2c5',x+3.7,y0,y1-y0,0,h);lf('#c6c2b4',x+.3,y1,3.4,0,h);const n=8,ar=i=>[x+.3+3.4*i/n,h+Math.sin(Math.PI*i/n)*.95];for(let i=0;i<n;i++){const[a,c]=ar(i),[d,e]=ar(i+1);poly(i<3?'#e9eef0':i<5?'#cfd8dc':'#aab7be',a,y0,c,d,y0,e,d,y1,e,a,y1,c);poly('#c6c2b4',a,y1,h,a,y1,c,d,y1,e,d,y1,h)}lf('#2f3338',x+.7,y1,2.6,0,1.25);lf('#0a5f9e',x+.7,y1,2.6,1.25,.2)}}
function tank(x,y,r,h){const a=r*HX*Z*1.4,b=a/2;g.fillStyle='#c9ccca';g.beginPath();g.ellipse(X(x,y),Y(x,y),a,b,0,0,Math.PI);g.lineTo(X(x,y)-a,Y(x,y,h));g.ellipse(X(x,y),Y(x,y,h),a,b,0,Math.PI,0,true);g.fill();g.fillStyle='#eceeea';g.fillRect(X(x,y)-a*.6,Y(x,y,h),a*.45,h*HX*Z+b*.7);g.fillStyle='#f7f5ee';g.beginPath();g.ellipse(X(x,y),Y(x,y,h),a,b,0,0,7);g.fill();g.strokeStyle='#c92a1e';g.lineWidth=2*Z;g.beginPath();g.ellipse(X(x,y),Y(x,y,h*.7),a,b,0,0,Math.PI);g.stroke()}
function truck(x,y,c){box(x,y,.3,.75,.06,.26,c,'#8e1d14',c);box(x,y+.6,.3,.2,.06,.34,'#f3f1e8','#4f7f95','#74aac0')}
function plane(f){const c=C[f.cls],L=c.L,S2=c.S/2,r=c.r,ch=Math.cos(f.h),sh=Math.sin(f.h),col=(airl(f.a)||AIR[0]).c;let x=f.x,y=f.y;if(f.st==='ti'||f.st==='to'){x-=sh*.14;y+=ch*.14}
 const z=f.z+r*1.5,q=(a,b,u)=>[x+a*ch-b*sh,y+a*sh+b*ch,u],P=(col,...p)=>poly(col,...p.flat());
 const wr=f.cls==='P'?.06:.1,sw=f.cls==='P'?.04:.24,wz=f.cls==='P'?z+r*.8:z-r*.4;
 const sz=.02;g.globalAlpha=.25*cl(1-f.z/14,.2,1);const sx=f.z*.35;const Q=(a,b)=>{const p=q(a,b,sz);return[p[0]+sx,p[1]+sx*.3,sz]};P('#1a2416',Q(L*.5,0),Q(L*.4,r),Q(L*.08,r),Q(-L*sw+.0,S2),Q(-L*sw-.12,S2),Q(-L*.12,r),Q(-L*.4,r*.6),Q(-L*.48,S2*.36),Q(-L*.5,0),Q(-L*.48,-S2*.36),Q(-L*.4,-r*.6),Q(-L*.12,-r),Q(-L*sw-.12,-S2),Q(-L*sw,-S2),Q(L*.08,-r),Q(L*.4,-r));g.globalAlpha=1;
 const wing=s=>{P(s*ch-sh>0?'#c9d0d4':'#dfe4e6',q(L*wr,s*r*.6,wz),q(-L*sw+L*.06,s*S2,wz+.08),q(-L*sw-.04*L,s*S2,wz+.08),q(-L*(wr+.04),s*r*.6,wz))};
 const eng=s=>{const a=q(L*.1-L*sw*.3,s*S2*.38,wz-r*.5),b=q(-L*.04-L*sw*.3,s*S2*.38,wz-r*.5);g.lineCap='round';line('#7d878d',r*13,[...a,...b]);line('#eceeea',r*6,[...a,...b]);if(f.cls==='P'){const p=q(L*.16,s*S2*.38,wz);line('rgba(60,64,70,.6)',1,[p[0],p[1],p[2]-.2,p[0],p[1],p[2]+.2])}};
 const far=(ch>=0)===(sh<0||ch>Math.abs(sh))?1:-1; // asa mais distante primeiro
 const s1=(q(0,1,0)[0]+q(0,1,0)[1])<(q(0,-1,0)[0]+q(0,-1,0)[1])?1:-1,fwd=ch+sh;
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
function statics(){if(tlv===ver+S.seed*1e4)return tl;tlv=ver+S.seed*1e4;tl=[];
 for(let y=2;y<H;y++)for(let x=0;x<W;x++){if(K[ix(x,y)])continue;const o=own(x,y),p=((y/PL)|0)*8+((x/PL)|0),t=ltype(p),h=hash(x*1.7,y*2.3);const pr=o?.018:t==='mata'?.34:t==='sitio'?.07:.025;if(h<pr)tl.push({k:x+y+1,x:x+.5,y:y+.5,t:1,s:.75+hash(y,x)*.45,c:hash(x+5,y)<.35?1:hash(x,y+9)>.95?2:0})}
 for(let p=0;p<48;p++)if(!S.land.includes(p)&&ltype(p)==='sitio'){const x=(p%8)*PL+3+(hash(p,1)*5|0),y=((p/8)|0)*PL+4+(hash(1,p)*4|0);tl.push({k:x+y+2,t:3,x,y,c:p%2?'#c65a35':'#8d4a2f'})}
 for(const o of S.objs){if(o.k==='term')for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)tl.push({k:x+y+1,x:x+.5,y:y+.5,t:2,o});else if(o.k==='est')for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)tl.push({k:x+y+1,x:x+.5,y:y+.5,t:5,o});else if(!isG(o.k)&&o.k!=='pista')tl.push({k:o.x+o.y+o.w,x:o.x+o.w/2,y:o.y+o.h/2,t:4,o})}
 tl.sort((a,b)=>a.k-b.k);return tl}
function house(x,y,c){box(x,y,1.6,1.1,0,.55,'#eee','#cfc7b2','#efe8d6');poly(c,x-.1,y+1.2,.5,x+1.7,y+1.2,.5,x+1.7,y+.55,1.05,x-.1,y+.55,1.05);poly('#efe8d6',x+1.6,y,.55,x+1.6,y+1.1,.55,x+1.6,y+.55,1);lf('#6b4423',x+.65,y+1.1,.3,0,.4)}
const night=()=>{const t=tod();return t<290?.7:t<365?(365-t)/75*.7:t<1060?0:t<1170?(t-1060)/110*.75:.75};
function glow(x,y,z,r,c){const a=X(x,y),b=Y(x,y,z),q=r*HX*Z,k=g.createRadialGradient(a,b,0,a,b,q);k.addColorStop(0,c);k.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=k;g.fillRect(a-q,b-q,q*2,q*2)}
const dot=(x,y,z,c,r)=>{const a=X(x,y),b=Y(x,y,z);if(a<0||b<0||a>VW||b>VH)return;g.fillStyle=c;g.beginPath();g.arc(a,b,r*Z,0,7);g.fill()};
function fx(x,y,k,t){if(parts.length<60)for(let i=0;i<(k==='poeira'?7:1);i++)parts.push({x:x+rnd(-.3,.3),y:y+rnd(-.3,.3),z:.1,l:1,k,t})}
function render(dt){clock+=dt;g.setTransform(DPR,0,0,DPR,0,0);pos();ground();
 if(pv)preview();
 const L=statics(),P=S.fl.filter(f=>f.st!=='ag').map(f=>({k:f.x+f.y,f,x:f.x,y:f.y}));const D=P.filter(p=>p.f.z<1.2);
 for(const f of S.fl)if(f.st==='so'||f.st==='ti'&&0){const o=obj(f.g);if(o&&f.st==='so')D.push({k:f.x+f.y+.01,sv:1,f,o,x:f.x,y:f.y})}
 for(const h of S.hl)if(h.z<1.2)D.push({k:h.x+h.y+1.1,hl:h,x:h.x,y:h.y});for(const f of S.fl)if(f.st==='to'&&f.tugT>S.T)D.push({k:f.x+f.y+.4,tg:f,x:f.x,y:f.y});
 for(let i=0;i<16;i++){const b=i%2,s=3.2+hash(i,4)*2,x=((clock*s*(S.sp?1:0)+(S.sp?0:clock*0)+i*13.7)%W);D.push({k:(b?x:W-x)+(b?1.4:.5),c:1,x:b?x:W-x,y:b?1.35:.35,i})}
 D.sort((a,b)=>a.k-b.k);let j=0;
 for(const s of L){while(j<D.length&&D[j].k<=s.k)dyn(D[j++]);if(!vis(s.x,s.y,70))continue;if(s.t===1)tree(s.x,s.y,s.s,s.c);else if(s.t===2)termTile(s.x-.5,s.y-.5,s.o);else if(s.t===3)house(s.x,s.y,s.c);else if(s.t===5)parkCars(s.o,s.x-.5,s.y-.5);else bld(s.o)}
 while(j<D.length)dyn(D[j++]);
 const n=night();if(n>0){g.fillStyle=`rgba(22,20,58,${n*.78})`;g.fillRect(0,0,VW,VH);lights(n)}
 for(const p of P)if(p.f.z>=1.2)plane(p.f);for(const h of S.hl)if(h.z>=1.2)heli(h);
 if(n>.2)for(const{f}of P){const b=(clock*1.5+f.id)%1<.15;const L2=C[f.cls].L;if(b)dot(f.x,f.y,f.z+.5,'#ff5a4a',2.4);if(f.st!=='so')glow(f.x+Math.cos(f.h)*L2*.6,f.y+Math.sin(f.h)*L2*.6,f.z+.1,1.5,'rgba(255,246,200,.75)')}
 weather(dt);
 for(const p of parts){p.l-=dt*(p.k==='poeira'?1.4:.7);p.z+=dt*(p.k==='poeira'?.5:1.2);if(p.k==='poeira'){g.globalAlpha=Math.max(0,p.l*.5);dot(p.x,p.y,p.z,'#eceeea',5*(1.6-p.l));g.globalAlpha=1}}parts=parts.filter(p=>p.l>0);
 if(pv&&pv.t==='demo'&&pv.tiles)preview();
 if(!demoMode)badges()}
function dyn(d){if(!vis(d.x,d.y,110))return;if(d.hl)return heli(d.hl);if(d.tg){const f=d.tg,q=C[f.cls].L*.5+.35,a=f.x+Math.cos(f.h)*q,b=f.y+Math.sin(f.h)*q;line('#17181a',1.5,[a,b,.12,f.x+Math.cos(f.h)*q*.7,f.y+Math.sin(f.h)*q*.7,.12]);return box(a-.25,b-.2,.5,.4,.05,.26,'#ffcb1f','#b98f00','#e0ad00')}
 if(d.c){const c=CARS[d.i%6];car(d.x,d.y,.5,.26,c)}else if(d.sv)service(d.f,d.o);else plane(d.f)}
function lights(n){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,n*1.35);
 for(const o of S.objs){if(!vis(o.x+o.w/2,o.y+o.h/2,400))continue;
  if(o.k==='pista'){for(let a=0;a<=o.len;a+=1){const c=a===0||a===o.len?'#59ff9b':'#fff2c4';for(const b of[-.1,2.1])o.d?dot(o.x+b,o.y+a,.05,c,1.5):dot(o.x+a,o.y+b,.05,c,1.5)}}
  if(o.k==='term'){for(let x=o.x;x<o.x+o.w;x++)if(K[ix(x,o.y+o.h)]!=='term'){lf('rgba(255,206,110,.75)',x+.06,o.y+o.h,.88,.16,.62);if(x%2)glow(x+.5,o.y+o.h+.5,.1,1.5,'rgba(255,200,110,.28)')}for(let y=o.y;y<o.y+o.h;y++)if(K[ix(o.x+o.w,y)]!=='term')rf('rgba(255,216,130,.75)',o.x+o.w,y+.06,.88,.16,.62)}
  if(isG(o.k))glow(o.x+o.w/2,o.y+o.h/2,.2,o.w*1.1,'rgba(255,225,160,.35)');
  if(o.k==='torre'){glow(o.x+1,o.y+1,3.4,1.7,'rgba(150,230,255,.6)');if(clock%1<.5)dot(o.x+1,o.y+1,4.7,'#ff4a3a',2.5)}
  if(['fogo','carga','hang','hotel','sub','comb','exec','heli','mro'].includes(o.k))glow(o.x+o.w/2,o.y+o.h,.5,o.w*.9,'rgba(255,205,120,.35)');
  if(o.k==='est')glow(o.x+o.w/2,o.y+o.h/2,.8,1.8,'rgba(255,225,160,.35)')}
 if(Z>.8)for(const i of S.taxi){const x=i%W,y=(i/W)|0;if((x+y)%2===0)dot(x+.08,y+.08,.05,'#4aa8ff',1.2)}
 for(let i=0;i<W;i+=6)glow(i,2.2,.8,1.4,'rgba(255,200,110,.4)');
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function weather(){const w=demoMode?'sol':wnow();if(w==='nuvem'){g.fillStyle='rgba(90,100,110,.12)';g.fillRect(0,0,VW,VH)}
 if(w==='chuva'||w==='tempestade'){g.fillStyle=w==='chuva'?'rgba(50,64,80,.26)':'rgba(28,34,52,.46)';g.fillRect(0,0,VW,VH);g.strokeStyle='rgba(215,230,240,.5)';g.lineWidth=1.2;g.beginPath();const n=w==='chuva'?130:240;for(let i=0;i<n;i++){const x=(hash(i,1)*VW*1.2+clock*-160)%(VW*1.1),y=(hash(1,i)*VH+clock*900)%VH,a=x<0?x+VW*1.1:x;g.moveTo(a,y);g.lineTo(a-4,y+17)}g.stroke();if(w==='tempestade'&&hash((clock*3)|0,5)>.95){g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,0,VW,VH)}}
 if(w==='neblina'){g.fillStyle='rgba(232,234,230,.42)';g.fillRect(0,0,VW,VH);for(let i=0;i<5;i++){const x=((hash(i,8)*VW+clock*14)%(VW*1.6))-VW*.3,y=hash(8,i)*VH,k=g.createRadialGradient(x,y,0,x,y,VW*.3);k.addColorStop(0,'rgba(245,246,242,.5)');k.addColorStop(1,'rgba(245,246,242,0)');g.fillStyle=k;g.fillRect(0,0,VW,VH)}}}
function tag(x,y,z,t,c,f){const a=X(x,y),b=Y(x,y,z);g.font='600 14px "Barlow Semi Condensed",sans-serif';const w=g.measureText(t).width+14;g.fillStyle=c;g.beginPath();g.roundRect(a-w/2,b-22,w,21,5);g.fill();g.strokeStyle='#17181a';g.lineWidth=1.5;g.stroke();g.fillStyle=f;g.textAlign='center';g.fillText(t,a,b-7);g.textAlign='left'}
function badges(){if(Z>.85)for(const o of S.objs)if(isG(o.k)){const n=gname(o),a=X(o.x+o.w-.35,o.y+o.h-.35),b=Y(o.x+o.w-.35,o.y+o.h-.35);g.font=`700 ${cl(8*Z,11,20)}px "Barlow Semi Condensed",sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#17181a';g.strokeText(n,a,b);g.fillStyle='#ffcb1f';g.fillText(n,a,b);g.textAlign='left'}
 for(const o of S.objs)if(o.err)tag(o.x+o.w/2,o.y+o.h/2,o.k==='pista'||isG(o.k)?.4:1.5,Z>1?o.err:'!','#c92a1e','#fff');
 for(const f of S.fl)if(f.st!=='ag'&&f.cau&&f.cau!=='pista'&&(f.st==='so'||f.st==='fi'))tag(f.x,f.y,f.z+1.2,Z>1.2?CAU[f.cau]:'!','#ffcb1f','#17181a');
 if(ui.sel){const o=obj(ui.sel);if(o){const q=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h],[o.x,o.y]];line('#ffcb1f',3,q.flatMap(p=>[p[0],p[1],.05]))}}}
function preview(){if(pv.mv){const o=pv.mv,q=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h],[o.x,o.y]];line('#ffcb1f',3,q.flatMap(p=>[p[0],p[1],.05]),[6,4])}
 if(pv.land!=null){const p=pv.land,x=(p%8)*PL,y=((p/8)|0)*PL,m=S.land.includes(p),a=adjLand(p);g.globalAlpha=.4;flat(m?'#fff':a?'#ffcb1f':'#c92a1e',x,y,PL,PL);g.globalAlpha=1;return}
 g.globalAlpha=.6;for(const[x,y]of pv.tiles)flat(pv.err?'#e0402f':'#ffe27a',x+.04,y+.04,.92,.92);g.globalAlpha=1}
function pvTag(){if(!pv)return;if(pv.land!=null){const p=pv.land,x=(p%8)*PL+6,y=((p/8)|0)*PL+6;tag(x,y,1,S.land.includes(p)?'Já é seu':adjLand(p)?`${{mata:'Mata',trigo:'Lavoura',pasto:'Pasto',sitio:'Sítio com casa'}[ltype(p)]}: ${money(lprice(p))}`:'Só lotes vizinhos ao seu','#fffdf6','#17181a');return}
 const t=pv.tiles[pv.tiles.length-1];if(!t)return;if(isG(pv.t)&&!pv.err&&pv.rect){const o={x:pv.rect[0],y:pv.rect[1],w:pv.rect[2],h:pv.rect[3]},r=ring(o).map(([x,y])=>K[ix(x,y)]);const m=!r.some(k=>k==='term'||k==='carga'||k==='exec'||k==='mro')?'Encoste em um terminal':!r.includes('taxi')?'Falta taxiway ao lado':'';tag(t[0]+.5,t[1]+.5,1.4,money(pv.cost)+(m?' · '+m:''),m?'#ffcb1f':'#fffdf6','#17181a');return}const ex=pv.len?` · ${pv.len} quadras`:pv.rect&&!B[pv.t].s?` · ${pv.rect[2]} x ${pv.rect[3]}`:'';tag(t[0]+.5,t[1]+.5,1.4,pv.err||pv.lb||money(pv.cost)+ex,pv.err?'#c92a1e':'#fffdf6',pv.err?'#fff':'#17181a')}
