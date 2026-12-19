(function(){
'use strict';
/* ======================= TIPOS ======================= */
var TYPES={brasa:'BRASA',mare:'MARÉ',folha:'FOLHA',raio:'RAIO',terra:'TERRA',luta:'LUTA',voo:'VOO',vento:'VENTO'};
var STRONG={brasa:['folha','voo'],mare:['brasa','terra'],folha:['mare','terra'],raio:['mare','voo'],terra:['brasa','raio'],luta:['terra','vento'],voo:['luta','folha'],vento:['brasa','voo']};
function eff(a,d){if((STRONG[a]||[]).indexOf(d)>=0)return 1.5;if((STRONG[d]||[]).indexOf(a)>=0)return .75;return 1}

/* ======================= BRASILDEX ======================= */
var SP={
 fagulha:{type:'brasa',role:'atacante',shape:'guara',bicho:'lobo-guará',names:['Fagulha','Labaredo','Guarapira'],b:'Mordida Quente',s:['Brasinha','Chama do Cerrado','Fúria do Guará'],st:[58,15,9,1.1],pal:['#ff7a2f','#c2410c','#ffb27a','#ffd23c','#5a1604']},
 gotim:{type:'mare',role:'curandeiro',shape:'boto',bicho:'gota que vira boto-cor-de-rosa',names:['Gotim','Ondilho','Botuaçu'],b:'Borrifo',s:['Onda Curativa','Canto do Rio','Maré do Boto'],st:[70,10,11,1],pal:['#4fa8ff','#1e5fb3','#a6d5ff','#ff9ec4','#0d2d5c']},
 brotinho:{type:'folha',role:'invocador',shape:'arvore',bicho:'broto que vira jequitibá',names:['Brotinho','Ramagem','Jequitibrão'],b:'Folhinha',s:['Semear','Raiz Viva','Floresta Ancestral'],st:[72,11,12,.95],pal:['#5fcf5a','#2c8a35','#a8f0a0','#8b5a2b','#0f3d16']},
 pintinha:{type:'luta',role:'assassino',shape:'onca',bicho:'onça-pintada',names:['Pintinha','Pintada','Onçaúna'],b:'Arranhão',s:['Bote Silencioso','Salto da Onça','Rugido Pantaneiro'],st:[56,16,8,1.35],pal:['#f2b33d','#b9761a','#ffe08a','#2a1a0a','#3d2508']},
 tatuzin:{type:'terra',role:'tanque',shape:'tatu',bicho:'tatu-canastra',names:['Tatuzin','Tatubola','Tatuzilla'],b:'Rolamento',s:['Casco Duro','Escavada','Garras Colossais'],st:[96,10,16,.8],pal:['#b08d6a','#6e5238','#e0c4a0','#f0ede0','#2e2115']},
 ararinha:{type:'voo',role:'atacante',shape:'arara',bicho:'arara-azul',names:['Ararinha','Araruna','Arazul Real'],b:'Bicada',s:['Rasante','Pena Cortante','Tempestade Azul'],st:[58,15,9,1.25],pal:['#2f6fe0','#1a3f8f','#7fb0ff','#ffd23c','#0b1d45']},
 tamandinho:{type:'luta',role:'lutador',shape:'tamandua',bicho:'tamanduá-bandeira',names:['Tamandinho','Tamanduque','Bandeirão'],b:'Língua Chicote',s:['Abraço Forte','Garra Bandeira','Golpe do Formigueiro'],st:[82,14,12,.9],pal:['#7a6a5a','#3e3228','#b8a894','#f4f0e6','#1c1612']},
 pirarinha:{type:'mare',role:'tanque',shape:'peixe',bicho:'pirarucu',names:['Pirarinha','Pirarucão','Pirarucu-Rei'],b:'Rabanada',s:['Escama Dura','Salto do Rio','Fúria Amazônica'],st:[86,13,13,.9],pal:['#5d7a6a','#2f4a3d','#9cb8a6','#e0392b','#13221b']},
 capivarinha:{type:'terra',role:'curandeiro',shape:'capivara',bicho:'capivara',names:['Capivarinha','Capivarão','Capivara Zen'],b:'Cabeçada',s:['Banho de Lama','Calma Total','Paz do Pantanal'],st:[84,10,12,.85],pal:['#a0704a','#64432a','#cfa27c','#7ad0ff','#2a1a0e']},
 tucanito:{type:'vento',role:'controle',shape:'tucano',bicho:'tucano',names:['Tucanito','Tucanvento','Tucanorama'],b:'Bico Leque',s:['Rajada','Ciclone Tropical','Furacão do Bico'],st:[62,13,10,1.15],pal:['#2a2a38','#0e0e16','#5a5a6c','#ff9a1f','#000000']},
 miquinho:{type:'brasa',role:'assassino',shape:'mico',bicho:'mico-leão-dourado',names:['Miquinho','Micoleão','Leão Solar'],b:'Tapa Rápido',s:['Juba Solar','Chama Dourada','Explosão do Sol'],st:[54,15,8,1.4],pal:['#ffa51f','#c96a00','#ffd27a','#ff4f1f','#4a2400']},
 harpinha:{type:'voo',role:'assassino',shape:'harpia',bicho:'harpia (gavião-real)',names:['Harpinha','Harpião','Harpia Real'],b:'Garras',s:['Mergulho','Asas de Aço','Caçada Real'],st:[60,17,9,1.3],pal:['#8a8a98','#3e3e4c','#d6d6e0','#f2c14e','#16161e']},
 sucurinha:{type:'folha',role:'controle',shape:'cobra',bicho:'sucuri',names:['Sucurinha','Sucurião','Sucuri Colossal'],b:'Bote',s:['Aperto','Constrição','Abraço Colossal'],st:[78,13,11,.95],pal:['#5a8a3a','#2e5220','#9cc47a','#1a1a10','#132410']},
 voltix:{type:'raio',role:'raio',shape:'coelho',bicho:'mascote do Raio (só nasce de vendas)',names:['Voltix','Raiozão','Infynox'],b:'Faísca',s:['Choque','Raio em Cadeia','Tempestade Infynix'],st:[66,15,10,1.15],pal:['#ff8a1f','#c24e00','#ffc06a','#5ff2ff','#4a1b00']}
};
var LEGACY={ticao:'tatuzin',bolhuxo:'pirarinha',picotin:'sucurinha'};
var ROLE_TXT={atacante:'Atacante',tanque:'Tanque',curandeiro:'Curandeiro',controle:'Controle',invocador:'Invocador',assassino:'Assassino',lutador:'Lutador',raio:'Raio'};
var HD={fagulha:['../brand/pets/hd/fagulha-0.webp'],gotim:['../brand/pets/hd/gotim-0.webp'],brotinho:['../brand/pets/hd/brotinho-0.webp']};

/* ======================= TOUR PELO BRASIL ======================= */
var REG=[
 {k:'guarulhos',n:'Guarulhos',uf:'SP',lv:[2,5],pool:['capivarinha','tatuzin','ararinha'],badge:['✈️','Insígnia Asa'],leader:{n:'Comandante Iara',team:[['ararinha',5],['capivarinha',6]]},
  intro:'Tudo começa em Guarulhos, cidade que leva o nome do povo indígena Guarus e onde fica o aeroporto mais movimentado do Brasil. Daqui decola o seu tour!',
  mis:{id:'nicho',t:'Defina seu nicho e sua promessa',d:'Escreva em uma frase o que você vende e para quem. Ex.: "Ensino mães a fazer bolos para vender em casa".',kind:'texto'}},
 {k:'saopaulo',n:'São Paulo',uf:'SP',lv:[4,7],pool:['miquinho','tatuzin','harpinha'],badge:['🏙️','Insígnia Paulista'],leader:{n:'Executiva Bia',team:[['miquinho',7],['tatuzin',7],['harpinha',6]]},
  intro:'Avenida Paulista, prédios até o céu e muito movimento. Aqui quem se organiza vende mais.',
  mis:{id:'produto',t:'Cadastre seu primeiro produto',d:'Crie o produto na Infynix (nome, preço e entrega).',kind:'check:produtos'}},
 {k:'rio',n:'Rio de Janeiro',uf:'RJ',lv:[6,9],pool:['miquinho','ararinha','tucanito'],badge:['🌴','Insígnia Maravilha'],leader:{n:'Surfista Léo',team:[['tucanito',9],['miquinho',9],['ararinha',8]]},
  intro:'Pão de Açúcar, mar e a Mata Atlântica, casa do mico-leão-dourado. Capricho na vitrine faz diferença!',
  mis:{id:'pagina',t:'Monte a página do produto',d:'Coloque capa e descrição de vitrine no seu produto.',kind:'check:com_capa'}},
 {k:'minas',n:'Minas Gerais',uf:'MG',lv:[8,11],pool:['tatuzin','tamandinho','capivarinha'],badge:['⛰️','Insígnia Serra'],leader:{n:'Mestra Dona Fia',team:[['tamandinho',11],['capivarinha',11],['tatuzin',10]]},
  intro:'Montanhas, cidades históricas e cheiro de pão de queijo. Hora de mostrar o seu produto em vídeo.',
  mis:{id:'video',t:'Grave um vídeo de venda',d:'Grave um vídeo curto (até 60 segundos) mostrando o seu produto e cole o link.',kind:'link'}},
 {k:'salvador',n:'Salvador',uf:'BA',lv:[10,13],pool:['tucanito','ararinha','pintinha'],badge:['🥁','Insígnia Pelourinho'],leader:{n:'Mestre Zé da Capoeira',team:[['pintinha',13],['tamandinho',13],['tucanito',12]]},
  intro:'Pelourinho colorido, Elevador Lacerda e muita energia. Agora o vídeo tem que rodar o Brasil.',
  mis:{id:'publicar',t:'Publique o vídeo nas redes',d:'Poste o vídeo no Instagram, TikTok ou YouTube e cole o link da publicação.',kind:'link'}},
 {k:'lencois',n:'Lençóis Maranhenses',uf:'MA',lv:[12,15],pool:['tucanito','pirarinha','sucurinha'],badge:['🏜️','Insígnia Duna'],leader:{n:'Guia Duna',team:[['sucurinha',15],['pirarinha',15],['tucanito',14]]},
  intro:'Dunas brancas e lagoas azuis até onde a vista alcança. Sozinho se anda rápido; com afiliados, se vai longe.',
  mis:{id:'afiliados',t:'Abra para afiliados',d:'Defina uma comissão de afiliado no seu produto.',kind:'check:com_afiliados'}},
 {k:'pantanal',n:'Pantanal',uf:'MT/MS',lv:[14,17],pool:['pintinha','capivarinha','sucurinha'],badge:['🐆','Insígnia Pantaneira'],leader:{n:'Peão Tião',team:[['pintinha',17],['capivarinha',17],['sucurinha',16],['tamandinho',16]]},
  intro:'A maior planície alagada do mundo, terra da onça e da capivara. Espalhe o seu link!',
  mis:{id:'divulgar',t:'Divulgue seu link em 3 lugares',d:'Compartilhe o link do produto em 3 lugares (grupo, story, bio…) e cole onde postou, um por linha.',kind:'link3'}},
 {k:'amazonia',n:'Amazônia',uf:'AM',lv:[16,19],pool:['pirarinha','harpinha','sucurinha','pintinha'],badge:['🌳','Insígnia Floresta'],leader:{n:'Guardiã do Rio',team:[['pirarinha',19],['harpinha',19],['sucurinha',18],['pintinha',18]]},
  intro:'O encontro das águas e a maior floresta tropical do planeta. Aqui só chega quem já vendeu ou treinou muito.',
  mis:{id:'venda',t:'Primeira venda (ou 30 vitórias)',d:'Faça sua primeira venda. Caminho lento: vença 30 batalhas.',kind:'venda'}},
 {k:'iguacu',n:'Cataratas do Iguaçu',uf:'PR',lv:[18,22],pool:['harpinha','ararinha','tatuzin','miquinho'],badge:['🌈','Insígnia Cataratas'],leader:{n:'Claude, guardião das Cataratas',team:[['tatuzin',22],['harpinha',22],['pirarinha',21],['miquinho',21]]},
  intro:'O grande final: as Cataratas do Iguaçu. Vença o guardião e complete o Tour pelo Brasil!',mis:null}
];
var RAR=[{k:'comum',n:'Comum',m:1},{k:'rara',n:'Rara',m:1.7},{k:'epica',n:'Épica',m:2.6},{k:'lendaria',n:'Lendária',m:4}];
var EQ={bone:{n:'Boné',ic:'🧢',stat:'atk',base:.03,lbl:'força'},jaqueta:{n:'Jaqueta',ic:'🧥',stat:'hp',base:.04,lbl:'vida'},luva:{n:'Luva',ic:'🧤',stat:'crit',base:.025,lbl:'crítico'},mochila:{n:'Mochila',ic:'🎒',stat:'xp',base:.06,lbl:'XP'}};
var EQN={bone:['Boné de Lona','Boné Turbo','Boné Neon','Coroa do Raio'],jaqueta:['Jaqueta Jeans','Corta-Vento','Jaqueta Holo','Armadura Infynix'],luva:['Luva de Treino','Luva Ágil','Luva de Faísca','Manopla do Raio'],mochila:['Mochila Escolar','Mochila de Trilha','Mochila Quântica','Mochila Infinita']};
var MILES=[{n:1,t:'Ovo do Voltix',f:function(){giveVoltix()}},{n:3,t:'Estágio 2 sem precisar de insígnias',f:function(){checkEvos()}},{n:5,t:'Baú raro',f:function(){chest(1)}},{n:10,t:'Voltix evolui',f:function(){voltixStage(1)}},{n:15,t:'Estágio final sem precisar de insígnias',f:function(){checkEvos()}},{n:25,t:'Baú épico',f:function(){chest(2)}},{n:50,t:'Voltix forma final',f:function(){voltixStage(2)}},{n:100,t:'Baú lendário',f:function(){chest(3)}}];
var HOUSE=['Lia Funis','Rafa Tráfego','Mestre do Copy','Duda Lançamento','Nando Afiliado','Bia Perpétuo','Teo Low Ticket','Gabi Criativos','Juca Checkout','Mila Webinar'];

/* ======================= PIXEL ART (perfil, voltado para a direita) ======================= */
var CACHE={};
function makeSprite(sp,stage){
  sp=LEGACY[sp]||sp;stage=stage||0;
  if(HD[sp]&&HD[sp][stage])return HD[sp][stage];
  var key=sp+stage;if(CACHE[key])return CACHE[key];
  var d=SP[sp],N=40,g=new Uint8Array(N*N);
  function set(x,y,v){x=Math.round(x);y=Math.round(y);if(x>=0&&x<N&&y>=0&&y<N)g[y*N+x]=v}
  function get(x,y){return(x<0||x>=N||y<0||y>=N)?0:g[y*N+x]}
  function E(cx,cy,rx,ry,v){rx=Math.max(.6,rx);ry=Math.max(.6,ry);for(var y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(var x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){var dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1)set(x,y,v)}}
  function T(a,b,c,v){var mnx=Math.min(a[0],b[0],c[0]),mxx=Math.max(a[0],b[0],c[0]),mny=Math.min(a[1],b[1],c[1]),mxy=Math.max(a[1],b[1],c[1]);for(var y=Math.floor(mny);y<=mxy;y++)for(var x=Math.floor(mnx);x<=mxx;x++){var P=[x+.5,y+.5],s=function(p,q,r){return(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1])},d1=s(P,a,b),d2=s(P,b,c),d3=s(P,c,a);if(!(((d1<0)||(d2<0)||(d3<0))&&((d1>0)||(d2>0)||(d3>0))))set(x,y,v)}}
  function R(x,y,w,h,v){for(var j=0;j<h;j++)for(var i=0;i<w;i++)set(x+i,y+j,v)}
  function L(x0,y0,x1,y1,w,v){var n=Math.ceil(Math.hypot(x1-x0,y1-y0))*2+1;for(var i=0;i<=n;i++){var t=i/n;E(x0+(x1-x0)*t,y0+(y1-y0)*t,w,w,v)}}
  function eye(x,y,big){x=Math.round(x);y=Math.round(y);set(x,y,6);set(x+1,y,6);set(x,y+1,6);set(x+1,y+1,6);if(big){set(x,y-1,6);set(x+1,y-1,6)}set(x+1,y,5)}
  var s=[.68,.84,1][stage],B=1,A=3,LI=7,X=4,G=38;
  switch(d.shape){
  case 'guara':{var bx=16,by=G-13*s;E(bx,by,9*s,5*s,B);L(bx-6*s,by+3*s,bx-7*s,G,1.5*s,2);L(bx+5*s,by+3*s,bx+6*s,G,1.5*s,2);L(bx-2*s,by+4*s,bx-3*s,G,1.3*s,B);L(bx+2*s,by+4*s,bx+3*s,G,1.3*s,B);
    E(bx+9*s,by-6*s,5*s,4.5*s,B);T([bx+12*s,by-8*s],[bx+19*s,by-5*s],[bx+12*s,by-3*s],B);set(bx+19*s,by-5*s,6);
    T([bx+5*s,by-9*s],[bx+9*s,by-10*s],[bx+6*s,by-19*s-stage],B);T([bx+10*s,by-9*s],[bx+13*s,by-9*s],[bx+11*s,by-18*s-stage],B);T([bx+6*s,by-10*s],[bx+8*s,by-10*s],[bx+6.6*s,by-15*s],A);
    E(bx+3*s,by-4*s,4.5*s,4*s,6);E(bx+3*s,by-4*s,3.5*s,3*s,2);
    T([bx-8*s,by-2*s],[bx-17*s,by-7*s-stage*2],[bx-9*s,by+2*s],A);E(bx-15*s,by-6*s-stage*2,2.5*s,2.5*s,X);
    E(bx+6*s,by+1*s,4*s,2.5*s,LI);eye(bx+10*s,by-7*s);if(stage===2){T([bx-4*s,by-5*s],[bx+2*s,by-14*s],[bx+4*s,by-4*s],A);T([bx-9*s,by-4*s],[bx-5*s,by-13*s],[bx-3*s,by-4*s],X)}break}
  case 'boto':{var sc=[.62,.84,1][stage];E(18,G-11*sc,14*sc,6.5*sc,B);E(30*sc+3,G-14*sc,6*sc,4.5*sc,B);T([33*sc+5,G-15*sc],[40,G-13*sc],[33*sc+5,G-11*sc],B);T([5,G-15*sc],[1,G-26*sc],[11,G-13*sc],B);T([5,G-8*sc],[1,G-1],[11,G-10*sc],B);
    T([15,G-16*sc],[21,G-26*sc],[24,G-16*sc],A);E(18,G-7*sc,10*sc,2.8*sc,LI);eye(30*sc+4,G-16*sc);if(stage===2){E(22,G-12,3,2,A);E(12,G-13,2,1.5,A)}break}
  case 'arvore':{if(stage===0){E(20,G-10,10,9,B)}else{var ts=stage===2?1:.8;R(Math.round(20-4*ts),Math.round(G-20*ts),Math.round(8*ts),Math.round(20*ts),2);E(20,G-1,10*ts,2,2);E(20,G-25*ts,15*ts,10*ts,B);E(10,G-27*ts,6*ts,5*ts,A);E(30,G-27*ts,6*ts,5*ts,A);E(20,G-33*ts,7*ts,5*ts,LI);eye(16,G-13*ts,1);eye(23,G-13*ts,1);R(18,Math.round(G-9*ts),4,1,6);L(14,G-10*ts,6,G-17*ts,1.3,2);L(26,G-10*ts,34,G-17*ts,1.3,2)}break}
  case 'onca':{var ox=16,oy=G-11*s;E(ox,oy,10*s,5*s,B);E(ox+10*s,oy-4*s,5.5*s,5*s,B);E(ox+15*s,oy-3*s,2.5*s,2*s,LI);set(ox+17*s,oy-4*s,6);E(ox+7*s,oy-9*s,2*s,2*s,B);E(ox+12*s,oy-9*s,2*s,2*s,B);
    L(ox-7*s,oy+2*s,ox-11*s,G,1.8*s,B);L(ox+7*s,oy+2*s,ox+12*s,G,1.8*s,B);L(ox-3*s,oy+3*s,ox-2*s,G,1.5*s,2);L(ox+3*s,oy+3*s,ox+5*s,G,1.5*s,2);L(ox-9*s,oy-1*s,ox-17*s,oy-9*s-stage*2,1.4*s,B);
    [[-5,-2],[-1,-3],[3,-2],[-3,1],[1,0],[5,1],[-7,0],[8,-6],[11,-7],[-12,-4]].forEach(function(p){E(ox+p[0]*s,oy+p[1]*s,1.1*s,1.1*s,A)});
    E(ox+2*s,oy+2*s,6*s,1.8*s,LI);eye(ox+11*s,oy-6*s);if(stage>=1){T([ox+14*s,oy-1*s],[ox+18*s,oy+1*s],[ox+15*s,oy+1*s],5)}if(stage===2){[0,1,2].forEach(function(i){set(ox+12*s+i+1,G-1,5);set(ox-11*s+i+1,G-1,5)})}break}
  case 'tatu':{var tx=18,ty=G-9*s-stage*2;E(tx,ty,11*s+stage,8*s+stage,B);for(var b=-3;b<=3;b++)L(tx+b*3*s,ty-8*s,tx+b*3.2*s,ty+6*s,.6,2);
    E(tx+11*s,ty+2*s,4*s,3.5*s,LI);T([tx+13*s,ty+1*s],[tx+18*s,ty+3*s],[tx+13*s,ty+5*s],LI);set(tx+18*s,ty+3*s,6);E(tx+9*s,ty-2*s,1.6*s,2.5*s,LI);
    E(tx-8*s,ty+7*s,2.5*s,2.5*s,LI);E(tx+6*s,ty+7*s,2.5*s,2.5*s,LI);L(tx-11*s,ty+3*s,tx-17*s,ty+6*s,1.2*s,B);eye(tx+12*s,ty);
    if(stage>=1){for(var c2=0;c2<3;c2++)L(tx+7*s+c2*1.6,ty+8*s,tx+9*s+c2*2,G,.6,X)}
    if(stage===2){for(var c3=0;c3<3;c3++)L(tx+12+c3*2,ty+5,tx+17+c3*2.6,G-1,.8,X);for(var k=-2;k<=2;k++)T([tx+k*4-1.5,ty-10],[tx+k*4+1.5,ty-10],[tx+k*4,ty-16],A)}break}
  case 'arara':{var ax=16,ay=G-14*s;E(ax,ay,6*s,8*s,B);E(ax+3*s,ay-9*s,4.5*s,4.5*s,B);E(ax+5*s,ay-9*s,2.2*s,2.6*s,X);T([ax+6*s,ay-11*s],[ax+11*s,ay-7*s],[ax+6*s,ay-5*s],6);
    T([ax-3*s,ay+5*s],[ax+1*s,ay+6*s],[ax-11*s,G],B);T([ax-2*s,ay+7*s],[ax,ay+7*s],[ax-7*s,G],A);T([ax-4*s,ay-5*s],[ax+2*s,ay-3*s],[ax-14*s-stage*3,ay+2*s],2);
    if(stage>=1)T([ax-4*s,ay-6*s],[ax+2*s,ay-5*s],[ax-12*s,ay-15*s-stage*2],B);R(Math.round(ax+1),G-3,1,3,6);R(Math.round(ax+3),G-3,1,3,6);eye(ax+4*s,ay-10*s);if(stage===2){T([ax+1*s,ay-13*s],[ax+3*s,ay-19*s],[ax+5*s,ay-13*s],A)}break}
  case 'tamandua':{var mx=16,my=G-12*s;E(mx,my,10*s,6.5*s,B);L(mx+8*s,my-1*s,mx+20*s,my+1*s,1.6*s,B);set(mx+20*s,my+1*s,6);eye(mx+11*s,my-2*s);L(mx+3*s,my-6*s,mx-6*s,my+5*s,1.8*s,X);L(mx+4*s,my-5*s,mx-5*s,my+6*s,.8,6);
    E(mx-11*s,my-3*s-stage,6*s,7*s+stage,2);for(var f=0;f<6;f++)L(mx-11*s,my-3*s,mx-17*s+f*1.6,my-11*s-stage*2,.6,2);L(mx-5*s,my+4*s,mx-6*s,G,2*s,B);L(mx+6*s,my+4*s,mx+7*s,G,2*s,B);
    var cl=stage+2;for(var q=0;q<cl;q++)L(mx+7*s+q*1.2,G-1,mx+9*s+q*1.5,G-4-stage*2,.7,X);if(stage===2){L(mx+5*s,my+1*s,mx+12*s,my-8*s,1.8*s,B);for(var q2=0;q2<3;q2++)L(mx+12*s,my-8*s,mx+15*s+q2,my-13*s+q2*2,.7,X)}break}
  case 'peixe':{var p0=4,py=G-10*s-stage*3,len=31*s+stage*2;E(p0+len/2,py,len/2,5*s+stage,B);T([p0+len-2,py-3*s],[p0+len+4*s,py],[p0+len-2,py+3*s],B);T([p0+2,py],[p0-3,py-7*s],[p0-3,py+7*s],X);
    for(var k2=0;k2<5;k2++)E(p0+5*s+k2*3*s,py+1*s,1.2*s,1.2*s,X);E(p0+len/2,py+3*s,len/2.4,1.5*s,LI);T([p0+len/2-4,py-4*s],[p0+len/2+3,py-4*s],[p0+len/2-2,py-9*s-stage],2);eye(p0+len-5*s,py-2*s);
    if(stage===2){for(var k3=0;k3<4;k3++)T([p0+8+k3*5,py-5],[p0+11+k3*5,py-5],[p0+9+k3*5,py-10],A);R(Math.round(p0+len-3),Math.round(py+2),3,1,5)}break}
  case 'capivara':{var cx=17,cy=G-10*s;E(cx,cy,11*s,7*s,B);E(cx+10*s,cy-4*s,5.5*s,5*s,B);R(Math.round(cx+12*s),Math.round(cy-4*s),Math.round(4*s),Math.round(4*s),B);set(cx+16*s,cy-3*s,6);E(cx+7*s,cy-9*s,1.5*s,1.5*s,2);eye(cx+10*s,cy-6*s);
    L(cx-7*s,cy+4*s,cx-7*s,G,1.6*s,2);L(cx+6*s,cy+4*s,cx+6*s,G,1.6*s,2);E(cx,cy+3*s,8*s,2*s,LI);if(stage>=1){E(cx+1*s,cy-9*s,3*s,2*s,X);T([cx-1*s,cy-10*s],[cx+3*s,cy-10*s],[cx+1*s,cy-14*s],X)}if(stage===2){E(cx,cy-13*s,6*s,1.4*s,A);E(cx-9*s,cy-11*s,1.5,1.5,X);E(cx+5*s,cy-15*s,1.2,1.2,X)}break}
  case 'tucano':{var ux=14,uy=G-14*s;E(ux,uy,6*s,8.5*s,B);E(ux+1*s,uy-2*s,3.5*s,3.5*s,5);E(ux+2*s,uy-9*s,4.5*s,4*s,B);T([ux+5*s,uy-12*s],[ux+20*s+stage*2,uy-9*s],[ux+5*s,uy-6*s],X);L(ux+6*s,uy-9*s,ux+18*s,uy-8*s,.5,A);set(ux+20*s+stage*2,uy-9*s,6);
    T([ux-4*s,uy-3*s],[ux+2*s,uy],[ux-12*s,uy+6*s],2);T([ux-3*s,uy+6*s],[ux+1*s,uy+7*s],[ux-7*s,G],B);E(ux+3*s,uy-10*s,2*s,2*s,'');eye(ux+3*s,uy-10*s);
    if(stage>=1)T([ux-4*s,uy-5*s],[ux,uy-4*s],[ux-11*s,uy-15*s],2);if(stage===2){for(var w2=0;w2<3;w2++)L(ux-13-w2*2,uy+4-w2*4,ux-19,uy-w2*5,.5,LI)}break}
  case 'mico':{var kx=17,ky=G-12*s;E(kx,ky,5*s,7*s,B);L(kx-3*s,ky+3*s,kx-15*s,ky-7*s-stage*2,1.1*s,B);L(kx+3*s,ky+3*s,kx+4*s,G,1.3*s,B);L(kx-2*s,ky+4*s,kx-3*s,G,1.3*s,B);L(kx+3*s,ky-1*s,kx+10*s,ky+2*s,1.1*s,B);
    if(stage>=1){for(var r=0;r<9;r++){var an=r/9*Math.PI*2;T([kx+3*s,ky-7*s],[kx+3*s+Math.cos(an)*(9+stage*3)*s,ky-7*s+Math.sin(an)*(9+stage*3)*s],[kx+3*s+Math.cos(an+.3)*7*s,ky-7*s+Math.sin(an+.3)*7*s],X)}}
    E(kx+3*s,ky-7*s,7*s,7*s,A);E(kx+4*s,ky-7*s,4*s,4*s,2);E(kx+6*s,ky-6*s,2*s,2*s,LI);eye(kx+5*s,ky-8*s);break}
  case 'harpia':{var hx=17,hy=G-14*s;E(hx,hy,6*s,8*s,LI);E(hx,hy-3*s,6*s,4*s,B);E(hx+2*s,hy-9*s,4.5*s,4*s,LI);T([hx-1*s,hy-12*s],[hx+1*s,hy-12*s],[hx-4*s,hy-19*s],2);T([hx+2*s,hy-12*s],[hx+4*s,hy-12*s],[hx+1*s,hy-20*s],2);
    T([hx+5*s,hy-10*s],[hx+9*s,hy-8*s],[hx+5*s,hy-6*s],6);eye(hx+3*s,hy-10*s);T([hx-5*s,hy-6*s],[hx+3*s,hy-3*s],[hx-17*s-stage*3,hy+2*s],2);if(stage>=1)T([hx-4*s,hy-7*s],[hx+3*s,hy-6*s],[hx-15*s-stage*2,hy-17*s-stage*2],B);
    L(hx-2*s,hy+6*s,hx-3*s,G-1,1,X);L(hx+3*s,hy+6*s,hx+4*s,G-1,1,X);R(Math.round(hx-5),G-1,4,1,6);R(Math.round(hx+3),G-1,4,1,6);if(stage===2)T([hx-5*s,hy-6*s],[hx-9*s,hy-13*s],[hx-2*s,hy-8*s],X);break}
  case 'cobra':{var zx=19,zy=G-5,loops=[[zx-6,zy,9*s,4.5*s],[zx+2,zy-6*s,8*s,4*s]];if(stage===2)loops.push([zx-2,zy-12*s,7*s,3.5*s]);loops.forEach(function(l){E(l[0],l[1],l[2],l[3],B);E(l[0],l[1]+1,l[2]*.7,l[3]*.45,LI)});
    var hdy=zy-(stage===2?18:stage===1?13:10)*s;L(zx+4,zy-6*s,zx+9,hdy+2,1.8*s,B);E(zx+11,hdy,4.5*s,3*s,B);T([zx+14,hdy-1],[zx+18,hdy+1],[zx+14,hdy+2],B);for(var p2=0;p2<6;p2++)E(zx-12+p2*4,zy-1-(p2%2)*2,1,1,A);eye(zx+11,hdy-1);if(stage>=1){set(zx+18,hdy+1,X);set(zx+19,hdy+2,X)}break}
  default:{var vx=19,vy=G-9*s;E(vx,vy,7.5*s,7*s,B);E(vx,vy-9*s,6.5*s,5.8*s,B);T([vx-4.5*s,vy-12*s],[vx-1.5*s,vy-13*s],[vx-5*s,vy-22*s-stage],B);T([vx+1.5*s,vy-13*s],[vx+4.5*s,vy-12*s],[vx+5*s,vy-22*s-stage],B);
    T([vx-4.2*s,vy-14*s],[vx-2.5*s,vy-14*s],[vx-4.6*s,vy-20*s-stage],A);T([vx+2.5*s,vy-14*s],[vx+4.2*s,vy-14*s],[vx+4.6*s,vy-20*s-stage],A);E(vx,vy+1*s,4*s,4*s,LI);T([vx-1,vy-1*s],[vx+3,vy-1*s],[vx-2,vy+5*s],A);
    set(vx-3*s,vy-9*s,A);set(vx-3*s+1,vy-9*s,A);set(vx+3*s,vy-9*s,A);set(vx+3*s-1,vy-9*s,A);if(stage>=1){T([vx-7*s,vy-3*s],[vx-14*s,vy-10*s],[vx-9*s,vy-1*s],A);T([vx+7*s,vy-3*s],[vx+14*s,vy-10*s],[vx+9*s,vy-1*s],A)}if(stage===2)E(vx,vy-16*s,2*s,1.5*s,A)}
  }
  var out=g.slice();
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){var v=g[y*N+x];if(v===0){if(get(x+1,y)||get(x-1,y)||get(x,y+1)||get(x,y-1))out[y*N+x]=9}else if(v===B){if(!get(x+1,y+1)||!get(x,y+2))out[y*N+x]=2;else if(!get(x-1,y-1)||!get(x,y-2))out[y*N+x]=8}}
  var cols={1:d.pal[0],2:d.pal[1],8:d.pal[2],3:d.pal[3],4:d.pal[3],5:'#ffffff',6:'#14141f',7:d.pal[2],9:d.pal[4]};
  var c=document.createElement('canvas');c.width=N;c.height=N;var x2=c.getContext('2d');
  for(var i=0;i<N*N;i++){var vv=out[i];if(!vv||!cols[vv])continue;x2.fillStyle=cols[vv];x2.fillRect(i%N,Math.floor(i/N),1,1)}
  return CACHE[key]=c.toDataURL();
}
function drawTrainer(cv,st){
  var x=cv.getContext('2d');x.clearRect(0,0,32,32);var eq=st.eq,rc={comum:'#9aa0b5',rara:'#4fa8ff',epica:'#c06cff',lendaria:'#ff5a1f'};
  function R(a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
  if(eq.mochila)R(9,14,14,10,rc[eq.mochila.r]);
  R(11,22,4,7,'#2b2b40');R(17,22,4,7,'#2b2b40');R(10,29,6,2,'#14141f');R(16,29,6,2,'#14141f');
  var jc=eq.jaqueta?rc[eq.jaqueta.r]:'#2f8f4a';R(10,14,12,9,jc);R(8,15,3,7,jc);R(21,15,3,7,jc);R(15,14,2,9,'#ffd23c');
  var lc=eq.luva?rc[eq.luva.r]:'#d9a37a';R(8,22,3,2,lc);R(21,22,3,2,lc);
  R(11,5,10,9,'#d9a37a');R(12,9,2,2,'#14141f');R(18,9,2,2,'#14141f');R(14,12,4,1,'#9a4a3a');
  R(10,4,12,3,'#2a1a10');R(10,5,2,5,'#2a1a10');R(20,5,2,5,'#2a1a10');
  if(eq.bone){var bc=rc[eq.bone.r];R(10,2,12,4,bc);R(18,5,7,2,bc)}
  var d=x.getImageData(0,0,32,32),p=d.data,o=new Uint8ClampedArray(p);
  for(var yy=0;yy<32;yy++)for(var xx=0;xx<32;xx++){var i=(yy*32+xx)*4;if(p[i+3]===0&&[[1,0],[-1,0],[0,1],[0,-1]].some(function(v){var X=xx+v[0],Y=yy+v[1];return X>=0&&X<32&&Y>=0&&Y<32&&p[(Y*32+X)*4+3]>0})){o[i]=20;o[i+1]=20;o[i+2]=32;o[i+3]=255}}
  d.data.set(o);x.putImageData(d,0,0);
}

/* ======================= CENÁRIOS ======================= */
function scene(cv,t,plat){
  var x=cv.getContext('2d'),W=320,H=200;x.imageSmoothingEnabled=false;x.clearRect(0,0,W,H);
  function sky(a,b){var g=x.createLinearGradient(0,0,0,H*.6);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)}
  function R(a,b,w,h,c){x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
  function hills(y,c,amp,f,ph){x.fillStyle=c;x.beginPath();x.moveTo(0,H);for(var i=0;i<=W;i+=4)x.lineTo(i,y-Math.abs(Math.sin(i/f+ph))*amp);x.lineTo(W,H);x.fill()}
  function cloud(cx,cy,s){x.fillStyle='rgba(255,255,255,.92)';[[0,0,10],[9,-4,8],[18,0,9],[8,3,9]].forEach(function(c){x.beginPath();x.arc(cx+c[0]*s,cy+c[1]*s,c[2]*s,0,7);x.fill()})}
  function ground(c1,c2){R(0,H*.58,W,H*.42,c1);for(var i=0;i<60;i++)R((i*53)%W,H*.6+((i*37)%80),5,2,c2)}
  if(t==='guarulhos'){sky('#5fb8ff','#d6f0ff');cloud(40,30,1);cloud(230,22,.8);R(0,H*.46,W,H*.14,'#8fa0b0');for(var i=0;i<W;i+=26)R(i,H*.52,14,2,'#fff');
    R(250,40,10,60,'#cfd6de');R(244,32,22,12,'#5a6b7a');R(246,34,18,6,'#8fd8ff');R(20,62,110,30,'#b8c4d0');R(20,58,110,6,'#7a8a9a');for(var j=0;j<6;j++)R(28+j*17,70,10,14,'#4a90c8');
    x.fillStyle='#fff';x.beginPath();x.moveTo(150,40);x.lineTo(196,32);x.lineTo(200,36);x.lineTo(154,46);x.fill();R(170,26,6,16,'#fff');R(160,40,20,3,'#e0e6ee');R(194,32,6,4,'#ff5a1f');
    x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.beginPath();x.moveTo(60,58);x.lineTo(150,44);x.stroke();ground('#6cbf5a','rgba(0,0,0,.08)')}
  else if(t==='saopaulo'){sky('#ff9a6a','#ffe0b8');for(var b=0;b<16;b++){var bw=14+(b*7)%12,bh=40+(b*29)%60;R(b*21,H*.58-bh,bw,bh,b%2?'#4a4a68':'#5a5a7a');for(var w=0;w<bh-8;w+=7)for(var c=3;c<bw-3;c+=5)if((b+w+c)%3)R(b*21+c,H*.58-bh+4+w,2,3,'#ffd27a')}
    R(150,H*.58-110,3,60,'#333');R(149,H*.58-114,5,4,'#ff3b3b');ground('#7a8a6a','rgba(0,0,0,.1)')}
  else if(t==='rio'){sky('#4fb0ff','#cdeeff');cloud(60,24,.9);x.fillStyle='#3f7a4a';x.beginPath();x.moveTo(170,H*.58);x.quadraticCurveTo(205,30,240,H*.58);x.fill();x.beginPath();x.moveTo(120,H*.58);x.quadraticCurveTo(140,70,165,H*.58);x.fill();
    x.fillStyle='#2f6a3a';x.beginPath();x.moveTo(20,H*.58);x.quadraticCurveTo(60,20,110,H*.58);x.fill();R(62,22,2,14,'#f0f0f0');R(56,26,14,2,'#f0f0f0');R(0,H*.52,W,12,'#2f8fd0');for(var i2=0;i2<W;i2+=12)R(i2,H*.52,6,2,'#bfe8ff');ground('#f0d89a','rgba(0,0,0,.06)')}
  else if(t==='minas'){sky('#8fd0ff','#e8f6ff');hills(H*.42,'#5c9a5a',30,40,1);hills(H*.5,'#4a8a4a',22,30,2);R(140,58,46,40,'#f4f0e6');R(140,44,12,20,'#f4f0e6');R(174,44,12,20,'#f4f0e6');
    x.fillStyle='#4a5a8a';x.beginPath();x.moveTo(139,44);x.lineTo(146,34);x.lineTo(153,44);x.fill();x.beginPath();x.moveTo(173,44);x.lineTo(180,34);x.lineTo(187,44);x.fill();R(158,74,10,24,'#7a4a2a');R(144,50,4,6,'#4a5a8a');R(178,50,4,6,'#4a5a8a');ground('#74b85a','rgba(0,0,0,.08)')}
  else if(t==='salvador'){sky('#3fb4ff','#d8f4ff');R(0,H*.42,W,H*.2,'#2a8fd8');var cs=['#ffcf3f','#3fd0a0','#ff6a8a','#7f6aff','#ff9a3f','#3fa0ff'];for(var h=0;h<9;h++){R(150+h*19,H*.58-38-(h%3)*6,18,38+(h%3)*6,cs[h%6]);R(154+h*19,H*.58-26-(h%3)*6,5,7,'#fff');R(156+h*19,H*.58-12,5,12,'#7a4a2a')}
    R(100,30,16,70,'#e8e0d0');R(96,24,24,10,'#c8c0b0');ground('#e0c88a','rgba(0,0,0,.06)')}
  else if(t==='lencois'){sky('#3fa8ff','#d0f0ff');x.fillStyle='#fff8ec';x.beginPath();x.moveTo(0,H);for(var i3=0;i3<=W;i3+=4)x.lineTo(i3,H*.48-Math.sin(i3/34)*14);x.lineTo(W,H);x.fill();
    x.fillStyle='#2fc0e8';x.beginPath();x.ellipse(70,H*.56,40,6,0,0,7);x.fill();x.beginPath();x.ellipse(250,H*.6,30,5,0,0,7);x.fill();ground('#f4ead2','rgba(0,0,0,.04)')}
  else if(t==='pantanal'){sky('#ff8a4a','#ffd29a');x.fillStyle='rgba(255,220,120,.9)';x.beginPath();x.arc(250,60,22,0,7);x.fill();R(0,H*.5,W,H*.1,'#5a9ab0');
    for(var p=0;p<5;p++){R(30+p*64,H*.5-36,3,36,'#3a2a1a');x.fillStyle='#2f5a2a';x.beginPath();x.arc(31+p*64,H*.5-38,12,0,7);x.fill()}x.fillStyle='#222';[[120,40],[140,32],[160,44]].forEach(function(q){x.fillRect(q[0],q[1],8,2);x.fillRect(q[0]+3,q[1]-2,2,2)});ground('#6a9a4a','rgba(0,0,0,.08)')}
  else if(t==='amazonia'){sky('#7fc8a0','#d8f0d0');for(var l=0;l<3;l++)hills(H*.3+l*14,['#1f5a2a','#2a7a3a','#3a9a4a'][l],16,8+l*3,l);R(0,H*.5,W/2,H*.1,'#2a1a10');R(W/2,H*.5,W/2,H*.1,'#c0a060');R(150,H*.5,20,H*.1,'#7a5a30');ground('#3f8a3a','rgba(0,0,0,.1)')}
  else if(t==='iguacu'){sky('#5fb8ff','#e0f4ff');hills(H*.3,'#2f7a3a',10,20,0);R(0,H*.3,W,H*.22,'#3a8a4a');for(var f=0;f<8;f++)R(20+f*38,H*.3,22,H*.24,'#e8f6ff');
    x.fillStyle='rgba(255,255,255,.55)';for(var m=0;m<14;m++){x.beginPath();x.arc(20+m*22,H*.54,10,0,7);x.fill()}['#ff4a4a','#ffa64a','#ffe14a','#5ad05a','#4aa8ff'].forEach(function(c2,i4){x.strokeStyle=c2;x.lineWidth=3;x.beginPath();x.arc(160,140,110-i4*4,Math.PI*1.1,Math.PI*1.9);x.stroke()});ground('#5aa84a','rgba(0,0,0,.08)')}
  else{sky('#1f1840','#5a3a8a');for(var s=0;s<4;s++){R(30+s*80,20,4,60,'#888');x.fillStyle='rgba(255,240,180,.9)';x.beginPath();x.arc(32+s*80,20,7,0,7);x.fill()}
    R(0,H*.44,W,H*.16,'#2a2050');for(var cr=0;cr<W;cr+=6)R(cr,H*.46+(cr%12?0:2),3,3,['#ff5a1f','#4fa8ff','#ffc93c','#3ddc97'][cr/6%4]);ground('#3a8a3a','rgba(255,255,255,.08)')}
  if(plat){var pc=t==='lencois'?['#e8dcc0','#fff4dc']:t==='saopaulo'?['#9a9a9a','#c0c0c0']:t==='arena'?['#2f6a2f','#4a8a4a']:['#a8d98a','#c9ecae'];
    [[232,106,66,14],[86,186,92,17]].forEach(function(q){x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(q[0],q[1]+3,q[2],q[3],0,0,7);x.fill();x.fillStyle=pc[0];x.beginPath();x.ellipse(q[0],q[1],q[2],q[3],0,0,7);x.fill();x.fillStyle=pc[1];x.beginPath();x.ellipse(q[0],q[1]-2,q[2]*.82,q[3]*.55,0,0,7);x.fill()})}
}

/* ======================= ESTADO ======================= */
var sb=null,user=null,realSales=null,proChk=null;
try{sb=supabase.createClient('https://onsbuazkqfehkudhladt.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uc2J1YXprcWZlaGt1ZGhsYWR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNTI5OTgsImV4cCI6MjA5MzkyODk5OH0.ZypL6LHbPC_z971EDCTh6pVoA7g4qM6hWSWfWVO9a-M')}catch(e){}
var S;
function today(dd){var d=dd||new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function fresh(){return{v:2,tLv:1,tEn:0,tro:0,coins:50,eq:{},pets:[],team:[],sales:0,salesTimes:[],milesDone:[],prog:{r:0,s:0},badges:[],missions:{},wins:0,fol:8,folT:Date.now(),house:null,starter:false,daily:{d:today(),wins:0,caps:0,arena:0,got:{}},streak:{last:'',n:0},log:[]}}
function k(v){return 'arena_v'+v+'_'+(user?user.id:'demo')}
function load(){
  try{S=JSON.parse(localStorage.getItem(k(2)))}catch(e){S=null}
  if(!S){var old=null;try{old=JSON.parse(localStorage.getItem(k(1)))}catch(e){}S=fresh();
    if(old){['tLv','tEn','tro','eq','sales','salesTimes','milesDone','starter'].forEach(function(f){if(old[f]!=null)S[f]=old[f]});S.pets=(old.pets||[]).map(function(p){var sp=LEGACY[p.sp]||p.sp;return{id:p.id,sp:sp,lv:p.lv,xp:p.xp||0,st:sp==='voltix'?(p.vst||0):0}});S.team=(old.team||[]).filter(function(id){return S.pets.some(function(p){return p.id===id})})}}
  var f2=fresh();Object.keys(f2).forEach(function(kk){if(S[kk]==null)S[kk]=f2[kk]});
  if(S.daily.d!==today())S.daily={d:today(),wins:0,caps:0,arena:0,got:{}};
}
function save(){try{localStorage.setItem(k(2),JSON.stringify(S))}catch(e){}}
function tNeed(l){return 60*l}
function pNeed(l){return 15+l*12}
function teamCap(){return S.tLv>=8?4:S.tLv>=3?3:2}
function bonus(stat){var b=0;Object.keys(S.eq).forEach(function(k2){var it=S.eq[k2];if(EQ[k2].stat===stat)b+=EQ[k2].base*RAR.find(function(r){return r.k===it.r}).m});return b}
function raioOn(){if(user&&realSales)return realSales.vendas_24h>=3;var n=Date.now();return S.salesTimes.filter(function(t){return n-t<864e5}).length>=3}
function petName(p){return SP[p.sp].names[p.st||0]}
function myPets(){return S.team.map(function(id){return S.pets.find(function(p){return p.id===id})}).filter(Boolean)}

/* ======================= EVOLUÇÃO ======================= */
function evoReq(p){var st=p.st||0;if(p.sp==='voltix')return st<2?'Evolui com '+(st?50:10)+' vendas':'Forma final';if(st>=2)return 'Forma final';var lv=st?16:8,bd=st?6:2,sl=st?15:3;return 'Evolui: nv. '+lv+' + '+bd+' insígnias (ou '+sl+' vendas)'}
function canEvolve(p){if(p.sp==='voltix')return false;var st=p.st||0;if(st>=2)return false;var lv=st?16:8,bd=st?6:2,sl=st?15:3;return p.lv>=lv&&(S.badges.length>=bd||S.sales>=sl)}
var evoQueue=[];
function checkEvos(){S.pets.forEach(function(p){while(canEvolve(p)){var from=petName(p);p.st=(p.st||0)+1;evoQueue.push([p,from])}});save();if(evoQueue.length&&!document.getElementById('modal').classList.contains('on'))showEvo()}
function showEvo(){var e=evoQueue.shift();if(!e)return;showModal('<h3>O QUÊ? '+e[1].toUpperCase()+' ESTÁ EVOLUINDO!</h3><div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0"><img class="px" src="'+makeSprite(e[0].sp,e[0].st-1)+'" style="width:96px;height:96px;object-fit:contain;filter:brightness(0) invert(1) drop-shadow(0 0 8px #fff)"><b class="px-t">→</b><img class="px" src="'+makeSprite(e[0].sp,e[0].st)+'" style="width:130px;height:130px;object-fit:contain"></div><p style="font-size:15px;text-align:center">'+e[1]+' evoluiu para <b>'+petName(e[0])+'</b>!</p><div style="text-align:center;margin-top:12px"><button class="btn" id="evoOk">INCRÍVEL!</button></div>');document.getElementById('evoOk').onclick=function(){hideModal();render();if(evoQueue.length)setTimeout(showEvo,300)}}
function addPetXP(p,n){n=Math.round(n*(1+bonus('xp')));p.xp+=n;while(p.xp>=pNeed(p.lv)){p.xp-=pNeed(p.lv);p.lv++}}
function addTrainerEnergy(n){S.tEn+=n;while(S.tEn>=tNeed(S.tLv)){S.tEn-=tNeed(S.tLv);S.tLv++;chest(null,true);toast('TREINADOR NÍVEL '+S.tLv+'!')}}
function chest(minR,auto){
  var lv=S.tLv,roll=Math.random(),r=0,pL=Math.min(.02+.008*lv,.12),pE=Math.min(.08+.02*lv,.3);if(roll<pL)r=3;else if(roll<pL+pE)r=2;else if(roll<pL+pE+.32)r=1;if(minR!=null)r=Math.max(r,minR);
  var slots=Object.keys(EQ),sl=slots[Math.floor(Math.random()*4)],it={s:sl,r:RAR[r].k,n:EQN[sl][r]},cur=S.eq[sl],better=!cur||RAR.findIndex(function(x){return x.k===cur.r})<r;if(better)S.eq[sl]=it;else S.coins+=20*(r+1);
  save();setTimeout(function(){showModal('<h3>BAÚ ABERTO!</h3><p style="font-size:15px">Você ganhou <b class="t-'+it.r+'">'+it.n+'</b> ('+RAR[r].n+'): +'+Math.round(EQ[sl].base*RAR[r].m*100)+'% de '+EQ[sl].lbl+'.</p><p style="font-size:13px;color:#555;margin-top:8px">'+(better?'Equipado automaticamente.':'Você já tinha algo melhor: virou '+(20*(r+1))+' Raios.')+'</p><div style="margin-top:14px"><button class="btn" data-close>OK</button></div>')},auto?700:0);render();
}
function giveVoltix(){if(S.pets.some(function(p){return p.sp==='voltix'}))return;S.pets.push({id:'p'+Date.now(),sp:'voltix',lv:Math.max(5,S.tLv),xp:0,st:0});save();setTimeout(function(){showModal('<h3>UM OVO CHOCOU!</h3><img class="px" src="'+makeSprite('voltix',0)+'" style="width:128px;height:128px;display:block;margin:6px auto"><p style="font-size:15px;text-align:center">O <b>Voltix</b> nasceu da sua primeira venda! Ele só evolui com vendas.</p><div style="text-align:center;margin-top:14px"><button class="btn" data-close>INCRÍVEL</button></div>')},500);render()}
function voltixStage(s){var v=S.pets.find(function(p){return p.sp==='voltix'});if(!v||(v.st||0)>=s)return;var from=petName(v);v.st=s;evoQueue.push([v,from]);save();setTimeout(function(){if(!document.getElementById('modal').classList.contains('on'))showEvo()},900)}
function registerSales(n,real){for(var i=0;i<n;i++){S.sales++;if(!real)S.salesTimes.push(Date.now());addTrainerEnergy(100);myPets().forEach(function(p){addPetXP(p,80)});S.coins+=30;MILES.forEach(function(m){if(S.sales>=m.n&&S.milesDone.indexOf(m.n)<0){S.milesDone.push(m.n);m.f()}})}checkEvos();save();render()}

/* ======================= LOG / MISSÕES ======================= */
function logIt(tipo,det){S.log.unshift({t:tipo,d:(det||'').slice(0,300),at:Date.now()});S.log=S.log.slice(0,40);save();if(user&&sb){try{sb.from('arena_log').insert({tipo:tipo,detalhe:(det||'').slice(0,600)}).then(function(){})}catch(e){}}}
function misDone(m){if(!m)return true;if(S.missions[m.id])return true;
  if(m.kind.indexOf('check:')===0&&proChk){var f=m.kind.split(':')[1];if((proChk[f]||0)>0){S.missions[m.id]={at:Date.now(),auto:1};logIt('missao:'+m.id,'confirmado pelo sistema');save();return true}}
  if(m.kind==='venda'&&(S.sales>=1||S.wins>=30)){S.missions[m.id]={at:Date.now()};logIt('missao:'+m.id,S.sales>=1?'primeira venda':'30 vitórias');save();return true}
  return false}
function doMission(m,after){
  var body='',ok=null;
  if(m.kind==='texto'){body='<p style="font-size:14px">'+m.d+'</p><textarea id="mIn" rows="3" maxlength="200" placeholder="Eu ajudo… a…"></textarea>';ok=function(v){return v.trim().length>=10}}
  else if(m.kind==='link'){body='<p style="font-size:14px">'+m.d+'</p><input id="mIn" type="url" placeholder="https://…">';ok=function(v){return /^https?:\/\/\S+\.\S+/.test(v.trim())}}
  else if(m.kind==='link3'){body='<p style="font-size:14px">'+m.d+'</p><textarea id="mIn" rows="3" placeholder="Um por linha"></textarea>';ok=function(v){return v.split('\n').filter(function(l){return l.trim().length>3}).length>=3}}
  else if(m.kind.indexOf('check:')===0){body='<p style="font-size:14px">'+m.d+'</p><p style="font-size:13px;color:#555;margin-top:8px">'+(user?'Assim que estiver certo na Infynix, a missão se confirma sozinha. <a href="../portal.html">Abrir o painel ↗</a>':'No modo demonstração, confirme abaixo depois de fazer.')+'</p>'+(user?'':'<label style="display:flex;gap:8px;margin-top:10px;font-size:14px;align-items:center"><input id="mIn" type="checkbox" style="width:auto;margin:0"> Já fiz</label>');ok=user?null:function(v,el){return el.checked}}
  else if(m.kind==='venda'){body='<p style="font-size:14px">'+m.d+'</p><p style="font-size:13px;color:#555;margin-top:8px">Vendas: '+S.sales+' · Vitórias: '+S.wins+'/30</p>'}
  showModal('<h3>📜 '+m.t.toUpperCase()+'</h3>'+body+'<div style="margin-top:14px;display:flex;gap:8px">'+(ok?'<button class="btn" id="mGo">CONCLUIR</button>':'')+'<button class="btn gray" data-close>FECHAR</button></div>');
  if(ok)document.getElementById('mGo').onclick=function(){var el=document.getElementById('mIn'),v=el.type==='checkbox'?'':el.value;if(!ok(v,el)){toast('PREENCHA PARA CONCLUIR.');return}S.missions[m.id]={at:Date.now()};S.coins+=60;logIt('missao:'+m.id,v||'feito');save();hideModal();toast('MISSÃO CONCLUÍDA! +60 RAIOS');render();if(after)after()};
}

/* ======================= RENDER ======================= */
function liga(t){return t>=500?'Raio':t>=250?'Ouro':t>=100?'Prata':'Bronze'}
var selSlot=null;
function $(id){return document.getElementById(id)}
function render(){
  regenFol();var ro=raioOn();
  $('vRaio').textContent=ro?'ON':'OFF';$('cRaio').classList.toggle('raio-on',ro);$('vCoin').textContent=S.coins;$('vFol').textContent=S.fol;$('vBad').textContent=S.badges.length;$('vTro').textContent=S.tro;
  $('trNome').textContent=user?(user.email||'').split('@')[0].toUpperCase().slice(0,14):'TREINADOR';$('trLv').textContent=S.tLv;$('trLiga').textContent=liga(S.tro);$('trEn').textContent=S.tEn;$('trNeed').textContent=tNeed(S.tLv);
  $('trBar').style.width=(S.tEn/tNeed(S.tLv)*100)+'%';$('trSpr').classList.toggle('raio',ro);drawTrainer($('trCanvas'),S);
  $('badges').innerHTML=REG.map(function(r){var on=S.badges.indexOf(r.k)>=0;return '<div class="badge '+(on?'on':'')+'" title="'+r.badge[1]+' · '+r.n+'">'+r.badge[0]+'</div>'}).join('');
  $('eqSlots').innerHTML=Object.keys(EQ).map(function(k2){var it=S.eq[k2];return '<div class="slot '+(it?'r-'+it.r:'')+'"><span class="ic">'+EQ[k2].ic+'</span>'+(it?'<b class="t-'+it.r+'" style="font-size:11px">'+it.n+'</b><small>+'+Math.round(EQ[k2].base*RAR.find(function(r){return r.k===it.r}).m*100)+'% '+EQ[k2].lbl+'</small>':'<small>'+EQ[k2].n+' vazio</small>')+'</div>'}).join('');
  $('miles').innerHTML=MILES.map(function(m){var d=S.sales>=m.n;return '<div class="mile '+(d?'done':'')+'"><b>'+m.n+'</b><span>'+m.t+'</span><span style="margin-left:auto;font-size:12px;color:var(--mut)">'+(d?'✓':Math.min(S.sales,m.n)+'/'+m.n)+'</span></div>'}).join('');
  $('demoBox').style.display=user?'none':'';
  $('modoTxt').innerHTML=user?'Conectado: suas <b>'+(realSales?realSales.vendas_total:0)+' vendas pagas</b> alimentam o time.':'Modo demonstração: o progresso fica salvo neste navegador.';
  $('teamCnt').textContent=S.team.length;$('teamCap').textContent=teamCap();
  var owned={};S.pets.forEach(function(p){owned[p.sp]=1});$('dexCnt').textContent=Object.keys(owned).length;$('dexTot').textContent=Object.keys(SP).length;
  var h=S.pets.map(function(p){var d=SP[p.sp],inT=S.team.indexOf(p.id)>=0;return '<div class="pet '+(inT?'inteam':'')+'" data-pet="'+p.id+'">'+(inT?'<span class="tag">TIME</span>':'')+'<img class="px" alt="" src="'+makeSprite(p.sp,p.st||0)+'"><div class="nm">'+petName(p)+'</div><div class="lv">Nv. '+p.lv+' · '+ROLE_TXT[d.role]+'</div><div class="bar xp"><i style="width:'+(p.xp/pNeed(p.lv)*100)+'%"></i></div><div class="req">'+evoReq(p)+'</div><span class="type '+d.type+'">'+TYPES[d.type]+'</span></div>'}).join('');
  h+=Object.keys(SP).filter(function(k2){return !owned[k2]}).map(function(k2){return '<div class="pet locked"><img class="px" alt="" src="'+makeSprite(k2,0)+'"><div class="nm">???</div><div class="lv">'+(k2==='voltix'?'Nasce da 1ª venda':'Capture no Tour')+'</div><span class="type '+SP[k2].type+'">'+TYPES[SP[k2].type]+'</span></div>'}).join('');
  $('petGrid').innerHTML=h;
  var fh='';for(var i=0;i<4;i++){var pid=S.team[i],p=pid&&S.pets.find(function(x){return x.id===pid}),lock=i>=teamCap();fh+='<div class="fslot '+(p?'filled':'')+(selSlot===i?' sel':'')+'" data-slot="'+i+'"'+(lock?' style="opacity:.35"':'')+'><span class="rw">'+(i===0?'LÍDER':i<2?'FRENTE':'TRÁS')+'</span>'+(p?'<img class="px" alt="" src="'+makeSprite(p.sp,p.st||0)+'"><b class="px-t" style="font-size:7px">'+petName(p)+' '+p.lv+'</b>':(lock?'Libera no nv. '+(i===2?3:8):'Vazio'))+'</div>'}
  $('formation').innerHTML=fh;
  $('typeChart').innerHTML=Object.keys(STRONG).map(function(t){return '<span class="type '+t+'">'+TYPES[t]+'</span> vence '+STRONG[t].map(function(d){return '<span class="type '+d+'">'+TYPES[d]+'</span>'}).join(' ')}).join('<br>');
  renderMap();renderArena();renderMissions();
}
$('petGrid').addEventListener('click',function(e){var c=e.target.closest('[data-pet]');if(!c)return;var id=c.dataset.pet,i=S.team.indexOf(id);if(i>=0){if(S.team.length<=1){toast('O TIME PRECISA DE 1 PET.');return}S.team.splice(i,1)}else{if(S.team.length>=teamCap()){toast('TIME CHEIO!');return}S.team.push(id)}save();render()});
$('formation').addEventListener('click',function(e){var c=e.target.closest('[data-slot]');if(!c)return;var i=+c.dataset.slot;if(i>=teamCap())return;if(selSlot===null)selSlot=i;else{var t=S.team.slice();while(t.length<4)t.push(undefined);var a=t[selSlot];t[selSlot]=t[i];t[i]=a;S.team=t.filter(Boolean);selSlot=null;save()}render()});

/* ======================= FÔLEGO ======================= */
var FOL_MAX=8,FOL_MS=10*60*1000;
function regenFol(){if(S.fol>=FOL_MAX){S.folT=Date.now();return}var n=Math.floor((Date.now()-S.folT)/FOL_MS);if(n>0){S.fol=Math.min(FOL_MAX,S.fol+n);S.folT+=n*FOL_MS;save()}}
setInterval(function(){if(!S)return;regenFol();var h='';for(var i=0;i<FOL_MAX;i++)h+=i<S.fol?'❤':'♡';$('hearts').textContent=h;$('vFol').textContent=S.fol;
  if(S.fol<FOL_MAX){var left=FOL_MS-(Date.now()-S.folT);$('folTimer').textContent='+1 em '+Math.floor(left/60000)+':'+('0'+Math.floor(left%60000/1000)).slice(-2)}else $('folTimer').textContent='cheio'},1000);

/* ======================= MAPA ======================= */
function renderMap(){
  $('map').innerHTML=REG.map(function(r,ri){var lock=ri>S.prog.r,n='';
    for(var s=0;s<4;s++){var done=ri<S.prog.r||(ri===S.prog.r&&s<S.prog.s),open=ri===S.prog.r&&s===S.prog.s;n+='<div class="node '+(done?'done':open?'open':'')+'" '+((done||open)?'data-node="'+ri+','+s+'"':'')+'>'+(s+1)+'</div><span class="link"></span>'}
    var md=misDone(r.mis);if(r.mis){var mo=!md&&ri===S.prog.r&&S.prog.s>=4;n+='<div class="node mis '+(md?'done':mo?'open':'')+'" '+(md||mo?'data-mis="'+ri+'"':'')+'>📜 MISSÃO</div><span class="link"></span>'}
    var bd=S.badges.indexOf(r.k)>=0,bo=!bd&&ri===S.prog.r&&S.prog.s>=4&&md;
    n+='<div class="node boss '+(bd?'done':bo?'open':'')+'" '+(bd||bo?'data-boss="'+ri+'"':'')+' title="'+r.leader.n+'">'+(bd?r.badge[0]:'👑')+'</div>';
    return '<div class="region '+(lock?'lock':'')+'"><div class="hd"><canvas width="320" height="200" data-bg="'+r.k+'"></canvas><b>'+(ri+1)+'. '+r.n.toUpperCase()+' · '+r.uf+'</b><small>Nv. '+r.lv[0]+'–'+r.lv[1]+(lock?' · bloqueado':bd?' · '+r.badge[1]:'')+'</small></div><div class="nodes">'+n+'</div></div>'}).join('');
  document.querySelectorAll('#map canvas[data-bg]').forEach(function(c){scene(c,c.dataset.bg,false)});
}
$('map').addEventListener('click',function(e){var n=e.target.closest('[data-node]'),m=e.target.closest('[data-mis]'),b=e.target.closest('[data-boss]');
  if(n){var a=n.dataset.node.split(',').map(Number);wildIntro(a[0],a[1])}else if(m){doMission(REG[+m.dataset.mis].mis,render)}else if(b){bossIntro(+b.dataset.boss)}});
function mkPet(sp,lv){return{id:'w'+Math.random().toString(36).slice(2),sp:sp,lv:lv,xp:0,st:sp==='voltix'?0:(lv>=16?2:lv>=8?1:0)}}
function spend(){regenFol();if(S.fol<=0){toast('SEM FÔLEGO! VOLTA EM ALGUNS MINUTOS.');return false}S.fol--;if(S.fol===FOL_MAX-1)S.folT=Date.now();save();return true}
function wildIntro(ri,s){var r=REG[ri],lv=r.lv[0]+Math.round((r.lv[1]-r.lv[0])*s/3),sp=r.pool[Math.floor(Math.random()*r.pool.length)],w=mkPet(sp,Math.max(1,lv-1));
  showModal('<h3>'+r.n.toUpperCase()+' · FASE '+(s+1)+'</h3>'+(s===0&&ri===S.prog.r?'<p style="font-size:14px;margin-bottom:8px">'+r.intro+'</p>':'')+'<p style="font-size:15px">Um <b>'+petName(w)+'</b> selvagem (nv. '+w.lv+') apareceu!</p><img class="px" src="'+makeSprite(w.sp,w.st)+'" style="width:110px;height:110px;object-fit:contain;display:block;margin:8px auto"><p style="font-size:12.5px;color:#555">'+SP[w.sp].bicho+' · <span class="type '+SP[w.sp].type+'">'+TYPES[SP[w.sp].type]+'</span> · gasta 1 fôlego</p><div style="margin-top:12px;display:flex;gap:8px"><button class="btn" id="go">BATALHAR</button><button class="btn gray" data-close>VOLTAR</button></div>');
  $('go').onclick=function(){if(!spend())return;hideModal();turnBattle([w],{mode:'wild',ri:ri,s:s,bg:r.k})}}
function bossIntro(ri){var r=REG[ri],team=r.leader.team.map(function(t){return mkPet(t[0],t[1])});
  showModal('<h3>LÍDER DE '+r.n.toUpperCase()+'</h3><p style="font-size:15px"><b>'+r.leader.n+'</b> desafia você! Vença e ganhe a <b>'+r.badge[1]+'</b> '+r.badge[0]+'.</p><div style="display:flex;gap:4px;justify-content:center;margin:12px 0">'+team.map(function(p){return '<img class="px" src="'+makeSprite(p.sp,p.st)+'" style="width:70px;height:70px;object-fit:contain">'}).join('')+'</div><div style="display:flex;gap:8px"><button class="btn" id="go">DESAFIAR</button><button class="btn gray" data-close>VOLTAR</button></div>');
  $('go').onclick=function(){if(!spend())return;hideModal();turnBattle(team,{mode:'boss',ri:ri,bg:r.k,leader:r.leader.n})}}

/* ======================= BATALHA POR TURNOS ======================= */
function stats(p,mine){var d=SP[p.sp],m=Math.pow(1.085,p.lv-1)*[1,1.3,1.65][p.st||0];var o={hp:Math.round(d.st[0]*m),atk:d.st[1]*m,def:d.st[2]*m,spd:d.st[3],crit:.07};if(mine){o.hp=Math.round(o.hp*(1+bonus('hp')));o.atk*=1+bonus('atk');o.crit+=bonus('crit');if(raioOn()){o.hp=Math.round(o.hp*1.15);o.atk*=1.15}}return o}
function fighter(p,mine){var s=stats(p,mine);return{p:p,sp:p.sp,name:petName(p),type:SP[p.sp].type,role:SP[p.sp].role,lv:p.lv,max:s.hp,hp:s.hp,atk:s.atk,def:s.def,spd:s.spd,crit:s.crit,cd:0,buff:1,weak:1,dot:0,stun:0,mine:mine}}
var B=null;
function clearStage(){var st=$('stage');st.querySelectorAll('.mon,.hpbox,.dmg,.fx,.unit,.zap').forEach(function(n){n.remove()});$('result').classList.remove('on');return st}
function turnBattle(foeTeam,ctx){
  var mine=myPets();if(!mine.length){toast('MONTE SEU TIME NA ABA PETS.');return}
  B={ctx:ctx,me:mine.map(function(p){return fighter(p,true)}),foe:foeTeam.map(function(p){return fighter(p,false)}),mi:0,fi:0,busy:false,used:{0:1}};
  showView('batalha');var st=clearStage();scene($('bgc'),ctx.bg,true);
  st.insertAdjacentHTML('beforeend','<div class="mon foe enter" id="mFoe"><img alt=""></div><div class="mon me enter" id="mMe"><img alt=""></div><div class="hpbox foe" id="hFoe"></div><div class="hpbox me" id="hMe"></div>');
  draw();menu('');B.busy=true;say(ctx.mode==='wild'?'Um '+B.foe[0].name+' selvagem apareceu!':ctx.leader+' mandou '+B.foe[0].name+'!',function(){say('Vai, '+B.me[0].name+'!',function(){B.busy=false;menuMain()})});
}
function cur(){return{m:B.me[B.mi],f:B.foe[B.fi]}}
function hpColor(r){return r>.5?'#3ddc97':r>.2?'#ffc93c':'#ff4d5e'}
function box(f){var el=$(f.mine?'hMe':'hFoe'),r=f.hp/f.max;el.innerHTML='<div class="row"><span>'+f.name+'</span><span>Nv'+f.lv+'</span></div><div class="row"><span style="font-size:6px">HP</span><div class="hpbar" style="flex:1"><i style="width:'+Math.max(0,r*100)+'%;background:'+hpColor(r)+'"></i></div></div>'+(f.mine?'<div class="nums">'+Math.max(0,f.hp)+'/'+f.max+'</div>':'')}
function draw(){var c=cur();document.querySelector('#mFoe img').src=makeSprite(c.f.sp,c.f.p.st||0);document.querySelector('#mMe img').src=makeSprite(c.m.sp,c.m.p.st||0);box(c.f);box(c.m)}
var sayT=null;
function say(t,cb){var el=$('tbox');el.textContent='';var i=0;clearInterval(sayT);sayT=setInterval(function(){el.textContent=t.slice(0,++i);if(i>=t.length){clearInterval(sayT);if(cb)setTimeout(cb,560)}},14)}
function menu(html){$('menu').innerHTML=html}
function menuMain(){var w=B.ctx.mode==='wild';menu('<button class="btn" data-a="fight">LUTAR</button><button class="btn gray" data-a="pets">PETS</button><button class="btn green" data-a="catch" '+(w?'':'disabled')+'>CAPTURAR</button><button class="btn gray" data-a="run" '+(w?'':'disabled')+'>FUGIR</button>');say('O que '+cur().m.name+' vai fazer?')}
function moveInfo(f,i){var d=SP[f.sp];return i===0?{n:d.b,pow:40,type:f.type,sp:false}:{n:d.s[f.p.st||0],pow:62+(f.p.st||0)*8,type:f.type,sp:true}}
$('menu').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!B||B.busy)return;var a=b.dataset.a;if(!a)return;
  if(a==='fight'){var m=cur().m,h='';[0,1].forEach(function(i){var mv=moveInfo(m,i),cd=i===1&&m.cd>0;h+='<button class="btn mv" data-a="mv'+i+'" '+(cd?'disabled':'')+'><span>'+mv.n.toUpperCase()+'</span><small>'+TYPES[mv.type]+' · poder '+mv.pow+(i===1?(cd?' · recarrega em '+m.cd:' · especial'):'')+'</small></button>'});h+='<button class="btn gray" data-a="back">VOLTAR</button>';menu(h)}
  else if(a==='back')menuMain();
  else if(a==='mv0'||a==='mv1')round({k:'mv',i:+a[2]});
  else if(a==='pets'){var h2='';B.me.forEach(function(f,i){h2+='<button class="btn mv" data-a="sw'+i+'" '+(i===B.mi||f.hp<=0?'disabled':'')+'><span>'+f.name.toUpperCase()+' NV'+f.lv+'</span><small>HP '+Math.max(0,f.hp)+'/'+f.max+' · '+TYPES[f.type]+'</small></button>'});h2+='<button class="btn gray" data-a="back">VOLTAR</button>';menu(h2)}
  else if(a.indexOf('sw')===0)round({k:'sw',i:+a.slice(2)});
  else if(a==='catch')round({k:'catch'});
  else if(a==='run'){B.busy=true;menu('');say('Você fugiu em segurança.',function(){endBattle(null)})}
});
function fx(el,color){var st=$('stage'),r=el.getBoundingClientRect(),sr=st.getBoundingClientRect(),d=document.createElement('div');d.className='fx';var sz=r.width*.75;d.style.cssText='left:'+(r.left-sr.left+r.width/2-sz/2)+'px;top:'+(r.top-sr.top+r.height*.45-sz/2)+'px;width:'+sz+'px;height:'+sz+'px;background:radial-gradient(circle,'+color+' 0%,transparent 70%)';st.appendChild(d);setTimeout(function(){d.remove()},500)}
function num(el,t,cls){var st=$('stage'),r=el.getBoundingClientRect(),sr=st.getBoundingClientRect(),d=document.createElement('div');d.className='dmg '+(cls||'');d.textContent=t;d.style.left=(r.left-sr.left+r.width/2-14)+'px';d.style.top=(r.top-sr.top+r.height*.2)+'px';st.appendChild(d);setTimeout(function(){d.remove()},1000)}
var TCOL={brasa:'#ff7a2f',mare:'#4fa8ff',folha:'#5fcf5a',raio:'#ffd23c',terra:'#c08a4a',luta:'#ff4d5e',voo:'#bcd4ff',vento:'#8ff0dc'};
function act(att,def,mv,cb){
  var aEl=$(att.mine?'mMe':'mFoe'),dEl=$(def.mine?'mMe':'mFoe');
  if(att.stun){att.stun=0;return say(att.name+' está atordoado e não se mexeu!',cb)}
  var info=moveInfo(att,mv);if(info.sp)att.cd=3;
  say(att.name+' usou '+info.n+'!',function(){aEl.classList.remove('atk');void aEl.offsetWidth;aEl.classList.add('atk');
    setTimeout(function(){
      if(info.sp&&att.role==='curandeiro'){var heal=Math.round(att.max*.35);att.hp=Math.min(att.max,att.hp+heal);num(aEl,'+'+heal,'heal');fx(aEl,'#7dffb8');box(att);return say(att.name+' recuperou a energia!',cb)}
      var e=eff(info.type,def.type),cr=Math.random()<att.crit*(att.role==='assassino'&&info.sp?3:1),dmg=Math.max(1,Math.round(att.atk*att.buff*att.weak*info.pow/(def.def+22)*1.05*e*(cr?1.6:1)*(.88+Math.random()*.2))),msg='';
      def.hp=Math.max(0,def.hp-dmg);dEl.classList.remove('hit');void dEl.offsetWidth;dEl.classList.add('hit');fx(dEl,TCOL[info.type]);num(dEl,dmg,cr?'crit':'');box(def);
      if(info.sp&&def.hp>0){if(att.role==='tanque'){att.def*=1.2;msg=' A defesa de '+att.name+' subiu!'}else if(att.role==='lutador'){att.buff*=1.25;msg=' '+att.name+' ficou mais forte!'}else if(att.role==='controle'){def.weak=Math.max(.6,def.weak-.15);msg=' O ataque de '+def.name+' caiu!'}else if(att.role==='invocador'){def.dot=3;msg=' Raízes prenderam '+def.name+'!'}else if(att.role==='raio'&&Math.random()<.35){def.stun=1;msg=' '+def.name+' ficou atordoado!'}}
      var t=e>1?'É super efetivo!':e<1?'Não foi muito efetivo…':cr?'Golpe crítico!':'';
      if(!t&&!msg)return setTimeout(cb,350);say((t+msg).trim(),cb);
    },320)})
}
function dots(cb){var c=cur(),list=[c.m,c.f].filter(function(f){return f.dot>0&&f.hp>0});if(!list.length)return cb();var msgs=[];list.forEach(function(f){f.dot--;var d=Math.max(1,Math.round(f.max*.07));f.hp=Math.max(0,f.hp-d);num($(f.mine?'mMe':'mFoe'),d,'');box(f);msgs.push(f.name)});say(msgs.join(' e ')+' sofreu com as raízes!',cb)}
function foeChoice(f){if(f.role==='curandeiro'&&f.hp<f.max*.45&&f.cd===0)return 1;return f.cd===0&&Math.random()<.6?1:0}
function round(choice){
  B.busy=true;menu('');var c=cur();
  function after(){c=cur();if(c.f.hp<=0)return foeFaint();if(c.m.hp<=0)return meFaint();if(c.m.cd>0)c.m.cd--;if(c.f.cd>0)c.f.cd--;dots(function(){c=cur();if(c.f.hp<=0)return foeFaint();if(c.m.hp<=0)return meFaint();B.busy=false;menuMain()})}
  function foeTurn(cb){c=cur();if(c.f.hp<=0)return cb();act(c.f,c.m,foeChoice(c.f),cb)}
  if(choice.k==='sw'){var old=c.m;B.mi=choice.i;B.used[choice.i]=1;var el=$('mMe');el.classList.add('out');say('Volta, '+old.name+'! Vai, '+B.me[B.mi].name+'!',function(){draw();el.classList.remove('out','enter');void el.offsetWidth;el.classList.add('enter');foeTurn(after)});return}
  if(choice.k==='catch'){var r=c.f.hp/c.f.max,ch=.2+.7*(1-r)+S.badges.length*.01,fel=$('mFoe');say('Você lançou a Rede do Raio!',function(){fel.classList.add('catch');setTimeout(function(){if(Math.random()<ch){say('Pegou! '+c.f.name+' foi capturado!',function(){endBattle(true,{caught:c.f})})}else{fel.classList.remove('catch');say(c.f.name+' escapou da rede!',function(){foeTurn(after)})}},1300)});return}
  var meFirst=c.m.spd>c.f.spd||(c.m.spd===c.f.spd&&Math.random()<.5);
  if(meFirst)act(c.m,c.f,choice.i,function(){if(cur().f.hp<=0)return after();foeTurn(after)});
  else foeTurn(function(){if(cur().m.hp<=0)return after();act(c.m,c.f,choice.i,after)});
}
function foeFaint(){var c=cur(),el=$('mFoe');el.classList.add('out');var gain=Math.round(8+c.f.lv*2.2);
  say(c.f.name+' desmaiou!',function(){Object.keys(B.used).forEach(function(i){var f=B.me[i];if(f.hp>0)addPetXP(f.p,+i===B.mi?gain:Math.round(gain*.5))});
    if(B.fi<B.foe.length-1){B.fi++;draw();el.classList.remove('out','enter');void el.offsetWidth;el.classList.add('enter');say(B.ctx.leader+' mandou '+cur().f.name+'!',function(){B.busy=false;menuMain()})}else endBattle(true)})}
