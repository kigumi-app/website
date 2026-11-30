/* Local measurement hooks. No network, cookie, storage, identity or URL collection. */
(() => {
  'use strict';
  const events = [];
  const names = new Set(['page_view','view_changed','journey_started','step_opened','journey_end_reached','problem_selected','scenario_selected','scenario_explored','decision_explored','evidence_opened','booking_clicked','email_clicked','share_clicked']);
  const keys = ['lang','scenario','step','intent','source','placement','choice','evidence'];
  const started = performance.now();
  globalThis.SUPPORT_ANALYTICS = Object.freeze({
    track(name, values = {}) {
      if (!names.has(name)) return;
      const props = {};
      for (const key of keys) {
        const value = values[key];
        if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < 10) props[key] = value;
        else if (typeof value === 'string' && /^[a-z0-9_-]{1,40}$/i.test(value)) props[key] = value;
      }
      const event = {name, elapsedMs:Math.round(performance.now()-started), ...props};
      events.push(event);
      if (events.length > 500) events.shift();
      document.dispatchEvent(new CustomEvent('support:analytics', {detail:{...event}}));
    },
    snapshot() { return events.map(event=>({...event})); }
  });
})();
