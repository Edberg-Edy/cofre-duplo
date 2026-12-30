const R=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const VER='0.52';
const now=new Date(),N={pessoal:'Pessoal',empresa:'Empresa'};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const iso=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dkOf=x=>Number(String(x).replace(/-/g,''));const isoOf=d=>{const t=String(d);return t.slice(0,4)+'-'+t.slice(4,6)+'-'+t.slice(6)};
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
const cardName=n=>String(n||'').replace(/^(cart[aã]o)[\s\-\u2013\u2014]+/i,'$1 - ');
const cmp=(a,b)=>b.d-a.d||b.ts-a.ts;
const mOf=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mk=n=>{const d=new Date(now.getFullYear(),now.getMonth()+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mes=p=>{const[y,m]=p.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'short',year:'numeric'})};
const ml=p=>{const[y,m]=p.prazo.split('-').map(Number);return Math.max(1,(y-now.getFullYear())*12+(m-1-now.getMonth()))};
const S={pessoal:{conta:0,pr:[],sai:['Cartão','Casa','Contas','Empréstimo','Meninas','Pessoal'],ent:['Freela','Outros','Salário']},
 empresa:{conta:0,pr:[],sai:['Moto','Pessoal'],ent:['99 Food','Keeta','Outros','Particular','Uber']}};
