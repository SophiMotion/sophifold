import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import {extendCadHeight} from '../src/cad-height.js';

function cadFaces(ref){
 const parent=Array.from({length:ref.positions.length/3},(_,i)=>i),root=i=>{while(parent[i]!==i)i=parent[i];return i;};
 for(let i=0;i<ref.index.length;i+=3){const a=root(ref.index[i]);parent[root(ref.index[i+1])]=a;parent[root(ref.index[i+2])]=a;}
 const faces=new Map();for(const id of ref.index){const r=root(id);if(!faces.has(r))faces.set(r,new Set());faces.get(r).add(id);}return [...faces.values()];
}
test('horizontal CAD slot floors and ceilings remain flat and translate rigidly when height grows',()=>{
 for(const profile of ['lower','upper'])for(const height of [70,100]){
  const ref=bodies.profiles[profile],changed=extendCadHeight(ref,height-54.5);let checked=0;
  for(const ids of cadFaces(ref)){
   const zs=[...ids].map(i=>ref.positions[i*3+2]);if(Math.max(...zs)-Math.min(...zs)>.001)continue;
   const offsets=[...ids].map(i=>changed.positions[i*3+2]-ref.positions[i*3+2]);
   assert.ok(Math.max(...offsets)-Math.min(...offsets)<.001,`${profile}: flat CAD face at Z ${zs[0]} bent during height adjustment`);checked++;
  }assert.ok(checked>10);
 }
});
test('connected nonvertical CAD surfaces keep their original shape during height changes',()=>{
 const arc=p=>[-132.75,132.75].some(c=>Math.abs(Math.hypot(p.x-c,p.z-27.25)-27.25)<.001);
 for(const profile of ['lower','upper']){
  const ref=bodies.profiles[profile],changed=extendCadHeight(ref,45.5);let checked=0;
  for(let i=0;i<ref.index.length;i+=3){const ids=ref.index.slice(i,i+3),v=ids.map(id=>new T.Vector3().fromArray(ref.positions,id*3)),normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();if(Math.abs(normal.z)<=.001||v.every(arc))continue;
   const offsets=ids.map(id=>changed.positions[id*3+2]-ref.positions[id*3+2]);assert.ok(Math.max(...offsets)-Math.min(...offsets)<.001,`${profile} CAD triangle ${i/3} deformed`);checked++;
  }assert.ok(checked>500);
 }
});