function meFaint(){var c=cur(),el=$('mMe');el.classList.add('out');say(c.m.name+' desmaiou!',function(){var nx=B.me.findIndex(function(f){return f.hp>0});if(nx<0)return endBattle(false);B.mi=nx;B.used[nx]=1;draw();el.classList.remove('out','enter');void el.offsetWidth;el.classList.add('enter');say('Vai, '+cur().m.name+'!',function(){B.busy=false;menuMain()})})}
function endBattle(win,extra){
  var ctx=B.ctx,lines=[];menu('');
  if(win===null){showView('brasil');return}
  if(win){S.wins++;S.daily.wins++;addTrainerEnergy(ctx.mode==='boss'?30:10);var cn=ctx.mode==='boss'?80:10;S.coins+=cn;lines.push('+'+cn+' Raios');
    if(extra&&extra.caught){var cf=extra.caught;S.daily.caps++;if(!S.pets.some(function(p){return p.sp===cf.sp})){var np={id:'p'+Date.now(),sp:cf.sp,lv:cf.lv,xp:0,st:cf.p.st||0};S.pets.push(np);if(S.team.length<teamCap())S.team.push(np.id);lines.push('Novo na Brasildex: '+cf.name+'! 🎉');logIt('captura',cf.name)}else{myPets().forEach(function(p){addPetXP(p,25)});lines.push('Você já tinha '+cf.name+': +25 XP para o time')}}
    if(ctx.mode==='wild'&&ctx.ri===S.prog.r&&ctx.s===S.prog.s)S.prog.s++;
    if(ctx.mode==='boss'){var r=REG[ctx.ri];if(S.badges.indexOf(r.k)<0){S.badges.push(r.k);lines.push('Você ganhou a '+r.badge[1]+' '+r.badge[0]+'!');logIt('insignia',r.badge[1]);if(ctx.ri+1<REG.length){S.prog={r:ctx.ri+1,s:0};lines.push('Próximo destino: '+REG[ctx.ri+1].n+' ✈️')}else lines.push('TOUR PELO BRASIL COMPLETO! 🇧🇷');chest(ctx.ri>=5?2:1)}}
  }else{lines.push('Seu time precisa descansar. Dica: troque de pet para aproveitar os tipos.');if(!raioOn())lines.push('Com o Modo Raio (3 vendas no dia), seu time teria +15% de força.')}
  save();checkEvos();
  $('resT').textContent=win?'VITÓRIA!':'DERROTA';$('resT').style.color=win?'#13734a':'#b3243a';$('resD').innerHTML=lines.join('<br>');$('result').classList.add('on');render();
  $('bBack').onclick=function(){showView('brasil');if(evoQueue.length)showEvo()};
}

