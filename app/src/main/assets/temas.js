// Escenas de los temas Órbita y Pixel: SVG de 1920x1080 detrás del contenido.
const pixeles=(mapa,colores,x,y,u)=>mapa.map((fila,j)=>[...fila].map((c,i)=>colores[c]?`<rect x="${x+i*u}" y="${y+j*u}" width="${u+.5}" height="${u+.5}" fill="${colores[c]}"/>`:'').join('')).join('');
const TINTES={s:'#ffd88f',l:'#dfe4ff',n:'#eef1f7',a:'#a9d8ff',b:'#ffffff',g:'#c3cbdc'};
const M_SOL=['.....ss.....','.s........s.','...ssssss...','..ssssssss..','s.ssssssss.s','s.ssssssss.s','..ssssssss..','...ssssss...','.s........s.','.....ss.....'],
M_LUNA=['....llll....','...lll......','..lll.......','..lll.......','..lll.......','..llll....l.','...llllllll.','.....llll...'],
M_NUBE=['....nnnn....','..nnnnnnnn..','.nnnnnnnnnn.','nnnnnnnnnnnn','nnnnnnnnnnnn'],
M_AGUA=[...M_NUBE,'............','..a..a..a...','.a..a..a....'],M_NIEVE=[...M_NUBE,'............','..b...b...b.','....b...b...'],M_RAYO=[...M_NUBE,'.....sss....','....sss.....','.....ss.....','....ss......'],
M_NIEBLA=[...M_NUBE,'............','.gggggggggg.','............','...gggggg...'],M_VIENTO=['.....ggg....','........g...','gggggggg....','............','ggggggggggg.','...........g','.ggggggggg..'],
detras=c=>['.......ccc..','......ccccc.','.....ccccccc','...nnnnccccc','..nnnnnncccc','.nnnnnnnnnc.','nnnnnnnnnnn.','nnnnnnnnnnn.'].map(f=>f.replaceAll('c',c));
const M_TIEMPO={sunny:M_SOL,'clear-night':M_LUNA,partlycloudy:detras('s'),'partlycloudy-night':detras('l'),cloudy:M_NUBE,fog:M_NIEBLA,rainy:M_AGUA,pouring:M_AGUA,snowy:M_NIEVE,'snowy-rainy':M_AGUA,hail:M_NIEVE,lightning:M_RAYO,'lightning-rainy':M_RAYO,windy:M_VIENTO,'windy-variant':M_VIENTO,exceptional:M_RAYO};
function tiempoPixel(clave){const m=M_TIEMPO[clave]??M_NUBE;return pixeles(m,TINTES,0,(48-m.length*4)/2,4)}