const st={tab:(typeof localStorage!=='undefined'&&localStorage.getItem('cofre-duplo:modo')==='empresa')?'empresa':'pessoal',v:'h',lastK:null,tx:[],pj:[],user:null,cloud:null,pend:false,err:'',em:'',cr:false,ct:[],cm:0,cats:{},gopen:{},hf:'todos',syncErr:0,rr:false,hm:0,hq:'',gv:'cat'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const LS=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const key=()=>'cofre-duplo:v2:'+(st.user||'local');
function persist(){try{localStorage.setItem(key(),JSON.stringify({tx:st.tx,pj:st.pj,ct:st.ct,cats:st.cats}))}catch(_){}}
function loadLocal(){let d=null;try{d=JSON.parse(LS(key())||'null')}catch(_){}st.tx=(d&&d.tx)||[];st.pj=(d&&d.pj)||[];st.ct=(d&&d.ct)||[];st.cats=(d&&d.cats)||{}}
function recompute(){const by={};for(const k of ['pessoal','empresa']){S[k].conta=0;S[k].pr=st.pj.filter(p=>p.k===k).map(p=>({...p,s:0}));S[k].pr.forEach(p=>by[p.id]=p)}
 for(const x of st.tx){const a=S[x.k];if(!a)continue;
  if(x.kind==='ent')a.conta+=x.v;else if(x.kind==='sai')a.conta-=x.v;else if(x.kind==='aj')a.conta+=x.v;
  else if(x.kind==='tr'){a.conta-=x.v;S[x.k==='empresa'?'pessoal':'empresa'].conta+=x.v}
  else if(x.kind==='gua'&&by[x.pid])by[x.pid].s+=x.v;else if(x.kind==='ret'&&by[x.pid])by[x.pid].s-=x.v}}
const q=[];
const cloud=f=>{if(st.cloud==='off')return;if(window.Cloud&&window.Cloud.ready)f(window.Cloud);else q.push(f)};
const after=()=>{recompute();persist();V()};
function addTx(r){r.id=uid();r.ts=Date.now();r.d=r.d||dayKey(r.ts);st.tx.push(r);st.tx.sort(cmp);after();cloud(c=>c.put('tx',r));return r.id}
function delTx(id){st.tx=st.tx.filter(x=>x.id!==id);after();cloud(c=>c.del('tx',id))}
function updTx(n){const i=st.tx.findIndex(x=>x.id===n.id);if(i<0)return;st.tx[i]=n;st.tx.sort(cmp);after();cloud(c=>c.put('tx',n))}
function addCt(c){c.id=uid();c.ts=Date.now();st.ct.push(c);after();cloud(x=>x.put('contas',c));return c.id}
function updCt(c){const i=st.ct.findIndex(x=>x.id===c.id);if(i<0)return;st.ct[i]=c;after();cloud(x=>x.put('contas',c))}
function delCt(id){st.ct=st.ct.filter(x=>x.id!==id);after();cloud(x=>x.del('contas',id))}
function payBill(cid,ym,v){const c=st.ct.find(x=>x.id===cid);if(!c)return;const id=addTx({kind:'sai',k:c.k,v,t:c.n,cid,mes:ym});toast(c.n+' pago: '+R(v),()=>delTx(id))}
function updPj(p){const i=st.pj.findIndex(x=>x.id===p.id);if(i<0)return;st.pj[i]=p;after();cloud(c=>c.put('projetos',p))}
function delPj(id){st.pj=st.pj.filter(x=>x.id!==id);after();cloud(c=>c.del('projetos',id))}
function saveRet(){const p=findPj(sh.pid),v=parseInt(sh.cents||'0',10);if(!p||!(v>0&&v<=p.s)){toast('Informe um valor até '+R(p?p.s:0));return}
 const d=dkOf(sh.dt),ids=[addTx({kind:'ret',k:p.k,v,t:p.n,pid:p.id,d})];if(sh.rg)ids.push(addTx({kind:'sai',k:p.k,v,t:cleanCat(p.n),d}));
 close();toast(sh.rg?R(v)+' retirados e lançados como gasto':R(v)+' voltaram ao saldo livre',()=>ids.forEach(delTx))}
function addPj(p){p.id=uid();p.ts=Date.now();st.pj.push(p);after();cloud(c=>c.put('projetos',p))}
window.cloudState=c=>{
 if(!c.enabled){if(c.reason==='load'){recompute();V();return}st.cloud='off';if(st.user){st.user=null;try{localStorage.removeItem('cofre-duplo:uid')}catch(_){}}loadLocal();recompute();V();return}
 st.cloud='on';const u=c.user||null;
 if(u!==st.user){st.user=u;try{u?localStorage.setItem('cofre-duplo:uid',u):localStorage.removeItem('cofre-duplo:uid')}catch(_){}loadLocal()}
 if(u)q.splice(0).forEach(f=>f(window.Cloud));
 recompute();V()};
window.onSyncErr=n=>{st.syncErr=n;V()};
window.onRemote=(col,list,pend)=>{if(col==='tx'){st.tx=list.sort(cmp);st.pend=!!pend}else if(col==='cats'){st.cats={};list.forEach(d=>{st.cats[d.id]=d.list})}else if(col==='contas')st.ct=list.sort((a,b)=>a.ts-b.ts);else st.pj=list.sort((a,b)=>a.ts-b.ts);recompute();persist();V()};
st.user=LS('cofre-duplo:uid')||null;loadLocal();recompute();
const dl=d=>d===dayKey(Date.now())?'hoje':d===dayKey(Date.now()-864e5)?'ontem':(d%100)+'/'+(Math.floor(d/100)%100);
const K={sai:['−','x'],ent:['+','e'],gua:['+','g'],tr:['⇄','x'],ret:['−','g']};
const inTab=x=>st.tab==='tudo'||x.k===st.tab||(x.kind==='tr'&&(x.k==='empresa'?'pessoal':'empresa')===st.tab);
const ks=()=>st.tab==='tudo'?['pessoal','empresa']:[st.tab];
const mdiff=(a,b)=>{const[y1,m1]=a.split('-').map(Number),[y2,m2]=b.split('-').map(Number);return(y2-y1)*12+m2-m1};
const pm=x=>{x=String(x).trim();if(x.includes(','))x=x.replace(/\./g,'').replace(',','.');return Math.round(parseFloat(x)*100)};
function bills(ym,kk){return st.ct.filter(c=>kk.includes(c.k)).map(c=>{const d=mdiff(c.ini,ym);let ok,pc='';
  if(c.rec==='mensal')ok=d>=0;else if(c.rec==='unica')ok=d===0;else{ok=d>=0&&d<c.par;pc=(d+1)+'/'+c.par}
  if(!ok)return null;const p=st.tx.find(x=>x.cid===c.id&&x.mes===ym);if(c.rec==='parcelada'&&!p&&ym<mOf(c.ts))return null;if(!p&&ym===mOf(c.ts)&&c.dia<new Date(c.ts).getDate())return null;return{c,ym,pc,pago:p,v:p?p.v:c.v}}).filter(Boolean).sort((a,b)=>a.c.dia-b.c.dia||a.c.n.localeCompare(b.c.n))}
const tot=()=>{let c=0,r=0;ks().forEach(k=>{c+=S[k].conta;r+=S[k].pr.reduce((a,p)=>a+p.s,0)});const a=bills(mk(0),ks()).filter(b=>!b.pago).reduce((x,b)=>x+b.v,0);return{c,r,a,l:c-r-a}};
function cardContas(){const B=bills(mk(0),ks()),Bn=bills(mk(1),ks()),hj=new Date().getDate();
 const hd=`<section class="card"><h2>Contas do mês<span><button data-a="copen" data-v="">+ Nova</button><button data-a="view" data-v="c" style="margin-left:14px">Ver todas</button></span></h2>`;
 if(!B.length&&!Bn.length)return hd+'<p class="note" style="padding-top:8px">Nenhuma conta ainda. Toque em “+ Nova” para cadastrar aluguel, internet, parcelas e outras.</p></section>';
 const pe=B.filter(b=>!b.pago),f=pe.reduce((x,b)=>x+b.v,0),at=pe.filter(b=>b.c.dia<hj);
 const fut=[...pe.filter(b=>b.c.dia>=hj).map(b=>({b,n:0})),...Bn.filter(b=>!b.pago).map(b=>({b,n:1}))];
 const dias=[];fut.forEach(x=>{const key=x.n*100+x.b.c.dia;if(!dias.includes(key))dias.push(key)});dias.sort((a,b)=>a-b);
 const grp=dias.slice(0,3).map(key=>{const L=fut.filter(x=>x.n*100+x.b.c.dia===key),n=L[0].n,dia=L[0].b.c.dia;
  const nome=dia===hj&&n===0?'hoje':'dia '+dia+(n?' de '+mes(mk(1)).split(' ')[0]:'');
  return `<div class="dg"><b>${nome}</b><span>${R(L.reduce((x,y)=>x+y.b.v,0))}</span></div>`+L.map(x=>`<div class="li"><div class="t">${esc(cardName(x.b.c.n))}${x.b.pc?` <span class="tag">${x.b.pc}</span>`:''}${x.b.c.desc?`<small>${esc(x.b.c.desc)}</small>`:''}${st.tab==='tudo'?`<span class="tag">${N[x.b.c.k]}</span>`:''}</div><div class="v x">${R(x.b.v)}</div></div>`).join('')}).join('');
 return hd+`<div class="tot" style="color:var(--acc);font-size:26px">${R(f)}</div><p class="note">${pe.length?`${pe.length===1?'Falta':'Faltam'} ${pe.length} de ${B.length} ${B.length===1?'conta':'contas'}`:B.length?'Tudo pago neste mês 🎉':'Nenhuma conta neste mês'}</p>${at.length?`<button class="link" data-a="view" data-v="c" style="color:var(--gua)">${at.length} ${at.length>1?'contas venceram':'conta venceu'} sem pagamento (${R(at.reduce((x,b)=>x+b.v,0))})</button>`:''}${grp}</section>`}
function contas(){const ym=mk(st.cm),B=bills(ym,ks()),cur=st.cm===0,hj=new Date().getDate();
 const tt=B.reduce((x,b)=>x+b.v,0),pg=B.filter(b=>b.pago).reduce((x,b)=>x+b.v,0),pc=tt?Math.round(pg/tt*100):0;
 const lin=b=>{const at=cur&&!b.pago&&b.c.dia<hj;return `<div class="li"><button class="ck" data-a="pay" data-v="${b.c.id}" aria-pressed="${!!b.pago}" aria-label="${b.pago?'Desmarcar pagamento':'Marcar como pago'}">${b.pago?'✓':''}</button><button class="t cb" data-a="copen" data-v="${b.c.id}"><span>${esc(cardName(b.c.n))}${b.pc?` <span class="tag">${b.pc}</span>`:''}${st.tab==='tudo'?`<span class="tag">${N[b.c.k]}</span>`:''}</span><small>${b.c.desc?esc(b.c.desc)+' · ':''}dia ${b.c.dia}${at?' · venceu':''}${b.pago?' · pago':''}</small></button><div class="v ${b.pago?'e':at?'g':''}">${R(b.v)}</div></div>`};
 return `<div class="hero"><div class="mnav"><button data-a="cm" data-v="-1" aria-label="Mês anterior">‹</button><p>${new Date(now.getFullYear(),now.getMonth()+st.cm,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</p><button data-a="cm" data-v="1" aria-label="Próximo mês">›</button></div>
 <p style="margin-top:12px">Falta pagar</p><div class="big">${R(tt-pg)}</div><p class="note">Total ${R(tt)} · Pago ${R(pg)}</p><div class="bar"><i style="width:${pc}%"></i></div></div>
 <button class="btn-nova" data-a="copen" data-v="">+ Nova conta</button>
 <section class="card"><h2>Contas<button data-a="copen" data-v="">+ Nova</button></h2>${B.length?B.map(lin).join(''):'<p class="note" style="padding-top:8px">Nenhuma conta neste mês. Toque em “+ Nova”.</p>'}</section>
 <p class="note" style="text-align:center">Toque na bolinha para marcar como pago. Toque no nome para pagar com outro valor, editar ou excluir.</p><button class="link" data-a="import" style="display:block;margin:10px auto">Importar contas de um arquivo</button>`}
function capCf(){if(sh.mode!=='cnew')return;const g=i=>{const e=document.getElementById(i);return e?e.value:''};sh.cf={n:g('cn'),v:g('cv'),dia:g('cd'),pa:g('cpa'),pt:g('cpt'),ds:g('cdsc')}}
function saveConta(){capCf();const f=sh.cf,v=pm(f.v),dia=parseInt(f.dia,10),n=(f.n||'').trim();
 if(!n||isNaN(v)||v<=0||!(dia>=1&&dia<=31)){toast('Preencha nome, valor e dia (1 a 31).');return}
 const old=sh.edit&&st.ct.find(x=>x.id===sh.edit);const ds=esc(f.ds||'').trim().slice(0,80),c={n:n.slice(0,80),v,dia,k:sh.k,rec:sh.rec};if(ds)c.desc=ds;
 if(sh.rec==='parcelada'){const pt=parseInt(f.pt,10),pa=parseInt(f.pa,10);if(!(pt>=2&&pt<=120&&pa>=1&&pa<=pt)){toast('Informe a parcela atual e o total.');return}c.par=pt;c.ini=mk(st.cm-(pa-1))}
 else c.ini=old&&old.rec===sh.rec?old.ini:mk(st.cm);
 if(old){c.id=old.id;c.ts=old.ts;updCt(c)}else addCt(c);close();toast(old?'Conta atualizada':'Conta criada')}
function importar(txt){let a;try{a=JSON.parse(txt)}catch(_){toast('Arquivo inválido.');return}if(!Array.isArray(a)){toast('Arquivo inválido.');return}let n=0;
 a.forEach(x=>{const v=Math.round(Number(x.v)*100),dia=parseInt(x.dia,10);if(!x.n||!(v>0)||!(dia>=1&&dia<=31))return;const k=x.k==='empresa'?'empresa':'pessoal',rec=['mensal','unica','parcelada'].includes(x.rec)?x.rec:'mensal';
  const c={n:String(x.n).slice(0,80),v,dia,k,rec,ini:mk(0)};if(x.desc)c.desc=esc(x.desc).slice(0,80);if(rec==='parcelada'){const pt=parseInt(x.par,10),pa=parseInt(x.atual,10)||1;if(!(pt>=2&&pa>=1&&pa<=pt))return;c.par=pt;c.ini=mk(-(pa-1))}addCt(c);n++});toast(n+' contas importadas')}
function trInfo(x){const to=x.k==='empresa'?'pessoal':'empresa';if(st.tab==='tudo')return{t:N[x.k]+' → '+N[to],sg:['⇄','x'],sub:'Transferência'};if(st.tab===to)return{t:'Recebido de '+N[x.k],sg:['+','e'],sub:N[to]};return{t:'Transferência para '+N[to],sg:['−','x'],sub:N[x.k]}}
function findPj(id){return S.pessoal.pr.concat(S.empresa.pr).find(p=>p.id===id)}
function row(x,dt){const pj=x.pid?findPj(x.pid):null,nm=pj?pj.n:x.t;let sg=x.kind==='aj'?[x.v>=0?'+':'−','x']:K[x.kind],v=x.kind==='aj'?Math.abs(x.v):x.v,t=x.kind==='gua'?'Guardado em '+nm:x.kind==='ret'?'Retirado de '+nm:x.cid?catOf(x,st.ct.find(y=>y.id===x.cid)):x.t,sub='';
 if(x.kind==='tr'){const i=trInfo(x);sg=i.sg;t=i.t;sub=i.sub}
 else if(st.tab==='tudo')sub=N[x.k];
 const desc=x.desc&&norm(x.desc)!==norm(t)?x.desc:'';
 const meta=[desc,sub,dt?dl(x.d):''].filter(Boolean).join(' · ');
 return `<button class="li lb" data-a="tedit" data-v="${x.id}"><div class="t">${esc(cardName(t))}${meta?`<small>${esc(meta)}</small>`:''}</div><div class="v ${sg[1]}">${sg[0]}${R(v)}</div></button>`}
const modo=()=>LS('cofre-duplo:modo')||'ambos';
const tabs=()=>modo()!=='ambos'?'':`<div class="tabs" role="group" aria-label="Espaço">${['pessoal','empresa','tudo'].map(x=>`<button data-a="tab" data-v="${x}" aria-pressed="${st.tab===x}">${x==='tudo'?'Tudo':N[x]}</button>`).join('')}</div>`;
const nav=()=>`<nav class="nav">${[['h','Hoje'],['c','Contas'],['hi','Histórico'],['conta','Conta']].map(x=>`<button data-a="view" data-v="${x[0]}" aria-pressed="${st.v===x[0]}">${x[1]}</button>`).join('')}</nav>`;
const stat=()=>st.syncErr?st.syncErr+' item(ns) não subiram para a nuvem. Toque em Tentar de novo em Seus dados (Histórico).':st.cloud!=='on'||!st.user?'':!navigator.onLine?'Sem internet. O que você lançar fica salvo e sobe sozinho quando voltar.':st.pend?'Enviando…':'Tudo sincronizado ✓';
function lembrete(){const hj=new Date().getDate(),B=bills(mk(0),ks()).filter(b=>!b.pago),Bn=bills(mk(1),ks()).filter(b=>!b.pago);
 const venc=B.filter(b=>b.c.dia<hj),hoje=B.filter(b=>b.c.dia===hj),amanha=hj<28?B.filter(b=>b.c.dia===hj+1):Bn.filter(b=>b.c.dia===1);
 const linha=(L,txt)=>L.length?`<button class="link" data-a="view" data-v="c" style="display:block;margin-top:4px;color:var(--gua);font-weight:600">${txt}: ${L.map(b=>esc(cardName(b.c.n))+' '+R(b.v)).join(' · ')}</button>`:'';
 const html=linha(venc,'Venceu')+linha(hoje,'Vence hoje')+linha(amanha,'Vence amanhã');
 return html?`<section class="card"><h2>Lembrete</h2>${html}</section>`:''}
function homeBody(){const t=tot(),L=st.tx.filter(inTab).slice(0,4);
 const pj=ks().flatMap(k=>S[k].pr.map(p=>{const f=p.meta-p.s,pc=Math.min(100,Math.max(0,Math.round(p.s/p.meta*100)));
  return `<button class="pot pb" data-a="pjopen" data-v="${p.id}"><div class="row"><span>${esc(p.n)}${st.tab==='tudo'?`<span class="tag">${N[k]}</span>`:''}</span><span>${R(p.s)}</span></div><small class="note"><b class="pcn">${pc}%</b> de ${R(p.meta)}</small><div class="bar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div><p class="sug">${f<=0?'Meta batida. 🎉':`Guarde ${R(Math.ceil(f/ml(p)))} por mês até ${mes(p.prazo)}.`}</p></button>`})).join('');
 return lembrete()+`<div class="hero2">
 <p class="note">Reservado em projetos ${R(t.r)} · Contas a pagar ${R(t.a)}</p><p class="note" style="margin-top:4px;${t.l<0?'color:var(--gua);font-weight:600':''}">${t.l>=0?`Depois das contas e dos projetos sobram ${R(t.l)}`:`Para cobrir as contas e os projetos faltam ${R(-t.l)}`}</p><p class="note" style="margin-top:4px">${stat()}</p><button class="link" data-a="open" data-v="conf">Conferir saldo</button>${st.tx.some(x=>x.kind==='aj')?'':'<p class="note" style="margin-top:8px">Comece informando o saldo atual em “Conferir saldo”.</p>'}</div>
 <div class="sec"><button class="link" data-a="open" data-v="tr">Transferir entre Pessoal e Empresa</button></div>
 ${cardContas()}
 <section class="card"><h2>Projetos<button data-a="open" data-v="proj">+ Novo</button></h2>${pj||'<p class="note" style="padding-top:8px">Nenhum projeto ainda. Crie um para uma compra, viagem ou investimento.</p>'}</section>
 <section class="card"><h2>Últimos lançamentos</h2>${L.length?L.map(x=>row(x,true)).join(''):'<p class="note" style="padding-top:8px">Nada ainda.</p>'}</section>
 <p class="note" style="text-align:center;margin-top:6px">Cofre Duplo · versão ${VER}</p>`}
const wide=()=>{try{return window.matchMedia('(min-width:960px)').matches}catch(_){return false}};
const topHome=(lab)=>{const t=tot();return `<div class="tb"><p class="lbl">${lab||'Saldo na conta'}</p><div class="big sm">${R(t.c)}</div>ACT</div>`.replace('ACT','<div class="actions sm"><button class="a-ent" data-a="open" data-v="ent">+ Entrada</button><button class="a-sai" data-a="open" data-v="sai">+ Saída</button><button class="a-gua" data-a="open" data-v="gua">Guardar</button></div>')};
function split(){const old=st.tab;const cols=['pessoal','empresa'].map(k=>{st.tab=k;return `<section class="col" data-col="${k}" style="--acc:${k==='empresa'?'var(--emp)':'var(--pes)'}"><div class="colhead">${topHome(N[k]+' · saldo na conta')}</div>${homeBody()}</section>`});st.tab=old;return `<div class="cols">${cols.join('')}</div>`}
const contaHtml=()=>`<section class="card"><h2>Como funciona</h2><p class="note" style="margin:6px 0">1. Lance onde o dinheiro caiu, igual ao banco.<br>2. Transferiu entre suas contas? Lance a transferência no app também.<br>3. No Histórico, aba Tudo, veja o fechamento do mês somando Pessoal + Empresa.</p><button class="link" data-a="onb">Ver a explicação inicial de novo</button></section><section class="card"><h2>Como você usa</h2><p class="note" style="margin:6px 0 10px">Você tem empresa? Se não tiver, oculte e fique só com o Pessoal. Dá para mudar quando quiser, nada é apagado.</p><div class="seg">${[['ambos','Pessoal + Empresa'],['pessoal','Só Pessoal'],['empresa','Só Empresa']].map(([v,l])=>`<button data-a="modo" data-v="${v}" aria-pressed="${modo()===v}">${l}</button>`).join('')}</div></section>`+dataCard();
const dataCard=()=>`<section class="card"><h2>Seus dados</h2><p class="note" style="margin:6px 0 10px">${st.user?'Salvos na sua conta e neste aparelho.':'Salvos só neste aparelho.'} Faça backup de vez em quando.</p><div class="seg"><button data-a="export">Exportar backup</button><button data-a="restore">${st.rr?'Toque de novo e escolha o arquivo':'Restaurar backup'}</button></div><div class="seg" style="margin-top:8px"><button data-a="reset">${st.cr?'Toque de novo para apagar':'Apagar tudo'}</button>${st.syncErr?'<button data-a="syncretry">Tentar de novo ('+st.syncErr+')</button>':''}</div><p class="note" style="margin-top:6px">Restaurar substitui os dados atuais pelos do arquivo de backup.</p><button class="link" data-a="refresh" style="display:block;margin-top:8px">Buscar atualização do app</button><button class="link" data-a="priv" style="display:block;margin-top:6px">Sobre e privacidade</button>${st.user?'<button class="link" data-a="logout" style="display:block;margin-top:6px">Sair da conta</button><button class="link" data-a="delacc" style="display:block;margin-top:6px;color:var(--x)">'+(st.da?'Toque de novo para excluir a conta e todos os dados':'Excluir minha conta')+'</button>':''}<p class="note" style="margin-top:8px">Versão ${VER}</p></section>`;
function colsOf(fn){const old=st.tab;const cols=['pessoal','empresa'].map(k=>{st.tab=k;return `<section class="col" data-col="${k}" style="--acc:${k==='empresa'?'var(--emp)':'var(--pes)'}"><p class="colname">${N[k]}</p>${fn()}</section>`});st.tab=old;return `<div class="cols">${cols.join('')}</div>`}
const wideTudo=()=>st.tab==='tudo'&&wide();
const home=()=>wideTudo()?split():homeBody();
function topBar(){let x='';if(st.v==='h')x=wideTudo()?`<div class="tstrip">Total nas duas contas <b>${R(tot().c)}</b></div>`:topHome();return `<div class="top">${tabs()}${x}</div>`}
const G={c:{k:'c',n:'Cartões de crédito'},f:{k:'f',n:'Contas fixas'},p:{k:'p',n:'Parcelas e empréstimos'},t:{k:'t',n:'Contas temporárias'},d:{k:'d',n:'Gastos do dia a dia'}};
const grupoOf=(c,nm)=>{const n=c?c.n:nm;return norm(n).includes('cartao')?G.c:!c?G.f:c.rec==='parcelada'?G.p:c.rec==='unica'?G.t:G.f};
const gdOf=()=>st.tab==='empresa'?{k:'d',n:'Ocorrências e desgastes'}:G.d;
const hf=x=>st.hf==='todos'||(st.hf==='ent'&&x.kind==='ent')||(st.hf==='sai'&&x.kind==='sai')||(st.hf==='out'&&x.kind!=='ent'&&x.kind!=='sai');
const ymOf=off=>{const d=new Date(now.getFullYear(),now.getMonth()+off,1);return d.getFullYear()*100+d.getMonth()+1};
function fechamento(){const ym=ymOf(st.hm),D={};for(const k of['pessoal','empresa'])D[k]={e:0,s:0,g:0,tr:0};
 st.tx.filter(x=>Math.floor(x.d/100)===ym).forEach(x=>{const d=D[x.k];if(!d)return;
  if(x.kind==='ent')d.e+=x.v;else if(x.kind==='sai')d.s+=x.v;else if(x.kind==='gua')d.g+=x.v;else if(x.kind==='ret')d.g-=x.v;else if(x.kind==='tr')d.tr+=x.v});
 const col=k=>{const d=D[k],sob=d.e-d.s;return `<div><p class="lbl" style="color:var(--${k==='empresa'?'emp':'pes'})">${N[k]}</p>
  <div class="li"><div class="t">Entrou</div><div class="v e">${R(d.e)}</div></div>
  <div class="li"><div class="t">Saiu</div><div class="v x">${R(d.s)}</div></div>
  <div class="li"><div class="t">Guardado em projetos</div><div class="v g">${R(d.g)}</div></div></div>`};
 const soma={};st.tx.filter(x=>Math.floor(x.d/100)===ym&&x.kind==='sai').forEach(x=>{const c=x.cid?st.ct.find(y=>y.id===x.cid):null,cat=catOf(x,c);const sk=Object.keys(soma).find(n=>norm(n)===norm(cat))||cat;soma[sk]=(soma[sk]||0)+x.v});
 const somaHtml=Object.entries(soma).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="li"><div class="t">${esc(n)}</div><div class="v x">${R(v)}</div></div>`).join('');
 let anoE=0,anoS=0;st.tx.filter(x=>Math.floor(x.d/10000)===Math.floor(ym/100)).forEach(x=>{if(x.kind==='ent')anoE+=x.v;else if(x.kind==='sai')anoS+=x.v});
 const entCat={};st.tx.filter(x=>Math.floor(x.d/100)===ym&&x.kind==='ent').forEach(x=>{const sk=Object.keys(entCat).find(n=>norm(n)===norm(x.t))||x.t;entCat[sk]=(entCat[sk]||0)+x.v});
 const entHtml=Object.entries(entCat).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="li"><div class="t">${esc(n)}</div><div class="v e">${R(v)}</div></div>`).join('');
 return `<section class="card"><h2>Fechamento do mês · Pessoal x Empresa</h2><div class="cols" style="gap:18px">${col('pessoal')}${col('empresa')}</div>
 <p class="note" style="margin-top:10px">A Empresa passou <b>${R(D.empresa.tr)}</b> para o Pessoal e o Pessoal passou <b>${R(D.pessoal.tr)}</b> para a Empresa neste mês. Transferência não conta como entrada nem saída.</p><h2 style="margin-top:14px">Total · Pessoal + Empresa</h2><div class="li"><div class="t">Entrou no total</div><div class="v e">${R(D.pessoal.e+D.empresa.e)}</div></div><div class="li"><div class="t">Saiu no total</div><div class="v x">${R(D.pessoal.s+D.empresa.s)}</div></div>${entHtml?`<h2 style="margin-top:14px">Entradas por categoria · Pessoal + Empresa</h2>${entHtml}`:''}${somaHtml?`<h2 style="margin-top:14px">Saídas por categoria · Pessoal + Empresa</h2>${somaHtml}`:''}<h2 style="margin-top:14px">Resumo do ano de ${Math.floor(ym/100)} · Pessoal + Empresa</h2><div class="li"><div class="t">Entrou no ano</div><div class="v e">${R(anoE)}</div></div><div class="li"><div class="t">Saiu no ano</div><div class="v x">${R(anoS)}</div></div><button class="link" data-a="csv" style="display:block;margin-top:10px">Baixar planilha do mês (Excel, 3 abas)</button></section>`}
