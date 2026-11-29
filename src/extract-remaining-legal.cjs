"use strict";
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const file = rel => path.join(__dirname, rel);
const read = rel => fs.readFileSync(file(rel), 'utf8');
const pages = ['cookies','refunds'];
for (const rel of ['terms.markup.html','privacy.markup.html','terms.shell.json','privacy.shell.json','_includes/fragments/html/legal-layout.html','_includes/fragments/css/legal.css','_includes/fragments/js/legal.js']) read(rel);
const outputs = {};
for (const page of pages) {
  const markup = read(`${page}.markup.source.html`);
  const shell = JSON.parse(read(`${page}.shell.source.json`));
  for (const key of ['title','description','effective','updated','status']) assert.ok(typeof shell[key] === 'string' && shell[key].trim(), `Missing ${key}`);
  const toc = markup.match(/<ol\b[\s\S]*?<\/ol>/g) || [];
  const article = markup.match(/<article\b[\s\S]*?<\/article>/g) || [];
  assert.equal(toc.length,1); assert.equal(article.length,1);
  const links = [...toc[0].matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  const ids = [...article[0].matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(ids.length && new Set(ids).size === ids.length); assert.deepEqual(links,ids);
  outputs[`${page}.markup.html`] = markup;
  outputs[`${page}.shell.json`] = JSON.stringify(shell,null,2)+'\n';
  read(`${page}.11ty.js`);
}
const constructor = 'construct-legal.cjs';
const before = read(constructor);
const guard = /if\s*\(\s*!\s*\[\s*(['"])terms\1\s*,\s*(['"])privacy\2\s*,?\s*\]\s*\.includes\(\s*page\s*\)\s*\)/g;
const installed = /if\s*\(\s*!\s*\[\s*(['"])terms\1\s*,\s*(['"])privacy\2\s*,\s*(['"])cookies\3\s*,\s*(['"])refunds\4\s*,?\s*\]\s*\.includes\(\s*page\s*\)\s*\)/g;
const a=[...before.matchAll(guard)], b=[...before.matchAll(installed)];
assert.ok((a.length===1&&b.length===0)||(a.length===0&&b.length===1),'Unexpected constructor guard; no writes made. Install Privacy first or review local changes.');
const after=a.length?before.replace(guard,()=>`if (!['terms', 'privacy', 'cookies', 'refunds'].includes(page))`):before;
new (require('node:vm').Script)(after);
// Register the new refund route with the existing shared head transform.
const headFile='public-head-transform.cjs';
const headBefore=read(headFile);
const cookieEntry=/^(\s*)cookies:\s*["']Cookie Policy \| KATCODE["'],[ \t]*$/gm;
const refundEntry=/^\s*refunds:\s*["']Refund Policy \| KATCODE["'],?[ \t]*$/gm;
const existingRefund=[...headBefore.matchAll(refundEntry)];
assert.ok(existingRefund.length===1 || (existingRefund.length===0 && [...headBefore.matchAll(cookieEntry)].length===1 && !/\brefunds\s*:/.test(headBefore)), 'Unexpected shared head titles; no writes made');
const headAfter=existingRefund.length?headBefore:headBefore.replace(cookieEntry,(m,indent)=>m+'\n'+indent+'refunds: "Refund Policy | KATCODE",');
new (require('node:vm').Script)(headAfter);
const headBackup=headFile+'.before-remaining-legal.bak';
if(headBefore!==headAfter && fs.existsSync(file(headBackup))) assert.equal(read(headBackup),headBefore,'Head backup differs');
const backup='construct-legal.cjs.before-remaining-legal.bak';
if(before!==after && fs.existsSync(file(backup))) assert.equal(read(backup),before,'Backup differs');
for(const [rel,value] of Object.entries(outputs)) if(fs.existsSync(file(rel))) assert.equal(read(rel),value,`Refusing to overwrite edited ${rel}`);
for(const [rel,value] of Object.entries(outputs)) {if(!fs.existsSync(file(rel))) fs.writeFileSync(file(rel),value,{flag:'wx'}); console.log('PASS',rel);}
if(before!==after){if(!fs.existsSync(file(backup)))fs.writeFileSync(file(backup),before,{flag:'wx'});assert.equal(read(constructor),before);const temp=file(`.construct-legal.${process.pid}.tmp`);fs.writeFileSync(temp,after,{flag:'wx',mode:fs.statSync(file(constructor)).mode&0o777});fs.renameSync(temp,file(constructor));}
if(headBefore!==headAfter){if(!fs.existsSync(file(headBackup)))fs.writeFileSync(file(headBackup),headBefore,{flag:'wx'});assert.equal(read(headFile),headBefore);const temp=file(`.public-head-transform.${process.pid}.tmp`);fs.writeFileSync(temp,headAfter,{flag:'wx',mode:fs.statSync(file(headFile)).mode&0o777});fs.renameSync(temp,file(headFile));}
console.log('PASS constructor supports four legal pages; shared head knows refunds');