const M_ICONO={ac:['##########','#........#','#.######.#','##########','..........','.#..#..#..','.#..#..#..','#...#...#.'],
luz:['...####...','..######..','.########.','.########.','.########.','..######..','...####...','..........','...####...','....##....'],
puerta:['.########.','.#......#.','.#......#.','.#......#.','.#....#.#.','.#....#.#.','.#......#.','.#......#.','.#......#.','##########'],
ventana:['##########','#...##...#','#...##...#','#...##...#','##########','##########','#...##...#','#...##...#','#...##...#','##########'],
refri:['.########.','.#......#.','.#.#....#.','.########.','.#......#.','.#.#....#.','.#.#....#.','.#......#.','.########.','..#....#..'],
agua:['....##....','....##....','...####...','..######..','.########.','.########.','.########.','.########.','..######..','...####...'],
robot:['...####...','.########.','.##....##.','###....###','##########','##########','#........#','.########.','.########.','...####...'],
mascota:['.##....##.','.##....##.','...#..#...','##.#..#.##','##......##','...####...','..######..','.########.','.########.','..##..##..'],
bateria:['..........','..........','#########.','#.......#.','#.##.##.##','#.##.##.##','#.......#.','#########.','..........','..........'],
enchufe:['..##..##..','..##..##..','..##..##..','.########.','.########.','.########.','..######..','...####...','....##....','....##....'],
candado:['...####...','..#....#..','..#....#..','..#....#..','##########','##########','####..####','####..####','##########','##########'],
persona:['...####...','...####...','...####...','...####...','..........','..######..','.########.','##########','##########','##########'],
tv:['##########','#........#','#........#','#........#','#........#','#........#','##########','....##....','..######..','..........'],
lavadora:['##########','#.##...#.#','##########','#...##...#','#..#..#..#','#.#.##.#.#','#.#.##.#.#','#..#..#..#','#...##...#','##########'],
termo:['..######..','.########.','.##....##.','.########.','.###..###.','.##.##.##.','.###..###.','.########.','..######..','..#....#..'],
encimera:['##########','#........#','#.##..##.#','#.##..##.#','#........#','#........#','#.##..##.#','#.##..##.#','#........#','##########'],
horno:['##########','#.#.#.##.#','##########','#........#','#.######.#','#.#....#.#','#.#....#.#','#.######.#','#........#','##########'],
lavavajillas:['##########','#.##.....#','##########','#..#..#..#','#........#','#.######.#','#.######.#','#..####..#','#........#','##########'],
ventilador:['...##.....','..####....','..####.##.','...##.####','....######','######....','####.##...','.##.####..','....####..','.....##...'],
lampara:['...####...','...####...','..######..','..######..','.########.','.########.','....##....','....##....','....##....','..######..'],
parlante:['.########.','.#......#.','.#..##..#.','.#......#.','.#..##..#.','.#.####.#.','.#.####.#.','.#..##..#.','.#......#.','.########.'],
camara:['..........','..........','#######..#','#######.##','##########','##########','#######.##','#######..#','..........','..........'],
movimiento:['......##..','.......##.','...##...##','....##..##','##..##..##','##..##..##','....##..##','...##...##','.......##.','......##..'],
alarma:['....##....','.########.','.########.','.######.#.','.#####.##.','.#.##.###.','.##..####.','..######..','...####...','....##....'],
humo:['....#.....','....##....','...###....','.#.####...','.##.####..','.########.','####..####','###....###','.##....##.','..######..'],
planta:['.......###','##...#####','####.####.','#########.','.######...','...###....','....##....','....##....','....##....','..######..'],
temperatura:['....##....','...#..#...','...#..#...','...####...','...####...','...####...','..######..','..######..','..######..','...####...'],
sol:['....##....','.#......#.','...####...','..######..','#.######.#','#.######.#','..######..','...####...','.#......#.','....##....'],
energia:['.....###..','....###...','...###....','..###.....','.#######..','..#######.','.....###..','....###...','...###....','...##.....'],
computador:['..........','.########.','.#......#.','.#......#.','.#......#.','.#......#.','.########.','..........','##########','##########'],
router:['..######..','.#......#.','...####...','..#....#..','....##....','....##....','##########','#.#.#....#','##########','..........'],
telefono:['..######..','..#....#..','..#....#..','..#....#..','..#....#..','..#....#..','..#....#..','..######..','..##..##..','..######..'],
cortina:['##########','.#......#.','.########.','.#......#.','.########.','.#......#.','.########.','....##....','....##....','...####...'],
garaje:['....##....','..######..','##########','#........#','#.######.#','#.#....#.#','#.######.#','#.#....#.#','#.######.#','#.#....#.#'],
sensor:['...####...','.##....##.','.#......#.','#.....#..#','#....#...#','#...##...#','#...##...#','.#......#.']};
function iconoPixel(icono){const m=M_ICONO[icono]??M_ICONO.sensor;return pixeles(m,{'#':'currentColor'},0,Math.round((50-m.length*5)/2),5)}

