import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {shellStepDocument,prepareStepMesh} from '../src/shell-step.js';
const require=createRequire(import.meta.url),occt=await require('occt-import-js')();

test('STEP export round-trips both shell bodies in millimeters at adjusted dimensions',()=>{
 for(const profile of ['lower','upper'])for(const parameters of [{},{length:400,width:260,height:80}]){
  const {text,filename}=shellStepDocument(profile,parameters),result=occt.ReadStepFile(new TextEncoder().encode(text),{linearUnit:'millimeter'});
  assert.equal(result.success,true);assert.equal(result.meshes.length,2,'shell and lid remain separate solid bodies');assert.match(filename,new RegExp(`sophifold-${profile}.*\\.step$`));
  const sizes=result.meshes.map(mesh=>{const a=mesh.attributes.position.array;return [0,1,2].map(k=>{let min=Infinity,max=-Infinity;for(let i=k;i<a.length;i+=3){min=Math.min(min,a[i]);max=Math.max(max,a[i]);}return max-min;});});
  for(const [axis,value]of [parameters.length??320,parameters.width??210,parameters.height??54.5].entries())assert.ok(Math.abs(sizes[0][axis]-value)<.005);
  assert.ok(Math.abs(sizes[1][2]-5)<.005);assert.match(text,/FACETED_BREP\('Shell body'/);assert.match(text,/FACETED_BREP\('Lid'/);assert.match(text,/SI_UNIT\(\.MILLI\.,\.METRE\.\)/);
 }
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