/* ======================= ARENA AUTOMÁTICA ======================= */
function genHouse(){var mine=myPets(),avg=Math.max(1,Math.round(mine.reduce(function(a,p){return a+p.lv},0)/Math.max(1,mine.length))),list=[],names=HOUSE.slice().sort(function(){return Math.random()-.5}).slice(0,3),sps=Object.keys(SP).filter(function(k2){return k2!=='voltix'});
  names.forEach(function(n,i){var lv=Math.max(1,avg+(i-1)),team=[];for(var j=0;j<teamCap();j++)team.push([sps[Math.floor(Math.random()*sps.length)],Math.max(1,lv-(j%2))]);list.push({n:n,lv:lv,team:team,tro:Math.max(0,S.tro+Math.round((Math.random()-.5)*80))})});
  list.push({n:'Claude · equipe Infynix',claude:true,lv:avg+1,team:[['tatuzin',avg+1],['ararinha',avg+1],['gotim',avg],['pintinha',avg]].slice(0,Math.max(2,teamCap())),tro:S.tro+40});S.house=list;save()}
function renderArena(){if(!S.house)genHouse();
  $('foes').innerHTML=S.house.map(function(f,i){return '<div class="foe-card '+(f.claude?'claude':'')+'"><div class="team">'+f.team.map(function(t){var p=mkPet(t[0],t[1]);return '<img class="px" alt="" src="'+makeSprite(p.sp,p.st)+'">'}).join('')+'</div><div class="who"><b>'+f.n.toUpperCase()+'</b><small>Nv. ~'+f.lv+' · '+liga(f.tro)+'</small></div><button class="btn" data-foe="'+i+'">DUELAR</button></div>'}).join('');
  var rows=S.house.map(function(f){return{n:f.n,t:f.tro}}).concat(HOUSE.slice(0,6).map(function(n,i){return{n:n,t:620-i*95}})).concat([{n:'Você',t:S.tro,me:1}]),seen={};rows=rows.filter(function(r){if(seen[r.n])return false;seen[r.n]=1;return true}).sort(function(a,b){return b.t-a.t}).slice(0,10);if(!rows.some(function(r){return r.me}))rows[9]={n:'Você',t:S.tro,me:1};
  $('rank').innerHTML=rows.map(function(r,i){return '<div class="rrow '+(r.me?'me':'')+'"><b>'+(i+1)+'</b><span class="nm">'+r.n+'</span><span style="font-size:12px;color:var(--mut)">'+liga(r.t)+'</span><span class="tr">'+r.t+'</span></div>'}).join('')}
