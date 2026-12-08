import * as T from 'three';
import lidReference from './data/shell-lids.json' with {type:'json'};
import bodyReference from './data/shell-bodies.json' with {type:'json'};
import {cutCadTriangles} from './cad-mesh-cut.js';
import {extendCadHeight} from './cad-height.js';

export const shellDefaults=Object.freeze({
 lower:Object.freeze({length:320,width:210,height:54.5,wallAllowance:0,lidLength:220,mountHole:4.5,clearance:0}),
 upper:Object.freeze({length:320,width:210,height:54.5,wallAllowance:0,lidLength:220,mountHole:4.5,clearance:0})
});
export const shellLimits={length:[240,500,1],width:[120,300,1],height:[54.5,100,.5],wallAllowance:[0,2,.1],mountHole:[2,4.5,.1],clearance:[0,1.6,.1]};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const bodyCutCache=new Map();
const lidCutCache=new Map();
export function minimumShellLength(profile='lower'){return Math.max(240,Math.ceil(320-bodyReference.profiles[profile].lengthStretchRegions.reduce((sum,[a,b])=>sum+b-a-2,0)));}
export function minimumShellWidth(profile='lower'){const bands=bodyReference.profiles[profile].widthStretchRegions;return Math.max(205,Math.ceil(210-2*Math.min(...[-1,1].map(sign=>bands.filter(([a,b])=>sign<0?b<0:a>0).reduce((sum,[a,b])=>sum+b-a-2,0)))));}
function dimensionOffset(x,delta,bands){
 const total=bands.reduce((s,[a,b])=>s+b-a-2,0);let weight=0;
 for(const [a,b] of bands){if(x>=b)weight+=b-a-2;else{if(x>a)weight+=(b-a-2)*(x-a)/(b-a);break;}}
 return delta*(weight/total-.5);
}
const lengthOffset=(x,p,profile)=>dimensionOffset(x,p.length-320,bodyReference.profiles[profile].lengthStretchRegions);
const widthOffset=(y,p,profile)=>{if(!y)return 0;const bands=bodyReference.profiles[profile].widthStretchRegions.filter(([a,b])=>y<0?b<0:a>0).map(([a,b])=>y<0?[-b,-a]:[a,b]).sort((a,b)=>a[0]-b[0]);return Math.sign(y)*(dimensionOffset(Math.abs(y),p.width-210,bands)+(p.width-210)/2)/2;};
// Keep each hinge lug (including the complete six-hole bore length) rigid.
// Blend into the existing width map through the feature-free X transition and
// the space between the fixed central recess and the hinge's inner face.
function hingeWidthCorrection(x,y,p,profile){
 const sign=profile==='lower'?1:-1,bands=bodyReference.profiles[profile].lengthStretchRegions.filter(([a,b])=>sign>0?a>0:b<0).map(([a,b])=>sign>0?[a,b]:[-b,-a]),[start,end]=bands.sort((a,b)=>b[1]-a[1])[0];
 const influence=clamp((x*sign-start)/(end-start),0,1)*clamp((Math.abs(y)-34.6)/(39.25-34.6),0,1);
 return influence*(Math.sign(y)*(p.width-210)/2-widthOffset(y,p,profile));
}
export function normalizeShell(input={},defaults=shellDefaults.lower){
 if(!input||typeof input!=='object')input={};
 const p={};for(const [key,[min,max]] of Object.entries(shellLimits)){const v=Number(input[key]??defaults[key]);p[key]=clamp(Number.isFinite(v)?v:defaults[key],min,max);}
 p.length=Math.max(p.length,minimumShellLength(defaults===shellDefaults.upper?'upper':'lower'));
 p.width=Math.max(p.width,minimumShellWidth(defaults===shellDefaults.upper?'upper':'lower'));
 p.lidLength=p.length-100;
 return p;
}
export function restoreShellDesigns(saved){
 const result={};
 for(const profile of ['lower','upper']){
  const raw=(saved?.profiles||saved)?.[profile]||{},values={...raw};
  if(![3,4,5].includes(saved?.version)){
   values.wallAllowance=raw.wallAllowance??Math.max(0,(raw.wall??3)-3);
   values.lidLength=raw.lidLength??(raw.hingeSpacing??265)-45;
   values.clearance=Math.max(0,(raw.clearance??.4)-.4);
   if(saved?.version!==2&&Math.abs(values.mountHole-3.4)<.001)values.mountHole=4.5;
  }
  result[profile]=normalizeShell(values,shellDefaults[profile]);
 }
 return result;
}
export function shellMeasurements(p){return {lidLength:p.lidLength-2*p.clearance,lidWidth:p.width-10-2*p.wallAllowance-2*p.clearance,lidOffset:25};}
export function parameterDocument(profile,parameters){const selected=profile==='upper'?'upper':'lower',ref=bodyReference.profiles[selected];return {version:3,product:'Sophifold',type:'cad-shell-size-study',lengthMode:'straight-sections-only',widthMode:'straight-sections-only',heightMode:'fixed-radii-with-straight-extension',profile:selected,units:'mm',cadSourceHash:bodyReference.sourceHash,sourceParts:{body:ref.bodyId,lid:ref.lidId},edits:[],lidThickness:5,parameters:normalizeShell(parameters,shellDefaults[selected])};}
// Move the end feature bands without scaling their chamfers or service notches.
const stretch=(v,oldHalf,newHalf,band=20)=>Math.sign(v)*(Math.abs(v)>=oldHalf-band?Math.abs(v)+newHalf-oldHalf:Math.abs(v)*(newHalf-band)/(oldHalf-band));
function interpolate(value,source,target){let i=0;while(i<source.length-2&&value>source[i+1])i++;return target[i]+(value-source[i])*(target[i+1]-target[i])/(source[i+1]-source[i]);}
const panelStretchX=(value,half)=>{const center=stretch(30,110,half);return interpolate(value,[-110,-90,-35,-25,25,35,90,110],[-half,-half+20,-center-5,-center+5,center-5,center+5,half-20,half]);};
const panelStretchY=(value,half)=>Math.sign(value)*interpolate(Math.abs(value),[0,25,80,100],[0,25,half-20,half]);
function mappings(p,profile){
 const ref=lidReference.profiles[profile],m=shellMeasurements(p),cx=(ref.bounds[0]+ref.bounds[3])/2,offset=Math.sign(cx)*m.lidOffset;
 const panelX=x=>x+lengthOffset(x,p,profile);
 const panelY=y=>panelStretchY(y,(210-10-2*p.wallAllowance)/2)+widthOffset(y,p,profile);
 const bodyX=panelX;
 const allowanceY=y=>Math.abs(y)>=103?Math.sign(y)*(105-(105-Math.abs(y))*(2+p.wallAllowance)/2):stretch(y,103,103-p.wallAllowance,18);
 const sideY=y=>allowanceY(y)+widthOffset(y,p,profile);
 const bodyZ=z=>z<=6?z*(6+p.wallAllowance)/6:z+p.wallAllowance*clamp((p.height-5-z)/(p.height-11),0,1);
 const holes=[-30,30].flatMap(x=>[-95,95].map(y=>[cx+x,y]));
 const findHole=(x,y)=>holes.find(([hx,hy])=>Math.hypot(x-hx,y-hy)<=4.701);
 const notch=(x,y)=>Math.abs(x-cx)>90&&Math.abs(x-cx)<=110.001&&Math.abs(y)<40;
 return {ref,m,cx,offset,panelX,panelY,bodyX,sideY,bodyZ,findHole,notch};
}
export function createCadLid(p,profile='lower'){
 const {ref,m,cx,offset,findHole}=mappings(p,profile);let raw=ref.positions,indices=ref.index;
 if(['length','width','wallAllowance','clearance'].some(key=>p[key]!==shellDefaults[profile][key])){
  let cut=lidCutCache.get(profile);if(!cut){const planes=[...bodyReference.profiles[profile].lengthStretchRegions.flatMap(([a,b])=>[[0,a],[0,b]]),...[-110,-90,-35,-25,25,35,90,110].map(x=>[0,cx+x]),...bodyReference.profiles[profile].widthStretchRegions.flatMap(([a,b])=>[[1,a],[1,b]]),...[-80,-44.25,-39.25,-34.6,-25,0,25,34.6,39.25,44.25,80].map(y=>[1,y])];cut=cutCadTriangles(raw,indices,planes);lidCutCache.set(profile,cut);}raw=cut.positions;indices=cut.index;
 }
 const vertices=new Float32Array(raw.length);
 const mapX=x=>offset+panelStretchX(x-cx,110-p.clearance)+lengthOffset(x,p,profile),mapY=y=>panelStretchY(y,(200-2*p.wallAllowance-2*p.clearance)/2)+widthOffset(y,p,profile);
 for(let i=0;i<vertices.length;i+=3){
  const [x,y,z]=raw.slice(i,i+3),hole=findHole(x,y);let nx=mapX(x),ny=mapY(y)+hingeWidthCorrection(x,y,p,profile);
  if(hole){const dx=x-hole[0],dy=y-hole[1],r=Math.hypot(dx,dy),newRadius=r+(p.mountHole-4.5)/2;nx=mapX(hole[0])+dx*newRadius/r;ny=mapY(hole[1])+hingeWidthCorrection(hole[0],hole[1],p,profile)+dy*newRadius/r;}
  vertices[i]=nx;vertices[i+1]=ny;vertices[i+2]=z+p.height-ref.envelope[2];
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
export function createCadBody(p,profile='lower'){
 const ref=bodyReference.profiles[profile],map=mappings(p,profile);const heightMesh=extendCadHeight(ref,p.height-54.5);let raw=[...heightMesh.positions],indices=[...heightMesh.index];
 if(['length','width','wallAllowance'].some(key=>p[key]!==shellDefaults[profile][key])){
  const planes=[...ref.lengthStretchRegions.flatMap(([a,b])=>[[0,a],[0,b]]),...ref.widthStretchRegions.flatMap(([a,b])=>[[1,a],[1,b]]),...[-44.25,-39.25,-34.6,34.6,39.25,44.25].map(y=>[1,y])];
  if(p.wallAllowance)planes.push(...[-130,-110,-90,-35,-25,25,35,90,110,130].map(x=>[0,map.cx+x]),...[-103,-85,-80,-25,0,25,80,85,103].map(y=>[1,y]),...[6,11,41.5,49.5].map(z=>[2,z]));
  const cacheKey=profile+':'+p.height+':'+Boolean(p.wallAllowance);let cut=bodyCutCache.get(cacheKey);if(!cut){cut=cutCadTriangles(raw,indices,planes);bodyCutCache.set(cacheKey,cut);if(bodyCutCache.size>4)bodyCutCache.delete(bodyCutCache.keys().next().value);}raw=cut.positions;indices=cut.index;
 }
 const vertices=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3){
  const [x,y,z]=raw.slice(i,i+3);let nx=map.bodyX(x),ny=map.sideY(y);
  const weight=clamp((z-11)/(p.height-24),0,1)*(1-clamp((Math.abs(x-map.cx)-110)/20,0,1));
  ny+=(map.panelY(y)-ny)*weight;
  const recessInfluence=clamp((x*(profile==='lower'?-1:1)-90)/22.5,0,1)*(1-clamp((Math.abs(y)-34.1)/(39.25-34.1),0,1))*clamp((z-8)/(24.5+p.height-54.5-8),0,1);
  ny+=recessInfluence*(y+widthOffset(y,p,profile)-ny);
  ny+=hingeWidthCorrection(x,y,p,profile);
  const nz=map.bodyZ(z);vertices[i]=nx;vertices[i+1]=ny;vertices[i+2]=nz+recessInfluence*(z-nz);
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
