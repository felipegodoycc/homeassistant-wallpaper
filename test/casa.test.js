// node --test test/casa.test.js
const {test}=require('node:test'),assert=require('node:assert');
const c=require('../app/src/main/assets/casa.js');
const casa=()=>new Map(Object.entries({
 'sensor.living_t':['23.74','Temperatura Living','temperature','°C'],'sensor.living_h':['50.67','Humedad Living','humidity','%'],
 'sensor.ext_t':['20.8','Temperatura exterior','temperature','°C'],'climate.ac':['cool','Aire'],
 'light.a':['on','Lámpara'],'light.b':['off','Velador'],'binary_sensor.p':['off','Puerta','door'],
 'binary_sensor.r':['off','Refrigerador','door'],'sensor.bat':['85','Batería','battery','%'],
 'sensor.dur':['114300.00','Autonomía','duration','s'],'sensor.ups':['OL','UPS'],
}).map(([id,[s,friendly_name,device_class,unit_of_measurement]])=>[id,{s,a:{friendly_name,device_class,unit_of_measurement,temperature:24}}]));
const config=c.limpiar({exterior:{temp:'sensor.ext_t'},ambientes:[{nombre:'Living',temp:'sensor.living_t',hum:'sensor.living_h'}],equipos:[
 {nombre:'Aire',ids:['climate.ac']},{nombre:'Luces',ids:['light.a','light.b']},{nombre:'Refrigerador',ids:['binary_sensor.r'],aviso:{cond:'encendido'}},
 {nombre:'Respaldo',ids:['sensor.bat'],detalle:'sensor.dur',aviso:{id:'sensor.ups',cond:'contiene',valor:'OB',texto:'Sin luz en casa'}}]});
test('casa normal',()=>{const m=c.modelo(casa(),config);
 assert.equal(m.estado,'Todo en orden en casa');assert.deepEqual(m.ambientes,[{id:'sensor.living_t',nombre:'Living',temp:'23,7',c:23.74,hum:'51'}]);assert.deepEqual(m.afuera,['20,8','']);
 assert.deepEqual(m.equipos.map(q=>[q.icono,q.texto,q.clase]),[['ac','Enfriando a 24°','on'],['luz','Lámpara encendida','on'],['refri','Cerrado',''],['bateria','85%, 31 h','']])});
test('avisos con frase propia y automática',()=>{const e=casa();e.get('binary_sensor.r').s='on';e.get('sensor.ups').s='OB DISCHRG';
 const m=c.modelo(e,config);assert.equal(m.estado,'Refrigerador: abierto. Sin luz en casa');assert.equal(m.equipos[3].clase,'warn')});
test('condiciones numéricas',()=>{for(const [cond,valor,ok] of [['menor','90',1],['menor','85',0],['mayor','84,5',1],['distinto','85',0]]){
 const m=c.modelo(casa(),c.limpiar({equipos:[{nombre:'B',ids:['sensor.bat'],aviso:{cond,valor}}]}));assert.equal(m.equipos[0].clase,ok?'warn':'',cond+valor)}});
test('sin datos no dice que todo está en orden',()=>{const e=casa();e.delete('binary_sensor.r');
 const m=c.modelo(e,config);assert.equal(m.estado,'Faltan datos de algunos sensores');assert.equal(m.equipos[2].texto,'Sin datos')});
test('cambios parciales',()=>{const e=casa();c.aplicar(e,{c:{'light.b':{'+':{s:'on'}},'climate.ac':{'-':{a:['temperature']}}}});
 const m=c.modelo(e,config);assert.equal(m.equipos[0].texto,'Enfriando');assert.equal(m.equipos[1].texto,'2 encendidas')});
test('propuesta inicial',()=>{const e=casa();e.set('light.todas',{s:'on',a:{friendly_name:'Todas',entity_id:['light.a','light.b']}});const p=c.proponer(e);
 assert.deepEqual(p.equipos[1].ids,['light.a','light.b']);
 assert.equal(p.exterior.temp,'sensor.ext_t');assert.deepEqual(p.ambientes,[{nombre:'Living',temp:'sensor.living_t',hum:'sensor.living_h'}]);
 assert.deepEqual(p.equipos.map(q=>q.nombre),['Aire','Luces','Puerta','Refrigerador'])});
test('limpiar tolera cualquier entrada y respeta los límites',()=>{
 for(const x of [null,3,'a',[],{equipos:[null,{ids:'x',icono:'constructor',aviso:{cond:'toString'}}],ambientes:{},exterior:[]}])c.modelo(new Map(),c.limpiar(x));
 assert.equal(c.limpiar({equipos:[{icono:'constructor'}]}).equipos[0].icono,'');
 assert.equal(c.limpiar({equipos:Array(50).fill({})}).equipos.length,c.MAX_EQUIPOS)});
