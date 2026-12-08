import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {createShellGeometry,disposeShell} from '../src/shell-design.js';

test('height edits preserve sharp normal boundaries between planar hinge faces and curved ends',()=>{
 for(const profile of ['lower','upper'])for(const height of [54.5,59.5,100]){
  const a=createShellGeometry({height},profile),g=a.body.children[0].geometry,p=g.attributes.position,n=g.attributes.normal;let checked=0;
  for(let i=0;i<g.index.count;i+=3){const ids=[0,1,2].map(j=>g.index.getX(i+j)),v=ids.map(id=>new T.Vector3().fromBufferAttribute(p,id));
   if(![-80,-44.25,44.25,80].some(y=>v.every(p=>Math.abs(p.y-y)<.001)))continue;
   const face=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(face.length()<.001||Math.abs(face.normalize().y)<.99999)continue;
   for(const id of ids){const normal=new T.Vector3().fromBufferAttribute(n,id);assert.ok(normal.dot(face)>.999,`${profile} at ${height}: sharp CAD edge was smoothed into adjacent surface`);checked++;}
  }assert.ok(checked>100);disposeShell(a.group);
 }
});
