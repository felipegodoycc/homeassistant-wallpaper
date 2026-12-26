// Lógica compartida por el salvapantallas y la página de configuración.
// Entidad: {s: estado, a: atributos}. Config:
// {plano:{punto:[ids]}, solo en Mi casa, exterior:{temp,hum,clima,agenda:[calendarios], que reemplaza al pronóstico, solo: true para ver el calendario sin temperatura}, ambientes:[{nombre,temp,hum}], equipos:[{nombre,ids,detalle:[datos que se suman al estado],icono,aviso:{id,cond,valor,texto}}], dia y noche: % de brillo, idioma: sin él manda el del equipo, doce: true para hora de 12 horas, tema, plantilla (solo en Cielo), rotar: false para no alternar, consumo:[sensores de potencia que se suman]}
// Afuera muestra el sensor (temp y hum) o, si clima tiene una entidad, solo el clima.
if(typeof module!=='undefined')Object.assign(globalThis,require('./idiomas.js'));
const MAX_AMBIENTES=6,MAX_EQUIPOS=24,MAX_DATOS=3;
const PLANTILLAS={ligera:{nombre:'Ligera',ambientes:3,equipos:0},normal:{nombre:'Normal',ambientes:3,equipos:8},densa:{nombre:'Densa',ambientes:6,equipos:15}};
const TEMAS={cielo:{nombre:'Cielo',texto:'El cielo cambia con la hora.'},orbita:{nombre:'Órbita',texto:'Un anillo de 24 horas con el sol. Con el clima, muestra la temperatura de cada hora.',ambientes:3,equipos:8},pixel:{nombre:'Pixel',texto:'Una casa de videojuego que muestra tus luces y tu puerta.',ambientes:3,equipos:8},tinta:{nombre:'Tinta',texto:'Fondo negro. Es el que menos luz emite.',ambientes:3,equipos:8},
 analogico:{nombre:'Analógico',texto:'Reloj de agujas, medidores y luces piloto. Sin sensores de consumo, muestra la humedad.',ambientes:3,equipos:8,lienzo:true},cordillera:{nombre:'Cordillera',texto:'Cada cerro es la temperatura de un ambiente en las últimas 24 horas.',ambientes:3,equipos:8,lienzo:true,historial:true},
 constelacion:{nombre:'Constelación',texto:'Lo que está encendido brilla como una estrella.',ambientes:3,equipos:8,lienzo:true},acuario:{nombre:'Acuario',texto:'Cada dispositivo es un animal: nada si está encendido y descansa si no.',ambientes:3,equipos:8,lienzo:true},
 neon:{nombre:'Neón',texto:'Letreros que se prenden y apagan con tus dispositivos.',ambientes:3,equipos:8,lienzo:true},cuarzo:{nombre:'Cuarzo',texto:'Un reloj digital de los 80. Muestra la temperatura de afuera en las últimas 24 horas y de noche se invierte.',ambientes:3,equipos:8,lienzo:true,historial:true},
 plano:{nombre:'Mi casa',texto:'Un plano de tu casa que se ilumina con tus luces.',ambientes:3,equipos:8,lienzo:true}};
