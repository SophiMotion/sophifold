import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import lids from '../src/data/shell-lids.json' with {type:'json'};
import {shellDefaults,normalizeShell,createShellGeometry} from '../src/shell-design.js';
test('length moves rounded ends and hole geometry rigidly instead of scaling them',()=>{
 for(const profile of ['lower','upper'])for(const length of [260,400,500]){
  const p=normalizeShell({...shellDefaults[profile],length},shellDefaults[profile]),assembly=createShellGeometry(p,profile);
  for(const [ref,name,parent] of [[bodies.profiles[profile],'body-cad',assembly.body],[lids.profiles[profile],'lid-cad',assembly.lid]]){
   const dst=parent.getObjectByName(name).geometry.attributes.position,src=ref.positions;
   for(let i=0;i<ref.index.length;i+=3){const ids=ref.index.slice(i,i+3),v=ids.map(id=>new T.Vector3().fromArray(src,id*3)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(n.length()<1e-8||Math.abs(n.normalize().x)<=.001)continue;
    const shifts=ids.map(id=>new T.Vector3().fromBufferAttribute(dst,id).sub(new T.Vector3().fromArray(src,id*3)));
    for(const shift of shifts){assert.ok(Math.abs(shift.y)<.001&&Math.abs(shift.z)<.001);assert.ok(shift.distanceTo(shifts[0])<.001,`${profile} ${name} feature triangle ${i/3} was reshaped`);}
   }
  }
 }
});
test('lid length follows shell length while body envelope reaches the requested dimension',()=>{
 for(const length of [260,400,500]){const p=normalizeShell({length}),a=createShellGeometry(p),size=new T.Box3().setFromObject(a.body).getSize(new T.Vector3()),lidSize=new T.Box3().setFromObject(a.lid).getSize(new T.Vector3());assert.ok(Math.abs(size.x-length)<.002);assert.ok(Math.abs(lidSize.x-(220+length-320))<.002);}
});
