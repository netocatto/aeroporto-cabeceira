let S=null,K,O,ver=0,paths={},comps=[],ROAD,net={},ui={win:null,tab:{},sel:null,tool:null},demoMode=true;
const ix=(x,y)=>y*W+x,inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H,own=(x,y)=>S.land.includes(((y/PL)|0)*PW+((x/PL)|0));
const obj=id=>S.objs.find(o=>o.id===id),isG=k=>k==='gP'||k==='gM'||k==='gG',fp=o=>[o.x,o.y,o.w,o.h];
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
// ---------- formatos de terminal: a obra ocupa só as quadras da máscara
const corte=n=>Math.max(1,Math.floor(n/3.3));
function mask(o,i,j){const s=o.sh;if(!s||s==='R')return true;let w=o.w,h=o.h;if(s==='O'){const c=corte(w)-1,a=w-1-i,b=h-1-j;return i+j>=c&&a+j>=c&&i+b>=c&&a+b>=c}
 const q=o.sr||0;if(q===1)[i,j,w,h]=[j,w-1-i,h,w];else if(q===2)[i,j]=[w-1-i,h-1-j];else if(q===3)[i,j,w,h]=[h-1-j,i,h,w];
 const e=Math.max(2,Math.round(Math.min(w,h)/3)),mx=(w-e)>>1,my=(h-e)>>1,cx=i>=mx&&i<mx+e,cy=j>=my&&j<my+e;
 return s==='L'?i<e||j>=h-e:s==='T'?j<e||cx:s==='U'?i<e||i>=w-e||j<e:s==='H'?i<e||i>=w-e||cy:cx||cy}
const shp=o=>!!o.sh&&o.sh!=='R';
function tls(o){const l=[];for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)if(mask(o,i,j))l.push([o.x+i,o.y+j]);return l}
const area=o=>shp(o)?tls(o).length:o.w*o.h;
// junta quadras soltas em retângulos
function rets(l){const s=new Set(l.map(([x,y])=>ix(x,y))),out=[];for(const[x,y]of l){if(!s.has(ix(x,y)))continue;let w=1,h=1;while(s.has(ix(x+w,y)))w++;for(;;){let ok=y+h<H;for(let i=0;i<w&&ok;i++)ok=s.has(ix(x+i,y+h));if(!ok)break;h++}for(let j=0;j<h;j++)for(let i=0;i<w;i++)s.delete(ix(x+i,y+j));out.push({x,y,w,h})}return out}
const lv=o=>o.lv||1,capO=o=>UP[o.k].v[lv(o)];
function hash(x,y){let n=Math.sin(x*127.1+y*311.7+(S?S.seed:1))*43758.5453;return n-Math.floor(n)}
function ltype(p){const h=hash(p*3.3,7);return h<.3?'mata':h<.62?'trigo':h<.85?'pasto':'sitio'}
function lprice(p){const px=p%PW,py=(p/PW)|0,n=S.land.length-4,t=ltype(p);return Math.round((150000+Math.min(n,20)*28000+Math.max(0,n-20)*14000+(py===0?60000:0))*({mata:.9,trigo:1,pasto:.95,sitio:1.35}[t])/1000)*1000}
function novo(mode,name){
 S={v:1,mode,name,seed:Math.floor(R()*1e4),T:5*60,cash:mode==='livre'?6e6:1.4e6,cat:mode==='livre'?5:1,land:[6,7,PW+6,PW+7],mw:W,objs:[],taxi:[],via:[],nid:1,fl:[],con:[],of:[],
 staff:{ctrl:2,fogo:4,seg:2,solo:4,limp:2,tec:1},trn:[],wage:100,sat:62,rep:40,otp:90,fee:45,park:25,land100:100,fuel:60,fp:1100,auto:true,
 loans:[],today:{},hist:[],stat:nst(),rel:{},wx:[],wx2:[],wind:1,closed:null,neg:0,last:null,tut:{},won:false,sp:1,ev:null,nf:100,mute:false};
 const a=(k,x,y,w,h,e)=>S.objs.push({id:S.nid++,k,x:x+DX,y,w,h,...e});
 a('term',42,4,6,3,{shops:['cafe']});a('gP',42,7,2,2);a('gP',44,7,2,2);a('torre',57,4,2,2);a('fogo',56,8,3,3);a('est',38,4,3,3);
 a('pista',38,15,12,2,{len:12,d:0,ils:false,cond:92});
 for(let x=39;x<=49;x++)S.taxi.push(ix(x+DX,10));S.taxi.push(ix(42+DX,9),ix(44+DX,9));for(let y=11;y<15;y++){S.taxi.push(ix(39+DX,y));S.taxi.push(ix(49+DX,y))}
 for(let x=38;x<=49;x++)S.via.push(ix(x+DX,3));S.via.push(ix(44+DX,2));
 for(const[ai,ci,n]of[[0,0,3],[2,2,3]])S.con.push(mkCon(AIR[ai],CIT.P[ci],'P','pax',n,1,14,60,false));
 fixS(S);for(let y=4;y<7;y++)S.calc.push(ix(41+DX,y));rebuild();S.wx=[];S.wx2=[];genDay();for(let i=0;i<3;i++)S.of.push(genOffer());adNovas(2);
}
// o mapa cresceu de 96 x 72 para 168 x 120: partidas antigas são deslocadas para o meio do terreno novo
const DX=36;
function migra(s){if(s.mw===W)return;const w=96,k=8,t=i=>{const x=i%w,y=(i/w)|0;return y*W+x+DX};s.mw=W;s.land=s.land.map(p=>((p/k)|0)*PW+p%k+DX/PL);s.taxi=s.taxi.map(t);s.via=s.via.map(t);for(const o of s.objs)o.x+=DX;
 const mv=l=>{for(const p of l||[])if(Array.isArray(p))p[0]+=DX};for(const f of s.fl||[]){f.x+=DX;const ls=new Set([f.path,f.rt&&f.rt.pts]);if(f.path&&f.rt&&f.rt.pts&&f.path!==f.rt.pts&&JSON.stringify(f.path)===JSON.stringify(f.rt.pts))f.path=f.rt.pts;for(const l of new Set([f.path,f.rt&&f.rt.pts]))mv(l);if(f.rt&&f.rt.i!=null)f.rt.i=t(f.rt.i)}
 for(const h of s.hl||[]){h.x+=DX;if(h.sx!=null)h.sx+=DX}}
function fixS(s){migra(s);if(s.veh&&s.veh.tax==null)s.veh.tax=0;s.stat={...nst(),...s.stat};const d={onf:2,onw:0,calc:[],caos:0,txw:0,txf:45,txm:'frota',evd:-9,evf:'normal',vw:0,lim:100,hl:[],hpol:'livre',hfee:4500,shp:100,rx:Math.max(1,Math.ceil(s.staff.seg/2)),ct:0,acd:0,mods:[],ads:{at:[],of:[],auto:false},evs:[],evh:[]};for(const k in d)if(s[k]==null)s[k]=d[k];
 if(!s.veh){const n=k=>s.objs.filter(o=>o.k===k).length;s.veh={tax:0,bag:Math.max(2,n('gP')+n('gM')*2+n('gG')*3),reb:Math.max(1,Math.ceil((n('gM')+n('gG'))*.6))}}}
function nst(){return{wl:0,wc:0,txd:0,txn:0,ond:0,onn:0,mtn:0,fl:0,ok:0,late:0,can:0,pax:0,park:0,cau:{},mov:0}}
function mkCon(a,city,cls,kind,n,mult,dur,otp,spread){return{id:S.nid++,a:a.n,city,cls,kind,n,mult,left:dur,dur,otp,spread,times:mkT(n,spread),ok:0,tot:0,bad:0}}
const DEP=f=>f.sc+TR(f)+45,TOL=80;
function mkT(n,sp){const t=[];for(let i=0;i<n;i++)t.push(sp?Math.round(330+(i+R())*(1230-330)/n):Math.round(cl(pick([420,460,500,720,1060,1110,1160])+rnd(-85,85),330,1230)));return t.sort((a,b)=>a-b)}
const airl=n=>AIR.find(a=>a.n===n);
// ---------- a pé: distância de cada quadra até o terminal mais próximo, por calçada (1) ou pela rua (2,2)
let RP,WD,WP,rv=0;const PASSO={calc:1,est:1,via:2.2,rod:3.5};
function aPe(){WD=new Float32Array(W*H).fill(1e9);WP=new Int32Array(W*H).fill(-1);const q=[],pisa=(j,d,p)=>{const c=PASSO[K[j]];if(c&&d+c<WD[j]-1e-4){WD[j]=d+c;WP[j]=p;q.push(j)}};let meio=0;const visto=new Set();
 for(const o of S.objs)if(o.k==='term'&&!o.err)for(const[x,y]of ring(o)){const i=ix(x,y);pisa(i,0,-1);if(K[i]==='via'&&ROAD[i]&&!visto.has(i)){visto.add(i);meio++}}
 for(let n=0;n<q.length;n++){const i=q[n],x=i%W,y=(i/W)|0;for(const[a,b]of N4)if(inb(x+a,y+b))pisa(ix(x+a,y+b),WD[i],i)}
 const L=[];for(const o of S.objs)if((o.k==='est'||o.k==='gar')&&!o.err){let d=1e9;o.pe=-1;for(const[x,y]of ring(o)){const i=ix(x,y);if(K[i]==='term'&&!obj(O[i]).err){d=0;o.pe=-1;break}if(WD[i]<d&&K[i]!=='est'){d=WD[i];o.pe=i}}
  if(o.k==='est')for(const[x,y]of tls(o))if(WD[ix(x,y)]<d){d=WD[ix(x,y)];o.pe=ix(x,y)}o.min=d>=1e8?null:d/6;L.push({id:o.id,cap:o.k==='gar'?capO(o):o.w*o.h*6,f:aceita(o.min)})}
 L.sort((a,b)=>b.f-a.f);let s=0;for(const l of L){l.s=s;s+=l.cap;obj(l.id).pks=l.s}for(const o of S.objs)if((o.k==='oni'||o.k==='met')&&!o.err){let d=1e9;o.pe=-1;for(const[x,y]of ring(o)){const i=ix(x,y);if(K[i]==='term'&&!obj(O[i]).err){d=0;o.pe=-1;break}if(WD[i]<d){d=WD[i];o.pe=i}}o.min=d>=1e8?null:d/6;if(o.min==null)o.err='Sem caminho a pé até o terminal'}
 {const a=k=>S.objs.filter(o=>o.k===k&&!o.err&&!o.ob),f=l=>l.length?Math.max(...l.map(o=>aceita(o.min))):0,o=a('oni'),m=a('met');net.oni=o.length;net.met=m.length;net.fO=f(o);net.fM=f(m)}
 net.pkl=L;net.pke=L.reduce((a,l)=>a+l.cap*l.f,0);net.meio=meio}
// quantos motoristas aceitam parar a tantos minutos do terminal
const aceita=m=>m==null?.3:cl(1-(m-4)*.06,.3,1);
// distribui a procura: enche primeiro os mais próximos
function pkAl(dm,oc,giro=1){let n=0;for(const l of net.pkl||[]){const livre=Math.max(0,l.cap*giro-Math.max(0,oc-l.s));n+=Math.min(livre,Math.max(0,dm*l.f-n))}return n}
const ocup=o=>{const c=o.k==='gar'?capO(o):o.w*o.h*6;return cl(((S.pkn||0)-(o.pks||0))/c,0,1)};
const meioN=()=>Math.max(1,Math.ceil(dpax()*(1-colQ())/350)),ruaS=()=>cl((net.meio||0)/meioN()*100,0,100);
const peTx=m=>m==null?'sem caminho a pé':m<1?'ao lado do terminal':`${Math.round(m)} min a pé`;
// ---------- rede do aeroporto
function rebuild(){ver++;paths={};K=new Array(W*H).fill(null);O=new Int32Array(W*H);
 for(const i of S.taxi)K[i]='taxi';for(const i of S.via)K[i]='via';for(const i of S.calc)K[i]='calc';for(let x=0;x<W;x++)K[x]=K[W+x]='rod';
 for(const o of S.objs)for(const[x,y]of tls(o)){K[ix(x,y)]=o.k;O[ix(x,y)]=o.id}
 ROAD=new Uint8Array(W*H);RP=new Int32Array(W*H).fill(-1);rv++;const q=[];for(let x=0;x<W;x++){ROAD[W+x]=ROAD[x]=1;q.push(W+x)}
 for(let n=0;n<q.length;n++){const i=q[n],x=i%W,y=(i/W)|0;for(const[a,b]of N4)if(inb(x+a,y+b)){const j=ix(x+a,y+b);if(!ROAD[j]&&K[j]==='via'){ROAD[j]=1;RP[j]=i;q.push(j)}}}
 comps=[];const seen={};
 for(const o of S.objs)if(o.k==='term'&&!seen[o.id]){const c={ids:[],tiles:0,road:false,shops:[]};const st=[o];seen[o.id]=1;
  while(st.length){const t=st.pop();c.ids.push(t.id);c.tiles+=area(t);c.shops.push(...(t.shops||[]));for(const[x,y]of ring(t)){const j=ix(x,y);if(ROAD[j])c.road=true;if(K[j]==='term'&&!seen[O[j]]){seen[O[j]]=1;st.push(obj(O[j]))}}}comps.push(c)}
 for(const o of S.objs){o.err='';const r=ring(o);
  if(isG(o.k)){o.touch=null;o.nose=0;for(const[x,y]of r){const k=K[ix(x,y)];if(k==='term'||((k==='carga'||k==='exec'||k==='mro')&&o.touch!=='term')){o.touch=k;o.tid=O[ix(x,y)];o.nose=x<o.x?Math.PI:x>=o.x+o.w?0:y<o.y?-Math.PI/2:Math.PI/2}}
   const tx=r.some(([x,y])=>K[ix(x,y)]==='taxi');
   if(!o.touch)o.err='Não encosta em terminal';else if(!tx)o.err='Não encosta em taxiway';
   else if(!S.objs.some(p=>p.k==='pista'&&p.len>=C[B[o.k].cls].run&&access(o,p).length))o.err=S.objs.some(p=>p.k==='pista'&&access(o,p).length)?'Pista curta para este portão':'Sem caminho até uma pista'}
  if(['term','est','gar','txp','hotel','carga','exec','mro','heli','out','oni'].includes(o.k)){const ok=o.k==='term'?comps.find(c=>c.ids.includes(o.id)).road:r.some(([x,y])=>ROAD[ix(x,y)]||(o.k==='heli'&&['term','exec'].includes(K[ix(x,y)])));if(!ok)o.err=o.k==='heli'?'Encoste em terminal ou rua':'Sem acesso por rua'}
  if(o.k==='hang'&&!r.some(([x,y])=>K[ix(x,y)]==='taxi'))o.err='Não encosta em taxiway';
  if(o.k==='pista'&&!r.some(([x,y])=>K[ix(x,y)]==='taxi'))o.err='Pista sem taxiway';if(o.k==='pista'&&o.len<10)o.err='Pista curta: mínimo de 10 quadras'}
 {const E=S.objs.filter(o=>o.k==='est'||o.k==='gar'),q=E.filter(o=>!o.err);while(q.length){const o=q.pop();for(const[x,y]of ring(o)){const i=ix(x,y);if(K[i]==='est'||K[i]==='gar'){const v=E.find(e=>e.id===O[i]);if(v&&v.err){v.err='';q.push(v)}}}}}
 net={term:comps.filter(c=>c.road).reduce((s,c)=>s+c.tiles,0),shops:comps.filter(c=>c.road).flatMap(c=>c.shops),tow:cnt('torre'),fire:cnt('fogo'),comb:cnt('comb'),tq:S.objs.reduce((s,o)=>s+(o.k==='comb'?capO(o):0),0),taxi:S.objs.filter(o=>o.k==='txp'&&!o.err).length,park:S.objs.filter(o=>(o.k==='est'||o.k==='gar')&&!o.err).reduce((s,o)=>s+(o.k==='gar'?capO(o):o.w*o.h*6),0),
  hotel:S.objs.filter(o=>o.k==='hotel'&&!o.err).length,hang:S.objs.filter(o=>o.k==='hang'&&!o.err).length,carga:S.objs.filter(o=>o.k==='carga'&&!o.err).length,exec:S.objs.filter(o=>o.k==='exec'&&!o.err).length,heli:S.objs.filter(o=>o.k==='heli'&&!o.err).length,mro:S.objs.filter(o=>o.k==='mro'&&!o.err).length,run:Math.max(0,...S.objs.filter(o=>o.k==='pista').map(o=>o.len))};
 aPe();
 {const p=S.objs.filter(o=>o.k==='pista'),n=p.length||1;net.cx=p.length?p.reduce((s,o)=>s+o.x+o.w/2,0)/n:W/2;net.cy=p.length?p.reduce((s,o)=>s+o.y+o.h/2,0)/n+6:22}
 if(net.comb)S.fuel=Math.min(S.fuel,net.tq);ui.dirty=true}
