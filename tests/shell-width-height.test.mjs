import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import {shellDefaults,normalizeShell,createShellGeometry,disposeShell} from '../src/shell-design.js';
import {extendCadHeight} from '../src/cad-height.js';
test('width changes preserve non-prismatic CAD features without scaling them',()=>{
 for(const profile of ['lower','upper'])for(const width of [190,260,300]){
  const a=createShellGeometry({...shellDefaults[profile],width},profile),ref=bodies.profiles[profile],p=a.body.getObjectByName('body-cad').geometry.attributes.position;
  for(let i=0;i<ref.index.length;i+=3){const ids=ref.index.slice(i,i+3),v=ids.map(id=>new T.Vector3().fromArray(ref.positions,id*3)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();if(Math.abs(n.y)<.001)continue;const shifts=ids.map(id=>new T.Vector3().fromBufferAttribute(p,id).sub(new T.Vector3().fromArray(ref.positions,id*3)));for(const shift of shifts)assert.ok(shift.distanceTo(shifts[0])<.001,`${profile} width distorted face ${i/3}`);
  }disposeShell(a.group);
 }
});
test('height extensions form closed surfaces including the new straight end strips',()=>{
 for(const profile of ['lower','upper'])for(const height of [55,70,100]){
  const m=extendCadHeight(bodies.profiles[profile],height-54.5),edges=new Map(),key=i=>m.positions.slice(i*3,i*3+3).map(v=>Math.round(v*1000)).join(',');
  for(let i=0;i<m.index.length;i+=3)for(let j=0;j<3;j++){const a=key(m.index[i+j]),b=key(m.index[i+(j+1)%3]);if(a===b)continue;const k=[a,b].sort().join(':');edges.set(k,(edges.get(k)||0)+1);}
  for(const [edge,count]of edges)assert.equal(count,2,`${profile} at height ${height}: open or overlapping edge ${edge}`);
 }
});
test('taller shells retain round-end radii and all circular hinge holes',()=>{
 for(const profile of ['lower','upper'])for(const height of [70,100]){
  const a=createShellGeometry({...shellDefaults[profile],height},profile),ref=bodies.profiles[profile],p=a.body.getObjectByName('body-cad').geometry.attributes.position,dh=height-54.5,cx=profile==='lower'?132.75:-132.75;
  let arcs=0;for(let i=0;i<ref.positions.length;i+=3){const [x,y,z]=ref.positions.slice(i,i+3);if(Math.min(...[-132.75,132.75].map(c=>Math.abs(Math.hypot(x-c,z-27.25)-27.25)))<.001){const c=x<0?-132.75:132.75,nz=p.getZ(i/3)-(z>27.2501?dh:0);assert.ok(Math.abs(Math.hypot(p.getX(i/3)-c,nz-27.25)-27.25)<.002);arcs++;}}assert.ok(arcs>100);
  a.group.updateMatrixWorld(true);for(const [face,normal] of [[-80,-1],[-44.25,1],[44.25,-1],[80,1]])for(let i=0;i<6;i++){const angle=i*Math.PI/3,ray=new T.Raycaster(new T.Vector3(cx+8.5*Math.cos(angle),face+normal*.1,27.25+dh/2+8.5*Math.sin(angle)),new T.Vector3(0,-normal,0),0,35.85);assert.equal(ray.intersectObject(a.body,true).length,0,`${profile} hole ${i} blocked at height ${height}`);}disposeShell(a.group);
 }
});