test('cielo según el sol real',()=>{const f=(h,m)=>new Date(2026,5,21,h,m).toISOString(),sol={a:{next_rising:f(8,0),next_setting:f(18,0)}};
 const cerca=(a,b)=>assert.ok(Math.abs(a-b)<.01,`${a} ${b}`);
 cerca(c.horaCielo(8,sol),6.5);cerca(c.horaCielo(18,sol),20.9);cerca(c.horaCielo(13,sol),13.7);cerca(c.horaCielo(1,sol),1.7);assert.equal(c.horaCielo(9),9)});
test('brillo de noche',()=>{const n=x=>c.limpiar({noche:x}).noche;
 assert.deepEqual([n(30),n(0),n(100),n('30'),n(null),n(NaN)],[30,15,60,undefined,undefined,undefined]);
 const s=(...x)=>+c.sombra(...x).toFixed(3),d=x=>c.limpiar({dia:x}).dia;
 assert.deepEqual([d(5),d(70.4),d(400),d('x')],[30,70,100,undefined]);
 assert.deepEqual([s(0,15,100),s(0),s(1,15),s(1),s(.5,20,80),s(1,60,30)],[0,.2,.85,.62,.5,.7])});
test('plantillas: solo las conocidas, y cambiar no borra nada',()=>{const p=x=>c.limpiar({plantilla:x}).plantilla;
 assert.deepEqual([p('densa'),p('constructor'),p(3),p()],['densa',undefined,undefined,undefined]);
 for(const plantilla of Object.keys(c.PLANTILLAS))assert.equal(c.limpiar({plantilla,equipos:Array(20).fill({})}).equipos.length,20);
 const muchas=new Map(Array.from({length:20},(_,i)=>['cover.c'+i,{s:'open',a:{}}]));assert.equal(c.proponer(muchas).equipos.length,8)});
test('clima: hoy aparte, días siguientes y fechas UTC',()=>{const e=casa();e.set('weather.casa',{s:'partlycloudy',a:{temperature:24,humidity:60}});e.set('sun.sun',{s:'below_horizon',a:{}});
 const p=(datetime,temperature)=>({datetime,temperature,templow:9.6,condition:'rainy'}),hoy=new Date(2026,11,22,23,30),cfg=x=>c.limpiar({exterior:{clima:'weather.casa',...x}});
 const m=c.modelo(e,cfg({temp:'sensor.ext_t',hum:'sensor.living_h'}),[p('2026-12-21T00:00:00+00:00',1),p('2026-12-22T00:00:00+00:00',28.4),p('2026-12-23',20),p(new Date(2026,11,24,12).toISOString(),21)],hoy);
 assert.deepEqual(m.afuera,['24','60']);assert.deepEqual(c.idsDe(cfg({temp:'sensor.ext_t'})),['weather.casa']);assert.deepEqual([m.clima.texto,m.clima.max,m.clima.min],['parcialmente nublado','28°','10°']);assert.deepEqual(m.clima.dias.map(d=>[d.dia,d.max]),[['Mié','20°'],['Jue','21°']]);
 assert.equal(c.modelo(e,cfg(),null).clima.dias.length,0);
 const s=c.modelo(e,cfg({clima:'',temp:'sensor.ext_t'}));assert.deepEqual([s.afuera,s.clima],[['20,8',''],null]);
 e.get('weather.casa').s='unavailable';assert.deepEqual([c.modelo(e,cfg()).clima,c.modelo(e,cfg()).afuera],[null,['–','–']]);assert.equal(c.climaDe(e),undefined);
 assert.equal(c.limpiar({}).exterior.clima,'');assert.equal(c.proponer(e).exterior.clima,'')});
test('estado: activo, abierto y tono del clima',()=>{const m=(id,s,a={})=>{const q=c.modelo(new Map([[id,{s,a}]]),c.limpiar({equipos:[{nombre:'X',ids:[id]}]})).equipos[0];return q.clase+'/'+q.tono};
 assert.deepEqual([m('climate.a','cool'),m('climate.a','heat'),m('climate.a','auto',{hvac_action:'heating'}),m('climate.a','off',{hvac_action:'cooling'}),m('climate.a','unavailable'),m('binary_sensor.p','on',{device_class:'door'}),m('binary_sensor.p','off',{device_class:'door'}),m('binary_sensor.r','on',{device_class:'connectivity'}),m('light.a','on')],['on/frio','on/calor','on/calor','/','/','on/','/','/','on/'])});
