"use strict";
const $=s=>document.getElementById(s),W=168,H=120,PL=12,PW=W/PL,PH=H/PL,RM=Math.random;
let R=RM,quiet=false;
const rnd=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(R()*a.length)],cl=(v,a,b)=>v<a?a:v>b?b:v;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=v=>{const a=Math.abs(v),s=v<0?'−':'';return s+'R$ '+(a>=1e6?(a/1e6).toFixed(2).replace('.',',')+' mi':a>=1e4?Math.round(a/1e3)+' mil':Math.round(a).toLocaleString('pt-BR'))};
const int=v=>Math.round(v).toLocaleString('pt-BR'),hm=t=>{t=((t%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')};
// classes de aeronave
const C={P:{n:'Regional',run:10,st:2,pax:48,fee:6500,turn:40,crew:2,fire:4,fuel:3,brk:6,L:1.8,S:1.9,r:.125},
M:{n:'Jato médio',run:16,st:3,pax:160,fee:19000,turn:60,crew:4,fire:8,fuel:12,brk:10,L:2.75,S:2.6,r:.18},
G:{n:'Jato grande',run:24,st:4,pax:300,fee:56000,turn:95,crew:7,fire:14,fuel:45,brk:15,L:3.75,S:3.6,r:.26}};
const ORD={P:1,M:2,G:3};
const STF={ctrl:{n:'Controladores de voo',pay:2600,hire:6000,tr:1,d:'Cada um cuida de 2 aeronaves em movimento, helicópteros inclusos. Cada torre comporta 6.'},
fogo:{n:'Bombeiros',pay:1300,hire:2500,tr:1,d:'Exigência: 4 para regional, 8 para jato médio, 14 para jato grande. Cada base comporta 16.'},
seg:{n:'Seguranças',pay:950,hire:1500,tr:0,d:'Operam o raio X, 2 por equipamento. Veja filas e equipamentos em Setores.'},
solo:{n:'Equipe de solo',pay:900,hire:1200,tr:0,d:'Bagagem e rampa. Um voo regional usa 2 pessoas; médio, 4; grande, 7.'},
limp:{n:'Limpeza',pay:650,hire:800,tr:0,d:'Cada pessoa mantém 14 quadras de terminal em ordem.'},
tec:{n:'Técnicos de manutenção',pay:1500,hire:2500,tr:0,d:'Recuperam o piso das pistas e atendem o terminal de manutenção (1 por aeronave P, 2 por M, 4 por G).'}};
// construções
const B={pista:{n:'Pista',c:42000,u:'por quadra',cat:1,d:'Arraste em linha reta. Regional pede 10 quadras, jato médio 16, jato grande 24. Arraste a partir da ponta de uma pista para estender.'},
taxi:{n:'Taxiway',c:6000,u:'por quadra',cat:1,d:'Arraste para ligar os portões às pistas. Saídas perto das cabeceiras liberam a pista mais rápido.'},
via:{n:'Rua',c:3000,u:'por quadra',cat:1,d:'Arraste a partir da rodovia. Por ela passam táxis e carros que deixam passageiros na porta: quanto mais rua encostada no terminal, melhor. Estacionamento e hotel também precisam dela.'},
calc:{n:'Calçada',c:1000,u:'por quadra',cat:1,d:'Caminho a pé entre o estacionamento e o terminal. Permite estacionamentos distantes: andar na calçada é duas vezes mais rápido do que pela rua. Para atravessar uma rua, continue a calçada do outro lado.'},
term:{n:'Terminal',c:14000,u:'por quadra',cat:1,d:'Escolha o formato e arraste a área. Encoste em um terminal existente para ampliá-lo.'},
gP:{n:'Portão P',c:70000,s:2,cls:'P',cat:1,d:'2 x 2 quadras. Recebe só aeronave regional (porte P). Encoste no terminal e em uma taxiway.'},
gM:{n:'Portão M',c:190000,s:3,cls:'M',cat:2,d:'3 x 3 quadras. Recebe portes P e M. Encoste no terminal e em uma taxiway.'},
gG:{n:'Portão G',c:480000,s:4,cls:'G',cat:3,d:'4 x 4 quadras. Recebe todos os portes: P, M e G. Encoste no terminal e em uma taxiway.'},
torre:{n:'Torre',c:350000,s:2,cat:1,d:'Comporta 6 controladores.'},
fogo:{n:'Bombeiros',c:240000,s:3,cat:1,d:'Base para 16 bombeiros.'},
out:{n:'Outdoor',c:60000,s:1,cat:1,d:'Espaço de publicidade na estrada. Encoste em uma rua ou na rodovia e venda o anúncio em Setores, Publicidade.'},
comb:{n:'Combustível',c:160000,s:2,cat:1,d:'Tanque de 120 mil litros, que pode ser ampliado até 600 mil no mesmo lugar: toque nele. Você ganha na revenda às companhias.'},
est:{n:'Estacion.',c:5000,u:'por quadra',cat:1,d:'Arraste um retângulo ao lado de uma rua. Cada quadra tem 6 vagas.'},
gar:{n:'Garagem',c:320000,s:3,cat:2,d:'Edifício-garagem: 180 vagas em 3 x 3 quadras. Depois, toque nele para subir andares, até 420 vagas. Encoste em uma rua ou em um estacionamento com acesso.'},
txp:{n:'Ponto de táxi',c:90000,s:2,cat:1,d:'Base dos táxis do aeroporto. Compre a frota e defina a tarifa em Setores, Táxi. Encoste em uma rua.'},
oni:{n:'Ônibus',c:150000,s:3,cat:1,d:'Terminal de ônibus. Encoste em uma rua e ligue ao terminal por calçada. Defina quantos ônibus passam por hora em Setores, Ônibus e metrô.'},
met:{n:'Metrô',c:2500000,s:3,cat:4,d:'Estação de metrô. A linha é subterrânea: não precisa de rua, só de caminho a pé até o terminal. A obra leva 5 dias. Depois de pronta, os voos saem 8% mais cheios.'},
carga:{n:'Carga',c:380000,s:4,cat:2,d:'Terminal de carga: libera voos cargueiros nos portões encostados nele. Precisa de rua.'},
hotel:{n:'Hotel',c:420000,s:3,cat:2,d:'Diárias de passageiros em conexão. Precisa de rua.'},
sub:{n:'Subestação',c:180000,s:2,cat:2,d:'Com gerador: o aeroporto segue aberto em falta de energia.'},
hang:{n:'Hangar',c:600000,s:4,cat:3,d:'Manutenção de aeronaves: receita diária e menos panes. Encoste em uma taxiway.'},
exec:{n:'Executivo',c:450000,s:3,cat:3,d:'Terminal executivo: libera jatos particulares e táxi aéreo nos portões P encostados nele. Pousos pagam mais que o dobro e os horários são flexíveis. Precisa de rua.'},
ils:{n:'Instrumentos',cat:2,d:'Pouso por instrumentos (ILS). Clique em uma pista. CAT I opera na neblina com intervalo maior; CAT III, da categoria internacional, opera na neblina e na chuva em ritmo normal.'},
mover:{n:'Mover',cat:1,d:'Clique na construção e depois no novo lugar. Dá para girar antes de soltar. Custa 20% do valor dela. Taxiway e rua não se movem: demolir devolve 40%.'},
heli:{n:'Heliponto',c:130000,s:2,cat:2,d:'Helicópteros chegam sem horário marcado e não usam pista nem portão, mas ocupam os mesmos controladores. Encoste em um terminal ou em uma rua.'},
mro:{n:'Manutenção',c:1200000,s:5,cat:3,d:'Terminal de manutenção: aeronaves ficam 4 horas nos portões encostados nele e pagam quatro vezes a tarifa. Usa técnicos no lugar da equipe de solo. Precisa de rua.'},
terra:{n:'Terreno',cat:1,d:'Clique em um lote vizinho ao seu para ver o preço e comprar.'},
demo:{n:'Demolir',cat:1,d:'Clique ou arraste. Devolve 40% do valor.'}};
const SHOP={cafe:{n:'Café',c:40000,r:5,up:500},rest:{n:'Restaurante',c:65000,r:7,up:1100},loja:{n:'Loja',c:70000,r:9,up:900},vip:{n:'Sala VIP',c:120000,r:5,up:1200}};
const CAT=[0,{n:'Aeródromo local'},{n:'Aeroporto regional'},{n:'Aeroporto nacional'},{n:'Aeroporto internacional'},{n:'Hub continental'}];
const AIR=[{n:'Tucano Regional',c:'#e2571c',k:'TR'},{n:'Ipê Linhas Aéreas',c:'#c99700',k:'IP'},{n:'Voa Cerrado',c:'#1d7f4f',k:'VC'},{n:'Litorânea',c:'#0b78b8',k:'LT'},{n:'Araucária Jatos',c:'#8a1f3c',k:'AJ'},{n:'Andina Real',c:'#5b3a9b',k:'AN',i:1},{n:'Atlântica Global',c:'#123a6b',k:'AG',i:1},{n:'Boreal Airways',c:'#0d8c8c',k:'BO',i:1},{n:'Jequitibá Cargo',c:'#6b4423',k:'JQ',g:1},{n:'Rápido Sul Cargo',c:'#b3261e',k:'RS',g:1},{n:'Ventura Táxi Aéreo',c:'#2d3a45',k:'VT',e:1},{n:'Serra Jatos Executivos',c:'#7a5c1e',k:'SJ',e:1}];
const CIT={P:['Bauru','Londrina','Uberaba','Ribeirão Preto','Chapecó','Ilhéus','Marília','Juiz de Fora','Maringá','Montes Claros'],M:['São Paulo','Brasília','Salvador','Recife','Porto Alegre','Belo Horizonte','Manaus','Curitiba','Fortaleza','Florianópolis'],G:['Lisboa','Madri','Miami','Paris','Nova York','Frankfurt','Santiago','Dubai','Joanesburgo','Cidade do México']};
const WX={sol:'Sol',nuvem:'Nublado',chuva:'Chuva',neblina:'Neblina',tempestade:'Tempestade'};
const CAU={pista:'Pista ocupada',portao:'Falta de portão livre',ctrl:'Poucos controladores',clima:'Clima',solo:'Falta de equipe de solo',comb:'Falta de combustível',seg:'Fila do raio X',fogo:'Faltam bombeiros',rota:'Portão sem ligação com pista adequada',fecha:'Aeroporto fechado',carga:'Carga congestionada',bag:'Faltam veículos de bagagem',reb:'Falta rebocador',tec:'Faltam técnicos',mro:'Manutenção lotada'};
const TK={pax:'term',carga:'carga',exec:'exec',mro:'mro'},KM={pax:1,carga:1.35,exec:2.1,mro:4},KL={pax:'',carga:' (carga)',exec:' (executivo)',mro:' (manutenção)'},KN={pax:'passageiros',carga:'carga',exec:'executivo',mro:'manutenção de aeronave'},KT={pax:'',carga:' no terminal de carga',exec:' no terminal executivo',mro:' no terminal de manutenção'},GT={P:'portão P, M ou G',M:'portão M ou G',G:'portão G'},GR={P:'porte P',M:'portes P e M',G:'portes P, M e G'};
const ILS=[null,{n:'CAT I',c:250000,cat:2},{n:'CAT III',c:700000,cat:4}];
const FIN={pouso:'Tarifas de pouso',emb:'Taxas de embarque',com:'Lojas e restaurantes',park:'Estacionamento',hotel:'Hotel',taxi:'Táxis',onib:'Passagens de ônibus',metro:'Passagens de metrô',fuel:'Combustível vendido',hang:'Hangar',heli:'Helipontos',pub:'Publicidade',outros:'Prêmios e outros',sal:'Salários',man:'Conservação',cfuel:'Combustível comprado',multa:'Multas e indenizações',juros:'Parcelas do banco',contr:'Contratações',obra:'Obras e terrenos',emp:'Empréstimos recebidos'};

// rampa, raio X e custo diário de conservação
const MK=1.6,TR=f=>f.kind==='mro'?240:C[f.cls].turn,BAG={P:1,M:2,G:3},TEC={P:1,M:2,G:4};
const VEH={bag:{n:'Veículos de bagagem',c:18000,up:300,d:'Levam malas e carga até o avião. Porte P usa 1, M usa 2, G usa 3.'},reb:{n:'Rebocadores',c:45000,up:700,d:'Empurram os portes M e G para fora do portão. Cada manobra ocupa um por 12 minutos. Porte P sai sozinho.'},tax:{n:'Táxis',c:15000,up:250,d:'Cada um faz até 28 corridas por dia.'}};
// ampliações no mesmo lugar
const UP={comb:{v:[0,120,240,400,600],c:[0,0,130000,190000,260000],u:'mil litros',n:'Ampliar tanque'},gar:{v:[0,180,240,300,360,420],c:[0,0,90000,100000,110000,120000],u:'vagas',n:'Subir um andar'}};
const FORM={R:'Retângulo',L:'Em L',T:'Em T',U:'Em U',H:'Em H',X:'Em cruz',O:'Redondo'};
const RXE={rx:{n:'Raio X convencional',c:45000,up:900,v:.8,cat:1,d:'Até 96 passageiros por hora com 2 seguranças.'},ct:{n:'Tomógrafo',c:160000,up:2200,v:1.4,cat:3,d:'Até 168 passageiros por hora com 2 seguranças.'}};
