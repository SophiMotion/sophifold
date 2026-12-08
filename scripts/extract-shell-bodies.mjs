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
 // This deliberate edit is retained from the user's earlier request: close
 // the original 30 mm hinge bores, without changing any other CAD feature.
 const cx=profile==='lower'?132.75:-132.75,cz=27.25,radius=15;
 const onBore=id=>Math.abs(Math.hypot(positions[id*3]-cx,positions[id*3+2]-cz)-radius)<.002;
 const removeTriangles=[];
 for(let i=0;i<body.index.length;i+=3){const ids=Array.from(body.index.slice(i,i+3));if(ids.every(id=>onBore(id)&&Math.abs(positions[id*3+1])>=79.999))removeTriangles.push(i/3);}
 const patches=[];
 for(const [y,normalY] of [[-105,-1],[-80,1],[80,-1],[105,1]]){
  const ring=new Map();
  for(let i=0;i<positions.length;i+=3)if(Math.abs(positions[i+1]-y)<.001&&onBore(i/3)){const p=positions.slice(i,i+3);ring.set(p.map(v=>v.toFixed(4)).join(','),p);}
  const points=Array.from(ring.values()).sort((a,b)=>Math.atan2(a[2]-cz,a[0]-cx)-Math.atan2(b[2]-cz,b[0]-cx));
  if(points.length!==32)throw Error(`${profile}: expected 32 bore rim points at Y=${y}; got ${points.length}`);
  patches.push({center:[cx,y,cz],normalY,points});
 }
 if(removeTriangles.length!==128)throw Error(`${profile}: unexpected hinge-bore topology (${removeTriangles.length})`);
 result.profiles[profile]={bodyId,lidId,envelope,origin,axis:axis.toArray(),normal:normal.toArray(),positions,index:Array.from(body.index),removeTriangles,patches};
 console.log(`${profile}: ${positions.length/3} CAD vertices, ${body.index.length/3} triangles, ${removeTriangles.length} bore triangles replaced`);
}
fs.writeFileSync('src/data/shell-bodies.json',JSON.stringify(result));