test('estado de un grupo: no depende del orden',()=>{const e=new Map([['binary_sensor.p',{s:'off',a:{device_class:'door'}}],['light.a',{s:'on',a:{}}],['climate.a',{s:'off',a:{}}],['climate.b',{s:'heat',a:{}}]]),g=(...ids)=>{const q=c.modelo(e,c.limpiar({equipos:[{ids}]})).equipos[0];return q.clase+'/'+q.tono};
 assert.deepEqual([g('binary_sensor.p','light.a'),g('light.a','binary_sensor.p'),g('climate.a','climate.b'),g('climate.a','binary_sensor.p')],['on/','on/','on/calor','/'])});
test('lavadora: estado, tiempo restante y aviso al terminar',()=>{
 const ya=new Date('2026-12-22T15:00:00Z'),id='sensor.lavadora_estado_actual',r='sensor.lavadora_tiempo_restante',cfg=c.limpiar({equipos:[{nombre:'Lavadora',ids:[id],detalle:r,aviso:{cond:'contiene',valor:'terminó'}}]});
 const m=(s,t)=>{const x=c.modelo(new Map([[id,{s,a:{device_class:'enum'}}],[r,{s:t,a:{device_class:'timestamp'}}]]),cfg,[],ya).equipos[0];return[x.texto,x.clase,x.icono].join('/')};
 assert.deepEqual([m('running','2026-12-22T15:41:30+00:00'),m('spinning','2026-12-22T16:20:00Z'),m('power_off','unknown'),m('power_off','2026-12-22T14:00:00Z'),m('end','unknown'),m('estado_raro','unknown')],
  ['Lavando, quedan 42 min/on/lavadora','Centrifugando, quedan 1 h 20 min/on/lavadora','Apagada//lavadora','Apagada//lavadora','Terminó/warn/lavadora','estado_raro//lavadora']);
 const f=(s,n='x')=>c.texto('sensor.'+n,{s,a:{device_class:'timestamp'}},'',ya);assert.deepEqual([f('2026-12-22T15:05:00Z'),f('2026-12-22T12:00:00Z'),f('2026-12-26T15:00:00Z'),f('roto')],['En 5 min','Hace 3 h','En 4 días','roto'])});
test('calendario: orden, días, repetidos y en curso',()=>{
 const ya=new Date(2026,11,22,15,0),t=(d,h,m=0)=>new Date(2026,11,d,h,m).toISOString(),ev={
  'calendar.a':{events:[{start:t(23,9),end:t(23,10),summary:'Reunión'},{start:t(22,14),end:t(22,16,30),summary:'En curso'},{start:t(22,8),end:t(22,9),summary:'Pasado'},{start:'2026-12-22',end:'2026-12-23',summary:'Todo el día'},{start:'2026-12-21',end:'2026-12-22',summary:'Ayer'},{start:t(22,18,30),end:t(22,19),summary:'Dentista'}]},
  'calendar.b':{events:[{start:t(22,18,30),end:t(22,19),summary:'Dentista'},{start:t(22,12),end:t(24,12),summary:'Viaje'},{start:'2026-12-31',end:'2027-01-01'},null,{start:'roto',end:'roto',summary:'x'}]}};
 assert.deepEqual(c.agendaDe(ev,['calendar.a','calendar.b'],ya).map(x=>[x.cuando,x.titulo,x.color].join('/')),['Hoy/Todo el día/0','Ahora/Viaje/1','Hasta 16:30/En curso/0','Hoy 18:30/Dentista/0','Mañana 9:00/Reunión/0','31 dic/Sin título/1']);
 for(const x of [null,false,{},{'calendar.a':null}])assert.deepEqual(c.agendaDe(x,['calendar.a'],ya),[]);
 assert.deepEqual(c.limpiar({exterior:{clima:'weather.x',agenda:['calendar.a','light.a',3]}}).exterior,{temp:'',hum:'',clima:'weather.x',agenda:['calendar.a'],solo:undefined});
 const g=c.limpiar({exterior:{agenda:['calendar.a']}});assert.equal(c.modelo(new Map(),g).agenda,null);assert.equal(c.modelo(new Map(),g,[],ya,[],false).agenda.falla,true)});
