// Del escaneo a un modelo limpio, por pasos. Requiere Playwright (menos roomplan). Guía: docs/clean-model.md
// Las posiciones son las de home.json: x, y y altura, en metros.
const fs=require('fs'),path=require('path');
const USO=`Usage:
  node design/model.js look home.json scan.glb out.png "x,y,h>x,y,h" ...     what a person sees from one point to another
  node design/model.js measure home.json scan.glb SIDE x0,x1,y0,y1,z0,z1 [step]  nearest surface; SIDE: top, x+, x-, y+ or y-
  node design/model.js roomplan room.json [quarter turns] [x,y]             elements of an Apple RoomPlan file, squared
  node design/model.js build furniture.mjs out.glb [home.json scan.glb]     makes the model
  node design/model.js around home.json model.glb out.png                   the finished home from four sides`;
const numeros=(t,n)=>{const l=String(t).split(',').map(Number);if(l.length!==n||!l.every(Number.isFinite))throw new Error(`"${t}": write ${n} numbers with commas.`);return l};

// RoomPlan: cada elemento trae su centro, sus ejes y su tamaño. Se deja a escuadra con los muros y con la esquina en 0,0.
function roomplan(d,cuartos=0,[mx,my]=[0,0]){
 const muros=d.walls??[];if(!muros.length)throw new Error('This file has no walls. Is it the JSON of RoomPlan?');
 // el ángulo de cada muro, sin importar para qué lado mira, pesado por su largo
 let a=0,b=0;for(const{transform:t,dimensions:[w]}of muros){const g=4*Math.atan2(t[2],t[0]);a+=w*Math.cos(g);b+=w*Math.sin(g)}
 const giro=-Math.atan2(b,a)/4+cuartos*Math.PI/2,c=Math.cos(giro),s=Math.sin(giro),rot=(x,z)=>[x*c-z*s,x*s+z*c],l=[];
 for(const tipo of['walls','doors','windows','openings','objects'])for(const o of d[tipo]??[]){
  const t=o.transform,[w,h,f]=o.dimensions,m=rot(t[12],t[14]),u=rot(t[0],t[2]),q=rot(t[8],t[10]),medio=i=>Math.abs(u[i])*w/2+Math.abs(q[i])*f/2;
  l.push({kind:tipo==='objects'?Object.keys(o.category)[0]:tipo.slice(0,-1),confidence:Object.keys(o.confidence??{})[0]??'',x:[m[0]-medio(0),m[0]+medio(0)],y:[m[1]-medio(1),m[1]+medio(1)],z:[t[13]-h/2,t[13]+h/2]})}
 const w=l.filter(e=>e.kind==='wall'),x=Math.min(...w.map(e=>e.x[0]))-mx,y=Math.min(...w.map(e=>e.y[0]))-my,z=Math.min(...w.map(e=>e.z[0])),r=(v,k)=>v.map(n=>+(n-k).toFixed(2)+0);
 return l.map(e=>({...e,x:r(e.x,x),y:r(e.y,y),z:r(e.z,z)}));
}

async function conPagina(casa,glb,usar){
 const{chromium}=require('playwright'),b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
  const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));await p.goto('file://'+path.join(__dirname,'plano.html'));
  await p.waitForFunction(()=>window.plano,null,{timeout:30000}).catch(()=>{throw new Error('The page did not start. It downloads three.js from cdn.jsdelivr.net: check the connection.')});
  if(glb){await p.route('**/escaneo-local',r=>r.fulfill({body:fs.readFileSync(glb),headers:{'access-control-allow-origin':'*'}}));
   const e=await p.evaluate(([t,g])=>window.plano.cargar(t,g),[fs.readFileSync(casa,'utf8'),'http://plano.local/escaneo-local']);if(e.length)throw new Error(e.join('\n'))}
  return await usar(p);
 }finally{await b.close()}
}
const guardar=(f,url)=>fs.writeFileSync(f,Buffer.from(url.split(',')[1],'base64'));

