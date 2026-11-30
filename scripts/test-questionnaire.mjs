import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.QUESTIONNAIRE_BASE||'http://127.0.0.1:4330';
const evidence=new URL('../questionnaire-evidence/',import.meta.url);await mkdir(evidence,{recursive:true});
const data=await (await fetch(base+'/sales-questionnaire.json')).json();
const report={checkedAt:new Date().toISOString(),steps:0,decisions:0,layouts:0,entryLinks:0,noJS:0,errors:[],httpErrors:[]};
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.httpErrors.push({url:r.url(),status:r.status()});});
 for(const [lang,route] of [['fr','/questionnaires-commerciaux/'],['en','/en/sales-questionnaires/']]){
  await page.goto(base+route);assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('main').count(),1);assert.equal(await page.locator('header.site').count(),1);assert.equal(await page.locator('#q-panel').isVisible(),false);
  for(const s of data.scenarios){await page.locator(`[data-scenario="${s.id}"]`).click();assert.equal(await page.locator('#q-question').textContent(),s.question[lang]);
   for(const step of data.steps){await page.locator(`[data-step="${step.id}"]`).click();assert.equal(await page.locator('#q-step-title').textContent(),step.title[lang]);assert.ok((await page.locator('#q-step-body').textContent()).length>20);report.steps++;}
   await page.locator('[data-step="review"]').click();
   for(let decision=0;decision<2;decision++){
    await page.locator(`[data-decision="${decision}"]`).click();assert.equal(await page.locator('#q-decision-status').textContent(),s.results[decision][lang]);
    await page.locator('[data-step="response"]').click();assert.equal(await page.locator('#q-step-body').textContent(),s.results[decision][lang]);
    await page.locator('[data-step="reuse"]').click();assert.equal(await page.locator('#q-step-body').textContent(),s.reuse[decision][lang]);
    await page.locator('#q-evidence summary').click();assert.equal(await page.locator('#q-evidence-body').textContent(),s.evidence[lang]);
    assert.equal(await page.locator('#q-source').getAttribute('href'),s.source[lang]);report.decisions++;await page.locator('[data-step="review"]').click();
   }
  }
  await page.locator('#q-close').click();assert.equal(await page.locator('#q-panel').isVisible(),false);
  // Keyboard activation and restored state.
  await page.locator('[data-step="sources"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#q-panel').isVisible(),true);
  await page.reload();assert.equal(new URL(page.url()).searchParams.get('step'),'sources');assert.equal(await page.locator('#q-step-title').textContent(),data.steps[1].title[lang]);
  for(const width of [1440,1024,768,390,320])for(const mode of ['dark','light'])for(const detail of [false,true]){
   await page.setViewportSize({width,height:900});await page.goto(base+route+(detail?'?scenario=unsupported&step=review&decision=0':''));await page.evaluate(mode=>document.documentElement.dataset.mode=mode,mode);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${lang} ${width} ${mode} ${detail}`);report.layouts++;
  }
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:new URL(`${lang}-overview.png`,evidence).pathname,fullPage:true});
  await page.locator('[data-scenario="conflict"]').click();await page.locator('[data-step="review"]').click();await page.evaluate(()=>document.documentElement.dataset.mode='light');await page.screenshot({path:new URL(`${lang}-review-light.png`,evidence).pathname,fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.goto(base+route);await page.screenshot({path:new URL(`${lang}-mobile.png`,evidence).pathname,fullPage:true});
  const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});await nojs.goto(base+route+(lang==='fr'?'lecture/':'read/'));
  for(const s of data.scenarios){assert.equal(await nojs.locator(`#${s.id}`).count(),1);for(const step of data.steps.slice(0,4))assert.equal(await nojs.locator(`#${s.id}-${step.id}`).count(),1);assert.ok((await nojs.locator(`#${s.id}`).textContent()).includes(s.results[1][lang]));report.noJS++;}
  assert.equal(await nojs.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await nojs.close();
 }
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/questionnaires-commerciaux/?scenario=learned&step=reuse&decision=0&source=email');await page.locator('header.site [data-langue]').click();assert.equal(new URL(page.url()).pathname,'/en/sales-questionnaires/');assert.equal(new URL(page.url()).searchParams.get('source'),'email');assert.equal(await page.locator('#q-step-body').textContent(),data.scenarios[4].reuse[0].en);
 for(const route of ['/','/cas-usages/','/en/','/en/use-cases/']){await page.goto(base+route);await page.locator('.questionnaire-entry').click();await page.locator('[data-scenario="known"]').waitFor();report.entryLinks++;}
 for(const route of ['/direction-commerciale/','/en/sales/','/qualite-conformite/','/en/quality-compliance/']){await page.goto(base+route);await page.locator('#cas-questionnaires a').click();await page.locator('[data-scenario="known"]').waitFor();report.entryLinks++;}
 await page.goto(base+'/');await page.locator('.questionnaire-entry').screenshot({path:new URL('homepage-entry.png',evidence).pathname});
 // Corrupt the embedded corpus to ensure it cannot create an executable link.
 const adversarial=await browser.newPage();
 await adversarial.route(base+'/questionnaires-commerciaux/',async route=>{
  const response=await route.fetch();let body=await response.text();
  body=body.replace(/(<script[^>]+id="questionnaire-data"[^>]*>)([\s\S]*?)(<\/script>)/,(_,start,json,end)=>{
   const payload=JSON.parse(json);payload.data.scenarios[0].source.fr='javascript:globalThis.questionnaireInjected=true';
   return start+JSON.stringify(payload).replace(/</g,'\\u003c')+end;
  });await route.fulfill({response,body});
 });
 await adversarial.goto(base+'/questionnaires-commerciaux/');await adversarial.locator('[data-step="sources"]').click();
 assert.equal(await adversarial.locator('#q-source').getAttribute('href'),'/');
 assert.equal(await adversarial.evaluate(()=>globalThis.questionnaireInjected),undefined);
 await adversarial.close();report.securityTests=1;
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);report.pass=true;
}catch(error){report.pass=false;report.failure=error.stack;throw error;}
finally{await writeFile(new URL('results.json',evidence),JSON.stringify(report,null,2)+'\n');await browser.close();console.log(JSON.stringify(report));}
