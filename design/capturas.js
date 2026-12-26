// Genera docs/img con una casa inventada. Requiere Playwright: node design/capturas.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=path.join(raiz,'app/src/main/assets'),salida=process.env.SALIDA??path.join(raiz,'docs/img');
const CASA={
 en:{amb:['Living room','Bedroom','Bathroom'],eq:['Air conditioner','Lights','Front door','Fridge','Water heater','Vacuum','Pet feeder','Washer'],luz:'Kitchen',ev:['Dentist','Team meeting','Family lunch'],pot:['Air conditioner power','Water heater power'],cal:'Family',mas:{amb:['Kitchen','Office','Kids room'],eq:['Garage','Window','TV','Lock','Dishwasher','Printer','Router']}},
 es:{amb:['Living','Dormitorio','Baño'],eq:['Aire acondicionado','Luces','Puerta principal','Refrigerador','Termotanque','Aspiradora','Comedero','Lavadora'],luz:'Cocina',ev:['Dentista','Reunión de equipo','Almuerzo familiar'],pot:['Potencia del aire','Potencia del termotanque'],cal:'Familia',mas:{amb:['Cocina','Escritorio','Pieza niños'],eq:['Garaje','Ventana','Televisor','Cerradura','Lavavajillas','Impresora','Router']}}};