function catOf(x,c){if(x.cat)return x.cat.trim();
 if(!x.cid)return x.t.trim();
 const nome=c?c.n:x.t,n=norm(nome);
 const conhecida=cats(x.k,'sai').find(f=>norm(f)===n);if(conhecida)return conhecida;
 if(x.k==='empresa')return n.includes('pessoal')?'Pessoal':'Moto';
 const fixa=S.pessoal.sai.find(f=>norm(f)===n);if(fixa)return fixa;
 if(n.includes('cartao'))return'Cartão';if(n.includes('emprestimo'))return'Empréstimo';
 if(n.includes('meninas')||n.includes('pensao'))return'Meninas';
 if(n.includes('casa')||n.includes('aluguel')||n.includes('condominio'))return'Casa';
 if(n.includes('pessoal'))return'Pessoal';
 if(x.cid)return'Contas';
 const lab=x.t==='Saída'?'Sem categoria':cleanCat(x.t);
 return cats(x.k,'sai').find(f=>norm(f)===norm(lab))||lab}
function hist(dc){const L=st.tx.filter(inTab);const ym=ymOf(st.hm);let e=0,s=0,g=0;
 L.filter(x=>Math.floor(x.d/100)===ym).forEach(x=>{if(x.kind==='ent')e+=x.v;if(x.kind==='sai')s+=x.v;if(x.kind==='gua')g+=x.v;if(x.kind==='ret')g-=x.v});
 const q=norm(st.hq),LF=L.filter(x=>Math.floor(x.d/100)===ym).filter(hf).filter(x=>!q||norm(x.t+' '+(x.desc||'')).includes(q)),days=[...new Set(LF.map(x=>x.d))].sort((a,b)=>b-a),ftot=(st.hf==='ent'||st.hf==='sai')?LF.reduce((q,x)=>q+x.v,0):null;
 const fbar=`<div class="seg fbar" role="group" aria-label="Filtrar lançamentos">${[['todos','Todos'],['ent','Entradas'],['sai','Saídas'],['out','Outros']].map(([k,l])=>`<button data-a="hfil" data-v="${k}" aria-pressed="${st.hf===k}">${l}</button>`).join('')}</div>${ftot!==null?`<p class="note" style="margin:0 0 10px">${st.hf==='ent'?'Total de entradas':'Total de saídas'} mostradas: <b>${R(ftot)}</b></p>`:''}`;
 const r=(a,b,c)=>`<div class="li"><div class="t">${a}</div><div class="v ${c}">${R(b)}</div></div>`;
 const M=L.filter(x=>Math.floor(x.d/100)===ym&&x.kind==='sai'),gr={};
 const put=(g,nome,v,desc)=>{const o=gr[g.k]||(gr[g.k]={g,v:0,it:new Map()});o.v+=v;const card=g.k==='c',key=card?norm(nome):norm(nome)+'|'+norm(desc),i=o.it.get(key)||{n:nome,d:card?'':(desc||''),v:0,s:new Map()};i.v+=v;if(card){const sk=norm(desc),z=i.s.get(sk)||{d:desc||'',v:0};z.v+=v;i.s.set(sk,z)}o.it.set(key,i)};
 M.forEach(x=>{if(x.cid){const c=st.ct.find(y=>y.id===x.cid);put(grupoOf(c,x.t),c?c.n:x.t,x.v,c&&c.desc)}else{const lab=x.t==='Saída'?'Sem categoria':cleanCat(x.t);put(gdOf(),cats(x.k,'sai').find(c=>norm(c)===norm(lab))||lab,x.v,x.desc)}});
 const tg=Object.values(gr).reduce((x,o)=>x+o.v,0),pc=v=>tg?Math.round(v/tg*100):0,order=['c','f','p','t','d'].filter(k=>gr[k]);
 const arv={};M.forEach(x=>{const c=x.cid?st.ct.find(y=>y.id===x.cid):null,cat=catOf(x,c);
  const o=arv[norm(cat)]||(arv[norm(cat)]={n:cat,v:0,it:new Map()});o.v+=x.v;
  const sub=x.cid?((x.desc!==undefined&&x.desc)||(c&&c.desc)||cardName(c?c.n:x.t)):(x.desc||'Sem descrição'),sd='',
   key=norm(sub),i=o.it.get(key)||{n:sub,d:'',v:0};i.v+=x.v;if(sd&&!i.d.split(' · ').includes(sd))i.d=i.d?i.d+' · '+sd:sd;o.it.set(key,i)});
 const catsOrd=Object.values(arv).sort((a,b)=>b.v-a.v),pal=['--gc','--gf','--gp','--gt','--gd','--acc'];
 const arvHtml=catsOrd.map((o,ix)=>{const gk=st.tab+'-cat-'+norm(o.n);
  return `<details class="grp" data-gk="${gk}" style="--gcol:var(${pal[ix%pal.length]})"${st.gopen[gk]?' open':''}><summary><span class="gdot"></span><b>${esc(o.n)}</b><span class="gv">${R(o.v)} · ${pc(o.v)}%</span><i class="chev"></i></summary>${[...o.it.values()].sort((a,b)=>b.v-a.v).map(i=>`<div class="gi"><span>${esc(i.n)}${i.d?`<small>${esc(i.d)}</small>`:''}</span><span>${R(i.v)}</span></div><div class="bar sm"><i style="width:${i.v/o.v*100}%"></i></div>`).join('')}</details>`}).join('');
 const maior=catsOrd[0];
 const stack=tg?`<div class="stack" role="img" aria-label="Divisão dos gastos por tipo">${order.map(k=>`<i style="width:${gr[k].v/tg*100}%;background:var(--g${k})"></i>`).join('')}</div>`:'';
 const flex=gr.d?[...gr.d.it.values()].sort((x,y)=>y.v-x.v)[0]:null;
 const rowOf=(i,o,gk,k)=>{const bar=`<div class="bar sm"><i style="width:${i.v/o.v*100}%"></i></div>`;
  if(k==='c'){const sub=[...i.s.values()].filter(z=>z.d);if(!sub.length)return `<div class="gi"><span>${esc(cardName(i.n))}</span><span>${R(i.v)}</span></div>`+bar;
   const sk=gk+'-'+norm(i.n);return `<details class="sub" data-gk="${sk}"${st.gopen[sk]?' open':''}><summary><span>${esc(cardName(i.n))}</span><span class="sv">${R(i.v)}</span><i class="chev"></i></summary>${[...i.s.values()].sort((x,y)=>y.v-x.v).map(z=>`<div class="gs"><span>${z.d?esc(z.d):'Sem descrição'}</span><span>${R(z.v)}</span></div>`).join('')}</details>`+bar}
  return `<div class="gi"><span>${esc(cardName(i.n))}${i.d?`<small>${esc(i.d)}</small>`:''}</span><span>${R(i.v)}</span></div>`+bar};
 const grp=k=>{const o=gr[k],its=[...o.it.values()].sort((x,y)=>y.v-x.v),gk=st.tab+'-'+k;
  return `<details class="grp${k==='c'?' hl':''}" data-gk="${gk}" style="--gcol:var(--g${k})"${st.gopen[gk]?' open':''}><summary><span class="gdot"></span><b>${o.g.n}</b><span class="gv">${R(o.v)} · ${pc(o.v)}%</span><i class="chev"></i></summary>${k==='c'?'<p class="gnote">Faturas que você marcou como pagas neste mês. Toque no cartão para ver o que tem dentro.</p>':''}${its.map(i=>rowOf(i,o,gk,k)).join('')}</details>`};
 const onde=`<section class="card"><h2>Gastos do mês</h2><div class="tot" style="color:var(--ink);font-size:26px">${R(tg)}</div>
 ${(arvHtml||'<p class="note" style="padding-top:8px">Nenhum gasto neste mês ainda.</p>')+(maior?`<p class="note ins">Onde dá para segurar: <b>${esc(maior.n)}</b> levou <b>${R(maior.v)}</b> (${pc(maior.v)}%) dos gastos do mês. Toque numa categoria para ver o que tem dentro.</p>`:'')}</section>`;
 return `<div class="hero"><div class="mnav"><button data-a="hm" data-v="-1" aria-label="Mês anterior">‹</button><p>${new Date(now.getFullYear(),now.getMonth()+st.hm,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</p><button data-a="hm" data-v="1" aria-label="Próximo mês" ${st.hm>=0?'disabled style="opacity:.35"':''}>›</button></div></div>
 <div class="actions sm" style="margin:0 0 12px"><button class="a-ent" data-a="open" data-v="ent">+ Entrada</button><button class="a-sai" data-a="open" data-v="sai">+ Saída</button></div>
 <section class="card"><h2>Resumo do mês</h2>${r('Entrou',e,'e')}${r('Saiu',s,'x')}${r('Guardado em projetos',g,'g')}<p class="note" style="margin-top:8px">No fim do mês, use “Conferir saldo” na tela Hoje para alinhar com o banco.</p></section>
 ${onde}${st.tab==='tudo'?fechamento():''}<input class="f" id="hq" placeholder="Buscar por categoria ou descrição · ex.: mercado, freio" value="${esc(st.hq)}" aria-label="Buscar no Histórico">${fbar}
 ${days.length?days.map(d=>`<section class="card"><h2>${dl(d)}</h2>${LF.filter(x=>x.d===d).map(x=>row(x)).join('')}</section>`).join(''):'<section class="card"><p class="note">Nada encontrado neste mês'+(q?' para essa busca':'')+'.</p></section>'}
 ${dc===false?'':dataCard()}`}