const unEvento=tema=>['orbita','cuarzo'].includes(tema); // muestran un evento a la vez
const plantillaDe=c=>c.tema?TEMAS[c.tema]:PLANTILLAS[c.plantilla??'normal'];
const NOCHE={min:15,max:60,normal:38},DIA={min:30,max:100,normal:80}; // % de brillo; el tope de noche cuida la pantalla
const I={
ac:'<rect x="2.5" y="5" width="19" height="8" rx="2"/><path d="M6 10h12M7 16c0 2-1 3-2 3M12 16v4M17 16c0 2 1 3 2 3"/>',
luz:'<path d="M9.5 18h5M10.5 21h3M9 15a6.5 6.5 0 1 1 6 0z"/>',
puerta:'<path d="M3 21h18M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M14.5 12v1"/>',
ventana:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/>',
refri:'<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 9.5h12M9 5.5v1.5M9 12.5v3"/>',
agua:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
robot:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="2.5"/><path d="M6 16.5h12"/>',
mascota:'<path d="M4 12h16l1.5 7h-19zM8 12a4 4 0 0 1 8 0"/>',
bateria:'<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3M6 10.5v3M9.5 10.5v3M13 10.5v3"/>',
enchufe:'<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>',
candado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
persona:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
tv:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8"/>',
lavadora:'<rect x="4" y="2.5" width="16" height="19" rx="2"/><circle cx="12" cy="13.5" r="5"/><path d="M7.500 6h2M15.500 6h1M8.500 14c1.500-1.200 2.500 1 4 0s2-.5 3 0"/>',
termo:'<rect x="6.5" y="2.5" width="11" height="16" rx="3.5"/><circle cx="12" cy="12.5" r="2.3"/><path d="M10 6.5h4M9.5 18.5v3M14.5 18.5v3"/>',
encimera:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="8.3" cy="8.3" r="2.4"/><circle cx="15.9" cy="8.3" r="1.5"/><circle cx="8.3" cy="15.9" r="1.5"/><circle cx="15.9" cy="15.9" r="2.4"/>',
horno:'<rect x="3.5" y="3" width="17" height="18" rx="2"/><path d="M3.5 8.5h17M7 5.8h.01M10.5 5.8h.01M14 5.8h3"/><rect x="7" y="11.5" width="10" height="6" rx="1"/>',
lavavajillas:'<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M4 7h16M7.5 4.8h2M7 13h10a5 5 0 0 1-10 0zM10 10.5v-.5M14 10.5v-.5"/>',
ventilador:'<circle cx="12" cy="12" r="1.6"/><path d="M12 10.4C9.6 7.4 10 3 13 3s3.6 4.2.4 8.2"/><path d="M12 10.4C9.6 7.4 10 3 13 3s3.6 4.2.4 8.2" transform="rotate(120 12 12)"/><path d="M12 10.4C9.6 7.4 10 3 13 3s3.6 4.2.4 8.2" transform="rotate(240 12 12)"/>',
lampara:'<path d="M8 3h8l3 9H5zM12 12v9M8 21h8"/>',
parlante:'<rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14.5" r="3.5"/><path d="M12 7h.01"/>',
camara:'<rect x="2.5" y="6.5" width="13" height="11" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>',
movimiento:'<circle cx="6.5" cy="12" r="2.5"/><path d="M12 7.5a6.5 6.5 0 0 1 0 9M15.5 4.5a11 11 0 0 1 0 15"/>',
alarma:'<path d="M12 3l8 3v5.5c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.5V6zM8.5 12l2.5 2.5 4.5-5"/>',
humo:'<path d="M12.5 2.5c.5 4 5.5 6.5 5.5 11.5a6 6 0 0 1-12 0c0-2.5 1.3-4.2 2.5-5.5.2 1.5.8 2.5 2 3 .2-3.5.5-6.5 2-9z"/>',
planta:'<path d="M12 21v-9M12 15.5C7 15.5 4.5 12.5 4.5 8.5 9.5 8.5 12 11.5 12 15.5zM12 12c0-4.5 2.5-7.5 7.5-7.5 0 4.5-2.5 7.5-7.5 7.5zM8 21h8"/>',
temperatura:'<path d="M9.5 13.8V5a2.5 2.5 0 0 1 5 0v8.8a4.3 4.3 0 1 1-5 0zM12 8.5v8.5"/>',
sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12h2.5M19 12h2.5M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7l1.7-1.7M17 7l1.7-1.7"/>',
energia:'<path d="M13.5 2.5L5 13.5h6L10.5 21.5 19 10.5h-6z"/>',
computador:'<rect x="5" y="4.5" width="14" height="10.5" rx="1.5"/><path d="M5 15l-2.5 4.5h19L19 15"/>',
router:'<rect x="3" y="14.5" width="18" height="6" rx="2"/><path d="M7 17.5h.01M10.5 17.5h.01M12 14.5v-3M8.5 9a5 5 0 0 1 7 0M5.5 6a9.2 9.2 0 0 1 13 0"/>',
telefono:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
cortina:'<path d="M3 4h18M5 4v12h14V4M5 8h14M5 12h14M12 16v4"/>',
garaje:'<path d="M3 21V9l9-5.5L21 9v12M7 21v-9h10v9M7 15h10M7 18h10"/>',
sensor:'<path d="M4 17a8.5 8.5 0 1 1 16 0M12 15l4-5"/><circle cx="12" cy="15.500" r="1.500"/>'};
const ICONOS={ac:'Clima',luz:'Luz',puerta:'Puerta',ventana:'Ventana',refri:'Refrigerador',agua:'Agua',robot:'Aspiradora',mascota:'Mascota',bateria:'Batería',enchufe:'Enchufe',candado:'Cerradura',persona:'Persona',tv:'Televisor',lavadora:'Lavadora o secadora',termo:'Termotanque',encimera:'Encimera',horno:'Horno',lavavajillas:'Lavavajillas',ventilador:'Ventilador',lampara:'Lámpara',parlante:'Parlante',camara:'Cámara',movimiento:'Movimiento',alarma:'Alarma',humo:'Humo o fuego',planta:'Planta',temperatura:'Termómetro',sol:'Luz natural',energia:'Electricidad',computador:'Computador',router:'Red o router',telefono:'Teléfono o tablet',cortina:'Cortina o persiana',garaje:'Garaje',sensor:'Medidor'};
const CONDICIONES={encendido:'está abierto o encendido',menor:'baja de',mayor:'sube de',distinto:'es distinto de',contiene:'contiene'};
const APERTURAS=['door','window','garage_door','opening'];

// Íconos del tiempo, en colores. Lienzo de 48x48.
const SOL='<g stroke="#ffd88f" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="24" r="9" fill="#ffd88f" stroke="none"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.500 3.500M33.900 33.900l3.500 3.500M10.6 37.400l3.500-3.500M33.900 14.100l3.500-3.500"/></g>',
LUNA='<path d="M29 7a17.500 17.500 0 1 0 13 25A15.500 15.500 0 0 1 29 7z" fill="#dfe4ff"/>',NUBE='<path d="M14 37a8.500 8.500 0 0 1-.6-17A11.500 11.500 0 0 1 35.600 19 9.100 9.100 0 0 1 35 37z" fill="#eef1f7"/>',
ALTA=`<g transform="translate(0 -7)">${NUBE}</g>`,TRAS=x=>`<g transform="translate(17 -3) scale(.72)">${x}</g><g transform="translate(-3 4)">${NUBE}</g>`,
GOTAS='<path d="M16 35l-2.500 7M25 35l-2.500 7M34 35l-2.500 7" stroke="#a9d8ff" stroke-width="3" stroke-linecap="round"/>',COPOS='<g fill="#fff"><circle cx="15" cy="37" r="2.400"/><circle cx="24" cy="42" r="2.400"/><circle cx="33" cy="37" r="2.400"/></g>',
RAYO='<path d="M26 27l-8 11h5.500l-2.500 8 9-11.500h-5.500l3.500-7.500z" fill="#ffd88f"/>',RAYAS='<path d="M8 36h32M13 43h22" stroke="#d5dbe8" stroke-width="3" stroke-linecap="round"/>',
VIENTO='<path d="M5 18h23a5.500 5.500 0 1 0-5.500-5.500M5 26h33a5.500 5.500 0 1 1-5.500 5.500M5 34h17a4.500 4.500 0 1 1-4.500 4.500" fill="none" stroke="#eef1f7" stroke-width="3" stroke-linecap="round"/>';
const TIEMPO={sunny:['despejado',SOL],'clear-night':['despejado',LUNA],partlycloudy:['parcialmente nublado',TRAS(SOL)],cloudy:['nublado',NUBE],fog:['niebla',ALTA+RAYAS],rainy:['lluvia',ALTA+GOTAS],pouring:['lluvia fuerte',ALTA+GOTAS],
 snowy:['nieve',ALTA+COPOS],'snowy-rainy':['aguanieve',ALTA+GOTAS],hail:['granizo',ALTA+COPOS],lightning:['tormenta eléctrica',ALTA+RAYO],'lightning-rainy':['tormenta',ALTA+GOTAS+RAYO],windy:['viento',VIENTO],'windy-variant':['viento y nubes',VIENTO],exceptional:['tiempo extremo',ALTA+RAYO]};