const cnt=k=>S.objs.reduce((n,o)=>n+(o.k===k),0);
function ring(o){const r=[];if(shp(o)){const m=(x,y)=>x>=o.x&&y>=o.y&&x<o.x+o.w&&y<o.y+o.h&&mask(o,x-o.x,y-o.y),s=new Set();for(const[x,y]of tls(o))for(const[a,b]of N4)if(inb(x+a,y+b)&&!m(x+a,y+b))s.add(ix(x+a,y+b));return[...s].map(i=>[i%W,(i/W)|0])}for(let x=o.x;x<o.x+o.w;x++){if(o.y>0)r.push([x,o.y-1]);if(o.y+o.h<H)r.push([x,o.y+o.h])}for(let y=o.y;y<o.y+o.h;y++){if(o.x>0)r.push([o.x-1,y]);if(o.x+o.w<W)r.push([o.x+o.w,y])}return r}
function field(st){if(paths[st.id])return paths[st.id];const d=new Float32Array(W*H).fill(1e9),pv=new Int32Array(W*H).fill(-1),q=[];
 for(const[x,y]of ring(st)){const i=ix(x,y);if(K[i]==='taxi'){d[i]=1;q.push(i)}}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i/W)|0;for(const[a,b]of N4)if(inb(x+a,y+b)){const j=ix(x+a,y+b),k=K[j];if(k!=='taxi'&&k!=='pista')continue;const nd=d[i]+(k==='pista'?6:1);if(nd<d[j]){d[j]=nd;pv[j]=i;q.push(j)}}}
 return paths[st.id]={d,pv}}
function access(st,r){const f=field(st),out=[];for(const[x,y]of ring(r)){const i=ix(x,y);if(K[i]==='taxi'&&f.d[i]<1e8)out.push({i,d:f.d[i],pos:cl((r.d?y-r.y:x-r.x)+.5,0,r.len)})}return out}
const rpt=(r,s)=>{const p=S.wind>0?s:r.len-s;return r.d?[r.x+1,r.y+p]:[r.x+p,r.y+1]};
const ctr=i=>[i%W+.5,((i/W)|0)+.5];
function route(st,r,cls,land){let b=null;for(const a of access(st,r)){const p=S.wind>0?a.pos:r.len-a.pos;const bk=land&&p<C[cls].brk,c=(land?(bk?r.len*2-p:p):p*1.2)+a.d*.3;if(!b||c<b.c)b={c,p,bk,i:a.i}}
 if(!b)return null;const f=field(st),pts=[];let j=b.i;while(j>=0){pts.push(ctr(j));j=f.pv[j]}pts.push([st.x+st.w/2,st.y+st.h/2]);b.pts=land?pts:pts.reverse();return b}
// ---------- dinheiro e avisos
function add(c,v){S.cash+=v;S.today[c]=(S.today[c]||0)+v}
const stat=()=>S.stat;
function say(m,t,x,y){if(!quiet&&typeof toast==='function')toast(m,t,x,y)}
// ---------- dia
function genWx(d){if(d<3)return[{k:'sol',a:0,b:1440}];const r=R();if(r<.45)return[{k:'sol',a:0,b:1440}];if(r<.66)return[{k:'nuvem',a:0,b:1440}];
 const z=(k,a,l)=>[{k:'nuvem',a:0,b:a},{k,a,b:a+l},{k:'nuvem',a:a+l,b:1440}];if(r<.83)return z('chuva',ri(420,900),ri(180,400));if(r<.92)return z('neblina',300,ri(150,270));return z('tempestade',ri(600,1080),ri(80,170))}
const day=()=>Math.floor(S.T/1440),tod=()=>S.T%1440;
const wnow=()=>(S.wx.find(w=>tod()>=w.a&&tod()<w.b)||{k:'sol'}).k;
function genDay(){const d=day(),b=d*1440;if(!S.wx2.length)S.wx2=genWx(d);S.wx=S.wx2;S.wx2=genWx(d+1);S.wind=R()<.75?S.wind:-S.wind;
 for(const c of S.con)c.times.forEach((t,i)=>mkFl(c,b+t,i));S.fl.sort((a,b)=>a.sc-b.sc);
 S.evs=[];{const g=d-S.evd,q=R();if(d>=1&&S.evf!=='nao'&&g>1&&q<(S.evf==='raro'?(g<4?0:.3):g===2?.45:.7)){S.evs.push(b+ri(420,1200));S.evd=d}}S.ev=S.evs.shift()||null}
function mkFl(c,sc,ti){const a=airl(c.a),cs=C[c.cls],lf=loadf();const f={id:S.nid++,no:a.k+' '+(S.nf=S.nf>=989?100:S.nf+ri(1,9)),c:c.id,a:c.a,city:c.city,cls:c.cls,kind:c.kind,mult:c.mult,sc,st:'ag',x:0,y:0,z:0,h:0,
 pin:c.kind==='pax'?Math.round(cs.pax*cl(lf+rnd(-.1,.1),.3,1)):0,pout:c.kind==='pax'?Math.round(cs.pax*cl(lf+rnd(-.1,.1),.3,1)):0,w:0,cau:'',g:0,r:0,gp:c.gp||0};S.fl.push(f);mkLg(f,ti)}
function mkLg(f,ti){(S.lg=S.lg||{})[f.id]={id:f.id,no:f.no,a:f.a,city:f.city,cls:f.cls,kind:f.kind,sc:f.sc,c:f.c,ti,gp:f.gp||0}}
function track(){const T=S.T;for(const f of S.fl){if(f.st==='ag')continue;const l=S.lg[f.id];if(!l)continue;if(f.cau)l.cau=f.cau;if(f.g&&!l.s){l.s=T;l.g=f.g}if(l.s&&!l.e&&!f.g)l.e=T;if(f.land&&!l.ld)l.ld=f.land;if(f.off&&!l.dp)l.dp=T}}
const loadf=()=>(.62+S.rep*.0032-Math.max(0,S.fee-45)*.004)*mod('voos')*(net.met?1.08:1);
const act=n=>S.staff[n]-S.trn.filter(t=>t.k===n).length;
const atcCap=()=>Math.min(act('ctrl'),net.tow*6)*2,fireOk=()=>Math.min(act('fogo'),net.fire*FB);
const MOV={ap:1,ro:1,ti:1,to:1,fi:1,de:1};
function blocked(){return S.closed&&S.T<S.closed.t}
function okWx(r){const k=wnow();return k==='tempestade'?false:k==='neblina'?r.ils:true}
// caos aéreo: sobe com o mau tempo e some aos poucos; torre bem servida segura a maior parte
const cobT=()=>cl(Math.min(act('ctrl'),net.tow*6)/(3+S.con.reduce((a,c)=>a+c.n,0)/5),0,1);
const idealT=()=>Math.ceil(3+S.con.reduce((a,c)=>a+c.n,0)/5);
const ptl=(s,v)=>{const n=s.fl-(s.wl||0)-(s.wc||0);return n>0?s.ok/n*100:v==null?100:v};
const porClima=f=>(f.wxm||0)>=10||(S.caos||0)>=15||!!S.cx&&S.T-S.cx<180; // inclui a fila que sobra nas 3 horas seguintes
function caosF(dt){const w=wnow(),p=S.objs.filter(o=>o.k==='pista'),sem=p.length?p.filter(o=>!o.ils).length/p.length:1,q=cobT(),alvo=(w==='tempestade'?100:w==='neblina'?75*sem:w==='chuva'?20:0)*(1-.75*q)*(S.fl.some(f=>f.st!=='ag')?1:.4);
 S.caos=S.caos<alvo?Math.min(alvo,S.caos+(alvo-S.caos)*dt/45+dt*.02):Math.max(alvo,S.caos-dt*(.12+.5*q));
 if(S.caos>=15)S.cx=S.T;
 if(S.caos>=25&&!S.cav){S.cav=1;say(`Caos aéreo: ${Math.round(S.caos)}%. Atrasos e cancelamentos por causa do clima não geram multa. Mais controladores reduzem o caos.`,'b')}else if(S.caos<6&&S.cav){S.cav=0;say('O caos aéreo acabou. Operação normal.','g')}}
function wait(f,c,dt){f.cau=c;if(c==='clima')f.wxm=(f.wxm||0)+dt;const m=S.stat.cau;m[c]=(m[c]||0)+dt}
function cancel(f,why){const c=S.con.find(c=>c.id===f.c);S.stat.can++;S.stat.fl++;const tmp=porClima(f);if(tmp){S.stat.wc++;S.sat=cl(S.sat-.6,0,100)}else if(c){c.tot++;S.rel[c.a]=cl((S.rel[c.a]??50)-4,0,100)}
 const m=tmp?0:Math.round(C[f.cls].fee*.6);if(m){add('multa',-m);S.rep=cl(S.rep-.5,0,100)}free(f);f.dead=true;if(S.lg&&S.lg[f.id]){S.lg[f.id].can=S.T;if(S.lg[f.id].s)S.lg[f.id].e=S.T}say(`Voo ${f.no} ${why}. ${m?`Indenização de ${money(m)}.`:'Foi o clima: sem multa.'}`,m?'b':'')}
