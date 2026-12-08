import * as T from 'three';
import lidReference from './data/shell-lids.json' with {type:'json'};

export const shellDefaults=Object.freeze({
 lower:Object.freeze({length:320,width:210,height:54.5,wall:3,hingeSpacing:265,mountHole:4.5,clearance:.4}),
 upper:Object.freeze({length:320,width:210,height:54.5,wall:3,hingeSpacing:265,mountHole:4.5,clearance:.4})
});
export const shellLimits={length:[240,500,1],width:[120,300,1],height:[40,100,.5],wall:[2,8,.1],hingeSpacing:[130,460,.5],mountHole:[2,4.5,.1],clearance:[.2,2,.1]};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function normalizeShell(input={},defaults=shellDefaults.lower){
 const p={};for(const [key,[min,max]] of Object.entries(shellLimits)){const v=Number(input[key]??defaults[key]);p[key]=clamp(Number.isFinite(v)?v:defaults[key],min,max);}
 p.hingeSpacing=Math.min(p.hingeSpacing,p.length-p.height);
 return p;
}
export function shellMeasurements(p){const nominalLength=p.hingeSpacing-45,nominalWidth=p.width-2*p.wall-4,delta=p.clearance-.4;return {openingLength:nominalLength-10,openingWidth:nominalWidth-20,innerWidth:p.width-2*p.wall,innerHeight:p.height-p.wall-5,lidLength:nominalLength-2*delta,lidWidth:nominalWidth-2*delta,lidOffset:Math.min(25*p.length/320,(p.length-p.height)/2-(nominalLength-10)/2-2.5)};}
export function parameterDocument(profile,parameters){return {version:1,product:'Sophifold',type:'parametric-shell-concept',profile:profile==='upper'?'upper':'lower',units:'mm',lidSourceHash:lidReference.sourceHash,lidThickness:5,parameters:normalizeShell(parameters,shellDefaults[profile]||shellDefaults.lower)};}
function capsule(length,height){const r=height/2,a=(length-height)/2,s=new T.Shape();s.moveTo(-a,-r);s.lineTo(a,-r);s.absarc(a,0,r,-Math.PI/2,Math.PI/2,false);s.lineTo(-a,r);s.absarc(-a,0,r,Math.PI/2,Math.PI*1.5,false);s.closePath();return s;}
function extrude(shape,depth){return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:48});}
// Stretch the panel between end features; retain corner chamfers and cut-out sizes.
const stretch=(v,oldHalf,newHalf,band=20)=>Math.sign(v)*(Math.abs(v)>=oldHalf-band?Math.abs(v)+newHalf-oldHalf:Math.abs(v)*(newHalf-band)/(oldHalf-band));
export function createCadLid(p,profile='lower'){
 const ref=lidReference.profiles[profile]||lidReference.profiles.lower,m=shellMeasurements(p),cx=(ref.bounds[0]+ref.bounds[3])/2,offset=Math.sign(cx)*m.lidOffset;
 const vertices=new Float32Array(ref.positions.length),holes=[-30,30].flatMap(x=>[-95,95].map(y=>[cx+x,y]));
 const mapX=x=>offset+stretch(x-cx,110,m.lidLength/2),mapY=y=>stretch(y,100,m.lidWidth/2);
 for(let i=0;i<vertices.length;i+=3){
  const [x,y,z]=ref.positions.slice(i,i+3),hole=holes.find(([hx,hy])=>Math.hypot(x-hx,y-hy)<=4.701);
  let nx=mapX(x),ny=mapY(y);
  if(hole){const dx=x-hole[0],dy=y-hole[1],r=Math.hypot(dx,dy),newRadius=r+(p.mountHole-4.5)/2;nx=mapX(hole[0])+dx*newRadius/r;ny=mapY(hole[1])+dy*newRadius/r;}
  else if(Math.abs(x-cx)>90&&Math.abs(y)<40)ny=y; // Original service notches.
  vertices[i]=nx;vertices[i+1]=ny;vertices[i+2]=z+p.height-ref.envelope[2];
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(vertices,3));geometry.setIndex(ref.index);geometry.computeVertexNormals();return geometry;
}
export function createShellGeometry(input,profile='lower'){
 const p=normalizeShell(input),{length:L,width:W,height:H,wall:t}=p,m=shellMeasurements(p),a=(L-H)/2,r=H/2,offset=(profile==='upper'?1:-1)*m.lidOffset;
 const group=new T.Group(),body=new T.Group(),lid=new T.Group();body.name='shell-body';lid.name='service-lid';group.add(body,lid);
 const material=new T.MeshStandardMaterial({color:0xb7c1cf,metalness:.45,roughness:.36}),lidMaterial=new T.MeshStandardMaterial({color:0xc8d0db,metalness:.35,roughness:.4});
 const add=(parent,name,geometry,mat=material)=>{const mesh=new T.Mesh(geometry,mat);mesh.name=name;parent.add(mesh);return mesh;};
 for(const [name,y] of [['side-left',-W/2+t],['side-right',W/2]]){
  const s=capsule(L,H);
  const mesh=add(body,name,extrude(s,t));mesh.rotation.x=Math.PI/2;mesh.position.set(0,y,H/2);
 }
 const floor=add(body,'floor',new T.BoxGeometry(2*a,W-2*t,t));floor.position.z=t/2;
 for(const sign of [-1,1]){
  const start=sign===1?-Math.PI/2:Math.PI/2,end=start+Math.PI,s=new T.Shape();
  s.absarc(sign*a,0,r,start,end,false);s.absarc(sign*a,0,r-t,end,start,true);s.closePath();
  const mesh=add(body,'curved-end-'+sign,extrude(s,W-2*t));mesh.rotation.x=Math.PI/2;mesh.position.set(0,W/2-t,H/2);
 }
 const opening=m.openingLength,left=offset-opening/2,right=offset+opening/2;
 for(const [name,start,end] of [['left',-a,left],['right',right,a]]){const bridge=add(body,'end-bridge-'+name,new T.BoxGeometry(end-start,W-2*t,t));bridge.position.set((start+end)/2,0,H-5-t/2);}
 const railWidth=(W-2*t-m.openingWidth)/2;
 for(const sign of [-1,1]){const rail=add(body,'lid-support-'+sign,new T.BoxGeometry(opening,railWidth,t));rail.position.set(offset,sign*(m.openingWidth/2+railWidth/2),H-5-t/2);}
 add(lid,'lid-cad',createCadLid(p,profile),lidMaterial);
 group.userData.parameters=p;group.updateMatrixWorld(true);
 return {group,body,lid,parameters:p,measurements:m};
}
export function disposeShell(group){const materials=new Set();group.traverse(o=>{o.geometry?.dispose();if(o.material)materials.add(o.material);});materials.forEach(m=>m.dispose());}
