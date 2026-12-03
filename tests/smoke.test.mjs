import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('index.html referencia os arquivos do app',()=>{const h=r('index.html');for(const f of ['styles.css','app.js','manifest.webmanifest','icon.svg'])assert.ok(h.includes(f),f)});
test('arquivos do cache do service worker existem',()=>{for(const f of ['index.html','styles.css','app.js','manifest.webmanifest','icon.svg'])assert.ok(fs.existsSync(new URL('../'+f,import.meta.url)),f)});
test('manifest é JSON válido',()=>{assert.equal(JSON.parse(r('manifest.webmanifest')).short_name,'Cofre Duplo')});
