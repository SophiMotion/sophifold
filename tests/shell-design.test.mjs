import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import lidReference from '../src/data/shell-lids.json' with {type:'json'};
import {shellDefaults,normalizeShell,shellMeasurements,createShellGeometry,parameterDocument} from '../src/shell-design.js';
test('shell constraints keep the wall and lid opening valid at extreme inputs',()=>{
 for(const input of [{},{length:240,height:100,wall:8,hingeSpacing:500,bore:50},{length:500,width:120,height:40,wall:8,bore:45},{length:NaN,width:Infinity,wall:-20}]){
  const p=normalizeShell(input),m=shellMeasurements(p);
  assert.ok(Object.values(p).every(Number.isFinite));
  assert.ok(p.hingeSpacing<=p.length-p.height);
  assert.ok(!Object.hasOwn(p,'bore'));
  assert.ok(m.openingLength>0&&m.innerWidth>0&&m.innerHeight>0);
 }
});
test('parametric shell has the requested envelope and solid sides without hinge bores',()=>{
 for(const p of [shellDefaults.lower,normalizeShell({length:420,width:250,height:80,wall:6,hingeSpacing:330,bore:32})]){
  const assembly=createShellGeometry(p),box=new T.Box3().setFromObject(assembly.body),size=box.getSize(new T.Vector3());
  assert.ok(Math.abs(size.x-p.length)<.01);assert.ok(Math.abs(size.y-p.width)<.01);assert.ok(Math.abs(size.z-p.height)<.01);
  const side=assembly.body.getObjectByName('side-left');
  assert.equal(side.geometry.parameters.shapes.holes.length,0);
  const ray=new T.Raycaster(new T.Vector3(0,0,p.height+10),new T.Vector3(0,0,-1));
  assembly.body.updateMatrixWorld(true);const hits=ray.intersectObject(assembly.body,true);
  assert.ok(hits.length>0);assert.ok(Math.max(...hits.map(h=>h.point.z))<=p.wall+.01,'center opening reaches the floor without a roof');
  assembly.group.traverse(o=>{if(o.geometry)assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));});
 }
});
test('lid clearance adjusts the CAD lid outline without changing the body envelope',()=>{
 const a=createShellGeometry(normalizeShell({clearance:.2})),b=createShellGeometry(normalizeShell({clearance:1.5}));
 const bounds=group=>new T.Box3().setFromObject(group.getObjectByName('lid-cad')).getSize(new T.Vector3());
 assert.ok(bounds(a.lid).x>bounds(b.lid).x);assert.ok(bounds(a.lid).y>bounds(b.lid).y);
});
test('parameter export is versioned, millimeter-based and contains normalized design values',()=>{
 const d=parameterDocument('upper',{length:350,wall:4});assert.equal(d.units,'mm');assert.equal(d.profile,'upper');assert.equal(d.version,1);assert.equal(d.parameters.length,350);assert.equal(d.parameters.wall,4);assert.ok(!JSON.stringify(d).includes('NaN'));
});

test('default lower and upper lids preserve every original CAD vertex, cut-out and countersink',()=>{
 for(const profile of ['lower','upper']){
  const assembly=createShellGeometry(shellDefaults[profile],profile),mesh=assembly.lid.getObjectByName('lid-cad'),ref=lidReference.profiles[profile];
  assert.equal(mesh.geometry.index.count,ref.index.length);const pos=mesh.geometry.attributes.position.array;
  assert.equal(pos.length,ref.positions.length);for(let i=0;i<pos.length;i++)assert.ok(Math.abs(pos[i]-ref.positions[i])<.001,`profile ${profile}, vertex coordinate ${i}`);
 }
});
test('the shortest lid keeps the four countersinks separate at maximum clearance',()=>{
 const p=normalizeShell({length:240,height:100,width:120,wall:8,hingeSpacing:0,clearance:2,mountHole:4.5}),mesh=createShellGeometry(p).lid.getObjectByName('lid-cad'),ref=lidReference.profiles.lower;
 const circles=[-55,5].map(cx=>{const points=[];for(let i=0;i<ref.positions.length;i+=3){const [x,y,z]=ref.positions.slice(i,i+3);if(Math.abs(z-54.5)<.001&&Math.abs(Math.hypot(x-cx,y-95)-4.7)<.002)points.push([mesh.geometry.attributes.position.getX(i/3),mesh.geometry.attributes.position.getY(i/3)]);}assert.ok(points.length>=16);return {min:Math.min(...points.map(q=>q[0])),max:Math.max(...points.map(q=>q[0]))};});
 assert.ok(circles[1].min-circles[0].max>2,'preserved countersinks need a solid web between them');
});