function free(f){for(const r of S.objs)if(r.k==='pista'&&r.lock===f.id)r.lock=0}
function step(dt){S.T+=dt;const T=S.T;
 const runs=S.objs.filter(o=>o.k==='pista'),stands=S.objs.filter(o=>isG(o.k)&&!o.err);
 const used=new Set(S.fl.filter(f=>f.g).map(f=>f.g));let mov=0,crew=0,bag=0,reb=0,tec=0;for(const f of S.fl){if(MOV[f.st])mov++;if(f.st==='so'&&f.crew){if(f.kind==='mro')tec+=TEC[f.cls];else{crew+=C[f.cls].crew;if(f.kind!=='exec'&&f.prog<TR(f))bag+=BAG[f.cls]}}if(f.tugT>T)reb++}
 mov=helis(dt,mov+S.hl.filter(h=>h.st==='in'||h.st==='out').length);
 // raio X em fila
 let sec=rxCap()*dt;const sec0=sec;net.secq=0;for(const f of S.fl)if(f.st!=='ag'&&f.sec>0){const u=Math.min(sec,f.sec);f.sec-=u;sec-=u;net.secq+=f.sec}
 {const p=pkh();p.x=(p.x||0)+sec0-sec;p.q=Math.max(p.q||0,net.secq)}
 for(const f of S.fl){const cs=C[f.cls];
  if(f.st==='ag'){if(T>=f.sc-25){f.st='es';f.t0=T;f.sec=f.pout;f.ang=R()*6.28}continue}
  if(f.st==='es'){f.ang+=dt*.035;f.x=net.cx+Math.cos(f.ang)*34;f.y=net.cy+Math.sin(f.ang)*26;f.z=15;f.h=f.ang+Math.PI/2;if(T<f.sc-12&&!f.prio){f.cau='';continue}
   const lim=f.sc+150+Math.min(90,f.wxm||0);if(T>lim){cancel(f,'desviou para outro aeroporto');continue}
   if(blocked()){wait(f,'fecha',dt);continue}if(fireOk()<cs.fire){wait(f,'fogo',dt);continue}
   if(mov>=ctlLim()){wait(f,'ctrl',dt);continue}
   const fit=stands.filter(s=>s.touch===TK[f.kind]&&ORD[B[s.k].cls]>=ORD[f.cls]).sort((a,b)=>(b.id===f.gp)-(a.id===f.gp)||a.w-b.w);
   const lr=runs.filter(r=>r.len>=cs.run);if(!fit.length||!lr.length){wait(f,'rota',dt);continue}
   const fr=fit.filter(s=>!used.has(s.id));if(!fr.length){wait(f,'portao',dt);continue}
   const wr=lr.filter(okWx);if(!wr.length){wait(f,'clima',dt);continue}
   let done=false,any=false;for(const s of fr){for(const r of wr){if(r.lock||T<(r.cd||0)){any=true;continue}const p=route(s,r,f.cls,true);if(!p)continue;
     if(S.fl.some(o=>o!==f&&!o.dead&&((o.st==='es'&&(o.prio&&!f.prio)&&T>o.sc-12)||(o.st==='fi'&&o.run===r.id&&(o.prio||T-o.t1>14)&&!f.prio)))){any=true;continue}
     r.lock=f.id;f.run=r.id;f.g=s.id;used.add(s.id);f.rt=p;f.s=-17;f.st='ap';f.cau='';mov++;done=true;break}if(done)break}
   if(!done)wait(f,any?'pista':'rota',dt);continue}
  const r=obj(f.run),g=obj(f.g);
  if(f.st==='ap'){f.s+=2.3*dt;const[x,y]=rpt(r,f.s);f.x=x;f.y=y;f.z=Math.max(0,-f.s*.3);f.h=(r.d?Math.PI/2:0)+(S.wind>0?0:Math.PI);
   if(f.s>=.5){f.st='ro';f.z=0;f.v=2.1;f.leg=0;f.land=T;S.stat.mov++;r.cond=Math.max(0,r.cond-.18*ORD[f.cls]);add('pouso',cs.fee*f.mult*S.land100/100*KM[f.kind]);fx(f.x,f.y,'poeira');snd('pouso')}continue}
  if(f.st==='ro'){const e=f.rt;if(!f.leg){const tgt=e.bk?r.len-.6:e.p;f.v=Math.max(.8,f.v-dt*.16);f.s=Math.min(tgt,f.s+f.v*dt);if(f.s>=tgt)f.leg=1}else if(e.bk&&f.s>e.p){f.s=Math.max(e.p,f.s-1.2*dt);turn(f,(r.d?Math.PI/2:0)+(S.wind>0?Math.PI:0),dt)}else{f.st='ti';f.path=e.pts;f.pi=0;f.rel=true}
   const[x,y]=rpt(r,f.s);f.x=x;f.y=y;continue}
  if(f.st==='ti'){const was=f.pi;if(follow(f,dt)){f.st='so';f.t1=T;f.crew=false;f.prog=0;f.fu=false;f.ph=0}if(f.rel&&f.pi>0){f.rel=false;unlock(r,f)}continue}
  if(f.st==='so'){turn(f,g?g.nose:0,dt*.6);
   if(f.kind==='carga'&&!f.crew&&S.fl.filter(o=>o.st==='so'&&o.crew&&o.kind==='carga').length>=net.carga*2){wait(f,'carga',dt);continue}
   if(f.kind==='mro'&&!f.crew){if(S.fl.filter(o=>o.kind==='mro'&&o.st==='so'&&o.crew).length>=net.mro*2){wait(f,'mro',dt);continue}if(tec+TEC[f.cls]>act('tec')){wait(f,'tec',dt);continue}f.crew=true;tec+=TEC[f.cls];f.cau=''}
   if(!f.crew&&f.kind!=='exec'&&bag+BAG[f.cls]>S.veh.bag){wait(f,'bag',dt);continue}
   if(!f.crew){bag+=f.kind==='exec'?0:BAG[f.cls];if(crew+cs.crew>act('solo')){wait(f,'solo',dt);continue}f.crew=true;crew+=cs.crew;f.cau=''}
   if(f.prog<TR(f)){f.prog+=dt;f.cau='';if(!f.fu&&f.prog>TR(f)*.4){if(!net.comb)f.fu=true;else if(S.fuel>=cs.fuel){S.fuel-=cs.fuel;add('fuel',cs.fuel*Math.max(1600,S.fp*1.4));f.fu=true}else{f.prog-=dt;wait(f,'comb',dt);if(T-f.t1>TR(f)+60)f.fu=true}}continue}
   if(f.sec>0){wait(f,'seg',dt);continue}
   if(blocked()){wait(f,'fecha',dt);continue}if(mov>=ctlLim()){wait(f,'ctrl',dt);continue}
   let b=null;for(const q of runs)if(q.len>=cs.run){const p=route(g,q,f.cls,false);if(!p)continue;const n=S.fl.filter(o=>o.run===q.id&&(o.st==='to'||o.st==='fi')).length,c=p.c+n*14;if(!b||c<b.c2)b={...p,c2:c,q}}
   if(!b){wait(f,'rota',dt);if(T-f.t1>400)cancel(f,'ficou retido sem pista');continue}
   if(f.cls!=='P'){if(reb>=S.veh.reb){wait(f,'reb',dt);continue}reb++;f.tugT=T+12}
   f.run=b.q.id;f.rt=b;f.path=b.pts;f.pi=1;f.push=true;f.st='to';mov++;f.cau='';continue}
  if(f.st==='to'){if(follow(f,dt)){f.st='fi';f.t1=T}else if(f.g&&Math.hypot(f.x-(g.x+g.w/2),f.y-(g.y+g.h/2))>g.w*.5+1.3)f.g=0;continue}
  if(f.st==='fi'){if(f.g&&S.fl.length)f.g=0;if(blocked()){wait(f,'fecha',dt);continue}if(!okWx(r)){wait(f,'clima',dt);continue}if(r.lock||T<(r.cd||0)){wait(f,'pista',dt);continue}
   if(S.fl.some(o=>o!==f&&o.st==='fi'&&o.run===f.run&&((o.prio&&!f.prio)||(!!o.prio===!!f.prio&&o.t1<f.t1)))){wait(f,'pista',dt);continue}
   r.lock=f.id;f.st='de';f.leg=0;f.s=f.rt.p;f.v=.15;f.cau='';f.path=[rpt(r,f.s)];f.pi=0;continue}
  if(f.st==='de'){const base=(r.d?Math.PI/2:0)+(S.wind>0?0:Math.PI);
   if(f.leg===0){if(follow(f,dt,true))f.leg=1}
   else if(f.leg===1){if(f.s>.8){f.s-=1.3*dt;turn(f,base+Math.PI,dt);const[x,y]=rpt(r,f.s);f.x=x;f.y=y}else{f.leg=2;f.s=Math.max(.8,f.s);snd('dec')}}
   else if(f.leg===2){if(turn(f,base,dt))f.leg=3}
   else{f.v=Math.min(2.5,f.v+dt*.3);f.s+=f.v*dt;const[x,y]=rpt(r,f.s);f.x=x;f.y=y;f.h=base;const lo=cs.run*.62;if(f.s>lo){f.z+=f.v*dt*.2;if(!f.off&&f.s>lo+2){f.off=true;unlock(r,f);r.cond=Math.max(0,r.cond-.12*ORD[f.cls]);S.stat.mov++;depart(f)}}if(f.s>lo+46)f.dead=true}}
 }
 track();
 if(S.fl.some(f=>f.dead))S.fl=S.fl.filter(f=>!f.dead);
 // satisfação
 net.mov=mov;net.crew=crew;net.bag=bag;net.reb=reb;net.tec=tec;control(dt,mov);const load=S.fl.reduce((s,f)=>s+(f.st==='ag'?0:f.off?0:f.pout+(f.st==='so'||f.st==='ti'?f.pin*.5:0)),0);
 caosF(dt);taxis(dt);coletivo(dt);net.load=load;net.cap=Math.max(1,(net.term-net.shops.length*1.5)*12);
 const q=sats();S.sat+=(q.t-S.sat)*dt*.0016;
 for(const p of runs)p.cond=cl(p.cond+Math.min(act('tec')*1.9/runs.length,6)*dt/1440*2,0,100);
 if(S.ev&&T>=S.ev&&!S.evq){S.ev=(S.evs||[]).shift()||null;if(S.ev&&S.ev<T+60)S.ev=T+60;event()}
 if(S.closed&&T>=S.closed.t){say(S.closed.m+': operação retomada.','g');S.closed=null}
 if(S.pkn)S.pkn-=S.pkn*dt/420;const ph=pkh();ph.o=Math.max(ph.o,S.pkn||0);
 const w=wnow();if(w!==S.lw){if(S.lw){if(w==='tempestade')say('Tempestade sobre o aeroporto: pousos e decolagens suspensos.','b');if(w==='neblina')say('Neblina: só pistas com ILS operam.','b');if(w==='chuva')say('Chuva: intervalo maior entre pousos.');if((S.lw==='tempestade'||S.lw==='neblina'))say('O tempo abriu. Pistas liberadas.','g')}S.lw=w}
 if(S.auto&&net.comb&&S.fuel<net.tq*.25)buyFuel(net.tq*.6,1);
}
function unlock(r,f){if(r&&r.lock===f.id){r.lock=0;r.cd=S.T+(wnow()==='chuva'&&!(r.ils>1)?6:wnow()==='neblina'&&!(r.ils>1)?9:1)+(r.cond<35?5:0)+(S.caos||0)*.07}}
function turn(f,a,dt){let d=((a-f.h+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI;const m=.42*dt;if(Math.abs(d)<=m){f.h=a;return true}f.h+=Math.sign(d)*m;return false}
function follow(f,dt,free){let mv=1*dt;while(mv>0&&f.pi<f.path.length){const p=f.path[f.pi],dx=p[0]-f.x,dy=p[1]-f.y,d=Math.hypot(dx,dy);
  if(!free){const ti=ix(p[0]|0,p[1]|0);if(K[ti]==='pista'&&K[ix(f.x|0,f.y|0)]!=='pista'){const r=obj(O[ti]);if(r&&r.lock&&r.lock!==f.id)return false}
   if(d>.01&&(f.stk||0)<40)for(const o of S.fl)if(o!==f&&(o.st==='ti'||o.st==='to'||o.st==='fi')){const ax=o.x-f.x,ay=o.y-f.y,q=Math.hypot(ax,ay),lm=(C[o.cls].L+C[f.cls].L)*.5+.25;if(q<lm&&q>.02&&(ax*dx+ay*dy)/(q*d)>.75&&Math.cos(o.h-f.h)>-.3){f.stk=(f.stk||0)+dt;return false}}}
  if(d>.02&&!(f.push&&f.pi<=1)){const a=Math.atan2(dy,dx);turn(f,a,dt*2.2)}
  if(d<=mv){f.x=p[0];f.y=p[1];mv-=d;f.pi++;if(f.pi>1)f.push=false}else{f.x+=dx/d*mv;f.y+=dy/d*mv;mv=0}}
 f.stk=Math.max(0,(f.stk||0)-dt*.5);return f.pi>=f.path.length}
function depart(f){const cs=C[f.cls],c=S.con.find(c=>c.id===f.c),lt0=S.T>DEP(f)+TOL,tmp=lt0&&porClima(f),late=lt0&&!tmp,px=f.pin+f.pout;S.stat.fl++;S.stat[tmp?'wl':late?'late':'ok']++;S.stat.pax+=px;
 if(c&&!tmp){c.tot++;if(!late)c.ok++;S.rel[c.a]=cl((S.rel[c.a]??50)+(late?-1:.8),0,100)}
 if(px){add('emb',f.pout*S.fee);for(const k in SHOP){const v=px*shopOf(k);if(v){add('com',v);const q=S.stat.sh=S.stat.sh||{};q[k]=(q[k]||0)+v}}const dm=px*pkq(S.park)*mod('park')*(1-colQ()),n=pkAl(dm,S.pkn||0);S.pkn=(S.pkn||0)+n;S.stat.park+=n;S.stat.pkd=(S.stat.pkd||0)+dm;const ph=pkh();ph.d+=dm;ph.n+=n;add('park',n*S.park*2.2)}
 if(px&&net.taxi){const d=px*txq(S.txm==='coop'?45:S.txf)*(1-colQ());S.stat.txd+=d;if(S.txm==='coop'){S.stat.txn+=d;add('taxi',d*COOP)}else S.txw+=d}
 if(px){const b=px*onQ(),m=px*mtQ();if(b){S.stat.ond+=b;S.onw+=b}if(m){S.stat.mtn+=m;add('metro',m*MT.tar)}}}
const rxCap=()=>{const g=act('seg'),a=Math.min(g,S.ct*2);return a*RXE.ct.v+Math.min(g-a,S.rx*2)*RXE.rx.v};
const ctlLim=()=>Math.max(1,Math.round(atcCap()*S.lim/100*(1-.45*(S.caos||0)/100)))*(atcCap()>0);
function acSat(){const vaga=cl((net.pke??net.park)/Math.max(1,dpax()*.13*(1-colQ()))*80+20,0,100),preco=cl(100-Math.max(0,S.park-25)*2.2,0,100);return{vaga,preco,t:cl(vaga*.65+preco*.35+txCob()*15+Math.min(1,(onQ()+mtQ())/.3)*15-(net.taxi&&S.txm!=='coop'?Math.max(0,S.txf-60)*.3:0)-(100-ruaS())*.15,0,100)}}
// ---------- táxi do aeroporto: frota própria (fila e corridas) ou cooperativa (comissão)
const txq=p=>.16*cl(1.6-p/75,.1,1.3),COOP=11;
function taxis(dt){if(!net.taxi||S.txm==='coop'){S.txw=0;return}const k=Math.min(S.txw,S.veh.tax*dt/40);if(k>0){S.txw-=k;S.stat.txn+=k;add('taxi',k*S.txf)}S.txw-=S.txw*dt/100}
const txCob=()=>!net.taxi?0:S.txm==='coop'?.7:cl(S.veh.tax*28/Math.max(1,dpax()*txq(S.txf)*(1-colQ())),0,1);
// ---------- ônibus e metrô: parte dos passageiros troca o carro e o táxi por eles
const ON={lug:40,tar:8,via:12},MT={tar:9,dia:9000},HORAS=19;
const onQ=()=>net.oni?.18*net.fO*cl(.42+S.onf*.1,.5,1.2):0,mtQ=()=>net.met?.3*net.fM:0,colQ=()=>onQ()*.8+mtQ()*.9;
const onCus=()=>net.oni*S.onf*HORAS*ON.via;
function coletivo(dt){if(!net.oni){S.onw=0;return}const k=Math.min(S.onw,net.oni*S.onf*ON.lug/60*dt);if(k>0){S.onw-=k;S.stat.onn+=k;add('onib',k*ON.tar)}S.onw-=S.onw*dt/120}
// ---------- controladores: carga e risco
const risk=l=>.0012*Math.max(0,l-.8)**2;
const ctlLoad=()=>atcCap()?(net.mov||0)/atcCap():(net.mov?2:0);
function control(dt,mov){const l=atcCap()?mov/atcCap():(mov?2:0),p=pkh();p.c=Math.max(p.c||0,l*100);const r=mov>1?risk(l)*(1+(S.caos||0)/60)*dt:0;p.r=(p.r||0)+r;S.acd=Math.max(0,(S.acd||0)-dt);
 if(quiet||demoMode)return;if(l>1&&!p.av){p.av=1;say(`Controladores sobrecarregados: ${Math.round(l*100)}% da capacidade. O risco de acidente aumenta.`,'b')}
 if(r&&!S.acd&&R()<r){S.acd=300;accident(l)}}
function accident(l){const x=R()*(.6+l*.5),pc=Math.round(l*100),g=x>1?2:x>.62?1:0,D=[['Quase colisão',40000,3,0,'Duas aeronaves receberam autorizações conflitantes e passaram perto demais uma da outra.'],['Choque no solo',160000,8,2,'A ponta da asa de um avião atingiu outra aeronave durante a manobra. Ninguém se feriu, mas a pista precisa ser liberada.'],['Colisão na pista',450000,15,5,'Uma aeronave entrou na pista durante uma operação e houve colisão. Todos foram retirados em segurança, com danos graves às aeronaves.']][g];
 S.stat.acc=(S.stat.acc||0)+1;add('multa',-D[1]);S.rep=cl(S.rep-D[2],0,100);if(D[3])shut(D[3],D[0]);
 showEv({t:D[0],b:()=>`${D[4]} A torre operava com ${pc}% da capacidade. Multa de ${money(D[1])}, reputação −${D[2]}${D[3]?` e aeroporto fechado por ${D[3]} horas`:''}.`,o:[['Limitar a torre a 100% e recusar helicópteros sem vaga','Reduz o risco, com mais espera',()=>{S.lim=100;S.hpol='vaga';return'Novas regras em vigor. Mais controladores ou outra torre permitem voltar a crescer.'}],['Treinar a equipe','Custa R$ 60 mil e recupera parte da reputação',()=>{add('multa',-60000);S.rep=cl(S.rep+D[2]*.4,0,100);return'O treinamento foi bem recebido. A carga da torre continua a mesma: acompanhe em Setores.'}],['Manter como está','',()=>'A operação segue sem mudanças. O risco continua.']]})}
// ---------- helicópteros: sem horário marcado
const HCOL=['#c92a1e','#0a5f9e','#2d3a45','#e0a800','#1d7f4f'];
function helis(dt,mov){const t=tod(),k=wnow(),ok=!blocked()&&k!=='tempestade'&&k!=='neblina',lim=ctlLim();
 if(net.heli&&ok&&S.hpol!=='fechado'&&t>360&&t<1260&&S.hl.length<net.heli*2+1&&R()<dt*.013*net.heli*(.5+S.rep/100)*cl(1.7-S.hfee/6500,.1,1.5)*mod('heli'))S.hl.push({id:S.nid++,st:'es',w:0,a:R()*6.28,c:pick(HCOL),x:0,y:0,z:8,h:0});
 const pads=S.objs.filter(o=>o.k==='heli'&&!o.err);
 for(const h of S.hl){const vez=S.hpol==='livre'||mov<lim;
  if(h.st==='es'){h.w+=dt;h.a+=dt*.05;const c=pads[0]||{x:82,y:10};h.x=c.x+Math.cos(h.a)*13;h.y=c.y+Math.sin(h.a)*13;h.z=8;h.h=h.a+1.57;const p=pads.find(p=>!S.hl.some(q=>q.pad===p.id));
   if(p&&ok&&vez&&fireOk()>=4){h.st='in';h.pad=p.id;h.k=0;h.sx=h.x;h.sy=h.y;mov++}else if(h.w>45){h.dead=1;S.stat.hlost=(S.stat.hlost||0)+1}}
  else{const p=obj(h.pad);if(!p){h.dead=1;continue}const cx=p.x+1,cy=p.y+1;
   if(h.st==='in'){h.k+=dt/9;const e=Math.min(1,h.k*1.25);h.h=Math.atan2(cy-h.sy,cx-h.sx);h.x=h.sx+(cx-h.sx)*e;h.y=h.sy+(cy-h.sy)*e;h.z=h.k<.6?8-h.k*6:Math.max(0,4.4*(1-(h.k-.6)/.4));if(h.k>=1){h.st='so';h.x=cx;h.y=cy;h.z=0;h.t=ri(25,70);add('heli',S.hfee);S.stat.he=(S.stat.he||0)+1;if(!quiet)fx(cx,cy,'poeira')}}
   else if(h.st==='so'){h.t-=dt;if(h.t<=0&&ok&&vez){h.st='out';h.k=0;h.a=R()*6.28;mov++}}
   else{h.k+=dt/9;h.h=h.a;const e=Math.max(0,h.k-.25)/.75;h.z=Math.min(8,h.k*18);h.x=cx+Math.cos(h.a)*e*30;h.y=cy+Math.sin(h.a)*e*30;if(h.k>=1)h.dead=1}}}
 if(S.hl.some(h=>h.dead))S.hl=S.hl.filter(h=>!h.dead);return mov}
const pkq=p=>.13*cl(1.5-p/50,.1,1.4);
function pkh(){const a=S.stat.pk=S.stat.pk||{},h=Math.floor(tod()/60);return a[h]=a[h]||{d:0,n:0,o:0}}
const dpax=()=>Math.max(250,S.con.reduce((s,c)=>s+(c.kind==='pax'?c.n*C[c.cls].pax*1.5:0),0));
const cov=k=>Math.min(1,net.shops.filter(s=>s===k).length*900/dpax());
const shopOf=k=>SHOP[k].r*cov(k)*S.shp/100*cl(1.7-S.shp/100*.7,.3,1.3)*mod('lojas');
function sats(){const esp=cl(130-70*(net.load||0)/(net.cap||1),0,100),seg=cl(105-(net.secq||0)/Math.max(.4,rxCap())*.9,0,100),lim=cl(act('limp')*14/Math.max(1,net.term)*90,0,100),
 d=S.stat,ot=d.fl-d.wl-d.wc>2?ptl(d):S.otp,ser=cov('cafe')*38+cov('rest')*27+cov('loja')*15+cov('vip')*20-Math.max(0,S.shp-100)*.5,ac=acSat().t;
 const t=cl(esp*.24+seg*.18+lim*.15+ot*.23+cl(ser,0,100)*.12+cl(ac,0,100)*.08-Math.max(0,S.fee-45)*.35+(45-Math.min(45,S.fee))*.15-adExc()*7-(S.caos||0)*.25,0,100);return{esp,seg,lim,ot,ser:cl(ser,0,100),ac:cl(ac,0,100),t}}
function buyFuel(n,q){n=Math.min(n,net.tq-S.fuel);if(n<1)return;add('cfuel',-n*S.fp);S.fuel+=n;if(!q)say(`Comprados ${int(n)} mil litros por ${money(n*S.fp)}.`)}
// ---------- contratos
function infra(){return S.objs.some(o=>o.k==='gG'&&!o.err)?3:S.objs.some(o=>o.k==='gM'&&!o.err)?2:1}
function reqs(o){const c=C[o.cls],g=S.objs.filter(s=>isG(s.k)&&!s.err&&s.touch===TK[o.kind]&&ORD[B[s.k].cls]>=ORD[o.cls]);
 return[[`Pista de ${c.run} quadras`,net.run>=c.run],[`${GT[o.cls][0].toUpperCase()+GT[o.cls].slice(1)}${KT[o.kind]}`,g.length>0],[`${c.fire} bombeiros${(x=>x?` (${x})`:'')(faltaFogo(c.fire))}`,fireOk()>=c.fire],...(o.kind==='mro'?[[`${TEC[o.cls]} técnicos`,act('tec')>=TEC[o.cls]]]:[]),...(o.cls!=='P'?[['Rebocador',S.veh.reb>0]]:[]),...(o.vip?[['Sala VIP',net.shops.includes('vip')]]:[])]}
const offT=o=>{if(!o.times)o.times=mkT(o.n,o.spread);return o};
const genOffer=r=>offT(genOf(r));
function genOf(ren){if(ren)return{...ren,id:S.nid++,exp:3,ren:true,mult:ren.mult*rnd(.97,1.08)};
 const mx=Math.min(infra()+1,S.cat>=4?3:S.cat>=3?3:S.cat),w={1:['P'],2:['P','P','M','M','M'],3:['P','M','M','M','G','G']}[mx],cls=pick(w),ex=S.cat>=3&&R()<(net.exec?.3:.1);if(ex){const a=pick(AIR.filter(a=>a.e));return{id:S.nid++,a:a.n,city:pick([...CIT.P,...CIT.M]),cls:'P',kind:'exec',n:ri(1,4),mult:rnd(.95,1.2)*(.9+S.rep/450),dur:ri(8,18),otp:pick([65,70,75,80]),exp:ri(2,4),spread:true,times:null}}
 if(net.mro&&R()<.28){const a=pick(AIR.filter(a=>!a.g&&!a.e)),cls=pick(mx>=3?['M','M','G']:mx>=2?['P','M','M']:['P']);return{id:S.nid++,a:a.n,city:pick(CIT[cls]),cls,kind:'mro',n:1,mult:rnd(.9,1.15)*(.9+S.rep/450),dur:ri(8,18),otp:pick([50,55,60]),exp:ri(2,4),spread:true,times:null}}
 const cargo=S.cat>=2&&R()<.22;
 const a=pick(AIR.filter(a=>!a.e&&cargo?a.g:!a.g&&!a.e&&(cls==='G'?a.i:cls==='P'?!a.i:R()<.9||a.i)));
 return{id:S.nid++,a:a.n,city:pick(CIT[cls]),cls,kind:cargo?'carga':'pax',n:cls==='P'?ri(2,S.cat>3?6:4):cls==='M'?ri(1,S.cat>3?6:4):ri(1,S.cat>4?4:2),mult:rnd(.88,1.15)*(.9+S.rep/450)*(1+((S.rel[a.n]??50)-50)/500),dur:ri(10,24),otp:pick([55,60,65,70,75,80]),exp:ri(2,4),vip:cls==='G'&&R()<.5,spread:false,times:null}}
function sign(o){const c=mkCon(airl(o.a),o.city,o.cls,o.kind,o.n,o.mult,o.dur,o.otp,o.spread);c.times=[...o.times];c.gp=o.gp||0;S.con.push(c);S.of=S.of.filter(q=>q!==o);const b=day()*1440;c.times.forEach((t,i)=>{if(b+t>S.T+30)mkFl(c,b+t,i)});S.fl.sort((a,b)=>a.sc-b.sc);S.tut.con=1;say(`Contrato assinado: ${c.a}, ${c.n} ${c.n>1?'voos':'voo'} por dia para ${c.city}.`,'g');snd('ok')}
// ---------- fechamento
function close(){const s=S.stat,t=S.today;
 const wages=Object.keys(STF).reduce((a,k)=>a+S.staff[k]*STF[k].pay,0)*S.wage/100;add('sal',-wages);
 let man=S.taxi.length*35+S.via.length*15+S.calc.length*5;for(const o of S.objs)man+=o.k==='pista'?o.len*230:o.k==='term'?area(o)*85:o.k==='est'?o.w*o.h*25:worth(o)*.006;man+=net.shops.reduce((a,k)=>a+SHOP[k].up,0);man*=1.6;man+=(S.veh.bag*VEH.bag.up+S.veh.reb*VEH.reb.up+(S.txm==='coop'?0:S.veh.tax*VEH.tax.up)+S.rx*RXE.rx.up+S.ct*RXE.ct.up)*MK;man+=onCus()+net.met*MT.dia;add('man',-man);
 if(net.hotel)add('hotel',Math.min(net.hotel*70,s.pax*.03)*260);
 if(net.hang)add('hang',Math.min(net.hang*8,s.fl*.35)*5200);
 for(const l of S.loans){add('juros',-l.p);l.n--}S.loans=S.loans.filter(l=>l.n>0);
 S.otp=ptl(s,S.otp);const alvo=S.sat*.5+S.otp*.35+cl(fireOk()*4+act('seg')*3,0,100)*.15;S.rep=cl(S.rep+(alvo-S.rep)*.1,0,100);
 const notes=[];for(const o of S.objs)if(o.k==='met'&&o.ob){o.ob--;if(!o.ob){delete o.ob;o.novo=1}}if(S.objs.some(o=>o.novo)){for(const o of S.objs)delete o.novo;rebuild();notes.push('A estação de metrô foi inaugurada. Os voos passam a sair 8% mais cheios.')}if(s.wl||s.wc)notes.push(`Clima: ${s.wl} ${s.wl===1?'atraso':'atrasos'} e ${s.wc} ${s.wc===1?'cancelamento':'cancelamentos'}, sem multa e fora da conta de pontualidade dos contratos.`);adFecha(notes);for(const m of S.mods)if(--m.d<=0)notes.push(`Acabou o efeito: ${m.n}, ${MODN[m.k].toLowerCase()}.`);S.mods=S.mods.filter(m=>m.d>0);
 for(const c of S.con){c.left--;if(c.tot>=c.n*3){const p=c.ok/c.tot*100;if(p<c.otp){c.bad++;const m=Math.round(C[c.cls].fee*c.n*.5);add('multa',-m);notes.push(`${c.a} cobrou ${money(m)}: ${Math.round(p)}% de pontualidade, contrato pede ${c.otp}%.`);if(c.bad>=3){c.left=0;c.brk=1;notes.push(`${c.a} rompeu o contrato de ${c.city}.`)}}else c.bad=0;c.ok=0;c.tot=0}}
 for(const c of S.con)if(c.left<=0&&!c.brk){S.of.unshift(genOffer({a:c.a,city:c.city,cls:c.cls,kind:c.kind,n:c.n,mult:c.mult,dur:ri(12,24),otp:c.otp,spread:c.spread,gp:c.gp||0,times:[...c.times]}));notes.push(`O contrato ${c.a}, ${c.city}, terminou. A renovação está em Contratos.`)}
 S.con=S.con.filter(c=>c.left>0);
 for(const l of S.trn)l.d--;S.trn=S.trn.filter(l=>l.d>0);
 S.of.forEach(o=>o.exp--);S.of=S.of.filter(o=>o.exp>0);const nf=S.rep>70?3:S.rep>35?2:1,mais=Math.min(3,Math.floor(Math.max(0,capDia().m-S.con.reduce((a,c)=>a+c.n,0))/15));for(let i=0;i<nf+mais+(S.of.length<2?1:0)&&S.of.length<12;i++)S.of.push(genOffer());
 for(const a of AIR)S.rel[a.n]=cl((S.rel[a.n]??50)+(100-S.land100)/12,0,100);
 S.fp=cl(S.fp*rnd(.9,1.11)+(1100-S.fp)*.08,750,1700);
 if(S.wage<95&&R()<(95-S.wage)/80)S.strike=1;
 const op=Object.entries(t).filter(([k])=>k!=='obra'&&k!=='emp').reduce((a,[,v])=>a+v,0);
 const rep={d:Math.floor((S.T-5)/1440)+1,t:{...t},s,op,cash:S.cash,sat:S.sat,notes};S.hist.push({d:rep.d,op,cash:S.cash,fl:s.fl,pax:s.pax,otp:S.otp,pk:{r:t.park||0,n:s.park,d:s.pkd||0,p:S.park},sh:{r:t.com||0,c:net.shops.reduce((a,k)=>a+SHOP[k].up,0)*MK},he:s.he||0});if(S.hist.length>60)S.hist.shift();S.last=rep;
 S.neg=S.cash<0?S.neg+1:0;const lost=S.neg>=4||S.cash<-1.5e6;
 const up=promo();
 const shift=(Math.floor(S.T/1440+.001)*1440+300)-S.T;S.T+=shift;for(const f of S.fl)for(const k of['sc','t0','t1','land','tugT'])if(f[k]!=null)f[k]+=shift;
 for(const r of S.objs)if(r.cd)r.cd+=shift;if(S.closed)S.closed.t+=shift;
 const ol=S.lg||{};S.lg={};for(const f of S.fl)if(ol[f.id]){const l=S.lg[f.id]=ol[f.id];for(const k of['sc','s','e','ld'])if(l[k]!=null)l[k]+=shift}
 S.hd={};S.stat=nst();S.today={};genDay();if(S.strike){S.strike=0;if(S.ev)S.evs.unshift(S.ev);S.ev=S.T+60;S.evk='greve'}
 return{rep,lost,up}}
function goals(){const l=S.last?S.last.s:{fl:0,pax:0},t=S.stat,fl=Math.max(l.fl,t.fl),px=Math.max(l.pax,t.pax);
 return[null,[[`12 voos em um dia (${Math.min(fl,12)})`,fl>=12],['Pista de 16 quadras',net.run>=16],['Tanque de combustível',net.comb>0],[`Reputação de 50 (${Math.round(S.rep)})`,S.rep>=50]],
 [[`18 voos em um dia (${Math.min(fl,18)})`,fl>=18],[`2.500 passageiros em um dia (${int(Math.min(px,2500))})`,px>=2500],['Terminal de carga ativo',net.carga>0],[`Reputação de 55 (${Math.round(S.rep)})`,S.rep>=55]],
 [[`28 voos em um dia (${Math.min(fl,28)})`,fl>=28],[`6.000 passageiros em um dia (${int(Math.min(px,6000))})`,px>=6000],['Duas pistas',cnt('pista')>=2],['Hangar e subestação',net.hang>0&&cnt('sub')>0],[`Reputação de 62 (${Math.round(S.rep)})`,S.rep>=62]],
 [[`40 voos em um dia (${Math.min(fl,40)})`,fl>=40],[`12.000 passageiros em um dia (${int(Math.min(px,12000))})`,px>=12000],['Voo de jato grande contratado',S.con.some(c=>c.cls==='G')],[`Reputação de 72 (${Math.round(S.rep)})`,S.rep>=72]]][S.cat]}
function promo(){if(S.mode==='livre'||S.cat>=5)return 0;if(goals().every(g=>g[1])){S.cat++;const pr=[0,0,400000,900000,2000000,5000000][S.cat];add('outros',pr);S.rep=cl(S.rep+4,0,100);return pr}return 0}
// ---------- imprevistos
function event(){const c=(S.evk?EV.filter(e=>e.k===S.evk):EV.filter(e=>!e.off&&!S.evh.includes(e.k)&&(!e.ok||e.ok())));S.evk=null;if(!c.length)return;const e=pick(c);S.evh.push(e.k);if(S.evh.length>9)S.evh.shift();if(typeof showEv==='function')showEv(e)}
const shut=(h,m)=>{const t=S.T+h*60;if(!blocked()||S.closed.t<t)S.closed={t,m}};
const EV=[
{k:'pane',t:'Pane em voo',ok:()=>S.fl.some(f=>f.st==='es')&&R()<(net.mro?.3:net.hang?.5:1),b:()=>{const f=S.fl.find(f=>f.st==='es');S.evf=f.id;return`O voo ${f.no}, de ${f.city}, relata pane hidráulica e pede pouso. Você tem ${fireOk()} bombeiros em serviço; o mínimo para essa aeronave é ${C[f.cls].fire}.`},
 o:[['Autorizar pouso com bombeiros na pista','A chance de sair tudo bem cresce com o número de bombeiros',()=>{const f=S.fl.find(f=>f.id===S.evf);if(!f)return'O voo já pousou por conta própria.';f.prio=true;const ok=R()<cl(.35+.4*fireOk()/C[f.cls].fire,.2,.95);if(ok){S.rep=cl(S.rep+3,0,100);return'Pouso seguro. A imprensa elogiou a equipe. Reputação +3.'}shut(2.5,'Pista interditada');add('multa',-60000);S.rep=cl(S.rep-3,0,100);return'A aeronave parou fora do eixo da pista, sem feridos. Aeroporto fechado por 2h30 e R$ 60 mil em reparos.'}],['Desviar para outro aeroporto','Você paga a indenização do voo',()=>{const f=S.fl.find(f=>f.id===S.evf);if(f){cancel(f,'foi desviado');S.fl=S.fl.filter(x=>!x.dead)}return'O voo pousou em segurança em outra cidade.'}]]},
{k:'mala',t:'Bagagem abandonada',b:()=>'Uma mala sem dono foi encontrada no saguão. O que fazer?',o:[['Isolar a área e chamar o esquadrão','Fecha o aeroporto por 1 hora',()=>{shut(1,'Área isolada');S.rep=cl(S.rep+1,0,100);return'Era só roupa suja. O protocolo foi seguido e a fiscalização aprovou.'}],['Deixar com os seguranças','Funciona melhor com 6 ou mais seguranças',()=>{if(R()<cl(act('seg')/7,.25,.95))return'Os seguranças acharam o dono em dez minutos.';add('multa',-45000);S.rep=cl(S.rep-3,0,100);return'Houve tumulto e a fiscalização multou em R$ 45 mil.'}]]},
{k:'anac',t:'Fiscalização surpresa',b:()=>{const m=Math.min(...S.objs.filter(o=>o.k==='pista').map(o=>o.cond));return`Os fiscais vão verificar pistas e equipes. Sua pior pista está com ${Math.round(m)}% de conservação.`},o:[['Acompanhar a vistoria','Passa com pista acima de 60%, terminal limpo e bombeiros no mínimo',()=>{const m=Math.min(...S.objs.filter(o=>o.k==='pista').map(o=>o.cond)),q=sats(),e=[];if(m<60)e.push('pista desgastada');if(q.lim<60)e.push('limpeza insuficiente');if(fireOk()<C[['','P','M','G'][infra()]].fire)e.push('poucos bombeiros');if(!e.length){S.rep=cl(S.rep+4,0,100);add('outros',30000);return'Tudo em ordem. Reputação +4 e bônus de R$ 30 mil.'}add('multa',-35000*e.length);S.rep=cl(S.rep-2*e.length,0,100);return`Multa de ${money(35000*e.length)} por: ${e.join(', ')}.`}]]},
{k:'luz',t:'Falta de energia na região',b:()=>cnt('sub')?'A rede caiu, mas sua subestação tem gerador.':'A rede caiu e o aeroporto não tem gerador próprio.',o:[['Acionar o plano de emergência','',()=>{if(cnt('sub')){S.rep=cl(S.rep+2,0,100);return'O gerador assumiu em segundos. Nenhum voo foi afetado.'}shut(2,'Falta de energia');return'Aeroporto no escuro por 2 horas. Uma subestação evita isso.'}],['Alugar um gerador','Custa R$ 50 mil',()=>{if(cnt('sub'))return'O gerador próprio já tinha assumido. O aluguel foi cancelado.';add('multa',-50000);return'O gerador alugado chegou a tempo.'}]]},
{k:'greve',off:1,t:'Ameaça de greve',b:()=>`As equipes reclamam dos salários, hoje em ${S.wage}% da média do mercado.`,o:[['Subir salários para 105%','Aumenta o custo diário',()=>{S.wage=105;return'Acordo fechado. As equipes voltaram ao trabalho.'}],['Pagar um abono único','Custa R$ 2 mil por funcionário',()=>{const n=Object.values(S.staff).reduce((a,b)=>a+b,0);add('sal',-2000*n);return`Abono de ${money(2000*n)} pago. Por ora, resolvido.`}],['Não negociar','Paralisação de 4 horas',()=>{shut(4,'Greve');S.rep=cl(S.rep-4,0,100);return'Greve de 4 horas. Reputação −4.'}]]},
{k:'drone',t:'Drone perto da pista',b:()=>'A torre avistou um drone na rota de aproximação.',o:[['Suspender pousos por 40 minutos','',()=>{shut(.7,'Drone na área');return'O dono do drone foi localizado.'}],['Manter a operação','Arriscado',()=>{if(R()<.65)return'O drone se afastou sozinho.';add('multa',-80000);S.rep=cl(S.rep-5,0,100);return'Um piloto precisou arremeter e denunciou. Multa de R$ 80 mil, reputação −5.'}]]},
{k:'time',t:'Delegação chegando',b:()=>'Um time de futebol campeão quer desembarcar aqui hoje, com torcida no saguão.',o:[['Receber com festa','Precisa de 5 seguranças para dar certo',()=>{if(act('seg')>=5){add('outros',40000);S.rep=cl(S.rep+3,0,100);return'Festa tranquila. R$ 40 mil em patrocínio e reputação +3.'}S.sat=cl(S.sat-8,0,100);return'Faltou segurança e o saguão virou confusão. Satisfação −8.'}],['Recusar','',()=>'O time desembarcou em outra cidade.']]},
{k:'ruido',t:'Vizinhos reclamam do barulho',ok:()=>S.hist.length>6,b:()=>'A associação de moradores pede providências sobre o ruído dos jatos.',o:[['Instalar isolamento nas casas','Custa R$ 90 mil',()=>{add('multa',-90000);S.rep=cl(S.rep+4,0,100);return'Os moradores agradeceram. Reputação +4.'}],['Prometer um estudo','Sem custo agora',()=>{S.rep=cl(S.rep-2,0,100);return'A promessa não convenceu. Reputação −2.'}]]},
{k:'charter',t:'Voo fretado',ok:()=>S.objs.some(o=>isG(o.k)&&!o.err&&o.touch==='term')&&tod()<1100,b:()=>'Uma operadora de turismo quer trazer um voo fretado daqui a uma hora, pagando o triplo da tarifa.',o:[['Aceitar o pouso extra','Ocupa um portão no meio da operação',()=>{mkFl({id:0,a:'Litorânea',city:'Porto Seguro',cls:'P',kind:'pax',mult:3},S.T+60);S.fl.sort((a,b)=>a.sc-b.sc);return'Voo fretado confirmado no painel.'}],['Recusar','',()=>'A operadora procurou outro aeroporto.']]}
];
// ---------- efeitos temporários: multiplicam uma procura por alguns dias
const MODN={voos:'Ocupação dos voos',lojas:'Vendas nas lojas',park:'Procura por estacionamento',heli:'Procura por heliponto'};
const mod=k=>(S.mods||[]).reduce((a,m)=>m.k===k?a*m.m:a,1);
const efeito=(k,m,d,n)=>{S.mods.push({k,m,d,n})};
// ---------- publicidade
const ADS={sag:{n:'Painel no saguão',b:1300,p:1.5,d:'1 espaço para cada 9 quadras de terminal.'},est:{n:'Totem no estacionamento',b:800,p:.7,d:'1 espaço para cada 60 vagas.'},out:{n:'Outdoor na estrada',b:2600,p:1.3,d:'Construa outdoors encostados em uma rua ou na rodovia.'},nome:{n:'Nome do terminal',b:9000,p:3.2,d:'Uma marca dá nome ao terminal. Libera na categoria nacional.'}};
const MARCA=[['Café Serra Alta','#6b3e1e'],['Banco Ipiranga do Sul','#0a5f9e'],['Calçados Passo Firme','#c92a1e'],['Guaraná Curumim','#1d7f4f'],['Seguros Bom Porto','#123a6b'],['Pousada Vale Verde','#4f8a3a'],['Sorvetes Nevasca','#0d8c8c'],['Telefonia Sinal Cheio','#5b3a9b'],['Construtora Alicerce','#c98a00'],['Universidade do Planalto','#8a1f3c'],['Doces Vó Lurdes','#d1477a'],['Tratores Roça Forte','#2f7d32']];
const adEsp=()=>({sag:Math.floor(net.term/9),est:Math.floor(net.park/60),out:S.objs.filter(o=>o.k==='out'&&!o.err).length,nome:S.cat>=3?1:0});
const adUso=t=>S.ads.at.filter(a=>a.t===t).length,adLivre=t=>adEsp()[t]-adUso(t);
const adVal=t=>(ADS[t].b+ADS[t].p*dpax())*(.8+S.rep/250);
function adOf(t){const m=pick(MARCA);return{id:S.nid++,t,m:m[0],c:m[1],v:Math.round(adVal(t)*rnd(.8,1.2)/50)*50,d:ri(8,25),exp:ri(2,4)}}
function adNovas(n){const q=t=>S.ads.of.filter(o=>o.t===t).length,k=Object.keys(ADS);S.ads.of=S.ads.of.filter(o=>adLivre(o.t)>0); // sem espaço livre, a proposta sai da lista
 for(let i=0;i<n&&S.ads.of.length<8;i++){const v=k.filter(t=>adLivre(t)>q(t));if(!v.length)return;S.ads.of.push(adOf(pick(v)))}}
const adExc=()=>{const e=adEsp().sag;return e?Math.max(0,adUso('sag')/e-.6)/.4:0}; // excesso de anúncio incomoda
const adDia=()=>S.ads.at.reduce((a,x)=>a+x.v,0);
function adAssina(o){if(adLivre(o.t)<1)return false;S.ads.at.push({id:o.id,t:o.t,m:o.m,c:o.c,v:o.v,left:o.d});S.ads.of=S.ads.of.filter(q=>q!==o);ver++;return true}
function adFecha(notes){const r=adDia();if(r)add('pub',r);for(const t in ADS)while(adLivre(t)<0){const a=S.ads.at.filter(a=>a.t===t).pop();S.ads.at=S.ads.at.filter(x=>x!==a);notes.push(`${a.m} cancelou o anúncio: o espaço (${ADS[t].n.toLowerCase()}) deixou de existir.`)}
 for(const a of S.ads.at)if(--a.left<=0)notes.push(`Terminou o anúncio de ${a.m} (${ADS[a.t].n.toLowerCase()}).`);S.ads.at=S.ads.at.filter(a=>a.left>0);
 S.ads.of.forEach(o=>o.exp--);S.ads.of=S.ads.of.filter(o=>o.exp>0);adNovas(S.rep>60?3:2);
 if(S.ads.auto)for(const o of[...S.ads.of].sort((a,b)=>b.v-a.v))if(!(o.t==='sag'&&(adUso('sag')+1)/Math.max(1,adEsp().sag)>.6))adAssina(o);ver++}
// ---------- bombeiros: diz exatamente o que falta
const FB=16;
function faltaFogo(n){const q=S.staff.fogo,a=act('fogo'),v=net.fire*FB;if(fireOk()>=n)return'';if(!net.fire)return'falta a base de bombeiros';if(q<n)return`contrate mais ${n-q}`;if(v<n)return'sem vaga na base: construa outra';return`${q-a} em treinamento até amanhã`}
// ---------- mais imprevistos
const rp=v=>{S.rep=cl(S.rep+v,0,100)},st2=v=>{S.sat=cl(S.sat+v,0,100)},temTerm=()=>net.term>0;
EV.push(
{k:'capivara',t:'Capivaras na pista',b:()=>'Uma família de capivaras resolveu descansar bem no meio da pista.',o:[['Chamar a equipe ambiental','Pista parada por 30 minutos',()=>{shut(.5,'Capivaras na pista');rp(1);return'Todas retiradas com cuidado. A foto rodou a internet. Reputação +1.'}],['Espantar com a viatura','Rápido, mas pode dar errado',()=>{if(R()<.6)return'Elas saíram andando, sem pressa nenhuma.';shut(1.2,'Capivaras na pista');rp(-2);return'Elas correram para o lado errado. Pista parada por 1h12 e reputação −2.'}]]},
{k:'passaros',t:'Bando de pássaros na cabeceira',b:()=>'Os pilotos relatam muitos pássaros na aproximação.',o:[['Contratar um falcoeiro','Custa R$ 35 mil',()=>{add('multa',-35000);rp(2);return'O falcão espantou o bando. Os pilotos elogiaram. Reputação +2.'}],['Pedir atenção redobrada aos pilotos','Arriscado',()=>{if(R()<.6)return'Os pássaros foram embora no fim da manhã.';add('multa',-70000);shut(1,'Colisão com pássaro');return'Um avião sugou um pássaro e voltou em segurança. Uma hora de pista fechada e R$ 70 mil de custo.'}]]},
{k:'influ',t:'Influenciadora no saguão',ok:temTerm,b:()=>'Uma influenciadora com 4 milhões de seguidores quer gravar um vídeo aqui hoje.',o:[['Liberar a gravação','Depende de como está o aeroporto hoje',()=>{if(S.sat>=60){rp(4);efeito('lojas',1.2,2,'Vídeo da influenciadora');return'Ela amou o lugar. Reputação +4 e lojas vendendo 20% mais por 2 dias.'}rp(-3);return'Ela filmou a bagunça do saguão. Reputação −3.'}],['Cobrar pelo espaço','Recebe R$ 15 mil',()=>{add('outros',15000);return'Ela pagou, gravou rápido e foi embora.'}]]},
{k:'feriado',t:'Feriado prolongado',b:()=>'A procura por viagens disparou para os próximos dias.',o:[['Contratar reforço temporário','Custa R$ 30 mil',()=>{add('sal',-30000);efeito('voos',1.18,3,'Feriado');efeito('park',1.4,3,'Feriado');rp(1);return'Voos mais cheios por 3 dias e equipe preparada. Reputação +1.'}],['Seguir com a equipe atual','Mais passageiros, atendimento pior',()=>{efeito('voos',1.18,3,'Feriado');efeito('park',1.4,3,'Feriado');st2(-6);return'Voos mais cheios por 3 dias, mas o atendimento sofreu. Satisfação −6.'}]]},
{k:'estrada',t:'Obra na rodovia',ok:()=>net.park>0,b:()=>'A rodovia entra em obras e o acesso de carro fica complicado.',o:[['Oferecer ônibus gratuito','Custa R$ 40 mil',()=>{add('multa',-40000);st2(3);return'Os passageiros chegaram sem problema. Satisfação +3.'}],['Só avisar os passageiros','Menos carros por 3 dias',()=>{efeito('park',.5,3,'Obra na rodovia');st2(-3);return'O estacionamento perde metade da procura por 3 dias. Satisfação −3.'}]]},
{k:'promo',t:'Combustível em promoção',ok:()=>net.comb>0&&net.tq-S.fuel>=30,b:()=>{const n=Math.min(80,Math.floor(net.tq-S.fuel));return`Um fornecedor quer girar o estoque: ${n} mil litros com 40% de desconto, por ${money(n*S.fp*.6)}.`},o:[['Comprar tudo','',()=>{const n=Math.min(80,Math.floor(net.tq-S.fuel)),c=n*S.fp*.6;if(S.cash<c)return'O caixa não cobre a compra. O fornecedor procurou outro aeroporto.';add('cfuel',-c);S.fuel+=n;return`Tanque abastecido com ${n} mil litros por ${money(c)}.`}],['Recusar','',()=>'Fica para a próxima.']]},
{k:'vaza',t:'Vazamento no tanque',ok:()=>net.comb>0&&S.fuel>15,b:()=>'Um sensor acusou vazamento no tanque de combustível.',o:[['Mandar os bombeiros conterem','Melhor com 8 ou mais bombeiros',()=>{const ok=fireOk()>=8,p=Math.min(S.fuel,ok?5:25);S.fuel-=p;if(ok)return'Contido em minutos. Só 5 mil litros perdidos.';add('multa',-40000);return`A contenção demorou: ${int(p)} mil litros perdidos e R$ 40 mil de multa ambiental.`}],['Fechar e trocar a válvula','45 minutos parado e R$ 15 mil',()=>{shut(.75,'Reparo no tanque');add('man',-15000);return'Válvula trocada, sem nenhuma perda.'}]]},
{k:'caminhao',t:'Greve dos caminhoneiros',ok:()=>net.comb>0,b:()=>'O combustível deve encarecer enquanto durar a paralisação.',o:[['Encher o tanque agora','Pelo preço de hoje',()=>{const n=Math.min(net.tq-S.fuel,Math.max(0,S.cash)/S.fp);buyFuel(n,1);S.fp=cl(S.fp*1.4,750,1700);return`Você garantiu ${int(Math.max(0,n))} mil litros antes da alta de 40%.`}],['Esperar passar','',()=>{S.fp=cl(S.fp*1.4,750,1700);return'O combustível subiu 40%. O preço volta ao normal aos poucos.'}]]},
{k:'feira',t:'Feira gastronômica',ok:()=>net.shops.length>0,b:()=>'Produtores da região propõem uma feira no saguão, com comida típica.',o:[['Receber a feira','Custa R$ 25 mil',()=>{add('multa',-25000);efeito('lojas',1.5,3,'Feira gastronômica');st2(4);return'Sucesso! Lojas vendem 50% mais por 3 dias. Satisfação +4.'}],['Recusar','',()=>'A feira foi para a praça da cidade.']]},
{k:'escola',t:'Visita de uma escola',ok:temTerm,b:()=>'Sessenta crianças querem conhecer o aeroporto hoje.',o:[['Receber com guia','Ocupa 3 seguranças por um tempo',()=>{if(act('seg')>=4){rp(2);st2(2);return'As crianças adoraram ver os aviões. Reputação +2 e satisfação +2.'}st2(-5);return'Faltou gente para acompanhar e a fila do raio X travou. Satisfação −5.'}],['Remarcar','',()=>'A escola remarcou para o ano que vem.']]},
{k:'sistema',t:'Pane no sistema de check-in',ok:temTerm,b:()=>'O sistema de check-in caiu e a fila não para de crescer.',o:[['Chamar o suporte de emergência','Custa R$ 45 mil',()=>{add('multa',-45000);return'O sistema voltou em dez minutos.'}],['Fazer tudo à mão','Satisfação cai',()=>{st2(-7);return'Canetas, papéis e paciência. O sistema voltou no fim da tarde. Satisfação −7.'}]]},
{k:'invest',t:'Investidor interessado',ok:()=>S.hist.length>3,b:()=>{const v=S.cat*300000;return`Um fundo oferece ${money(v)} agora. Você paga ${money(v*1.12/15)} por dia durante 15 dias, fora do limite do banco.`},o:[['Aceitar o dinheiro','Juros de 12%',()=>{const v=S.cat*300000;S.loans.push({v,n:15,p:v*1.12/15});add('emp',v);return`${money(v)} em caixa. As parcelas aparecem em Finanças, no Banco.`}],['Recusar','',()=>'O fundo investiu em um porto.']]},
{k:'turismo',t:'Incentivo ao turismo',ok:()=>S.fee>30,b:()=>`O governo paga R$ 120 mil se você baixar a taxa de embarque para R$ 30. Hoje ela está em R$ ${S.fee}.`,o:[['Aderir','Você pode subir a taxa depois, aos poucos',()=>{S.fee=30;add('outros',120000);efeito('voos',1.1,4,'Incentivo ao turismo');return'R$ 120 mil recebidos, e voos 10% mais cheios por 4 dias.'}],['Manter a taxa','',()=>'O incentivo foi para outra cidade.']]},
{k:'natal',t:'Campanha solidária',ok:temTerm,b:()=>'Uma ONG pede um espaço no saguão para arrecadar alimentos.',o:[['Ceder o espaço e doar','Custa R$ 20 mil',()=>{add('multa',-20000);rp(3);st2(2);return'Toneladas de alimentos arrecadadas. Reputação +3 e satisfação +2.'}],['Só ceder o espaço','',()=>{rp(1);return'A campanha foi bem. Reputação +1.'}]]},
{k:'crise',t:'Companhia em crise',ok:()=>S.con.some(c=>c.left>3),b:()=>{const c=pick(S.con.filter(c=>c.left>3));S.evc=c.id;return`${c.a} passa por dificuldades e pede 20% de desconto no contrato de ${c.city} até o fim.`},o:[['Dar o desconto','A relação melhora',()=>{const c=S.con.find(c=>c.id===S.evc);if(!c)return'O contrato já tinha acabado.';c.mult*=.8;S.rel[c.a]=cl((S.rel[c.a]??50)+15,0,100);return`${c.a} agradeceu e continua voando. Relação +15.`}],['Negar','Ela pode romper o contrato',()=>{const c=S.con.find(c=>c.id===S.evc);if(!c)return'O contrato já tinha acabado.';S.rel[c.a]=cl((S.rel[c.a]??50)-10,0,100);if(R()<.5)return`${c.a} reclamou, mas manteve os voos.`;c.left=1;return`${c.a} vai encerrar os voos de ${c.city} no fim do dia.`}]]},
{k:'premio',t:'Indicação a prêmio',ok:()=>S.sat>72,b:()=>`Uma revista de viagens indicou o aeroporto a um prêmio. Sua satisfação está em ${Math.round(S.sat)}%.`,o:[['Participar','',()=>{if(R()<(S.sat-50)/50){add('outros',80000);rp(4);return'Vocês ganharam! R$ 80 mil e reputação +4.'}rp(1);return'Ficou em segundo lugar. Reputação +1.'}]]},
{k:'cabos',t:'Furto de cabos elétricos',b:()=>'Levaram cabos de cobre da iluminação da pista durante a madrugada.',o:[['Trocar os cabos já','Custa R$ 45 mil',()=>{add('man',-45000);return'Cabos novos instalados antes do próximo voo.'}],['Improvisar com os técnicos','Melhor com 3 ou mais técnicos',()=>{if(act('tec')>=3){add('man',-12000);return'Seus técnicos resolveram por R$ 12 mil.'}shut(1.5,'Sem luz na pista');add('man',-30000);return'Faltou gente: 1h30 de pista fechada e R$ 30 mil.'}]]},
{k:'alaga',t:'Pista alagada',ok:()=>wnow()==='chuva',b:()=>'A chuva forte deixou poças na pista.',o:[['Abrir a drenagem','Custa R$ 30 mil',()=>{add('man',-30000);return'A água escoou em poucos minutos.'}],['Esperar secar','Desgasta a pista',()=>{for(const o of S.objs)if(o.k==='pista')o.cond=Math.max(0,o.cond-20);return'A água infiltrou no asfalto. Conservação das pistas −20.'}]]},
{k:'perdida',t:'Mala extraviada de um cantor',ok:temTerm,b:()=>'Um cantor famoso perdeu a mala com o figurino do show de hoje.',o:[['Montar uma força-tarefa','Melhor com 6 ou mais na equipe de solo',()=>{if(act('solo')>=6){rp(3);return'A mala estava na esteira errada. Ele agradeceu no palco. Reputação +3.'}rp(-1);return'Acharam tarde demais. Reputação −1.'}],['Pagar a indenização','Custa R$ 25 mil',()=>{add('multa',-25000);return'Ele comprou um figurino novo e seguiu viagem.'}]]},
{k:'mal',t:'Passageiro passa mal',ok:temTerm,b:()=>'Um passageiro se sentiu mal no saguão.',o:[['Chamar a ambulância','Custa R$ 8 mil',()=>{add('multa',-8000);rp(1);return'Atendimento rápido, e ele já está bem. Reputação +1.'}],['Atender com os bombeiros','Melhor com 8 ou mais bombeiros',()=>{if(fireOk()>=8){rp(2);return'Os bombeiros atenderam em um minuto. Reputação +2.'}rp(-2);return'A equipe demorou a chegar. Ele está bem, mas reclamou. Reputação −2.'}]]},
{k:'filme',t:'Gravação de novela',ok:()=>temTerm()&&S.rep>40,b:()=>'Uma produtora quer gravar cenas de despedida no saguão, em plena operação.',o:[['Alugar o saguão','R$ 70 mil, com mais aperto',()=>{add('outros',70000);st2(-5);return'R$ 70 mil em caixa. Satisfação −5 pela confusão.'}],['Só de madrugada','R$ 30 mil',()=>{add('outros',30000);return'Gravação tranquila com o saguão vazio.'}]]},
{k:'show',t:'Festival na cidade',ok:()=>net.heli>0||net.park>0,b:()=>'Um grande festival de música começa amanhã na cidade.',o:[['Anunciar no festival','Custa R$ 30 mil',()=>{add('multa',-30000);efeito('voos',1.12,3,'Festival');efeito('park',1.5,3,'Festival');efeito('heli',2,3,'Festival');return'Por 3 dias: voos 12% mais cheios, estacionamento com 50% mais procura e o dobro de helicópteros.'}],['Não fazer nada','',()=>{efeito('park',1.2,2,'Festival');return'O movimento de carros sobe 20% por 2 dias.'}]]},
{k:'campanha',t:'Campanha relâmpago',ok:()=>adLivre('sag')>0||adLivre('out')>0||adLivre('est')>0,b:()=>{const t=['sag','out','est'].find(t=>adLivre(t)>0),v=Math.round(adVal(t)*2.5/100)*100;S.eva={t,v};return`Uma marca quer um ${ADS[t].n.toLowerCase()} por só 3 dias, pagando ${money(v)} por dia.`},o:[['Fechar a campanha','',()=>{const{t,v}=S.eva,m=pick(MARCA);if(adLivre(t)<1)return'O espaço já foi ocupado.';S.ads.at.push({id:S.nid++,t,m:m[0],c:m[1],v,left:3});ver++;return`${m[0]} no ar por 3 dias.`}],['Recusar','',()=>'A marca procurou a rádio local.']]},
{k:'painel',t:'Anúncio polêmico',ok:()=>S.ads.at.length>0,b:()=>{const a=pick(S.ads.at);S.eva=a.id;return`Passageiros reclamam do anúncio de ${a.m}, que fecha ${money(a.v)} por dia.`},o:[['Tirar o anúncio','Perde o contrato',()=>{S.ads.at=S.ads.at.filter(a=>a.id!==S.eva);ver++;rp(2);return'Anúncio retirado. Reputação +2.'}],['Manter','',()=>{rp(-2);st2(-3);return'A reclamação virou notícia. Reputação −2 e satisfação −3.'}]]}
);
// ---------- construir
function can(x,y){if(!inb(x,y)||y<2)return'Fora do mapa';if(!own(x,y))return'Terreno não é seu';return''}
function plan(t,a,b){ // a,b quadras; devolve {tiles,cost,err,make}
 const D=B[t],p={t,tiles:[],cost:0,err:''};const bad=(x,y,al)=>{const e=can(x,y);if(e)return e;const k=K[ix(x,y)];return k&&k!==al?'Lugar ocupado':''};
 if(D.s){p.rect=[a[0],a[1],D.s,D.s];p.cost=D.c;p.r=ui.rot||0}
 else if(t==='term'||t==='est'){const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);p.rect=[x,y,Math.abs(a[0]-b[0])+1,Math.abs(a[1]-b[1])+1];const s=t==='term'&&ui.tool==='term'&&ui.sh||'R';if(s==='O'){const n=cl(Math.max(p.rect[2],p.rect[3]),4,12);p.rect=[b[0]<a[0]?a[0]-n+1:a[0],b[1]<a[1]?a[1]-n+1:a[1],n,n]}
  if(s!=='R'){p.sh=s;p.sr=ui.rot||0}p.cost=D.c*area({x:0,y:0,w:p.rect[2],h:p.rect[3],sh:p.sh,sr:p.sr});const mn=Math.min(p.rect[2],p.rect[3]),q={R:2,L:4,O:4}[s]||6;if(t==='term'&&mn<q)p.err=`Arraste pelo menos ${q} x ${q}`}
 else if(t==='pista'){const hx=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]),d=hx?0:1;let s=Math.min(a[d],b[d]),e=Math.max(a[d],b[d])+1,o=a[1-d];
  let ext=null;for(const r of S.objs)if(r.k==='pista'&&r.d===d){const ro=d?r.x:r.y,rs=d?r.y:r.x;if((o===ro||o===ro+1)&&s<=rs+r.len&&e>=rs){ext=r;o=ro;s=Math.min(s,rs);e=Math.max(e,rs+r.len)}}
  const len=e-s;p.rect=d?[o,s,2,len]:[s,o,len,2];p.ext=ext;p.len=len;p.d=d;p.cost=D.c*(len-(ext?ext.len:0));if(len<10)p.err='Mínimo de 10 quadras ('+len+')';if(ext&&p.cost===0)p.err='Arraste para além da ponta'}
 else{const hx=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);const c=hx?[b[0],a[1]]:[a[0],b[1]];const line=(u,v)=>{const n=Math.max(Math.abs(v[0]-u[0]),Math.abs(v[1]-u[1]));for(let i=0;i<=n;i++)p.tiles.push([u[0]+Math.sign(v[0]-u[0])*i,u[1]+Math.sign(v[1]-u[1])*i])};line(a,c);if(c[0]!==b[0]||c[1]!==b[1]){p.tiles.pop();line(c,b)}
  for(const[q,w]of p.tiles){const e=bad(q,w,t);if(e)p.err=e;else if(!K[ix(q,w)])p.cost+=D.c}if(!p.cost&&!p.err)p.err='Já construído'}
 if(p.rect){const[x,y,w,h]=p.rect;for(const[i,j]of tls({x,y,w,h,sh:p.sh,sr:p.sr})){p.tiles.push([i,j]);const e=bad(i,j,null);if(e&&!(p.ext&&inb(i,j)&&O[ix(i,j)]===p.ext.id))p.err=p.err||e}}
 if(D.cat>S.cat)p.err='Libera na categoria '+CAT[D.cat].n;
 if(!p.err&&p.cost>S.cash)p.err='Caixa insuficiente';return p}