const loginHtml=()=>`<div class="hero"><p>Cofre Duplo</p><div class="big" style="font-size:44px">Entrar</div><p class="note">Sua conta guarda tudo com segurança e sincroniza entre aparelhos.</p></div>
 <section class="card"><button class="save" data-a="auth" data-v="google" style="margin-top:0;background:var(--surface);color:var(--ink);border:1.5px solid var(--line)">Entrar com Google</button><p class="hint" style="text-align:center;margin:12px 0">ou com e-mail e senha</p><input class="f" id="em" type="email" autocomplete="email" placeholder="E-mail" value="${esc(st.em||'')}"><input class="f" id="pw" type="password" autocomplete="current-password" placeholder="Senha (8 ou mais caracteres)">
 <button class="save" data-a="auth" data-v="in" style="margin-top:0">Entrar</button>
 <div class="seg" style="margin-top:10px"><button data-a="auth" data-v="up">Criar conta</button><button data-a="auth" data-v="forgot">Esqueci a senha</button></div>
 <p class="note" style="margin-top:8px" role="status">${st.err||''}</p></section>`;
function V(){document.documentElement.style.setProperty('--acc',st.tab==='empresa'?'var(--emp)':'var(--pes)');if(st.v!=='conta'){st.cr=false;st.rr=false;st.da=false}
 const a=document.getElementById('app');if(st.cloud==='on'&&!st.user){a.innerHTML=loginHtml();return}
 a.className=wideTudo()?'wide':'';a.innerHTML=topBar()+(st.v==='c'?(wideTudo()?colsOf(contas):contas()):st.v==='hi'?(wideTudo()?colsOf(()=>hist(false))+fechamento():hist()):st.v==='conta'?contaHtml():home())+nav();
 if(!LS('cofre-duplo:onb')&&!st.onbShown){st.onbShown=true;sh.mode='onb';sh.onb=0;openOv();paint()}
 const tp=document.querySelector&&document.querySelector('.top');if(tp&&tp.offsetHeight)document.documentElement.style.setProperty('--toph',tp.offsetHeight+'px')}
