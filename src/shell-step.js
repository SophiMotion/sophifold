import {planarStepFaces} from './step-planar-faces.js';
import {createShellGeometry,disposeShell,shellDefaults,normalizeShell} from './shell-design.js';

export const stepTolerance=.001; // mm; welding tolerance, not a change to the preview.
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,k)=>v-b[k]);
const dot=(a,b)=>a.reduce((sum,v,k)=>sum+v*b[k],0);
const edgeKey=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;

// CAD face seams duplicate vertices, and piecewise preview edits introduce
// T-junctions. Build shared, conforming polygon boundaries before STEP output.
export function prepareStepMesh(mesh){
 const vertices=[],weldGrid=new Map(),remap=new Map(),tol=stepTolerance;
 const cell=(p,size)=>p.map(v=>Math.floor(v/size)),key=p=>p.join(',');
 const neighbors=(p,grid,size)=>{const c=cell(p,size),ids=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)ids.push(...(grid.get(key([c[0]+x,c[1]+y,c[2]+z]))||[]));return ids;};
 const insert=(p,grid,size,id)=>{const k=key(cell(p,size));if(!grid.has(k))grid.set(k,[]);grid.get(k).push(id);};
 for(const id of mesh.index){if(remap.has(id))continue;const p=Array.from(mesh.positions.slice(id*3,id*3+3));if(p.length!==3||!p.every(Number.isFinite))throw new Error('Invalid shell coordinates');let welded=neighbors(p,weldGrid,tol).find(i=>Math.hypot(...sub(p,vertices[i]))<=tol);if(welded===undefined){welded=vertices.length;vertices.push(p);insert(p,weldGrid,tol,welded);}remap.set(id,welded);}
 const triangles=[];
 for(let i=0;i<mesh.index.length;i+=3){const t=mesh.index.slice(i,i+3).map(id=>remap.get(id));if(new Set(t).size<3)continue;const v=t.map(id=>vertices[id]);if(Math.hypot(...cross(sub(v[1],v[0]),sub(v[2],v[0])))/Math.max(...[0,1,2].map(i=>Math.hypot(...sub(v[i],v[(i+1)%3]))))<1e-7)continue;triangles.push(t);}
 const grid=new Map(),gridSize=10;vertices.forEach((p,i)=>insert(p,grid,gridSize,i));
 const splitEdges=new Map();
 function edgePoints(a,b){const k=edgeKey(a,b);if(!splitEdges.has(k)){
  const start=Math.min(a,b),end=Math.max(a,b),p=vertices[start],q=vertices[end],d=sub(q,p),length2=dot(d,d),candidates=new Set(),steps=Math.max(1,Math.ceil(Math.sqrt(length2)/(gridSize/2)));
  for(let s=0;s<=steps;s++)for(const id of neighbors(p.map((v,k)=>v+d[k]*s/steps),grid,gridSize))candidates.add(id);
  const points=[];for(const id of candidates){if(id===start||id===end)continue;const v=sub(vertices[id],p),t=dot(v,d)/length2;if(t<=tol/Math.sqrt(length2)||t>=1-tol/Math.sqrt(length2))continue;if(Math.hypot(...v.map((n,k)=>n-d[k]*t))<.00005)points.push([id,t]);}
  splitEdges.set(k,[start,...points.sort((a,b)=>a[1]-b[1]).map(p=>p[0]),end]);
 }const ids=splitEdges.get(k);return a<b?ids:[...ids].reverse();}
 let faces=[];
 for(const t of triangles){const ring=t.flatMap((a,i)=>edgePoints(a,t[(i+1)%3]).slice(0,-1));if(ring.length===3){faces.push(t);continue;}const center=vertices.length;vertices.push(t.map(i=>vertices[i]).reduce((sum,p)=>sum.map((v,k)=>v+p[k]/3),[0,0,0]));for(let i=0;i<ring.length;i++)faces.push([center,ring[i],ring[(i+1)%ring.length]]);}
 // Remove coincident internal sheet pairs produced by near-collinear CAD seams.
 const unique=new Map();for(const t of faces){const ids=[...t].sort((a,b)=>a-b),k=ids.join(':');if(unique.has(k)){const old=unique.get(k);if(old){const i=old.indexOf(t[0]);if(old[(i+1)%3]!==t[1])unique.set(k,null);}}else unique.set(k,t);}
 faces=[...unique.values()].filter(Boolean);
 const edges=new Map();faces.forEach((t,i)=>t.forEach((a,j)=>{const b=t[(j+1)%3],k=edgeKey(a,b);if(!edges.has(k))edges.set(k,[]);edges.get(k).push({face:i,forward:a<b});}));
 if(!faces.length||[...edges.values()].some(v=>v.length!==2))throw new Error('Shell is not a closed manifold solid. Reset to CAD or reduce the adjustments and retry.');
 const seen=new Set(),solids=[];
 for(let seed=0;seed<faces.length;seed++){if(seen.has(seed))continue;const ids=[],queue=[seed],flips=new Map([[seed,false]]);seen.add(seed);
  for(let q=0;q<queue.length;q++){const id=queue[q],t=faces[id];ids.push(id);for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],pair=edges.get(edgeKey(a,b)),self=pair.find(e=>e.face===id),other=pair.find(e=>e.face!==id),flip=flips.get(id)^(self.forward===other.forward);if(seen.has(other.face)){if(Boolean(flips.get(other.face))!==Boolean(flip))throw new Error('Shell surface orientation is inconsistent');}else{seen.add(other.face);flips.set(other.face,Boolean(flip));queue.push(other.face);}}}
  const triangles=ids.map(i=>flips.get(i)?[...faces[i]].reverse():faces[i]);let volume=triangles.reduce((sum,t)=>sum+dot(vertices[t[0]],cross(vertices[t[1]],vertices[t[2]]))/6,0);if(Math.abs(volume)<1e-6)throw new Error('Shell has no solid volume');if(volume<0){triangles.forEach(t=>t.reverse());volume=-volume;}solids.push({triangles,volume});
 }
 return {vertices,solids};
}

