const test=require('node:test'),assert=require('node:assert/strict'),{roomplan}=require('../design/model.js');
// Una pieza de 4 x 3 girada 20 grados y corrida: debe volver a quedar a escuadra, con la esquina y el piso en 0.
const G=20*Math.PI/180,c=Math.cos(G),s=Math.sin(G),pon=(x,y,z,dir,dim,cat)=>{const u=dir?[0,1]:[1,0],q=dir?[-1,0]:[0,1],r=([a,b])=>[a*c-b*s,a*s+b*c],[X,Z]=r([x,y]),U=r(u),Q=r(q);return{transform:[U[0],0,U[1],0,0,1,0,0,Q[0],0,Q[1],0,X+5,z-1.3,Z-7,1],dimensions:dim,category:{[cat]:{}},confidence:{high:{}}}};
const sala={walls:[pon(2,0,1.2,0,[4,2.4,0],'wall'),pon(2,3,1.2,0,[4,2.4,0],'wall'),pon(0,1.5,1.2,1,[3,2.4,0],'wall'),pon(4,1.5,1.2,1,[3,2.4,0],'wall')],windows:[pon(0,1.5,1.5,1,[1.8,1.2,0],'window')],objects:[pon(3.5,.5,.45,0,[.6,.9,.6],'washerDryer')]};
test('RoomPlan queda a escuadra, en metros y desde la esquina',()=>{
 const l=roomplan(sala);assert.deepEqual(l.map(e=>e.kind),['wall','wall','wall','wall','window','washerDryer']);
 assert.deepEqual([l[0].x,l[0].y,l[0].z],[[0,4],[0,0],[0,2.4]]);assert.deepEqual([l[4].x,l[4].y,l[4].z],[[0,0],[.6,2.4],[.9,2.1]]);assert.deepEqual([l[5].x,l[5].y,l[5].z],[[3.2,3.8],[.2,.8],[0,.9]]);
});
test('RoomPlan se puede girar en cuartos y mover para calzar con el escaneo',()=>{
 const l=roomplan(sala,1,[1,2]),w=l.filter(e=>e.kind==='wall');assert.equal(Math.min(...w.map(e=>e.x[0])),1);assert.equal(Math.max(...w.map(e=>e.x[1])),4);assert.equal(Math.max(...w.map(e=>e.y[1])),6);
 assert.throws(()=>roomplan({}),/no walls/);
});