const errMsg=e=>({'auth/invalid-credential':'E-mail ou senha incorretos.','auth/invalid-email':'E-mail inválido.','auth/email-already-in-use':'Este e-mail já tem conta. Use Entrar.','auth/weak-password':'Senha fraca. Use pelo menos 8 caracteres.','auth/network-request-failed':'Sem internet. Conecte-se para entrar.','auth/popup-closed-by-user':'Login cancelado.','auth/cancelled-popup-request':'Login cancelado.','auth/too-many-requests':'Muitas tentativas. Aguarde um pouco.'})[e&&e.code]||'Não foi possível concluir. Tente de novo.';
async function authDo(k){if(k==='google'){st.err='';try{await window.Cloud.google()}catch(e){st.err=errMsg(e)}return V()}
 const em=document.getElementById('em').value.trim(),pw=document.getElementById('pw').value;st.em=em;st.err='';
 if(!em||(k!=='forgot'&&pw.length<8)){st.err=k==='forgot'?'Digite seu e-mail.':'Informe e-mail e senha com 8 ou mais caracteres.';return V()}
 try{const C=window.Cloud;if(k==='in')await C.signIn(em,pw);if(k==='up')await C.signUp(em,pw);if(k==='forgot'){await C.reset(em);st.err='Enviamos um e-mail para redefinir a senha.'}}catch(e){st.err=errMsg(e)}V()}