$('foes').addEventListener('click',function(e){var b=e.target.closest('[data-foe]');if(!b)return;autoBattle(S.house[+b.dataset.foe])});
$('bRefresh').addEventListener('click',function(){genHouse();renderArena()});
function unitFrom(p,side,mine){var s=stats(p,mine),d=SP[p.sp];return{sp:p.sp,st:p.st||0,name:petName(p),move:d.s[p.st||0],type:d.type,role:d.role,lv:p.lv,maxhp:s.hp,hp:s.hp,atk:s.atk,spd:s.spd,range:['tanque','lutador','assassino'].indexOf(d.role)>=0?1:2,crit:s.crit,side:side,en:0,shield:d.role==='tanque'?Math.round(s.hp*.15):0,weak:1,cd:0,alive:true}}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function simulate(A,Bt,seed){var R=rng(seed),ev=[],sides=[A,Bt];A.forEach(function(u,i){u.pos=i;u.uid='a'+i});Bt.forEach(function(u,i){u.pos=i;u.uid='b'+i});
  function alive(s){return sides[s].filter(function(u){return u.alive})}
  function pick(u){var en=alive(1-u.side);if(!en.length)return null;if(u.role==='assassino'){var bk=en.filter(function(e){return e.pos>=2});if(bk.length)return bk[0]}if(u.range===1){var fr=en.filter(function(e){return e.pos<2});if(fr.length)en=fr}return u.role==='atacante'||u.role==='raio'?en.slice().sort(function(a,b){return a.hp-b.hp})[0]:en[Math.floor(R()*en.length)]}
  function hit(u,t,m){var e=eff(u.type,t.type),cr=R()<u.crit,dmg=Math.max(1,Math.round(u.atk*u.weak*e*(cr?1.6:1)*(m||1)*(.9+R()*.2)*.95)),ab=Math.min(t.shield,dmg);t.shield-=ab;dmg-=ab;t.hp=Math.max(0,t.hp-dmg);ev.push({k:'hit',b:t.uid,d:dmg+ab,e:e,c:cr,hp:t.hp,mx:t.maxhp});if(t.hp<=0){t.alive=false;ev.push({k:'die',b:t.uid,n:t.name})}}
  for(var rd=1;rd<=30;rd++){var all=A.concat(Bt).filter(function(u){return u.alive}).sort(function(a,b){return b.spd-a.spd});
    for(var i=0;i<all.length;i++){var u=all[i];if(!u.alive)continue;u.en+=u.spd;while(u.en>=1&&u.alive){u.en-=1;if(!alive(1-u.side).length)break;u.cd++;
      if(u.role==='curandeiro'&&u.cd%2===0){var al=alive(u.side).filter(function(x){return x.hp<x.maxhp*.7}).sort(function(a,b){return a.hp/a.maxhp-b.hp/b.maxhp});if(al.length){var h=Math.round(u.atk*1.5+al[0].maxhp*.08);al[0].hp=Math.min(al[0].maxhp,al[0].hp+h);ev.push({k:'heal',a:u.uid,b:al[0].uid,d:h,hp:al[0].hp,mx:al[0].maxhp});continue}}
      if(u.role==='controle'&&u.cd%3===1){var sg=alive(1-u.side).sort(function(a,b){return b.atk-a.atk})[0];sg.weak=Math.max(.6,sg.weak-.15);ev.push({k:'weak',a:u.uid,b:sg.uid});continue}
      if(u.role==='lutador'&&u.cd%3===1){u.atk*=1.2;ev.push({k:'buff',a:u.uid});continue}
      var t=pick(u);if(!t)break;
      if(u.role==='raio'&&u.cd%2===0){var ot=alive(1-u.side).filter(function(x){return x!==t}).slice(0,u.st+1);ev.push({k:'chain',a:u.uid,b:[t.uid].concat(ot.map(function(o){return o.uid}))});hit(u,t,1);ot.forEach(function(o){if(o.alive)hit(u,o,.55)});continue}
      ev.push({k:'atk',a:u.uid,m:u.move});hit(u,t,u.role==='invocador'?1.15:1)}
      if(!alive(0).length||!alive(1).length)break}if(!alive(0).length||!alive(1).length)break}
  var a=alive(0),b=alive(1),win;if(!b.length&&a.length)win=true;else if(!a.length)win=false;else win=a.reduce(function(s,u){return s+u.hp/u.maxhp},0)/A.length>=b.reduce(function(s,u){return s+u.hp/u.maxhp},0)/Bt.length;return{ev:ev,win:win,sides:sides}}
