const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('R18-R19 both projects use the approved cover photographs in home and listing',()=>{
 for(const p of ['index.html','projects.html']){const h=read(p);assert.match(h,/<img[^>]*src="assets\/evidence\/industrial-plc-iot-integration\/e02-plc-hardware.jpg"/);assert.match(h,/<img[^>]*src="assets\/evidence\/smart-iot-datalogger\/datalogger1.webp"/);assert.doesNotMatch(h,/class="(?:shot icon-shot|project-media plc-project-preview)"/);}
});
test('R20-R21 hero photographs replace status cards while accurate status remains',()=>{
 for(const [p,file,status] of [['smart-iot-datalogger','smart-iot-datalogger/datalogger1.webp','Proof of concept'],['industrial-plc-iot-integration','industrial-plc-iot-integration/e02-plc-hardware.jpg','Completed']]){const h=read('projects/'+p+'.html').match(/<header class="page-hero[\s\S]*?<\/header>/)[0];assert.match(h,/class="project-hero-cover"/);assert.ok(h.includes(file));assert.ok(h.includes(status));assert.doesNotMatch(h,/<aside|Project Status|Engineering project status/);}
});

test('R17 native JSON fallback preserves the approved original properties, values and types',()=>{
 const h=read('projects/industrial-plc-iot-integration.html'),value=h.match(/<code data-inline-json-code>([\s\S]*?)<\/code>/)[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
 assert.deepEqual(JSON.parse(value),JSON.parse(read('assets/evidence/industrial-plc-iot-integration/e11-broker-payload.json')));
 assert.match(h,/data-inline-copy/);assert.doesNotMatch(h,/Confidential readings and identifiers are redacted|only the sanitized screenshot/);
});

test('JSON native fallback belongs to E11 and dashboard replaces the section placeholder',()=>{
 const h=read('projects/industrial-plc-iot-integration.html'),broker=h.match(/<section[^>]*id="broker-integration"[\s\S]*?<\/section>/)[0],gallery=h.match(/<article id="evidence-e11"[\s\S]*?<\/article>/)[0],dashboard=h.match(/<section[^>]*id="dashboard"[\s\S]*?<\/section>/)[0];
 assert.equal((broker.match(/data-inline-json-code/g)||[]).length,1);assert.match(gallery,/data-inline-json-code/);assert.doesNotMatch(dashboard,/case-pending-preview/);assert.equal((dashboard.match(/data-evidence-context="dashboard"/g)||[]).length,1);assert.match(dashboard,/<img[^>]*e12-realtime-dashboard\.png/);assert.ok(dashboard.indexOf('data-evidence-context="dashboard"')<dashboard.indexOf('<details'));
});

test('contextual artifacts are canonical and no consolidated gallery remains',()=>{
 const h=read('projects/industrial-plc-iot-integration.html');assert.doesNotMatch(h,/id="evidence-gallery"|class="evidence-gallery"|plc\.s2\.gallery/);assert.equal((h.match(/data-evidence-record/g)||[]).length,18);
 for(const [section,ids] of Object.entries({'architecture':['E01','E02','E03'],'modbus-testing':['E05','E06'],'broker-integration':['E10','E11'],'dashboard':['E12']})) { const block=h.match(new RegExp('<section[^>]*id="'+section+'"[\\s\\S]*?<\\/section>'))[0];for(const id of ids) assert.ok(block.includes('data-evidence-id="'+id+'"')); }
});