const sh={mode:'sai',k:'pessoal',cents:'',cat:null,pot:null,dir:'empresa'};
const cleanCat=x=>String(x||'').replace(/[<>"&]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
const catSel=(k,kind)=>{const n=cleanCat(sh.cc);if(!n)return sh.cat;return cats(k,kind).find(c=>norm(c)===norm(n))||n};
function learn(k,kind){const n=cleanCat(sh.cc),key=k+'-'+kind;if(n&&!cats(k,kind).some(c=>norm(c)===norm(n))){const list=[...cats(k,kind),n],id=kind==='sai'?key+'-full':key;st.cats[id]=list;cloud(c=>c.put('cats',{id,k,kind,list,ts:Date.now()}))}}
function capCl(){if(sh.mode!=='cats')return;sh.cl=sh.cl.map((c,i)=>{const e=document.getElementById('cl'+i);return e&&typeof e.value==='string'?e.value:c})}
function saveCats(){const k=sh.ck,kind=sh.ckind,key=k+'-'+kind,id=kind==='sai'?key+'-full':key,list=[...new Set(sh.cl.map(cleanCat).filter(Boolean))].slice(0,40);
 st.cats[id]=list;persist();cloud(c=>c.put('cats',{id,k,kind,list,ts:Date.now()}));sh.mode=sh.back;sh.catOpen=true;paint()}
function cats(k,kind){const key=k+'-'+kind,uniq=a=>{const m=new Map();a.forEach(c=>{const n=norm(c);if(n&&!m.has(n))m.set(n,cleanCat(c))});return[...m.values()].sort((a,b)=>a.localeCompare(b,'pt-BR'))};if(kind==='sai'){if(st.cats[key+'-full'])return uniq(st.cats[key+'-full']);const sv=st.cats[key]||[],velhas=['Mercado','Lanche','Transporte','Lazer','Saúde','Outros','Fornecedores','Impostos','Marketing','Aluguel','Equipe'],ehVelha=c=>velhas.some(x=>norm(x)===norm(c));return uniq([...S[k].sai,...(sv.filter(ehVelha).length>=4?sv.filter(c=>!ehVelha(c)):sv)])}if(st.cats[key])return uniq(st.cats[key]);const used=st.tx.filter(x=>x.k===k&&x.kind===kind&&!x.cid&&x.t&&x.t!=='Saída'&&x.t!=='Entrada').map(x=>x.t);return uniq([...S[k][kind],...used])}
const esc=x=>String(x).replace(/[<>"&]/g,'');
const descHtml=()=>`<input class="f" id="txdesc" maxlength="80" placeholder="Descrição (opcional) · ex.: mercado, freio" value="${esc(sh.ds||'')}">`;
const catRow=(k,kind)=>`<button class="pick" data-a="catpick" data-v="${kind}" aria-expanded="${!!sh.catOpen}"><span>Categoria</span><b>${esc(catSel(k,kind)||'Escolher')}</b><i>${sh.catOpen?'▴':'▾'}</i></button>${sh.catOpen?catHtml(k,kind):''}`;
const catHtml=(k,kind)=>`<p class="hint">Toque para escolher</p><div class="chips">${cats(k,kind).map(c=>`<button class="chip" data-a="cat" data-v="${esc(c)}" aria-pressed="${sh.cat===c}">${esc(c)}</button>`).join('')}</div><input class="f" id="cc" maxlength="40" placeholder="Ou digite uma nova categoria" value="${cleanCat(sh.cc)}"><button class="link" data-a="catedit" style="display:block;margin:0 0 10px">Editar categorias</button>`;
const quick=k=>k==='empresa'?['DAS-MEI']:['Casa','Faculdade','Internet','Luz','Água','Celular','Pensão'];
const dateHtml=()=>`<div class="seg" style="margin-top:2px"><button data-a="dt" data-v="0" aria-pressed="${sh.dt===iso(0)}">Hoje</button><button data-a="dt" data-v="-1" aria-pressed="${sh.dt===iso(-1)}">Ontem</button><input class="f dti" type="date" id="dti" value="${sh.dt||iso()}" aria-label="Data do lançamento"></div>`;
function sheet(){const m=sh.mode,k=sh.k,s=S[k],v=parseInt(sh.cents||'0',10);
 if(m==='onb'){const P=[['Dois cofres, um app','<b>Pessoal</b> é o seu dinheiro. <b>Empresa</b> é o dinheiro do seu trabalho. Separados, você para de se perder.'],
   ['Lance onde o dinheiro caiu','Igual ao banco: caiu na conta pessoal, lança no Pessoal. Caiu na PJ, lança na Empresa. Sem duplicar.'],
   ['Transferiu? Lance também','Quando passar dinheiro de uma conta para a outra, lance a transferência aqui. Ela não conta como entrada nem saída.'],
   ['O fechamento que ninguém mostra','No Histórico, aba Tudo: quanto cada aplicativo te pagou e onde foi o dinheiro, somando Pessoal + Empresa por categoria.']];
  const i=Math.min(sh.onb||0,3);return `<p class="hint">${i+1} de 4</p><h3>${P[i][0]}</h3><p class="hint">${P[i][1]}</p><div class="seg"><button data-a="onbok">${i<3?'Pular':'Fechar'}</button><button class="ok" data-a="onbnext">${i<3?'Próximo':'Começar'}</button></div>`}
 if(m==='priv')return `<h3>Sobre e privacidade</h3><p class="hint">O Cofre Duplo separa seu dinheiro Pessoal do dinheiro da Empresa. Seus lançamentos ficam neste aparelho e, se você entrar com uma conta, também no Firebase (Google), só acessíveis por você.</p><p class="hint">Não vendemos nem compartilhamos seus dados. Você pode exportar um backup, apagar tudo ou excluir a conta a qualquer momento em Histórico → Seus dados.</p><p class="hint">Versão ${VER} · Feito para quem é MEI ou autônomo e mistura PF e PJ.</p><button class="ok" data-a="close">Entendi</button>`;
 const T={ent:'Nova entrada',sai:'Nova saída',gua:'Guardar em um projeto',tr:'Transferir',conf:'Conferir saldo',proj:sh.pedit?'Editar projeto':'Novo projeto',cta:'Conta',cnew:'Conta'}[m];
 const acc=(m==='tr'?'pessoal':k)==='empresa'?'var(--emp)':'var(--pes)';
 const seg=m==='tr'?`<div class="seg"><button data-a="dir" data-v="empresa" aria-pressed="${sh.dir==='empresa'}">Empresa → Pessoal</button><button data-a="dir" data-v="pessoal" aria-pressed="${sh.dir==='pessoal'}">Pessoal → Empresa</button></div><p class="hint">Não conta como entrada nem saída.</p>`
  :`<div class="seg">${['pessoal','empresa'].map(x=>`<button data-a="space" data-v="${x}" aria-pressed="${k===x}">${N[x]}</button>`).join('')}</div>`;
 let mid='',ok=v>0;
 if(m==='sai')mid=catRow(k,m)+descHtml();
 if(m==='ent')mid=catHtml(k,'ent')+descHtml();
 if(m==='gua'){mid=s.pr.length?`<p class="hint">Qual projeto?</p><div class="pl">${s.pr.map((p,i)=>`<button class="chip" data-a="pot" data-v="${i}" aria-pressed="${sh.pot===i}"><b>${esc(p.n)}</b><span>${R(p.s)}</span></button>`).join('')}</div>`:'<p class="hint">Este espaço ainda não tem projetos. Crie um na tela Hoje.</p>';ok=v>0&&sh.pot!==null}
 if(m==='conf'){mid=`<p class="hint">No app está ${R(s.conta)}. Digite o valor que aparece no banco.</p>`;ok=sh.cents!==''}
 const KP=`<div class="keys">${[1,2,3,4,5,6,7,8,9,'00',0,'⌫'].map(x=>`<button data-a="key" data-v="${x}">${x}</button>`).join('')}</div>`;
 if(m==='pj'){const p=findPj(sh.pid);if(!p)return '';const f=p.meta-p.s,pc=Math.min(100,Math.max(0,Math.round(p.s/p.meta*100))),mv=st.tx.filter(x=>x.pid===p.id).slice(0,8);
  return `<div style="--acc:${acc}"><div class="sh-top"><b>${esc(p.n)}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div><p class="hint">${N[p.k]} · prazo ${mes(p.prazo)}</p>
  <div class="amt" style="color:var(--gua)">${R(p.s)}</div><p class="hint" style="text-align:center"><b class="pcn">${pc}%</b> de ${R(p.meta)}</p><div class="bar"><i style="width:${pc}%"></i></div>
  <p class="sug" style="text-align:center">${f<=0?'Meta batida. 🎉':`Guarde ${R(Math.ceil(f/ml(p)))} por mês até ${mes(p.prazo)}.`}</p>
  <div class="seg" style="margin-top:12px"><button data-a="pjgua" data-v="${p.id}">Guardar</button><button data-a="pjret" data-v="${p.id}">Retirar</button></div>
  <div class="seg"><button data-a="pjedit" data-v="${p.id}">Editar</button><button data-a="pjdel" data-v="${p.id}">${sh.pdel===p.id?'Toque de novo para excluir':'Excluir projeto'}</button></div>
  <p class="hint" style="margin-top:6px">Movimentações</p>${mv.length?mv.map(x=>row(x,true)).join(''):'<p class="note">Nada ainda.</p>'}</div>`}
 if(m==='ret'){const p=findPj(sh.pid);if(!p)return '';
  return `<div style="--acc:${acc}"><div class="sh-top"><b>Retirar de ${esc(p.n)}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div><p class="hint">Guardado agora: ${R(p.s)}</p><div class="amt">${R(v)}</div>
  <div class="seg"><button data-a="rg" data-v="0" aria-pressed="${!sh.rg}">Voltar ao saldo livre</button><button data-a="rg" data-v="1" aria-pressed="${!!sh.rg}">Gastei esse valor</button></div>
  <p class="hint">${sh.rg?'O valor sai do projeto e é lançado como saída (categoria '+esc(p.n)+').':'O valor sai do projeto e volta a ficar livre na conta.'}</p>${dateHtml()}${KP}<button class="save" data-a="retsave" ${v>0&&v<=p.s?'':'disabled'}>Retirar</button></div>`}
 if(m==='cats')return `<div style="--acc:${acc}"><div class="sh-top"><b>Categorias de ${sh.ckind==='sai'?'saída':'entrada'} · ${N[sh.ck]}</b><button class="x-btn" data-a="catsback" aria-label="Voltar sem salvar">✕</button></div>
  <p class="hint">'Aqui você edita todas: pode tirar, renomear e adicionar. Lançamentos antigos mantêm a categoria que tinham.'</p>
  ${sh.cl.map((c,i)=>`<div class="crow"><input class="f" id="cl${i}" maxlength="40" value="${cleanCat(c)}" aria-label="Nome da categoria"><button class="cx" data-a="catrm" data-v="${i}" aria-label="Remover categoria">✕</button></div>`).join('')}
  <div class="crow"><input class="f" id="cln" maxlength="40" placeholder="Nova categoria"><button class="cx" data-a="catadd" aria-label="Adicionar categoria" style="color:var(--acc)">＋</button></div>
  <button class="save" data-a="catsave">Salvar categorias</button></div>`;
 if(m==='tedit'){const x=st.tx.find(t=>t.id===sh.tid);if(!x)return '';const cat=x.kind==='sai'||x.kind==='ent',aj=x.kind==='aj';
  const lab={sai:'Saída',ent:'Entrada',gua:'Guardado',tr:'Transferência',aj:'Ajuste de saldo',ret:'Retirada de projeto'}[x.kind];
  return `<div style="--acc:${acc}"><div class="sh-top"><b>${lab}${x.cid?' (conta paga)':''}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div><p class="hint">${esc(cardName(x.t))} · ${N[x.k]} · ${dl(x.d)}</p>
  ${cat&&!x.cid?seg:''}${aj?`<div class="amt">${R(x.v)}</div><p class="hint" style="text-align:center">Ajustes vêm de “Conferir saldo”. Para corrigir, exclua e confira o saldo de novo.</p>`:`<div class="amt">${R(v)}</div>${cat?((x.cid?`<p class="hint">Categoria e descrição valem só para este pagamento.</p>`:'')+(x.kind==='ent'?catHtml(sh.k,'ent'):catRow(sh.k,x.kind))+descHtml()):''}${dateHtml()}${KP}<button class="save" data-a="tsave" ${v>0?'':'disabled'}>Salvar alterações</button>`}
  <button class="link" data-a="tdel" style="display:block;margin:12px auto 0;color:var(--gua)">Excluir lançamento</button></div>`}
 if(m==='cta'){const c=st.ct.find(x=>x.id===sh.cid);if(!c)return '';const b=bills(sh.ym,[c.k]).find(x=>x.c.id===c.id),pg=b&&b.pago;
  return `<div style="--acc:${acc}"><div class="sh-top"><b>${esc(cardName(c.n))}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div><p class="hint">${c.desc?esc(c.desc)+' · ':''}${N[c.k]} · dia ${c.dia}${b&&b.pc?' · parcela '+b.pc:''}</p>
  ${pg?`<div class="amt">${R(pg.v)}</div><p class="hint" style="text-align:center">Pago</p><button class="save" data-a="unpay" data-v="${c.id}">Desmarcar pagamento</button>`:`<div class="amt">${R(v)}</div>${KP}<button class="save" data-a="payv" ${v>0?'':'disabled'}>Pagar ${R(v)}</button>`}
  <div class="seg" style="margin-top:10px"><button data-a="cedit" data-v="${c.id}">Editar conta</button><button data-a="cdel" data-v="${c.id}">${sh.del?'Toque de novo para excluir':'Excluir conta'}</button></div></div>`}
 if(m==='cnew'){const f=sh.cf||{};return `<div style="--acc:${acc}"><div class="sh-top"><b>${sh.edit?'Editar conta':'Nova conta'}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div>${seg}
  <p class="hint">Nome</p><input class="f" id="cn" value="${esc(f.n||'')}" placeholder="Ex.: Aluguel, internet, cartão">
  ${sh.rec==='mensal'&&!sh.edit?`<div class="chips">${quick(sh.k).map(q=>`<button class="chip" data-a="cq" data-v="${q}">${q}</button>`).join('')}</div>`:''}
  <p class="hint">Descrição (opcional)</p><input class="f" id="cdsc" maxlength="80" value="${esc(f.ds||'')}" placeholder="Ex.: power bank, freio, mensalidade">
  <p class="hint">Valor (R$)</p><input class="f" id="cv" inputmode="decimal" value="${f.v||''}" placeholder="0,00">
  <p class="hint">Dia do vencimento</p><input class="f" id="cd" inputmode="numeric" value="${f.dia||''}" placeholder="1 a 31">
  <p class="hint">Tipo de conta</p><div class="seg">${[['mensal','Fixa'],['unica','Temporária'],['parcelada','Parcelada']].map(([r,l])=>`<button data-a="crec" data-v="${r}" aria-pressed="${sh.rec===r}">${l}</button>`).join('')}</div>
  <p class="hint">${{mensal:'Fixa: aparece todo mês, como aluguel, luz, água e internet.',unica:'Temporária: vale só neste mês, como um gasto único.',parcelada:'Parcelada: termina sozinha na última parcela.'}[sh.rec]}</p>
  ${sh.rec==='parcelada'?`<p class="hint">Parcela deste mês e total de parcelas</p><div class="seg"><input class="f" id="cpa" inputmode="numeric" placeholder="Deste mês (ex.: 5)" value="${f.pa||''}"><input class="f" id="cpt" inputmode="numeric" placeholder="Total (ex.: 10)" value="${f.pt||''}"></div><p class="hint">As parcelas anteriores ficam de fora: o app acompanha a partir deste mês até a última.</p>`:''}
  <button class="save" data-a="csave">Salvar conta</button></div>`}
 if(m==='proj')return `<div style="--acc:${acc}"><div class="sh-top"><b>${T}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div>${sh.pedit?'':seg}
  <p class="hint">Nome</p><input class="f" id="pn" value="${esc(sh.pf?sh.pf.n:'')}" placeholder="Ex.: Moto, viagem, equipamento">
  <p class="hint">Quanto precisa juntar (R$)</p><input class="f" id="pm" inputmode="decimal" value="${sh.pf?sh.pf.v:''}" placeholder="9000,00">
  <p class="hint">Até quando</p><input class="f" id="pp" type="month" value="${sh.pf?sh.pf.p:mk(6)}">
  <button class="save" data-a="saveproj">${sh.pedit?'Salvar alterações':'Criar projeto'}</button></div>`;
 return `<div style="--acc:${acc}"><div class="sh-top"><b>${T}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div>${seg}
 <div class="amt">${R(v)}</div>${mid}${['sai','ent','gua','tr'].includes(m)?dateHtml():''}
 <div class="keys">${[1,2,3,4,5,6,7,8,9,'00',0,'⌫'].map(x=>`<button data-a="key" data-v="${x}">${x}</button>`).join('')}</div>
 <button class="save" data-a="save" ${ok?'':'disabled'}>Salvar</button></div>`}
const paint=()=>document.getElementById('sheet').innerHTML=sheet();
let sy=0,ovOn=false;const FB={classList:{add(){},remove(){},contains:()=>false},style:{}},bd=()=>document.body||FB;
const openOv=()=>{if(!bd().classList.contains('lock')){sy=window.scrollY||0;bd().style.top=-sy+'px';bd().classList.add('lock')}ovOn=true;document.getElementById('ov').classList.add('on')};
const close=()=>{ovOn=false;document.getElementById('ov').classList.remove('on');bd().classList.remove('lock');bd().style.top='';window.scrollTo(0,sy)};
let undo=null,tt;
function toast(msg,fn){const t=document.getElementById('toast');t.innerHTML=`<span>${esc(msg)}</span>${fn?'<button data-a="undo">Desfazer</button>':''}`;t.classList.add('on');undo=fn;clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),5000)}
function save(){const v=parseInt(sh.cents||'0',10),m=sh.mode,k=sh.k,s=S[k],ds=esc(sh.ds||'').trim().slice(0,80);let msg,id;
 if(m==='sai'){learn(k,'sai');id=addTx({kind:'sai',k,v,t:catSel(k,'sai')||'Saída',d:dkOf(sh.dt),...(ds?{desc:ds}:{})});msg='Saída de '+R(v)+' salva'}
 if(m==='ent'){learn(k,'ent');const origem=catSel(k,'ent')||'Entrada';id=addTx({kind:'ent',k,v,t:origem,d:dkOf(sh.dt),...(ds?{desc:ds}:{})});
  msg='Entrada de '+R(v)+' salva'}
 if(m==='gua'){const p=s.pr[sh.pot];id=addTx({kind:'gua',k,v,t:p.n,pid:p.id,d:dkOf(sh.dt)});msg=R(v)+' guardados em '+p.n}
 if(m==='tr'){const f=sh.dir,to=f==='empresa'?'pessoal':'empresa';id=addTx({kind:'tr',k:f,v,t:'Para '+N[to],d:dkOf(sh.dt)});msg=R(v)+' transferidos para '+N[to]}
 if(m==='conf'){const d=v-s.conta;id=addTx({kind:'aj',k,v:d,t:'Ajuste de saldo'});msg='Saldo conferido. Diferença: '+R(d)}
 if(m!=='tr')st.lastK=k;close();toast(msg,()=>delTx(id))}
function saveProj(){const n=document.getElementById('pn').value.trim();let a=document.getElementById('pm').value.trim();const p=document.getElementById('pp').value;
 if(a.includes(','))a=a.replace(/\./g,'').replace(',','.');const meta=Math.round(parseFloat(a)*100);
 if(!n||isNaN(meta)||meta<=0||!p){toast('Preencha nome, valor e prazo.');return}
 const nn=n.replace(/[<>"&]/g,'').slice(0,80);if(sh.pedit){const old=st.pj.find(x=>x.id===sh.pedit);if(old)updPj({...old,n:nn,meta,prazo:p});close();toast('Projeto atualizado');return}addPj({n:nn,meta,prazo:p,k:sh.k});close();toast('Projeto criado em '+N[sh.k])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,v=b.dataset.v,cc=e.target.closest('[data-col]'),ck=cc&&cc.dataset&&cc.dataset.col;
 if(a==='tab'){st.tab=v;V()}
 if(a==='view'){if(ck)st.tab=ck;st.v=v;V();scrollTo(0,0)}
 if(a==='open'){Object.assign(sh,{mode:v,cents:'',cat:null,pot:null,cc:'',ds:'',catOpen:false,dt:iso(),pedit:null,pf:null,dir:'empresa',k:ck||(st.tab==='tudo'?(st.lastK||'pessoal'):st.tab)});openOv();paint()}
 if(a==='close')close();
 if(a==='space'){capCf();sh.k=v;sh.cat=null;sh.pot=null;sh.catOpen=false;paint()}
 if(a==='dir'){sh.dir=v;paint()}
 if(a==='cat'){sh.cat=sh.cat===v?null:v;sh.cc='';sh.catOpen=false;paint()}
 if(a==='pot'){sh.pot=+v;paint()}
 if(a==='key')press(v);
 if(a==='save')save();
 if(a==='saveproj')saveProj();
 if(a==='cm'){st.cm+=+v;V()}
 if(a==='pay'){const c=st.ct.find(x=>x.id===v);if(c){const ym=mk(st.cm),b=bills(ym,[c.k]).find(x=>x.c.id===c.id);if(b&&b.pago){delTx(b.pago.id);toast(c.n+': pagamento desfeito')}else payBill(c.id,ym,c.v)}}
 if(a==='copen'){openOv();if(v){const c=st.ct.find(x=>x.id===v);Object.assign(sh,{mode:'cta',cid:v,ym:mk(st.cm),k:c.k,cents:String(c.v),del:false})}
  else Object.assign(sh,{mode:'cnew',edit:null,cf:{},rec:'mensal',k:ck||(st.tab==='tudo'?(st.lastK||'pessoal'):st.tab)});paint()}
 if(a==='payv'){payBill(sh.cid,sh.ym,parseInt(sh.cents||'0',10));close()}
 if(a==='unpay'){const c=st.ct.find(x=>x.id===v),b=c&&bills(sh.ym,[c.k]).find(x=>x.c.id===c.id);if(b&&b.pago)delTx(b.pago.id);close()}
 if(a==='cedit'){const c=st.ct.find(x=>x.id===v),pa=c.rec==='parcelada'?Math.min(c.par,Math.max(1,mdiff(c.ini,mk(st.cm))+1)):'';
  Object.assign(sh,{mode:'cnew',edit:c.id,rec:c.rec,k:c.k,cf:{n:c.n,v:(c.v/100).toFixed(2).replace('.',','),dia:c.dia,pa:pa,pt:c.par||'',ds:c.desc||''}});paint()}
 if(a==='cdel'){if(sh.del){delCt(v);close()}else{sh.del=true;paint()}}
 if(a==='crec'){capCf();sh.rec=v;paint()}
 if(a==='csave')saveConta();
 if(a==='import')document.getElementById('imp').click();
 if(a==='tedit'){const x=st.tx.find(t=>t.id===v);if(!x)return;Object.assign(sh,{mode:'tedit',tid:v,k:x.k,cents:String(Math.abs(x.v)),cat:x.cat||(x.cid?catOf(x,st.ct.find(y=>y.id===x.cid)):(x.t==='Saída'||x.t==='Entrada')?null:x.t),cc:'',nm:x.cid&&x.cat&&norm(x.t)===norm(x.cat)?'':x.t,ds:x.desc!==undefined?x.desc:((st.ct.find(y=>y.id===x.cid)||{}).desc||''),catOpen:false,dt:isoOf(x.d)});openOv();paint()}
 if(a==='tsave'){const x=st.tx.find(t=>t.id===sh.tid),v2=parseInt(sh.cents||'0',10);if(x&&v2>0){const n={...x,v:v2,d:dkOf(sh.dt)||x.d};if(x.kind==='sai'||x.kind==='ent'){learn(sh.k,x.kind);const ds=esc(sh.ds||'').trim().slice(0,80);if(ds)n.desc=ds;else delete n.desc;
  if(x.cid){n.cat=catSel(sh.k,x.kind)||catOf(x,st.ct.find(y=>y.id===x.cid));n.t=n.cat;}
  else{n.t=catSel(sh.k,x.kind)||(x.kind==='sai'?'Saída':'Entrada');delete n.cat;n.k=sh.k}}updTx(n);close();toast('Lançamento atualizado')}}
 if(a==='tdel'){const x=st.tx.find(t=>t.id===sh.tid);if(x){delTx(x.id);close();toast('Lançamento excluído',()=>{st.tx.push(x);st.tx.sort(cmp);after();cloud(c=>c.put('tx',x))})}}
 if(a==='catedit'){sh.back=sh.mode;sh.ck=sh.k;sh.ckind=sh.mode==='catpick'?sh.pkind:sh.mode==='tedit'?(st.tx.find(t=>t.id===sh.tid)||{}).kind:sh.mode;sh.cl=[...cats(sh.ck,sh.ckind)];sh.mode='cats';paint()}
 if(a==='catrm'){capCl();sh.cl.splice(+v,1);paint()}
 if(a==='catadd'){capCl();const e=document.getElementById('cln'),n=cleanCat(e&&e.value);if(n&&!sh.cl.includes(n))sh.cl.push(n);paint()}
 if(a==='catsave'){capCl();const e=document.getElementById('cln'),n=cleanCat(e&&e.value);if(n)sh.cl.push(n);saveCats()}
 if(a==='catsback'){sh.mode=sh.back;sh.catOpen=true;paint()}
 if(a==='refresh'){toast('Atualizando…');const un=navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(r=>Promise.all(r.map(x=>x.unregister()))):Promise.resolve();
  un.then(()=>window.caches?caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))):0).then(()=>location.reload())}
 if(a==='dt'){sh.dt=iso(+v);paint()}
 if(a==='pjopen'){const p=findPj(v);if(p){Object.assign(sh,{mode:'pj',pid:v,k:p.k,pdel:null});openOv();paint()}}
 if(a==='pjgua'){const p=findPj(v);if(p){Object.assign(sh,{mode:'gua',k:p.k,cents:'',pot:S[p.k].pr.findIndex(x=>x.id===v),cat:null,cc:'',dt:iso()});paint()}}
 if(a==='pjret'){const p=findPj(v);if(p){Object.assign(sh,{mode:'ret',pid:v,k:p.k,cents:'',rg:false,dt:iso()});paint()}}
 if(a==='rg'){sh.rg=v==='1';paint()}
 if(a==='retsave')saveRet();
 if(a==='pjedit'){const p=st.pj.find(x=>x.id===v);if(p){Object.assign(sh,{mode:'proj',pedit:v,k:p.k,pf:{n:p.n,v:(p.meta/100).toFixed(2).replace('.',','),p:p.prazo}});paint()}}
 if(a==='pjdel'){if(sh.pdel===v){const p=st.pj.find(x=>x.id===v);delPj(v);close();toast('Projeto excluído. O dinheiro reservado voltou ao saldo livre.',()=>{st.pj.push(p);st.pj.sort((x,y)=>x.ts-y.ts);after();cloud(c=>c.put('projetos',p))})}else{sh.pdel=v;paint()}}
 if(a==='catpick'){sh.pkind=v;sh.catOpen=!sh.catOpen;paint()}
 if(a==='pickback'){sh.catOpen=false;paint()}
 if(a==='cq'){capCf();sh.cf.n=v;paint()}
 if(a==='hfil'){st.hf=v;V()}
 if(a==='hm'){st.hm=Math.min(0,st.hm+ +v);V()}
 if(a==='gv'){st.gv=v;V()}
 if(a==='auth')authDo(v);
 if(a==='logout'&&window.Cloud)window.Cloud.signOut();
 if(a==='priv'){sh.mode='priv';openOv();paint()}
 if(a==='modo'){try{localStorage.setItem('cofre-duplo:modo',v)}catch(_){}if(v!=='ambos')st.tab=v;V()}
 if(a==='onb'){sh.mode='onb';sh.onb=0;openOv();paint()}
 if(a==='onbnext'){if((sh.onb||0)>=3){try{localStorage.setItem('cofre-duplo:onb','1')}catch(_){}close()}else{sh.onb=(sh.onb||0)+1;paint()}}
 if(a==='onbok'){try{localStorage.setItem('cofre-duplo:onb','1')}catch(_){}close()}
 if(a==='delacc'){if(!st.da){st.da=true;V();return}st.da=false;
  if(window.Cloud&&window.Cloud.deleteAccount)window.Cloud.deleteAccount().then(()=>toast('Conta excluída. Obrigado por usar o Cofre Duplo.')).catch(()=>toast('Por segurança, saia e entre de novo na conta, depois exclua.'))}
 if(a==='csv'){const ym=ymOf(st.hm),xe=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const doMes=st.tx.filter(x=>Math.floor(x.d/100)===ym).sort((a,b)=>a.d-b.d);
  const linhaTx=x=>{const c=x.cid?st.ct.find(y=>y.id===x.cid):null;
   return [String(x.d).slice(6,8)+'/'+String(x.d).slice(4,6)+'/'+String(x.d).slice(0,4),{ent:'Entrada',sai:'Saida',tr:'Transferencia',gua:'Guardado',ret:'Retirado',aj:'Ajuste'}[x.kind]||x.kind,x.cid?catOf(x,c):x.t,x.desc||'',x.v/100]};
  const tot=(k,kind)=>doMes.filter(x=>x.k===k&&x.kind===kind).reduce((a,x)=>a+x.v,0)/100;
  const abas=[['Pessoal',[['Data','Tipo','Categoria','Descricao','Valor'],...doMes.filter(x=>x.k==='pessoal').map(linhaTx)]],
   ['Empresa',[['Data','Tipo','Categoria','Descricao','Valor'],...doMes.filter(x=>x.k==='empresa').map(linhaTx)]],
   ['Resumo',(()=>{const porCat=kind=>{const m={};doMes.filter(x=>x.kind===kind).forEach(x=>{const c=x.cid?st.ct.find(y=>y.id===x.cid):null,n=kind==='sai'&&x.cid?catOf(x,c):x.t,k=Object.keys(m).find(q=>norm(q)===norm(n))||n;m[k]=(m[k]||0)+x.v/100});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
    return [['Fechamento do mes - Pessoal x Empresa'],['','Pessoal','Empresa','Total'],
     ['Entrou',tot('pessoal','ent'),tot('empresa','ent'),tot('pessoal','ent')+tot('empresa','ent')],
     ['Saiu',tot('pessoal','sai'),tot('empresa','sai'),tot('pessoal','sai')+tot('empresa','sai')],
     [],['Entradas por categoria - Pessoal + Empresa'],...porCat('ent'),
     [],['Saidas por categoria - Pessoal + Empresa'],...porCat('sai')]})()]];
  const col=n=>{let s='';n++;while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s};
  const sheet=rows=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+
   rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>typeof v==='number'?'<c r="'+col(j)+(i+1)+'"><v>'+v+'</v></c>':'<c r="'+col(j)+(i+1)+'" t="inlineStr"><is><t>'+xe(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';
  const files=[['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+abas.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
   ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
   ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+abas.map(([n],i)=>'<sheet name="'+xe(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'],
   ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+abas.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>'],
   ...abas.map(([,rows],i)=>['xl/worksheets/sheet'+(i+1)+'.xml',sheet(rows)])];
  const enc=new TextEncoder(),crcT=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;crcT[n]=c>>>0}
  const crc=b=>{let c=0xFFFFFFFF;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
  const partes=[],central=[];let off=0;
  for(const [nome,conteudo] of files){const nb=enc.encode(nome),db=enc.encode(conteudo),cr=crc(db);
   const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);
   h.setUint32(14,cr,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
   partes.push(new Uint8Array(h.buffer),nb,db);
   const cd=new DataView(new ArrayBuffer(46));cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(8,0x0800,true);
   cd.setUint32(16,cr,true);cd.setUint32(20,db.length,true);cd.setUint32(24,db.length,true);cd.setUint16(28,nb.length,true);cd.setUint32(42,off,true);
   central.push(new Uint8Array(cd.buffer),nb);off+=30+nb.length+db.length}
  const tamCentral=central.reduce((a,p)=>a+p.length,0);
  const fim=new DataView(new ArrayBuffer(22));fim.setUint32(0,0x06054b50,true);fim.setUint16(8,files.length,true);fim.setUint16(10,files.length,true);
  fim.setUint32(12,tamCentral,true);fim.setUint32(16,off,true);
  const bl=new Blob([...partes,...central,new Uint8Array(fim.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const u=URL.createObjectURL(bl),l=document.createElement('a');
  l.href=u;l.download='cofre-duplo-'+ym+'.xlsx';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
  toast('Planilha do mês baixada (Pessoal, Empresa e Resumo)')}
 if(a==='export'){const bl=new Blob([JSON.stringify({app:'cofre-duplo',ver:VER,quando:new Date().toISOString(),tx:st.tx,pj:st.pj,ct:st.ct,cats:st.cats},null,1)],{type:'application/json'}),u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download='cofre-duplo-backup-'+now.toISOString().slice(0,10)+'.json';l.click();URL.revokeObjectURL(u);toast('Backup completo exportado (com categorias)')}
 if(a==='restore'){if(st.rr){st.rr=false;const e=document.getElementById('rst');if(e)e.click()}else{st.rr=true;V()}}
 if(a==='syncretry'&&window.Cloud&&window.Cloud.retry)window.Cloud.retry()
 if(a==='reset'){if(st.cr){st.tx.forEach(x=>cloud(c=>c.del('tx',x.id)));st.pj.forEach(p=>cloud(c=>c.del('projetos',p.id)));st.ct.forEach(c=>cloud(x=>x.del('contas',c.id)));Object.keys(st.cats).forEach(id=>cloud(c=>c.del('cats',id)));st.tx=[];st.pj=[];st.ct=[];st.cats={};st.cr=false;after();toast('Tudo apagado, inclusive as categorias')}else{st.cr=true;V()}}
 if(a==='undo'&&undo){undo();undo=null;document.getElementById('toast').classList.remove('on')}});
function press(v){sh.cents=v==='⌫'?sh.cents.slice(0,-1):((sh.cents+v).length<=9?String(parseInt((sh.cents+v)||'0',10)):sh.cents);if(sh.cents==='0'&&sh.mode!=='conf')sh.cents='';paint()}
const KM=['sai','ent','gua','tr','conf','ret','tedit','cta'];
document.addEventListener('keydown',e=>{if(!ovOn||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){e.preventDefault();if(sh.catOpen){sh.catOpen=false;paint()}else if(sh.mode==='cats'){sh.mode=sh.back;sh.catOpen=true;paint()}else close();return}
 const tg=e.target&&e.target.tagName,inp=tg==='INPUT'||tg==='TEXTAREA';
 if(e.key==='Enter'){if(tg==='BUTTON'||sh.mode==='cats')return;const b=document.querySelector&&document.querySelector('#sheet .save');if(b&&!b.disabled){e.preventDefault();b.click()}return}
 if(inp||!KM.includes(sh.mode))return;
 if(/^[0-9]$/.test(e.key)){e.preventDefault();press(e.key)}else if(e.key==='Backspace'){e.preventDefault();press('⌫')}});
document.addEventListener('input',e=>{if(e.target){if(e.target.id==='cc')sh.cc=e.target.value;if(e.target.id==='txdesc')sh.ds=e.target.value;if(e.target.id==='dti')sh.dt=e.target.value;
 if(e.target.id==='hq'){st.hq=e.target.value;V();const e2=document.getElementById('hq');if(e2&&e2.focus){e2.focus();try{e2.setSelectionRange(e2.value.length,e2.value.length)}catch(_){}}}}});
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.gk)st.gopen[d.dataset.gk]=d.open},true);
function restaurar(txt){let d;try{d=JSON.parse(txt)}catch(_){toast('Arquivo de backup inválido.');return}
 if(!d||!Array.isArray(d.tx)||!Array.isArray(d.pj)||!Array.isArray(d.ct)){toast('Arquivo de backup inválido.');return}
 const old={tx:st.tx,pj:st.pj,ct:st.ct,cats:Object.keys(st.cats)};
 st.tx=d.tx;st.pj=d.pj;st.ct=d.ct;st.cats=d.cats&&typeof d.cats==='object'?d.cats:{};
 const ids=a=>new Set(a.map(x=>x.id));
 old.tx.filter(x=>!ids(st.tx).has(x.id)).forEach(x=>cloud(c=>c.del('tx',x.id)));
 old.pj.filter(x=>!ids(st.pj).has(x.id)).forEach(x=>cloud(c=>c.del('projetos',x.id)));
 old.ct.filter(x=>!ids(st.ct).has(x.id)).forEach(x=>cloud(c=>c.del('contas',x.id)));
 old.cats.filter(id=>!(id in st.cats)).forEach(id=>cloud(c=>c.del('cats',id)));
 st.tx.forEach(x=>cloud(c=>c.put('tx',x)));st.pj.forEach(x=>cloud(c=>c.put('projetos',x)));st.ct.forEach(x=>cloud(c=>c.put('contas',x)));
 Object.entries(st.cats).forEach(([id,list])=>{const[k,kind]=id.split('-');cloud(c=>c.put('cats',{id,k,kind,list,ts:Date.now()}))});
 st.tx.sort(cmp);after();toast('Backup restaurado: '+st.tx.length+' lançamentos, '+st.ct.length+' contas e categorias')}
const rst=document.getElementById('rst');if(rst&&rst.addEventListener)rst.addEventListener('change',()=>{const f=rst.files&&rst.files[0];if(f)f.text().then(restaurar);rst.value=''});
const imp=document.getElementById('imp');if(imp&&imp.addEventListener)imp.addEventListener('change',()=>{const f=imp.files&&imp.files[0];if(f)f.text().then(importar);imp.value=''});
window.addEventListener('online',V);window.addEventListener('offline',V);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(wide())st.tab='tudo';
try{window.matchMedia('(min-width:960px)').addEventListener('change',()=>V())}catch(_){}
V();
