const R=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const now=new Date(),D=now.getDate(),N={pessoal:'Pessoal',empresa:'Empresa'};
const mk=n=>{const d=new Date(now.getFullYear(),now.getMonth()+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mes=p=>{const[y,m]=p.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'short',year:'numeric'})};
const ml=p=>{const[y,m]=p.prazo.split('-').map(Number);return Math.max(1,(y-now.getFullYear())*12+(m-1-now.getMonth()))};
const S={
 pessoal:{conta:520000,sai:['Mercado','Casa','Transporte','Lazer','Saúde','Outros'],ent:['Salário','Freela','Outros'],
  pr:[{n:'Reserva de emergência',meta:1200000,s:340000,prazo:mk(12)},{n:'Viagem',meta:300000,s:65000,prazo:mk(6)},{n:'Aposentadoria',meta:5000000,s:820000,prazo:mk(120)}]},
 empresa:{conta:860000,sai:['Fornecedores','Impostos','Marketing','Aluguel','Equipe','Outros'],ent:['Vendas','Serviços','Clientes','Outros'],
  pr:[{n:'Impostos (DAS)',meta:103300,s:51600,prazo:mk(2)},{n:'Equipamento novo',meta:300000,s:40000,prazo:mk(8)}]}};
const st={tab:'pessoal',v:'h',lastK:null,tx:[
 {kind:'sai',k:'pessoal',v:3590,t:'Mercado',d:D-1},{kind:'ent',k:'empresa',v:18500,t:'Vendas',d:D-1},{kind:'sai',k:'empresa',v:5500,t:'Fornecedores',d:D-1},
 {kind:'gua',k:'pessoal',v:10000,t:'Viagem',d:D-2},{kind:'ent',k:'empresa',v:14200,t:'Serviços',d:D-2},{kind:'sai',k:'pessoal',v:8900,t:'Lazer',d:D-2}]};
const KEY='cofre-duplo:v1',DEMO=location.hash==='#demo';
function persist(){if(DEMO)return;try{localStorage.setItem(KEY,JSON.stringify({p:{c:S.pessoal.conta,r:S.pessoal.pr},e:{c:S.empresa.conta,r:S.empresa.pr},tx:st.tx,tab:st.tab}))}catch(_){}}
function load(){if(DEMO)return;let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){}
 if(d){S.pessoal.conta=d.p.c;S.pessoal.pr=d.p.r;S.empresa.conta=d.e.c;S.empresa.pr=d.e.r;st.tx=d.tx;st.tab=d.tab||'pessoal'}
 else{S.pessoal.conta=0;S.pessoal.pr=[];S.empresa.conta=0;S.empresa.pr=[];st.tx=[]}}
load();
const dl=d=>d===D?'hoje':d===D-1?'ontem':d+'/'+(now.getMonth()+1);
const K={sai:['−','x'],ent:['+','e'],gua:['+','g'],tr:['⇄','x']};
const ks=()=>st.tab==='tudo'?['pessoal','empresa']:[st.tab];
const tot=()=>{let c=0,r=0;ks().forEach(k=>{c+=S[k].conta;r+=S[k].pr.reduce((a,p)=>a+p.s,0)});return{c,r,l:c-r}};
function row(x){const sg=x.kind==='aj'?[x.v>=0?'+':'−','x']:K[x.kind],v=x.kind==='aj'?Math.abs(x.v):x.v;
 return `<div class="li"><div class="t">${x.kind==='gua'?'Guardado em '+x.t:x.t}<small>${N[x.k]} · ${dl(x.d)}</small></div><div class="v ${sg[1]}">${sg[0]}${R(v)}</div></div>`}
const tabs=()=>`<div class="tabs" role="group" aria-label="Espaço">${['pessoal','empresa','tudo'].map(x=>`<button data-a="tab" data-v="${x}" aria-pressed="${st.tab===x}">${x==='tudo'?'Tudo':N[x]}</button>`).join('')}</div>`;
const nav=()=>`<nav class="nav">${[['h','Hoje'],['hi','Histórico']].map(x=>`<button data-a="view" data-v="${x[0]}" aria-pressed="${st.v===x[0]}">${x[1]}</button>`).join('')}</nav>`;
function home(){const t=tot(),L=st.tx.filter(x=>st.tab==='tudo'||x.k===st.tab).slice(0,4);
 const pj=ks().flatMap(k=>S[k].pr.map((p,i)=>{const f=p.meta-p.s,pc=Math.min(100,Math.round(p.s/p.meta*100));
  return `<div class="pot"><div class="row"><span>${p.n}${st.tab==='tudo'?`<span class="tag">${N[k]}</span>`:''}</span><span>${R(p.s)}</span></div><small class="note">${pc}% de ${R(p.meta)}</small><div class="bar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div><p class="sug">${f<=0?'Meta batida. 🎉':`Guarde ${R(Math.ceil(f/ml(p)))} por mês até ${mes(p.prazo)}.`}</p></div>`})).join('');
 return `<div class="hero"><p>Saldo livre</p><div class="big">${R(t.l)}</div>
 <p class="note">Na conta ${R(t.c)} · Reservado em projetos ${R(t.r)}</p><button class="link" data-a="open" data-v="conf">Conferir saldo</button>${st.tx.length?'':'<p class="note" style="margin-top:8px">Comece informando o saldo atual em “Conferir saldo”.</p>'}</div>
 <div class="actions"><button class="a-ent" data-a="open" data-v="ent">+ Entrada</button><button class="a-sai" data-a="open" data-v="sai">+ Saída</button><button class="a-gua" data-a="open" data-v="gua">Guardar</button></div>
 <div class="sec"><button class="link" data-a="open" data-v="tr">Transferir entre Pessoal e Empresa</button></div>
 <section class="card"><h2>Projetos<button data-a="open" data-v="proj">+ Novo</button></h2>${pj||'<p class="note" style="padding-top:8px">Nenhum projeto ainda. Crie um para uma compra, viagem ou investimento.</p>'}</section>
 <section class="card"><h2>Últimos lançamentos</h2>${L.length?L.map(row).join(''):'<p class="note" style="padding-top:8px">Nada ainda.</p>'}</section>`}
