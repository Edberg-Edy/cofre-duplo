import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
function boot(store={}){const els={},h={};
 const el=id=>els[id]||(els[id]={innerHTML:'',classList:{add(){},remove(){}}});
 const ctx={document:{getElementById:el,documentElement:{style:{setProperty(){}}},createElement:()=>({click(){}}),addEventListener:(t,f)=>{h[t]=f}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  location:{hash:''},navigator:{onLine:true},scrollTo(){},addEventListener(){},setTimeout,clearTimeout,URL,Blob};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),ctx);
 return{sheet:()=>els.sheet.innerHTML,app:()=>els.app.innerHTML,store,win:ctx,click:(a,v)=>h.click({target:{id:'',closest:()=>({dataset:{a,v}})}})}}
const keys=(b,s)=>[...s].forEach(k=>b.click('key',k));
test('começa zerado',()=>{const b=boot();assert.ok(b.app().includes('Saldo na conta'));assert.ok(b.app().includes('0,00'))});
test('lançar saída salva e sobrevive ao recarregar',()=>{const b=boot();b.click('open','sai');keys(b,'500');b.click('save');
 const d=JSON.parse(b.store['cofre-duplo:v2:local']);assert.equal(d.tx.length,1);assert.equal(d.tx[0].v,500);assert.equal(d.tx[0].kind,'sai');
 assert.ok(boot(b.store).app().includes('5,00'))});
test('conferir saldo e receber dados da nuvem',()=>{const b=boot();b.click('open','conf');keys(b,'10000');b.click('save');assert.ok(b.app().includes('100,00'));
 b.win.onRemote('tx',[{id:'a',kind:'ent',k:'pessoal',v:25000,t:'Salário',d:20261201,ts:1}],false);assert.ok(b.app().includes('250,00'))});
test('com nuvem ativa e sem login, mostra a tela de entrada',()=>{const b=boot();b.win.cloudState({enabled:true,user:null});assert.ok(b.app().includes('Entrar com Google'));assert.ok(!b.app().includes('Saldo na conta'))});
const run=(b,c)=>vm.runInContext(c,b.win);
test('contas do mês descontam do saldo livre; pagar não muda o livre',()=>{const b=boot();b.click('open','conf');keys(b,'100000');b.click('save');
 run(b,"addCt({n:'Casa',v:77000,dia:5,k:'pessoal',rec:'mensal',ini:mk(0)})");assert.ok(b.app().includes('230,00'));assert.ok(b.app().includes('Contas do mês'));
 const id=run(b,"st.ct[0].id");run(b,`payBill('${id}',mk(0),77000)`);assert.ok(b.app().includes('230,00'));assert.equal(run(b,"S.pessoal.conta"),23000)});
test('parcelada mostra a parcela e some depois da última',()=>{const b=boot();run(b,"addCt({n:'Celular',v:24100,dia:6,k:'pessoal',rec:'parcelada',par:12,ini:mk(-11)})");
 assert.equal(run(b,"bills(mk(0),['pessoal'])[0].pc"),'12/12');assert.equal(run(b,"bills(mk(1),['pessoal']).length"),0)});
test('aba Contas abre e importar lê o arquivo',()=>{const b=boot();run(b,"importar(JSON.stringify([{n:'Pensão',v:600,dia:20,k:'pessoal',rec:'mensal'}]))");b.click('view','c');assert.ok(b.app().includes('Pensão'));assert.ok(b.app().includes('Falta pagar'))});
test('Hoje mostra os próximos 3 dias com todas as contas de cada dia',()=>{const b=boot();
 [['A5',5],['B6',6],['C6',6],['D15',15],['E20',20]].forEach(([n,d])=>run(b,`addCt({n:'${n}',v:10000,dia:${d},k:'pessoal',rec:'mensal',ini:mk(1)})`));
 const h=run(b,'cardContas()');for(const n of ['A5','B6','C6','D15'])assert.ok(h.includes(n),n);assert.ok(!h.includes('E20'))});
test('gastos do dia a dia aparecem por categoria no Histórico',()=>{const b=boot();b.click('open','sai');keys(b,'800');b.click('cat','Lanche');b.click('save');b.click('view','hi');
 assert.ok(b.app().includes('Para onde foi o dinheiro'));assert.ok(b.app().includes('Lanche'))});
test('editar lançamento: valor e categoria',()=>{const b=boot();b.click('open','sai');keys(b,'500');b.click('save');const id=run(b,'st.tx[0].id');
 b.click('tedit',id);keys(b,'0');b.click('cat','Lanche');b.click('tsave');assert.equal(run(b,'st.tx[0].v'),5000);assert.equal(run(b,'st.tx[0].t'),'Lanche');assert.equal(run(b,'S.pessoal.conta'),-5000)});
test('categoria nova digitada fica disponível nas próximas vezes',()=>{const b=boot();b.click('open','sai');keys(b,'300');run(b,"sh.cc='Combustível'");b.click('save');assert.equal(run(b,'st.tx[0].t'),'Combustível');
 b.click('open','sai');assert.ok(b.sheet().includes('Combustível'))});
test('excluir lançamento com desfazer',()=>{const b=boot();b.click('open','sai');keys(b,'500');b.click('save');const id=run(b,'st.tx[0].id');
 b.click('tedit',id);b.click('tdel');assert.equal(run(b,'st.tx.length'),0);assert.equal(run(b,'S.pessoal.conta'),0);b.click('undo');assert.equal(run(b,'st.tx.length'),1);assert.equal(run(b,'S.pessoal.conta'),-500)});
test('editar categorias: remover uma e salvar',()=>{const b=boot();b.click('open','sai');b.click('catedit');assert.ok(b.sheet().includes('Categorias de saída'));
 b.click('catrm','0');b.click('catsave');assert.equal(run(b,"st.cats['pessoal-sai'].length"),6);assert.ok(!b.sheet().includes('data-v="Mercado"'))});
test('categoria digitada entra na lista salva',()=>{const b=boot();b.click('open','sai');keys(b,'300');run(b,"sh.cc='Combustível'");b.click('save');
 assert.ok(run(b,"st.cats['pessoal-sai'].includes('Combustível')"))});
