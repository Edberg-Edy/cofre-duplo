import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
function boot(store={}){const els={},h={};
 const el=id=>els[id]||(els[id]={innerHTML:'',classList:{add(){},remove(){}}});
 const ctx={document:{getElementById:el,documentElement:{style:{setProperty(){}}},createElement:()=>({click(){}}),addEventListener:(t,f)=>{h[t]=f}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  location:{hash:''},navigator:{onLine:true},scrollTo(){},addEventListener(){},setTimeout,clearTimeout,URL,Blob};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),ctx);
 return{app:()=>els.app.innerHTML,store,win:ctx,click:(a,v)=>h.click({target:{id:'',closest:()=>({dataset:{a,v}})}})}}
const keys=(b,s)=>[...s].forEach(k=>b.click('key',k));
test('começa zerado',()=>{const b=boot();assert.ok(b.app().includes('Saldo livre'));assert.ok(b.app().includes('0,00'))});
test('lançar saída salva e sobrevive ao recarregar',()=>{const b=boot();b.click('open','sai');keys(b,'500');b.click('save');
 const d=JSON.parse(b.store['cofre-duplo:v2:local']);assert.equal(d.tx.length,1);assert.equal(d.tx[0].v,500);assert.equal(d.tx[0].kind,'sai');
 assert.ok(boot(b.store).app().includes('5,00'))});
test('conferir saldo e receber dados da nuvem',()=>{const b=boot();b.click('open','conf');keys(b,'10000');b.click('save');assert.ok(b.app().includes('100,00'));
 b.win.onRemote('tx',[{id:'a',kind:'ent',k:'pessoal',v:25000,t:'Salário',d:20261201,ts:1}],false);assert.ok(b.app().includes('250,00'))});
test('com nuvem ativa e sem login, mostra a tela de entrada',()=>{const b=boot();b.win.cloudState({enabled:true,user:null});assert.ok(b.app().includes('Entrar com Google'));assert.ok(!b.app().includes('Saldo livre'))});
