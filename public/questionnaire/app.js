(() => {
 'use strict';
 const config=document.getElementById('questionnaire-data');if(!config)return;
 const {data,lang}=JSON.parse(config.textContent);
 const $=id=>document.getElementById(id);
 const scenarioButtons=[...document.querySelectorAll('[data-scenario]')],stepButtons=[...document.querySelectorAll('[data-step]')];
 let scenario='known',step=null,decision=null;
 const scenarioData=()=>data.scenarios.find(s=>s.id===scenario);
 // Page text can never supply an executable or off-site evidence destination.
 function sourceUrl(value){switch(value){
  case '/methode/':return '/methode/';
  case '/en/method/':return '/en/method/';
  case '/travailler-ensemble/':return '/travailler-ensemble/';
  case '/travailler-ensemble/#suivi':return '/travailler-ensemble/#suivi';
  case '/en/working-together/':return '/en/working-together/';
  default:return '/';
 }}
 function fromURL(){const p=new URL(location.href).searchParams;scenario=data.scenarios.some(s=>s.id===p.get('scenario'))?p.get('scenario'):'known';step=data.steps.some(s=>s.id===p.get('step'))?p.get('step'):null;decision=['0','1'].includes(p.get('decision'))?Number(p.get('decision')):null;}
 function url(push=false){const u=new URL(location.href);u.searchParams.set('scenario',scenario);step?u.searchParams.set('step',step):u.searchParams.delete('step');decision===null?u.searchParams.delete('decision'):u.searchParams.set('decision',String(decision));if(push)history.pushState(null,'',u);const other=document.querySelector('header.site [data-langue]');if(other){const target=new URL(other.getAttribute('href'),location.origin);target.search=u.search;target.hash=step?'#explorer':'';other.setAttribute('href',target.pathname+target.search+target.hash);}}
 function render(focus=false){const s=scenarioData();$('q-question').textContent=s.question[lang];$('q-badge').textContent=s.badge[lang];
  for(const b of scenarioButtons)b.setAttribute('aria-pressed',String(b.dataset.scenario===scenario));
  for(const b of stepButtons)b.setAttribute('aria-expanded',String(b.dataset.step===step));
  $('q-panel').hidden=!step;document.querySelector('.q-workspace').classList.toggle('has-panel',!!step);
  if(step){const index=data.steps.findIndex(x=>x.id===step),item=data.steps[index];$('q-step-title').textContent=item.title[lang];$('q-step-tool').textContent=item.tool[lang];
   const pending=lang==='fr'?'Choisissez une décision à l’étape de revue pour voir la suite.':'Choose a decision at the review step to see what follows.';
   $('q-step-body').textContent=[s.context[lang],s.sources[lang],s.draft[lang],s.decision[lang],decision===null?pending:s.results[decision][lang],decision===null?pending:s.reuse[decision][lang]][index];
   $('q-decisions').replaceChildren();$('q-decision-status').textContent='';
   if(step==='review')s.choices.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c[lang];b.dataset.decision=String(i);b.setAttribute('aria-pressed',String(decision===i));b.addEventListener('click',()=>{decision=i;url(true);render();$('q-decision-status').textContent=s.results[i][lang];});$('q-decisions').append(b);});
   if((step==='response'||step==='reuse')&&decision===null){const b=document.createElement('button');b.type='button';b.textContent=lang==='fr'?'Voir la décision humaine':'See the human decision';b.addEventListener('click',()=>{step='review';url(true);render(true);});$('q-decisions').append(b);}
   if(step==='review'&&decision!==null)$('q-decision-status').textContent=s.results[decision][lang];
   $('q-evidence-title').textContent=s.evidenceTitle[lang];$('q-evidence-body').textContent=s.evidence[lang];$('q-source').href=sourceUrl(s.source[lang]);$('q-evidence').open=false;
   if(focus){$('q-step-title').focus({preventScroll:true});if(innerWidth<900)$('q-panel').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  }url();
 }
 scenarioButtons.forEach(b=>b.addEventListener('click',()=>{scenario=b.dataset.scenario;decision=null;url(true);render();}));
 stepButtons.forEach(b=>b.addEventListener('click',()=>{step=b.dataset.step;url(true);render(true);}));
 $('q-close').addEventListener('click',()=>{const previous=step;step=null;url(true);render();stepButtons.find(b=>b.dataset.step===previous)?.focus();});
 addEventListener('popstate',()=>{fromURL();render();});fromURL();render();
})();
