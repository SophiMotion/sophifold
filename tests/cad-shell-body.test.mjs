import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import lids from '../src/data/shell-lids.json' with {type:'json'};
import {shellDefaults,normalizeShell,createShellGeometry} from '../src/shell-design.js';

test('both default bodies retain every original CAD vertex and triangle',()=>{
 for(const profile of ['lower','upper']){
  const ref=bodies.profiles[profile],assembly=createShellGeometry(shellDefaults[profile],profile),body=assembly.body.getObjectByName('body-cad');
  assert.ok(body,'use the CAD body, not a procedural substitute');const pos=body.geometry.attributes.position.array;
  assert.ok(pos.length>=ref.positions.length);
  for(let i=0;i<ref.positions.length;i++)assert.ok(Math.abs(pos[i]-ref.positions[i])<.001,`${profile} vertex ${i}`);
  assert.deepEqual(Array.from(body.geometry.index.array),ref.index);
  assert.equal(pos.length,ref.positions.length);
 }
});
test('original circular counterbores remain open on both sides of each shell',()=>{
 for(const profile of ['lower','upper']){
  const assembly=createShellGeometry(shellDefaults[profile],profile);assembly.group.updateMatrixWorld(true);
  const cx=profile==='lower'?132.75:-132.75;
  for(const sign of [-1,1]){const ray=new T.Raycaster(new T.Vector3(cx,106*sign,27.25),new T.Vector3(0,-sign,0),0,25.9);assert.equal(ray.intersectObject(assembly.body,true).length,0,'the 30 mm counterbore must not be filled by a cap');}
 }
});
test('all four hinge-interface faces have six unobstructed CAD holes on each shell',()=>{
 for(const profile of ['lower','upper']){
  const assembly=createShellGeometry(shellDefaults[profile],profile);assembly.group.updateMatrixWorld(true);const cx=profile==='lower'?132.75:-132.75;
  for(const [face,normal] of [[-80,-1],[-44.25,1],[44.25,-1],[80,1]])for(let i=0;i<6;i++){
   const angle=i*Math.PI/3,x=cx+8.5*Math.cos(angle),z=27.25+8.5*Math.sin(angle);
   const ray=new T.Raycaster(new T.Vector3(x,face+normal*.1,z),new T.Vector3(0,-normal,0),0,35.85);
   assert.equal(ray.intersectObject(assembly.body,true).length,0,`${profile}: face ${face}, hole ${i+1} is blocked`);
  }
 }
});
test('CAD body dimensions respond without losing the detailed source mesh or creating invalid triangles',()=>{
 for(const profile of ['lower','upper'])for(const input of [{length:420,width:250,height:80,wallAllowance:1,lidLength:290},{length:240,width:120,height:40,wallAllowance:2,lidLength:85}]){
  const p=normalizeShell(input),assembly=createShellGeometry(p,profile),geometry=assembly.body.getObjectByName('body-cad').geometry,bounds=new T.Box3().setFromObject(assembly.body),size=bounds.getSize(new T.Vector3());
  assert.ok(geometry.index.count>15000,'preserve the CAD ribs, bosses, recesses and cut-outs');
  for(const [i,key] of ['length','width','height'].entries())assert.ok(Math.abs(size.getComponent(i)-p[key])<.002);
  assert.ok(Array.from(geometry.attributes.position.array).every(Number.isFinite));
 }
});
test('matching CAD lid and body seating vertices stay aligned while resizing',()=>{
 const key=p=>p.map(v=>v.toFixed(3)).join(',');
 for(const profile of ['lower','upper']){
  const b=bodies.profiles[profile],l=lids.profiles[profile],lookup=new Map();
  for(let i=0;i<b.positions.length;i+=3)lookup.set(key(b.positions.slice(i,i+3)),i/3);
  const shared=[];for(let i=0;i<l.positions.length;i+=3){const id=lookup.get(key(l.positions.slice(i,i+3)));if(id!==undefined)shared.push([id,i/3]);}
  assert.ok(shared.length>10);
  const p=normalizeShell({length:400,width:250,height:75,wallAllowance:1,lidLength:260,clearance:0}),assembly=createShellGeometry(p,profile),bp=assembly.body.getObjectByName('body-cad').geometry.attributes.position,lp=assembly.lid.getObjectByName('lid-cad').geometry.attributes.position;
  for(const [bi,li] of shared){const bv=new T.Vector3().fromBufferAttribute(bp,bi),lv=new T.Vector3().fromBufferAttribute(lp,li);assert.ok(bv.distanceTo(lv)<.002,`${profile} seating vertex ${bi}/${li} diverged by ${bv.distanceTo(lv)}`);}
 }
});
test('thin CAD surfaces do not fold over when resizing across feature bands',()=>{
 for(const profile of ['lower','upper'])for(const input of [{length:280,width:180,height:45,lidLength:140,wallAllowance:2},{length:240,width:120,height:40,lidLength:85,wallAllowance:2}]){
  const g=createShellGeometry(normalizeShell(input),profile).body.getObjectByName('body-cad').geometry,src=g.userData.referencePositions,idx=g.index.array,p=g.attributes.position;
  for(let i=0;i<idx.length;i+=3){const u=[0,1,2].map(j=>new T.Vector3().fromArray(src,idx[i+j]*3)),v=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,idx[i+j])),n=u[1].sub(u[0]).cross(u[2].sub(u[0])),m=v[1].sub(v[0]).cross(v[2].sub(v[0]));if(n.length()<1e-7)continue;n.normalize();if(Math.max(...n.toArray().map(Math.abs))>.9999)assert.ok(n.dot(m)>-1e-7,`${profile} triangle ${i/3} folded over`);}
 }
});