const mirar=(p,vistas)=>p.evaluate(vistas=>{
 const{T,escaneo}=window.plano,W=800,H=600,R=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true}),s=new T.Scene(),g=escaneo().clone(),hoja=document.createElement('canvas');R.setSize(W,H);
 g.traverse(o=>{if(o.isMesh)o.material=[o.material].flat().map(m=>new T.MeshBasicMaterial({map:m.uniforms.map.value,color:m.uniforms.col.value,side:T.DoubleSide}));if(o.isMesh&&o.material.length===1)o.material=o.material[0]});
 s.background=new T.Color('#334');s.add(g);const c=new T.PerspectiveCamera(70,W/H,.05,60),k=hoja.getContext('2d');hoja.width=vistas.length>1?W*2:W;hoja.height=Math.ceil(vistas.length/2)*H;
 vistas.forEach(([a,b],i)=>{c.position.set(a[0],a[2],a[1]);c.lookAt(b[0],b[2],b[1]);R.render(s,c);k.drawImage(R.domElement,i%2*W,(i>>1)*H)});return hoja.toDataURL();
},vistas);

// Una tabla con la primera superficie que se encuentra desde ese lado: sirve para ver dónde empieza y termina cada cosa.
const medir=(p,lado,caja,paso)=>p.evaluate(([lado,[x0,x1,y0,y1,z0,z1],paso])=>{
 const{T,escaneo}=window.plano,min=[x0,y0,z0],max=[x1,y1,z1],[eje,hacia]={top:[2,1],'x+':[0,1],'x-':[0,-1],'y+':[1,1],'y-':[1,-1]}[lado],[h,v]=[0,1,2].filter(e=>e!==eje),n=e=>Math.max(1,Math.round((max[e]-min[e])/paso)),t=Array.from({length:n(v)},()=>Array(n(h)).fill(null)),P=new T.Vector3();
 escaneo().updateMatrixWorld(true);escaneo().traverse(o=>{if(!o.isMesh)return;const q=o.geometry.attributes.position,ix=o.geometry.index,N=ix?ix.count:q.count;
  for(let i=0;i<N;i+=3){const a=[0,1,2].map(j=>{P.fromBufferAttribute(q,ix?ix.getX(i+j):i+j).applyMatrix4(o.matrixWorld);return[P.x,P.z,P.y]});
   if([0,1,2].some(e=>Math.max(...a.map(r=>r[e]))<min[e]||Math.min(...a.map(r=>r[e]))>max[e]))continue;
   const d=Math.min(200,Math.ceil(Math.max(...[0,1,2].map(j=>Math.hypot(...a[j].map((w,e)=>w-a[(j+1)%3][e]))))/paso*2)+1);
   for(let s=0;s<=d;s++)for(let r=0;r<=d-s;r++){const w=[0,1,2].map(e=>a[0][e]+(a[1][e]-a[0][e])*s/d+(a[2][e]-a[0][e])*r/d);if(w.some((m,e)=>m<min[e]||m>max[e]))continue;
    const f=Math.min(t.length-1,Math.floor((w[v]-min[v])/paso)),c=Math.min(t[0].length-1,Math.floor((w[h]-min[h])/paso));if(t[f][c]===null||(w[eje]-t[f][c])*hacia>0)t[f][c]=w[eje]}}});
 const cm=m=>String(Math.round(m*100)).padStart(5),filas=t.map((f,i)=>cm(min[v]+i*paso)+' |'+f.map(w=>w===null?'    .':cm(w)).join(''));if(v===2)filas.reverse();
 return`Centimeters. Columns: ${'xyz'[h]}. Rows: ${'xyz'[v]}. Values: ${'xyz'[eje]} of the first surface.\n      |${t[0].map((_,i)=>cm(min[h]+i*paso)).join('')}\n${filas.join('\n')}`;
},[lado,caja,paso]);