test('afuera: cada modo muestra lo suyo',()=>{
 const e=new Map([['sensor.t',{s:'20.3',a:{}}],['weather.x',{s:'sunny',a:{temperature:26}}]]),ya=new Date(2026,11,22,12),dias=[22,23].map(d=>({datetime:new Date(2026,11,d,12).toISOString(),condition:'sunny',temperature:30}));
 const ver=modo=>{const x=c.limpiar({exterior:{temp:'sensor.t'}});c.ponerModo(x.exterior,modo,'weather.x',['calendar.a']);const y=c.limpiar(JSON.parse(JSON.stringify(x))),m=c.modelo(e,y,dias,ya,[],{});assert.equal(c.modoDe(y.exterior),modo);assert.equal(y.exterior.temp,'sensor.t');return[m.afuera?.[0]??'-',m.clima?.max??'-',m.clima?.dias.length??0,!!m.agenda,c.idsDe(y).join()].join('/')};
 assert.deepEqual(Object.keys(c.MODOS).map(ver),['20,3/-/0/false/sensor.t','26/30°/1/false/weather.x','26/30°/0/true/weather.x','20,3/-/0/true/sensor.t','-/-/0/true/']);
 assert.deepEqual(c.modosCon('',['a']),['sensor','sensor+agenda','agenda']);assert.deepEqual(c.modosCon('w',[]),['sensor','clima'])});
test('ícono automático por tipo y nombre',()=>{const i=(id,nombre='',device_class,friendly_name)=>c.iconoDe(id,{s:'on',a:{device_class,friendly_name}},nombre);
 assert.deepEqual([i('switch.termotanque_z'),i('sensor.x_potencia','Cocina encimera','power'),i('switch.0x1','Water heater'),i('fan.a'),i('binary_sensor.h','','smoke'),i('camera.a'),i('sensor.planta_h','','moisture'),i('media_player.b','','','Baño Echo'),i('media_player.c'),i('binary_sensor.p','','occupancy'),i('alarm_control_panel.a'),i('switch.pc_master'),i('sensor.l','Luz exterior','illuminance'),i('cover.g','','garage'),i('cover.c'),i('sensor.t','','temperature'),i('sensor.w','','power')],
  ['termo','encimera','termo','ventilador','humo','camara','planta','parlante','tv','movimiento','alarma','computador','sol','garaje','cortina','temperatura','energia']);
 assert.deepEqual([i('light.velador','Veladores'),i('light.velador','Luces'),i('binary_sensor.d','Puerta principal','door'),i('binary_sensor.refrigerador_puerta','','door'),i('sensor.lavadora_b','','battery'),i('switch.x'),i('sensor.y'),i(undefined)],['lampara','luz','puerta','refri','bateria','enchufe','sensor','sensor'])});
test('Pixel dibuja todos los iconos',()=>{const t=require('../app/src/main/assets/temas.js');for(const k in c.I)assert.ok(t.M_ICONO[k]?.every(f=>f.length===10),k)});
test('rotación: pasan todos, siempre llena y los avisos no salen',()=>{const l=Array.from({length:19},(_,i)=>({i,clase:[4,17].includes(i)?'warn':''}));
 const v=[0,1,2].map(t=>c.pagina(l,8,t).map(x=>x.i));
 for(const p of v){assert.equal(p.length,8);assert.ok(p.includes(4)&&p.includes(17))}
 assert.equal(new Set(v.flat()).size,19);assert.deepEqual(c.pagina(l,8,3).map(x=>x.i),v[0]);
 assert.deepEqual(c.pagina(l,30,5),l);assert.deepEqual(c.pagina(l,0,1),[]);
 const w=l.map(x=>({...x,clase:x.i<10?'warn':''}));assert.equal(new Set([0,1,2].flatMap(t=>c.pagina(w,8,t).map(x=>x.i))).size,19)});
test('temas: solo los conocidos, con ícono pixel para cada clima y casa según los estados',()=>{const t=require('../app/src/main/assets/temas.js'),p=x=>c.limpiar({tema:x}).tema;
 assert.deepEqual([p('pixel'),p('cielo'),p('toString'),p()],['pixel',undefined,undefined,undefined]);assert.equal(c.plantillaDe({tema:'tinta',plantilla:'densa'}).equipos,8);
 for(const k of [...Object.keys(c.TIEMPO),'partlycloudy-night'])assert.ok(t.M_TIEMPO[k],k);
 assert.equal(new Set(t.M_CASA.map(f=>f.length)).size,1);for(const m of Object.values(t.M_TIEMPO))assert.ok(m.every(f=>f.length===12));
 const e=casa(),cfg=c.limpiar({equipos:[{ids:['light.a','light.b']},{ids:['light.a']},{ids:['binary_sensor.p']},{ids:['binary_sensor.r'],icono:'refri'}]});
 e.get('binary_sensor.r').s='on';assert.deepEqual(c.modelo(e,cfg).casa,{luces:1,puerta:false});e.get('binary_sensor.p').s='on';assert.equal(c.modelo(e,cfg).casa.puerta,true);
 const d=new Date(2026,11,22,18),an=t.anillo(d,undefined,[{datetime:new Date(2026,11,23,12),temperature:25.6}],false);assert.ok(an.includes('26°')&&an.includes('12 h')&&!an.includes('NaN')&&!an.includes('18 h'))
 assert.ok(!t.anillo(d,undefined,[{datetime:new Date(2026,11,24,12),temperature:25.6}],false).includes('26°'),'la de pasado mañana no cuenta')});