function hist(){const L=st.tx.filter(x=>st.tab==='tudo'||x.k===st.tab);let e=0,s=0,g=0;L.forEach(x=>{if(x.kind==='ent')e+=x.v;if(x.kind==='sai')s+=x.v;if(x.kind==='gua')g+=x.v});
 const days=[...new Set(L.map(x=>x.d))].sort((a,b)=>b-a);
 const r=(a,b,c)=>`<div class="li"><div class="t">${a}</div><div class="v ${c}">${R(b)}</div></div>`;
 return `<div class="hero"><p>${now.toLocaleDateString('pt-BR',{month:'long'})}</p></div>
 <section class="card"><h2>Resumo do mês</h2>${r('Entrou',e,'e')}${r('Saiu',s,'x')}${r('Guardado em projetos',g,'g')}<p class="note" style="margin-top:8px">No fim do mês, use “Conferir saldo” na tela Hoje para alinhar com o banco.</p></section>
 ${days.map(d=>`<section class="card"><h2>${dl(d)}</h2>${L.filter(x=>x.d===d).map(row).join('')}</section>`).join('')}
 <section class="card"><h2>Seus dados</h2><p class="note" style="margin:6px 0 10px">Ficam salvos só neste aparelho. Faça backup de vez em quando.</p><div class="seg"><button data-a="export">Exportar backup</button><button data-a="reset">${st.cr?'Toque de novo para apagar':'Apagar tudo'}</button></div></section>`}
function V(){if(st.v!=='hi')st.cr=false;document.documentElement.style.setProperty('--acc',st.tab==='empresa'?'var(--emp)':'var(--pes)');
 document.getElementById('app').innerHTML=tabs()+(st.v==='hi'?hist():home())+nav();persist()}
const sh={mode:'sai',k:'pessoal',cents:'',cat:null,pot:null,dir:'empresa'};
function sheet(){const m=sh.mode,k=sh.k,s=S[k],v=parseInt(sh.cents||'0',10);
 const T={ent:'Nova entrada',sai:'Nova saída',gua:'Guardar em um projeto',tr:'Transferir',conf:'Conferir saldo',proj:'Novo projeto'}[m];
 const acc=(m==='tr'?'pessoal':k)==='empresa'?'var(--emp)':'var(--pes)';
 const seg=m==='tr'?`<div class="seg"><button data-a="dir" data-v="empresa" aria-pressed="${sh.dir==='empresa'}">Empresa → Pessoal</button><button data-a="dir" data-v="pessoal" aria-pressed="${sh.dir==='pessoal'}">Pessoal → Empresa</button></div><p class="hint">Não conta como entrada nem saída.</p>`
  :`<div class="seg">${['pessoal','empresa'].map(x=>`<button data-a="space" data-v="${x}" aria-pressed="${k===x}">${N[x]}</button>`).join('')}</div>`;
 let mid='',ok=v>0;
 if(m==='sai'||m==='ent')mid=`<p class="hint">Categoria (opcional)</p><div class="chips">${s[m].map(c=>`<button class="chip" data-a="cat" data-v="${c}" aria-pressed="${sh.cat===c}">${c}</button>`).join('')}</div>`;
 if(m==='gua'){mid=s.pr.length?`<p class="hint">Qual projeto?</p><div class="pl">${s.pr.map((p,i)=>`<button class="chip" data-a="pot" data-v="${i}" aria-pressed="${sh.pot===i}"><b>${p.n}</b><span>${R(p.s)}</span></button>`).join('')}</div>`:'<p class="hint">Este espaço ainda não tem projetos. Crie um na tela Hoje.</p>';ok=v>0&&sh.pot!==null}
 if(m==='conf'){mid=`<p class="hint">No app está ${R(s.conta)}. Digite o valor que aparece no banco.</p>`;ok=sh.cents!==''}
 if(m==='proj')return `<div style="--acc:${acc}"><div class="sh-top"><b>${T}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div>${seg}
  <p class="hint">Nome</p><input class="f" id="pn" placeholder="Ex.: Moto, viagem, equipamento">
  <p class="hint">Quanto precisa juntar (R$)</p><input class="f" id="pm" inputmode="decimal" placeholder="9000,00">
  <p class="hint">Até quando</p><input class="f" id="pp" type="month" value="${mk(6)}" min="${mk(1)}">
  <button class="save" data-a="saveproj">Criar projeto</button></div>`;
 return `<div style="--acc:${acc}"><div class="sh-top"><b>${T}</b><button class="x-btn" data-a="close" aria-label="Fechar">✕</button></div>${seg}
 <div class="amt">${R(v)}</div>${mid}
 <div class="keys">${[1,2,3,4,5,6,7,8,9,'00',0,'⌫'].map(x=>`<button data-a="key" data-v="${x}">${x}</button>`).join('')}</div>
 <button class="save" data-a="save" ${ok?'':'disabled'}>Salvar</button></div>`}
