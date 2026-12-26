const $=i=>document.getElementById(i),raiz=location.pathname.replace(/\/$/,'');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let previo={}; // clima y calendarios elegidos, por si vuelve a ese modo
let plano=null; // el archivo de Mi casa que tiene la tele
const MAX_PLANO=8*1024*1024; // el mismo límite que SetupServer
let cfg=limpiar(null),estados=new Map(),abiertos=new Set();

// Textos fijos de setup.html: data-t traduce el contenido; data-tp y data-ta, el ejemplo y la etiqueta.
function traducir(){
 formato(cfg);document.title=tr('Configurar HA Wallpaper');
 for(const[d,p]of[['t','textContent'],['tp','placeholder'],['ta','ariaLabel']])document.querySelectorAll(`[data-${d}]`).forEach(x=>x[p]=tr(x.dataset[d]));
 if($('url').value)$('token').placeholder=tr('Guardado. Escribe uno nuevo solo para cambiarlo');
}
function decir(t,bien){$('aviso').hidden=!t;$('aviso').textContent=t;$('aviso').className=bien?'bien':''}
async function api(ruta,opciones){
 let r;
 try{r=await(await fetch(raiz+ruta,opciones)).json()}catch{r={error:tr('La tele no responde. Abre la app HA Wallpaper y escanea el código otra vez.')}}
 return r;
}
async function cargar(){
 decir(tr('Leyendo los dispositivos de tu casa…'),true);
 const d=await api('/datos');decir(d.error??'');
 if('url' in d)$('url').value=d.url;
 $('token').required=!d.url;traducir();
 $('casa').hidden=$('pie').hidden=$('vivo').hidden=!d.conectado;
 $('plegado').open=!d.conectado;
 if(!d.conectado)return;
 estados=new Map(d.entidades.map(e=>[e.id,{s:e.estado,a:{...e.atributos,friendly_name:e.nombre,device_class:e.clase,unit_of_measurement:e.unidad}}]));
 cfg=d.config?limpiar(d.config):proponer(estados);
 plano=limpiarPlano(await api('/plano'));
 traducir();
 if(!d.config)decir(tr('Te proponemos una selección inicial. Mírala en la tele, ajústala y guárdala.'),true);
 pintar();
}
const nombre=id=>estados.get(id)?.a.friendly_name||id;
const elige=(camino,id,rot)=>`<label>${rot}</label><button type="button" class="elige" data-elige="${camino}" aria-label="${rot}: ${esc(id?nombre(id):tr('ninguno'))}">${id?esc(nombre(id)):tr('Elegir')}</button>`;
const campo=(camino,v,rot,mas='')=>`<label>${rot}<input data-campo="${camino}" value="${esc(v)}" ${mas}></label>`;
const opciones=(o,v,vacio)=>`<option value="">${vacio}</option>`+Object.entries(o).map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${tr(t)}</option>`).join('');
const mover=(lista,i,n)=>`<div class="fila"><button type="button" data-mueve="${lista}.${i}.-1" ${i?'':'disabled'}>${tr('Subir')}</button><button type="button" data-mueve="${lista}.${i}.1" ${i<n-1?'':'disabled'}>${tr('Bajar')}</button><button type="button" data-quita="${lista}.${i}">${tr('Quitar')}</button></div>`;
const caja=(clave,titulo,sub,cuerpo)=>`<details class="caja" data-clave="${clave}" ${abiertos.has(clave)?'open':''}><summary>${esc(titulo)}<span>${esc(sub)}</span></summary>${cuerpo}</details>`;

// Cada cambio va a la tele por una sola cola, para que un guardado y una vista no se crucen.
let espera=0,enCola=false,cola=Promise.resolve();
const mandar=(ruta,body)=>cola=cola.then(()=>api(ruta,{method:'POST',headers:{'Content-Type':'application/json'},body:body??(enCola=false,JSON.stringify(cfg))}));
function enviar(){clearTimeout(espera);espera=setTimeout(async()=>{
 if(enCola)return; // la que espera tomará lo último
 enCola=true;const r=await mandar('/vista');if(r.error)decir(r.error);
},250)}

function pintar(){
 enviar();
 const m=modelo(estados,cfg);
 const plantilla=cfg.plantilla??'normal',tope=plantillaDe(cfg),tema=cfg.tema??'cielo',ligera=!cfg.tema&&plantilla==='ligera',clima=cfg.exterior.clima,hayClima=climaDe(estados)??'',agenda=cfg.exterior.agenda,modo=modoDe(cfg.exterior),calendarios=[...estados.keys()].filter(i=>dominio(i)==='calendar'),potencias=[...estados.keys()].filter(i=>enWatts(estados.get(i))||cfg.consumo?.includes(i));
 const rota=cfg.rotar!==false,maxA=rota?MAX_AMBIENTES:tope.ambientes,maxE=rota||ligera?MAX_EQUIPOS:tope.equipos;
 const cupo=(n,max,total)=>(total>max?tr('Hasta {0}; caben {1} a la vez.',total,max):tr('Hasta {0}.',total))+(n>max?' '+tr(rota?'Se van alternando.':'Los demás quedan guardados.'):'');
 $('casa').innerHTML=`<h2>${tr('Tema')}</h2><div class="fila dos">${Object.entries(TEMAS).map(([k,v])=>`<button type="button" data-tema="${k}" aria-pressed="${k===tema}">${tr(v.nombre)}</button>`).join('')}</div><p>${tr(TEMAS[tema].texto)}</p>${tema==='plano'?miCasa():''}
 ${cfg.tema?'':`<h2>${tr('Diseño')}</h2><div class="fila">`+Object.entries(PLANTILLAS).map(([k,v])=>`<button type="button" data-plantilla="${k}" aria-pressed="${k===plantilla}">${tr(v.nombre)}</button>`).join('')+'</div>'}
 <p>${ligera?tr('La hora en grande, temperaturas y avisos.'):tr('En pantalla caben {0} ambientes y {1} dispositivos.',tope.ambientes,tope.equipos)}</p>
 <label>${tr('Alternar lo que no cabe')}<select data-rotar><option value="1">${tr('Sí, cada 30 segundos')}</option><option value="" ${rota?'':'selected'}>${tr('No')}</option></select></label>${rota?`<p>${tr('El clima también alterna entre días y horas. Lo que tiene un aviso queda siempre a la vista.')}</p>`:''}
 <h2>${tr('Afuera y calendario')}</h2><div class="caja"><label>${tr('Mostrar')}<select data-modo>${Object.entries(MODOS).map(([k,t])=>`<option value="${k}" ${k===modo?'selected':''} ${k===modo||modosCon(clima||hayClima,calendarios).includes(k)?'':'disabled'}>${tr(t)}</option>`).join('')}</select></label>
 ${modo.includes('clima')?elige('exterior.clima',clima,tr('Lugar'))+`<p>${tr('Usa la ubicación de tu casa en Home Assistant. Para otra ciudad, agrégala allá y elígela aquí.')}${ligera?' '+tr('En este diseño se ven solo el ícono y la temperatura.'):''}</p>`:''}
 ${modo.includes('sensor')?elige('exterior.temp',cfg.exterior.temp,tr('Temperatura'))+elige('exterior.hum',cfg.exterior.hum,tr('Humedad')):''}
 ${agenda?`<label>${tr('Calendarios')}</label>${calendarios.map(i=>`<button type="button" class="elige" data-cal="${esc(i)}" aria-pressed="${agenda.includes(i)}">${agenda.includes(i)?'✓ ':''}${esc(nombre(i))}</button>`).join('')}<p>${tr(ligera?'En este diseño se ve solo el próximo evento.':unEvento(cfg.tema)?'Los tres próximos eventos se van turnando.':'Se ven los tres próximos eventos.')}</p>`:''}
 ${hayClima?'':`<p>${tr('Para ver el clima, agrega en Home Assistant una integración como Met.no.')}</p>`}${calendarios.length?'':`<p>${tr('Para ver tus eventos, agrega un calendario en Home Assistant.')}</p>`}</div>
 ${potencias.length?`<h2>${tr('Consumo eléctrico')}</h2><div class="caja"><p>${tr('La tele muestra la suma en los temas Analógico, Cordillera y Cuarzo. Elige un solo sensor por equipo para no contarlo dos veces.')}</p>${potencias.map(i=>`<button type="button" class="elige" data-watt="${esc(i)}" aria-pressed="${!!cfg.consumo?.includes(i)}">${cfg.consumo?.includes(i)?'✓ ':''}${esc(nombre(i))}, ${esc(texto(i,estados.get(i)))}</button>`).join('')}</div>`:''}
 <h2>${tr('Ambientes')}</h2><p>${cupo(cfg.ambientes.length,tope.ambientes,maxA)}</p>`
 +cfg.ambientes.map((a,i)=>caja('a'+i,a.nombre||tr('Sin nombre'),`${m.ambientes[i].temp}°${m.ambientes[i].hum&&', '+tr('{0}% humedad',m.ambientes[i].hum)}`,
  campo(`ambientes.${i}.nombre`,a.nombre,tr('Nombre'))+elige(`ambientes.${i}.temp`,a.temp,tr('Temperatura'))+elige(`ambientes.${i}.hum`,a.hum,tr('Humedad'))+mover('ambientes',i,cfg.ambientes.length))).join('')
 +(cfg.ambientes.length<maxA?`<button type="button" id="masA">${tr('Agregar ambiente')}</button>`:'')
 +`<h2>${tr('Dispositivos')}</h2><p>${ligera?tr('En este diseño no se muestran, pero sus avisos sí aparecen.'):cupo(cfg.equipos.length,tope.equipos,maxE)+' '+tr('Si juntas varios, la tele muestra cuántos están encendidos.')}</p>`
 +cfg.equipos.map((q,i)=>{const v=q.aviso;return caja('e'+i,q.nombre||tr('Sin nombre'),m.equipos[i].texto,
  campo(`equipos.${i}.nombre`,q.nombre,tr('Nombre'))
  +`<label>${tr('Dispositivos')}</label>`+q.ids.map((id,j)=>`<button type="button" class="elige" data-elige="equipos.${i}.ids.${j}">${esc(nombre(id))}</button>`).join('')
  +`<button type="button" class="elige" data-elige="equipos.${i}.ids.${q.ids.length}">${tr('Agregar otro')}</button>`
  +`<label>${tr('Datos adicionales (opcional)')}</label>`+q.detalle.map((id,j)=>`<button type="button" class="elige" data-elige="equipos.${i}.detalle.${j}">${esc(nombre(id))}</button>`).join('')
  +(q.detalle.length<MAX_DATOS?`<button type="button" class="elige" data-elige="equipos.${i}.detalle.${q.detalle.length}">${tr('Agregar dato')}</button>`:'')
  +`<label>${tr('Ícono')}<select data-campo="equipos.${i}.icono">${opciones(ICONOS,q.icono,tr('Automático'))}</select></label>`
  +`<label>${tr('Destacar cuando')}<select data-cond="${i}">${opciones(CONDICIONES,v?.cond,tr('Nunca'))}</select></label>`
  +(v?(v.cond==='encendido'?'':campo(`equipos.${i}.aviso.valor`,v.valor,tr('Valor')))+elige(`equipos.${i}.aviso.id`,v.id,tr('Mirar otro sensor (opcional)'))+campo(`equipos.${i}.aviso.texto`,v.texto,tr('Frase del aviso (opcional)'),`placeholder="${tr('La puerta está abierta')}"`):'')
  +mover('equipos',i,cfg.equipos.length))}).join('')
 +(cfg.equipos.length<maxE?`<button type="button" id="masE">${tr('Agregar dispositivo')}</button>`:'')
 +`<h2>${tr('Brillo')}</h2><div class="caja">${[['dia','Brillo de día',DIA],['noche','Brillo de noche',NOCHE]].map(([k,n,r])=>`<label>${tr(n)} <output>${cfg[k]??r.normal}%</output><input type="range" data-campo="${k}" aria-label="${tr(n)}" min="${r.min}" max="${r.max}" value="${cfg[k]??r.normal}"></label>`).join('')}<p>${tr('Al mover uno, la tele muestra por unos segundos cómo se verá a esa hora. De noche nunca brilla más que de día.')}</p></div>
 <h2>${tr('Idioma y hora')}</h2><div class="caja"><label>${tr('Idioma')}<select data-idioma>${opciones(IDIOMAS,cfg.idioma,tr('El de la tele'))}</select></label><label>${tr('Formato de hora')}<select data-doce><option value="">${tr('24 horas')}</option><option value="1" ${cfg.doce?'selected':''}>${tr('12 horas')}</option></select></label></div>`;
}
// El plano se carga como archivo; cada punto se une aquí con sus dispositivos.
function miCasa(){
 if(plano){cfg.plano??={};for(const q of plano.puntos)cfg.plano[q.id]??=[]}
 return`<div class="caja"><label>${tr(plano?'Cambiar el plano':'Archivo del plano')}<input type="file" id="archivo" accept=".json,application/json"></label><p>${tr('Queda guardado solo en la tele.')} <a href="https://github.com/felipegodoycc/homeassistant-wallpaper/blob/main/docs/my-home${idioma==='es'?'.es':''}.md" target="_blank" rel="noreferrer">${tr('Cómo hacer el plano de tu casa')}</a></p></div>`
  +(plano?caja('plano',tr('Puntos del plano'),tr('{0} de {1} con dispositivo',plano.puntos.filter(q=>cfg.plano[q.id].length).length,plano.puntos.length),plano.puntos.map(q=>`<label>${esc(q.nombre)}</label>`+[...cfg.plano[q.id],''].slice(0,q.luz.length?10:4).map((id,j)=>`<button type="button" class="elige" data-elige="plano.${q.id}.${j}" aria-label="${esc(q.nombre)}: ${esc(id?nombre(id):tr('ninguno'))}">${id?esc(nombre(id)):tr(j?'Agregar otro':'Elegir')}</button>`).join('')).join('')):'');
}
async function cargarPlano(archivo){
 let texto='',nuevo=null;
 try{texto=await archivo.text();nuevo=limpiarPlano(JSON.parse(texto))}catch{}
 if(!nuevo||archivo.size>MAX_PLANO)return decir(tr('Ese archivo no es un plano válido.'));
 decir(tr('Enviando el plano a la tele…'),true);
 const r=await mandar('/plano',texto);
 if(r.error)return decir(r.error);
 plano=nuevo;cfg.plano=Object.fromEntries(Object.entries(cfg.plano??{}).filter(([k])=>plano.puntos.some(q=>q.id===k)));abiertos.add('plano');decir(tr('Plano cargado. Elige el dispositivo de cada punto y guarda.'),true);pintar();
}
function poner(camino,valor){
 const p=camino.split('.'),k=p.pop(),o=p.reduce((x,y)=>x[y],cfg);
 if(Array.isArray(o)){if(valor)o[k]=valor;else o.splice(k,1)}else o[k]=valor;
}

// Al elegir el estado de un electrodoméstico, suma solo su tiempo restante.
function nuevoEquipo(id){
 const clave=id.split('.')[1].split('_')[0],resto=estados.get(id)?.a.device_class==='enum'?[...estados].find(([i,e])=>restante(i,e)&&i.split('.')[1].split('_')[0]===clave)?.[0]:'';
 let n=nombre(id);
 if(resto){const a=n.split(' '),b=nombre(resto).split(' '),k=a.findIndex((p,i)=>p!==b[i]);if(k>0)n=a.slice(0,k).join(' ')}
 return{nombre:n,ids:[id],detalle:resto?[resto]:[],icono:'',aviso:null};
}

// que: 'temp' o 'hum' limita la lista a lo que mide eso; actual: el id elegido hoy.
let busco=null,tipo='',tecnicos=false;
function buscar(alElegir,titulo,actual='',que='',opcional=false,cerca=''){
 busco={alElegir,actual,que,opcional,cerca};tipo='';tecnicos=false;$('queBusco').textContent=titulo;$('busca').value='';
 $('buscador').showModal();listar();$('busca').focus();
}
const sirve=(id,e)=>busco.que==='clima'?dominio(id)==='weather':!busco.que||tipoDe(id,e)===busco.que||['climate','weather'].includes(dominio(id))&&Number.isFinite(medida(e,id,busco.que));
// Marca lo buscado sin perder tildes: compara letra por letra ya normalizada.
function marcar(t,palabras){
 const letras=[...t],plano=letras.map(c=>norma(c)||' '),on=letras.map(()=>false),junto=plano.join('');
 if(junto.length===letras.length)for(const p of palabras)for(let i=junto.indexOf(p);p&&i>=0;i=junto.indexOf(p,i+1))on.fill(true,i,i+p.length);
 return letras.map((c,i)=>(on[i]&&!on[i-1]?'<mark>':'')+esc(c)+(on[i]&&!on[i+1]?'</mark>':'')).join('');
}
function listar(){
 const q=$('busca').value.trim(),palabras=norma(q).split(' ').filter(Boolean);
 const todos=[...estados].map(([id,e])=>({id,e,n:nombre(id).replace(/\s+/g,' ').trim(),t:tipoDe(id,e)})).filter(x=>(x.t||tecnicos)&&sirve(x.id,x.e));
 const calzan=todos.filter(x=>palabras.every(p=>norma(x.n+' '+x.id).includes(p)));
 const cuantos=t=>calzan.filter(x=>(x.t??'otro')===t).length;
 const r=calzan.filter(x=>!tipo||(x.t??'otro')===tipo);
 const orden=Object.keys(TIPOS),porNombre=x=>palabras.every(p=>norma(x.n).includes(p)),peso=x=>(x.id===busco.actual?-4:0)+(porNombre(x)?-2:0)+(palabras[0]&&norma(x.n).startsWith(palabras[0])?-1:0);
 r.sort((a,b)=>orden.indexOf(a.t??'otro')-orden.indexOf(b.t??'otro')||peso(a)-peso(b)||hay(b.e)-hay(a.e)||a.n.localeCompare(b.n));
 $('borra').hidden=!q;
 $('tipos').hidden=!!busco.que;
 $('tipos').innerHTML=`<button type="button" data-tipo="" aria-pressed="${!tipo}">${tr('Todos')}</button>`+orden.filter(t=>cuantos(t)||t===tipo).map(t=>`<button type="button" data-tipo="${t}" aria-pressed="${t===tipo}">${tr(TIPOS[t])} ${cuantos(t)}</button>`).join('');
 $('cuenta').textContent=q?r.length===1?tr('1 resultado para "{0}"',q):tr('{0} resultados para "{1}"',r.length,q):tr('{0} disponibles',r.length);
 // Sin buscar ni filtrar, unos pocos por tipo; el resto está a un toque.
 const resumen=!q&&!tipo&&!busco.que,veces={};for(const x of todos)veces[x.n]=(veces[x.n]??0)+1;
 const valor=x=>dominio(x.id)==='number'&&x.t?tr('Programada: {0}',texto(x.id,x.e,x.n)):texto(x.id,x.e,x.n);
 const fila=x=>`<button type="button" data-id="${esc(x.id)}" ${x.id===busco.actual?'aria-current="true"':''}><b>${marcar(x.n,palabras)}${veces[x.n]>1||!porNombre(x)?`<small>${marcar(x.id,palabras)}</small>`:''}</b><span>${esc(valor(x))}</span></button>`;
 const mismos=!q&&!tipo&&busco.cerca?parientes(estados,busco.cerca).map(id=>({id,e:estados.get(id),n:nombre(id).replace(/\s+/g,' ').trim(),t:tipoDe(id,estados.get(id))})).sort((a,b)=>hay(b.e)-hay(a.e)||a.n.localeCompare(b.n)):[];
 let h=mismos.length?`<h3>${tr('Del mismo equipo')}</h3>`+mismos.map(fila).join(''):'';
 for(const t of orden){
  const g=r.filter(x=>(x.t??'otro')===t);if(!g.length)continue;
  const tope=resumen?4:60;
  h+=(tipo||busco.que?'':`<h3>${tr(TIPOS[t])}</h3>`)+g.slice(0,tope).map(fila).join('')
   +(g.length>tope?resumen?`<button type="button" class="mas" data-tipo="${t}">${tr('Ver los {0}',g.length)}</button>`:`<p>${tr('Hay {0} más. Escribe para acotar.',g.length-tope)}</p>`:'');
 }
 $('lista').innerHTML=(busco.opcional&&busco.actual&&!q?`<button type="button" class="mas" data-id="">${tr('Quitar la selección actual')}</button>`:'')
  +(h||`<p>${tr(tecnicos?'Nada coincide con "{0}". Prueba con menos letras.':'Nada coincide con "{0}". Prueba con menos letras o incluye los datos técnicos.',esc(q))}</p>`)
  +(tecnicos||busco.que?'':`<button type="button" class="mas" id="tecnicos">${tr('Incluir datos técnicos')}</button>`);
}
$('busca').oninput=()=>{listar();$('buscador').scrollTop=0};
$('busca').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}; // cierra el teclado y deja ver la lista
$('borra').onclick=()=>{$('busca').value='';listar();$('busca').focus()};
$('cerrar').onclick=()=>$('buscador').close();
$('buscador').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='tecnicos'){tecnicos=true;listar()}
 else if('tipo' in b.dataset){tipo=b.dataset.tipo;listar();$('buscador').scrollTop=0}
 else if('id' in b.dataset){busco.alElegir(b.dataset.id);$('buscador').close();pintar()}
};

$('casa').addEventListener('toggle',e=>{const k=e.target.dataset?.clave;if(k)e.target.open?abiertos.add(k):abiertos.delete(k)},true);
$('casa').oninput=e=>{if(e.target.tagName==='INPUT'&&e.target.dataset.campo){
 const t=e.target,rango=t.type==='range';
 poner(t.dataset.campo,rango?+t.value:t.value);if(rango)t.previousElementSibling.textContent=t.value+'%';
 enviar();
}};
$('casa').onchange=e=>{
 const t=e.target;
 if(t.id==='archivo')return t.files[0]&&cargarPlano(t.files[0]);
 if(t.dataset.campo){
  if(t.type==='range')return; // ya lo tomó oninput
  poner(t.dataset.campo,t.value);
  // Redibujar al salir de un campo de texto se comería el toque en el botón siguiente.
  if(t.tagName==='INPUT'){if(t.dataset.campo.endsWith('.nombre'))t.closest('details').querySelector('summary').firstChild.data=t.value||tr('Sin nombre');return}
 }
 else if('modo' in t.dataset){
  const x=cfg.exterior,c=calendariosDe(estados);
  previo={clima:x.clima||previo.clima||climaDe(estados),agenda:x.agenda??previo.agenda??(c.length?c:[...estados.keys()].filter(i=>dominio(i)==='calendar'))};
  ponerModo(x,t.value,previo.clima,previo.agenda);
 }
 else if('idioma' in t.dataset){cfg.idioma=t.value||undefined;traducir()}
 else if('doce' in t.dataset)cfg.doce=!!t.value||undefined;
 else if('rotar' in t.dataset)cfg.rotar=t.value?undefined:false;
 else if(t.dataset.cond){const q=cfg.equipos[t.dataset.cond];q.aviso=t.value?{id:'',valor:'',texto:'',...q.aviso,cond:t.value}:null}
 pintar();
};
$('casa').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.watt){const w=cfg.consumo??[];cfg.consumo=w.includes(d.watt)?w.filter(i=>i!==d.watt):[...w,d.watt];return pintar()}
 if(d.tema){cfg.tema=d.tema==='cielo'?undefined:d.tema;return pintar()}
 if(d.plantilla){cfg.plantilla=d.plantilla;return pintar()}
 if(d.cal){
  const a=cfg.exterior.agenda,n=a.includes(d.cal)?a.filter(i=>i!==d.cal):[...a,d.cal];
  if(n.length)cfg.exterior.agenda=n; // para no ver ninguno se cambia lo que muestra
  return pintar();
 }
 if(d.elige){
  const c=d.elige,actual=c.split('.').reduce((x,y)=>x?.[y],cfg)??'',que=/\.(temp|hum|clima)$/.exec(c)?.[1]??'';
  return buscar(id=>poner(c,id),tr(que==='temp'?'Elige la temperatura':que==='clima'?'Elige el lugar':que?'Elige la humedad':'Elige un dispositivo'),actual,que,que!=='clima',/^equipos\.\d+\./.test(c)?cfg.equipos[c.split('.')[1]].ids[0]:'');
 }
 if(b.id==='masA')return buscar(id=>{if(id){cfg.ambientes.push({nombre:nombre(id),temp:id,hum:''});abiertos.add('a'+(cfg.ambientes.length-1))}},tr('Elige la temperatura'),'','temp');
 if(b.id==='masE')return buscar(id=>{if(id){cfg.equipos.push(nuevoEquipo(id));abiertos.add('e'+(cfg.equipos.length-1))}},tr('Elige un dispositivo'));
 const [l,i,n]=(d.mueve??d.quita).split('.'),x=cfg[l].splice(+i,1)[0];
 if(d.mueve)cfg[l].splice(+i+ +n,0,x);
 abiertos.clear();pintar();
};
$('conexion').onsubmit=async e=>{
 e.preventDefault();const b=e.submitter;if(b)b.disabled=true;
 decir(tr('Probando la conexión desde la tele…'),true);
 const r=await api('/conectar',{method:'POST',body:new URLSearchParams(new FormData(e.target))});
 if(b)b.disabled=false;
 if(r.error)return decir(r.error);
 $('token').value='';cargar();
};
$('guardar').onclick=async()=>{
 const vacio=cfg.equipos.find(q=>!q.ids.length);
 if(vacio)return decir(tr('Elige un dispositivo para "{0}" o quítalo.',vacio.nombre));
 const falta=cfg.equipos.find(q=>q.aviso&&q.aviso.cond!=='encendido'&&!q.aviso.valor.trim());
 if(falta)return decir(tr('Escribe el valor del aviso de "{0}".',falta.nombre));
 clearTimeout(espera);enCola=false;
 const r=await mandar('/config',JSON.stringify(cfg));
 decir(r.error??tr('Guardado. Así se verá el salvapantallas.'),!r.error);
};
traducir();cargar();
