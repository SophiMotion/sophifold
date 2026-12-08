import test from 'node:test';import assert from 'node:assert/strict';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import {createShellGeometry,disposeShell} from '../src/shell-design.js';

test('the end mounting recess and its holes retain all original dimensions as the shell changes',()=>{
 for(const profile of ['lower','upper'])for(const parameters of [{length:244,width:120,height:54.5,wallAllowance:2},{height:80},{width:300},{length:400,width:260,height:100},{length:500,width:300,height:100,wallAllowance:2}]){
  const ref=bodies.profiles[profile],sign=profile==='lower'?-1:1,a=createShellGeometry(parameters,profile),p=a.parameters,vertices=a.body.children[0].geometry.attributes.position;let checked=0;
  for(let i=0;i<ref.positions.length;i+=3){const [x,y,z]=ref.positions.slice(i,i+3);if(x*sign<114.49||Math.abs(y)>34.11||z<24.49)continue;
   assert.ok(Math.abs(vertices.getX(i/3)-x-sign*(p.length-320)/2)<.002,`${profile}: recess length changed`);
   assert.ok(Math.abs(vertices.getY(i/3)-y)<.002,`${profile}: recess width changed`);
   assert.ok(Math.abs(vertices.getZ(i/3)-z-(p.height-54.5))<.002,`${profile}: recess depth changed`);checked++;
  }assert.ok(checked>100);disposeShell(a.group);
 }
});
