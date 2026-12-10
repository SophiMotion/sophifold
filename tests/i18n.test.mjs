import test from 'node:test';import assert from 'node:assert/strict';
import {translations,languageChoices} from '../src/i18n.js';

test('all four languages provide every site and component translation',()=>{
 assert.deepEqual(languageChoices.map(item=>item.code),['en','zh','ja','ko']);
 for(const code of ['zh','ja','ko'])for(const key of Object.keys(translations.en))assert.ok(typeof translations[code]?.[key]==='string'&&translations[code][key].trim(),`${code} is missing ${key}`);
});

test('the language selector updates live copy, accessible labels and saved preference',async()=>{
 const saved=new Map([['sv3-language','ko']]),elements=new Map(),events=[];
 const element=id=>{if(!elements.has(id))elements.set(id,{value:'',attributes:{},setAttribute(key,value){this.attributes[key]=value;}});return elements.get(id);};
 const copy={dataset:{i18n:'shellDesigner'},textContent:''};
 const previous={document:globalThis.document,localStorage:globalThis.localStorage};
 globalThis.localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
 globalThis.document={documentElement:{lang:''},querySelector:element,querySelectorAll:selector=>selector==='[data-i18n]'?[copy]:[],dispatchEvent:event=>events.push(event.type)};
 try{
  const module=await import('../src/i18n.js?selector-test');module.initLanguage();
  assert.equal(element('#language').value,'ko');assert.equal(document.documentElement.lang,'ko');assert.equal(copy.textContent,'쉘 설계');
  element('#language').value='ja';element('#language').onchange();
  assert.equal(saved.get('sv3-language'),'ja');assert.equal(document.documentElement.lang,'ja');assert.equal(copy.textContent,'シェル設計');assert.equal(element('#language').attributes['aria-label'],'言語');assert.ok(events.includes('languagechange'));
  const reloaded=await import('../src/i18n.js?preference-test');reloaded.initLanguage();assert.equal(element('#language').value,'ja');
  module.setLanguage('unknown');assert.equal(document.documentElement.lang,'en');assert.equal(saved.get('sv3-language'),'en');
 }finally{globalThis.document=previous.document;globalThis.localStorage=previous.localStorage;}
});