// Texto, ícono y clave del ícono.
const tiempo=(s,noche)=>noche&&s==='partlycloudy'?[TIEMPO[s][0],TRAS(LUNA),'partlycloudy-night']:noche&&s==='sunny'?tiempo('clear-night'):Object.hasOwn(TIEMPO,s)?[...TIEMPO[s],s]:[String(s),NUBE,'cloudy'];
// La primera entidad de clima; la que Home Assistant crea sola usa la ubicación de la casa.
const climaDe=estados=>[...estados].find(([id,e])=>dominio(id)==='weather'&&hay(e))?.[0];

const norma=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').trim().replace(/\s+/g,' ').toLowerCase();
const dominio=id=>String(id??'').split('.')[0];
const hay=e=>!!e&&!['unavailable','unknown',''].includes(e.s);
const encendido=e=>hay(e)&&['on','open','opening','unlocked'].includes(e.s);
const decimal=(v,d)=>String(d==null?Math.round(v*10)/10:v.toFixed(d)).replace('.',tr(','));

// Tipo con que se filtra en el buscador; null para lo que rara vez sirve en pantalla.
const TIPOS={luz:'Luces',puerta:'Puertas y ventanas',clima:'Clima',temp:'Temperatura',hum:'Humedad',presencia:'Presencia',energia:'Energía',enchufe:'Interruptores',otro:'Otros'};
function tipoDe(id,e){
 const d=dominio(id),c=e.a.device_class;
 if(d==='number')return/^°/.test(e.a.unit_of_measurement??'')?'otro':null; // una temperatura programada, no medida
 if(d==='sensor')return c==='temperature'?'temp':c==='humidity'?'hum':['battery','power','energy','current','voltage','duration'].includes(c)?'energia':'otro';
 if(d==='binary_sensor')return[...APERTURAS,'lock'].includes(c)?'puerta':['motion','occupancy','presence','moving'].includes(c)?'presencia':'otro';
 return{light:'luz',cover:'puerta',lock:'puerta',climate:'clima',weather:'clima',fan:'clima',humidifier:'clima',water_heater:'clima',person:'presencia',device_tracker:'presencia',switch:'enchufe',input_boolean:'enchufe',vacuum:'otro',media_player:'otro',alarm_control_panel:'otro',input_number:'otro',sun:'otro'}[d]??null;
}

// Un termómetro o el atributo equivalente de una entidad de clima.
function medida(e,id,que){
 if(!hay(e))return NaN;
 if(dominio(id)==='weather')return parseFloat(e.a[que==='temp'?'temperature':'humidity']);
 if(dominio(id)==='climate')return parseFloat(e.a[que==='temp'?'current_temperature':'current_humidity']);
 return parseFloat(e.s);
}

// Para medidores y colores. Las entidades climate no dicen su unidad: nadie tiene 50 °C en la pieza.
function enCelsius(e,id){const v=medida(e,id,'temp'),u=e?.a.unit_of_measurement??e?.a.temperature_unit;return(u?u==='°F':v>50)?(v-32)/1.8:v}

// Estados de electrodomésticos (LG ThinQ, Home Connect, SmartThings). @ es la o/a del nombre.
const MARCHA={running:'En marcha',run:'En marcha',in_use:'En marcha',working:'Limpiando',detecting:'Detectando la carga',display_loadsize:'Detectando la carga',checking_turbidity:'Detectando suciedad',detergent_amount:'Midiendo detergente',dispensing:'Agregando detergente',add_drain:'Llenando',prewash:'Prelavando',soaking:'Remojando',wash:'Lavando',rinsing:'Enjuagando',rinse:'Enjuagando',spinning:'Centrifugando',spin:'Centrifugando',drying:'Secando',night_dry:'Secando',cool_down:'Enfriando',cooling:'Enfriando',refreshing:'Refrescando',steam:'Con vapor',steam_softening:'Con vapor',softening:'Suavizando',sterilize:'Esterilizando',wrinkle_care:'Cuidando arrugas',preheat:'Precalentando',preheating:'Precalentando',cook:'Cocinando',cooking_in_progress:'Cocinando'};
const ESTADOS={...MARCHA,power_off:'Apagad@',power_on:'Encendid@',initial:'En espera',initializing:'En espera',standby:'En espera',sleep:'En espera',ready:'List@',inactive:'Detenid@',stop:'Detenid@',pause:'En pausa',paused:'En pausa',rinse_hold:'Espera para enjuagar',reserved:'Programad@',end:'Terminó',done:'Terminó',complete:'Terminó',running_end:'Terminó',finish:'Terminó',finished:'Terminó',error:'Con un error',power_fail:'Sin energía',idle:'En reposo',charging:'Cargando',discharging:'Descargando'};
const restante=(id,e)=>e?.a.device_class==='timestamp'&&/restante|remaining/.test(norma(id+' '+(e.a.friendly_name??'')));
const plazo=m=>m<60?`${m} min`:m<2880?`${Math.floor(m/60)} h`+(m%60?` ${m%60} min`:''):tr('{0} días',Math.round(m/1440));

