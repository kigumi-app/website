/* Pure replay engine shared by browser and exhaustive graph checks. */
(() => {
  const pack = globalThis.SUPPORT_PACK;
  function replay(search) {
    const params = new URLSearchParams(search);
    const lang = params.get('lang') === 'en' ? 'en' : 'fr';
    const scenario = pack.scenarios.find(s => s.id === params.get('s')) || pack.scenarios[0];
    let nodeId = scenario.start;
    const path = [], visited = [nodeId];
    const raw = params.get('p') || '';
    if (raw && /^\d+(\.\d+)*$/.test(raw)) {
      for (const part of raw.split('.').slice(0, 30)) {
        const index = Number(part);
        const action = scenario.nodes[nodeId].actions[index];
        if (!action) break;
        nodeId = action.to; path.push(index); visited.push(nodeId);
      }
    }
    const overview = !params.has('s') || params.get('s') === 'journey';
    const journeyIndex = Math.max(0, pack.journey.findIndex(step => step.id === params.get('j')));
    const intent = pack.commercial.pains.some(p => p.id === params.get('intent')) ? params.get('intent') : '';
    const source = ['linkedin','email'].includes(params.get('source')) ? params.get('source') : '';
    return { lang, scenario, nodeId, node: scenario.nodes[nodeId], path, visited, preview: params.get('view') === 'preview', details: params.get('detail') === '1', overview, journeyIndex, guided: params.get('guide') === '1', intent, source };
  }
  function query(state) {
    const p = new URLSearchParams({ lang: state.lang, s: state.overview ? 'journey' : state.scenario.id });
    if (state.overview) {
      p.set('j', pack.journey[state.journeyIndex || 0].id);
      if (state.guided) p.set('guide', '1');
    } else {
      if (state.path.length) p.set('p', state.path.join('.'));
      if (state.preview) p.set('view', 'preview');
    }
    if (state.intent) p.set('intent', state.intent);
    if (state.source) p.set('source', state.source);
    if (state.details) p.set('detail', '1');
    return '?' + p.toString();
  }
  function phasePath(state, phase) {
    // Prefer a step on the route already explored, preserving rejection/outage outcomes.
    for (let i = state.visited.length - 1; i >= 0; i--) {
      if (state.scenario.nodes[state.visited[i]].phase === phase) return state.path.slice(0, i);
    }
    function find(id, path, seen = []) {
      if (seen.includes(id)) return null;
      const node = state.scenario.nodes[id];
      if (node.phase === phase) return path;
      for (let i = 0; i < node.actions.length; i++) {
        const found = find(node.actions[i].to, [...path, i], [...seen, id]);
        if (found !== null) return found;
      }
      return null;
    }
    // Continue along the first authored branch. If the phase belongs to another branch,
    // offer its authored route from the start, rather than creating an invalid transition.
    return find(state.nodeId, state.path) ?? find(state.scenario.start, []);
  }
  function nodePath(state, target) {
    const previous = state.visited.indexOf(target);
    if (previous >= 0) return state.path.slice(0, previous);
    function find(id, path, seen = []) {
      if (id === target) return path;
      if (seen.includes(id)) return null;
      for (const [index, action] of state.scenario.nodes[id].actions.entries()) {
        const result = find(action.to, [...path, index], [...seen, id]);
        if (result !== null) return result;
      }
      return null;
    }
    return find(state.nodeId, state.path) ?? find(state.scenario.start, []);
  }
  function graphLayout(scenario) {
    const rank = {};
    function walk(id, depth) {
      if ((rank[id] ?? -1) >= depth) return;
      rank[id] = depth;
      scenario.nodes[id].actions.forEach(action => walk(action.to, depth + 1));
    }
    walk(scenario.start, 0);
    const columns = [];
    for (const id of Object.keys(scenario.nodes)) (columns[rank[id]] ||= []).push(id);
    const nodeWidth = 186, nodeHeight = 128, gapX = 32, gapY = 28;
    const maxRows = Math.max(...columns.map(c => c.length));
    const laneHeight = maxRows * (nodeHeight + gapY) - gapY;
    const positions = {};
    columns.forEach((ids, col) => ids.forEach((id, row) => {
      positions[id] = {x: 24 + col * (nodeWidth + gapX), y: 68 + (laneHeight - (ids.length*(nodeHeight+gapY)-gapY))/2 + row*(nodeHeight+gapY), rank: col};
    }));
    const edges = Object.entries(scenario.nodes).flatMap(([from,node]) => node.actions.map((action,index)=>({from,to:action.to,index,label:action.label})));
    return { positions, edges, nodeWidth, nodeHeight, width: 48 + columns.length*nodeWidth + (columns.length-1)*gapX, height: laneHeight+100 };
  }
  globalThis.SUPPORT_ENGINE = { replay, query, phasePath, nodePath, graphLayout };
})();