test('historial: último dato conocido en cada punto, sin huecos',()=>{const ya=new Date(2026,11,22,12),t=h=>ya/1000-h*3600;
 const p=[{lu:t(24),s:'20'},{lu:t(12),s:'unavailable'},{lu:t(6),s:'26'},{lu:t(1),s:'22'}];
 assert.deepEqual(c.serie(p,'sensor.x',ya,5),[20,20,20,26,22]);
 assert.deepEqual(c.serie([{lu:t(3),s:'sunny',a:{temperature:18}}],'weather.x',ya,3),[18,18,18],'el clima trae la temperatura como atributo');
 for(const x of [undefined,null,[],[{lu:t(2),s:'unknown'}]])assert.deepEqual(c.serie(x,'sensor.x',ya,5),[])});
test('consumo: suma en watts lo elegido y solo si mide potencia',()=>{const w=(s,u,k='power')=>({s,a:{device_class:k,unit_of_measurement:u}}),e=new Map([['sensor.a',w('598','W')],['sensor.b',w('1.278','kW')],['sensor.c',w('unavailable','W')],['sensor.d',w('286','VA','apparent_power')]]);
 const de=l=>{const x=c.limpiar({consumo:l});return[c.modelo(e,x).consumo,c.idsDe(x).length]};
 assert.deepEqual(de(['sensor.a','sensor.b','sensor.c','sensor.d']),[1876,4]);assert.deepEqual(de(['sensor.c']),[null,1]);assert.deepEqual(de(undefined),[null,0]);assert.equal(c.limpiar({consumo:['light.a',3]}).consumo,undefined)});
test('acuario: nadie comparte lugar y el fondo es para quienes viven ahí',()=>{const l=require('../app/src/main/assets/lienzos.js');
 for(const iconos of [Object.keys(c.I).slice(0,8),Array(8).fill('luz'),Array(8).fill('puerta'),['luz']]){const r=l.acuarioDe(iconos.map(icono=>({icono})));assert.equal(new Set(r.map(x=>x.x+','+x.y)).size,iconos.length);assert.ok(r.every(x=>x.x>=0&&x.animal))}
 assert.deepEqual(l.acuarioDe([{icono:'puerta'},{icono:'ac'}]).map(x=>[x.fila,x.animal]),[[1,'concha'],[0,'medusa']]);
 assert.deepEqual(l.sumar([[1,2],[],[3,4]]),[4,6]);assert.deepEqual(l.sumar([[]]),[]);
 for(const k in c.TEMAS)if(c.TEMAS[k].lienzo)assert.equal(typeof l.LIENZOS[k],'function',k)});