let undoS=[];
function build(p){const u={lb:p.ext?'Ampliação de pista':B[p.t].n+(p.tiles.length>1&&!p.rect?` (${p.tiles.length} quadras)`:''),cost:p.cost,ids:[],tiles:[]};add('obra',-p.cost);
 if(p.rect){const[x,y,w,h]=p.rect;if(p.ext){u.run=p.ext.id;u.prev=[p.ext.x,p.ext.y,p.ext.w,p.ext.h,p.ext.len];Object.assign(p.ext,{x,y,w,h,len:p.len})}
  else{const o={id:S.nid++,k:p.t,x,y,w,h,bt:Date.now()};if(p.t==='pista')Object.assign(o,{len:p.len,d:p.d,ils:false,cond:100});if(p.t==='term')o.shops=[];if(p.t==='met')o.ob=5;if(p.sh){o.sh=p.sh;o.sr=p.sr}if(p.r&&!isG(p.t))o.r=p.r;S.objs.push(o);u.ids.push(o.id)}}
 else for(const[x,y]of p.tiles){const i=ix(x,y);if(!K[i]){S[p.t].push(i);K[i]=p.t;u.tiles.push(i)}}u.t=p.t;
 undoS.push(u);if(undoS.length>30)undoS.shift();rebuild();snd('obra');return u}
