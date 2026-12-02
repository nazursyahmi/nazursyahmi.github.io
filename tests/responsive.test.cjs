const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const {test}=require('node:test');
const root = path.resolve(__dirname,'..');
const out = path.join(process.env.TEMP || require('node:os').tmpdir(), 'portfolio-responsive-' + Date.now());
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const approvedEvidencePaths = new Set(['e01-modbus-sensor.jpg','e02-plc-hardware.jpg','public/e03-rs485-modbus-rtu-reference.png','e05-modscan-reading.png','e06-modpoll-reading.png','e10-broker-communication.png','e11-broker-payload.json','e12-realtime-dashboard.png'].map(file=>'/assets/evidence/industrial-plc-iot-integration/'+file));

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(req.url.split('?')[0]);
  // Harmless fixtures exist only in this local test server, never in public assets.
  if (pathname === '/fixtures/approved.png') { res.setHeader('Content-Type','image/png'); return res.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZ1kAAAAASUVORK5CYII=','base64')); }
  if (pathname === '/fixtures/approved.json') { res.setHeader('Content-Type','application/json'); return res.end(JSON.stringify({label:'TEST FIXTURE ONLY',text:'<img src=x onerror=alert(1)>',value:12})); }
  if (pathname === '/fixtures/broken.json') { res.setHeader('Content-Type','application/json'); return res.end('{invalid'); }
  if (pathname === '/fixtures/slow.json') { res.setHeader('Content-Type','application/json'); return setTimeout(()=>res.end('{invalid'),300); }
  if (pathname === '/fixtures/approved.pdf') {
    const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>'];
    let pdf='%PDF-1.4\n',offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n';});
    const xref=Buffer.byteLength(pdf);pdf+='xref\n0 4\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
    res.setHeader('Content-Type','application/pdf');return res.end(pdf);
  }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (error, data) => {
    if (error) return res.writeHead(404).end();
    res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf'})[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});
let browser, ws, sequence = 0;
const pending = new Map(), results = [], exceptions = [], evidenceRequests = [], fixtureRequests = [];

// Focused Stage 4 regressions use only local, harmless fixture assets.
async function remediationChecks(send, evaluate) {
  const checks=[],contrast=[],selected=process.env.PORTFOLIO_REMEDIATION || 'all';
  const run=async(id,fn)=>{if(selected!=='all'&&selected!==id)return;try{await fn();checks.push({id,passed:true});}catch(error){checks.push({id,passed:false,error:error.message});}};
  const page=async(name,width=768,language='en')=>{
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+name});
    for(let i=0;i<80;i++){await sleep(75);if(await evaluate('Boolean(window.PortfolioI18n)'))break;}
    await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('[data-language="+language+"]').click();document.fonts.ready");
    await evaluate("(()=>{const style=document.createElement('style');style.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';document.head.append(style)})()");
    await sleep(180);
  };
  const industrial=()=>page('projects/industrial-plc-iot-integration.html');
  const fixture=async(id,format)=>evaluate(`(()=>{const e=document.querySelector('[data-evidence-id=${id}]');Object.assign(e.dataset,{publication:'cleared',asset:'/fixtures/approved.${format}',format:'${format}'});window.portfolioEvidence.refresh();})()`);
  const open=async(id)=>{await evaluate(`window.portfolioEvidence.open('${id}',document.querySelector('[data-language=en]'))`);await sleep(20);};
  const close=()=>evaluate('window.portfolioEvidence.close()');
  const state=()=>evaluate("({open:document.querySelector('[data-evidence-dialog]').open,status:document.querySelector('[data-viewer-status]').textContent,message:document.querySelector('[data-viewer-status]').dataset.message||'',selection:getSelection().toString(),focus:document.activeElement.tagName})");
  const settle=async(index,denied=false)=>{await evaluate(`window.copyJobs[${index}].${denied?'reject':'resolve'}(${denied?"Error('Denied')":''})`);await sleep(25);};
  const startCopy=()=>evaluate("document.querySelector('[data-copy-json]').click()");
  // Hide glyphs for background sampling; exclude curved borders from the text region.
  // WCAG ratios use screenshot sRGB pixels, with boundaries/focus checked separately.
  async function measure(selector,pseudo=[]) {
    await send('DOM.enable');await send('CSS.enable');const doc=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector});
    await send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:pseudo});
    await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});e.classList.add('in-view');})()`);await sleep(180);
    const before=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),s=getComputedStyle(e),r=e.getBoundingClientRect();return {fg:s.color,border:s.borderLeftColor,outline:s.outlineColor,outlineWidth:s.outlineWidth,rect:{x:r.x,y:r.y,width:r.width,height:r.height},inline:e.style.color};})()`);
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).style.setProperty('color','transparent','important')`);
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    const shot=await send('Page.captureScreenshot',{format:'png'});
    const sampled=await evaluate(`(async()=>{const image=new Image();image.src='data:image/png;base64,${shot.data}';await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);const r=${JSON.stringify(before.rect)},fg=${JSON.stringify(before.fg)},border=${JSON.stringify(before.border)},outline=${JSON.stringify(before.outline)};const rgb=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number);const lum=a=>a.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};const ix=${selector.includes('.btn')?28:8},iy=${selector.includes('.btn')?15:5};let min=Infinity,bg;for(let y=Math.max(0,r.y+iy);y<Math.min(c.height,r.y+r.height-iy);y+=5)for(let x=Math.max(0,r.x+ix);x<Math.min(c.width,r.x+r.width-ix);x+=5){const b=[...ctx.getImageData(x,y,1,1).data].slice(0,3),v=ratio(rgb(fg),b);if(v<min){min=v;bg=b}}const adjacent=[...ctx.getImageData(Math.max(0,r.x-8),Math.min(c.height-1,r.y+r.height/2),1,1).data].slice(0,3);const inside=[...ctx.getImageData(r.x+r.width/2,r.y+r.height/2,1,1).data].slice(0,3),gap=[...ctx.getImageData(Math.max(0,r.x-2),Math.min(c.height-1,r.y+r.height/2),1,1).data].slice(0,3);return {ratio:min,lowestBackground:bg,boundaryRatio:Math.max(ratio(rgb(border),adjacent),ratio(rgb(border),inside),ratio(inside,adjacent)),focusRatio:ratio(rgb(outline),gap)};})()`);
    await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.style.removeProperty('color');if(${JSON.stringify(before.inline)})e.style.color=${JSON.stringify(before.inline)};})()`);
    await send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:[]});return {...before,...sampled};
  }
  async function contrastCheck(id,items) {
    const bad=[];
    for(const item of items)for(const width of [375,768,1280])for(const language of ['en','ms']){
      await page(item.page,width,language);
      await evaluate("document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in-view'))");
      await evaluate(`document.querySelector(${JSON.stringify(item.selectors[0])}).scrollIntoView({block:'center',behavior:'instant'})`);
      const png=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${id}-${item.page.replaceAll('/','-')}-${width}-${language}.png`),Buffer.from(png.data,'base64'));
      for(const selector of item.selectors)for(const pseudo of item.states||[[]]){
        const sample=await measure(selector,pseudo);contrast.push({id,page:item.page,width,language,selector,state:pseudo.join('+')||'default',...sample});
        if(sample.ratio<4.5)bad.push({selector,width,language,state:pseudo,ratio:sample.ratio});
        if(id==='F02'&&(sample.boundaryRatio<3||(pseudo.includes('focus-visible')&&sample.focusRatio<3)))bad.push({selector,width,language,state:pseudo,boundary:sample.boundaryRatio,focus:sample.focusRatio});
      }
    }
    assert.deepEqual(bad,[],id+' WCAG AA contrast');
  }
  await run('F02',()=>contrastCheck('F02',[{page:'notes.html',selectors:['.note-card .btn'],states:[[],['hover'],['focus-visible'],['active']]},{page:'projects/smart-rice-machine.html',selectors:['.card .btn:not(.subtle)','.card .btn.subtle'],states:[[],['hover'],['focus-visible'],['active']]}]));
  await run('F03',()=>contrastCheck('F03',[{page:'index.html',selectors:['.onepage-hero .lead']}]));
  await run('F04',async()=>{
    await industrial();await fixture('E01','png');await fixture('E11','json');await fixture('E10','json');
    await evaluate("window.copyJobs=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:value=>new Promise((resolve,reject)=>copyJobs.push({resolve,reject,value}))}})");
    await open('E11');await startCopy();await settle(0);assert.equal((await state()).message,'copied');
    await startCopy();await settle(1,true);assert.equal((await state()).message,'copy-failed');assert.ok((await state()).selection.includes('TEST FIXTURE ONLY'));
    for(const denied of [false,true]){
      await evaluate('getSelection().removeAllRanges()');await startCopy();const i=await evaluate('copyJobs.length-1');await open('E01');const before=await state();await settle(i,denied);assert.deepEqual(await state(),before,'stale clipboard must not affect image');await open('E11');
    }
    await startCopy();let i=await evaluate('copyJobs.length-1');await close();const closed=await state();await settle(i);assert.deepEqual(await state(),closed,'closed preview must ignore clipboard');
    await open('E11');await startCopy();i=await evaluate('copyJobs.length-1');await close();await open('E11');const reopened=await state();await settle(i,true);assert.deepEqual(await state(),reopened,'reopened artifact is a new lifecycle');
    await startCopy();i=await evaluate('copyJobs.length-1');await open('E10');const next=await state();await settle(i);assert.deepEqual(await state(),next,'another JSON preview is isolated');
    await startCopy();const old=await evaluate('copyJobs.length-1');await startCopy();const newer=await evaluate('copyJobs.length-1');await settle(newer);const latest=await state();await settle(old,true);assert.deepEqual(await state(),latest,'older rejection cannot override newer success');
    await startCopy();const oldSuccess=await evaluate('copyJobs.length-1');await startCopy();const newDenial=await evaluate('copyJobs.length-1');await settle(newDenial,true);const deniedLatest=await state();await settle(oldSuccess);assert.deepEqual(await state(),deniedLatest,'older success cannot override newer denial');
    await startCopy();i=await evaluate('copyJobs.length-1');await evaluate("document.querySelector('[data-language=ms]').click()");await settle(i);assert.equal(await evaluate("document.querySelector('[data-viewer-status]').textContent===document.querySelector('[data-evidence-text=copied]').textContent.trim()"),true);
    await startCopy();i=await evaluate('copyJobs.length-1');await close();const closedDenial=await state();await settle(i,true);assert.deepEqual(await state(),closedDenial,'closed preview must ignore denial');
  });
  await run('F05',async()=>{
    await industrial();await fixture('E01','png');await evaluate("window.fixtureImage=document.querySelector('[data-evidence-id=E01] .evidence-thumbnail');fixtureImage.loading='eager';fixtureImage.scrollIntoView({behavior:'instant'});fixtureImage.decode()");
    const beforeRequests=await evaluate("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/fixtures/approved.png')).length");
    for(const language of ['en','ms','en','ms','en']){
      await evaluate(`document.querySelector('[data-language=${language}]').click()`);
      assert.equal(await evaluate("fixtureImage.alt===document.querySelector('[data-evidence-id=E01] [data-evidence-title]').textContent.trim()"),true,'thumbnail must match canonical translated title');
      assert.equal(await evaluate("fixtureImage===document.querySelector('[data-evidence-id=E01] .evidence-thumbnail')"),true);
      assert.equal(await evaluate("document.querySelector('[data-evidence-view=E01] [data-evidence-title]').textContent.trim()===fixtureImage.alt"),true);
    }
    assert.equal(await evaluate("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/fixtures/approved.png')).length"),beforeRequests);
    await open('E01');await evaluate("document.querySelector('[data-zoom-in]').focus();window.beforeFocus=document.activeElement;window.beforeImage=document.querySelector('[data-dialog-body] img');document.querySelector('[data-language=ms]').click()");
    assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open&&beforeFocus===document.activeElement&&beforeImage===document.querySelector('[data-dialog-body] img')&&beforeImage.alt===fixtureImage.alt"),true);
    assert.equal(await evaluate("document.querySelector('[data-evidence-id=E04] img')===null"),true);await close();
  });
  await run('F06',async()=>{
    await industrial();
    const add=async(id)=>evaluate(`(()=>{const e=document.querySelector('[data-evidence-id=${id}]');Object.assign(e.dataset,{publication:'cleared',referencePublication:'cleared',asset:'/fixtures/approved.pdf',format:'pdf'});document.querySelector('[data-reference-family=${id}] [data-reference-content]').innerHTML='<button data-register-choice=a aria-pressed=true>SAFE A</button><button data-register-choice=b aria-pressed=false>SAFE B</button><p data-register-detail=a>SAFE DETAIL A</p><p data-register-detail=b hidden>SAFE DETAIL B</p>';window.portfolioEvidence.refresh();})()`);
    await add('E04');
    await evaluate("window.transitions=0;window.choice=document.querySelector('[data-reference-family=E04] [data-register-choice=b]');new MutationObserver(rows=>window.transitions+=rows.filter(r=>r.attributeName==='aria-pressed').length).observe(choice,{attributes:true});for(let i=0;i<5;i++)window.portfolioEvidence.refresh();choice.click()");await sleep(20);
    assert.equal(await evaluate('window.transitions'),1,'refresh must not duplicate register transitions');
    await evaluate("for(let i=0;i<3;i++){document.querySelector('[data-language=ms]').click();document.querySelector('[data-language=en]').click();window.portfolioEvidence.refresh()}");assert.equal(await evaluate("choice.getAttribute('aria-pressed')"),'true');
    assert.equal(await evaluate("document.querySelector('[data-reference-family=E07] [data-reference-content]').children.length"),0);
    await add('E07');await evaluate("document.querySelector('[data-evidence-id=E01]').dataset.publication='unknown'");assert.equal(await evaluate('window.portfolioEvidence.refresh()'),false);
    assert.equal(await evaluate("[...document.querySelectorAll('[data-reference-content]')].every(e=>!e.children.length)"),true,'invalid inventory must remove reference controls');
    await evaluate('window.transitions=0;choice.click()');await sleep(20);assert.equal(await evaluate('window.transitions'),0,'detached controls must be inert');
    await evaluate("document.querySelector('[data-evidence-id=E01]').dataset.publication='cleared'");assert.equal(await evaluate('window.portfolioEvidence.refresh()'),true);await add('E04');
    await evaluate("document.querySelector('[data-reference-family=E04] [data-register-choice=b]').click()");assert.equal(await evaluate("document.querySelector('[data-reference-family=E04] [data-register-detail=a]').hidden"),true);
    await add('E07');await evaluate("document.querySelector('[data-evidence-id=E04]').dataset.referencePublication='pending';window.portfolioEvidence.refresh()");
    assert.equal(await evaluate("document.querySelector('[data-reference-family=E04] [data-reference-content]').children.length===0&&document.querySelector('[data-reference-family=E07] [data-reference-content]').children.length>0"),true,'families require separate clearance');
    assert.equal(await evaluate("document.querySelector('[data-register-table] tbody').textContent.includes('No approved')"),true);
  });
  await run('F07',async()=>{
    await industrial();await fixture('E01','png');
    await evaluate("window.removedRecord=document.querySelector('[data-evidence-id=E18]');window.recordParent=removedRecord.parentNode;removedRecord.remove()");
    assert.equal(await evaluate('window.portfolioEvidence.refresh()'),false,'missing record must fail closed');
    assert.equal(await evaluate("document.querySelectorAll('[data-evidence-generated]').length"),0);
    assert.equal(await evaluate("[...document.querySelectorAll('[data-evidence-count]')].every(e=>!/[0-9]/.test(e.textContent))"),true,'invalid inventory cannot display progress');
    await open('E01');assert.equal((await state()).open,false);
    await evaluate('recordParent.append(removedRecord)');assert.equal(await evaluate('window.portfolioEvidence.refresh()'),true);
    assert.equal(await evaluate("document.querySelector('[data-evidence-count=total]').textContent"),'18');
    const invalidCases=[
      "document.querySelector('[data-evidence-id=E04]').remove()",
      "document.querySelector('[data-evidence-id=E18]').dataset.evidenceId='E01'",
      "document.querySelector('[data-evidence-id=E18]').dataset.evidenceId='E19'",
      "document.querySelector('[data-evidence-id=E18]').dataset.evidenceId='invalid'",
      "document.querySelector('[data-evidence-id=E18]').after(document.querySelector('[data-evidence-id=E18]').cloneNode(true))",
      "document.querySelector('[data-evidence-id=E02]').dataset.publication='unknown'",
      "(()=>{const r=document.querySelector('[data-evidence-id=E02]');r.dataset.publication='cleared';delete r.dataset.asset;delete r.dataset.format;})()",
      "Object.assign(document.querySelector('[data-evidence-id=E02]').dataset,{publication:'cleared',asset:'/fixtures/test.exe',format:'exe'})",
      "Object.assign(document.querySelector('[data-evidence-id=E02]').dataset,{publication:'cleared',asset:'https://example.com/test.png',format:'png'})"
    ];
    for(const mutation of invalidCases){
      await industrial();const before=fixtureRequests.length;
      await evaluate("Object.assign(document.querySelector('[data-evidence-id=E01]').dataset,{publication:'cleared',asset:'/fixtures/approved.png',format:'png'});"+mutation);
      assert.equal(await evaluate('window.portfolioEvidence.refresh()'),false,mutation);
      await sleep(30);assert.equal(fixtureRequests.length,before,'invalid inventories must make no fixture asset requests');
      assert.equal(await evaluate("document.querySelectorAll('[data-evidence-generated], [data-reference-content] > *').length"),0);
      assert.equal(await evaluate("[...document.querySelectorAll('[data-evidence-count]')].every(e=>!/[0-9]/.test(e.textContent))"),true);
      await open('E01');assert.equal((await state()).open,false);
      await evaluate("document.querySelector('[data-language=ms]').click()");
      assert.equal(await evaluate("document.querySelectorAll('[data-evidence-generated]').length"),0);
    }
  });
  fs.writeFileSync(path.join(out,'remediation-results.json'),JSON.stringify({checks,contrast,exceptions,evidenceRequests},null,2));
  console.log(JSON.stringify({remediation:checks,contrastSamples:contrast.length,report:out}));
  assert.deepEqual(checks.filter(e=>!e.passed),[],'Stage 4 focused regressions');
  assert.deepEqual(exceptions,[],'focused checks must not raise browser errors');
  assert.deepEqual(evidenceRequests,[],'focused checks must not request original evidence');
}


// D26 exercises approved real assets only; excluded and superseded source URLs are never requested.
async function layoutRepairs(send,evaluate) {
 const issues=[],checks=[];
 const visit=async(page,width,language)=>{await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+page});for(let i=0;i<100;i++){await sleep(40);if(await evaluate('Boolean(window.PortfolioI18n)'))break;}await evaluate(`document.querySelector('[data-language=${language}]').click();document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in-view'));document.querySelectorAll('img').forEach(e=>e.loading='eager');Promise.all([document.fonts.ready,...[...document.images].map(e=>e.decode().catch(()=>{}))])`);await sleep(1000);};
 for(const page of ['index.html','projects.html','projects/smart-iot-datalogger.html','projects/industrial-plc-iot-integration.html','contact.html','notes.html','projects/smart-rice-machine.html','404.html']) for(const width of [320,768,1024,1280]) for(const language of ['en','ms']) {
  await visit(page,width,language);
  const m=await evaluate(`(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};const headings=[...document.querySelectorAll('main h1,.contact-shell h2')];const breaks=[];for(const h of headings){const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode())for(const m of n.textContent.matchAll(/\\p{L}[\\p{L}-]{5,}/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);if(new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size>1)breaks.push(m[0]);}}return {width:innerWidth,doc:document.documentElement.scrollWidth,breaks,projectHeadings:[...document.querySelectorAll('.project-body h2')].map(rect),covers:[...document.querySelectorAll('#portfolio .shot,.project-card .project-media')].map(rect),broker:[...document.querySelectorAll('#broker-integration .evidence-context-card')].map(rect),code:document.querySelector('#broker-integration pre')?rect(document.querySelector('#broker-integration pre')):null};})()`);
  if(m.doc>width)issues.push({page,width,language,defect:'page overflow',value:m.doc});
  if(m.breaks.length)issues.push({page,width,language,defect:'split heading word',values:m.breaks});
  if(page==='projects.html'&&width>=1024&&Math.abs(m.projectHeadings[0].y-m.projectHeadings[1].y)>1)issues.push({page,width,language,defect:'heading alignment'});
  if(page.includes('industrial')&&width>=768&&m.broker[0].h>=m.broker[1].h-50)issues.push({page,width,language,defect:'stretched screenshot card'});
  if(m.code&&m.code.h>430)issues.push({page,width,language,defect:'oversized code container',height:m.code.h});
  checks.push({page,width,language,...m});
 }
 await visit('projects/industrial-plc-iot-integration.html',1280,'ms');
 for(const width of [320,350,390,479,480,600,719,720,767,768,900,979,980,981,1024,1100,1200,1280,1440,1920]) {await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await sleep(35);assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true,'live resize '+width);}
 for(const width of [320,375,390,480,768,1024,1280,1440,1920]) for(const language of ['en','ms']) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await evaluate(`document.querySelector('[data-language=${language}]').click()`);await evaluate("window.portfolioEvidence.open('E02',document.querySelector('[data-evidence-id=E02] button'))");await evaluate("document.querySelector('[data-dialog-body] img').decode()");
  const viewer=await evaluate("(()=>{const e=document.querySelector('[data-evidence-dialog]'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scroll:e.scrollWidth,client:e.clientWidth}})()");assert.ok(viewer.left>=0&&viewer.right<=width+1,'viewer width '+width);assert.ok(viewer.scroll<=viewer.client+1,'viewer overflow '+width);await evaluate("document.querySelector('[data-zoom-in]').click();document.querySelector('[data-zoom-reset]').click();window.portfolioEvidence.close()");
 }
 fs.writeFileSync(path.join(out,'layout-repair-results.json'),JSON.stringify({checks,issues},null,2));console.log(JSON.stringify({layoutRepairCombinations:checks.length,resizeWidths:20,issues}));assert.deepEqual(issues,[]);
}

