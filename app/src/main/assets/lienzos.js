// Temas ilustrados. Cada uno devuelve el fondo y una escena SVG de 1920x1080; los textos son HTML y su lugar lo dan lienzos.css y adornar().
// v: {fuera:{id,temp,hum}|null, ambientes, equipos, consumo, ahora, h, oscuro: 0 a 1, cielo: 3 colores, flip, serie(id,n), watts(n), abajo: hay pronóstico o calendario}
const lista=c=>c.startsWith('#')?[1,3,5].map(i=>parseInt(c.substr(i,2),16)):c.match(/\d+/g).map(Number);
const mezcla=(a,b,t)=>{const x=lista(a),y=lista(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t))})`};
const grados=t=>parseFloat(String(t).replace(',','.'));
const polar=(x,y,r,a)=>[x+r*Math.sin(a*Math.PI/180),y-r*Math.cos(a*Math.PI/180)].map(v=>+v.toFixed(1));
const arcoDe=(x,y,r,a,b,color,w)=>`<path d="M${polar(x,y,r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${polar(x,y,r,b)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const linea=(a,b,color,w)=>`<path d="M${a}L${b}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const termos=v=>[...v.fuera?[{...v.fuera,fuera:true}]:[],...v.ambientes];
const sumar=l=>{const v=l.filter(x=>x.length);return v.length?v[0].map((_,i)=>v.reduce((a,x)=>a+x[i],0)):[]};
const brilla=q=>q.clase==='on'||q.clase==='warn';
const fijo=q=>`acc ${q.clase}`; // la misma clase que su texto, para que girar() los funda juntos

