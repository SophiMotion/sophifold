import fs from 'node:fs';
import * as T from 'three';
import {decodeMesh} from '../src/model-data.js';

// The supplied STEP is the reference. Undo the upper shell's assembly tilt,
// then place both shell profiles in a common X-length / Y-width / Z-up frame.
const meta=JSON.parse(fs.readFileSync('public/assets/v3-model.json'));
const bytes=fs.readFileSync('public/assets/v3-mesh.bin');
const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const result={sourceHash:meta.sha256,profiles:{}};
const lidReference=JSON.parse(fs.readFileSync('src/data/shell-lids.json'));
for(const [profile,bodyId,lidId] of [['lower',75,76],['upper',77,98]]){
 const body=decodeMesh(meta.meshes[bodyId],buffer),lid=decodeMesh(meta.meshes[lidId],buffer);
 let normal=new T.Vector3(0,1,0);
 if(profile==='upper'){
  let largest=0;
  for(let i=0;i<lid.index.length;i+=3){
   const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromArray(lid.position,lid.index[i+j]*3));
   const n=b.sub(a).cross(c.sub(a));if(n.length()>largest){largest=n.length();normal.copy(n).normalize();}
  }
  if(normal.y<0)normal.negate();
 }
 const axis=new T.Vector3(0,-normal.z,normal.y),project=v=>[v.dot(axis),v.x,v.dot(normal)];
 const projected=[];
 for(let i=0;i<body.position.length;i+=3)projected.push(project(new T.Vector3().fromArray(body.position,i)));
 const min=[0,1,2].map(k=>Math.min(...projected.map(p=>p[k]))),max=[0,1,2].map(k=>Math.max(...projected.map(p=>p[k])));
 const origin=[(min[0]+max[0])/2,(min[1]+max[1])/2,min[2]];
 const positions=projected.flatMap(p=>p.map((n,k)=>Math.round((n-origin[k])*1e6)/1e6));
 const envelope=max.map((v,i)=>v-min[i]);
 const centerX=profile==='lower'?132.75:-132.75;
 const hingeFaces=[-80,-44.25,44.25,80].map(y=>({center:[centerX,y,27.25],boltCircleRadius:8.5,holeRadius:2.1,holeCount:6}));
 // Only straight, constant-section bands may change length. Protect every
 // surface varying in X, including rounds, chamfers, holes and their rims.
 const stretchRegions=(axis,low,high,normalThreshold=.001,protectedRanges=[])=>{
  const blocked=protectedRanges.map(range=>[...range]);
  for(const mesh of [{positions,index:Array.from(body.index)},lidReference.profiles[profile]])for(let i=0;i<mesh.index.length;i+=3){
   const v=[0,1,2].map(j=>new T.Vector3().fromArray(mesh.positions,mesh.index[i+j]*3)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));
   if(n.length()<1e-8||Math.abs(n.normalize().getComponent(axis))<=normalThreshold)continue;
   const values=v.map(p=>p.getComponent(axis)),range=[Math.max(low,Math.min(...values)-.5),Math.min(high,Math.max(...values)+.5)];if(range[1]>=range[0])blocked.push(range);
  }
  const merged=[];for(const range of blocked.sort((a,b)=>a[0]-b[0])){const last=merged.at(-1);if(last&&range[0]<=last[1])last[1]=Math.max(last[1],range[1]);else merged.push([...range]);}
  const free=[];let end=low;for(const [a,b] of merged){if(a-end>2)free.push([end,a]);end=Math.max(end,b);}if(high-end>2)free.push([end,high]);return free;
 };
 const lengthStretchRegions=stretchRegions(0,-80,80),widthStretchRegions=stretchRegions(1,-99,99,.02,[[-34.6,34.6]]);
 result.profiles[profile]={bodyId,lidId,envelope,origin,axis:axis.toArray(),normal:normal.toArray(),positions,index:Array.from(body.index),hingeFaces,lengthStretchRegions,widthStretchRegions};
 console.log(`${profile}: ${positions.length/3} unmodified CAD vertices, ${body.index.length/3} original triangles, four six-hole interface faces`);
}
fs.writeFileSync('src/data/shell-bodies.json',JSON.stringify(result));
