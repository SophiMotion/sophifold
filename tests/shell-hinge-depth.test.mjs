import test from 'node:test';import assert from 'node:assert/strict';
import bodies from '../src/data/shell-bodies.json' with {type:'json'};
import {createShellGeometry,disposeShell} from '../src/shell-design.js';

test('width translates the six-hole sections intact instead of lengthening their bores',()=>{
 for(const profile of ['lower','upper'])for(const width of [120,240,300])for(const settings of [{},{height:100,wallAllowance:2}]){
  const ref=bodies.profiles[profile],sign=profile==='lower'?1:-1,base=createShellGeometry({...settings,width:210},profile),wide=createShellGeometry({...settings,width},profile),a=base.body.children[0].geometry.attributes.position,b=wide.body.children[0].geometry.attributes.position;let checked=0;
  for(let i=0;i<ref.positions.length;i+=3){const [x,y]=ref.positions.slice(i,i+3);if(x*sign<100||Math.abs(y)<44.249)continue;
   assert.ok(Math.abs(b.getY(i/3)-a.getY(i/3)-Math.sign(y)*(wide.parameters.width-210)/2)<.002,`${profile}: mounting section depth changed at width ${width}`);checked++;
  }assert.ok(checked>500);disposeShell(base.group);disposeShell(wide.group);
 }
});
