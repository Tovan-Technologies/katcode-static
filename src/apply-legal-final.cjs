"use strict";
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = __dirname;
const dry = process.argv.includes('--dry-run');
const changes = new Map();
const file = rel => path.join(root, rel);
const read = rel => fs.readFileSync(file(rel), 'utf8');
function stage(rel, before, after) {
  if (before !== after) changes.set(rel,{before,after});
  else console.log('UNCHANGED',rel);
}
function edit(rel,fn) { const before=read(rel); stage(rel,before,fn(before)); }
function one(s,rx,replacement,label) {
  const hits=[...s.matchAll(new RegExp(rx.source,rx.flags.includes('g')?rx.flags:rx.flags+'g'))];
  assert.equal(hits.length,1,`${label}: expected one match, found ${hits.length}`);
  return s.replace(rx,replacement);
}
function literal(s,old,next,label) {
  if (!s.includes(old) && s.includes(next)) return s;
  assert.equal(s.split(old).length,2,`${label}: unexpected source`);
  return s.replace(old,()=>next);
}
// Match the previously supplied legal drafts, allowing source formatting only.
// Refuse to replace any substantive local edits. The backup preserves exact bytes.
function same(a,b,rel) {
  if (rel.endsWith('.json')) {
    const sort = x=>Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]]));
    return JSON.stringify(sort(JSON.parse(a)))===JSON.stringify(sort(JSON.parse(b)));
  }
  return a.replace(/\s+/g,'')===b.replace(/\s+/g,'');
}
const patches=JSON.parse(read('legal-final-changes.json'));
for(const [rel,{before,after}] of Object.entries(patches)) {
  assert.match(rel,/^(?:(?:terms|privacy|cookies|refunds)\.(?:markup(?:\.source)?\.html|shell(?:\.source)?\.json)|legal-v7\.markup\.source\.html)$/);
  const current=read(rel);
  if(same(current,after,rel)) { console.log('UNCHANGED',rel); continue; }
  assert.ok(same(current,before,rel),`Local edits in ${rel}; no changes written. Review against legal-final-changes.json.`);
  stage(rel,current,after);
}
// Preconditions: all four legal routes installed, shared styles/runtime intact.
for(const p of ['terms','privacy','cookies','refunds']) read(`${p}.11ty.js`);
for(const f of ['html/legal-layout.html','css/legal.css','js/legal.js','html/public-head.html','html/public-header.html','css/public-theme.css','js/public-theme.js']) read(`_includes/fragments/${f}`);
// Preserve the newsletter bindings, classes and all other shared footer markup.
edit('_includes/fragments/html/public-footer.html',s=>{
  const start=/<a\b[^>]*\bhref\s*=\s*["']#["'][^>]*>\s*Terms of (?:Service|Use)\s*<\/a\s*>\s*<a\b[^>]*\bhref\s*=\s*["']#["'][^>]*>\s*Privacy Policy\s*<\/a\s*>/g;
  const expected=[['terms','Terms of Use'],['privacy','Privacy Policy'],['cookies','Cookie Policy'],['refunds','Refund Policy']];
  const count=(p,t)=>[...s.matchAll(new RegExp(`<a\\b[^>]*href\\s*=\\s*["']/${p}/["'][^>]*>\\s*${t}\\s*</a\\s*>`,'g'))].length;
  if(expected.every(([p,t])=>count(p,t)===1)) return s;
  assert.ok(expected.every(([p,t])=>count(p,t)===0),'Partially connected legal footer; review before applying.');
  return one(s,start,expected.map(([p,t])=>`<a href="/${p}/" class="kc-flink">${t}</a>`).join('\n          '),'Shared footer legal links');
});
// Existing public head transform already recognises all four routes after previous add-on.
edit('public-head-transform.cjs',s=>{
  const names={landing:'KATCODE | Logic Precedes Code',learn:'Courses | KATCODE',projects:'Projects | KATCODE',hackathons:'Hackathons | KATCODE',about:'About | KATCODE',pricing:'Pricing | KATCODE',contact:'Contact | KATCODE',privacy:'Privacy Policy | KATCODE',terms:'Terms of Use | KATCODE',cookies:'Cookie Policy | KATCODE',refunds:'Refund Policy | KATCODE'};
  for(const [key,title] of Object.entries(names)) {
    const old=key==='landing'?'KATCODE — Logic Precedes Code':title.replace(' | KATCODE',' — KATCODE');
    const hyphen=old.replace(' — ',' - ');
    const rx=new RegExp(`^(\\s*${key}\\s*:\\s*)(["'])([^\\r\\n]*?)\\2(\\s*,?)[ \\t]*$`,'gm');
    s=one(s,rx,(m,p,q,value,end)=>{
      assert.ok([old,hyphen,title].includes(value),`Unexpected custom title for ${key}: ${value}`);
      return p+q+title+q+end;
    },`title ${key}`);
  }
  // Update existing dormant title mappings without creating additional routes.
  for(const [key,title] of [['policies','Platform Policies'],['accessibility','Accessibility']]) {
    const rx=new RegExp(`^(\\s*${key}\\s*:\\s*)(["'])${title} (?:—|-|\\|) KATCODE\\2(\\s*,?)[ \\t]*$`,'gm');
    if(rx.test(s)) {rx.lastIndex=0;s=s.replace(rx,(_,p,q,e)=>p+q+title+' | KATCODE'+q+e);}
  }
  return s;
});
edit('construct-legal.cjs',s=>{
  assert.match(s,/['"]terms['"]\s*,\s*['"]privacy['"]\s*,\s*['"]cookies['"]\s*,\s*['"]refunds['"]/,'Install all four legal pages first');
  return literal(s,' — KATCODE</title>',' | KATCODE</title>','Legal constructor title');
});
for(const f of ['check-legal.cjs','check-privacy.cjs']) edit(f,s=>literal(s,' — KATCODE',' \\| KATCODE',f+' title assertion'));
// Keep previous extractors compatible with final draft sources and final title conventions.
edit('extract-remaining-legal.cjs',s=>{
  s=literal(s,'Cookie Policy — KATCODE[','Cookie Policy \\| KATCODE[','Cookie title matcher');
  s=literal(s,'Refund Policy — KATCODE[','Refund Policy \\| KATCODE[','Refund title matcher');
  return literal(s,'Refund Policy — KATCODE",','Refund Policy | KATCODE",','Refund title registration');
});
edit('extract-privacy.cjs',s=>literal(s,String.raw`privacy\2\s*,?\s*\]\s*\.includes`,String.raw`privacy\2\s*(?:,\s*(['"])cookies\3\s*,\s*(['"])refunds\4\s*)?,?\s*\]\s*\.includes`,'Privacy extractor allowlist'));
for(const [rel,{after}] of changes) if(rel.endsWith('.cjs')) new vm.Script(after,{filename:rel});
// Preflight all writes, then save timestamped backups outside src and replace via atomic renames.
for(const [rel,{before}] of changes) assert.equal(read(rel),before,`${rel} changed during preflight`);
console.log(`${dry?'DRY RUN: ':''}${changes.size} file(s) to update`);
for(const rel of changes.keys()) console.log('UPDATE',rel);
if(dry||!changes.size) process.exit(0);
const backup=path.join(root,'..','.katcode-backups','legal-final-'+new Date().toISOString().replace(/[:.]/g,'-'));
const completed=[];
function atomic(target,value) {
  const temp=target+`.legal-final-${process.pid}.tmp`;
  try {fs.writeFileSync(temp,value,{flag:'wx',mode:fs.statSync(target).mode&0o777});fs.renameSync(temp,target);}
  finally {if(fs.existsSync(temp))fs.unlinkSync(temp);}
}
try {
  for(const [rel,{before}] of changes) {const dest=path.join(backup,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,before,{flag:'wx'});}
  for(const [rel,{before,after}] of changes) {assert.equal(read(rel),before,`${rel} changed before write`);atomic(file(rel),after);completed.push(rel);}
} catch(err) {
  for(const rel of completed.reverse()) atomic(file(rel),changes.get(rel).before);
  throw err;
}
console.log('PASS: final legal integration applied. Backup:',backup);