const busy=id=>S.hl.some(h=>h.pad===id)||S.fl.some(f=>f.g===id||(f.run===id&&['ap','ro','de','fi','to'].includes(f.st)));
function undo(){const u=undoS.pop();if(!u)return say('Nada para desfazer.');if(u.dem){const d=u.dem;if(d.add.some(busy)){undoS.push(u);return say('Há um avião usando essa pista. Tente em instantes.','b')}S.objs=S.objs.filter(o=>!d.add.includes(o.id));for(const o of d.rem){o.bt=0;if(o.k==='pista')o.lock=0;S.objs.push(o)}for(const i of d.tx)S.taxi.push(i);for(const i of d.vi)S.via.push(i);for(const i of d.ca||[])S.calc.push(i);add('obra',u.cost);rebuild();return say('Demolição desfeita.','g')}if(u.ids.some(busy)||(u.run&&busy(u.run))||(u.mv&&busy(u.mv))){undoS.push(u);return say('Há um avião usando essa obra. Tente em instantes.','b')}
 if(u.up){const o=obj(u.up);if(o)o.lv=lv(o)-1}if(u.mv){const o=obj(u.mv);if(o)Object.assign(o,u.from)}
 if(u.run){const r=obj(u.run);if(r)[r.x,r.y,r.w,r.h,r.len]=u.prev}S.objs=S.objs.filter(o=>!u.ids.includes(o.id));if(u.tiles.length){const s=new Set(u.tiles);S[u.t]=S[u.t].filter(i=>!s.has(i))}add('obra',u.cost);rebuild();say(`Obra desfeita. ${money(u.cost)} devolvidos.`)}
