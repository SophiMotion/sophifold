const sub=(a,b)=>a.map((v,k)=>v-b[k]);
const dot=(a,b)=>a.reduce((sum,v,k)=>sum+v*b[k],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const edgeKey=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;

// Piecewise resizing splits flat CAD surfaces into many narrow triangles.
// Emit their original planar regions, including inner hole loops, as STEP
// faces rather than asking a CAD importer to mesh every tiny split face.
export function planarStepFaces(vertices,triangles){
 const normals=triangles.map(t=>{const v=t.map(i=>vertices[i]),n=cross(sub(v[1],v[0]),sub(v[2],v[0])),area=Math.hypot(...n);return {n:n.map(v=>v/area),area};});
 const parent=triangles.map((_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},edges=new Map();
 triangles.forEach((t,i)=>t.forEach((a,j)=>{const b=t[(j+1)%3],k=edgeKey(a,b);if(!edges.has(k)){edges.set(k,i);return;}const other=edges.get(k),n=normals[other].n,p=vertices[triangles[other][0]];
  if(dot(n,normals[i].n)>1-1e-10&&t.every(id=>Math.abs(dot(n,sub(vertices[id],p)))<1e-6))parent[root(i)]=root(other);
 }));
 const groups=new Map();triangles.forEach((_,i)=>{const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i);});
 const result=[];
 for(const ids of groups.values()){
  const boundary=new Map();for(const i of ids){const t=triangles[i];for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],k=edgeKey(a,b);if(boundary.has(k))boundary.delete(k);else boundary.set(k,[a,b]);}}
  const next=new Map(),loops=[];let valid=true;for(const [a,b]of boundary.values()){if(next.has(a)){valid=false;break;}next.set(a,b);}
  while(valid&&next.size){const first=next.keys().next().value,loop=[];let current=first;do{loop.push(current);const following=next.get(current);next.delete(current);current=following;}while(current!==undefined&&current!==first&&loop.length<=boundary.size);if(current!==first||loop.length<3)valid=false;else loops.push(loop);}
  const best=ids.reduce((best,i)=>normals[i].area>normals[best].area?i:best,ids[0]),normal=normals[best].n,axis=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs))),axes=[0,1,2].filter(k=>k!==axis);
  const area=loop=>Math.abs(loop.reduce((sum,id,i)=>{const a=vertices[id],b=vertices[loop[(i+1)%loop.length]];return sum+a[axes[0]]*b[axes[1]]-b[axes[0]]*a[axes[1]];},0));
  const origin=vertices[triangles[best][0]];
  valid=valid&&ids.every(i=>triangles[i].every(id=>Math.abs(dot(normal,sub(vertices[id],origin)))<1e-6));
  if(valid&&loops.length){loops.sort((a,b)=>area(b)-area(a));result.push({loops,normal});}
  else for(const i of ids)result.push({loops:[triangles[i]],normal:normals[i].n});
 }
 return result;
}
