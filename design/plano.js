// Hace el plano de Mi casa sin abrir el navegador. Requiere Playwright. Guía: docs/my-home.md
// node design/plano.js home.json [escaneo.glb] [carpeta de salida]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{limpiarPlano}=require('../app/src/main/assets/casa.js');
const args=process.argv.slice(2),glb=args.find(a=>a.toLowerCase().endsWith('.glb')),[casa,salida='.']=args.filter(a=>a!==glb);
if(!casa){console.error('Usage: node design/plano.js home.json [scan.glb] [output folder]');process.exit(2)}
(async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1600,height:1000}});
 p.on('pageerror',e=>console.error(e.message));
 try{
  await p.goto('file://'+path.join(__dirname,'plano.html'));
  await p.waitForFunction(()=>window.plano,null,{timeout:30000}).catch(()=>{throw new Error('The page did not start. It downloads three.js from cdn.jsdelivr.net: check the connection.')});
  if(glb)await p.route('**/escaneo-local',r=>r.fulfill({body:fs.readFileSync(glb),headers:{'access-control-allow-origin':'*'}}));
  const errores=await p.evaluate(([t,g])=>window.plano.cargar(t,g),[fs.readFileSync(casa,'utf8'),glb?'http://plano.local/escaneo-local':'']);
  if(errores.length)throw new Error(errores.join('\n'));
  fs.mkdirSync(salida,{recursive:true});
  const foto=async(nombre,...v)=>fs.writeFileSync(path.join(salida,nombre),Buffer.from((await p.evaluate(v=>window.plano.ver(...v),v)).split(',')[1],'base64'));
  await foto('above.png','arriba',false,[]);await foto('day.png','final',false,[]);await foto('night.png','final',true,'todo');
  const texto=await p.evaluate(()=>window.plano.hacer()),hecho=JSON.parse(texto),plano=limpiarPlano(hecho);
  if(!plano||plano.puntos.length!==hecho.puntos.length||plano.piezas.length!==hecho.piezas.length||texto.length>8e6)throw new Error('The app would not accept this plan.');
  fs.writeFileSync(path.join(salida,'floor-plan.json'),texto);
  console.log(`floor-plan.json: ${plano.piezas.length} rooms, ${plano.puntos.length} points, ${Math.round(texto.length/1024)} KB. Look at above.png, day.png and night.png.`);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