function texto(id,e,nombre='',ahora=new Date()){
 if(!hay(e))return tr('Sin datos');
 const d=dominio(id),c=e.a.device_class,s=e.s,on=s==='on';
 const o=/a$/i.test(nombre.trim().split(' ')[0])?'a':'o'; // Puerta abierta, Refrigerador abierto
 const T=t=>tr(t[s]??s);
 if(d==='climate'){
  const t=e.a.temperature;
  const x=T({off:'Apagado',cool:'Enfriando',heat:'Calefaccionando',heat_cool:'Automático',auto:'Automático',dry:'Deshumidificando',fan_only:'Ventilando'});
  return['cool','heat'].includes(s)&&t!=null?tr('{0} a {1}°',x,decimal(t)):x;
 }
 if(d==='vacuum')return T({docked:'En su base',cleaning:'Limpiando',returning:'Volviendo a su base',paused:'En pausa',idle:'Detenida',error:'Necesita ayuda'});
 if(d==='cover')return T({open:'Abiert'+o,closed:'Cerrad'+o,opening:'Abriendo',closing:'Cerrando'});
 if(d==='lock')return T({locked:'Con llave',unlocked:'Sin llave',locking:'Cerrando con llave',unlocking:'Quitando llave',jammed:'Trabada'});
 if(d==='person'||d==='device_tracker')return T({home:'En casa',not_home:'Afuera'});
 if(d==='media_player')return T({off:'Apagado',on:'Encendido',idle:'Encendido',standby:'En espera',playing:'Reproduciendo',paused:'En pausa',buffering:'Cargando contenido'});
 if(d==='binary_sensor'){
  if(APERTURAS.includes(c))return tr((on?'Abiert':'Cerrad')+o);
  if(c==='lock')return tr(on?'Sin llave':'Con llave');
  if(['motion','occupancy','presence','moving'].includes(c))return tr(on?'Con movimiento':'Sin movimiento');
  if(c==='battery')return tr(on?'Batería baja':'Batería normal');
  if(c==='connectivity')return tr(on?'Conectado':'Desconectado');
  if(['smoke','gas','carbon_monoxide','moisture','problem','safety','tamper'].includes(c))return tr(on?'Detectado':'Sin problemas');
 }
 if(d==='weather'){const t=tr(tiempo(s)[0]);return t[0].toUpperCase()+t.slice(1)}
 if(c==='enum'&&Object.hasOwn(ESTADOS,s))return s==='running'&&/lavadora|washer/.test(norma(id+' '+nombre))?tr('Lavando'):tr(ESTADOS[s].replace('@',o));
 if(c==='timestamp'&&Number.isFinite(Date.parse(s))){
  const m=(Date.parse(s)-ahora)/6e4;
  return restante(id,e)?m>0?tr('Quedan {0}',plazo(Math.ceil(m))):tr('Terminó'):m>=0?tr('En {0}',plazo(Math.ceil(m))):tr('Hace {0}',plazo(Math.floor(-m)));
 }
 if(s==='on'||s==='off')return tr((on?'Encendid':'Apagad')+o);
 const u=e.a.unit_of_measurement;
 if(u&&Number.isFinite(+s)){
  const seg={s:1,min:60,h:3600,d:86400}[u];
  if(c==='duration'&&seg){const m=Math.floor(+s*seg/60);return m>=60?`${Math.floor(m/60)} h`:`${m} min`}
  return decimal(+s)+(/^[%°]/.test(u)?'':' ')+u;
 }
 return s;
}

// Un dato que acompaña al estado: "1°C", "modo express apagado", "58 ciclos". Lleva nombre si solo no se entiende.
function dato(id,e,principal,ahora){
 const palabras=x=>String(x?.a.friendly_name??'').trim().split(/\s+/),a=palabras(e),b=palabras(principal).map(norma),k=a.findIndex((p,i)=>norma(p)!==b[i]);
 const nombre=(k<0?[]:a.slice(k)).join(' '),x=texto(id,e,nombre,ahora),t=x[0].toLowerCase()+x.slice(1),n=nombre&&nombre[0].toLowerCase()+nombre.slice(1);
 return!n?t:['on','off'].includes(e.s)&&[undefined,'switch','outlet'].includes(e.a.device_class)?`${n} ${t}`:!e.a.unit_of_measurement&&!e.a.device_class&&Number.isFinite(+e.s)?`${t} ${n}`:t;
}
// Lo demás que entrega el mismo aparato: se llama igual o su id empieza igual.
function parientes(estados,id){
 const claves=i=>[norma(estados.get(i)?.a.friendly_name).split(' ')[0],i.split('.')[1]?.split('_')[0]].filter(Boolean),mias=claves(id);
 return[...estados.keys()].filter(i=>i!==id&&!['button','event','update','image'].includes(dominio(i))&&claves(i).some(c=>mias.includes(c)));
}

// Aparatos que se reconocen por su nombre, en español o inglés.
const APARATOS=[['lavadora',/lavadora|secadora|washer|dryer|washing machine/],['lavavajillas',/lavavajilla|dishwasher/],['refri',/refrigerador|nevera|heladera|congelador|fridge|freezer/],['termo',/termotanque|calefont?\b|calentador|boiler|water heater/],['encimera',/encimera|anafe|vitroceramica|cooktop|\bhob\b|stove/],['horno',/\bhorno|\boven\b/],
 ['ventilador',/ventilador|\bfan\b/],['mascota',/comedero|mascota|pet feeder|litter/],['planta',/\bplantas?\b|\bplants?\b|maceta/],['parlante',/parlante|altavoz|speaker|\becho\b|homepod|sonos/],['tv',/\btele(visor)?\b|\btv\b/],['router',/router|\bwi-?fi\b|pi-hole/],['computador',/computador|ordenador|servidor|\bserver\b|\bpc\b|notebook|laptop/],['lampara',/lampara|velador|\blamps?\b/]];
function iconoDe(id,e,nombre=''){
 const c=e?.a?.device_class,d=dominio(id),n=norma(`${nombre} ${String(id??'').split('.')[1]??''} ${e?.a?.friendly_name??''}`.replaceAll('_',' ')),aparato=APARATOS.find(([,r])=>r.test(n))?.[0];
 if(c==='battery')return'bateria';
 if(['smoke','gas','carbon_monoxide'].includes(c))return'humo';
 if(['motion','occupancy','presence','moving'].includes(c))return'movimiento';
 if(d==='light')return/lampara|velador|\blamps?\b/.test(norma(nombre))?'lampara':'luz'; // un grupo de luces puede empezar por una lámpara
 if(d==='media_player')return c==='speaker'||aparato==='parlante'?'parlante':'tv';
 if(['sensor','binary_sensor','switch','input_boolean','number','select'].includes(d)&&aparato&&!['temperature','humidity','illuminance'].includes(c))return aparato;
 if(c==='window')return'ventana';if(['garage','garage_door'].includes(c))return'garaje';if(c==='lock')return'candado';
 if(APERTURAS.includes(c)||c==='gate')return'puerta';
 const porClase={moisture:'agua',water:'agua',humidity:'agua',temperature:'temperatura',illuminance:'sol',connectivity:'router',power:'energia',energy:'energia',current:'energia',voltage:'energia'}[c];
 return porClase??{climate:'ac',vacuum:'robot',lock:'candado',person:'persona',device_tracker:'persona',switch:'enchufe',fan:'ventilador',cover:'cortina',camera:'camara',alarm_control_panel:'alarma',water_heater:'termo',humidifier:'agua',sun:'sol'}[d]??'sensor';
}

