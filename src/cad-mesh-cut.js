// Split triangles at deformation break planes before moving vertices. This
// preserves CAD surfaces when a long, thin triangle crosses a stretch region.
export function cutCadTriangles(positions,indices,planes){
 const raw=[...positions],out=[],parent=Array.from({length:raw.length/3},(_,i)=>i);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<indices.length;i+=3){const a=root(indices[i]);parent[root(indices[i+1])]=a;parent[root(indices[i+2])]=a;}
 const cache=new Map(),key=(face,p)=>face+':'+p.map(n=>n.toFixed(7)).join(',');
 for(let i=0;i<positions.length;i+=3)cache.set(key(root(i/3),positions.slice(i,i+3)),i/3);
 function split(poly,axis,value){
  const lo=[],hi=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],da=a[axis]-value,db=b[axis]-value;
   if(da<=1e-8)lo.push(a);if(da>=-1e-8)hi.push(a);
   if((da<-1e-8&&db>1e-8)||(da>1e-8&&db<-1e-8)){const t=da/(da-db),point=a.map((n,k)=>n+(b[k]-n)*t);point[axis]=value;lo.push(point);hi.push(point);}
  }
  return [lo,hi].filter(p=>p.length>=3);
 }
 for(let i=0;i<indices.length;i+=3){
  const ids=indices.slice(i,i+3),face=root(ids[0]);let polygons=[ids.map(id=>raw.slice(id*3,id*3+3))];
  for(const [axis,value] of planes){
   const next=[];
   for(const poly of polygons){const values=poly.map(p=>p[axis]);if(Math.min(...values)<value-1e-8&&Math.max(...values)>value+1e-8)next.push(...split(poly,axis,value));else next.push(poly);}
   polygons=next;
  }
  for(const poly of polygons){
   const mapped=poly.map(p=>{const k=key(face,p);if(!cache.has(k)){cache.set(k,raw.length/3);raw.push(...p);}return cache.get(k);});
   for(let j=1;j<mapped.length-1;j++)if(new Set([mapped[0],mapped[j],mapped[j+1]]).size===3)out.push(mapped[0],mapped[j],mapped[j+1]);
  }
 }
 return {positions:raw,index:out};
}