const construir=(p,codigo)=>p.evaluate(async codigo=>{
 const{T,escaneo}=window.plano,[{GLTFExporter},{RoundedBoxGeometry},{mergeGeometries,mergeVertices}]=await Promise.all(['exporters/GLTFExporter.js','geometries/RoundedBoxGeometry.js','utils/BufferGeometryUtils.js'].map(f=>import('three/addons/'+f)));
 const grupos=new Map(),pinturas=new Map();let triangulos=0;
 const pintura=(c,o)=>{if(c?.isMaterial)return c;const k=c+o;if(!pinturas.has(k))pinturas.set(k,new T.MeshStandardMaterial({color:c,roughness:.8,transparent:o<1,opacity:o}));return pinturas.get(k)};
 // geometría de three.js (altura en Y) en su lugar. Se junta lo que comparte pintura y parte: menos trabajo para la tarjeta gráfica.
 const add=(g,[x,y,z],color,{part='',opacity=1,turn=0,lean=0}={})=>{const m=pintura(color,opacity);g=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,z,y),new T.Quaternion().setFromEuler(new T.Euler(lean*Math.PI/180,turn*Math.PI/180,0,'YXZ')),new T.Vector3(1,1,1)));
  for(const a of Object.keys(g.attributes))if(!['position','normal',...m.map?['uv']:[]].includes(a))g.deleteAttribute(a);triangulos+=g.attributes.position.count/3;const k=part+'|'+m.uuid;(grupos.get(k)??grupos.set(k,{part,m,l:[]}).get(k)).l.push(g)};
 const box=(x0,x1,y0,y1,z0,z1,color,{round=0,...o}={})=>{const w=x1-x0,d=y1-y0,h=z1-z0;if(!(w>0&&d>0&&h>0))throw new Error(`box(${[x0,x1,y0,y1,z0,z1]}): each pair goes from less to more.`);add(round?new RoundedBoxGeometry(w,h,d,4,Math.min(round,w/2.01,d/2.01,h/2.01)):new T.BoxGeometry(w,h,d),[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],color,o)};
 const cylinder=(x,y,z0,z1,r,color,{top=r,...o}={})=>add(new T.CylinderGeometry(top,r,z1-z0,40),[x,y,(z0+z1)/2],color,o);
 const picture=(w,h,dibujar,[rx,ry]=[1,1])=>{const c=document.createElement('canvas');c.width=w;c.height=h;dibujar(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,roughness:.8})};
 // un pedazo del escaneo, con su foto tomada desde arriba: para lo que no se puede hacer con cajas
 const fromScan=([x0,x1,y0,y1,z0,z1],{lift=0,...o}={})=>{if(!escaneo())throw new Error('fromScan needs home.json and scan.glb.');const V=[],s=new T.Scene(),P=new T.Vector3();escaneo().updateMatrixWorld(true);
  escaneo().traverse(m=>{if(!m.isMesh)return;const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,p=q.attributes.position,U=q.attributes.uv,v=[],u=[];for(let i=0;i<p.count;i+=3){const a=[0,1,2].map(j=>P.fromBufferAttribute(p,i+j).applyMatrix4(m.matrixWorld).toArray());if(a.every(([x,z,y])=>x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1)){v.push(...a.flat());for(let j=0;j<3;j++)u.push(U?U.getX(i+j):0,U?U.getY(i+j):0)}}
   if(!v.length)return;V.push(...v);const g=new T.BufferGeometry(),n=[m.material].flat()[0].uniforms;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));s.add(new T.Mesh(g,new T.MeshBasicMaterial({map:n.map.value,color:n.col.value,side:T.DoubleSide})))});
  if(!V.length)throw new Error('fromScan: there is nothing of the scan in that box.');
  const R=new T.WebGLRenderer({preserveDrawingBuffer:true,alpha:true}),w=x1-x0,d=y1-y0,c=new T.OrthographicCamera(-w/2,w/2,d/2,-d/2,.1,20);R.setSize(512,512);c.position.set((x0+x1)/2,z1+1,(y0+y1)/2);c.up.set(0,0,-1);c.lookAt((x0+x1)/2,0,(y0+y1)/2);R.render(s,c);
  const g=new T.BufferGeometry(),u=[];for(let i=0;i<V.length;i+=3){u.push((V[i]-x0)/w,1-(V[i+2]-y0)/d);V[i+1]+=lift}g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
  const foto=picture(512,512,k=>k.drawImage(R.domElement,0,0));foto.side=T.DoubleSide;R.dispose();add(g,[0,0,0],foto,o)};
 const url=URL.createObjectURL(new Blob([codigo],{type:'text/javascript'})),{default:hacer}=await import(url);if(typeof hacer!=='function')throw new Error('The file must export a default function.');
 await hacer({T,add,box,cylinder,picture,fromScan});if(!grupos.size)throw new Error('The model is empty.');
 const S=new T.Scene();for(const{part,m,l}of grupos.values()){const k=new T.Mesh(mergeVertices(mergeGeometries(l)),m);if(part)k.userData.part=k.name=part;S.add(k)}
 const datos=new Uint8Array(await new GLTFExporter().parseAsync(S,{binary:true}));let t='';for(let i=0;i<datos.length;i+=32768)t+=String.fromCharCode(...datos.subarray(i,i+32768));
 return{url:','+btoa(t),triangulos,mallas:grupos.size,partes:[...new Set([...grupos.values()].map(g=>g.part).filter(Boolean))]};
},codigo);

