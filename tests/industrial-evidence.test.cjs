const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=()=>fs.readFileSync(path.join(__dirname,'../projects/industrial-plc-iot-integration.html'),'utf8');
const api=()=>require('../assets/js/industrial-evidence.js');
const record=(extra={})=>({id:'E01',classification:'product-reference',collection:'collected',publication:'pending',referencePublication:'pending',format:'',asset:'',...extra});

test('evidence publication fails closed for pending, missing, unknown and malformed records',()=>{
  for(const r of [record(),record({publication:'unknown'}),record({collection:'missing',publication:'cleared',asset:'/fixture.png',format:'png'}),record({publication:'cleared',asset:'https://example.com/image.png',format:'png'}),record({publication:'cleared',asset:'/../secret.png',format:'png'}),record({publication:'cleared',asset:'/fixture.pdf',format:'png'})]) assert.equal(api().canPublish(r),false);
  assert.equal(api().canPublish(record({publication:'cleared',asset:'/fixtures/approved.png',format:'png'})),true);
  assert.ok(api().validate([record(),record()]).length);
  assert.ok(api().validate([record({asset:'/pending.png',format:'png'})]).length);
});
test('unique evidence collection and publication counts are independent',()=>{
  const rows=Array.from({length:18},(_,i)=>record({id:'E'+String(i+1).padStart(2,'0'),collection:[7,8,12,13,14,15,16,17].includes(i)?'missing':'collected'}));
  assert.deepEqual(api().summarize(rows),{total:18,collected:10,missing:8,cleared:0,progress:'55.6'});
});
test('canonical production inventory has eighteen records and no pending asset sources',()=>{
  const source=html();const tags=[...source.matchAll(/<(?:article|li)[^>]*data-evidence-record[^>]*>/g)].map(m=>m[0]);
  assert.equal(tags.length,18);assert.equal(new Set(tags.map(t=>t.match(/data-evidence-id="(E\d{2})"/)[1])).size,18);
  assert.equal(tags.filter(t=>t.includes('data-collection="collected"')).length,10);
  assert.equal(tags.filter(t=>t.includes('data-publication="pending"')).length,18);
  assert.doesNotMatch(source,/(?:href|src|data-asset|data-preview)="[^"\n]*e\d\d-[^"\n]+\.(?:png|jpe?g|pdf|json)/i);
  assert.doesNotMatch(source,/data-register-reference="(?:E04|E07)"[\s\S]*?data-register-address/);
  assert.match(source,/data-evidence-context="architecture"/);assert.match(source,/id="documentation-status"/);
});
test('approved summary, responsibility and achievement counts remain explicit',()=>{
  const source=html();assert.equal((source.match(/data-technical-field=/g)||[]).length,8);
  assert.equal((source.match(/data-responsibility="direct"/g)||[]).length,10);
  assert.equal((source.match(/data-responsibility="support"/g)||[]).length,4);
  assert.equal((source.match(/data-achievement=/g)||[]).length,12);
  assert.equal((source.match(/data-achievement-group=/g)||[]).length,5);
  for(const text of ['751-9301','MQTT','JSON','Modbus Poll','55.6%'])assert.ok(source.includes(text),text);
});
test('JSON parsing never executes source and register references require their own clearance',()=>{
  assert.deepEqual(api().parseJSON('{"text":"<img src=x onerror=alert(1)>"}'),{text:'<img src=x onerror=alert(1)>'});
  assert.throws(()=>api().parseJSON('{broken'));
  assert.equal(api().canReference(record({publication:'cleared',referencePublication:'pending'})),false);
  assert.equal(api().canReference(record({publication:'pending',referencePublication:'cleared'})),false);
});
test('approved classifications, missing IDs and separate reference families are exact',()=>{
  const source=html();const expected={E01:'product-reference',E02:'product-reference',E03:'general-technical-reference',E04:'project-document',E05:'software-reference',E06:'software-reference',E07:'project-document',E10:'project-evidence',E11:'project-evidence',E12:'project-evidence'};
  for(const [id,classification] of Object.entries(expected))assert.match(source,new RegExp(`data-evidence-id="${id}"[^>]*data-classification="${classification}"[^>]*data-collection="collected"`));
  for(const id of ['E08','E09','E13','E14','E15','E16','E17','E18'])assert.match(source,new RegExp(`<li[^>]*data-evidence-id="${id}"[^>]*data-collection="missing"`));
  assert.deepEqual([...source.matchAll(/data-reference-family="(E\d{2})"/g)].map(m=>m[1]),['E04','E07']);
  const tableBody=source.match(/<table data-register-table>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)[1];
  assert.equal((tableBody.match(/<tr>/g)||[]).length,1);
  assert.match(tableBody,/<td colspan="8"[^>]*>No approved register mapping rows available\.<\/td>/);
});
test('architecture preserves exact six connections and contribution boundaries',()=>{
  const source=html();assert.deepEqual([...source.matchAll(/data-connection="([^"]+)"/g)].map(m=>m[1]),['sensors:plc','plc:broker','broker:dashboard','broker:subscriber','subscriber:database','database:analytics']);
  const ot=source.slice(source.indexOf('class="contribution-boundary ot-boundary"'),source.indexOf('class="contribution-boundary it-boundary"'));
  assert.deepEqual([...ot.matchAll(/data-case-node="([^"]+)"/g)].map(m=>m[1]),['sensors','plc','broker']);
  assert.match(source,/not infrastructure ownership/);assert.match(source,/does not imply broker administration/);
});

const completeInventory=()=>Array.from({length:18},(_,i)=>record({id:'E'+String(i+1).padStart(2,'0')}));
test('F07 requires every expected ID and accepts reordered complete inventory',()=>{
  assert.deepEqual(api().validate(completeInventory()),[]);
  assert.deepEqual(api().validate(completeInventory().reverse()),[]);
  for(const missing of ['E18','E04'])assert.ok(api().validate(completeInventory().filter(r=>r.id!==missing)).length,missing+' must be required');
});
test('F07 rejects duplicate, unknown, extra and malformed identities',()=>{
  for(const id of ['E01','E19','invalid','E1']){
    const rows=completeInventory();rows[17]={...rows[17],id};assert.ok(api().validate(rows).length,id);
  }
  assert.ok(api().validate([...completeInventory(),record({id:'E19'})]).length);
});
test('F07 complete identity does not override publication validation',()=>{
  for(const extra of [{publication:'unknown'},{publication:'cleared'},{publication:'cleared',format:'exe',asset:'/fixtures/test.exe'},{publication:'cleared',format:'png',asset:'https://example.com/test.png'}]){
    const rows=completeInventory();Object.assign(rows[0],extra);assert.ok(api().validate(rows).length);
  }
});
