'use strict';
(() => {
  const $ = id => document.getElementById(id), canvas = $('view'), info = $('info');
  let renderer, land, parts, world, pose, phase = 0, turn = 0, tilt = 0;
  const build = () => {
    renderer = new Renderer(canvas); world = buildWorld();
    land = renderer.upload(world.mesh); parts = buildParts(renderer);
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
    const limit = v => Math.max(-1.3, Math.min(1.3, v));
    if (input.free) {   // turn the head only
      turn = Math.max(-3.1, Math.min(3.1, turn - input.lookX*.006));
      tilt = limit(tilt - input.lookY*.005);
    } else {
      p.yaw -= input.lookX*.006; p.pitch = limit(p.pitch - input.lookY*.005);
      turn *= Math.exp(-10*dt); tilt *= Math.exp(-10*dt);
    }
    input.lookX = input.lookY = 0;
    const ox = p.x, oz = p.z;
    stepPlayer(p, input, dt, world.solids); input.slide = false;
    const speed = dt ? Math.hypot(p.x-ox, p.z-oz)/dt : 0;
    phase += Math.hypot(p.x-ox, p.z-oz)*1.5;
    const want = targetPose(p, phase, Math.min(1, speed/6));
    pose = pose || want;
    for (const key in want) pose[key] += (want[key]-pose[key]) * (1-Math.exp(-18*dt));
    const yaw = p.yaw + turn, pitch = limit(p.pitch + tilt);
    const dir = [-Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw)*Math.cos(pitch)];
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
    if (input.third) drawPerson(renderer, parts, p, pose, Math.max(-1.4, Math.min(1.4, turn)), pitch*.6);
    $('hp').style.width = p.health+'%'; $('st').style.width = p.stamina+'%'; $('fu').style.width = p.fuel+'%';
    frames++;
    if (now-since > 500) {
      info.textContent = areaAt(p.x,p.z) + ', ' + Math.round(frames*1000/(now-since)) + ' fps, v0.4.0';
      frames = 0; since = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
