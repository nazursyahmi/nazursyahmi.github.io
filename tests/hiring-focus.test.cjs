const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
test('D27 homepage consolidates capabilities, preserves legacy anchors and uses CV-backed experience without a duration',()=>{
 const h=read('index.html');for(const id of ['hero','portfolio','about','skills','certifications','contact','services','experience','process','cta'])assert.match(h,new RegExp('id="'+id+'"'));
 assert.doesNotMatch(h,/<section[^>]*id="(?:services|experience|process|cta)"/);
 for(const title of ['Senior Electronic Hardware Developer','R&D Engineer','Application Engineer','Support Engineer'])assert.ok(h.includes(title.replace('&','&amp;')),title);
 assert.doesNotMatch(h,/\b(?:five|5|eight|8) years|freelance|consulting|Typical scope:/i);
});
test('D27 responsibilities and completed outcomes precede technical sections without changing confirmed counts',()=>{
 const h=read('projects/industrial-plc-iot-integration.html');assert.ok(h.indexOf('id="contribution"')<h.indexOf('id="problem"'));
 assert.equal((h.match(/data-responsibility="direct"/g)||[]).length,10);assert.equal((h.match(/data-responsibility="support"/g)||[]).length,4);assert.equal((h.match(/data-achievement=/g)||[]).length,12);
 for(const name of ['integration','deployment','handover'])assert.ok(h.includes('data-project-highlight="'+name+'"'));
 assert.match(h,/data-protocol-reference/);assert.match(h,/<details[^>]*data-protocol-reference[^>]*>/);
 assert.match(h,/id="documentation-status"[^>]*hidden/);assert.match(h,/<div[^>]*hidden[^>]*data-internal-register/);
 assert.doesNotMatch(h,/id="evidence-gallery"/);assert.equal((h.match(/data-evidence-record/g)||[]).length,18);
});
test('D27 certificate identifiers and unverified dates stay internal while all credentials remain',()=>{
 const h=read('index.html');const ids=[...h.matchAll(/<span[^>]*class="certificate-record-id"[^>]*>/g)];assert.equal(ids.length,20);ids.forEach(m=>assert.match(m[0],/hidden/));
 const dates=[...h.matchAll(/<p[^>]*data-cert-date[^>]*data-date-verification="unverified"[^>]*>/g)];assert.equal(dates.length,8);dates.forEach(m=>assert.match(m[0],/hidden/));
 assert.equal((h.match(/data-certificate-id=/g)||[]).length,20);
});
test('D27 Notes remains reachable through secondary footers rather than primary navigation',()=>{
 for(const file of ['index.html','projects.html','contact.html','notes.html','projects/smart-iot-datalogger.html','projects/industrial-plc-iot-integration.html','projects/smart-rice-machine.html']){
  const h=read(file);assert.doesNotMatch(h.match(/<nav[\s\S]*?<\/nav>/)[0],/href="(?:\.\.\/)?notes\.html"/);
  assert.match(h.match(/<footer[\s\S]*?<\/footer>/)[0],/href="(?:\.\.\/)?notes\.html"/);
 }
 assert.doesNotMatch(read('notes.html'),/>Existing Note</);
});
test('D27 recruitment drafts preserve recipients and avoid project-scoping prompts',()=>{
 for(const file of ['index.html','contact.html']){
  const h=read(file);const refs=[...h.matchAll(/href="((?:mailto:|https:\/\/wa\.me\/)[^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
  for(const ref of refs){const u=new URL(ref);if(u.searchParams.size){const text=[...u.searchParams.values()].join(' ');assert.match(text,/engineering opportunit|technical role|professional discussion/i);assert.doesNotMatch(text,/deliverables|timeline|project objective|required engineering services/i);}}
 }
});
