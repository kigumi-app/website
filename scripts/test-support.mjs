import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.SUPPORT_BASE || 'http://127.0.0.1:4328';
const pack=JSON.parse(await readFile(new URL('../src/data/support.json',import.meta.url),'utf8'));
const evidence=new URL('../support-evidence/',import.meta.url);
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch();
const errors=[],external=[],httpErrors=[];
const report={checkedAt:new Date().toISOString(),states:0,choices:0,dialogs:0,layouts:0,entryLinks:0,staticStates:0,errors,external,httpErrors};
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url());});
page.on('response',r=>{if(r.status()>=400)httpErrors.push(r.url());});
const routes={fr:'/service-client/',en:'/en/recurring-services/'};
try{
 for(const lang of ['fr','en']){
  await page.goto(base+routes[lang]);await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('header.site').count(),1);
  assert.equal(await page.locator('footer.site').count(),1);
  assert.equal(await page.locator('main').count(),1);
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('.masthead').count(),0);
  assert.equal(await page.locator('[data-journey-step]').count(),6);
  assert.equal(await page.locator('[data-command="reset"],[data-command="back"]').count(),0);
  assert.equal(await page.locator('header.site .menu a.on').getAttribute('href'),lang==='fr'?'/cas-usages/':'/en/use-cases/');
  for(let i=0;i<6;i++){
   await page.locator(`[data-journey-step="${i}"]`).click();
   assert.equal(await page.locator('#stage-title').textContent(),pack.journey[i].title[lang]);
  }
  for(const [id,placement] of [['repetition','routine'],['expertise','context'],['escalation','defect']]){
   await page.locator(`[data-pain="${id}"]`).click();
   assert.equal(new URL(page.url()).searchParams.get('s'),placement);
  }
  const seen=new Set();
  for(const scenario of pack.scenarios){
   const queue=[{id:scenario.start,path:[]}];
   while(queue.length){
    const {id,path}=queue.shift();if(seen.has(scenario.id+':'+id))continue;seen.add(scenario.id+':'+id);
    const node=scenario.nodes[id];
    await page.goto(base+routes[lang]+`?s=${scenario.id}&p=${path.join('.')}&detail=1#explorer`);
    assert.equal(await page.locator('#stage-title').textContent(),node.title[lang]);report.states++;
    for(const [index,action] of node.actions.entries()){
     await page.locator(`[data-choice="${index}"]`).click();
     assert.equal(await page.locator('#stage-title').textContent(),scenario.nodes[action.to].title[lang]);
     report.choices++;await page.goBack();
     queue.push({id:action.to,path:[...path,index]});
    }
    for(const artifact of node.artifacts){
     if(seen.has('artifact:'+artifact))continue;seen.add('artifact:'+artifact);
     await page.locator(`[data-evidence="${artifact}"]`).click();
     assert.equal(await page.locator('dialog .document-body').textContent(),pack.artifacts[artifact].body[lang]);
     await page.keyboard.press('Escape');report.dialogs++;
    }
   }
  }
  for(const width of [1440,1024,768,390,320])for(const mode of ['dark','light']){
   await page.setViewportSize({width,height:900});
   for(const query of ['', '?s=journey&j=next&detail=1', '?s=context&p=0.0&detail=1']){
    await page.goto(base+routes[lang]+query);await page.evaluate(mode=>document.documentElement.dataset.mode=mode,mode);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${lang} ${width} ${mode} ${query}`);
    report.layouts++;
   }
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+routes[lang]);await page.screenshot({path:new URL(`support-${lang}-desktop.png`,evidence).pathname,fullPage:true});
  await page.evaluate(()=>document.documentElement.dataset.mode='light');
  await page.locator('[data-journey-step="5"]').click();await page.screenshot({path:new URL(`support-${lang}-light.png`,evidence).pathname,fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.goto(base+routes[lang]);
  await page.screenshot({path:new URL(`support-${lang}-mobile.png`,evidence).pathname,fullPage:true});
  await page.locator('#burger').click();assert.equal(await page.locator('#burger').getAttribute('aria-expanded'),'true');
  await page.locator('#burger').click();
  const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await nojs.goto(base+routes[lang]);assert.equal(await nojs.locator('h1').textContent(),pack.ui.title[lang]);
  await nojs.goto(base+routes[lang]+(lang==='fr'?'lecture/':'read/'));
  for(const scenario of pack.scenarios)for(const id of Object.keys(scenario.nodes)){
   assert.equal(await nojs.locator(`#${scenario.id}-${id}`).count(),1);report.staticStates++;
  }
  assert.equal(await nojs.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(await nojs.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].map(a=>a.hash.slice(1)).filter(id=>!document.getElementById(id))),[]);
  await nojs.close();
 }
 // Header language switch keeps the scenario, path, panel and outreach attribution.
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(base+'/service-client/?s=context&p=0.0&detail=1&intent=expertise&source=email#explorer');
 await page.locator('header.site [data-langue]').click();
 assert.equal(new URL(page.url()).pathname,routes.en);
 assert.equal(new URL(page.url()).searchParams.get('p'),'0.0');
 assert.equal(new URL(page.url()).searchParams.get('source'),'email');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.locator('#stage-title').textContent(),pack.scenarios.find(s=>s.id==='context').nodes.review.title.en);
 for(const route of ['/','/cas-usages/','/en/','/en/use-cases/']){
  await page.goto(base+route);const card=page.locator('a.card').filter({has:page.locator('.support-badge')});
  assert.equal(await card.count(),1);assert.equal(await card.locator('.support-preview').count(),1);
  await card.click();assert.ok(Object.values(routes).includes(new URL(page.url()).pathname));report.entryLinks++;
 }
 for(const route of ['/direction-relation-client/','/en/customer-relations/'])for(const [section,scenario] of [['cas-service-client','routine'],['cas-documentation','context']]){
  await page.goto(base+route);await page.locator(`#${section} a`).click();
  assert.equal(new URL(page.url()).searchParams.get('s'),scenario);
  assert.equal(await page.locator('#step-panel').count(),1);report.entryLinks++;
 }
 await page.goto(base+'/');await page.screenshot({path:new URL('homepage-entry.png',evidence).pathname,fullPage:true});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(httpErrors,[]);
 report.pass=true;
}catch(error){report.pass=false;report.failure=error.stack;throw error;}
finally{await writeFile(new URL('results.json',evidence),JSON.stringify(report,null,2)+'\n');await browser.close();console.log(JSON.stringify(report));}