const worth=o=>o.k==='pista'?B.pista.c*o.len:B[o.k].s?B[o.k].c+(UP[o.k]?UP[o.k].c.slice(0,lv(o)+1).reduce((a,b)=>a+b,0):0):B[o.k].c*area(o);
function ampP(o){const u=UP[o.k],n=lv(o)+1;return !u||n>=u.v.length?null:{n,cost:u.c[n],v:u.v[n]}}
function amplia(o){const p=ampP(o);if(!p)return;if(S.cash<p.cost)return say('Caixa insuficiente.','b');o.lv=p.n;add('obra',-p.cost);undoS.push({lb:UP[o.k].n,cost:p.cost,ids:[],tiles:[],up:o.id});rebuild();snd('obra');say(`Pronto: agora são ${int(p.v)} ${UP[o.k].u}.`,'g')}
// demolição: um toque pega a obra inteira; arrastar marca só uma parte de pista, terminal ou estacionamento
function demPlan(a,b,m='inteira'){const um=m==='inteira',x0=cl(Math.min(a[0],b[0]),0,W-1),x1=cl(Math.max(a[0],b[0]),0,W-1)+1,y0=cl(Math.min(a[1],b[1]),2,H-1),y1=cl(Math.max(a[1],b[1]),2,H-1)+1,p={t:'demo',tiles:[],cost:0,tx:[],vi:[],ca:[],parts:[],ref:0,area:[x0,y0,x1,y1],m},ids=new Set(),n={};
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=ix(x,y),k=K[i];if(k==='taxi'){p.tx.push(i);p.tiles.push([x,y]);p.ref+=B.taxi.c*.4}else if(k==='calc'){p.ca.push(i);p.tiles.push([x,y]);p.ref+=B.calc.c*.4}else if(k==='via'){p.vi.push(i);p.tiles.push([x,y]);p.ref+=B.via.c*.4}else if(O[i]&&m!=='vias')ids.add(O[i])}
 for(const id of ids){const o=obj(id);let pc=[],q=1,un='';
  if(!um&&o.k==='pista'){const s=o.d?o.y:o.x;let c0=Math.max(0,(o.d?y0:x0)-s),c1=Math.min(o.len,(o.d?y1:x1)-s);if(c0<3)c0=0;if(o.len-c1<3)c1=o.len;for(const[u,v]of[[0,c0],[c1,o.len]])if(v>u)pc.push(o.d?{x:o.x,y:o.y+u,w:2,h:v-u,len:v-u}:{x:o.x+u,y:o.y,w:v-u,h:2,len:v-u});q=c1-c0;un=q<o.len?`${q} quadra${q>1?'s':''} de pista`:''}
  else if(!um&&shp(o)){const T=tls(o),f=T.filter(([x,y])=>!(x>=x0&&x<x1&&y>=y0&&y<y1));pc=rets(f).map(c=>({...c,sh:'R',sr:0}));const k=T.length-f.length;un=pc.length?`${k} quadra${k>1?'s':''} de terminal`:''}
  else if(!um&&(o.k==='term'||o.k==='est')){const X0=Math.max(x0,o.x),X1=Math.min(x1,o.x+o.w),Y0=Math.max(y0,o.y),Y1=Math.min(y1,o.y+o.h);for(const[x,y,w,h]of[[o.x,o.y,o.w,Y0-o.y],[o.x,Y1,o.w,o.y+o.h-Y1],[o.x,Y0,X0-o.x,Y1-Y0],[X1,Y0,o.x+o.w-X1,Y1-Y0]])if(w>0&&h>0)pc.push({x,y,w,h});un=pc.length?`${(X1-X0)*(Y1-Y0)} quadra${(X1-X0)*(Y1-Y0)>1?'s':''} de ${o.k==='term'?'terminal':'estacionamento'}`:''}
  pc=pc.map(c=>({...o,...c,lock:0,bt:0})).sort((u,v)=>v.w*v.h-u.w*u.h);p.parts.push({o,pc});p.ref+=(worth(o)-pc.reduce((s,c)=>s+worth(c),0))*.4;
  const kp=new Set(pc.flatMap(c=>{const l=[];for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)l.push(ix(x,y));return l}));for(const[x,y]of tls(o))if(!kp.has(ix(x,y)))p.tiles.push([x,y]);
  if(busy(o.id))p.uso=1;if(o.k==='pista'&&pc.length){const m=Math.max(...pc.map(c=>c.len)),cs=Object.values(C).filter(c=>c.run<=m).map(c=>c.n.toLowerCase());p.av=`Maior trecho restante: ${m} quadras. `+(cs.length?'Recebe '+cs.join(', ')+'.':'Curto demais para pousos.')}const nm=un||B[o.k].n.toLowerCase();n[nm]=(n[nm]||0)+1}
 const L=Object.entries(n).map(([k,v])=>v>1?`${v}x ${k}`:k);if(p.tx.length)L.push(p.tx.length>1?p.tx.length+' de taxiway':'taxiway');if(p.vi.length)L.push(p.vi.length>1?p.vi.length+' de rua':'rua');if(p.ca.length)L.push(p.ca.length>1?p.ca.length+' de calçada':'calçada');
 p.alvo=L.length>3?L.slice(0,3).join(', ')+` e mais ${L.length-3}`:L.join(', ');p.err=p.alvo?'Demolir':'Nada para demolir';p.leve=!p.parts.length;return p}
