import fs from 'node:fs';
import * as T from 'three';
import {decodeMesh} from '../src/model-data.js';

// The supplied STEP is the reference. Undo the upper shell's assembly tilt,
// then place both shell profiles in a common X-length / Y-width / Z-up frame.
const meta=JSON.parse(fs.readFileSync('public/assets/v3-model.json'));
const bytes=fs.readFileSync('public/assets/v3-mesh.bin');
const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const result={sourceHash:meta.sha256,profiles:{}};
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
 result.profiles[profile]={bodyId,lidId,envelope,origin,axis:axis.toArray(),normal:normal.toArray(),positions,index:Array.from(body.index),hingeFaces};
 console.log(`${profile}: ${positions.length/3} unmodified CAD vertices, ${body.index.length/3} original triangles, four six-hole interface faces`);
}
fs.writeFileSync('src/data/shell-bodies.json',JSON.stringify(result));
