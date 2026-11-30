(() => {
  'use strict';
  const pack = globalThis.SUPPORT_PACK, engine = globalThis.SUPPORT_ENGINE;
  const root = document.getElementById('app');
  const pageLang = root.dataset.lang;
  const readingUrl = () => pageLang === 'fr' ? '/service-client/lecture/' : '/en/recurring-services/read/';
  const replay = () => { const q = new URLSearchParams(location.search); q.set('lang', pageLang); return engine.replay(q.toString()); };
  const updateLanguageLink = () => { const link=document.querySelector('header.site [data-langue]'); if(link){const q=new URLSearchParams(location.search);q.delete('lang');link.search=q.toString();link.hash=location.hash;} };
  const dialog = document.getElementById('evidence-dialog');
  let state = replay();
  let evidenceInvoker = null;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t = value => value[state.lang];
  const u = key => t(pack.ui[key]);
  const toolName = tool => tool.split(' · ').map(name => name === 'Human' ? t(pack.ui.actors.Human) : name === 'Knowledge' ? t(pack.ui.actors.Knowledge) : name).join(' · ');
  const mark = tool => `<span class="tool-mark" aria-hidden="true">${({Freshdesk:'F',Slack:'S',GitHub:'G',Knowledge:'K',Human:'H'})[tool]}</span>`;
  const emailHref = () => 'mailto:' + pack.contact.email + '?subject=' + encodeURIComponent(state.lang === 'fr' ? 'Échange de 45 minutes · Processus support' : '45-minute conversation · Support workflow');
  const book = (placement, label = u('cta'), cls = 'booking-link') => `<a class="${cls}" data-book="${placement}" href="${esc(pack.contact.bookingUrl)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> · ${u('calendarNote')}</span></a>`;
  const track = (name, extra = {}) => globalThis.SUPPORT_ANALYTICS?.track(name, {
    lang: state.lang, scenario: state.overview ? 'journey' : state.scenario.id,
    step: state.overview ? pack.journey[state.journeyIndex].id : state.nodeId,
    intent: state.intent, source: state.source, ...extra
  });
  function impactView(id, compact = false) {
    const item=typeof id==='string'?pack.impacts[id]:id;
    return `<dl class="impact-grid">${(compact?[['benefit','benefit'],['metric','measure']]:[['prepare','prepares'],['decide','decides'],['benefit','benefit'],['metric','measure']]).map(([key,label])=>`<div class="impact-${key}"><dt>${u(label)}</dt><dd>${t(item[key])}</dd></div>`).join('')}</dl>`;
  }
  function journeyMap() {
    return `<section class="workflow-map journey-map" id="workflow-map" aria-labelledby="workflow-title"><div class="map-intro"><div><h2 id="workflow-title">${u('journeyTitle')}</h2><p class="case-setup">${u('caseSetup')}</p><p class="map-instruction">${u('journeyHint')}</p></div></div><ol class="journey-grid">${pack.journey.map((step,i)=>`<li class="journey-item ${i<state.journeyIndex?'is-past':''}" data-position="${i}"><h3 class="journey-heading" aria-label="${esc(t(step.title))}"><button class="journey-node ${i===state.journeyIndex?'is-current':''} ${step.kind==='humanGate'?'is-human':''}" data-journey-step="${i}" ${i===state.journeyIndex?'aria-current="step"':''}><span class="journey-tool"><span class="journey-index">${i+1}</span>${esc(toolName(step.tool))}</span><strong>${t(step.title)}</strong><span class="journey-short">${t(step.short)}</span><span class="journey-kind">${u(step.kind)}</span></button></h3>${i<pack.journey.length-1?'<svg class="journey-arrow" viewBox="0 0 30 16" aria-hidden="true"><path d="M0 8 H28 M22 3 L28 8 L22 13"/></svg>':''}</li>`).join('')}</ol><div class="canvas-status"><span>${u('mapHuman')} · ${u('eventResume')} · ${u('approvedLearning')}</span>${!state.details?`<button data-command="guide">${u('guide')}</button>`:''}</div></section>`;
  }
  function journeyPanel() {
    if(!state.details)return '';
    const step=pack.journey[state.journeyIndex],last=state.journeyIndex===pack.journey.length-1;
    return `<aside class="step-panel" id="step-panel" aria-labelledby="stage-title"><div class="panel-top"><p class="eyebrow">${state.guided?u('guided'):u('overview')} · ${state.journeyIndex+1}/${pack.journey.length}</p><button data-command="close-panel" aria-label="${u('closeDetails')}">${u('close')}</button></div><div class="panel-scroll"><h2 id="stage-title" tabindex="-1">${t(step.title)}</h2><p class="step-description">${t(step.body)}</p>${impactView(step.impact)}<div class="journey-panel-actions">${!last?`<button class="primary-action" data-journey-next>${u('nextStep')}</button>`:`<details class="journey-recap"><summary>${u('summaryTitle')}</summary><p>${u('summaryBody')}</p></details>${book('journey_end',u('contextualCta'),'booking-link primary-action')}`}<button class="detail-link" data-deep-scenario="${step.scenario}" data-deep-node="${step.node}">${u('seeScenario')}</button></div><p class="measurement-note">${u('measurementBrief')}</p></div></aside>`;
  }
  function scenarioTabs() {
    const primary=['routine','context','missing'];
    const buttons=list=>list.map(sc=>`<button data-scenario="${sc.id}" aria-current="${!state.overview&&sc.id===state.scenario.id?'step':'false'}">${t(pack.ui.shortScenarios[sc.id])}</button>`).join('');
    return `<div class="scenario-section"><h2>${u('deepDive')}</h2><nav class="scenario-tabs" aria-label="${u('scenarios')}">${buttons(pack.scenarios.filter(sc=>primary.includes(sc.id)))}</nav><details class="advanced-scenarios" ${!state.overview&&!primary.includes(state.scenario.id)?'open':''}><summary>${u('advancedScenarios')}</summary><nav class="scenario-tabs" aria-label="${u('advancedScenarios')}">${buttons(pack.scenarios.filter(sc=>!primary.includes(sc.id)))}</nav></details></div>`;
  }
  function commercialSections() {
    return `<section class="delivery-section wrap"><div class="section-heading"><h2>${u('deliveryTitle')}</h2><p>${u('deliveryScope')}</p></div><ol class="delivery-grid">${pack.commercial.delivery.map(item=>`<li><h3>${t(item.title)}</h3><p>${t(item.body)}</p></li>`).join('')}</ol></section><section class="proof-section wrap"><div><h2>${u('proofTitle')}</h2><p>${u('proofIntro')}</p></div><div class="founder-grid">${pack.commercial.founders.map(person=>`<article><h3>${person.name}</h3><span>${t(person.role)}</span><p>${t(person.body)}</p></article>`).join('')}</div><details class="proof-checks"><summary>${u('verifyExpertise')}</summary><div>${pack.commercial.proofLinks.map(link=>`<button data-deep-scenario="${link.scenario}" data-deep-node="${link.node}">${t(link.label)}</button>`).join('')}</div></details></section>`;
  }
  function openScenario(id,node,intent=state.intent) {
    const scenario=pack.scenarios.find(s=>s.id===id);if(!scenario)return;
    const initial=engine.replay('?s='+id);
    const path=node?engine.nodePath(initial,node):[];
    navigate({...state,overview:false,guided:false,scenario,path:path||[],preview:!!node,details:!!node,intent},!!node);
    if(!node)root.querySelector(`[data-scenario="${id}"]`).focus({preventScroll:true});
    root.querySelector('#explorer').scrollIntoView({block:'start'});
  }
  function wrapLabel(text, max = 22) {
    const lines = [''];
    for (const word of text.split(' ')) {
      if (lines.at(-1).length && lines.at(-1).length + word.length + 1 > max) lines.push(word);
      else lines[lines.length-1] += (lines.at(-1) ? ' ' : '') + word;
    }
    return lines;
  }
  function workflowMap() {
    const s = state.scenario, layout = engine.graphLayout(s);
    const {positions,edges,nodeWidth:w,nodeHeight:h,width,height}=layout;
    const visited = new Set(state.visited);
    const activeEdges = new Set(state.path.map((choice,i)=>state.visited[i]+':'+choice));
    const edgeMarkup = edges.map((edge,i)=>{
      const from=positions[edge.from],to=positions[edge.to];
      const x1=from.x+w, y1=from.y+h/2, x2=to.x, y2=to.y+h/2;
      const skip=to.rank-from.rank>1;
      const lane=18+(i%4)*10;
      const d=skip ? `M${x1},${y1} H${x1+12} V${lane} H${x2-12} V${y2} H${x2}` : `M${x1},${y1} C${x1+18},${y1} ${x2-18},${y2} ${x2},${y2}`;
      const active=activeEdges.has(edge.from+':'+edge.index);
      return `<path class="map-edge ${active?'is-active':''}" data-from="${edge.from}" data-to="${edge.to}" data-action="${edge.index}" aria-label="${esc(t(s.nodes[edge.from].title)+' · '+t(edge.label)+' · '+t(s.nodes[edge.to].title))}" d="${d}" marker-end="url(#${active?'arrow-active':'arrow-default'})"><title>${esc(t(edge.label))}</title></path>`;
    }).join('');
    const nodes = Object.entries(s.nodes).map(([id,node])=>{
      const {x,y}=positions[id];
      const current=id===state.nodeId, human=node.tool==='Human';
      const title=t(node.title), lines=wrapLabel(title);
      const accessible=toolName(node.tool)+': '+title+(current?' · '+u('mapCurrent'):'');
      return `<g class="map-node ${current?'is-current':''} ${visited.has(id)?'is-visited':''} ${human?'is-human':''}" data-node="${id}" role="button" tabindex="0" aria-label="${esc(accessible)}" ${current?'aria-current="step"':''} transform="translate(${x} ${y})"><title>${esc(title)}</title><rect class="node-card" width="${w}" height="${h}" rx="9"/>${human?'<path class="human-diamond" d="M17 14 L24 21 L17 28 L10 21 Z"/>':'<circle class="system-dot" cx="17" cy="21" r="5"/>'}<text class="map-tool" x="32" y="26">${esc(toolName(node.tool))}</text><text class="map-label" x="14" y="51">${lines.map((line,i)=>`<tspan x="14" dy="${i?18:0}">${esc(line)}</tspan>`).join('')}</text>${current?`<rect class="current-bar" x="14" y="${h-10}" width="26" height="3" rx="1"/>`:''}</g>`;
    }).join('');
    return `<section class="workflow-map" id="workflow-map" aria-labelledby="workflow-title"><div class="map-intro"><div><h2 id="workflow-title">${t(s.title)}</h2><p class="map-instruction">${u('canvasHint')}</p></div><div class="map-legend"><span><i class="legend-line" aria-hidden="true"></i>${u('mapPath')}</span><span><i class="legend-diamond" aria-hidden="true"></i>${u('mapHuman')}</span></div></div><div class="map-scroll" tabindex="0" role="region" aria-label="${u('mapTitle')}" data-layout-width="${width}"><svg class="workflow-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-label="${esc(t(s.title))}"><defs><marker id="arrow-default" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 3.5 L0 7 Z" fill="#8e7962"/></marker><marker id="arrow-active" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 3.5 L0 7 Z" fill="#d4a054"/></marker></defs>${edgeMarkup}${nodes}</svg></div><p class="map-scroll-hint">${u('mapScroll')}</p><div class="canvas-status"><span>${esc(toolName(state.node.tool))} · ${t(state.node.title)}</span>${!state.details?`<button data-command="open-panel">${u('openDetails')}</button>`:''}</div></section>`;
  }

  function transitionView() {
    if(state.overview)return '';
    const s=state.scenario;
    return `<details class="graph-transitions"><summary>${u('transitionTitle')}</summary><div class="transition-scroll"><table><thead><tr><th scope="col">${u('fromStep')}</th><th scope="col">${u('actionLabel')}</th><th scope="col">${u('toStep')}</th></tr></thead><tbody>${Object.entries(s.nodes).flatMap(([id,node])=>node.actions.map(action=>`<tr><td><a href="${readingUrl()}#${s.id}-${id}">${t(node.title)}</a></td><td>${t(action.label)}</td><td><a href="${readingUrl()}#${s.id}-${action.to}">${t(s.nodes[action.to].title)}</a></td></tr>`)).join('')}</tbody></table></div></details>`;
  }
  function artifactView(id, full = false) {
    const item = pack.artifacts[id];
    return `<article class="document ${full ? 'full-document' : ''}" ${full ? 'tabindex="0"' : ''}><div class="document-toolbar">${mark(item.tool)}<span>${esc(toolName(item.tool))}</span></div><div class="document-content"><p class="document-meta">${esc(t(item.meta))}</p><h3>${esc(t(item.title))}</h3><div class="document-body">${esc(t(item.body))}</div></div></article>`;
  }
  function stepPanel() {
    const {scenario:s,node,visited}=state;
    if(!state.details)return '';
    const terminal=!node.actions.length;
    return `<aside class="step-panel" id="step-panel" aria-labelledby="stage-title"><div class="panel-top"><p class="eyebrow">${esc(toolName(node.tool))} · ${t(pack.ui.phase[node.phase])}</p><button data-command="close-panel" aria-label="${u('closeDetails')}">${u('close')}</button></div><div class="panel-scroll"><h2 id="stage-title" tabindex="-1">${t(node.title)}</h2><p class="step-description">${t(node.body)}</p>${node.messageState?`<p class="message-state">${u('messageState')} : <strong>${t(pack.messageLifecycle.find(item=>item.id===node.messageState).label)}</strong></p>`:''}
      <section class="panel-decision"><h3>${terminal?u('terminal'):u('decision')}</h3><div class="choices">${node.actions.map((action,i)=>`<button data-choice="${i}">${t(action.label)}</button>`).join('')}</div>${node.effects.length?`<ul class="panel-effects">${node.effects.map(effect=>`<li>${t(effect)}</li>`).join('')}</ul>`:''}${terminal?terminalLinks(pack.scenarios.indexOf(s)):''}</section>
      ${impactView(s.id,true)}
      <div class="evidence-list"><h3>${u('evidence')}</h3>${node.artifacts.map(id=>`<button data-evidence="${id}" aria-haspopup="dialog">${mark(pack.artifacts[id].tool)}<span>${t(pack.artifacts[id].title)}</span><span class="inspect">${u('inspect')}</span></button>`).join('')}</div>
      <details class="trail"><summary>${u('trail')}</summary>${state.preview?`<p class="phase-preview">${u('phasePreview')}</p>`:''}<ol>${visited.map((id,i)=>`<li><button data-trail="${i}" ${i===visited.length-1?'aria-current="step"':''}>${t(s.nodes[id].title)}</button></li>`).join('')}</ol></details>
      <details class="scenario-spec"><summary>${u('details')}</summary><dl>${['trigger','allowed','owner','expected','failures'].map(key=>`<div><dt>${u(key)}</dt><dd>${t(s[key])}</dd></div>`).join('')}</dl></details>
    </div></aside>`;
  }
  function supportingDetails() {
    return `<section class="supporting wrap"><details id="context-details"><summary><h2>${u('contextLabel')}</h2></summary><div class="supporting-content"><p>${t(pack.business.description)}</p><div class="role-grid">${pack.business.roles.map(r=>`<article><h3>${r.name}</h3><p class="role-name">${t(r.role)}</p><p>${t(r.responsibility)}</p></article>`).join('')}</div><ul class="rules">${pack.business.rules.map(r=>`<li>${t(r)}</li>`).join('')}</ul></div></details><details id="metric-details"><summary><h2>${u('metricsLabel')}</h2></summary><div class="supporting-content"><p>${u('metricIntro')}</p><div class="metric-grid">${pack.metrics.map(m=>`<article><h3>${t(m.title)}</h3><p><strong>${u('formula')}</strong>${t(m.formula)}</p><p class="metric-caution"><strong>${u('caution')}</strong>${t(m.caution)}</p></article>`).join('')}</div><p class="illustrative">${u('illustrative')}</p></div></details></section>`;
  }
  function render(focus = false) {
    const {scenario:s,node,lang}=state;
    document.documentElement.lang=lang;
    document.title='Kigumi · '+(state.overview?u('journeyTitle'):t(s.title));
    document.querySelector('meta[name="description"]').content=u('canvasIntro');
    const skip=document.getElementById('skip');skip.textContent=u('skip');skip.href='#workflow-map';
    root.innerHTML=`<div><section class="canvas-heading wrap"><div><p class="eyebrow">${u('eyebrow')}</p><h1>${u('title')}</h1><p>${u('canvasIntro')}</p><div class="integration-strip" aria-label="${lang==='fr'?'Outils du parcours':'Tools in this journey'}"><span>Freshdesk</span><i aria-hidden="true"></i><span>Slack</span><i aria-hidden="true"></i><span>GitHub Issues</span></div></div><div class="hero-action">${book('hero',u('contextualCta'),'booking-link primary-action')}<p>${u('emailNote')}</p><p class="disclosure">${u('fiction')}</p></div></section>
      <section class="explorer wrap" id="explorer" aria-label="${u('scenarios')}">

      <div class="canvas-toolbar"><div class="view-controls"><button data-command="overview" aria-pressed="${state.overview}">${u('overview')}</button><button data-command="guide">${u('guide')}</button></div>${!state.overview?`<nav aria-label="${lang==='fr'?'Phases du processus':'Workflow phases'}"><ol class="phases">${['event','context','review','outcome'].map((phase,i)=>`<li class="${phase===node.phase?'current':''}"><button data-phase="${phase}" ${phase===node.phase?'aria-current="step"':''}><span aria-hidden="true">${i+1}</span>${t(pack.ui.phase[phase])}</button></li>`).join('')}</ol></nav>`:''}<div class="stage-tools"><button data-command="share">${u('share')}</button></div></div>
      <div class="graph-workspace ${state.details?'with-details':''}">${state.overview?journeyMap():workflowMap()}${state.overview?journeyPanel():stepPanel()}</div>
      <nav class="reading-links" aria-label="${u('readingView')}"><a href="${readingUrl()}">${u('readingView')}</a><a href="/support/scenario-pack.json" type="application/json">${u('jsonExport')}</a></nav>
      ${transitionView()}
      <div class="pain-picker"><h2>${u('painTitle')}</h2><div>${pack.commercial.pains.map(p=>`<button data-pain="${p.id}" aria-pressed="${state.intent===p.id}">${t(p.label)}</button>`).join('')}</div></div>
      ${scenarioTabs()}
      <div class="fit-strip"><div><strong>${state.intent?t(pack.commercial.pains.find(p=>p.id===state.intent).label):u('fitTitle')}</strong><p>${u('fitBody')}</p></div>${book('after_graph',u('contextualCta'))}</div></section>
      ${supportingDetails()}${commercialSections()}
      <section class="contact compact-contact wrap" id="conversation"><div><p class="eyebrow">${u('emailNote')}</p><h2>${u('ctaTitle')}</h2><p>${u('ctaBody')}</p><p class="meeting-prep">${u('meetingPrep')}</p></div><div class="contact-actions">${book('meeting',u('cta'),'cta')}<a class="email-alternative" data-email href="${esc(emailHref())}">${u('emailAlternative')}</a><p>${u('calendarNote')}</p></div></section></div>`;
    root.querySelector('#workflow-map').tabIndex=-1;
    updateMapViewport(true);
    updateLanguageLink();
    if(focus&&state.details){document.getElementById('stage-title').focus({preventScroll:true});if(matchMedia('(max-width: 900px)').matches)document.getElementById('step-panel').scrollIntoView({block:'start'});}
  }
  function terminalLinks(index) {
    const meeting=book('scenario_end',u('contextualCta'),'booking-link primary-action');
    if(state.scenario.id==='learning')return `${meeting}<button class="next-case" data-later="${state.nodeId==='approved'?'1':'0'}">${u('openLater')}</button>`;
    return meeting+(index<pack.scenarios.length-1?`<button class="next-case" data-scenario="${pack.scenarios[index+1].id}">${u('nextCase')}</button>`:'');
  }
  function navigate(newState,focus=true) {
    history.pushState(null,'',engine.query(newState)+'#explorer');
    state=replay();render(focus);
    track('view_changed');
  }
  function updateMapViewport(center=false) {
    const scroll=root.querySelector('.map-scroll');if(!scroll)return;
    const position=engine.graphLayout(state.scenario).positions[state.nodeId];
    root.querySelector('.workflow-map').classList.toggle('has-overflow',scroll.scrollWidth>scroll.clientWidth);
    if(center){scroll.scrollLeft=Math.max(0,position.x-(scroll.clientWidth-186)/2);scroll.scrollTop=Math.max(0,position.y-(scroll.clientHeight-128)/2);}
  }
  function closePanel() {
    state={...state,details:false};history.replaceState(null,'',engine.query(state)+'#explorer');render(false);
    const selected=root.querySelector(state.overview?`[data-journey-step="${state.journeyIndex}"]`:`[data-node="${state.nodeId}"]`);selected.focus({preventScroll:true});
    if(matchMedia('(max-width: 900px)').matches)root.querySelector('#workflow-map').scrollIntoView({block:'start'});
  }
  function evidence(id,invoker) {
    if(!pack.artifacts[id])return;evidenceInvoker=invoker;
    document.getElementById('evidence-content').innerHTML=`<div class="dialog-top"><h2 id="evidence-title">${u('evidence')}</h2><button id="close-evidence">${u('close')}</button></div>${artifactView(id,true)}`;
    track('evidence_opened',{evidence:id});
    dialog.showModal();document.getElementById('close-evidence').focus();
  }
  root.addEventListener('click',async e=>{
    const booking=e.target.closest('[data-book]');
    if(booking){track('booking_clicked',{placement:booking.dataset.book});return;}
    if(e.target.closest('[data-email]')){track('email_clicked');return;}

    const graphNode=e.target.closest('[data-node]');
    if(graphNode){track('step_opened',{step:graphNode.dataset.node});const path=engine.nodePath(state,graphNode.dataset.node);if(path!==null)navigate({...state,path,preview:true,details:true});return;}
    const button=e.target.closest('button');if(!button)return;
    if(button.dataset.journeyStep!==undefined){navigate({...state,overview:true,journeyIndex:Number(button.dataset.journeyStep),details:true,guided:false});track('step_opened');}
    else if(button.hasAttribute('data-journey-next')){navigate({...state,overview:true,journeyIndex:Math.min(pack.journey.length-1,state.journeyIndex+1),details:true,guided:true});track(state.journeyIndex===pack.journey.length-1?'journey_end_reached':'step_opened');}
    else if(button.dataset.pain){const pain=pack.commercial.pains.find(p=>p.id===button.dataset.pain);openScenario(pain.scenario,pain.node,pain.id);track('problem_selected');}
    else if(button.dataset.deepScenario){openScenario(button.dataset.deepScenario,button.dataset.deepNode);track('scenario_explored');}
    else if(button.dataset.command==='overview'){navigate({...state,overview:true,journeyIndex:0,details:false,guided:false},false);root.querySelector('[data-command="overview"]').focus();}
    else if(button.dataset.command==='guide'){navigate({...state,overview:true,journeyIndex:0,details:true,guided:true});track('journey_started');}
    else if(button.dataset.lang){const lang=button.dataset.lang;navigate({...state,lang},false);document.getElementById('lang-'+lang).focus({preventScroll:true});}
    else if(button.dataset.phase){const path=engine.phasePath(state,button.dataset.phase);if(path!==null)navigate({...state,path,preview:true,details:true});}
    else if(button.dataset.scenario){openScenario(button.dataset.scenario);track('scenario_selected');}
    else if(button.dataset.later){navigate({...state,overview:false,scenario:pack.scenarios.find(s=>s.id==='later'),path:button.dataset.later.split('.').map(Number),preview:false,details:true});}
    else if(button.dataset.choice!==undefined){track('decision_explored',{choice:Number(button.dataset.choice)});navigate({...state,path:[...state.path,Number(button.dataset.choice)],preview:false,details:true});}
    else if(button.dataset.trail!==undefined){navigate({...state,path:state.path.slice(0,Number(button.dataset.trail)),details:true});}
    else if(button.dataset.evidence){evidence(button.dataset.evidence,button);}
    else if(button.dataset.command==='open-panel'){navigate({...state,details:true});}
    else if(button.dataset.command==='close-panel'){closePanel();}
    else if(button.dataset.command==='share'){
      track('share_clicked');
      const url=new URL(location.href);url.search=engine.query(state);url.hash='explorer';
      try{await navigator.clipboard.writeText(url.href);button.textContent=u('copied');document.getElementById('announcement').textContent=u('copied');}
      catch{button.textContent=u('shareFallback');document.getElementById('announcement').textContent=u('shareFallback');}
    }
  });
  root.addEventListener('keydown',e=>{if(e.target.matches('[data-node]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&state.details){e.preventDefault();closePanel();}});
  window.addEventListener('resize',()=>updateMapViewport());
  dialog.addEventListener('click',e=>{if(e.target.id==='close-evidence'||e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;const stops=[...dialog.querySelectorAll('button, a[href], [tabindex="0"]')];
    if(e.shiftKey&&document.activeElement===stops[0]){e.preventDefault();stops.at(-1).focus();}
    else if(!e.shiftKey&&document.activeElement===stops.at(-1)){e.preventDefault();stops[0].focus();}
  });
  dialog.addEventListener('close',()=>{if(evidenceInvoker?.isConnected)evidenceInvoker.focus({preventScroll:true});});
  window.addEventListener('popstate',()=>{if(dialog.open)dialog.close();state=replay();render(true);});
  render();
  if(location.hash==='#explorer'||state.details)root.querySelector('#explorer').scrollIntoView({block:'start'});
  track('page_view');
})();
