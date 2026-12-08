import * as T from 'three';
import lidReference from './data/shell-lids.json' with {type:'json'};
import bodyReference from './data/shell-bodies.json' with {type:'json'};
import {cutCadTriangles} from './cad-mesh-cut.js';

export const shellDefaults=Object.freeze({
 lower:Object.freeze({length:320,width:210,height:54.5,wallAllowance:0,lidLength:220,mountHole:4.5,clearance:0}),
 upper:Object.freeze({length:320,width:210,height:54.5,wallAllowance:0,lidLength:220,mountHole:4.5,clearance:0})
});
export const shellLimits={length:[240,500,1],width:[120,300,1],height:[40,100,.5],wallAllowance:[0,2,.1],lidLength:[85,415,.5],mountHole:[2,4.5,.1],clearance:[0,1.6,.1]};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const bodyCutCache=new Map();
export function normalizeShell(input={},defaults=shellDefaults.lower){
 if(!input||typeof input!=='object')input={};
 const p={};for(const [key,[min,max]] of Object.entries(shellLimits)){const v=Number(input[key]??defaults[key]);p[key]=clamp(Number.isFinite(v)?v:defaults[key],min,max);}
 p.lidLength=Math.min(p.lidLength,p.length-p.height-45);
 return p;
}
export function restoreShellDesigns(saved){
 const result={};
 for(const profile of ['lower','upper']){
  const raw=(saved?.profiles||saved)?.[profile]||{},values={...raw};
  if(saved?.version!==3){
   values.wallAllowance=raw.wallAllowance??Math.max(0,(raw.wall??3)-3);
   values.lidLength=raw.lidLength??(raw.hingeSpacing??265)-45;
   values.clearance=Math.max(0,(raw.clearance??.4)-.4);
   if(saved?.version!==2&&Math.abs(values.mountHole-3.4)<.001)values.mountHole=4.5;
  }
  result[profile]=normalizeShell(values,shellDefaults[profile]);
 }
 return result;
}
export function shellMeasurements(p){return {lidLength:p.lidLength-2*p.clearance,lidWidth:p.width-10-2*p.wallAllowance-2*p.clearance,lidOffset:Math.min(25*p.length/320,(p.length-p.lidLength)/2-15)};}
export function parameterDocument(profile,parameters){const selected=profile==='upper'?'upper':'lower',ref=bodyReference.profiles[selected];return {version:2,product:'Sophifold',type:'cad-shell-size-study',profile:selected,units:'mm',cadSourceHash:bodyReference.sourceHash,sourceParts:{body:ref.bodyId,lid:ref.lidId},edits:['filled-hinge-bores'],lidThickness:5,parameters:normalizeShell(parameters,shellDefaults[selected])};}
// Move the end feature bands without scaling their chamfers or service notches.
const stretch=(v,oldHalf,newHalf,band=20)=>Math.sign(v)*(Math.abs(v)>=oldHalf-band?Math.abs(v)+newHalf-oldHalf:Math.abs(v)*(newHalf-band)/(oldHalf-band));
function interpolate(value,source,target){let i=0;while(i<source.length-2&&value>source[i+1])i++;return target[i]+(value-source[i])*(target[i+1]-target[i])/(source[i+1]-source[i]);}
const panelStretchX=(value,half)=>{const center=stretch(30,110,half);return interpolate(value,[-110,-90,-35,-25,25,35,90,110],[-half,-half+20,-center-5,-center+5,center-5,center+5,half-20,half]);};
const panelStretchY=(value,half)=>Math.sign(value)*interpolate(Math.abs(value),[0,25,80,100],[0,25,half-20,half]);
function mappings(p,profile){
 const ref=lidReference.profiles[profile],m=shellMeasurements(p),cx=(ref.bounds[0]+ref.bounds[3])/2,offset=Math.sign(cx)*m.lidOffset;
 const panelX=x=>offset+panelStretchX(x-cx,p.lidLength/2);
 const panelY=y=>panelStretchY(y,(p.width-10-2*p.wallAllowance)/2);
 const bodyX=x=>x<cx-110?-p.length/2+(x+160)*(offset-p.lidLength/2+p.length/2)/(cx-110+160):x>cx+110?offset+p.lidLength/2+(x-cx-110)*(p.length/2-offset-p.lidLength/2)/(160-cx-110):panelX(x);
 const sideY=y=>Math.abs(y)>=103?Math.sign(y)*(p.width/2-(105-Math.abs(y))*(2+p.wallAllowance)/2):stretch(y,103,p.width/2-2-p.wallAllowance,18);
 const bodyZ=z=>z<=6?z*(6+p.wallAllowance)/6:z>=49.5?p.height-54.5+z:6+p.wallAllowance+(z-6)*(p.height-11-p.wallAllowance)/43.5;
 const holes=[-30,30].flatMap(x=>[-95,95].map(y=>[cx+x,y]));
 const findHole=(x,y)=>holes.find(([hx,hy])=>Math.hypot(x-hx,y-hy)<=4.701);
 const notch=(x,y)=>Math.abs(x-cx)>90&&Math.abs(x-cx)<=110.001&&Math.abs(y)<40;
 return {ref,m,cx,offset,panelX,panelY,bodyX,sideY,bodyZ,findHole,notch};
}
export function createCadLid(p,profile='lower'){
 const {ref,m,cx,offset,findHole,notch}=mappings(p,profile),vertices=new Float32Array(ref.positions.length);
 const mapX=x=>offset+panelStretchX(x-cx,m.lidLength/2),mapY=y=>panelStretchY(y,m.lidWidth/2);
 for(let i=0;i<vertices.length;i+=3){
  const [x,y,z]=ref.positions.slice(i,i+3),hole=findHole(x,y);let nx=mapX(x),ny=mapY(y);
  if(hole){const dx=x-hole[0],dy=y-hole[1],r=Math.hypot(dx,dy),newRadius=r+(p.mountHole-4.5)/2;nx=mapX(hole[0])+dx*newRadius/r;ny=mapY(hole[1])+dy*newRadius/r;}
  vertices[i]=nx;vertices[i+1]=ny;vertices[i+2]=z+p.height-ref.envelope[2];
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(vertices,3));geometry.setIndex(ref.index);geometry.computeVertexNormals();return geometry;
}
export function createCadBody(p,profile='lower'){
 const ref=bodyReference.profiles[profile],map=mappings(p,profile),removed=new Set(ref.removeTriangles);let raw=[...ref.positions],indices=[];
 for(let i=0;i<ref.index.length;i+=3)if(!removed.has(i/3))indices.push(ref.index[i],ref.index[i+1],ref.index[i+2]);
 // Replace only the two original hinge-bore walls with four CAD-rim caps.
 for(const patch of ref.patches){
  const start=raw.length/3;raw.push(...patch.center);for(const point of patch.points)raw.push(...point);
  for(let i=0;i<patch.points.length;i++){const a=start+1+i,b=start+1+(i+1)%patch.points.length;indices.push(start,...(patch.normalY>0?[b,a]:[a,b]));}
 }
 if(['length','width','height','wallAllowance','lidLength'].some(key=>p[key]!==shellDefaults[profile][key])){
  const planes=[...[-130,-110,-90,-35,-25,25,35,90,110,130].map(x=>[0,map.cx+x]),...[-103,-85,-80,-25,0,25,80,85,103].map(y=>[1,y]),...[6,11,41.5,49.5].map(z=>[2,z])];
  let cut=bodyCutCache.get(profile);if(!cut){cut=cutCadTriangles(raw,indices,planes);bodyCutCache.set(profile,cut);}raw=cut.positions;indices=cut.index;
 }
 const vertices=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3){
  const [x,y,z]=raw.slice(i,i+3);let nx=map.bodyX(x),ny=map.sideY(y);
  const weight=clamp((z-11)/30.5,0,1)*(1-clamp((Math.abs(x-map.cx)-110)/20,0,1));
  ny+=(map.panelY(y)-ny)*weight;
  vertices[i]=nx;vertices[i+1]=ny;vertices[i+2]=map.bodyZ(z);
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.userData.referencePositions=raw;return geometry;
}
export function createShellGeometry(input,profile='lower'){
 const selected=profile==='upper'?'upper':'lower',p=normalizeShell(input,shellDefaults[selected]),group=new T.Group(),body=new T.Group(),lid=new T.Group();body.name='shell-body';lid.name='service-lid';group.add(body,lid);
 const bodyMaterial=new T.MeshStandardMaterial({color:0xb7c1cf,metalness:.45,roughness:.36}),lidMaterial=new T.MeshStandardMaterial({color:0xc8d0db,metalness:.35,roughness:.4});
 const bodyMesh=new T.Mesh(createCadBody(p,selected),bodyMaterial);bodyMesh.name='body-cad';body.add(bodyMesh);
 const lidMesh=new T.Mesh(createCadLid(p,selected),lidMaterial);lidMesh.name='lid-cad';lid.add(lidMesh);
 group.userData.parameters=p;group.updateMatrixWorld(true);return {group,body,lid,parameters:p,measurements:shellMeasurements(p)};
}
export function disposeShell(group){const materials=new Set();group.traverse(o=>{o.geometry?.dispose();if(o.material)materials.add(o.material);});materials.forEach(m=>m.dispose());}
