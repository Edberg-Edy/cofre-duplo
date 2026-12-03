import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
function boot(store={}){const els={},h={};
 const el=id=>els[id]||(els[id]={innerHTML:'',classList:{add(){},remove(){}}});
 const ctx={document:{getElementById:el,documentElement:{style:{setProperty(){}}},createElement:()=>({click(){}}),addEventListener:(t,f)=>{h[t]=f}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  location:{hash:'',reload(){}},navigator:{},scrollTo(){},setTimeout,clearTimeout,URL,Blob};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),ctx);
 return{app:()=>els.app.innerHTML,store,click:(a,v)=>h.click({target:{id:'',closest:()=>({dataset:{a,v}})}})}}
test('começa zerado',()=>{const b=boot();assert.ok(b.app().includes('Saldo livre'));assert.ok(b.app().includes('R$')&&b.app().includes('0,00'))});
test('lançar saída salva e sobrevive ao recarregar',()=>{const b=boot();b.click('open','sai');['5','0','0'].forEach(k=>b.click('key',k));b.click('save');
 const d=JSON.parse(b.store['cofre-duplo:v1']);assert.equal(d.tx.length,1);assert.equal(d.p.c,-500);
 const b2=boot(b.store);assert.ok(b2.app().includes('5,00'))});
