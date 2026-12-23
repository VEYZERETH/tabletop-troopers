'use strict';
(() => {
  const canvas = document.getElementById('view'), info = document.getElementById('info');
  let renderer, model;
  const build = () => { model = renderer.upload(buildWorld().mesh); };
  try { renderer = new Renderer(canvas); build(); }
  catch (e) { info.textContent = 'Graphics could not start: ' + e.message; return; }

  let yaw = .7, dist = 150, pinch = 0, angle = 0, px = 0, pz = 0;
  const touches = new Map();
  const spread = () => { const [a,b] = [...touches.values()]; return Math.hypot(a.x-b.x, a.y-b.y); };
  const twist = () => { const [a,b] = [...touches.values()]; return Math.atan2(b.y-a.y, b.x-a.x); };
  const clamp = v => Math.max(-150, Math.min(150, v));
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (touches.size === 2) { pinch = spread(); angle = twist(); }
  });
  canvas.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t) return;
    if (touches.size === 1) {
      const k = dist / 600, dx = (e.clientX - t.x) * k, dy = (e.clientY - t.y) * k;
      px = clamp(px - dx*Math.cos(yaw) - dy*Math.sin(yaw));
      pz = clamp(pz + dx*Math.sin(yaw) - dy*Math.cos(yaw));
    }
    t.x = e.clientX; t.y = e.clientY;
    if (touches.size === 2) {
      const s = spread(), r = twist();
      if (s > 0) dist = Math.max(40, Math.min(300, dist * pinch / s));
      yaw += Math.atan2(Math.sin(r-angle), Math.cos(r-angle));
      pinch = s; angle = r;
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
    const asp = canvas.clientWidth / canvas.clientHeight || 1;
    const d = dist * Math.max(1, .85 / asp);
    renderer.draw(model, [px + Math.sin(yaw)*d*.75, d*.62, pz + Math.cos(yaw)*d*.75], [px,0,pz]);
    if (++frames && now - since > 1000) {
      info.textContent = Math.round(frames*1000/(now-since)) + ' fps ' + version + ', ' + areaAt(px, pz);
      frames = 0; since = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