function cumple(aviso,e,id,nombre){
 if(!hay(e))return false;
 // Los textos se buscan desde el inicio de una palabra: "on" también está dentro de "No motion".
 const crudo=norma(e.s),textos=enTodos(()=>norma(texto(id,e,nombre))),v=String(aviso.valor??'').trim(),b=norma(v),n=parseFloat(v.replace(',','.')),x=parseFloat(e.s);
 return{encendido:()=>encendido(e),menor:()=>x<n,mayor:()=>x>n,distinto:()=>crudo!==b&&!textos.includes(b),contiene:()=>!!b&&(crudo.includes(b)||textos.some(t=>` ${t}`.includes(' '+b)))}[aviso.cond]?.()??false;
}

// La configuración llega desde fuera: deja solo la forma que el resto espera.
function limpiar(c){
 const o=x=>x&&typeof x==='object'?x:{},t=x=>typeof x==='string'?x.slice(0,200):'',l=x=>Array.isArray(x)?x:[];
 c=o(c);
 const brillo=(v,r)=>Number.isFinite(v)?Math.min(r.max,Math.max(r.min,Math.round(v))):undefined;
 const puntos=Object.entries(o(c.plano)).filter(([k])=>CLAVE.test(k)).map(([k,v])=>[k,l(v).map(t).filter(Boolean).slice(0,10)]).filter(([,v])=>v.length).slice(0,MAX_PUNTOS);
 return{plano:puntos.length?Object.fromEntries(puntos):undefined,dia:brillo(c.dia,DIA),noche:brillo(c.noche,NOCHE),
  idioma:Object.hasOwn(IDIOMAS,c.idioma)?c.idioma:undefined,doce:c.doce===true||undefined,
  tema:c.tema!=='cielo'&&Object.hasOwn(TEMAS,c.tema)?c.tema:undefined,plantilla:Object.hasOwn(PLANTILLAS,c.plantilla)?c.plantilla:undefined,rotar:c.rotar===false?false:undefined,consumo:(w=>w.length?w:undefined)(l(c.consumo).map(t).filter(i=>dominio(i)==='sensor').slice(0,20)),
  exterior:(x=>{const agenda=l(x.agenda).map(t).filter(i=>dominio(i)==='calendar').slice(0,30),solo=agenda.length>0&&x.solo===true;return{temp:t(x.temp),hum:t(x.hum),clima:solo?'':t(x.clima),agenda:agenda.length?agenda:undefined,solo:solo||undefined}})(o(c.exterior)),
  ambientes:l(c.ambientes).slice(0,MAX_AMBIENTES).map(o).map(a=>({nombre:t(a.nombre),temp:t(a.temp),hum:t(a.hum)})),
  equipos:l(c.equipos).slice(0,MAX_EQUIPOS).map(o).map(q=>{const v=o(q.aviso);return{nombre:t(q.nombre),ids:l(q.ids).slice(0,30).map(t).filter(Boolean),detalle:(Array.isArray(q.detalle)?q.detalle:[q.detalle]).map(t).filter(Boolean).slice(0,MAX_DATOS),icono:Object.hasOwn(I,q.icono)?q.icono:'',
   aviso:Object.hasOwn(CONDICIONES,v.cond)?{id:t(v.id),cond:v.cond,valor:t(Number.isFinite(v.valor)?String(v.valor):v.valor),texto:t(v.texto)}:null}})};
}