async function approvedEvidenceChecks(send,evaluate) {
  const ids=['E01','E02','E03','E05','E06','E10','E11','E12'],images=ids.filter(id=>id!=='E11'),checks=[];
  for(const width of [375,768,1280])for(const language of ['en','ms']){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/projects/industrial-plc-iot-integration.html'});
    for(let i=0;i<80;i++){await sleep(75);if(await evaluate('Boolean(window.portfolioEvidence)'))break;}
    await evaluate(`document.querySelector('[data-language=${language}]').click();document.querySelectorAll('img').forEach(e=>e.loading='eager');Promise.all([...document.images].map(e=>e.decode()))`);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-evidence-context] [data-evidence-record]')].map(e=>e.dataset.evidenceId)"),ids);
    for(let i=0;i<80;i++){await sleep(25);if(await evaluate("!document.querySelector('[data-inline-copy]').hidden"))break;}
    assert.equal(await evaluate("document.querySelectorAll('#broker-integration [data-evidence-view=E11] [data-inline-json]').length"),1,'JSON must be inside the contextual E11 card');
    assert.equal(await evaluate("document.querySelectorAll('[data-inline-json]').length"),1,'only one JSON card remains');
    assert.equal(await evaluate("document.querySelector('#evidence-gallery')===null"),true);
    assert.equal(await evaluate("document.querySelectorAll('#dashboard .case-pending-preview').length"),0,'dashboard placeholder must be removed');
    const placement=await evaluate("(()=>{const cards=[...document.querySelectorAll('#broker-integration [data-evidence-view]')],r=cards.map(e=>e.getBoundingClientRect()),d=document.querySelector('#dashboard [data-dashboard-image] img'),dr=d.getBoundingClientRect(),slot=document.querySelector('#dashboard [data-evidence-context]').getBoundingClientRect();return {ids:cards.map(e=>e.dataset.evidenceView),sameRow:Math.abs(r[0].top-r[1].top)<2,stacked:r[1].top>=r[0].bottom-1,jsonPanels:document.querySelectorAll('#broker-integration [data-inline-json]').length,previews:[...document.querySelectorAll('[data-evidence-view=E11],[data-evidence-id=E11]')].map(e=>e.querySelectorAll('[data-viewer-label=preview]').length),dashboardImages:document.querySelectorAll('#dashboard img').length,fullWidth:dr.width>=slot.width-2,ratio:Math.abs(dr.width/dr.height-d.naturalWidth/d.naturalHeight)<.01,exactLocation:d.closest('[data-evidence-context]').nextElementSibling?.tagName==='DETAILS'};})()");
    assert.deepEqual(placement.ids,['E10','E11']);assert.equal(width>=768?placement.sameRow:placement.stacked,true);assert.equal(placement.jsonPanels,1);assert.deepEqual(placement.previews,[0]);assert.equal(placement.dashboardImages,1);assert.equal(placement.fullWidth,true);assert.equal(placement.ratio,true);assert.equal(placement.exactLocation,true);

    const originalJSON=JSON.parse(fs.readFileSync(path.join(root,'assets/evidence/industrial-plc-iot-integration/e11-broker-payload.json'),'utf8'));
    for(const selector of ['#broker-integration [data-evidence-view=E11]','#evidence-e11']) assert.deepEqual(await evaluate(`JSON.parse(document.querySelector('${selector} [data-inline-json-code]').textContent)`),originalJSON);
    assert.equal(await evaluate("document.querySelector('[data-inline-json]').getClientRects().length>0&&!document.querySelector('[data-inline-json]').closest('details')"),true);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-inline-json-code]')].map(e=>e.querySelectorAll('.json-key').length)"),[Object.keys(originalJSON).length]);
    assert.equal(await evaluate("(()=>{const rgb=s=>s.match(/[0-9.]+/g).slice(0,3).map(Number);const lum=c=>rgb(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const b=lum(getComputedStyle(document.querySelector('[data-inline-json] pre')).backgroundColor);return [...document.querySelectorAll('[data-inline-json-code] .json-key,[data-inline-json-code] .json-string,[data-inline-json-code] .json-value')].every(e=>{const f=lum(getComputedStyle(e).color);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05)>=4.5})})()"),true);

    await evaluate("window.inlineCopied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.inlineCopied=v}}});document.querySelector('[data-inline-copy]').click()");await sleep(20);
    assert.deepEqual(await evaluate('JSON.parse(inlineCopied)'),originalJSON);
    await evaluate("navigator.clipboard.writeText=async()=>{throw Error('Denied')};document.querySelector('[data-inline-copy]').click()");await sleep(20);
    assert.equal(await evaluate("document.querySelector('[data-inline-copy-status]').dataset.message==='copy-failed'&&document.activeElement===document.querySelector('[data-inline-json] pre')&&getSelection().toString().length>0"),true);
    await evaluate('getSelection().removeAllRanges()');
    await evaluate("window.galleryCopied='';navigator.clipboard.writeText=async v=>{window.galleryCopied=v};document.querySelector('#evidence-e11 [data-inline-copy]').click()");await sleep(20);
    assert.deepEqual(await evaluate('JSON.parse(galleryCopied)'),originalJSON);
    assert.equal(await evaluate("document.querySelector('#evidence-e11 [data-inline-copy-status]').dataset.message"),'copied');


    assert.equal(await evaluate("document.querySelectorAll('[data-evidence-view]').length"),8);
    assert.equal(await evaluate("document.querySelector('#overview').contains(document.querySelector('#contribution'))"),true);
    assert.equal(await evaluate("document.querySelector('#documentation-status').getClientRects().length"),0);
    assert.equal(await evaluate("document.querySelector('[data-register-table]').getClientRects().length"),0);
    assert.equal(await evaluate("document.querySelector('[data-protocol-reference]').open"),false);
    assert.equal(await evaluate("[...document.querySelectorAll('.evidence-id,[data-evidence-publication],.case-evidence-badges')].every(e=>!e.getClientRects().length)"),true);

    assert.equal(await evaluate("document.querySelectorAll('[data-evidence-generated] img').length"),7);
    assert.deepEqual(await evaluate("['total','collected','missing','cleared','excluded','progress'].map(k=>document.querySelector('[data-evidence-count='+k+']').textContent)"),['18','10','8','8','2','55.6%']);
    for(const id of ids){
      const state=await evaluate(`(()=>{const r=document.querySelector('[data-evidence-id=${id}]'),c=document.querySelector('[data-evidence-view=${id}]');return {context:c.closest('[data-evidence-context]').dataset.evidenceContext,expected:r.dataset.context,caption:c.querySelector('[data-evidence-caption]').textContent===r.querySelector('[data-evidence-caption]').textContent,action:!!c.querySelector('button'),links:[...c.querySelectorAll('a[href^="/assets/"]')].every(a=>a.getAttribute('href')===r.dataset.asset)};})()`);
      assert.equal(state.context,state.expected);assert.equal(state.caption,true);assert.equal(state.action,true);assert.equal(state.links,true);
    }
    for(const id of images){
      await evaluate(`window.approvedTrigger=document.querySelector('[data-evidence-view=${id}] button');approvedTrigger.focus({preventScroll:true});approvedTrigger.click()`);
      await evaluate("document.querySelector('[data-dialog-body] img').decode()");
      assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open&&document.querySelector('[data-dialog-body] img').naturalWidth>1"),true);
      assert.equal(await evaluate(`document.querySelector('[data-dialog-caption]').textContent===document.querySelector('[data-evidence-id=${id}] [data-evidence-caption]').textContent`),true);
      await evaluate("document.querySelector('[data-zoom-in]').click()");assert.equal(await evaluate("document.querySelector('[data-dialog-body] img').style.width"),'150%');
      await evaluate("document.querySelector('[data-zoom-reset]').click()");assert.equal(await evaluate("document.querySelector('[data-dialog-body] img').style.width"),'100%');
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(15);
      assert.equal(await evaluate("!document.querySelector('[data-evidence-dialog]').open&&document.activeElement===approvedTrigger"),true);
    }
    await evaluate("window.portfolioEvidence.open('E11',document.querySelector('[data-evidence-view=E11] [data-inline-copy]'))");
    for(let i=0;i<80;i++){await sleep(25);if(await evaluate("!document.querySelector('[data-copy-json]').hidden"))break;}
    assert.equal(await evaluate("document.querySelectorAll('[data-dialog-body] .json-key').length"),Object.keys(JSON.parse(fs.readFileSync(path.join(root,'assets/evidence/industrial-plc-iot-integration/e11-broker-payload.json'),'utf8'))).length);
    assert.deepEqual(await evaluate("JSON.parse(document.querySelector('[data-dialog-body] pre').textContent)"),JSON.parse(fs.readFileSync(path.join(root,'assets/evidence/industrial-plc-iot-integration/e11-broker-payload.json'),'utf8')));
    await evaluate("window.approvedCopy='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.approvedCopy=v}}});document.querySelector('[data-copy-json]').click()");await sleep(20);
    assert.equal(await evaluate("approvedCopy===document.querySelector('[data-dialog-body] pre').textContent&&document.querySelector('[data-viewer-status]').dataset.message==='copied'"),true);
    await evaluate("window.approvedImage=document.querySelector('[data-evidence-id=E01] img');window.approvedFocus=document.querySelector('[data-copy-json]');approvedFocus.focus();window.approvedRequests=performance.getEntriesByType('resource').filter(e=>e.name.includes('/assets/evidence/industrial-plc-iot-integration/')).length");
    const other=language==='en'?'ms':'en';await evaluate(`document.querySelector('[data-language=${other}]').click()`);
    assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open&&document.activeElement===approvedFocus&&document.querySelector('[data-evidence-id=E01] img')===approvedImage"),true);
    assert.equal(await evaluate("[...document.querySelectorAll('[data-evidence-view]')].every(c=>c.querySelector('[data-evidence-caption]').textContent===document.querySelector('[data-evidence-id='+c.dataset.evidenceView+'] [data-evidence-caption]').textContent)"),true);
    await sleep(80);assert.equal(await evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('/assets/evidence/industrial-plc-iot-integration/')).length"),await evaluate('approvedRequests'));
    await evaluate(`document.querySelector('[data-language=${language}]').click();document.querySelector('[data-viewer-close]').click()`);
    for(const id of ['E04','E07','E08']){
      await evaluate(`window.portfolioEvidence.open('${id}',document.querySelector('[data-language=en]'))`);
      assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open"),false);
      assert.equal(await evaluate(`document.querySelectorAll('[data-evidence-id=${id}] a,[data-evidence-id=${id}] img,[data-evidence-id=${id}] iframe,[data-reference-family=${id}] [data-register-choice]').length`),0);
    }
    assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:await evaluate("(()=>{const r=document.querySelector('#broker-integration').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()")});
    fs.writeFileSync(path.join(out,`approved-contextual-${width}-${language}.png`),Buffer.from(shot.data,'base64'));
    checks.push({width,language,images:7,json:true,contextual:8,canonical:8,excludedBlocked:true});
  }
  assert.deepEqual(evidenceRequests,[],'only eight approved artifact URLs may be requested');
  console.log(JSON.stringify({approvedEvidenceChecks:checks}));
}

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new','--disable-gpu','--in-process-gpu','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-port=19389',`--user-data-dir=${path.join(out,'profile')}`,'--no-first-run','--no-default-browser-check','about:blank'], { windowsHide: true, stdio: 'ignore' });
  let targets;
  for (let i=0;i<120;i++) { try { targets = await (await fetch('http://127.0.0.1:19389/json/list')).json(); break; } catch { await sleep(250); } }
  if (!targets) throw Error('Edge debugging unavailable');
  ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { ws.onopen=resolve; ws.onerror=reject; });
  ws.onmessage = event => {
    const message=JSON.parse(event.data);if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')exceptions.push(JSON.stringify(message.params.args.map(a=>a.value||a.description)));
    if(message.method==='Network.requestWillBeSent'&&message.params.request.url.includes('/fixtures/'))fixtureRequests.push(message.params.request.url);
    if(message.method==='Network.requestWillBeSent'&&message.params.request.url.includes('/assets/evidence/industrial-plc-iot-integration/')&&!approvedEvidencePaths.has(new URL(message.params.request.url).pathname))evidenceRequests.push(message.params.request.url);
    if (message.method==='Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    const operation=pending.get(message.id);
    if (operation) { clearTimeout(operation.timer); pending.delete(message.id); message.error ? operation.reject(message.error) : operation.resolve(message.result); }
  };
  ws.onclose = () => { for (const operation of pending.values()) operation.reject(Error('Browser closed')); };
  const send=(method,params={})=>new Promise((resolve,reject)=>{ const id=++sequence; const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000); pending.set(id,{resolve,reject,timer}); ws.send(JSON.stringify({id,method,params})); });
  const evaluate=async expression=>{ const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(value.exceptionDetails) throw Error(JSON.stringify(value.exceptionDetails)); return value.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Emulation.setFocusEmulationEnabled',{enabled:true});

  if(process.env.PORTFOLIO_LAYOUT){await layoutRepairs(send,evaluate);await send('Browser.close');return;}
  if(process.env.PORTFOLIO_APPROVED_EVIDENCE){await approvedEvidenceChecks(send,evaluate);await send('Browser.close');return;}
  if(process.env.PORTFOLIO_REMEDIATION){await remediationChecks(send,evaluate);await send('Browser.close');return;}
  await approvedEvidenceChecks(send,evaluate);
  const failures=[];
  const pages=['index.html','projects.html','projects/smart-iot-datalogger.html','projects/industrial-plc-iot-integration.html','contact.html','notes.html','projects/smart-rice-machine.html','404.html'];
  const widths=process.env.PORTFOLIO_FOCUSED ? [375,768] : [375,768,1280];
  for(const page of (process.env.PORTFOLIO_FOCUSED ? ['index.html','notes.html'] : pages)) {
    for(const width of widths) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+page});
      for(let i=0;i<80;i++){await sleep(100);if(await evaluate('Boolean(window.PortfolioI18n)'))break;}
      await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('img').forEach(e=>e.loading='eager');Promise.all([document.fonts.ready,...[...document.images].map(e=>e.decode().catch(()=>{}))])");
      for(const language of ['en','ms']) {
        await evaluate("document.querySelectorAll('[data-language]')["+(language==='en'?0:1)+"].click();document.querySelectorAll('details').forEach(e=>e.open=true)");await sleep(300);
        const state=await evaluate("(()=>{const visible=e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('template');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,lang:document.documentElement.lang,missing:[...document.images].filter(e=>visible(e)&&!e.naturalWidth).map(e=>e.getAttribute('src')),outside:[...document.querySelectorAll('main *,nav a,nav button')].filter(e=>visible(e)&&!e.closest('.skip-link')&&!(e.closest('[data-local-scroll]')&&e.closest('[data-local-scroll]')!==e&&['auto','scroll'].includes(getComputedStyle(e.closest('[data-local-scroll]')).overflowX))&&e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.tagName+'.'+e.className),sections:document.querySelectorAll('.plc-article .case-section').length,evidence:document.querySelectorAll('[data-evidence-id]').length};})()");
        const publicText=await evaluate("document.querySelector('main').innerText");
        assert.doesNotMatch(publicText,/\b[EC]\d{2}\b|Publication cleared|Publication pending|Collection progress|Artifacts collected|Pending collection|Documentation pending collection|Excluded from public presentation|Owner-confirmed|Date: Not Verified|Existing Note|Kemajuan pengumpulan|Menunggu pengumpulan|Penerbitan diluluskan|Dikecualikan daripada paparan awam|Tarikh: Belum Disahkan/i,page+' '+language+' public administrative text');
        if(page==='index.html'){
          assert.equal(await evaluate("[...document.querySelectorAll('.certificate-record-id,[data-date-verification=unverified]')].every(e=>!e.getClientRects().length)"),true);
          assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-featured-source]')].map(e=>e.dataset.featuredSource)"),['C19','C01','C03']);
          assert.equal(await evaluate("document.querySelectorAll('[data-certificate-id]').length"),20);
          assert.deepEqual(await evaluate("[...document.querySelectorAll('main > section')].filter(e=>['portfolio','about','skills','certifications','contact'].includes(e.id)).map(e=>e.id)"),['portfolio','about','skills','certifications','contact']);
        }
        if(page==='index.html'||page==='contact.html'){
          const drafts=await evaluate("[...document.querySelectorAll('a[href^=\"mailto:\"],a[href^=\"https://wa.me/\"]')].map(e=>e.href).filter(h=>new URL(h).searchParams.size)");
          for(const href of drafts){const text=[...new URL(href).searchParams.values()].join(' ');assert.match(text,language==='en'?/engineering opportunit|technical role|professional discussion/i:/peluang kerjaya|jawatan teknikal|perbincangan profesional/i);assert.doesNotMatch(text,/deliverables|timeline|project objective|required engineering services|hasil serahan|garis masa|objektif projek/i);}
        }
        const brokenHeadingWords=await evaluate("(()=>{const broken=[];for(const h of document.querySelectorAll('main h1')){const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){for(const m of n.textContent.matchAll(/\\S+/g)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);if(new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size>1)broken.push(m[0]);}}}return broken;})()");
        assert.deepEqual(brokenHeadingWords,[],page+' '+width+' '+language+' heading word breaks');
        results.push({page,width,language,...state});
        if(state.documentWidth>width||state.outside.length||state.missing.length||state.lang!==language)failures.push({page,width,language,...state});
        if(page.includes('industrial')){
          assert.equal(state.sections,11);assert.equal(state.evidence,18);
          await evaluate("document.querySelectorAll('details').forEach(d=>d.open=false)");
          const initial=await evaluate("(()=>{const root=document.querySelector('[data-industrial-case]');const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let words=0,n;while(n=w.nextNode()){const closed=n.parentElement.closest('details:not([open])');if(n.parentElement.closest('[hidden]')||(closed&&!closed.querySelector('summary').contains(n)))continue;const r=document.createRange();r.selectNodeContents(n);if(r.getClientRects().length&&getComputedStyle(n.parentElement).visibility!=='hidden')words+=(n.textContent.trim().match(/\\S+/g)||[]).length;}return {enhanced:root.classList.contains('case-enhanced'),words,width:document.documentElement.scrollWidth};})()");
          assert.equal(initial.enhanced,true);assert.ok(initial.width<=width);
          console.log(JSON.stringify({industrialDefault:{width,language,...initial}}));
          assert.equal(await evaluate("document.querySelectorAll('[data-evidence-record]').length"),18);
          assert.equal(await evaluate("document.querySelectorAll('[data-evidence-view]').length"),8);
          assert.equal(await evaluate("document.querySelectorAll('[data-evidence-generated] img,[data-evidence-generated] iframe').length"),7);
          for(const id of ['overview','architecture','register-mapping','plc-integration']) {
            const clip=await evaluate("(()=>{const r=document.querySelector('#"+id+"').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:Math.min(r.height,1900),scale:1}})()");
            const shot=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:true});fs.writeFileSync(path.join(out,id+'-'+width+'-'+language+'.png'),Buffer.from(shot.data,'base64'));
          }
          const metrics=await send('Page.getLayoutMetrics');const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:metrics.cssContentSize.width,height:metrics.cssContentSize.height,scale:1}});fs.writeFileSync(path.join(out,'industrial-full-'+width+'-'+language+'.png'),Buffer.from(full.data,'base64'));
          for(const component of ['sensors','plc','broker','dashboard','subscriber','database','analytics']) {
            const check=await evaluate("(()=>{const button=document.querySelector('[data-case-node=\""+component+"\"]');button.focus({preventScroll:true});button.click();return {pressed:button.getAttribute('aria-pressed'),panel:document.querySelector('[data-node-panel=\""+component+"\"]').hidden,visibleNodes:[...document.querySelectorAll('[data-case-node]')].filter(e=>!e.hidden).length,panels:[...document.querySelectorAll('[data-node-panel]')].filter(e=>!e.hidden).length,focus:document.activeElement===button,outline:getComputedStyle(button).outlineStyle};})()");
            assert.equal(check.pressed,'true');assert.equal(check.panel,false);assert.equal(check.visibleNodes,7);assert.equal(check.panels,1);assert.equal(check.focus,true);
          }
          await evaluate("document.querySelector('[data-protocol-reference]').open=true");
          for(const [variant,fields] of Object.entries({ascii:['start','address','function','data','lrc','end'],rtu:['address','function','data','crc'],tcp:['transaction','protocol','length','unit','function','data']})) {
            await evaluate("document.querySelector('[name=modbus-reference][value="+variant+"]').click()");
            for(const field of fields) {
              const check=await evaluate("(()=>{const button=document.querySelector('[data-case-field=\""+field+"\"][data-variant="+variant+"]');button.focus({preventScroll:true});button.click();return {pressed:button.getAttribute('aria-pressed'),panel:document.querySelector('#frame-"+variant+"-"+field+"-detail').hidden,variants:[...document.querySelectorAll('[data-frame]')].filter(e=>!e.hidden).map(e=>e.dataset.frame),focus:document.activeElement===button};})()");
              assert.equal(check.pressed,'true');assert.equal(check.panel,false);assert.deepEqual(check.variants,[variant]);assert.equal(check.focus,true);
            }
            const scroll=await evaluate("(()=>{const e=document.querySelector('[data-frame="+variant+"] [data-local-scroll]');e.scrollLeft=e.scrollWidth;return {right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left,scroll:e.scrollLeft,required:e.scrollWidth>e.clientWidth};})()");
            assert.ok(scroll.left>=0&&scroll.right<=width+1);if(scroll.required)assert.ok(scroll.scroll>0);
          }
          await evaluate("document.querySelector('[name=modbus-reference][value=ascii]').click()");
          assert.equal(await evaluate("document.querySelector('[data-case-field=end][data-variant=ascii]').getAttribute('aria-pressed')"),'true');
          const other=language==='en'?'ms':'en';
          await evaluate("document.querySelector('[data-language="+other+"]').click()");
          assert.equal(await evaluate("document.querySelector('[data-case-field=end][data-variant=ascii]').getAttribute('aria-pressed')"),'true');
          assert.equal(await evaluate("document.querySelector('[data-case-node=analytics]').getAttribute('aria-pressed')"),'true');
          await evaluate("document.querySelector('[data-language="+language+"]').click()");
          // Real keyboard activation, not only synthetic click handlers.
          await evaluate("document.querySelector('[data-case-node=plc]').focus({preventScroll:true})");
          await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
          assert.equal(await evaluate("document.querySelector('[data-case-node=plc]').getAttribute('aria-pressed')"),'true');
          await evaluate("document.querySelector('[data-case-field=lrc][data-variant=ascii]').focus({preventScroll:true})");
          await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
          assert.equal(await evaluate("document.querySelector('[data-case-field=lrc][data-variant=ascii]').getAttribute('aria-pressed')"),'true');
          const ax=await send('Accessibility.getFullAXTree');assert.deepEqual(ax.nodes.filter(n=>!n.ignored&&['button','radio'].includes(n.role?.value)&&!n.name?.value).map(n=>n.role.value),[]);
          await evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)");
          assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
        }
      }
    }
  }

  await send('Emulation.setDeviceMetricsOverride',{width:375,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/projects/industrial-plc-iot-integration.html'});await sleep(700);
  assert.equal(await evaluate("document.querySelector('[data-protocol-reference]').open"),false);
  await evaluate("document.querySelector('[data-protocol-reference]').open=true");
  const fallback=await evaluate("({lang:document.documentElement.lang,enhanced:document.querySelector('[data-industrial-case]').classList.contains('case-enhanced'),frames:[...document.querySelectorAll('[data-frame]')].filter(e=>e.getBoundingClientRect().height).length,nodes:[...document.querySelectorAll('[data-node-panel]')].filter(e=>e.getBoundingClientRect().height).length,fields:[...document.querySelectorAll('[data-field-panel]')].filter(e=>e.getBoundingClientRect().height).length,evidence:document.querySelectorAll('[data-evidence-id]').length,width:document.documentElement.scrollWidth})");
  assert.equal(await evaluate("document.querySelectorAll('[data-evidence-fallback] img').length"),7);
  assert.equal(await evaluate("document.querySelectorAll('#dashboard img').length"),1);
  assert.equal(await evaluate("document.querySelectorAll('[data-evidence-fallback] a[download]').length"),8);
  assert.equal(await evaluate("document.querySelectorAll('[data-excluded-evidence] a,[data-excluded-evidence] img').length"),0);
  assert.equal(fallback.lang,'en');assert.equal(fallback.enhanced,false);assert.equal(fallback.frames,3);assert.equal(fallback.nodes,7);assert.equal(fallback.fields,16);assert.equal(fallback.evidence,18);assert.ok(fallback.width<=375);
  assert.doesNotMatch(await evaluate("document.querySelector('main').innerText"),/\bE\d{2}\b|Collection progress|Pending collection|Publication cleared/);
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/index.html'});await sleep(400);
  await evaluate("document.querySelectorAll('#certificate-inventory details').forEach(e=>e.open=true)");
  assert.equal(await evaluate("document.querySelectorAll('[data-certificate-id]').length"),20);
  assert.equal(await evaluate("document.querySelectorAll('[data-cert-view]').length"),20);
  assert.equal(await evaluate("[...document.querySelectorAll('.certificate-record-id,[data-date-verification=unverified]')].every(e=>!e.getClientRects().length)"),true);
  assert.equal(await evaluate('document.documentElement.lang'),'en');
  await send('Emulation.setScriptExecutionDisabled',{value:false});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/projects/industrial-plc-iot-integration.html'});await sleep(500);
  const motion=await evaluate("({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,transition:getComputedStyle(document.querySelector('[data-case-node]')).transitionDuration,animation:getComputedStyle(document.querySelector('[data-case-field]')).animationName})");
  assert.equal(motion.reduced,true);assert.equal(motion.transition,'0s');assert.equal(motion.animation,'none');
  console.log(JSON.stringify({industrialFallback:fallback,reducedMotion:motion}));
  await send('Emulation.setEmulatedMedia',{features:[]});
  // Exercise cleared-state interactions using only in-memory server fixtures.
  const viewerChecks=[];
  for(const width of [375,768,1280]) for(const language of ['en','ms']) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/projects/industrial-plc-iot-integration.html'});await sleep(450);
    await evaluate("document.querySelector('[data-language="+language+"]').click()");
    assert.equal(await evaluate("window.portfolioEvidence!==null"),true);
    await evaluate("window.portfolioEvidence.open('E07',document.querySelector('[data-language=en]'))");
    assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open"),false);
    await evaluate("(()=>{const r=document.querySelector('[data-evidence-id=E01]');Object.assign(r.dataset,{publication:'cleared',asset:'/fixtures/approved.png',format:'png'});window.portfolioEvidence.refresh();})()");
    await evaluate("document.querySelector('[data-evidence-id=E01] button').focus();document.querySelector('[data-evidence-id=E01] button').click();document.querySelector('[data-dialog-body] img').decode()");
    assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open&&document.querySelector('[data-dialog-body] img').naturalWidth===1"),true);
    await evaluate("document.querySelector('[data-zoom-in]').click()");assert.equal(await evaluate("document.querySelector('[data-dialog-body] img').style.width"),'150%');
    await evaluate("document.querySelector('[data-zoom-out]').click();document.querySelector('[data-zoom-reset]').click()");assert.equal(await evaluate("document.querySelector('[data-dialog-body] img').style.width"),'100%');
    const opposite=language==='en'?'ms':'en';await evaluate("document.querySelector('[data-language="+opposite+"]').click()");assert.equal(await evaluate("document.querySelector('[data-evidence-dialog]').open"),true);
    assert.equal(await evaluate("document.querySelector('[data-dialog-body] img').alt===document.querySelector('[data-evidence-id=E01] [data-evidence-title]').textContent.trim()"),true);
    await evaluate("document.querySelector('[data-language="+language+"]').click();document.querySelector('[data-viewer-close]').focus()");
    for(let i=0;i<9;i++){await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});const focus=await evaluate("({inside:document.querySelector('[data-evidence-dialog]').contains(document.activeElement),tag:document.activeElement.tagName,label:document.activeElement.textContent.slice(0,60)})");assert.equal(focus.inside,true,JSON.stringify({i,...focus}));}
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(50);
    assert.equal(await evaluate("!document.querySelector('[data-evidence-dialog]').open&&document.activeElement===document.querySelector('[data-evidence-id=E01] button')"),true);
    await evaluate("(()=>{const r=document.querySelector('[data-evidence-id=E04]');Object.assign(r.dataset,{publication:'cleared',asset:'/fixtures/approved.pdf',format:'pdf'});window.portfolioEvidence.refresh();document.querySelector('[data-evidence-id=E04] button').click();})()");
    assert.equal(await evaluate("document.querySelector('[data-dialog-body] iframe').getAttribute('src')"),'/fixtures/approved.pdf');
    assert.equal(await evaluate("document.querySelector('[data-dialog-body] a[download]').getAttribute('href')"),'/fixtures/approved.pdf');
    assert.equal(await evaluate("document.querySelector('[data-dialog-body] a[target=_blank]').getAttribute('href')"),'/fixtures/approved.pdf');
    await evaluate("document.querySelector('[data-dialog-body] iframe').remove();document.querySelector('[data-viewer-close]').click()");
    await evaluate("(()=>{const r=document.querySelector('[data-evidence-id=E11]');Object.assign(r.dataset,{publication:'cleared',asset:'/fixtures/approved.json',format:'json'});window.portfolioEvidence.refresh();window.portfolioEvidence.open('E11',document.querySelector('[data-evidence-id=E11] [data-inline-copy]'));})()");await sleep(150);
    assert.equal(await evaluate("document.querySelector('[data-dialog-body] pre').textContent.includes('TEST FIXTURE ONLY')&&document.querySelectorAll('[data-dialog-body] img').length===0&&document.querySelectorAll('[data-dialog-body] .json-key').length>0"),true);
    await evaluate("window.fixtureCopied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.fixtureCopied=value;}}});document.querySelector('[data-copy-json]').click()");await sleep(30);
    assert.equal(await evaluate("JSON.parse(window.fixtureCopied).value"),12);
    await evaluate("navigator.clipboard.writeText=async()=>{throw Error('Denied')};document.querySelector('[data-copy-json]').click()");await sleep(30);
    assert.equal(await evaluate("document.activeElement===document.querySelector('[data-dialog-body] pre')&&getSelection().toString().includes('TEST FIXTURE ONLY')"),true);
    await evaluate("document.querySelector('[data-language="+opposite+"]').click()");
    assert.equal(await evaluate("document.querySelector('[data-viewer-status]').textContent===document.querySelector('[data-evidence-text=copy-failed]').textContent.trim()"),true);
    await evaluate("document.querySelector('[data-viewer-close]').click();document.querySelector('[data-evidence-id=E11]').dataset.asset='/fixtures/broken.json';window.portfolioEvidence.refresh();window.portfolioEvidence.open('E11',document.querySelector('[data-evidence-id=E11] [data-inline-copy]'))");await sleep(100);
    assert.equal(await evaluate("document.querySelector('[data-copy-json]').hidden"),true);
    await evaluate("document.querySelector('[data-viewer-close]').click()");
    await evaluate("document.querySelector('[data-evidence-id=E11]').dataset.asset='/fixtures/slow.json';window.portfolioEvidence.refresh();window.portfolioEvidence.open('E11',document.querySelector('[data-evidence-id=E11] [data-inline-copy]'));document.querySelector('[data-viewer-close]').click()");await sleep(400);
    assert.equal(await evaluate("!document.querySelector('[data-evidence-dialog]').open&&document.querySelector('[data-dialog-body]').children.length===0"),true,'late JSON failure must not reopen the viewer');
    await evaluate("window.portfolioEvidence.open('E11',document.querySelector('[data-evidence-id=E11] [data-inline-copy]'));document.querySelector('[data-viewer-close]').click();document.querySelector('[data-evidence-id=E01] button').click()");await sleep(400);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-dialog-body] a')].map(e=>e.getAttribute('href'))"),['/fixtures/approved.png','/fixtures/approved.png'],'late JSON links must not contaminate a new image preview');
    await evaluate("document.querySelector('[data-viewer-close]').click()");
    for(const id of ['E04','E07']) {
      await evaluate("(()=>{const r=document.querySelector('[data-evidence-id="+id+"]');Object.assign(r.dataset,{publication:'cleared',referencePublication:'cleared',asset:'/fixtures/approved.pdf',format:'pdf'});const c=document.querySelector('[data-reference-family="+id+"] [data-reference-content]');c.innerHTML='<button type=button data-register-choice=a aria-pressed=false>TEST A</button><button type=button data-register-choice=b aria-pressed=false>TEST B</button><dl data-register-detail=a><dt>Test parameter</dt><dd>Fixture only</dd></dl><dl data-register-detail=b><dt>Verification status</dt><dd>Unverified test fixture</dd></dl>';window.portfolioEvidence.refresh();document.querySelector('[data-reference-family="+id+"] [data-register-choice=b]').click();})()");
      assert.equal(await evaluate("document.querySelector('[data-reference-family="+id+"] [data-register-choice=b]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-reference-family="+id+"] [data-register-detail=a]').hidden"),true);
    }
    await evaluate("document.querySelector('[data-language="+opposite+"]').click()");assert.equal(await evaluate("document.querySelector('[data-reference-family=E07] [data-register-choice=b]').getAttribute('aria-pressed')"),'true');
    await evaluate("document.querySelector('[data-evidence-id=E01]').dataset.publication='unknown'");assert.equal(await evaluate("window.portfolioEvidence.refresh()"),false);
    await evaluate("document.querySelector('[data-evidence-id=E01]').dataset.publication='cleared';document.querySelector('[data-evidence-id=E08]').dataset.collection='collected'");assert.equal(await evaluate("window.portfolioEvidence.refresh()"),false,'incomplete newly collected markup must fail closed');
    assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
    viewerChecks.push({width,language,image:true,pdfFallback:true,json:true,registerFamilies:2});
  }
  assert.deepEqual(evidenceRequests,[],'pending industrial originals must never be requested');
  console.log(JSON.stringify({viewerChecks,unauthorizedEvidenceRequests:evidenceRequests.length}));
  if(!process.env.PORTFOLIO_FOCUSED) {
    for(const width of [719,720,721,722,959,960,961,962]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/index.html'});await sleep(450);
      for(const language of ['en','ms']) {
        await evaluate("document.querySelectorAll('[data-language]')["+(language==='en'?0:1)+"].click()");await sleep(200);
        const before=await evaluate("({width:document.documentElement.scrollWidth,toggle:getComputedStyle(document.querySelector('.nav-toggle')).display})");
        if(before.width>width)failures.push({boundary:width,language,...before});
        if(before.toggle!=='none') {
          await evaluate("document.querySelector('.nav-toggle').click()");await sleep(400);
          const open=await evaluate("({expanded:document.querySelector('.nav-toggle').getAttribute('aria-expanded'),width:document.documentElement.scrollWidth,links:[...document.querySelectorAll('.nav-links a')].every(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility==='visible')})");
          assert.equal(open.expanded,'true');assert.equal(open.links,true);assert.ok(open.width<=width);
          await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
          assert.equal(await evaluate("document.activeElement===document.querySelector('.nav-toggle')&&document.querySelector('.nav-toggle').getAttribute('aria-expanded')==='false'"),true);
        }
      }
    }
  }
  fs.writeFileSync(path.join(out,'responsive-results.json'),JSON.stringify({results,failures,exceptions},null,2));
  console.log(JSON.stringify({combinations:results.length,failures,exceptions,report:out}));
  assert.deepEqual(failures,[]);assert.deepEqual(exceptions,[]);
  await layoutRepairs(send,evaluate);
  await remediationChecks(send,evaluate);
  await send('Browser.close');
}
test('portfolio layouts, languages and navigation boundaries in Edge',{timeout:360000,skip:!fs.existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')},async()=>{try{await main();}finally{ws?.close();browser?.kill();await new Promise(resolve=>server.close(resolve));}});
