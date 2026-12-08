import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as T from 'three';
import {shellStepDocument,prepareStepMesh} from '../src/shell-step.js';
import {planarStepFaces} from '../src/step-planar-faces.js';
const require=createRequire(import.meta.url),occt=await require('occt-import-js')();

test('STEP export round-trips both shell bodies in millimeters at adjusted dimensions',()=>{
 for(const profile of ['lower','upper'])for(const parameters of [{},{length:400,width:260,height:80}]){
  const {text,filename}=shellStepDocument(profile,parameters),result=occt.ReadStepFile(new TextEncoder().encode(text),{linearUnit:'millimeter'});
  assert.equal(result.success,true);assert.equal(result.meshes.length,2,'shell and lid remain separate solid bodies');assert.match(filename,new RegExp(`sophifold-${profile}.*\\.step$`));
  const sizes=result.meshes.map(mesh=>{const a=mesh.attributes.position.array;assert.ok(a.length>0&&a.every(Number.isFinite),`${profile} ${JSON.stringify(parameters)} imported invalid coordinates`);return [0,1,2].map(k=>{let min=Infinity,max=-Infinity;for(let i=k;i<a.length;i+=3){min=Math.min(min,a[i]);max=Math.max(max,a[i]);}return max-min;});});
  for(const [axis,value]of [parameters.length??320,parameters.width??210,parameters.height??54.5].entries())assert.ok(Math.abs(sizes[0][axis]-value)<.005,`${profile} ${JSON.stringify(parameters)} axis ${axis}: imported ${sizes[0][axis]}, expected ${value}`);
  assert.ok(Math.abs(sizes[1][2]-5)<.005);assert.match(text,/FACETED_BREP\('Shell body'/);assert.match(text,/FACETED_BREP\('Lid'/);assert.match(text,/SI_UNIT\(\.MILLI\.,\.METRE\.\)/);
  const data=result.meshes[0],geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(data.attributes.position.array,3));geometry.setIndex(data.index.array);const material=new T.MeshBasicMaterial({side:T.DoubleSide}),mesh=new T.Mesh(geometry,material);mesh.updateMatrixWorld(true);
  const sign=profile==='lower'?1:-1,cx=sign*(132.75+((parameters.length??320)-320)/2),cz=(parameters.height??54.5)/2,dw=((parameters.width??210)-210)/2;
  for(const [face,normal]of [[-80,-1],[-44.25,1],[44.25,-1],[80,1]])for(let i=0;i<6;i++){const angle=i*Math.PI/3,ray=new T.Raycaster(new T.Vector3(cx+8.5*Math.cos(angle),face+Math.sign(face)*dw+normal*.1,cz+8.5*Math.sin(angle)),new T.Vector3(0,-normal,0),0,35.85);assert.equal(ray.intersectObject(mesh).length,0,'STEP must preserve the six-hole openings');}geometry.dispose();material.dispose();
 }
});
test('coplanar STEP faces merge triangles while retaining inner hole loops',()=>{
 const outline=new T.Shape();outline.moveTo(-10,-10);outline.lineTo(10,-10);outline.lineTo(10,10);outline.lineTo(-10,10);outline.closePath();
 const hole=new T.Path();hole.moveTo(-3,-3);hole.lineTo(-3,3);hole.lineTo(3,3);hole.lineTo(3,-3);hole.closePath();outline.holes.push(hole);
 const geometry=new T.ExtrudeGeometry(outline,{depth:10,bevelEnabled:false}),m=prepareStepMesh({positions:geometry.attributes.position.array,index:Array.from({length:geometry.attributes.position.count},(_,i)=>i)}),faces=planarStepFaces(m.vertices,m.solids[0].triangles);
 assert.equal(faces.length,10);assert.equal(faces.filter(face=>face.loops.length===2).length,2);geometry.dispose();
});
test('STEP preparation resolves T-junctions and rejects open surfaces',()=>{
 const mesh={positions:[0,0,0, 1,0,0, 0,1,0, 0,0,1, .5,0,0],index:[0,2,1,0,4,3,4,1,3,1,2,3,2,0,3]},prepared=prepareStepMesh(mesh);
 assert.equal(prepared.solids.length,1);assert.ok(prepared.solids[0].volume>0);
 assert.throws(()=>prepareStepMesh({positions:[0,0,0,1,0,0,0,1,0],index:[0,1,2]}),/closed|open|manifold/i);
});
test('STEP export supports wall allowance, lid clearance and hole adjustments on both profiles',()=>{
 for(const profile of ['lower','upper'])for(const parameters of [{wallAllowance:1},{length:500,width:300,height:100,wallAllowance:2,clearance:1.6,mountHole:2},{length:244,width:186,height:54.5,wallAllowance:2,clearance:1.6,mountHole:2}]){
  const {text}=shellStepDocument(profile,parameters);assert.equal((text.match(/=FACETED_BREP\(/g)||[]).length,2);assert.ok(!text.includes('NaN'));assert.match(text,/END-ISO-10303-21;/);
 }
});