// El plano de Mi casa también llega desde fuera: imágenes incrustadas y puntos en sus píxeles. null si no sirve.
const MAX_PUNTOS=60,CLAVE=/^[a-z0-9-]{1,40}$/;
function limpiarPlano(p){
 const img=x=>typeof x==='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(x)?x:'',lado=x=>Number.isFinite(x)&&x>=100&&x<=4000,l=x=>Array.isArray(x)?x:[];
 if(!p||!lado(p.ancho)||!lado(p.alto)||!img(p.dia))return null;
 const sitio=q=>q&&typeof q.id==='string'&&CLAVE.test(q.id)&&!(q.id in {})&&q.x>=0&&q.x<=p.ancho&&q.y>=0&&q.y<=p.alto,base=q=>({id:q.id,nombre:String(q.nombre??q.id).slice(0,60),x:+q.x,y:+q.y});
 return{ancho:p.ancho,alto:p.alto,dia:img(p.dia),noche:img(p.noche)||img(p.dia),piezas:l(p.piezas).filter(sitio).slice(0,8).map(base),
  puntos:l(p.puntos).filter(sitio).slice(0,MAX_PUNTOS).map(q=>({...base(q),pieza:String(q.pieza??''),luz:l(q.luz).map(img).filter(Boolean).slice(0,4),tinte:q.tinte===true,natural:q.natural===true}))};
}
const vatios=e=>e.a.device_class==='power'?+e.s*({W:1,kW:1000}[e.a.unit_of_measurement]??0):0;
// El color que informa una luz. Los blancos se suavizan: el valor de Home Assistant se ve muy naranja en pantalla.
function colorDe(e){
 const c=e?.a.rgb_color;if(!Array.isArray(c)||c.length!==3||!c.every(v=>v>=0&&v<=255))return'';
 return`rgb(${c.map(v=>Math.round(e.a.color_mode==='color_temp'?v*.65+89:v)).join()})`;
}
// Cómo está cada punto. tipo: luz (enciende su capa), temp, dato (un número), presencia o equipo. fila es su texto en la ficha de la pieza.
function puntosDe(plano,estados,config){
 const vigila=config.equipos?.filter(v=>v.aviso)??[];
 return plano.puntos.map(q=>{
  const todos=config.plano?.[q.id]??[],ids=todos.filter(i=>hay(estados.get(i))),id=ids[0],e=estados.get(id),clase=e?.a.device_class;
  const aviso=vigila.some(v=>(v.aviso.id?[v.aviso.id,...v.ids].some(x=>todos.includes(x))?[v.aviso.id]:[]:v.ids.filter(x=>todos.includes(x))).some(i=>cumple(v.aviso,estados.get(i),i,v.nombre)));
  const esLuz=q.luz.length&&(!q.pieza||dominio(todos[0]??'')==='light'); // un equipo con pieza y capa brilla y conserva su fila
  if(!e||!esLuz&&id!==todos[0])return{...q,tipo:''};
  const on=ids.some(i=>{const x=estados.get(i);return dominio(i)==='climate'?x.s!=='off':x.a.device_class==='enum'?Object.hasOwn(MARCHA,x.s):encendido(x)||['playing','cleaning','returning'].includes(x.s)||i===todos[0]&&vatios(x)>10}); // menos de 10 W es un equipo en espera
  if(esLuz)return{...q,tipo:'luz',on,color:q.tinte?colorDe(ids.map(i=>estados.get(i)).find(encendido)):''};
  const mide=i=>['sensor','number'].includes(dominio(i))&&estados.get(i).a.unit_of_measurement&&Number.isFinite(+estados.get(i).s);
  const resto=ids.slice(1).filter(i=>mide(i)||on&&restante(i,estados.get(i))).map(i=>texto(i,estados.get(i))).join(' · '),icono=iconoDe(id,e,q.nombre);
  if(tipoDe(id,e)==='temp'||mide(id)&&/^°[CF]$/.test(e.a.unit_of_measurement)){const t=decimal(parseFloat(e.s),1)+'°';return{...q,tipo:'temp',texto:t,resto,aviso,icono,fila:`${q.nombre} ${t}`}}
  if(mide(id))return{...q,tipo:'dato',on,aviso,icono,fila:[`${q.nombre} ${texto(id,e,q.nombre)}`,resto].filter(Boolean).join(' · ')};
  if(!aviso&&['motion','occupancy','presence','moving'].includes(clase))return{...q,tipo:'presencia',on,ocupada:['occupancy','presence'].includes(clase)?on:undefined}; // sin movimiento no quiere decir vacío
  const t=texto(id,e,q.nombre),alerta=aviso||on&&dominio(id)==='binary_sensor'&&[...APERTURAS,'smoke','gas','carbon_monoxide','moisture','problem'].includes(clase);
  return{...q,tipo:'equipo',on,aviso:alerta,icono,
   fila:alerta?`${q.nombre}: ${t.toLowerCase()}`:!on?resto&&`${q.nombre} ${resto}`:dominio(id)==='climate'?[t,resto].filter(Boolean).join(' · '):resto||t};
 });
}
// La ficha de cada pieza: su primera temperatura y hasta cuatro filas, primero los avisos y luego lo encendido.
function fichasDe(plano,puntos){
 const orden=q=>q.aviso?0:q.on?1:2;
 return plano.piezas.map(z=>{
  const l=puntos.filter(q=>q.pieza===z.id),temp=l.find(q=>q.tipo==='temp'),hay=l.filter(q=>q.ocupada!==undefined);
  return{...z,temp,ocupada:hay.length?hay.some(q=>q.ocupada):undefined,filas:l.filter(q=>q.fila&&(q!==temp||q.aviso)).sort((a,b)=>orden(a)-orden(b)).slice(0,4)};
 }).filter(z=>z.temp||z.filas.length||z.ocupada!==undefined);
}
// Qué fila va en cada lugar: el orden con las líneas más cortas en total nunca las cruza. largo(fila,lugar) no puede ser negativo.
function sinCruces(n,largo){
 let mejor,min=Infinity;
 const ir=(p,suma)=>{if(suma>min-1e-6)return;if(p.length===n){min=suma;mejor=p;return}for(let i=0;i<n;i++)if(!p.includes(i))ir([...p,i],suma+largo(i,p.length))};
 ir([],0);return mejor;
}

// Qué se ve en "Afuera".
const MODOS={sensor:'Mi sensor',clima:'Clima y pronóstico','clima+agenda':'Clima y calendario','sensor+agenda':'Mi sensor y calendario',agenda:'Solo calendario'};
const modoDe=x=>x.agenda?x.solo?'agenda':x.clima?'clima+agenda':'sensor+agenda':x.clima?'clima':'sensor';
const modosCon=(clima,agenda)=>Object.keys(MODOS).filter(m=>(clima||!m.includes('clima'))&&(agenda?.length||!m.includes('agenda')));
function ponerModo(x,modo,clima,agenda){x.clima=modo.includes('clima')?clima:'';x.agenda=modo.includes('agenda')?agenda:undefined;x.solo=modo==='agenda'||undefined}

const idsDe=c=>[...new Set([...c.tema==='plano'?Object.values(c.plano??{}).flat():[],...c.exterior.solo?[]:c.exterior.clima?[c.exterior.clima]:[c.exterior.temp,c.exterior.hum],...c.consumo??[],...c.ambientes.flatMap(a=>[a.temp,a.hum]),...c.equipos.flatMap(q=>[...q.ids,...q.detalle,q.aviso?.id])].filter(Boolean))];

// Primera propuesta a partir de lo que hay en la casa: Map(id -> entidad).
function proponer(estados){
 const todas=[...estados].filter(([,e])=>hay(e)).map(([id,e])=>({id,e,d:dominio(id),c:e.a.device_class,n:String(e.a.friendly_name??id).replace(/\s+/g,' ').trim()}));
 const base=n=>norma(n.replace(/temperatura?e?|humedad|humidity|sensor/gi,'')),afuera=/exterior|afuera|outdoor|outside|patio|balc/i;
 const temps=todas.filter(x=>x.d==='sensor'&&x.c==='temperature'),hums=todas.filter(x=>x.d==='sensor'&&x.c==='humidity');
 const humDe=x=>hums.find(h=>base(h.n)===base(x.n))?.id??'';
 const ext=temps.find(x=>afuera.test(x.n)),clima=todas.find(x=>x.d==='weather');
 const adentro=temps.filter(x=>x!==ext);
 const ambientes=[...adentro.filter(humDe),...adentro.filter(x=>!humDe(x))].slice(0,PLANTILLAS.normal.ambientes).map(x=>{const b=base(x.n);return{nombre:b?b[0].toUpperCase()+b.slice(1):x.n,temp:x.id,hum:humDe(x)}});
 const uno=x=>({nombre:x.n,ids:[x.id],aviso:APERTURAS.includes(x.c)?{id:'',cond:'encendido',valor:'',texto:''}:null});
 const de=f=>todas.filter(f).map(uno),luces=todas.filter(x=>x.d==='light'&&!Array.isArray(x.e.a.entity_id)); // un grupo contaría dos veces sus luces
 const equipos=[...de(x=>x.d==='climate').slice(0,1),...(luces.length?[{nombre:tr('Luces'),ids:luces.map(x=>x.id)}]:[]),
  ...de(x=>x.d==='lock'||x.d==='binary_sensor'&&APERTURAS.includes(x.c)),...de(x=>x.d==='vacuum'),...de(x=>x.d==='cover'),...de(x=>x.d==='person'),...de(x=>x.d==='media_player')];
 return limpiar({exterior:ext?{temp:ext.id,hum:humDe(ext)}:{clima:clima?.id},ambientes,equipos:equipos.slice(0,PLANTILLAS.normal.equipos)});
}