// Lugares, con el origen a la izquierda; al cambiar de lado, el CSS mide desde la derecha y la escena usa 1920-x.
const ESTRELLAS=[[870,205],[1130,140],[1390,195],[1650,135],[870,440],[1130,495],[1390,435],[1650,485]],PLANETAS=[[180,695],[620,775],[1060,705],[1500,770]],BURBUJAS=[[1090,150],[1315,190],[1540,150],[1765,190]];
const FONDO_MAR={puerta:'concha',ventana:'concha',refri:'concha',candado:'concha',robot:'cangrejo',mascota:'estrella',bateria:'estrella',enchufe:'estrella',sensor:'estrella'},ANIMAL={ac:'medusa',lavadora:'globo'};
// Los de fondo van abajo y el resto nada arriba; si una fila se llena, el que sobra toma la otra.
function acuarioDe(equipos){
 const filas=[[],[]],r=equipos.map(q=>{const abajo=q.icono in FONDO_MAR?1:0,f=filas[abajo].length<4?abajo:1-abajo,n=filas[f].push(q)-1;return{fila:f,n,animal:f===abajo?(f?FONDO_MAR:ANIMAL)[q.icono]??'pez':f?'estrella':'pez'}});
 return r.map(x=>({...x,x:[100,540,980,1420][x.n],y:x.fila?770:470}));
}
const cerros=v=>{const n=termos(v).length+(v.consumo==null?0:1),alto=Math.min(200,625/Math.max(1,n));return{n,alto,amp:alto-62,base:i=>1030-(n-i)*alto}};
const TINTAS={pez:['#ffb23e','#ff7d3b'],medusa:['#aee4ff','#7cc6ef'],globo:['#ff9ec4','#e56f9f'],concha:['#f3cfe0','#c58aa8'],cangrejo:['#e8734f','#c4512f'],estrella:['#ffcf5c','#e0a52f']};
function animal(tipo,vivo,aviso){
 const[a,b]=aviso?['#ffe2a6','#d99a3a']:vivo?TINTAS[tipo]:['#7ba3bd','#5b839f'],ojo=(x,y,r=9)=>vivo||aviso?`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y}" r="${r*.55}" fill="#12243f"/>`:`<path d="M${x-r} ${y}q${r} ${r} ${r*2} 0" fill="none" stroke="#27475f" stroke-width="4" stroke-linecap="round"/>`; // dormido
 return{
 pez:`<path d="M62 0L112-38Q97 0 112 38Z" fill="${b}"/><path d="M-10-46Q20-82 48-34Z" fill="${b}"/><ellipse rx="80" ry="48" fill="${a}"/><path d="M4-42Q24 0 4 42" fill="none" stroke="${b}" stroke-width="11"/>${ojo(-44,-9,12)}`,
 medusa:`<path d="M-70 0Q-70-72 0-72T70 0Q52-14 35 0T0 0T-35 0T-70 0Z" fill="${a}"/>${[-48,-17,17,48].map(x=>`<path d="M${x} 6q-14 20 0 38t0 28" fill="none" stroke="${b}" stroke-width="8" stroke-linecap="round"/>`).join('')}${ojo(-20,-30)}${ojo(20,-30)}`,
 globo:`${Array.from({length:14},(_,i)=>linea(polar(0,0,56,i*25.7),polar(0,0,74,i*25.7),a,8)).join('')}<path d="M44 0l58-30q-12 30 0 60Z" fill="${b}"/><circle r="60" fill="${a}"/>${ojo(-26,-12,12)}<circle cx="-48" cy="13" r="7" fill="${b}"/>`,
 concha:`${vivo||aviso?`<path d="M-66 2Q-58-66 0-66Q58-66 66 2Z" fill="${b}"/><path d="M-34-46L-14-4M0-58V-8M34-46L14-4" stroke="${a}" stroke-width="4"/><circle cy="-4" r="16" fill="#fff"/><path d="M-62 8Q0 62 62 8Q0 28-62 8Z" fill="${a}"/>`:`<path d="M-62 14Q0-90 62 14Q0 40-62 14Z" fill="${a}"/>${[-30,0,30].map(k=>`<path d="M${k*1.3} ${Math.abs(k)*.6-26}L${k*.25} 18" stroke="${b}" stroke-width="5"/>`).join('')}`}`,
 cangrejo:`${[-1,1].map(k=>`<path d="M${k*50} 6q${k*32}-8 ${k*32}-40" fill="none" stroke="${b}" stroke-width="11" stroke-linecap="round"/><circle cx="${k*82}" cy="-46" r="17" fill="${a}"/>`).join('')}<ellipse cy="14" rx="60" ry="36" fill="${a}"/>${ojo(-18,2)}${ojo(18,2)}`,
 estrella:`<path d="M${Array.from({length:10},(_,i)=>polar(0,0,i%2?27:62,i*36)).join('L')}Z" fill="${a}" stroke="${a}" stroke-width="14" stroke-linejoin="round"/>${ojo(-12,-4,7)}${ojo(12,-4,7)}`}[tipo];
}