const ids=['climate.ac','light.kitchen','binary_sensor.door','binary_sensor.fridge','switch.heater','vacuum.robot','sensor.feeder','sensor.washer'],iconos=['','','','refri','termo','','mascota','lavadora'];
// tema, qué se ve afuera, hora, puerta abierta y variante: un diseño de Cielo o el menú del control
const TOMAS=[['cielo','clima',19,1],['orbita','clima',15],['pixel','clima',21,1],['tinta','agenda',9],['analogico','clima',10],['cordillera','clima',19],['constelacion','agenda',20],['acuario','clima',14,1],['neon','clima',20],['cuarzo','clima',11],['cuarzo','agenda',23],['plano','agenda',20,1],['cielo','clima',10,0,'ligera'],['cielo','clima',13,0,'densa'],['cielo','clima',16,0,'menu']];
// Una casa inventada para Mi casa: cajas isométricas, de atrás hacia delante. Se ejecuta dentro de la página.
function dibujarPlano(nombres){
 const K=58,X=x=>480+x*K,Y=y=>190+y*K,P=(x,y,z)=>[X((x-y)*.866),Y((x+y)*.5-z)],c=document.createElement('canvas');c.width=960;c.height=760;
 const cajas=[],caja=(x,y,z,a,b,h,color,pieza)=>cajas.push({x,y,z,a,b,h,color,pieza}),M='#cfc8bb';
 // piezas: 0 dormitorio, 1 baño, 2 living, 3 cocina
 for(let i=0;i<9;i++){caja(i,-.15,0,1,.15,2.1,M,i<5?0:1);caja(-.15,i,0,.15,1,2.1,M,i<4?0:2);if(i!==3&&i!==6)caja(i,4,0,1,.12,.9,M,i<5?2:3);if(i<4)caja(5,i,0,.12,1,.9,M,1);else if(i>6)caja(5,i,0,.12,1,.9,M,3)}
 caja(.3,.5,0,.25,2.4,1.1,'#7a6650',0);caja(.55,.6,0,2.4,2.2,.5,'#8fa3b8',0);caja(.6,.75,.5,.6,.85,.15,'#eef0f2',0);caja(.6,1.8,.5,.6,.85,.15,'#eef0f2',0);caja(.3,3.1,0,.6,.6,.5,'#9a8268',0);caja(4.1,.2,0,.8,2.4,1.6,'#b9a78e',0);
 caja(5.4,.2,0,2.2,.9,.5,'#e9ecee',1);caja(8.1,.3,0,.7,.7,.9,'#d9dcdf',1);caja(8.1,.3,1.15,.7,.7,.8,'#f0f0ee',1);caja(8.1,2.4,0,.7,1,.75,'#c3ab8b',1);
 caja(.2,5,0,.35,2.8,.95,'#4f7a72',2);caja(.55,5,0,.9,2.8,.45,'#639086',2);caja(2.2,5.8,0,.9,1.2,.35,'#a98762',2);caja(4.55,5.6,0,.3,1.4,.4,'#6f5d49',2);caja(.3,8.2,0,.5,.5,.9,'#6f9a5b',2);
 caja(5.4,4.3,0,2.4,.7,.85,'#d8d2c6',3);caja(8.1,4.3,0,.75,.8,1.8,'#8d959e',3);caja(6.3,6.4,0,1.5,1.2,.75,'#b98f61',3);
 const capa=luz=>{const g=c.getContext('2d');g.clearRect(0,0,960,760);if(!Array.isArray(luz)){g.fillStyle='#000';g.fillRect(0,0,960,760)}
  const cara=(l,color,f,pieza)=>{const t=Array.isArray(luz)?luz:pieza===luz?[1,.8,.55]:[0,0,0],n=parseInt(color.slice(1),16);g.fillStyle=g.strokeStyle=`rgb(${[n>>16,n>>8&255,n&255].map((v,i)=>v*f*t[i])})`;g.beginPath();l.forEach(p=>g.lineTo(...P(...p)));g.closePath();g.fill();g.stroke()};
  [[0,0,5,4,'#b08e67'],[5,0,4,4,'#a9b7bd'],[0,4,5,5,'#b99a74'],[5,4,4,5,'#b7b0a4']].forEach(([x,y,a,b,color],i)=>cara([[x,y,0],[x+a,y,0],[x+a,y+b,0],[x,y+b,0]],color,.8,i));
  for(const{x,y,z,a,b,h,color,pieza}of[...cajas].sort((p,q)=>p.x+p.a/2+p.y+p.b/2+p.z*.1-q.x-q.a/2-q.y-q.b/2-q.z*.1)){const t=z+h;cara([[x,y+b,z],[x+a,y+b,z],[x+a,y+b,t],[x,y+b,t]],color,.62,pieza);cara([[x+a,y,z],[x+a,y+b,z],[x+a,y+b,t],[x+a,y,t]],color,.78,pieza);cara([[x,y,t],[x+a,y,t],[x+a,y+b,t],[x,y+b,t]],color,1,pieza)}
  return c.toDataURL('image/webp',.9)};
 const q=(id,nombre,pieza,x,y,z,luz)=>{const[a,b]=P(x,y,z);return{id,nombre,pieza,x:a,y:b,luz}},f=(id,i,x,y)=>({id,nombre:nombres[i],x,y});
 return JSON.stringify({ancho:960,alto:760,dia:capa([.85,.87,.92]),noche:capa([.13,.16,.27]),piezas:[f('living',0,0,20),f('dormitorio',1,745,20),f('bano',2,725,560),f('cocina',3,0,600)],
  puntos:[q('luz-living','','',2,6,2,[capa(2)]),q('luz-dormitorio','','',2,2,2,[capa(0)]),q('luz-cocina','','',7,6,2,[capa(3)]),q('t-living',nombres[0],'living',3.4,7.6,0),q('t-dormitorio',nombres[1],'dormitorio',2.3,2,.6),q('t-bano',nombres[2],'bano',6.7,2.4,0),q('ac',nombres[4],'living',0,6.2,1.7),q('puerta',nombres[6],'cocina',8.9,7.4,.6),q('refri',nombres[7],'cocina',8.45,4.7,1.8),q('termo',nombres[8],'bano',8.45,.65,2),q('lavadora',nombres[11],'bano',8.8,.65,.5)]});
}
// Se ejecuta dentro de la página.
function preparar([L,tema,modo,abierta,ids,iconos,idioma,variante]){
 const D=(d,h,m=0)=>new Date(2026,11,d,h,m).toISOString(),ahora=Date.now(),hora=new Date().getHours(),pon=(id,s,a={})=>estados.set(id,{s,a});
 const nombres=Object.fromEntries(ids.map((id,i)=>[id,L.eq[i]]));
 pon('climate.ac','cool',{temperature:21});pon('light.kitchen','on',{friendly_name:L.luz});pon('light.desk','off',{});pon('binary_sensor.door',abierta?'on':'off',{device_class:'door'});pon('binary_sensor.fridge','off',{device_class:'door'});pon('switch.heater','off');pon('vacuum.robot','docked');pon('sensor.feeder','Normal');
 pon('sensor.washer','running',{device_class:'enum'});pon('sensor.washer_left',new Date(ahora+42*6e4).toISOString(),{device_class:'timestamp',friendly_name:'Remaining time'});
 [22.9,24.6,23.8].forEach((t,i)=>{pon('sensor.t'+i,String(t),{unit_of_measurement:'°C'});pon('sensor.h'+i,String(44+i*4))});
 pon('weather.home',hora>20?'clear-night':'partlycloudy',{temperature:26.8,humidity:48});pon('sensor.p0','620',{device_class:'power',unit_of_measurement:'W'});pon('sensor.p1','0',{device_class:'power',unit_of_measurement:'W'});
 const sol=hora>=6&&hora<21;pon('sun.sun',sol?'above_horizon':'below_horizon',{next_rising:D(23,6,30),next_setting:D(sol?22:23,20,54)});
 const mas=variante==='densa'?L.mas:{amb:[],eq:[]},otros=['cover.garage','binary_sensor.window','media_player.tv','lock.door','switch.dish','switch.printer','switch.router'];
 mas.amb.forEach((_,i)=>{pon('sensor.t'+(i+3),String(22.1+i),{unit_of_measurement:'°C'});pon('sensor.h'+(i+3),String(43+i*3))});
 if(mas.eq.length){pon(otros[0],'closed',{device_class:'garage'});pon(otros[1],'off',{device_class:'window'});pon(otros[2],'off');pon(otros[3],'locked');pon(otros[4],'off');pon(otros[5],'off');pon(otros[6],'on')}
 aviso='';
 mostrar(JSON.stringify({idioma,dia:variante==='menu'?undefined:100,plantilla:variante==='menu'?undefined:variante,tema:tema==='cielo'?undefined:tema,exterior:{clima:'weather.home',agenda:modo==='agenda'?['calendar.a','calendar.b']:undefined},consumo:['sensor.p0','sensor.p1'],
  ambientes:[...L.amb,...mas.amb].map((nombre,i)=>({nombre,temp:'sensor.t'+i,hum:'sensor.h'+i})),equipos:[...ids.map((id,i)=>({nombre:nombres[id],icono:iconos[i],ids:i===1?[id,'light.desk']:[id],detalle:i===7?'sensor.washer_left':'',aviso:i===2?{cond:'encendido'}:null})),...mas.eq.map((nombre,i)=>({nombre,ids:[otros[i]]}))]}));
 if(modo==='agenda')eventos={'calendar.a':{events:[{start:D(23,9,30),end:D(23,10),summary:L.ev[0]},{start:D(23,15),end:D(23,16),summary:L.ev[1]}]},'calendar.b':{events:[{start:'2026-12-25',end:'2026-12-26',summary:L.ev[2]}]}};
 const H=f=>Array.from({length:145},(_,i)=>{const lu=ahora/1000-86400+i*600,d=new Date(lu*1000);return{lu,x:f(d.getHours()+d.getMinutes()/60)}}),onda=(b,a,o)=>h=>b+a*Math.sin((h-o)/12*Math.PI)+a*.12*Math.sin(h*2.3),n=l=>l.map(p=>({lu:p.lu,s:String(p.x)}));
 historial={'weather.home':H(onda(20.5,6.5,10)).map(p=>({lu:p.lu,s:'sunny',a:{temperature:p.x}})),'sensor.t0':n(H(onda(22.8,1.6,12))),'sensor.t1':n(H(onda(24,1.4,14))),'sensor.t2':n(H(h=>23.2+2.4*Math.exp(-((h-7.5)**2)/.8)+1.6*Math.exp(-((h-21)**2)/.8)+.2*Math.sin(h))),'sensor.p0':n(H(h=>h>13&&h<23?560+90*Math.sin(h*3):4)),'sensor.p1':n(H(h=>h>6&&h<7.5||h>20&&h<21?1500:0))};
 pronostico.daily=['sunny','partlycloudy','rainy','cloudy','sunny','sunny'].map((condition,i)=>({datetime:D(22+i,12),condition,temperature:[29,27,21,23,28,30][i],templow:[15,14,12,12,14,16][i]}));
 pronostico.hourly=Array.from({length:30},(_,i)=>({datetime:new Date(ahora+i*36e5).toISOString(),condition:'sunny',temperature:Math.round(onda(20.5,6.5,10)((hora+i)%24))}));
 if(tema==='plano'){pon('light.desk','on',{});config.plano={'luz-living':['light.desk'],'luz-cocina':['light.kitchen'],'t-living':['sensor.t0','sensor.h0'],'t-dormitorio':['sensor.t1','sensor.h1'],'t-bano':['sensor.t2','sensor.h2'],ac:['climate.ac','sensor.p0'],puerta:['binary_sensor.door'],refri:['binary_sensor.fridge','sensor.t3'],termo:['switch.heater'],lavadora:['sensor.washer','sensor.washer_left']};pon('sensor.t3','4',{unit_of_measurement:'°C'});pintar();ponerPlano(dibujarPlano([...L.amb,L.mas.amb[0],...L.eq]))}
 verNoche=0;pintar();draw();if(variante==='menu')menu(true);
}
(async()=>{
 const b=await chromium.launch(),solo=process.argv.slice(2),idiomas=solo.length?solo:Object.keys(CASA);
 for(const idioma of idiomas){
  const dir=path.join(salida,idioma),L=CASA[idioma];fs.mkdirSync(dir,{recursive:true});
  await Promise.all(TOMAS.map(async([tema,modo,h,abierta,variante])=>{
   const p=await b.newPage({viewport:{width:640,height:360},deviceScaleFactor:2});p.on('pageerror',e=>{console.error(tema,e.message);process.exitCode=1});
   await p.clock.setFixedTime(new Date(2026,11,22,h,tema==='analogico'?10:42));await p.goto('file://'+A+'/index.html');
   if(tema==='plano')await p.addScriptTag({content:dibujarPlano.toString()});await p.evaluate(preparar,[L,tema,modo,!!abierta,ids,iconos,idioma,variante]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
   await p.screenshot({path:path.join(dir,tema+(variante?'-'+variante:h>22?'-noche':'')+'.jpg'),type:'jpeg',quality:84});await p.close();
  }));
  // La página del teléfono, con respuestas inventadas en lugar de la tele.
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:idioma==='es'?'es-CL':'en-US'}),E=(id,nombre,estado,clase='',unidad='',atributos={})=>({id,nombre,estado,clase,unidad,atributos});p.on('pageerror',e=>{console.error('teléfono',e.message);process.exitCode=1});
  const datos={url:'http://homeassistant.local:8123',conectado:true,config:{tema:'constelacion',idioma,exterior:{clima:'weather.home',agenda:['calendar.a']},consumo:['sensor.p0'],ambientes:L.amb.map((nombre,i)=>({nombre,temp:'sensor.t'+i,hum:'sensor.h'+i})),equipos:ids.slice(0,4).map((id,i)=>({nombre:L.eq[i],ids:[id],aviso:i===2?{cond:'encendido'}:null}))},
   entidades:[E('weather.home',idioma==='es'?'Casa':'Home','sunny'),E('calendar.a',L.cal,'off'),...L.pot.map((n,i)=>E('sensor.p'+i,n,i?'0':'620','power','W')),...L.amb.flatMap((n,i)=>[E('sensor.t'+i,n,String(22.9+i),'temperature','°C'),E('sensor.h'+i,n,String(44+i*4),'humidity','%')]),E('climate.ac',L.eq[0],'cool','','',{temperature:21,current_temperature:23}),E('light.kitchen',L.luz,'on'),E('binary_sensor.door',L.eq[2],'off','door'),E('binary_sensor.fridge',L.eq[3],'off','door'),E('switch.heater',L.eq[4],'off'),E('vacuum.robot',L.eq[5],'docked')]};
  await p.route('http://tele/**',r=>{const f=new URL(r.request().url()).pathname.replace('/x','');if(f==='/datos')return r.fulfill({json:datos});if(f==='/plano')return r.fulfill({json:null});if(r.request().method()==='POST')return r.fulfill({json:{ok:true}});
   return r.fulfill({contentType:f?'text/javascript':'text/html; charset=utf-8',body:fs.readFileSync(path.join(A,f||'setup.html'),'utf8').replaceAll('CODIGO','x')})});
  await p.goto('http://tele/x');await p.waitForSelector('#casa',{state:'visible'});await p.screenshot({path:path.join(dir,'telefono-tema.jpg'),type:'jpeg',quality:84});
  await p.locator('[data-watt]').first().evaluate(x=>scrollTo(0,x.getBoundingClientRect().top+scrollY-190));await p.screenshot({path:path.join(dir,'telefono-dispositivos.jpg'),type:'jpeg',quality:84});
  await p.click('#masE');await p.waitForTimeout(300);await p.screenshot({path:path.join(dir,'telefono-buscador.jpg'),type:'jpeg',quality:84});await p.close();
 }
 await b.close();
})();
