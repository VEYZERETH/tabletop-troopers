'use strict';
(() => {
  const $ = id => document.getElementById(id), canvas = $('view'), info = $('info');
  let renderer, land, body, world;
  const soldier = () => {
    const m = new Mesh(), g = [.25,.45,.3];
    m.box(-.28,0,0, .4,.9,.45, [.2,.25,.3]); m.box(.28,0,0, .4,.9,.45, [.2,.25,.3]);
    m.box(0,.9,0, 1.1,.9,.6, g); m.box(0,1.8,0, .7,.6,.7, [.95,.75,.6]);
    m.box(0,2.25,0, .85,.25,.85, g); m.box(0,1,.5, .8,.8,.4, [.85,.4,.2]);
    m.box(.65,1.2,-.5, .2,.25,1.3, [.15,.15,.18]);
    return m;
  };
  const build = () => {
    renderer = new Renderer(canvas); world = buildWorld();
    land = renderer.upload(world.mesh); body = renderer.upload(soldier());
  };
  try { build(); } catch (e) { info.textContent = 'Graphics could not start: ' + e.message; return; }
  const p = newPlayer(), input = makeInput(canvas);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', build);
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  let last = performance.now(), frames = 0, since = last;
  function loop(now) {
    const dt = Math.max(0, Math.min((now-last)/1000, .05)); last = now;
    p.yaw -= input.lookX*.006;
    p.pitch = Math.max(-1.3, Math.min(1.3, p.pitch - input.lookY*.005));
    input.lookX = input.lookY = 0;
    stepPlayer(p, input, dt, world.solids);
    const dir = [-Math.sin(p.yaw)*Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw)*Math.cos(p.pitch)];
    const head = [p.x, p.y + (p.crouched ? 1.3 : 2.1), p.z];
    let eye = head, at = head.map((v,i) => v+dir[i]);
    if (input.third) {
      const pivot = [head[0], head[1]+1.2, head[2]];
      for (let d = .5; d <= 9; d += .5) {
        const q = pivot.map((v,i) => v-dir[i]*d);
        if (q[1] < .5 || world.solids.some(s => Math.abs(q[0]-s.x) < s.w/2+.3 &&
            Math.abs(q[2]-s.z) < s.d/2+.3 && q[1] > s.y && q[1] < s.y+s.h+.3)) break;
        eye = q;
      }
      if (eye === head) eye = pivot;
      at = pivot.map((v,i) => v+dir[i]*8);
    }
    renderer.begin(eye, at, 130);
    renderer.mesh(land);
    if (input.third) {
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.crouched ? .65 : 1;
      renderer.mesh(body, [c,0,-s,0, 0,k,0,0, s,0,c,0, p.x,p.y,p.z,1]);
    }
    $('hp').style.width = p.health+'%'; $('st').style.width = p.stamina+'%'; $('fu').style.width = p.fuel+'%';
    frames++;
    if (now-since > 500) {
      info.textContent = areaAt(p.x,p.z) + ', ' + Math.round(frames*1000/(now-since)) + ' fps, v0.3.0';
      frames = 0; since = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
