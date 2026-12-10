import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {shellDefaults,shellLimits,normalizeShell,minimumShellLength,minimumShellWidth,restoreShellDesigns,shellMeasurements,createShellGeometry,disposeShell,parameterDocument} from './shell-design.js';
import {cameraFitDistance} from './camera-fit.js';
import {t} from './i18n.js';

const text=key=>`<span data-shell-text="${key}">${t(key)}</span>`;
export class ShellDesigner {
 constructor(root){
  this.root=root;this.profile='lower';this.designs={lower:{...shellDefaults.lower},upper:{...shellDefaults.upper}};this.active=false;this.lift=50;this.view='iso';
  try{this.designs=restoreShellDesigns(JSON.parse(localStorage.getItem('sophifold-shell-designs')||'null'));}catch{}
  root.innerHTML=`<div class="shell-workbench"><aside class="shell-controls"><div class="shell-panel-heading"><h2>${text('shellDesigner')}</h2><span class="shell-mm">mm</span></div><label class="shell-preset">${text('shellProfile')}<select id="shell-profile"><option value="lower">${t('shellLower')}</option><option value="upper">${t('shellUpper')}</option></select></label><p class="shell-section-label">${text('shellDimensions')}</p><div id="shell-fields"></div><p id="shell-constraint" class="shell-constraint" role="status"></p><div class="shell-buttons"><button id="shell-reset">${text('shellReset')}</button><button id="shell-download" class="primary">${text('shellDownload')}</button></div><button id="shell-step-download" class="shell-step-download primary">${text('shellDownloadStep')}</button><p class="shell-save-note">${text('shellStepNote')}</p><p id="shell-step-status" class="shell-save-note" role="status" aria-live="polite"></p><p class="shell-save-note">${text('shellSaved')}</p></aside><div class="shell-preview"><div class="shell-preview-heading"><div><p class="eyebrow">${text('shellLive')}</p><strong id="shell-envelope"></strong></div><span class="shell-concept">${text('shellConcept')}</span></div><div class="shell-view-bar" role="group" aria-label="Shell camera views" data-shell-aria="shellCameraViewsLabel"><button data-shell-view="iso" aria-pressed="true">ISO</button><button data-shell-view="side" aria-pressed="false">${text('side')}</button><button data-shell-view="top" aria-pressed="false">${text('top')}</button><button id="shell-fit">${text('shellFit')}</button></div><div id="shell-canvas" tabindex="0"></div><div class="shell-lid-controls"><label><input id="shell-show-lid" type="checkbox" checked>${text('shellShowLid')}</label><label class="shell-lift-label" for="shell-lift">${text('shellLidLift')}</label><input id="shell-lift" type="range" min="0" max="100" step="1" value="50"><output id="shell-lift-value">50 mm</output></div><div class="shell-readouts"><div>${text('shellCavity')}<strong id="shell-cavity"></strong></div><div>${text('shellWallProfile')}<strong id="shell-wall-allowance"></strong></div><div>${text('shellLidFit')}<strong id="shell-clearance"></strong></div></div><p class="shell-orbit">${text('shellOrbit')}</p></div></div><p class="shell-footnote">${text('shellNote')}</p>`;
  this.fields=new Map();const fieldRoot=this.$('#shell-fields');
  for(const [key,[min,max,step]] of Object.entries(shellLimits)){
   const field=document.createElement('div');field.className='shell-field';field.innerHTML=`<div class="shell-field-heading"><label for="shell-${key}" data-shell-text="shellParam_${key}">${t('shellParam_'+key)}</label><input id="shell-value-${key}" type="number" min="${min}" max="${max}" step="${step}" inputmode="decimal"></div><input id="shell-${key}" type="range" min="${min}" max="${max}" step="${step}">`;
   const slider=field.querySelector('[type=range]'),number=field.querySelector('[type=number]');this.fields.set(key,{slider,number});
   slider.oninput=()=>this.change(key,slider.value);number.oninput=()=>{const n=Number(number.value);if(number.value.trim()&&n>=Number(number.min)&&n<=Number(number.max))this.change(key,number.value);};number.onchange=()=>this.change(key,number.value);number.onblur=number.onchange;number.onkeydown=e=>{if(e.key==='Enter'){this.change(key,number.value);number.blur();}};if(['length','width','height'].includes(key)){const hint=document.createElement('p');hint.className='shell-length-hint';hint.dataset.shellText='shell'+key[0].toUpperCase()+key.slice(1)+'Hint';hint.textContent=t(hint.dataset.shellText);field.append(hint);}fieldRoot.append(field);
  }
  this.container=this.$('#shell-canvas');this.scene=new T.Scene();this.scene.up.set(0,0,1);this.camera=new T.PerspectiveCamera(35,1,.1,10000);this.camera.up.set(0,0,1);
  this.renderer=new T.WebGLRenderer({antialias:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.container.append(this.renderer.domElement);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.autoRotate=false;this.controls.minDistance=180;this.controls.maxDistance=4000;
  this.scene.add(new T.HemisphereLight(0xffffff,0x52617a,2.6));for(const [position,power] of [[[300,-400,600],3],[[-300,300,200],2]]){const light=new T.DirectionalLight(0xffffff,power);light.position.set(...position);this.scene.add(light);}
  this.grid=new T.GridHelper(1000,40,0x7b8ca5,0xc4cbd7);this.grid.rotation.x=Math.PI/2;this.grid.position.z=-.5;this.scene.add(this.grid);
  this.$('#shell-profile').onchange=e=>{this.profile=e.target.value;this.$('#shell-constraint').textContent='';this.refresh();};
  this.$('#shell-reset').onclick=()=>{this.designs[this.profile]={...shellDefaults[this.profile]};this.$('#shell-constraint').textContent='';this.persist();this.refresh();};
  this.$('#shell-download').onclick=()=>this.download();
  this.$('#shell-step-download').onclick=()=>this.downloadStep();
  this.$('#shell-show-lid').onchange=e=>{this.assembly.lid.visible=e.target.checked;};
  this.$('#shell-lift').oninput=e=>{this.lift=Number(e.target.value);this.assembly.lid.position.z=this.lift;this.$('#shell-lift-value').textContent=this.lift+' mm';};
  root.querySelectorAll('[data-shell-view]').forEach(button=>button.onclick=()=>{this.view=button.dataset.shellView;this.fit();});this.$('#shell-fit').onclick=()=>this.fit();
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.container);
  this.themeObserver=new MutationObserver(()=>this.setTheme());this.themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('languagechange',()=>this.translate());
  this.renderer.setAnimationLoop(()=>{if(this.active&&!document.hidden){this.controls.update();this.renderer.render(this.scene,this.camera);}});
  this.controls.addEventListener('start',()=>{root.querySelectorAll('[data-shell-view]').forEach(b=>b.setAttribute('aria-pressed','false'));});
  this.refresh();this.setTheme();this.translate();
 }
 $(selector){return this.root.querySelector(selector);}
 activate(active){this.active=active;if(active){this.resize();this.fit();}}
 change(key,value){
  if(value.trim()===''||!Number.isFinite(Number(value))){this.refresh(false);return;}
  const requested={...this.designs[this.profile],[key]:Number(value)},next=normalizeShell(requested,shellDefaults[this.profile]);this.designs[this.profile]=next;
  const adjusted=Object.keys(shellLimits).some(k=>Math.abs(next[k]-requested[k])>1e-8);this.$('#shell-constraint').textContent=adjusted?t('shellAdjusted'):'';
  this.persist();this.refresh(false);
 }
 persist(){try{localStorage.setItem('sophifold-shell-designs',JSON.stringify({version:5,profiles:this.designs}));}catch{}}
 refresh(refit=true){
  const p=this.designs[this.profile];if(this.assembly){this.scene.remove(this.assembly.group);disposeShell(this.assembly.group);}
  this.assembly=createShellGeometry(p,this.profile);this.assembly.lid.position.z=this.lift;this.assembly.lid.visible=this.$('#shell-show-lid').checked;this.scene.add(this.assembly.group);
  this.fields.get('length').slider.min=this.fields.get('length').number.min=minimumShellLength(this.profile);
  this.fields.get('width').slider.min=this.fields.get('width').number.min=minimumShellWidth(this.profile);
  for(const [key,{slider,number}] of this.fields){slider.value=number.value=Number(p[key].toFixed(2));}
  const fmt=n=>Number(n.toFixed(1));const m=shellMeasurements(p);this.$('#shell-envelope').textContent=`${fmt(p.length)} × ${fmt(p.width)} × ${fmt(p.height)} mm`;this.$('#shell-cavity').textContent=`${fmt(m.lidLength)} × ${fmt(m.lidWidth)} × 5 mm`;this.$('#shell-wall-allowance').textContent=`+${fmt(p.wallAllowance)} mm`;this.$('#shell-clearance').textContent=`${fmt(p.clearance)} mm`;
  if(refit)this.fit();
 }
 resize(){const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);}
 fit(){if(!this.assembly||!this.container.clientWidth)return;const p=this.designs[this.profile],bounds=new T.Box3(new T.Vector3(-p.length/2,-p.width/2,0),new T.Vector3(p.length/2,p.width/2,p.height+105));const center=bounds.getCenter(new T.Vector3()),dir=new T.Vector3(...({iso:[1,-1.5,1.4],side:[0,-1,.12],top:[0,-.001,1]}[this.view])).normalize();this.camera.position.copy(center).addScaledVector(dir,cameraFitDistance(bounds,dir,this.camera.aspect,this.camera.fov));this.controls.target.copy(center);this.controls.update();this.root.querySelectorAll('[data-shell-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shellView===this.view)));}
 setTheme(){const dark=document.documentElement.dataset.theme==='dark';this.scene.background=new T.Color(dark?0x0c111a:0xf0f2f5);(Array.isArray(this.grid.material)?this.grid.material:[this.grid.material]).forEach(m=>{m.transparent=true;m.opacity=dark?.17:.3;});}
 translate(){this.root.querySelectorAll('[data-shell-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.shellAria)));this.root.querySelectorAll('[data-shell-text]').forEach(el=>el.textContent=t(el.dataset.shellText));this.$('#shell-profile').setAttribute('aria-label',t('shellProfile'));this.$('#shell-profile').options[0].textContent=t('shellLower');this.$('#shell-profile').options[1].textContent=t('shellUpper');for(const [key,{number,slider}] of this.fields){slider.setAttribute('aria-label',t('shellParam_'+key));number.setAttribute('aria-label',t('shellParam_'+key)+' (mm)');}this.$('#shell-lift').setAttribute('aria-label',t('shellLidLift'));this.container.setAttribute('aria-label',t('shellCanvasLabel'));}
 async downloadStep(){
  const button=this.$('#shell-step-download'),status=this.$('#shell-step-status');if(button.disabled)return;
  button.disabled=true;status.textContent=t('shellStepPreparing');let worker;
  try{
   const result=await new Promise((resolve,reject)=>{
    worker=new Worker(new URL('./shell-step-worker.js',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>data.result?resolve(data.result):reject(new Error(data.error));
    worker.onerror=()=>reject(new Error('STEP export failed'));
    worker.postMessage({profile:this.profile,parameters:{...this.designs[this.profile]}});
   });
   const url=URL.createObjectURL(new Blob([result.text],{type:'application/step'})),a=document.createElement('a');a.href=url;a.download=result.filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=t('shellStepReady');
  }catch{status.textContent=t('shellStepError');}
  finally{worker?.terminate();button.disabled=false;}
 }
 download(){const blob=new Blob([JSON.stringify(parameterDocument(this.profile,this.designs[this.profile]),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`sophifold-${this.profile}-shell.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
