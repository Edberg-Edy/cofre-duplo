import {execFileSync} from 'node:child_process';
let ok=true;
for(const f of ['app.js','sw.js','sync.mjs','firebase-config.mjs']){try{execFileSync(process.execPath,['--check',f],{stdio:'pipe'});console.log('ok  ',f)}catch(e){ok=false;console.error('ERRO',f,String(e.stderr||e))}}
process.exit(ok?0:1);