var POS={0:[[38,88],[51,92],[17,90],[28,96]],1:[[61,49],[73,52],[82,46],[92,50]]};
function autoBattle(foe){var mine=myPets();if(!mine.length){toast('MONTE SEU TIME.');return}
  var A=mine.map(function(p){return unitFrom(p,0,true)}),Bt=foe.team.map(function(t){return unitFrom(mkPet(t[0],t[1]),1)});
  showView('batalha');var st=clearStage();scene($('bgc'),'arena',true);menu('<button class="btn gray" id="skip">PULAR</button>');
  var res=simulate(A,Bt,Date.now()&0xffffff),U={},skip=false,i=0;$('skip').onclick=function(){skip=true};
  function place(u){var el=document.createElement('div');el.className='unit '+(u.side?'foe':'me');var p=POS[u.side][Math.min(u.pos,3)];el.style.left=p[0]+'%';el.style.top=p[1]+'%';el.innerHTML='<div class="lbl">'+u.name+' '+u.lv+'</div><div class="hpb"><i style="width:100%"></i></div><img class="px" alt="" src="'+makeSprite(u.sp,u.st)+'">';st.appendChild(el);U[u.uid]=el}
  A.forEach(place);Bt.forEach(place);$('tbox').textContent=foe.n+' desafiou você!';
  function nm(uid){var s=uid[0]==='a'?0:1;var u=res.sides[s].find(function(x){return x.uid===uid});return u?u.name:''}
  function hp(uid,h,m){if(U[uid])U[uid].querySelector('.hpb i').style.width=Math.max(0,h/m*100)+'%'}
  function step(){var tb=$('tbox');if(skip){for(;i<res.ev.length;i++){var x=res.ev[i];if(x.hp!=null)hp(x.b,x.hp,x.mx);if(x.k==='die'&&U[x.b])U[x.b].classList.add('dead')}return fin()}
    if(i>=res.ev.length)return fin();var e=res.ev[i++],d=420;
    if(e.k==='atk'){var a=U[e.a];if(a){a.classList.remove('atk-me','atk-foe');void a.offsetWidth;a.classList.add(e.a[0]==='a'?'atk-me':'atk-foe')}tb.textContent=nm(e.a)+' usou '+e.m+'!';d=260}
    else if(e.k==='hit'){var b=U[e.b];if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');num(b,e.d,e.c?'crit':'')}hp(e.b,e.hp,e.mx);if(e.e>1)tb.textContent='É super efetivo!';else if(e.e<1)tb.textContent='Não foi muito efetivo…';d=300}
    else if(e.k==='heal'){if(U[e.b])num(U[e.b],'+'+e.d,'heal');hp(e.b,e.hp,e.mx);tb.textContent=nm(e.a)+' curou '+nm(e.b)+'!'}
    else if(e.k==='weak')tb.textContent=nm(e.a)+' enfraqueceu '+nm(e.b)+'!';
    else if(e.k==='buff')tb.textContent=nm(e.a)+' ficou mais forte!';
    else if(e.k==='chain'){tb.textContent=nm(e.a)+' soltou um raio em cadeia!';var src=U[e.a];if(src){var sr=st.getBoundingClientRect(),r0=src.getBoundingClientRect();e.b.forEach(function(t){var el=U[t];if(!el)return;var r1=el.getBoundingClientRect(),x0=r0.left-sr.left+r0.width/2,y0=r0.top-sr.top+r0.height/2,dx=r1.left-r0.left,dy=r1.top-r0.top,z=document.createElement('div');z.className='zap';z.style.left=x0+'px';z.style.top=y0+'px';z.style.width=Math.hypot(dx,dy)+'px';z.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';st.appendChild(z);setTimeout(function(){z.remove()},400)})}}
    else if(e.k==='die'){if(U[e.b])U[e.b].classList.add('dead');tb.textContent=e.n+' desmaiou!'}
    setTimeout(step,d)}
  function fin(){menu('');var win=res.win,lines=[];myPets().forEach(function(p){addPetXP(p,win?14:5)});S.tro=Math.max(0,S.tro+(win?20:-10));S.daily.arena++;if(win){S.wins++;S.daily.wins++;S.coins+=15;addTrainerEnergy(8)}lines.push((win?'+20':'−10')+' troféus · Liga '+liga(S.tro));lines.push('+'+(win?14:5)+' XP para o time'+(win?' · +15 Raios':''));S.house=null;save();checkEvos();
    $('resT').textContent=win?'VITÓRIA!':'DERROTA';$('resT').style.color=win?'#13734a':'#b3243a';$('resD').innerHTML=lines.join('<br>');$('result').classList.add('on');render();$('bBack').onclick=function(){showView('arena');if(evoQueue.length)showEvo()}}
  setTimeout(step,900)}

/* ======================= MISSÕES / LOJA ======================= */
var STREAK=[30,40,50,60,80,100,200];
var DAILY=[{id:'w3',t:'Vença 3 batalhas',f:function(){return S.daily.wins>=3},p:function(){return Math.min(3,S.daily.wins)+'/3'},r:40,ic:'⚔️'},{id:'c1',t:'Capture 1 pet',f:function(){return S.daily.caps>=1},p:function(){return Math.min(1,S.daily.caps)+'/1'},r:50,ic:'🕸️'},{id:'a1',t:'Jogue 1 duelo na Arena',f:function(){return S.daily.arena>=1},p:function(){return Math.min(1,S.daily.arena)+'/1'},r:30,ic:'🏟️'}];
function renderMissions(){
  var got=S.streak.last===today(),n=S.streak.n,cur=got?(n-1)%7:n%7;
  $('streak').innerHTML=STREAK.map(function(v,i){var g=got?i<=cur:i<cur;return '<div class="'+(g?'got ':'')+(!got&&i===cur?'today':'')+'">D'+(i+1)+'<br>'+v+'🪙</div>'}).join('');
  var bd=$('bDaily');bd.disabled=got;bd.textContent=got?'VOLTE AMANHÃ':'ABRIR BAÚ DE HOJE';
  $('dailyList').innerHTML=DAILY.map(function(m){var done=m.f(),cl=S.daily.got[m.id];return '<div class="mis '+(cl?'done':'')+'"><span class="ic">'+m.ic+'</span><span class="tx"><b>'+m.t+'</b><small>'+m.p()+'</small></span>'+(cl?'<span class="rw">✓</span>':done?'<button class="btn green" data-claim="'+m.id+'" style="padding:8px 10px;font-size:8px">+'+m.r+'🪙</button>':'<span class="rw">+'+m.r+'🪙</span>')+'</div>'}).join('');
  $('proList').innerHTML=REG.filter(function(r){return r.mis}).map(function(r){var m=r.mis,d=misDone(m);return '<div class="mis '+(d?'done':'')+'"><span class="ic">'+(d?'✅':'📜')+'</span><span class="tx"><b>'+m.t+'</b><small>Libera o líder de '+r.n+'</small></span>'+(d?'<span class="rw">FEITO</span>':'<button class="btn gray" data-pm="'+m.id+'" style="padding:8px 10px;font-size:8px">FAZER</button>')+'</div>'}).join('');
  $('logList').innerHTML=S.log.slice(0,8).map(function(l){return '<div>• '+new Date(l.at).toLocaleDateString('pt-BR')+' · '+l.t.replace('missao:','missão ')+(l.d?' · '+l.d.slice(0,60):'')+'</div>'}).join('')||'<div>Nada ainda.</div>';
  var unc=Object.keys(SP).filter(function(k2){return k2!=='voltix'&&!S.pets.some(function(p){return p.sp===k2})});
  $('shop').innerHTML=[{id:'egg',ic:'🥚',n:'Ovo Misterioso',d:unc.length?'Choca um pet que você ainda não tem.':'Você já tem todos!',p:250,dis:!unc.length},{id:'fol',ic:'❤️',n:'Fôlego Cheio',d:'Recupera todo o fôlego do Tour.',p:100,dis:S.fol>=FOL_MAX},{id:'box',ic:'🎁',n:'Baú de Equipamento',d:'Um item para o treinador.',p:300}].map(function(it){return '<div class="item"><div class="ic">'+it.ic+'</div><b>'+it.n.toUpperCase()+'</b><small>'+it.d+'</small><button class="btn" data-buy="'+it.id+'" '+(it.dis||S.coins<it.p?'disabled':'')+'>'+it.p+' 🪙</button></div>'}).join('');
}
$('bDaily').addEventListener('click',function(){if(S.streak.last===today())return;var y=new Date();y.setDate(y.getDate()-1);S.streak.n=S.streak.last===today(y)?S.streak.n+1:1;S.streak.last=today();var v=STREAK[(S.streak.n-1)%7];S.coins+=v;save();render();showModal('<h3>BAÚ DIÁRIO · DIA '+S.streak.n+'</h3><p style="font-size:15px">+'+v+' Raios 🪙. Volte amanhã para manter a sequência!</p><div style="margin-top:14px"><button class="btn" data-close>OK</button></div>')});
$('v-missoes').addEventListener('click',function(e){var c=e.target.closest('[data-claim]'),pm=e.target.closest('[data-pm]'),buy=e.target.closest('[data-buy]');
  if(c){var m=DAILY.find(function(x){return x.id===c.dataset.claim});if(m&&m.f()&&!S.daily.got[m.id]){S.daily.got[m.id]=1;S.coins+=m.r;save();render();toast('+'+m.r+' RAIOS!')}}
  if(pm){var r=REG.find(function(x){return x.mis&&x.mis.id===pm.dataset.pm});if(r)doMission(r.mis,render)}
  if(buy){var id=buy.dataset.buy;if(id==='egg'){var unc=Object.keys(SP).filter(function(k2){return k2!=='voltix'&&!S.pets.some(function(p){return p.sp===k2})});if(!unc.length||S.coins<250)return;S.coins-=250;var sp=unc[Math.floor(Math.random()*unc.length)],np={id:'p'+Date.now(),sp:sp,lv:Math.max(3,S.tLv),xp:0,st:0};S.pets.push(np);save();render();showModal('<h3>O OVO CHOCOU!</h3><img class="px" src="'+makeSprite(sp,0)+'" style="width:120px;height:120px;object-fit:contain;display:block;margin:6px auto"><p style="font-size:15px;text-align:center">Nasceu um <b>'+SP[sp].names[0]+'</b> ('+SP[sp].bicho+')!</p><div style="text-align:center;margin-top:12px"><button class="btn" data-close>OBA!</button></div>')}
    else if(id==='fol'&&S.coins>=100){S.coins-=100;S.fol=FOL_MAX;save();render();toast('FÔLEGO CHEIO!')}else if(id==='box'&&S.coins>=300){S.coins-=300;save();chest(null)}}});

/* ======================= NAVEGAÇÃO ======================= */
function showView(v){document.querySelectorAll('.view').forEach(function(s){s.classList.toggle('on',s.id==='v-'+v)});document.querySelectorAll('.tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.v===v)});scrollTo(0,0)}
document.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if($('v-batalha').classList.contains('on')&&!$('result').classList.contains('on')){toast('TERMINE A BATALHA PRIMEIRO.');return}showView(b.dataset.v)});
function showModal(h){$('mbox').innerHTML=h;$('modal').classList.add('on')}
function hideModal(){$('modal').classList.remove('on')}
$('modal').addEventListener('click',function(e){if(e.target.closest('[data-close]')){hideModal();if(evoQueue.length)setTimeout(showEvo,250)}});
function toast(t){var el=$('toast');$('toastT').textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove('on')},2400)}
$('bSale').addEventListener('click',function(){registerSales(1,false);toast('+1 VENDA (DEMO): +100 ENERGIA!')});
function starterPick(){var opts=['fagulha','gotim','brotinho'],sel=null;
  showModal('<h3>BEM-VINDO AO TOUR PELO BRASIL!</h3><p style="font-size:14px">Sua viagem começa em Guarulhos. Escolha o seu primeiro parceiro:</p><div class="starters">'+opts.map(function(k2){return '<div class="starter" data-st="'+k2+'"><img class="px" alt="" src="'+makeSprite(k2,0)+'"><b>'+SP[k2].names[0].toUpperCase()+'</b><span class="type '+SP[k2].type+'">'+TYPES[SP[k2].type]+'</span></div>'}).join('')+'</div><p id="stInfo" style="font-size:13px;color:#555;min-height:20px"></p><button class="btn" id="stGo" disabled>ESCOLHER</button>');
  document.querySelectorAll('.starter').forEach(function(el){el.onclick=function(){document.querySelectorAll('.starter').forEach(function(x){x.classList.remove('sel')});el.classList.add('sel');sel=el.dataset.st;var d=SP[sel];$('stInfo').textContent=ROLE_TXT[d.role]+' · evolui para '+d.names[1]+' e '+d.names[2];$('stGo').disabled=false}});
  $('stGo').onclick=function(){var p={id:'p'+Date.now(),sp:sel,lv:5,xp:0,st:0};S.pets.push(p);S.team=[p.id];S.starter=true;S.house=null;S.eq.bone={s:'bone',r:'comum',n:EQN.bone[0]};save();hideModal();render();
    setTimeout(function(){showModal('<h3>COMO JOGAR</h3><p style="font-size:14px;line-height:1.65">🗺️ <b>Brasil:</b> 9 regiões, pets selvagens para capturar e um líder em cada uma.<br>⚔️ <b>Batalha:</b> você escolhe o golpe. Tipo certo causa ×1,5.<br>📜 <b>Missões:</b> passos reais para vender liberam os líderes.<br>💰 <b>Vendas:</b> a evolução mais rápida. 3 vendas no dia ligam o Modo Raio.</p><div style="margin-top:14px"><button class="btn" id="goTour">COMEÇAR EM GUARULHOS ✈️</button></div>');$('goTour').onclick=function(){hideModal();showView('brasil')}},400)}}

/* ======================= INÍCIO ======================= */
async function boot(){
  if(sb){try{var r=await sb.auth.getUser();user=r.data&&r.data.user||null}catch(e){user=null}}
  load();
  if(user&&sb){try{var q=await sb.rpc('arena_energia');if(!q.error&&q.data){realSales=q.data;var nv=(realSales.vendas_total||0)-S.sales;if(nv>0){registerSales(nv,true);setTimeout(function(){toast('+'+nv+' VENDA(S) VIRARAM ENERGIA!')},800)}}}catch(e){}
    try{var m=await sb.rpc('arena_missoes');if(!m.error&&m.data)proChk=m.data}catch(e){}}
  render();if(!S.starter)starterPick();else checkEvos();
}
boot();
})();