function demDo(p){if(!p.alvo)return 0;if(p.parts.some(q=>busy(q.o.id))){say('Há um avião usando essa estrutura. Tente em instantes.','b');return 0}
 const d={rem:[],add:[],tx:p.tx,vi:p.vi,ca:p.ca};for(const{o,pc}of p.parts){d.rem.push(o);S.objs=S.objs.filter(q=>q!==o);pc.forEach((c,i)=>{if(i){c.id=S.nid++;if(c.shops)c.shops=[];if(c.ils)c.ils=false}S.objs.push(c);d.add.push(c.id)})}
 const tx=new Set(p.tx),vi=new Set(p.vi);if(tx.size)S.taxi=S.taxi.filter(i=>!tx.has(i));if(vi.size)S.via=S.via.filter(i=>!vi.has(i));if(p.ca.length){const c=new Set(p.ca);S.calc=S.calc.filter(i=>!c.has(i))}
 add('obra',p.ref);undoS.push({lb:'Demolição: '+p.alvo,cost:-p.ref,ids:[],tiles:[],dem:d});if(undoS.length>30)undoS.shift();rebuild();say(`Demolido: ${p.alvo}. ${money(p.ref)} devolvidos.`,'',1);snd('obra');return 1}
function buyLand(p){if(S.land.includes(p))return;const c=lprice(p);if(S.cash<c)return say('Caixa insuficiente para este lote.','b');add('obra',-c);S.land.push(p);rebuild();say(`Lote comprado por ${money(c)}.`,'g');snd('ok')}
const adjLand=p=>{const x=p%PW,y=(p/PW)|0;return N4.some(([a,b])=>x+a>=0&&x+a<PW&&y+b>=0&&y+b<PH&&S.land.includes((y+b)*PW+x+a))};