// Aplica un evento de subscribe_entities.
function aplicar(estados,ev){
 for(const [id,e] of Object.entries(ev.a??{}))estados.set(id,{s:e.s,a:e.a??{}});
 for(const id of ev.r??[])estados.delete(id);
 for(const [id,d] of Object.entries(ev.c??{})){
  const e=estados.get(id);if(!e)continue;
  const mas=d['+']??{},a={...e.a,...mas.a};
  for(const k of d['-']?.a??[])delete a[k];
  estados.set(id,{s:mas.s??e.s,a});
 }
}

// Días siguientes a hoy de un pronóstico diario.
function dias(pronostico,ahora){
 const hoy=new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate());
 return(Array.isArray(pronostico)?pronostico:[]).map(p=>{
  // Una fecha sola o a medianoche UTC no trae hora: leída en hora local caería en el día anterior.
  const d=new Date(p.datetime),f=/^[\d-]{10}(T00:00:00(\.0+)?(Z|\+00:00))?$/.test(p.datetime)?new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()):new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const g=x=>Number.isFinite(x)?Math.round(x)+'°':'';
  return{n:Math.round((f-hoy)/864e5),dia:tr(DIAS[f.getDay()]),icono:tiempo(p.condition)[1],clave:tiempo(p.condition)[2],max:g(p.temperature),min:g(p.templow)};
 }).filter(x=>x.n>=0);
}

// Cuánto vale en watts cada unidad de un sensor de potencia; undefined si no mide potencia.
const enWatts=e=>e?.a.device_class==='power'?{mW:.001,W:1,kW:1000,MW:1e6}[e.a.unit_of_measurement]:undefined;
// Las últimas 24 horas en n valores parejos; cada uno es el último dato conocido. puntos: history_during_period, con lu en segundos.
function serie(puntos,id,ahora,n){
 const hasta=ahora/1000,l=(Array.isArray(puntos)?puntos:[]).map(p=>({t:p.lu,v:medida({s:p.s,a:p.a??{}},id,'temp')})).filter(p=>Number.isFinite(p.t)&&Number.isFinite(p.v));
 let i=0;
 return l.length?Array.from({length:n},(_,k)=>{const t=hasta-86400*(1-k/(n-1));while(i+1<l.length&&l[i+1].t<=t)i++;return l[i].v}):[];
}

// Próximas horas, cada dos.
function horas(pronostico,ahora,sol){
 return(Array.isArray(pronostico)?pronostico:[]).filter(p=>new Date(p.datetime)>ahora).filter((_,i)=>i%2===0).map(p=>{
  const h=new Date(p.datetime).getHours(),c=horaCielo(h,sol);
  const[,icono,clave]=tiempo(p.condition,c<6.5||c>20.9);
  return{dia:soloHora(h,true),icono,clave,max:Number.isFinite(p.temperature)?Math.round(p.temperature)+'°':'',min:''};
 });
}

// La página que toca mostrar. Lo que tiene un aviso no sale nunca y el resto se reparte los lugares libres.
function pagina(lista,max,turno){
 if(lista.length<=max||!max)return lista.slice(0,max);
 let fijos=lista.filter(x=>x.clase==='warn');
 if(fijos.length>=max)fijos=[]; // no caben todos los avisos: rota todo
 const resto=lista.filter(x=>!fijos.includes(x)),libres=max-fijos.length,n=turno%Math.ceil(resto.length/libres),desde=Math.max(0,Math.min(n*libres,resto.length-libres));
 const van=new Set([...fijos,...resto.slice(desde,desde+libres)]);
 return lista.filter(x=>van.has(x));
}

// Calendarios de la casa; el de días laborales crea un evento diario que no aporta.
const calendariosDe=estados=>[...estados].filter(([id])=>dominio(id)==='calendar'&&!/workday/.test(id)).map(([id])=>id);
// Próximos eventos. eventos: respuesta de calendar.get_events por entidad; los de todo el día traen solo fecha y terminan al empezar la siguiente.
function agendaDe(eventos,ids,ahora=new Date()){
 const fecha=s=>{const p=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s);return p?new Date(p[1],p[2]-1,p[3]):new Date(s)};
 const dia=d=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate()))/864e5);
 const nombre=d=>{const n=dia(d);return n<=0?tr('Hoy'):n===1?tr('Mañana'):n<7?tr(DIAS[d.getDay()]):tr('{0} {1}',d.getDate(),tr(MESES[d.getMonth()]))};
 const vistos=new Set();
 return ids.flatMap((id,color)=>(Array.isArray(eventos?.[id]?.events)?eventos[id].events:[]).filter(x=>x?.start&&x.end).map(x=>({color,desde:fecha(x.start),hasta:fecha(x.end),todo:/^\d{4}-\d\d-\d\d$/.test(x.start),titulo:String(x.summary||tr('Sin título')).trim().slice(0,80)})))
  .filter(x=>x.hasta>ahora&&Number.isFinite(+x.desde))
  .sort((a,b)=>a.desde-b.desde||b.todo-a.todo)
  .filter(x=>{const k=[+x.desde,+x.hasta,x.todo,x.titulo].join();return!vistos.has(k)&&vistos.add(k)}) // el mismo evento en dos calendarios
  .map(x=>({...x,cuando:x.todo?nombre(x.desde):x.desde>ahora?`${nombre(x.desde)} ${enHora(x.desde)}`:dia(x.hasta)?tr('Ahora'):tr('Hasta {0}',enHora(x.hasta))}));
}