// Completa el HTML que ya armó pintar(): posiciones y dibujos propios de cada tema.
function adornar(tema,v){
 const pon=(q,l,f)=>document.querySelectorAll(q).forEach((x,i)=>{const p=l[i];if(p){x.style.setProperty('--x',p[0]);x.style.setProperty('--y',p[1])}f?.(x,i)}),temps='#out .temps>div',equipos='.accs>.acc';
 document.querySelectorAll('.acc p').forEach(x=>x.textContent=x.textContent.replace(/(\d) (?=\S+$)/,'$1\u00a0')); // que la unidad no quede sola en otra línea
 if(tema==='constelacion'){pon(temps,PLANETAS);pon(equipos,ESTRELLAS)}
 if(tema==='acuario'){
  pon(temps,BURBUJAS);const l=acuarioDe(v.equipos);
  pon(equipos,l.map(p=>[p.x,p.y]),(x,i)=>{const s=x.querySelector('svg');x.classList.add(l[i].fila?'suelo':'agua');s.setAttribute('viewBox','-120 -92 240 184');s.innerHTML=animal(l[i].animal,v.equipos[i].clase==='on',v.equipos[i].clase==='warn');s.style.animationDelay=-i*3.7+'s'});
 }
 if(tema==='cordillera'){
  const k=cerros(v);if(v.consumo!=null)document.querySelector('#out .temps').insertAdjacentHTML('beforeend',`<div><span>${tr('Consumo')}</span><b>${v.consumo} W</b></div>`);
  pon(temps,Array.from({length:k.n},(_,i)=>[100,Math.round(k.base(i)+k.amp-4)]));pon(equipos,Array.from({length:8},(_,i)=>[1000+i*103,80]));
  const activos=v.equipos.filter(q=>q.clase==='on'),p=document.createElement('p');p.className='activos';p.textContent=activos.length?activos.map(q=>`${q.nombre}: ${q.texto[0].toLowerCase()+q.texto.slice(1)}`).join('. '):v.equipos.some(brilla)?'':tr('Todo apagado');document.querySelector('.accs').append(p);
 }
 if(tema==='analogico'){pon(temps,[0,1,2,3].map(i=>[980+i*215,90]));pon(equipos,Array.from({length:8},(_,i)=>[980+i%4*215,730+(i>3)*140]))}
 if(tema==='neon'){pon(temps,[0,1,2,3].map(i=>[1180+i%2*320,130+(i>1)*175]));pon(equipos,Array.from({length:8},(_,i)=>[97+i*217,570]))}
 if(tema==='cuarzo'){
  pon(temps,[0,1,2,3].map(i=>[1330,120+i*100]));pon(equipos,Array.from({length:8},(_,i)=>[97+i*217,570]));
  // Las fuentes de segmentos no tienen coma, tildes ni ñ.
  document.querySelectorAll('.temps b').forEach(x=>x.lastChild.data=x.lastChild.data.replace(',','.').replace('–','--'));
  document.querySelectorAll('.agenda time,.agenda strong').forEach(x=>x.textContent=norma(x.textContent).toUpperCase());
 }
}

