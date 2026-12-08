import * as T from 'three';

const key=p=>p.map(v=>v.toFixed(4)).join(',');
const mid=27.25;
const arc=p=>[-132.75,132.75].some(c=>Math.abs(Math.hypot(p[0]-c,p[2]-mid)-27.25)<.001);
const weight=z=>z<15?0:z>40?1:.5;
// Retain CAD feature surfaces as rigid islands. Re-triangulate their planar
// connecting faces, and insert straight strips between the two round-end arcs.
const cache=new WeakMap();
export function extendCadHeight(ref,delta){
 if(!delta)return {positions:ref.positions,index:ref.index};
 let entries=cache.get(ref);if(!entries){entries=new Map();cache.set(ref,entries);}
 if(!entries.has(delta)){entries.set(delta,buildHeightMesh(ref,delta));if(entries.size>4)entries.delete(entries.keys().next().value);}
 return entries.get(delta);
}
function buildHeightMesh(ref,delta){
 const raw=[...ref.positions];for(let i=0;i<raw.length;i+=3)if(arc(raw.slice(i,i+3))&&Math.abs(raw[i+2]-mid)<.0001)raw[i+2]=mid;
 const positions=[...raw],count=raw.length/3,parent=Array.from({length:count},(_,i)=>i);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<ref.index.length;i+=3){const a=root(ref.index[i]);parent[root(ref.index[i+1])]=a;parent[root(ref.index[i+2])]=a;}
 const faces=new Map();for(let i=0;i<ref.index.length;i+=3){const r=root(ref.index[i]);if(!faces.has(r))faces.set(r,[]);faces.get(r).push(ref.index.slice(i,i+3));}
 const overrides=new Map(),descriptors=[];
 for(const triangles of faces.values()){
  const ids=[...new Set(triangles.flat())],points=ids.map(i=>raw.slice(i*3,i*3+3)),normals=triangles.map(t=>{const v=t.map(i=>new T.Vector3().fromArray(raw,i*3));return v[1].sub(v[0]).cross(v[2].sub(v[0])).normalize();}),normal=normals.find(n=>n.length()>.5);
  if(!normal)continue;
  const planar=normals.every(n=>n.length()<.5||Math.abs(n.dot(normal))>1-1e-6),rounded=points.every(arc),axis=normal.toArray().map(Math.abs).indexOf(Math.max(...normal.toArray().map(Math.abs)));
  const rigid=!rounded&&normals.some(n=>Math.abs(n.z)>.001);
  descriptors.push({triangles,ids,normal,axis,rounded,planar,rigid});
 }
 // Horizontal floors, chamfers and intersecting curved faces are one feature,
 // not independent vertex islands. Share their translation through CAD seams.
 // Contacts with an upper/lower end arc anchor the entire feature to that half.
 const rigid=descriptors.filter(f=>f.rigid),featureParents=rigid.map((_,i)=>i),contacts=new Map();
 const featureRoot=i=>{while(featureParents[i]!==i){featureParents[i]=featureParents[featureParents[i]];i=featureParents[i];}return i;};
 rigid.forEach((face,i)=>{for(const id of face.ids){const k=key(raw.slice(id*3,id*3+3));if(contacts.has(k))featureParents[featureRoot(i)]=featureRoot(contacts.get(k));else contacts.set(k,i);}});
 const features=new Map();rigid.forEach((face,i)=>{const root=featureRoot(i);if(!features.has(root))features.set(root,[]);features.get(root).push(...face.ids);});
 for(const ids of features.values()){
  const points=ids.map(i=>raw.slice(i*3,i*3+3)),anchors=new Set(points.filter(p=>arc(p)&&Math.abs(p[2]-mid)>.001).map(p=>p[2]>mid?1:0));
  if(anchors.size>1)throw new Error('CAD feature spans both height anchors');
  const recessSign=ref.bodyId===75?-1:1;
  const topMountedRecess=points.some(p=>p[0]*recessSign>=114.49&&Math.abs(p[1])<=34.11&&p[2]>=24.49);
  const w=topMountedRecess?1:anchors.size?[...anchors][0]:weight((Math.min(...points.map(p=>p[2]))+Math.max(...points.map(p=>p[2])))/2);
  for(const p of points)overrides.set(key(p),w);
 }
 const baseWeight=p=>arc(p)?(p[2]>mid+1e-5?1:0):(overrides.get(key(p))??weight(p[2]));
 for(let i=0;i<count;i++)positions[i*3+2]+=delta*baseWeight(raw.slice(i*3,i*3+3));
 const out=[];
 for(const face of descriptors){
  const {triangles,rounded,normal,axis,planar}=face;
  // Shared coordinates are physical seams, but different CAD faces must retain
  // separate vertices so computed normals cannot round over their sharp edges.
  const lookup=new Map();for(const id of face.ids){const p=raw.slice(id*3,id*3+3);lookup.set(key(p)+':'+baseWeight(p),id);}
  const vertex=(p,w=baseWeight(p))=>{const k=key(p)+':'+w;if(!lookup.has(k)){lookup.set(k,positions.length/3);raw.push(...p);positions.push(p[0],p[1],p[2]+delta*w);}return lookup.get(k);};
  if(rounded){
   for(const tri of triangles){const poly=tri.map(i=>raw.slice(i*3,i*3+3)),lo=[],hi=[];
    for(let i=0;i<3;i++){const a=poly[i],b=poly[(i+1)%3],da=a[2]-mid,db=b[2]-mid;if(da<=1e-6)lo.push(a);if(da>=-1e-6)hi.push(a);if(da*db<-1e-12){const t=da/(da-db),p=a.map((v,k)=>v+(b[k]-v)*t);p[2]=mid;lo.push(p);hi.push(p);}}
    for(const [part,w]of [[lo,0],[hi,1]]){const ids=part.map(p=>vertex(p,w));for(let i=1;i<ids.length-1;i++)out.push(ids[0],ids[i],ids[i+1]);}
    if(lo.some(p=>p[2]<mid-1e-6))for(let i=0;i<lo.length;i++){const a=lo[i],b=lo[(i+1)%lo.length];if(Math.abs(a[2]-mid)<1e-6&&Math.abs(b[2]-mid)<1e-6){const al=vertex(a,0),bl=vertex(b,0),ah=vertex(a,1),bh=vertex(b,1);out.push(bl,al,ah,bl,ah,bh);}}
   }continue;
  }
  if(!planar){out.push(...triangles.flat());continue;}
  const edges=new Map();for(const t of triangles)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(':');if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
  const next=new Map([...edges.values()]);const loops=[];
  while(next.size){const first=next.keys().next().value,loop=[];let id=first;do{loop.push(id);const n=next.get(id);next.delete(id);id=n;}while(id!==undefined&&id!==first&&loop.length<=edges.size);if(id!==first||loop.length<3)throw new Error('Invalid CAD face boundary');loops.push(loop);}
  const projected=loops.map(original=>{const loop=original.filter((id,i)=>{const prev=original[(i+original.length-1)%original.length];return Math.hypot(...[0,1,2].map(k=>raw[id*3+k]-raw[prev*3+k]))>.0001;});const ids=[];
   for(let i=0;i<loop.length;i++){const p=raw.slice(loop[i]*3,loop[i]*3+3),prev=raw.slice(loop[(i+loop.length-1)%loop.length]*3,loop[(i+loop.length-1)%loop.length]*3+3),q=raw.slice(loop[(i+1)%loop.length]*3,loop[(i+1)%loop.length]*3+3);
    if(arc(p)&&Math.abs(p[2]-mid)<1e-5){const before=prev[2]>mid?1:0,after=q[2]>mid?1:0;ids.push(vertex(p,before));if(before!==after)ids.push(vertex(p,after));}else ids.push(loop[i]);
    if(arc(p)&&arc(q)&&(p[2]-mid)*(q[2]-mid)<-1e-10){const t=(mid-p[2])/(q[2]-p[2]),v=p.map((n,k)=>n+(q[k]-n)*t);v[2]=mid;ids.push(vertex(v,p[2]>mid?1:0),vertex(v,q[2]>mid?1:0));}
   }
   const axes=[0,1,2].filter(k=>k!==axis),clean=[];
   for(const id of ids){const last=clean.at(-1);if(last===undefined||Math.hypot(...axes.map(k=>positions[id*3+k]-positions[last*3+k]))>1e-6)clean.push(id);}
   if(clean.length>1&&Math.hypot(...axes.map(k=>positions[clean[0]*3+k]-positions[clean.at(-1)*3+k]))<1e-6)clean.pop();
   const v=clean.map(i=>new T.Vector2(positions[i*3+axes[0]],positions[i*3+axes[1]]));return {ids:clean,v,area:Math.abs(T.ShapeUtils.area(v))};
  }).sort((a,b)=>b.area-a.area);
  if(!projected.length)continue;const ids=projected.flatMap(p=>p.ids),tris=T.ShapeUtils.triangulateShape(projected[0].v,projected.slice(1).map(p=>p.v));
  for(const t of tris){const mapped=t.map(i=>ids[i]),v=mapped.map(i=>new T.Vector3().fromArray(positions,i*3)),n=v[1].sub(v[0]).cross(v[2].sub(v[0]));if(n.dot(normal)<0)mapped.reverse();out.push(...mapped);}
 }
 return {positions,index:out};
}