function modelo(estados,config,pronostico=[],ahora=new Date(),porHora=[],eventos=null){
 const e=id=>estados.get(id);
 const num=(id,que,d)=>{const v=medida(e(id),id,que);return Number.isFinite(v)?decimal(v,d):'–'};
 const x=config.exterior,k=!x.solo&&hay(e(x.clima))?x.clima:'',lista=k?dias(pronostico,ahora):[],hoy=lista.find(d=>d.n===0),[cond,icono,clave]=k?tiempo(e(k).s,e('sun.sun')?.s==='below_horizon'):[];
 const T=x.solo?'':x.clima||x.temp,H=x.clima||x.hum;
 const alertas=[];let faltan=false;
 const equipos=config.equipos.map(q=>{
  const id=q.ids[0],grupo=q.ids.length>1;
  const vivos=q.ids.filter(i=>hay(e(i))),prendidos=vivos.filter(i=>encendido(e(i))||e(i).s==='playing'||e(i).s==='cleaning');
  let t=grupo?!vivos.length?tr('Sin datos'):!prendidos.length?tr('Todo apagado o cerrado'):prendidos.length===1?`${e(prendidos[0]).a.friendly_name??'1'}: ${texto(prendidos[0],e(prendidos[0]),String(e(prendidos[0]).a.friendly_name??'')).toLowerCase()}`:tr('{0} de {1}',prendidos.length,q.ids.length):texto(id,e(id),q.nombre,ahora);
  if(grupo&&vivos.length&&q.ids.every(i=>dominio(i)==='light'))t=!prendidos.length?tr('Apagadas'):prendidos.length===1?tr('{0} encendida',e(prendidos[0]).a.friendly_name??'1'):tr('{0} encendidas',prendidos.length);
  for(const i of q.detalle)if(hay(e(i))&&!(restante(i,e(i))&&!(Date.parse(e(i).s)>ahora)))t+=', '+dato(i,e(i),e(id),ahora);
  const activos=vivos.filter(i=>dominio(i)==='climate'?e(i).s!=='off':e(i).a?.device_class==='enum'?Object.hasOwn(MARCHA,e(i).s):prendidos.includes(i)&&(['light','switch','fan','input_boolean','media_player','vacuum','cover','lock'].includes(dominio(i))||[...APERTURAS,'lock'].includes(e(i).a?.device_class)));
  let clase=activos.length?'on':'';
  const clima=e(activos.find(i=>dominio(i)==='climate')),tono={cool:'frio',heat:'calor'}[clima?.s]??{cooling:'frio',heating:'calor'}[clima?.a?.hvac_action]??'';
  if(q.aviso){
   const mira=q.aviso.id?[q.aviso.id]:q.ids;
   if(!mira.length||mira.some(i=>!hay(e(i))))faltan=true;
   if(mira.some(i=>cumple(q.aviso,e(i),i,q.nombre))){clase='warn';alertas.push(q.aviso.texto||`${q.nombre}: ${t.toLowerCase()}`)}
  }
  return{icono:q.icono||iconoDe(id,e(id),q.nombre),nombre:q.nombre,texto:t,clase,tono};
 });
 return{estado:alertas.length?alertas.join('. '):tr(faltan?'Faltan datos de algunos sensores':'Todo en orden en casa'),
  afuera:T?[num(T,'temp',x.clima?null:1),H?num(H,'hum',0):'']:null,
  agenda:x.agenda&&eventos!==null?{falla:!eventos,lista:agendaDe(eventos,x.agenda,ahora)}:null,
  casa:{luces:new Set(config.equipos.flatMap(q=>q.ids).filter(i=>dominio(i)==='light'&&encendido(e(i)))).size,puerta:config.equipos.some(q=>['puerta','garaje'].includes(q.icono||iconoDe(q.ids[0],e(q.ids[0]),q.nombre))&&q.ids.some(i=>encendido(e(i))))},
  clima:k?{texto:tr(cond),icono,clave,max:hoy?.max??'',min:hoy?.min??'',dias:x.agenda?[]:lista.filter(d=>d.n>0),horas:x.agenda?[]:horas(porHora,ahora,e('sun.sun'))}:null,
  fuera:T,fueraC:enCelsius(e(T),T),consumo:(w=>w.length?Math.round(w.reduce((a,b)=>a+b)):null)((config.consumo??[]).map(i=>hay(e(i))?parseFloat(e(i).s)*enWatts(e(i)):NaN).filter(Number.isFinite)),
  ambientes:config.ambientes.map(a=>({id:a.temp,nombre:a.nombre,temp:num(a.temp,'temp',1),c:enCelsius(e(a.temp),a.temp),hum:a.hum?num(a.hum,'hum',0):''})),equipos};
}

// Lleva la hora real a la escala del cielo, dibujada con amanecer 6:30 y puesta 20:54.
function horaCielo(h,sol){
 const min=x=>{const d=new Date(x);return d.getHours()+d.getMinutes()/60},R=min(sol?.a?.next_rising),S=min(sol?.a?.next_setting);
 if(!Number.isFinite(R)||!Number.isFinite(S)||R===S)return h;
 const m=x=>((x%24)+24)%24,dia=m(S-R),t=m(h-R);
 return t<dia?6.5+t/dia*14.4:m(20.9+(t-dia)/(24-dia)*9.6);
}
// oscuro: 0 de día, 1 en plena noche. La noche nunca brilla más que el día.
const sombra=(oscuro,noche=NOCHE.normal,dia=DIA.normal)=>1-(dia+(Math.min(noche,dia)-dia)*oscuro)/100;
// Cuánta luz entra por las ventanas, de 0 a 1. h es la hora de horaCielo; lux, lo que mide el sensor, si hay.
// El sol pone el máximo: de noche, una lámpara cerca del sensor no es luz natural.
function luzNatural(h,oscuro,lux){
 const alto=h>6.5&&h<20.9?Math.sin((h-6.5)/14.4*Math.PI):0,borde=.15*(1-oscuro),hasta=k=>Math.min(1,borde+k*alto);
 return Number.isFinite(lux)&&lux>=0?Math.min(hasta(4),Math.min(1,Math.log10(lux+1)/Math.log10(3001))**1.5):hasta(1.4);
}
if(typeof module!=='undefined')module.exports={luzNatural,limpiarPlano,puntosDe,fichasDe,sinCruces,dato,parientes,ESTADOS,CONDICIONES,serie,enWatts,MODOS,modoDe,modosCon,ponerModo,agendaDe,calendariosDe,restante,TEMAS,TIEMPO,plantillaDe,climaDe,pagina,MAX_EQUIPOS,PLANTILLAS,I,ICONOS,TIPOS,tipoDe,texto,iconoDe,limpiar,idsDe,proponer,aplicar,modelo,horaCielo,sombra};
