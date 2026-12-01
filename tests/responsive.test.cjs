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
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(req.url.split('?')[0]);
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (error, data) => {
    if (error) return res.writeHead(404).end();
    res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf'})[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});
let browser, ws, sequence = 0;
const pending = new Map(), results = [], exceptions = [];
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
    if (message.method==='Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    const operation=pending.get(message.id);
    if (operation) { clearTimeout(operation.timer); pending.delete(message.id); message.error ? operation.reject(message.error) : operation.resolve(message.result); }
  };
  ws.onclose = () => { for (const operation of pending.values()) operation.reject(Error('Browser closed')); };
  const send=(method,params={})=>new Promise((resolve,reject)=>{ const id=++sequence; const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000); pending.set(id,{resolve,reject,timer}); ws.send(JSON.stringify({id,method,params})); });
  const evaluate=async expression=>{ const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(value.exceptionDetails) throw Error(JSON.stringify(value.exceptionDetails)); return value.result.value; };
  await send('Page.enable'); await send('Runtime.enable');

  const failures=[];
  const pages=['index.html','projects.html','projects/smart-iot-datalogger.html','projects/industrial-plc-iot-integration.html','contact.html','notes.html','projects/smart-rice-machine.html','404.html'];
  const widths=process.env.PORTFOLIO_FOCUSED ? [375,768] : [375,768,1280];
  for(const page of (process.env.PORTFOLIO_FOCUSED ? ['index.html','notes.html'] : pages)) {
    for(const width of widths) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+page});
      for(let i=0;i<80;i++){await sleep(100);if(await evaluate('Boolean(window.PortfolioI18n)'))break;}
      await evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('img').forEach(e=>e.loading='eager');Promise.all([...document.images].map(e=>e.decode().catch(()=>{})));document.fonts.ready");
      for(const language of ['en','ms']) {
        await evaluate("document.querySelectorAll('[data-language]')["+(language==='en'?0:1)+"].click();document.querySelectorAll('details').forEach(e=>e.open=true)");await sleep(300);
        const state=await evaluate("(()=>{const visible=e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('template');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,lang:document.documentElement.lang,missing:[...document.images].filter(e=>visible(e)&&!e.naturalWidth).map(e=>e.getAttribute('src')),outside:[...document.querySelectorAll('main *,nav a,nav button')].filter(e=>visible(e)&&!e.closest('.skip-link')&&e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.tagName+'.'+e.className),sections:document.querySelectorAll('.plc-article .case-section').length,evidence:document.querySelectorAll('[data-evidence-id]').length};})()");
        results.push({page,width,language,...state});
        if(state.documentWidth>width||state.outside.length||state.missing.length||state.lang!==language)failures.push({page,width,language,...state});
        if(page.includes('industrial')){assert.equal(state.sections,11);assert.equal(state.evidence,18);}
      }
    }
  }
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
  await send('Browser.close');
}
test('portfolio layouts, languages and navigation boundaries in Edge',{timeout:180000,skip:!fs.existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')},async()=>{try{await main();}finally{ws?.close();browser?.kill();await new Promise(resolve=>server.close(resolve));}});
