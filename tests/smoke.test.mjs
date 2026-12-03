import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),ex=f=>fs.existsSync(new URL('../'+f,import.meta.url));
const ARQ=['index.html','styles.css','app.js','sync.mjs','firebase-config.mjs','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','firestore.rules'];
test('index.html referencia os arquivos do app',()=>{const h=r('index.html');for(const f of ['styles.css','app.js','sync.mjs','manifest.webmanifest','icon.svg'])assert.ok(h.includes(f),f)});
test('arquivos existem',()=>{for(const f of ARQ)assert.ok(ex(f),f)});
test('service worker lista os arquivos do app',()=>{const s=r('sw.js');for(const f of ['index.html','app.js','sync.mjs','firebase-config.mjs'])assert.ok(s.includes(f),f)});
test('manifest é JSON válido',()=>{assert.equal(JSON.parse(r('manifest.webmanifest')).short_name,'Cofre Duplo')});
test('regras do Firestore protegem por dono',()=>{const s=r('firestore.rules');assert.ok(s.includes('request.auth.uid == uid'));assert.ok(!s.includes('if true'))});