const capDia=()=>{const pi=S.objs.filter(o=>o.k==='pista'&&!o.err).length*23,po=S.objs.reduce((a,o)=>a+(isG(o.k)&&!o.err?{gP:8,gM:6,gG:4}[o.k]:0),0);return{pi,po,m:Math.min(pi,po)}};

// ---------- previsão: roda a própria simulação, em silêncio, sobre uma cópia
const gname=o=>B[o.k].cls+(S.objs.filter(q=>q.k===o.k).indexOf(o)+1);
let fcC={};
function forecast(mode,of,base){ // 'hoje' ou 'ama'
 const day0=day()+(mode==='ama'?1:0),key=[mode,of?of.id+':'+(of.dt||of.times)+of.n:'',base?1:0,day0,ver,JSON.stringify([S.staff,S.veh,S.rx,S.ct,S.onf,S.lim,S.hpol,S.hfee,mode==='hoje'?Math.round((S.caos||0)/10):0]),S.trn.length,JSON.stringify(mode==='ama'?S.wx2:S.wx),net.comb,S.con.map(c=>c.id+':'+((mode==='ama'&&!base&&c.dt)||c.times)+(c.left>1)).join('|'),mode==='hoje'?JSON.stringify(S.hd||{})+Math.floor(S.T/15)+'/'+S.fl.length+'/'+S.fl.filter(f=>f.prio).length+(S.closed?S.closed.t:''):''].join('~'),slot=mode+(of?'o':'')+(base?'b':'');
 if(fcC[slot]&&fcC[slot].key===key)return fcC[slot].r;
 const real=S,rn=net,rr=R;let sd=S.seed+day0*77;R=()=>{sd=(sd*16807+11)%2147483647;return sd/2147483647};quiet=true;let r;
 try{S=JSON.parse(JSON.stringify({...real,hist:[],last:null,of:[],ev:null,evq:0}));net={...rn,secq:rn.secq||0};
  if(mode==='ama'){S.fl=[];S.lg={};S.T=day0*1440+300;S.wx=real.wx2.map(w=>({...w}));S.lw=null;S.trn=[];S.hl=[];S.closed=null;S.caos=0;S.cx=0;S.txw=0;S.onw=0;S.stat=nst();S.sat=real.sat;for(const o of S.objs)if(o.k==='pista'){o.lock=0;o.cd=0}
   S.con=S.con.filter(c=>c.left>1);const l=[...S.con];if(of){const c={...mkCon(airl(of.a),of.city,of.cls,of.kind,of.n,of.mult,9,50,false),id:-1,gp:of.gp||0,times:of.dt||of.times};l.push(c);S.con.push(c)}
   for(const c of l)((!base&&c.dt)||c.times).forEach((t,i)=>mkFl(c,day0*1440+t,i));S.fl.sort((a,b)=>a.sc-b.sc)}
  if(mode==='hoje'&&S.hd&&!base){for(const f of S.fl)if(S.hd[f.id]!=null){f.sc=S.hd[f.id];S.lg[f.id].sc=f.sc}S.fl.sort((a,b)=>a.sc-b.sc)}
  S.cash=1e12;const pk={mov:0,crew:0,load:0,secq:0,gate:0,bag:0,reb:0},end=(day0+1)*1440;let n=0;
  while(S.T<end&&S.fl.length&&n++<5000){step(.5);pk.mov=Math.max(pk.mov,net.mov);pk.crew=Math.max(pk.crew,net.crew);pk.load=Math.max(pk.load,net.load);pk.bag=Math.max(pk.bag,net.bag);pk.reb=Math.max(pk.reb,net.reb);pk.secq=Math.max(pk.secq,net.secq);let gt=0;for(const f of S.fl)if(f.g)gt++;pk.gate=Math.max(pk.gate,gt)}
  const L=Object.values(S.lg).sort((a,b)=>a.sc-b.sc);
  r={L,pk,d0:day0*1440,cau:S.stat.cau,H:S.stat.pk||{},late:L.filter(l=>!l.can&&(l.dp||end)>DEP(l)+TOL).length,can:L.filter(l=>l.can).length,wx:S.wx,cap:{mov:atcCap(),crew:act('solo'),load:net.cap||(net.term*12),gate:S.objs.filter(o=>isG(o.k)&&!o.err).length}}
 }finally{S=real;net=rn;R=rr;quiet=false}
 fcC[slot]={key,r};return r}
// quantos portões do porte certo já estão em uso quando o voo chega
function clash(o,t,self){const d=x=>[x-12,x+TR(o)+30],[a,b]=d(t),gs=S.objs.filter(s=>isG(s.k)&&!s.err&&s.touch===TK[o.kind]&&ORD[B[s.k].cls]>=ORD[o.cls]).length;let n=0;
 for(const c of S.con)if(c!==self&&c.kind===o.kind)for(const q of c.times)if(q-12<b&&q+TR(c)+30>a)n++;return{n,gs}}

// horário negociável: f = voo de hoje, c = contrato (a partir de amanhã), o = proposta
function ref(k){const[t,id,j]=String(k).split('.'),i=+j,D=day()*1440;
 if(t==='f'){const f=S.fl.find(f=>f.id===+id);if(!f)return null;S.hd=S.hd||{};const orig=f.sc-D;return{k,a:f.a,no:f.no,city:f.city,kind:f.kind,cls:f.cls,orig,cur:(S.hd[id]??f.sc)-D,n:f.tn||0,on:f.st==='ag'&&f.sc>S.T+30,min:Math.ceil((tod()+35)/5)*5,set(v){if(v===orig)delete S.hd[id];else S.hd[id]=v+D},ok(v){f.sc=v+D;if(S.lg[f.id])S.lg[f.id].sc=f.sc;S.fl.sort((a,b)=>a.sc-b.sc)},hit(){f.tn=(f.tn||0)+1}}}
 const o=t==='o'?S.of.find(o=>o.id===+id):S.con.find(c=>c.id===+id);if(!o||o.times[i]==null)return null;if(!o.tn||o.tn.d!==day())o.tn={d:day()};const orig=o.times[i];
 return{k,a:o.a,city:o.city,kind:o.kind,cls:o.cls,orig,cur:(o.dt||o.times)[i],n:o.tn[i]||0,on:true,min:330,set(v){o.dt=o.dt||[...o.times];o.dt[i]=v;if(o.dt.every((x,q)=>x===o.times[q]))delete o.dt},ok(v){o.times[i]=v},hit(){o.tn[i]=(o.tn[i]||0)+1}}}
const chance=r=>cl(.98-Math.abs(r.cur-r.orig)/(130+S.rep*1.2)+((S.rel[r.a]??50)-50)/250-r.n*.18-(r.k[0]==='f'?.08:0)+({exec:.25,mro:.25,carga:.12}[r.kind]||0),.04,.97);
function dirty(mode,of){const l=[];if(mode==='hoje')for(const id in S.hd||{})l.push('f.'+id);else{if(of&&of.dt)of.dt.forEach((_,i)=>l.push(`o.${of.id}.${i}`));for(const c of S.con)if(c.dt)c.dt.forEach((_,i)=>l.push(`c.${c.id}.${i}`))}return l.map(ref).filter(r=>r&&r.cur!==r.orig)}
function askAll(L){return L.map(r=>{const p=chance(r),v=r.cur,o=r.orig,nm=r.a+(r.no?' '+r.no:'')+', '+r.city;r.hit();r.set(o);if(r.k[0]!=='o')S.rel[r.a]=cl((S.rel[r.a]??50)-.6,0,100);
  if(!r.on)return[0,`${nm}: este voo já está a caminho`];
  if(R()<p){r.ok(v);return[1,`${nm}: aceito, ${hm(o)} passa para ${hm(v)}`]}
  if(R()<.6&&Math.abs(v-o)>=20){const m=Math.round((v+o)/10)*5;r.ok(m);return[2,`${nm}: aceitou mudar só até ${hm(m)}`]}
  return[0,`${nm}: recusou ${hm(v)}${r.n<2?'. Você ainda pode insistir, com menos chance':''}`]})}
// ---------- buscar voos para um horário
const dmd=t=>{const q=(c,w,h)=>h*Math.exp(-((t-c)**2)/(2*w*w));return cl(.16+q(455,75,.84)+q(725,60,.5)+q(1110,85,.84),0,1)};
function bAvg(b){let s=0,n=0;for(let t=b.h0;t<=b.h1;t+=15){s+=dmd(t);n++}return s/Math.max(1,n)}
const bInt=(b,a)=>cl(.04+bAvg(b)*.6+b.disc/100*1.5+S.rep/450+((a?S.rel[a]??50:50)-50)/200-(b.n-1)*.05-(b.h1-b.h0<45?.08:0)+({exec:.15,mro:.1}[b.kind]||0),.03,.97);
const fitG=(cls,kind)=>S.objs.filter(o=>isG(o.k)&&!o.err&&o.touch===TK[kind]&&ORD[B[o.k].cls]>=ORD[cls]);
function bAir(b){return AIR.filter(a=>b.kind==='carga'?a.g:b.kind==='exec'?a.e:!a.g&&!a.e&&(b.cls==='G'?a.i:b.cls==='P'?!a.i:true))}
function market(b){S.stat.bus=(S.stat.bus||0)+1;const as=b.air?[airl(b.air)]:bAir(b).sort(()=>R()-.5).slice(0,3),out=[];
 for(const a of as)if(R()<bInt(b,a.n)){const n=R()<.7?b.n:Math.max(1,b.n-1),ts=[];for(let i=0;i<n;i++)ts.push(Math.round((b.h0+(b.h1-b.h0)*(n===1?R():(i+.15+R()*.7)/n))/5)*5);
  const o={id:S.nid++,a:a.n,city:pick(b.kind==='exec'?CIT.M:CIT[b.cls]),cls:b.cls,kind:b.kind,n,mult:(.9+S.rep/450)*rnd(.97,1.06)*(1-b.disc/100),dur:ri(10,22),otp:pick([50,55,60,65]),exp:2,spread:true,times:ts,neg:1,bus:b.disc};S.of.unshift(o);out.push(o)}return out}
// ---------- instrumentos e mudança de lugar
function ilsP(o){const lv=(+o.ils||0)+1,q=ILS[lv];if(!q)return{err:'Já tem CAT III',cost:0};return{lv,q,cost:q.c,err:S.cat<q.cat?`${q.n} libera em: ${CAT[q.cat].n}`:S.cash<q.c?'Caixa insuficiente':''}}
function ilsBuy(o){const p=ilsP(o);if(p.err)return say(p.err+'.','b');o.ils=p.lv;add('obra',-p.cost);ver++;snd('obra');say(`${p.q.n} instalado na pista.`,'g')}
const mvCost=o=>Math.round(worth(o)*.2);
// giro de uma obra pronta: quadradas só trocam a frente; as outras trocam largura e comprimento
function gira(o,n){const c={...o};n=((n%4)+4)%4;if(!n)return c;if(B[o.k].s){c.r=((o.r||0)+n)%4;return c}if(n%2){c.w=o.h;c.h=o.w;if(o.k==='pista')c.d=1-o.d}if(shp(o))c.sr=((o.sr||0)+n)%4;return c}
const GK=['x','y','w','h','r','sr','d'],gk=o=>{const c={};for(const k of GK)c[k]=o[k];return c};
function mvPlan(o,x,y,n=0){const c={...gira(o,n),x,y},p={t:o.k,mv:o,novo:c,tiles:tls(c),rect:[x,y,c.w,c.h],sh:o.sh,sr:c.sr,r:c.r,cost:mvCost(o),err:''};for(const[i,j]of p.tiles){const e=can(i,j)||(K[ix(i,j)]&&O[ix(i,j)]!==o.id?'Lugar ocupado':'');if(e)p.err=e}if(x===o.x&&y===o.y&&!(n%4))p.err='Escolha outro lugar';else if(!p.err&&busy(o.id))p.err='Há um avião usando';else if(!p.err&&p.cost>S.cash)p.err='Caixa insuficiente';return p}
function mvDo(p){undoS.push({lb:'Mudança: '+B[p.mv.k].n,cost:p.cost,ids:[],tiles:[],mv:p.mv.id,from:gk(p.mv)});add('obra',-p.cost);Object.assign(p.mv,gk(p.novo));p.mv.bt=Date.now();rebuild();snd('obra')}