const horaDe=x=>{const d=new Date(x);return d.getHours()+d.getMinutes()/60};
// Anillo de 24 horas: mediodía arriba, medianoche abajo.
const COLORES=['#9ad4ff','#ffb199','#9fe0c4','#d9c2ff'];
// agenda: con calendario, marca los eventos de las próximas 24 horas; su texto ocupa el lugar del sol.
function anillo(ahora,sol,porHora,flip,agenda){
 const X=flip?1380:540,Y=540,R=410,h=ahora.getHours()+ahora.getMinutes()/60;
 const pt=(h,r)=>{const a=h/12*Math.PI+Math.PI/2;return[X+Math.cos(a)*r,Y+Math.sin(a)*r].map(v=>v.toFixed(1))};
 const arco=(a,b,color,extra='')=>`<path d="M${pt(a,R)}A${R} ${R} 0 ${(b-a+24)%24>12?1:0} 1 ${pt(b,R)}" stroke="${color}" ${extra}/>`;
 const s=sol?.a??{},okS=Number.isFinite(horaDe(s.next_rising))&&Number.isFinite(horaDe(s.next_setting)),sale=okS?horaDe(s.next_rising):6.5,pone=okS?horaDe(s.next_setting):20.9;
 const largo=(pone-sale+24)%24,va=(h-sale+24)%24,dia=va<largo,p=pt(h,R);
 const min=okS?Math.round((new Date(dia?s.next_setting:s.next_rising)-ahora)/6e4):-1;
 const marcas=[0,3,6,9,12,15,18,21].map(x=>{
  if(Math.min((x-h+24)%24,(h-x+24)%24)<1.2)return''; // el sol pasa por encima
  const f=(porHora??[]).find(p=>new Date(p.datetime)>ahora&&new Date(p.datetime)-ahora<=864e5&&new Date(p.datetime).getHours()===x),[a,b]=pt(x,R-66),t=Number.isFinite(f?.temperature);
  return(t?`<text x="${a}" y="${b}" font-size="32">${Math.round(f.temperature)}°</text>`:'')+(t||x%6===0?`<text x="${a}" y="${+b+(t?28:8)}" font-size="24" opacity=".7">${soloHora(x)}</text>`:'');
 }).join('');
 return`<g fill="none" stroke-width="14" stroke-linecap="round">${arco(pone,sale,'#7f9bd0','opacity=".45"')}${arco(sale,pone,'#ffd88f','opacity=".35"')}${dia&&va>.05?arco(sale,h,'#ffd88f'):''}</g>
 <circle cx="${p[0]}" cy="${p[1]}" r="56" fill="${dia?'#ffd88f':'#dfe4ff'}" opacity=".22"/><circle cx="${p[0]}" cy="${p[1]}" r="30" fill="${dia?'#ffecc2':'#eef0ff'}"/>
 <g fill="#f3f4f6" text-anchor="middle">${marcas}${(agenda??[]).filter(e=>!e.todo&&e.desde>ahora&&e.desde-ahora<864e5).map(e=>{const[a,b]=pt(horaDe(e.desde),R);return`<circle cx="${a}" cy="${b}" r="13" fill="${COLORES[e.color%4]}" stroke="#14294a" stroke-width="5"/>`}).join('')}${min>0&&!agenda?`<text x="${X}" y="${Y+250}" font-size="30" opacity=".85">${tr(dia?'Se pone el sol en {0}':'Sale el sol en {0}',plazo(min))}</text>`:''}</g>`;
}

const M_CASA=['............rr............','..........rrrrrr..........','........rrrrrrrrrr........','......rrrrrrrrrrrrrr......','....rrrrrrrrrrrrrrrrrr....','..rrrrrrrrrrrrrrrrrrrrrr..','...wwwwwwwwwwwwwwwwwwww...','...w1111wwwwwwwwww2222w...','...w1111wwooooooww2222w...','...w1111wwoppppoww2222w...','...wwwwwwwoppppowwwwwww...','...wwwwwwwoppppowwwwwww...','...wwwwwwwoppppowwwwwww...'];
// h: hora en la escala del cielo. La casa muestra las luces y la puerta reales.
function casaPixel(h,casa,flip,conDias){
 const noche=h<6.5||h>20.9,p=noche?(h+24-20.9)%24/9.6:(h-6.5)/14.4,x0=flip?60:1190,u=22,vidrio=noche?'#2a2550':'#7fb0cf',luz='#ffd88f';
 const alto=conDias?90:300,cx=Math.round((x0+p*400)/8)*8,cy=Math.round((400-Math.sin(p*Math.PI)*alto-(conDias?40:0))/8)*8;
 const estrellas=noche?Array.from({length:90},(_,i)=>[i*733%1900,i*397%690,i]).filter(([x,y])=>flip?x<860:x>1060).map(([x,y,i])=>`<rect x="${x}" y="${y}" width="8" height="8" fill="#cfd4ff" opacity="${.25+i%5/10}"/>`).join(''):'';
 const suelo=noche?'#1f2b45':'#2f5a54';
 return`<g shape-rendering="crispEdges">${estrellas}${pixeles(noche?M_LUNA:M_SOL,TINTES,cx,cy,12)}<rect x="-100" y="726" width="2120" height="500" fill="${suelo}"/>${Array.from({length:33},(_,i)=>`<rect x="${i*66-100}" y="712" width="22" height="16" fill="${suelo}"/>`).join('')}
 ${pixeles(M_CASA,{r:noche?'#8c4a5f':'#b5586a',w:noche?'#4a4478':'#d9cfe0',o:'#2a2550',1:casa.luces>0?luz:vidrio,2:casa.luces>1?luz:vidrio,p:casa.puerta?luz:'#6b4560'},x0,440,u)}</g>`;
}
if(typeof module!=='undefined')module.exports={M_ICONO,M_CASA,M_TIEMPO,anillo};