test('idiomas: no falta ningún texto y cada traducción conserva sus valores',()=>{
 const i=require('../app/src/main/assets/idiomas.js'),fs=require('fs'),dir=__dirname+'/../app/src/main/assets/',claves=new Set([...i.DIAS,...i.MESES,...Object.values(c.ESTADOS).flatMap(x=>x.includes('@')?[x.replace('@','a'),x.replace('@','o')]:[x]),...Object.values(c.TIEMPO).map(x=>x[0]),
  ...[c.TEMAS,c.PLANTILLAS].flatMap(o=>Object.values(o).flatMap(x=>[x.nombre,x.texto].filter(Boolean))),...[c.MODOS,c.ICONOS,c.CONDICIONES,c.TIPOS].flatMap(Object.values)]);
 for(const f of ['casa.js','temas.js','lienzos.js','index.html','setup.js','setup.html']){const s=fs.readFileSync(dir+f,'utf8');
  for(const [,x] of s.matchAll(/data-t[pa]?="([^"$]+)"/g))claves.add(x);
  for(const m of s.matchAll(/\btr\(/g)){let n=1,j=m.index+3;while(n&&j<s.length){if(s[j]==='(')n++;if(s[j]===')')n--;j++}for(const [,x] of s.slice(m.index,j).matchAll(/'([^']{2,})'/g))if(/[A-ZÁÉÍÓÚa-z]{2}/.test(x)&&!/^[a-z]+$|^(Abiert|Cerrad|Encendid|Apagad)$/.test(x))claves.add(x)}
  for(const [,x] of s.matchAll(/(?:sinDatos\(|aviso=)'([^']+)'/g))claves.add(x)}
 for(const l of Object.keys(i.IDIOMAS).filter(l=>l!=='es')){assert.ok(i.LOCALES[l]);
  assert.deepEqual([...claves].filter(k=>!Object.hasOwn(i.TEXTOS[l],k)),[],'faltan en '+l);
  for(const [k,v] of Object.entries(i.TEXTOS[l]))assert.deepEqual([...v.matchAll(/\{\d\}/g)].map(String).sort(),[...k.matchAll(/\{\d\}/g)].map(String).sort(),k)}});
test('inglés: textos, fechas, 12 horas y avisos escritos en español',()=>{const i=require('../app/src/main/assets/idiomas.js'),ya=new Date(2026,11,22,15,0);
 try{i.formato({idioma:'en',doce:true});const e=casa(),m=c.modelo(e,config);assert.equal(m.estado,'All good at home');assert.deepEqual([m.ambientes[0].temp,...m.equipos.map(q=>q.texto)],['23.7','Cooling to 24°','Lámpara on','Closed','85%, 31 h']);
  const t=(d,h)=>new Date(2026,11,d,h,30).toISOString(),ev={'calendar.a':{events:[{start:t(22,18),end:t(22,19),summary:'x'},{start:'2026-12-31',end:'2027-01-01',summary:'y'}]}};assert.deepEqual(c.agendaDe(ev,['calendar.a'],ya).map(x=>x.cuando),['Today 6:30 PM','Dec 31']);
  assert.equal(i.enFecha(ya),'Tuesday, December 22');assert.deepEqual([0,12,15].map(h=>i.soloHora(h)),['12 AM','12 PM','3 PM']);
  const w=valor=>c.modelo(new Map([['sensor.w',{s:'end',a:{device_class:'enum'}}]]),c.limpiar({equipos:[{nombre:'W',ids:['sensor.w'],aviso:{cond:'contiene',valor}}]})).equipos[0].clase;assert.deepEqual([w('terminó'),w('finished'),w('end'),w('zz')],['warn','warn','warn','']);
  const sinMov=c.modelo(new Map([['binary_sensor.m',{s:'off',a:{device_class:'motion'}}],['sensor.b',{s:'15',a:{}}]]),c.limpiar({equipos:[{nombre:'M',ids:['binary_sensor.m'],aviso:{cond:'contiene',valor:'on'}},{nombre:'B',ids:['sensor.b'],aviso:{cond:'menor',valor:20}}]})).equipos;assert.deepEqual(sinMov.map(q=>q.clase==='warn'),[false,true]);
  assert.equal(i.idiomaActual(),'en')}finally{i.formato({idioma:'es'})}});
test('varios datos del mismo equipo',()=>{const E=(s,friendly_name,a={})=>({s,a:{friendly_name,...a}}),m=new Map([
  ['binary_sensor.refrigerador_puerta',E('off','Refrigerador Puerta',{device_class:'door'})],['number.refrigerador_f',E('1','Refrigerador temperatura en fridge',{unit_of_measurement:'°C'})],['number.refrigerador_c',E('-18','Refrigerador temperatura en freezer',{unit_of_measurement:'°C'})],
  ['switch.refrigerador_x',E('off','Refrigerador Modo express',{device_class:'switch'})],['sensor.lavadora_ciclos',E('58','Lavadora Ciclos')],['sensor.bano_lavadora_e',E('0','Lavadora Energía')],['event.refrigerador_n',E('x','Refrigerador Aviso')],['number.otro',E('5','Otro')]]);
 const ver=(id,detalle)=>c.modelo(m,c.limpiar({equipos:[{nombre:'Refrigerador',ids:[id],detalle}]})).equipos[0].texto;
 assert.equal(ver('binary_sensor.refrigerador_puerta',['number.refrigerador_f','number.refrigerador_c','switch.refrigerador_x','sensor.lavadora_ciclos']),'Cerrado, 1°C, -18°C, modo express apagado');
 assert.equal(ver('binary_sensor.refrigerador_puerta','number.refrigerador_f'),'Cerrado, 1°C'); // configuraciones anteriores
 assert.equal(c.dato('sensor.lavadora_ciclos',m.get('sensor.lavadora_ciclos'),m.get('sensor.bano_lavadora_e')),'58 ciclos');
 assert.deepEqual(c.parientes(m,'binary_sensor.refrigerador_puerta'),['number.refrigerador_f','number.refrigerador_c','switch.refrigerador_x']);assert.deepEqual(c.parientes(m,'sensor.lavadora_ciclos'),['sensor.bano_lavadora_e']);
 assert.deepEqual([c.tipoDe('number.refrigerador_f',m.get('number.refrigerador_f')),c.tipoDe('number.otro',m.get('number.otro'))],['otro',null]);
 assert.deepEqual(c.idsDe(c.limpiar({equipos:[{ids:['light.a'],detalle:['sensor.b','sensor.c']}]})),['light.a','sensor.b','sensor.c'])});
test('Fahrenheit: los medidores reciben Celsius',()=>{const f=a=>{const id=a.id??'sensor.t';return Math.round(c.modelo(new Map([[id,{s:'cool',a:{},...a}]]),c.limpiar({ambientes:[{temp:id}]})).ambientes[0].c)};
 assert.deepEqual([f({s:'77',a:{unit_of_measurement:'°F'}}),f({s:'25',a:{unit_of_measurement:'°C'}}),f({id:'weather.x',a:{temperature:32,temperature_unit:'°F'}}),f({id:'climate.x',a:{current_temperature:77}}),f({id:'climate.x',a:{current_temperature:25}})],[25,25,0,25,25])});

test('plano: solo imágenes incrustadas y puntos válidos, y cada punto según su dispositivo',()=>{
 const W='data:image/webp;base64,AAAA',q=(id,m={})=>({id,nombre:id,x:10,y:10,...m}),P=m=>c.limpiarPlano({ancho:900,alto:900,dia:W,puntos:[q('luz',{luz:[W,'http://x/a.png']}),q('t'),q('p'),q('k'),q('"><b>'),q('constructor'),q(123),q('lejos',{x:901}),null],...m});
 for(const x of [null,{},{ancho:900,alto:900,dia:'http://x/a.png'},{ancho:900,alto:900,dia:W+'" onerror="x'}])assert.equal(c.limpiarPlano(x),null);
 const p=P();assert.deepEqual(p.puntos.map(x=>x.id),['luz','t','p','k']);assert.deepEqual(p.puntos[0].luz,[W]);assert.equal(p.noche,W);
 const f=c.limpiar({tema:'plano',plano:{luz:['light.a','light.b'],t:['sensor.t'],p:['binary_sensor.p'],k:['sensor.no'],'<x>':['light.c'],vacio:[]}});
 assert.deepEqual(Object.keys(f.plano),['luz','t','p','k']);assert.ok(c.idsDe(f).includes('light.b'));assert.ok(!c.idsDe({...f,tema:undefined}).includes('light.b'));
 const e=new Map([['light.a',{s:'off',a:{}}],['light.b',{s:'on',a:{}}],['sensor.t',{s:'21.44',a:{device_class:'temperature',unit_of_measurement:'°C'}}],['binary_sensor.p',{s:'on',a:{device_class:'door'}}]]);
 const r=c.puntosDe(p,e,f);assert.deepEqual(r.map(x=>x.tipo),['luz','temp','equipo','']);assert.ok(r[0].on&&r[2].aviso);assert.match(r[1].texto,/^21[.,]4°$/);
 e.set('sensor.h',{s:'48',a:{unit_of_measurement:'%'}});e.set('number.h',{s:'4',a:{unit_of_measurement:'°C'}});const v=c.puntosDe(p,e,{plano:{t:['sensor.t','sensor.h'],p:['binary_sensor.p','number.h'],k:['sensor.h','sensor.h']}});assert.deepEqual([v[1].resto,v[2].fila,v[3].fila],['48%','p: abierto','k 48% · 48%']);
 const z={...p,piezas:[{id:'a',nombre:'A',x:0,y:0},{id:'b',nombre:'B',x:0,y:0}]},[ficha,...otras]=c.fichasDe(z,v.map(x=>({...x,pieza:'a'})));assert.equal(ficha.temp.id,'t');assert.deepEqual(ficha.filas.map(x=>x.id),['p','k']);assert.equal(otras.length,0);
 const aviso={ids:['sensor.h'],nombre:'H',aviso:{id:'',cond:'mayor',valor:'40',texto:''}};assert.ok(c.puntosDe(p,e,{plano:{k:['sensor.h']},equipos:[aviso]})[3].aviso);
 const par={ids:['light.a','light.b'],nombre:'Par',aviso:{id:'',cond:'encendido',valor:'',texto:''}};assert.deepEqual(c.puntosDe(p,e,{plano:{t:['light.a'],p:['light.b']},equipos:[par]}).map(x=>!!x.aviso),[false,false,true,false]);
 e.set('sensor.t',{s:'unavailable',a:{}});assert.equal(c.puntosDe(p,e,{plano:{t:['sensor.t','sensor.h']}})[1].tipo,'')});

test('plano: los equipos con capa brillan y conservan su fila, y las luces toman su color',()=>{
 const W='data:image/webp;base64,AAAA',q=(id,m)=>({id,nombre:id,x:1,y:1,luz:[W],...m}),p=c.limpiarPlano({ancho:900,alto:900,dia:W,puntos:[q('tira',{tinte:true}),q('lampara',{}),q('horno',{pieza:'a'}),q('foco',{pieza:'a'})]});
 const ver=(w,color,modo)=>c.puntosDe(p,new Map([['light.t',{s:'on',a:{rgb_color:color,color_mode:modo}}],['switch.l',{s:'on',a:{}}],['sensor.w',{s:w,a:{device_class:'power',unit_of_measurement:'W'}}]]),{plano:{tira:['light.t'],lampara:['switch.l'],horno:['sensor.w'],foco:['light.t']}});
 const r=ver('900',[255,155,55],'color_temp');assert.deepEqual(r.map(x=>[x.tipo,x.on]),[['luz',true],['luz',true],['dato',true],['luz',true]]);assert.match(r[2].fila,/900/);
 assert.equal(r[0].color,'rgb(255,190,125)');assert.equal(r[1].color,'');assert.equal(ver('3',[255,0,0],'rgb')[0].color,'rgb(255,0,0)');assert.equal(ver('3',['x);'])[0].color,'');assert.equal(ver('3')[2].on,false)});

test('plano: el orden de las filas no cruza sus líneas',()=>{
 const fin=[[100,300],[90,10],[200,150],[60,80]],corta=([a,b],[c1,d])=>{const g=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return g(a,b,c1)!==g(a,b,d)&&g(c1,d,a)!==g(c1,d,b)};
 const o=c.sinCruces(4,(i,k)=>Math.hypot(fin[i][0],fin[i][1]-k*40)),l=o.map((i,k)=>[[0,k*40],fin[i]]);
 assert.equal(new Set(o).size,4);for(let i=0;i<4;i++)for(let j=0;j<i;j++)assert.ok(!corta(l[i],l[j]));
 assert.deepEqual([c.sinCruces(0),c.sinCruces(2,()=>1)],[[],[0,1]])});

test('plano: la luz natural sigue al sensor, o al sol si no hay, y de noche no la engaña una lámpara',()=>{
 const l=c.luzNatural;assert.equal(l(13.7,0),1);assert.equal(l(0,1),0);assert.equal(l(0,1,500),0);assert.equal(l(13.7,0,5000),1);assert.equal(l(13.7,0,0),0);
 assert.ok(l(7.5,0)<l(9,0)&&l(9,0)<1);assert.ok(l(13.7,0,50)<l(13.7,0,400)&&l(13.7,0,400)<.8);assert.equal(l(9,0,NaN),l(9,0));
 for(let h=0,a=l(0,1,3000);h<=24;h+=.05){const b=l(h,h<6||h>21?1:0,3000);assert.ok(Math.abs(a-b)<.16);a=b}});

test('plano: cada pieza dice si está ocupada solo con sensores de presencia',()=>{
 const W='data:image/webp;base64,AAAA',p=c.limpiarPlano({ancho:900,alto:900,dia:W,piezas:[{id:'a',nombre:'A',x:0,y:0},{id:'b',nombre:'B',x:0,y:0}],puntos:[['p','a'],['q','a'],['m','b']].map(([id,pieza])=>({id,pieza,x:1,y:1}))});
 const ver=(x,y)=>c.fichasDe(p,c.puntosDe(p,new Map([['binary_sensor.p',{s:x,a:{device_class:'occupancy'}}],['binary_sensor.q',{s:y,a:{device_class:'presence'}}],['binary_sensor.m',{s:'off',a:{device_class:'motion'}}]]),{plano:{p:['binary_sensor.p'],q:['binary_sensor.q'],m:['binary_sensor.m']}})).map(z=>[z.id,z.ocupada]);
 assert.deepEqual(ver('off','on'),[['a',true]]);assert.deepEqual(ver('off','unavailable'),[['a',false]]);assert.deepEqual(ver('unavailable','unavailable'),[])});