export function shellStepDocument(profile,parameters){
 const selected=profile==='upper'?'upper':'lower',p=normalizeShell(parameters,shellDefaults[selected]),assembly=createShellGeometry(p,selected);
 try{
  const parts=[['Shell body',assembly.body.getObjectByName('body-cad')],['Lid',assembly.lid.getObjectByName('lid-cad')]].map(([name,mesh])=>({name,...prepareStepMesh({positions:mesh.geometry.attributes.position.array,index:Array.from(mesh.geometry.index.array)})}));
  const lines=[],add=s=>{lines.push(`#${lines.length+1}=${s};`);return `#${lines.length}`;},list=ids=>`(${ids.join(',')})`,number=n=>n.toFixed(12).replace(/0+$/,'');
  const app=add("APPLICATION_CONTEXT('automotive design')");add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${app})`);
  const pc=add(`PRODUCT_CONTEXT('',${app},'mechanical')`),product=add(`PRODUCT('Sophifold ${selected}','Sophifold ${selected}','Faceted CAD preview export',(${pc}))`),formation=add(`PRODUCT_DEFINITION_FORMATION('','',${product})`),dc=add(`PRODUCT_DEFINITION_CONTEXT('part definition',${app},'design')`),definition=add(`PRODUCT_DEFINITION('design','',${formation},${dc})`),shape=add(`PRODUCT_DEFINITION_SHAPE('','',${definition})`);
  const mm=add('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))'),rad=add('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))'),sr=add('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())'),unc=add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(0.001),${mm},'distance_accuracy_value','')`),ctx=add(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${unc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((${mm},${rad},${sr}))REPRESENTATION_CONTEXT('','3D'))`);
  const breps=[];
  for(const part of parts){
   const points=part.vertices.map(p=>add(`CARTESIAN_POINT('',(${p.map(number).join(',')}))`));
   for(const solid of part.solids){
    const faces=planarStepFaces(part.vertices,solid.triangles).map(({loops,normal})=>{
     const bounds=loops.map((ids,i)=>{const loop=add(`POLY_LOOP('',${list(ids.map(id=>points[id]))})`);return add(`${i?'FACE_BOUND':'FACE_OUTER_BOUND'}('',${loop},.T.)`);});
     const direction=add(`DIRECTION('',(${normal.map(number).join(',')}))`),ring=loops[0],tangent=ring.map((id,i)=>sub(part.vertices[ring[(i+1)%ring.length]],part.vertices[id])).sort((a,b)=>dot(b,b)-dot(a,a))[0],tangentLength=Math.hypot(...tangent),reference=add(`DIRECTION('',(${tangent.map(n=>number(n/tangentLength)).join(',')}))`),axis=add(`AXIS2_PLACEMENT_3D('',${points[ring[0]]},${direction},${reference})`),plane=add(`PLANE('',${axis})`);
     return add(`FACE_SURFACE('',${list(bounds)},${plane},.T.)`);
    });
    const shell=add(`CLOSED_SHELL('',${list(faces)})`);breps.push(add(`FACETED_BREP('${part.name}',${shell})`));
   }
  }
  const representation=add(`FACETED_BREP_SHAPE_REPRESENTATION('',${list(breps)},${ctx})`);add(`SHAPE_DEFINITION_REPRESENTATION(${shape},${representation})`);
  const filename=`sophifold-${selected}-${p.length}x${p.width}x${p.height}mm.step`,text=`ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Sophifold adjusted shell and lid - faceted B-rep'),'2;1');\nFILE_NAME('${filename}','${new Date().toISOString()}',('SophiMotion'),('SophiMotion'),'Sophifold Shell Designer','Sophifold','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n${lines.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
  return {text,filename};
 }finally{disposeShell(assembly.group);}
}


