'use strict';
(() => {
  const canvas = document.getElementById('view'), info = document.getElementById('info');
  let renderer, model;
  const build = () => { model = renderer.upload(buildToyTown().mesh); };
  try { renderer = new Renderer(canvas); build(); }
  catch (e) { info.textContent = 'Graphics could not start: ' + e.message; return; }

  let yaw = .7, dist = 105, held = 0, pinch = 0;
  const touches = new Map();
  const spread = () => { const [a,b] = [...touches.values()]; return Math.hypot(a.x-b.x, a.y-b.y); };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (touches.size === 2) pinch = spread();
  });
  canvas.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t) return;
    if (touches.size === 1) yaw += (e.clientX - t.x) * .008;
    t.x = e.clientX; t.y = e.clientY; held = performance.now();
    if (touches.size === 2) {
      const s = spread();
      if (s > 0) dist = Math.max(45, Math.min(130, dist * pinch / s));
      pinch = s;
    }
  });
  for (const n of ['pointerup','pointercancel'])
    canvas.addEventListener(n, e => touches.delete(e.pointerId));
  document.getElementById('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { renderer = new Renderer(canvas); build(); });

  let last = performance.now(), frames = 0, since = last, version = '';
  if (window.caches) setTimeout(() => caches.keys().then(k => {
    version = (k.find(n => n.startsWith('tabletop-')) || '').replace('tabletop-', 'v');
  }), 2000);
  function loop(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!touches.size && now - held > 3000) yaw += dt * .1;
    const asp = canvas.clientWidth / canvas.clientHeight || 1;
    const d = dist * Math.max(1, .85 / asp);
    renderer.draw(model, [Math.sin(yaw)*d*.75, d*.62, Math.cos(yaw)*d*.75], [0,0,0]);
    if (++frames && now - since > 1000) {
      info.textContent = Math.round(frames*1000/(now-since)) + ' fps ' + version;
      frames = 0; since = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