const alrededor=(p,casa)=>p.evaluate(async casa=>{
 const c=JSON.parse(casa),hoja=document.createElement('canvas'),k=hoja.getContext('2d'),inicio=c.view?.turn??45;hoja.width=2440;hoja.height=2000;
 for(let i=0;i<4;i++){c.view={...c.view,turn:inicio+i*90};const e=await window.plano.cargar(JSON.stringify(c));if(e.length)throw new Error(e.join('\n'));const im=new Image();im.src=window.plano.ver('final',false,[]);await im.decode();k.drawImage(im,i%2*1220,(i>>1)*1000)}
 return hoja.toDataURL();
},casa);

async function principal([orden,...a]){
 if(orden==='look'&&a.length>3){const[casa,glb,salida,...v]=a,vistas=v.map(t=>t.split('>').map(q=>numeros(q,3)));if(vistas.some(q=>q.length!==2))throw new Error('Write each view as "x,y,h>x,y,h".');guardar(salida,await conPagina(casa,glb,p=>mirar(p,vistas)));return salida}
 if(orden==='measure'&&a.length>3&&['top','x+','x-','y+','y-'].includes(a[2])){const paso=Number(a[4]??.05);if(!(paso>=.01))throw new Error('The step must be 0.01 or more.');return conPagina(a[0],a[1],p=>medir(p,a[2],numeros(a[3],6),paso))}
 if(orden==='roomplan'&&a.length){const v=r=>r.map(n=>n.toFixed(2).padStart(5)).join(' to ');return roomplan(JSON.parse(fs.readFileSync(a[0],'utf8')),Number(a[1]??0),a[2]?numeros(a[2],2):undefined).map(e=>`${e.kind.padEnd(12)} x ${v(e.x)}   y ${v(e.y)}   height ${v(e.z)}   ${e.confidence}`).join('\n')}
 if(orden==='build'&&(a.length===2||a.length===4)){const r=await conPagina(a[2],a[3],p=>construir(p,fs.readFileSync(a[0],'utf8')));guardar(a[1],r.url);return`${a[1]}: ${Math.round(fs.statSync(a[1]).size/1024)} KB, ${r.triangulos} triangles, ${r.mallas} meshes. Parts: ${r.partes.join(', ')||'none'}.`}
 if(orden==='around'&&a.length===3){guardar(a[2],await conPagina(a[0],a[1],p=>alrededor(p,fs.readFileSync(a[0],'utf8'))));return a[2]}
 throw new Error(USO);
}
module.exports={roomplan};
if(require.main===module)principal(process.argv.slice(2)).then(console.log).catch(e=>{console.error(e.message);process.exit(1)});