const LIENZOS={
plano:()=>({fondo:'#000',escena:''}), // las imágenes van en #plano, para no rehacerlas con cada cambio
analogico(v){
 const X=v.flip?1430:490,Y=540,h=v.ahora.getHours()%12+v.ahora.getMinutes()/60,m=v.ahora.getMinutes(),crema='#f3dcb4';
 const horas=Array.from({length:12},(_,i)=>{const[a,b]=polar(X,Y,272,(i+1)*30);return`<text x="${a}" y="${b+23}">${i+1}</text>`}).join('');
 const marcas=Array.from({length:60},(_,i)=>linea(polar(X,Y,366,i*6),polar(X,Y,i%5?350:330,i*6),i%5?'#8f7a60':crema,i%5?3:8)).join('');
 const fecha=`${tr(DIAS[v.ahora.getDay()])} ${tr('{0} {1}',v.ahora.getDate(),tr(MESES[v.ahora.getMonth()]))}`.toUpperCase();
 const medidores=termos(v).map((r,i)=>{
  const x=v.flip?1920-1080-i*215:1080+i*215,y=195,g=r.c,a=t=>-130+(Math.max(10,Math.min(40,t))-10)/30*260;
  return`<g class="${r.fuera?'':'amb'}">${arcoDe(x,y,84,-130,130,'#3b3028',14)}${arcoDe(x,y,84,a(18),a(25),'#8fa36a',14)}${arcoDe(x,y,84,a(30),130,'#b8482a',14)}${[10,15,20,25,30,35,40].map(t=>linea(polar(x,y,72,a(t)),polar(x,y,62,a(t)),'#d9bf95',3)).join('')}${Number.isFinite(g)?linea([x,y],polar(x,y,66,a(g)),'#ff6a3d',6):''}<circle cx="${x}" cy="${y}" r="9" fill="${crema}"/></g>`}).join('');
 // El vúmetro: consumo si se eligió qué sumar; si no, humedad. Con pronóstico o calendario, comparten el ancho.
 const w=v.consumo!=null,hum=v.fuera?.hum?['{0}% de humedad afuera',v.fuera.hum]:v.ambientes.filter(r=>r.hum).map(r=>['{0}% de humedad en {1}',r.hum,r.nombre])[0],valor=w?v.consumo:grados(hum?.[1]),hayVu=Number.isFinite(valor);
 const ventana=(x,ancho)=>`<rect x="${v.flip?1920-x-ancho:x}" y="345" width="${ancho}" height="225" rx="18" fill="url(#luz)" stroke="#5a4838" stroke-width="8"/>`;
 let vu='';
 if(hayVu){
  const ancho=v.abajo?405:840,c=v.flip?1920-980-ancho/2:980+ancho/2,R=v.abajo?225:380,ap=v.abajo?38:40,y0=(v.abajo?405:415)+R,pos=t=>-ap+2*ap*(w?Math.sqrt(Math.min(1,Math.max(0,t)/5000)):Math.max(0,Math.min(100,t))/100),tinta='#3a220c';
  vu=ventana(980,ancho)+arcoDe(c,y0,R,-ap,ap,tinta,5)+(w?arcoDe(c,y0,R,pos(3000),ap,'#a3200c',12):'')+(w?v.abajo?[0,500,2000,5000]:[0,100,500,1000,2000,3000,5000]:v.abajo?[0,50,100]:[0,25,50,75,100]).map(t=>{const[a,b]=polar(c,y0,R+34,pos(t));return linea(polar(c,y0,R,pos(t)),polar(c,y0,R+18,pos(t)),tinta,4)+`<text x="${a}" y="${b+4}" font-size="25" fill="${tinta}">${t}</text>`}).join('')
   +`<text x="${c}" y="548" font-size="32" fill="${tinta}">${w?tr('{0} W de consumo',valor):v.abajo?tr('{0}% de humedad',valor):esc(tr(hum[0],valor,hum[2]?.slice(0,24)))}</text>`+linea(polar(c,y0,y0-505,pos(valor)),polar(c,y0,R+12,pos(valor)),'#1a0d04',6);
 }
 if(v.abajo)vu+=hayVu?ventana(1415,405):ventana(980,840);
 const luces=v.equipos.map((q,i)=>{const x=994+i%4*215,on=brilla(q),c=q.clase==='warn'?'#ff5a3c':'#ffb347';return`<g class="${fijo(q)}">${on?`<circle cx="${v.flip?1920-x:x}" cy="${750+(i>3)*140}" r="30" fill="${c}" opacity=".22"/>`:''}<circle cx="${v.flip?1920-x:x}" cy="${750+(i>3)*140}" r="14" fill="${on?c:'#3a2b20'}" stroke="${on?c:'#6b5642'}" stroke-width="2"/></g>`}).join('');
 return{fondo:`radial-gradient(circle at ${v.flip?70:30}% 40%,#2b2420,#0f0c0a 90%)`,escena:`<defs><radialGradient id="luz" cx=".5" cy=".95" r=".95"><stop offset="0" stop-color="#ffd79a"/><stop offset=".6" stop-color="#d79a4e"/><stop offset="1" stop-color="#8a5a28"/></radialGradient></defs>
 <circle cx="${X}" cy="${Y}" r="396" fill="#17120f" stroke="#5a4838" stroke-width="10"/><g text-anchor="middle" font-family="Saira" fill="${crema}">${marcas}<g font-size="66">${horas}</g><rect x="${X-120}" y="${Y+95}" width="240" height="58" rx="8" fill="#0b0806" stroke="#5a4838" stroke-width="2"/><text x="${X}" y="${Y+136}" font-size="38" fill="#e8b873">${fecha}</text>${medidores}${vu}</g>
 ${luces}${linea([X,Y],polar(X,Y,205,h*30),'#fff1d6',18)}${linea([X,Y],polar(X,Y,312,m*6),'#fff1d6',10)}<circle cx="${X}" cy="${Y}" r="20" fill="#e2562f"/>`};
},
cordillera(v){
 const k=cerros(v),[alto,,bajo]=v.cielo,capas=[...termos(v).map(r=>({s:v.serie(r.id,97),ahora:grados(r.temp),u:'°',minimo:4,amb:!r.fuera})),...v.consumo==null?[]:[{s:v.watts(289).reduce((r,x,i)=>{if(i%3===0)r.push(x);return r},[]),ahora:v.consumo,u:' W',minimo:300}]];
 const dia=v.h>6.5&&v.h<20.9,p=dia?(v.h-6.5)/14.4:(v.h+24-20.9)%24/9.6;
 const dibujo=capas.map((c,i)=>{
  const base=k.base(i),amp=k.amp,s=[...c.s];if(Number.isFinite(c.ahora)){if(s.length)s[s.length-1]=c.ahora;else s.push(c.ahora,c.ahora)}
  const lo=Math.min(...s),hi=Math.max(...s),medio=(lo+hi)/2,r=Math.max(hi-lo,c.minimo);
  const ys=(s.length?s:[0,0]).map(t=>base+amp/2-(s.length?(t-medio)/r:0)*amp),n=ys.length;
  // Suaviza el paso entre lecturas; los bordes siguen más allá para cubrir el vaivén.
  const suave=ys.map((_,j)=>{const w=ys.slice(Math.max(0,j-1),j+2);return w.reduce((a,b)=>a+b)/w.length});
  const f=t=>c.u==='°'?decimal(t,1)+'°':Math.round(t)+' W';
  return`<g class="${c.amb?'amb':''}"><path d="M-60 1200V${suave[0].toFixed(1)}${suave.map((y,j)=>`L${(j/(n-1)*1920).toFixed(1)} ${y.toFixed(1)}`).join('')}H1980V1200Z" fill="${mezcla(bajo,'#0a1030',.12+.72*i/Math.max(1,capas.length-1))}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>${c.s.length?`<text x="${v.flip?100:1820}" y="${Math.round(base+amp+38)}" text-anchor="${v.flip?'start':'end'}" font-size="28" opacity=".85">${tr('entre {0} y {1}',f(lo),f(hi))}</text>`:''}</g>`}).join('');
 return{fondo:`linear-gradient(${alto},${bajo} 62%)`,escena:`<circle cx="${Math.round(300+p*1320)}" cy="${Math.round(470-Math.sin(p*Math.PI)*110)}" r="105" fill="${dia?'#ffe3b0':'#dfe4ff'}" opacity=".24"/><g fill="#fff" font-family="Figtree">${dibujo}${capas.some(c=>c.s.length)?[-18,-12,-6].map(x=>{const d=new Date(+v.ahora+x*36e5);return`<text x="${1920+x*80}" y="1034" font-size="24" text-anchor="middle" opacity=".7">${enHora(d)}</text>`}).join(''):''}</g>`};
},
constelacion(v){
 const X=x=>v.flip?1920-x:x;let s=7;const azar=()=>(s=s*16807%2147483647)/2147483647;
 const cielo=Array.from({length:260},()=>`<circle cx="${Math.round(azar()*2040-60)}" cy="${Math.round(azar()*1200-60)}" r="${(azar()**3*2.4+.5).toFixed(1)}" opacity="${(.2+azar()*.55).toFixed(2)}"/>`).join('');
 const une=l=>l.length>1?`<path d="M${l.map(([x,y])=>[X(x),y]).join('L')}"/>`:'';
 const punta=(x,y,r,c)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}" fill="${c}"/>`;
 const n=v.equipos.length,T=termos(v),centro=ESTRELLAS;
 return{fondo:'radial-gradient(circle at 62% 35%,#1d2b5c,#0d1536 50%,#050817)',escena:`<defs><radialGradient id="halo"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe3a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe3a8" stop-opacity="0"/></radialGradient><radialGradient id="via"><stop offset="0" stop-color="#8f86cf" stop-opacity=".34"/><stop offset="1" stop-color="#6f7fd0" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="1000" cy="480" rx="1300" ry="210" fill="url(#via)" transform="rotate(${v.flip?24:-24} 1000 480)"/><g fill="#dfe6ff">${cielo}</g>
 <g fill="none" stroke="#8fa2e8" stroke-opacity=".45" stroke-width="2">${une(centro.slice(0,Math.min(4,n)))}${une(centro.slice(4,n))}${une(PLANETAS.slice(0,T.length))}${v.abajo?'<path d="M-60 905Q960 830 1980 905" stroke="#ffe3a8"/>':''}</g>
 ${v.equipos.map((q,i)=>{const x=X(centro[i][0]),y=centro[i][1],on=brilla(q);return`<g class="${fijo(q)}">${on?`<circle cx="${x}" cy="${y}" r="90" fill="url(#halo)"/>`:''}${punta(x,y,on?36:21,q.clase==='warn'?'#ffb36b':on?'#fff3d6':'#8d9bd0')}</g>`}).join('')}
 ${T.map((r,i)=>{const g=r.c,t=Number.isFinite(g)?Math.max(0,Math.min(1,(g-14)/16)):.5;return`<g class="${r.fuera?'':'amb'}"><circle cx="${X(PLANETAS[i][0])}" cy="${PLANETAS[i][1]}" r="42" fill="url(#halo)" opacity=".6"/><circle cx="${X(PLANETAS[i][0])}" cy="${PLANETAS[i][1]}" r="${Math.round(12+t*14)}" fill="${t<.5?mezcla('#7fbcff','#fff1d6',t*2):mezcla('#fff1d6','#ff9a55',t*2-1)}"/></g>`}).join('')}`};
},
acuario(v){
 const o=v.oscuro,m=(a,b)=>mezcla(a,b,o),X=x=>v.flip?1920-x:x;
 const alga=(x,c,h)=>`<path d="M${x} 1010q-40 ${-h/3} 0 ${-h/1.7}t0 ${-h/2.5}q34 ${h/4} 6 ${h/2.3}t18 ${h/1.8}Z" fill="${c}"/>`;
 return{fondo:`linear-gradient(${m('#1f9fb8','#0c3a55')},${m('#0f6590','#082a47')} 50%,${m('#0a2f5c','#051a33')})`,escena:`<defs><linearGradient id="rayo" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${(.2-.14*o).toFixed(2)}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 ${[[300,180],[760,120],[1150,220],[1600,140]].map(([x,w])=>`<path d="M${x}-60h${w}l-280 960h${-w*1.6}Z" fill="url(#rayo)"/>`).join('')}
 ${alga(70,m('#2fa37c','#1a5a4a'),300)}${alga(1850,m('#2fa37c','#1a5a4a'),330)}${alga(745,m('#1f7f6a','#134a40'),170)}${alga(1190,m('#1f7f6a','#134a40'),150)}
 <path d="M-60 880Q300 835 640 872T1300 865T1980 855V1200H-60Z" fill="${m('#d8b98a','#4d4a4c')}"/><path d="M-60 1010Q500 975 1000 1012T1980 1000V1200H-60Z" fill="${m('#c9a878','#434146')}"/>
 ${termos(v).map((r,i)=>{const[x,y]=BURBUJAS[i];return`<g class="${r.fuera?'':'amb'}"><circle cx="${X(x)}" cy="${y}" r="98" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><path d="M${X(x)-64} ${y-50}q12-20 30-26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>`}).join('')}`};
},
neon(v){
 const muro='<defs><pattern id="muro" width="240" height="92" patternUnits="userSpaceOnUse"><rect width="240" height="92" fill="#0c0911"/><rect x="3" y="3" width="114" height="40" rx="3" fill="#1d1722"/><rect x="123" y="3" width="114" height="40" rx="3" fill="#211a27"/><rect x="-57" y="49" width="114" height="40" rx="3" fill="#1a141f"/><rect x="63" y="49" width="114" height="40" rx="3" fill="#201926"/><rect x="183" y="49" width="114" height="40" rx="3" fill="#1a141f"/></pattern><radialGradient id="reflejo"><stop offset="0" stop-color="#b03a8c" stop-opacity=".3"/><stop offset="1" stop-color="#b03a8c" stop-opacity="0"/></radialGradient></defs>';
 // Brillo con trazos superpuestos: un filtro de desenfoque sería pesado para la tele.
 const tubo=(d,c)=>[[34,.07],[22,.13],[13,.3],[6,1]].map(([w,o])=>`<g stroke="${c}" stroke-width="${w}" opacity="${o}">${d}</g>`).join('');
 const T=termos(v).length,x=v.flip?110:1120;
 return{fondo:'#0c0911',escena:`${muro}<rect x="-60" y="-60" width="2040" height="1200" fill="url(#muro)"/><ellipse cx="${v.flip?1450:470}" cy="300" rx="900" ry="520" fill="url(#reflejo)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${T?tubo(`<rect x="${x}" y="95" width="690" height="${T>2?385:210}" rx="46"/>`,'#8fe9ff'):''}
 ${v.equipos.map((q,i)=>{const on=brilla(q),cx=200+i*217,c=q.clase==='warn'?'#ff7a4d':NEONES[q.tono||i%4];return`<g class="${fijo(q)}">${(on?d=>tubo(d,c):d=>`<g stroke="#4a4052" stroke-width="5">${d}</g>`)(`<circle cx="${v.flip?1920-cx:cx}" cy="645" r="72"/>`)}</g>`}).join('')}</g>`};
},
cuarzo(v){
 const noche=v.oscuro>.5,tinta=noche?'#5fe3d2':'#052a2c',G=noche?.1:.08,X=(x,w=0)=>v.flip?1920-x-w:x;
 const semana=DIAS.map(d=>norma(tr(d)).slice(0,2).toUpperCase()).map((d,i)=>{const hoy=i===v.ahora.getDay(),x=(v.flip?1000:110)+i*118;return(hoy?`<rect x="${x}" y="92" width="92" height="54" rx="10"/>`:'')+`<text x="${x+46}" y="133" font-size="42" text-anchor="middle" font-family="Saira" ${hoy?`fill="${noche?'#062024':'#3fd0c0'}"`:'opacity=".3"'}>${d}</text>`}).join('');
 // 24 barras: consumo medio por hora, o la temperatura de afuera.
 const w=v.consumo!=null,s=(w?v.watts(289):v.fuera?v.serie(v.fuera.id,289):[]).slice(1),b=s.length?Array.from({length:24},(_,i)=>s.slice(i*12,i*12+12).reduce((a,x)=>a+x,0)/12):[],lo=w?0:Math.min(...b)-1,r=Math.max(Math.max(...b)-lo,w?100:4);
 const barras=(w||b.length?`<text x="${X(1090,720)}" y="893" font-size="30" font-family="Saira">${w?tr('Consumo, ahora {0} W',v.consumo):tr('Afuera, últimas 24 horas')}</text>`:'')+b.map((x,i)=>{const n=Math.max(1,Math.round((x-lo)/r*6));return[0,1,2,3,4,5].map(j=>`<rect x="${X(1090,720)+i*30}" y="${990-j*16}" width="24" height="12" ${j<n?'':`opacity="${G}"`}/>`).join('')}).join('');
 return{fondo:'#071314',escena:`<defs><radialGradient id="lcd" cx=".5" cy=".45" r=".8">${(noche?['#0b3a3c','#08292d','#051a1e']:['#3fd0c0','#1c9a97','#0a6a6f']).map((c,i)=>`<stop offset="${i*.55}" stop-color="${c}"/>`).join('')}</radialGradient></defs><rect x="50" y="50" width="1820" height="980" rx="60" fill="url(#lcd)"/>
 <g fill="${tinta}">${semana}<path d="M110 552H1810M110 838H1810" stroke="${tinta}" stroke-width="4"/>${barras}</g>`};
}};
const NEONES={0:'#ffe07a',1:'#8dffb0',2:'#ff8fd0',3:'#7fdcff',frio:'#7fdcff',calor:'#ff9a7a'};
if(typeof module!=='undefined')module.exports={LIENZOS,acuarioDe,sumar};
