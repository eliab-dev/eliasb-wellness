/* Virtuell klocka för bildruta-för-bildruta-inspelning (injiceras före sidans skript).
   performance.now / Date.now / setTimeout / setInterval / requestAnimationFrame körs på virtuell tid,
   och alla WAAPI-animationer + CSS-transitions pausas och spolas till exakt virtuell tid varje bildruta. */
(() => {
  const realRAF = window.requestAnimationFrame.bind(window);
  let now = 0;
  const D0 = Date.now();
  performance.now = () => now;
  Date.now = () => D0 + now;

  let tid = 1;
  const timers = new Map();
  window.setTimeout = (fn, d, ...a) => { const id = tid++; timers.set(id, { t: now + Math.max(0, +d || 0), fn, a, iv: 0 }); return id; };
  window.setInterval = (fn, d, ...a) => { const id = tid++; const iv = Math.max(1, +d || 0); timers.set(id, { t: now + iv, fn, a, iv }); return id; };
  window.clearTimeout = window.clearInterval = id => { timers.delete(id); };

  let rq = new Map(), rid = 1;
  window.requestAnimationFrame = fn => { const id = rid++; rq.set(id, fn); return id; };
  window.cancelAnimationFrame = id => { rq.delete(id); };

  const born = new WeakMap(), tracked = new Set();
  function reg(a) {
    if (born.has(a)) return;
    born.set(a, now); tracked.add(a);
    try { a.pause(); a.currentTime = 0; } catch (e) {}
  }
  const _animate = Element.prototype.animate;
  Element.prototype.animate = function (k, o) { const a = _animate.call(this, k, o); reg(a); return a; };
  function sync() { for (const a of document.getAnimations()) reg(a); }
  function seek() {
    for (const a of [...tracked]) {
      if (a.playState === 'idle') { tracked.delete(a); continue; }
      const el = now - born.get(a);
      let end = 0;
      try { end = a.effect.getComputedTiming().endTime; } catch (e) {}
      if (el >= end) { tracked.delete(a); try { a.finish(); } catch (e) {} }
      else a.currentTime = el;
    }
  }

  const ch = new MessageChannel(), q = [];
  ch.port1.onmessage = () => { const r = q.shift(); r && r(); };
  const tick = () => new Promise(r => { q.push(r); ch.port2.postMessage(0); });
  const settle = async () => { await tick(); sync(); seek(); await tick(); sync(); seek(); };

  const hooks = [];
  async function advance(to) {
    for (;;) {
      let best = null, bid = 0;
      for (const [id, t] of timers) if (t.t <= to && (!best || t.t < best.t || (t.t === best.t && id < bid))) { best = t; bid = id; }
      if (!best) break;
      if (best.t > now) { now = best.t; seek(); await tick(); sync(); }
      if (best.iv) best.t += best.iv; else timers.delete(bid);
      try { typeof best.fn === 'function' ? best.fn(...best.a) : (0, eval)(best.fn); } catch (e) { console.error('timer', e && e.stack || e); }
      await settle();
    }
    now = to;
    for (const h of hooks) { try { h(now); } catch (e) { console.error('hook', e && e.stack || e); } }
    sync(); seek();
    await settle();
    const cbs = [...rq.values()]; rq.clear();
    for (const fn of cbs) { try { fn(now); } catch (e) { console.error('raf', e && e.stack || e); } }
    await settle();
  }

  window.__cap = {
    advance, sync, seek, hooks,
    get now() { return now; },
    at: (t, fn) => window.setTimeout(fn, t - now),
    frame: () => new Promise(r => realRAF(() => realRAF(r)))
  };
})();