const paint=()=>document.getElementById('sheet').innerHTML=sheet();
const close=()=>document.getElementById('ov').classList.remove('on');
let undo=null,tt;
function toast(msg,fn){const t=document.getElementById('toast');t.innerHTML=`<span>${msg}</span>${fn?'<button data-a="undo">Desfazer</button>':''}`;t.classList.add('on');undo=fn;clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),5000)}
function save(){const v=parseInt(sh.cents||'0',10),m=sh.mode,k=sh.k,s=S[k];let rec,rev,msg;
 if(m==='sai'){s.conta-=v;rec={kind:'sai',k,v,t:sh.cat||'Saída'};rev=()=>{s.conta+=v};msg='Saída de '+R(v)+' salva'}
 if(m==='ent'){s.conta+=v;rec={kind:'ent',k,v,t:sh.cat||'Entrada'};rev=()=>{s.conta-=v};msg='Entrada de '+R(v)+' salva'}
 if(m==='gua'){const p=s.pr[sh.pot];p.s+=v;rec={kind:'gua',k,v,t:p.n};rev=()=>{p.s-=v};msg=R(v)+' guardados em '+p.n}
 if(m==='tr'){const f=sh.dir,to=f==='empresa'?'pessoal':'empresa';S[f].conta-=v;S[to].conta+=v;rec={kind:'tr',k:f,v,t:'Para '+N[to]};rev=()=>{S[f].conta+=v;S[to].conta-=v};msg=R(v)+' transferidos para '+N[to]}
 if(m==='conf'){const d=v-s.conta;s.conta=v;rec={kind:'aj',k,v:d,t:'Ajuste de saldo'};rev=()=>{s.conta-=d};msg='Saldo conferido. Diferença: '+R(d)}
 rec.d=D;st.tx.unshift(rec);if(m!=='tr')st.lastK=k;close();V();toast(msg,()=>{st.tx.shift();rev();V()})}
function saveProj(){const n=document.getElementById('pn').value.trim();let a=document.getElementById('pm').value.trim();const p=document.getElementById('pp').value;
 if(a.includes(','))a=a.replace(/\./g,'').replace(',','.');const meta=Math.round(parseFloat(a)*100);
 if(!n||isNaN(meta)||meta<=0||!p){toast('Preencha nome, valor e prazo.');return}
 S[sh.k].pr.push({n,meta,s:0,prazo:p});close();V();toast('Projeto criado em '+N[sh.k])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target.id==='ov')close();return}
 const a=b.dataset.a,v=b.dataset.v;
 if(a==='tab'){st.tab=v;V()}
 if(a==='view'){st.v=v;V();scrollTo(0,0)}
 if(a==='open'){Object.assign(sh,{mode:v,cents:'',cat:null,pot:null,dir:'empresa',k:st.tab==='tudo'?(st.lastK||'pessoal'):st.tab});document.getElementById('ov').classList.add('on');paint()}
 if(a==='close')close();
 if(a==='space'){sh.k=v;sh.cat=null;sh.pot=null;paint()}
 if(a==='dir'){sh.dir=v;paint()}
 if(a==='cat'){sh.cat=sh.cat===v?null:v;paint()}
 if(a==='pot'){sh.pot=+v;paint()}
 if(a==='key'){sh.cents=v==='⌫'?sh.cents.slice(0,-1):((sh.cents+v).length<=9?String(parseInt((sh.cents+v)||'0',10)):sh.cents);if(sh.cents==='0'&&sh.mode!=='conf')sh.cents='';paint()}
 if(a==='save')save();
 if(a==='saveproj')saveProj();
 if(a==='export'){const b=new Blob([localStorage.getItem(KEY)||'{}'],{type:'application/json'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='cofre-duplo-backup-'+now.toISOString().slice(0,10)+'.json';l.click();URL.revokeObjectURL(u)}
 if(a==='reset'){if(st.cr){try{localStorage.removeItem(KEY)}catch(_){}location.reload()}else{st.cr=true;V()}}
 if(a==='undo'&&undo){undo();undo=null;document.getElementById('toast').classList.remove('on')}});
V();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
