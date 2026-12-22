// Genera docs/img con una casa inventada. Requiere Playwright: node design/capturas.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=path.join(raiz,'app/src/main/assets'),salida=process.env.SALIDA??path.join(raiz,'docs/img');
const CASA={
 en:{amb:['Living room','Bedroom','Bathroom'],eq:['Air conditioner','Lights','Front door','Fridge','Water heater','Vacuum','Pet feeder','Washer'],luz:'Kitchen',ev:['Dentist','Team meeting','Family lunch'],pot:['Air conditioner power','Water heater power'],cal:'Family',mas:{amb:['Kitchen','Office','Kids room'],eq:['Garage','Window','TV','Lock','Dishwasher','Printer','Router']}},
 es:{amb:['Living','Dormitorio','Baño'],eq:['Aire acondicionado','Luces','Puerta principal','Refrigerador','Termotanque','Aspiradora','Comedero','Lavadora'],luz:'Cocina',ev:['Dentista','Reunión de equipo','Almuerzo familiar'],pot:['Potencia del aire','Potencia del termotanque'],cal:'Familia',mas:{amb:['Cocina','Escritorio','Pieza niños'],eq:['Garaje','Ventana','Televisor','Cerradura','Lavavajillas','Impresora','Router']}}};
const ids=['climate.ac','light.kitchen','binary_sensor.door','binary_sensor.fridge','switch.heater','vacuum.robot','sensor.feeder','sensor.washer'],iconos=['','','','refri','termo','','mascota','lavadora'];
// tema, qué se ve afuera, hora, puerta abierta y variante: un diseño de Cielo o el menú del control
const TOMAS=[['cielo','clima',19,1],['orbita','clima',15],['pixel','clima',21,1],['tinta','agenda',9],['analogico','clima',10],['cordillera','clima',19],['constelacion','agenda',20],['acuario','clima',14,1],['neon','clima',20],['cuarzo','clima',11],['cuarzo','agenda',23],['cielo','clima',10,0,'ligera'],['cielo','clima',13,0,'densa'],['cielo','clima',16,0,'menu']];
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
 verNoche=0;pintar();draw();if(variante==='menu')menu(true);
}
(async()=>{
 const b=await chromium.launch(),solo=process.argv.slice(2),idiomas=solo.length?solo:Object.keys(CASA);
 for(const idioma of idiomas){
  const dir=path.join(salida,idioma),L=CASA[idioma];fs.mkdirSync(dir,{recursive:true});
  await Promise.all(TOMAS.map(async([tema,modo,h,abierta,variante])=>{
   const p=await b.newPage({viewport:{width:640,height:360},deviceScaleFactor:2});p.on('pageerror',e=>{console.error(tema,e.message);process.exitCode=1});
   await p.clock.setFixedTime(new Date(2026,11,22,h,tema==='analogico'?10:42));await p.goto('file://'+A+'/index.html');
   await p.evaluate(preparar,[L,tema,modo,!!abierta,ids,iconos,idioma,variante]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
   await p.screenshot({path:path.join(dir,tema+(variante?'-'+variante:h>22?'-noche':'')+'.jpg'),type:'jpeg',quality:84});await p.close();
  }));
  // La página del teléfono, con respuestas inventadas en lugar de la tele.
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:idioma==='es'?'es-CL':'en-US'}),E=(id,nombre,estado,clase='',unidad='',atributos={})=>({id,nombre,estado,clase,unidad,atributos});p.on('pageerror',e=>{console.error('teléfono',e.message);process.exitCode=1});
  const datos={url:'http://homeassistant.local:8123',conectado:true,config:{tema:'constelacion',idioma,exterior:{clima:'weather.home',agenda:['calendar.a']},consumo:['sensor.p0'],ambientes:L.amb.map((nombre,i)=>({nombre,temp:'sensor.t'+i,hum:'sensor.h'+i})),equipos:ids.slice(0,4).map((id,i)=>({nombre:L.eq[i],ids:[id],aviso:i===2?{cond:'encendido'}:null}))},
   entidades:[E('weather.home',idioma==='es'?'Casa':'Home','sunny'),E('calendar.a',L.cal,'off'),...L.pot.map((n,i)=>E('sensor.p'+i,n,i?'0':'620','power','W')),...L.amb.flatMap((n,i)=>[E('sensor.t'+i,n,String(22.9+i),'temperature','°C'),E('sensor.h'+i,n,String(44+i*4),'humidity','%')]),E('climate.ac',L.eq[0],'cool','','',{temperature:21,current_temperature:23}),E('light.kitchen',L.luz,'on'),E('binary_sensor.door',L.eq[2],'off','door'),E('binary_sensor.fridge',L.eq[3],'off','door'),E('switch.heater',L.eq[4],'off'),E('vacuum.robot',L.eq[5],'docked')]};
  await p.route('http://tele/**',r=>{const f=new URL(r.request().url()).pathname.replace('/x','');if(f==='/datos')return r.fulfill({json:datos});if(r.request().method()==='POST')return r.fulfill({json:{ok:true}});
   return r.fulfill({contentType:f?'text/javascript':'text/html; charset=utf-8',body:fs.readFileSync(path.join(A,f||'setup.html'),'utf8').replaceAll('CODIGO','x')})});
  await p.goto('http://tele/x');await p.waitForSelector('#casa',{state:'visible'});await p.screenshot({path:path.join(dir,'telefono-tema.jpg'),type:'jpeg',quality:84});
  await p.locator('[data-watt]').first().evaluate(x=>scrollTo(0,x.getBoundingClientRect().top+scrollY-190));await p.screenshot({path:path.join(dir,'telefono-dispositivos.jpg'),type:'jpeg',quality:84});
  await p.click('#masE');await p.waitForTimeout(300);await p.screenshot({path:path.join(dir,'telefono-buscador.jpg'),type:'jpeg',quality:84});await p.close();
 }
 await b.close();
})();
