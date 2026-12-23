'use strict';
// Movement rules, no graphics, so they can be tested. Tune numbers here.
const P = {walk:8, sprint:13, crouch:4, fly:16, jump:10, gravity:28, jet:45, jetMax:12,
  burn:20, refill:35, drain:20, rest:15, radius:.6, tall:2.4, low:1.5, step:.7, ceiling:60, edge:148};
const newPlayer = () => ({x:17,y:0,z:8,vy:0,yaw:0,pitch:0,health:100,stamina:100,fuel:100,
  grounded:true,crouched:false,tired:false,flying:false,running:false});
function hit(p, solids, h) {
  const r = P.radius;
  return solids.find(s => Math.abs(p.x-s.x) < s.w/2+r && Math.abs(p.z-s.z) < s.d/2+r &&
    p.y < s.y+s.h-.001 && p.y+h > s.y+.001);
}
// i = {mx: right, mz: forward, jump, jet, crouch}
function stepPlayer(p, i, dt, solids) {
  if (i.crouch && p.grounded) p.crouched = true;
  else if (!hit(p, solids, P.tall)) p.crouched = false;
  const h = p.crouched ? P.low : P.tall;
  const len = Math.hypot(i.mx, i.mz), k = len > 1 ? 1/len : 1;
  p.flying = !!i.jet && p.fuel > 0;
  p.running = len > .95 && i.mz > 0 && !p.tired && !p.crouched && !p.flying && p.grounded;
  p.stamina = Math.max(0, Math.min(100, p.stamina + (p.running ? -P.drain : P.rest)*dt));
  if (p.stamina <= 0) p.tired = true; else if (p.stamina > 25) p.tired = false;
  if (p.flying) {
    p.fuel = Math.max(0, p.fuel - P.burn*dt);
    p.vy = Math.min(P.jetMax, p.vy + P.jet*dt); p.crouched = false;
  } else if (p.grounded) p.fuel = Math.min(100, p.fuel + P.refill*dt);
  if (i.jump && p.grounded && !p.crouched) p.vy = P.jump;
  if (!p.flying) p.vy = Math.max(-30, p.vy - P.gravity*dt);
  const speed = p.crouched ? P.crouch : !p.grounded ? P.fly : p.running ? P.sprint : P.walk;
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
  const vx = (i.mx*c - i.mz*s)*k*speed, vz = (-i.mx*s - i.mz*c)*k*speed;
  const n = 4, t = dt/n;
  for (let j = 0; j < n; j++) {
    for (const [axis, v] of [['x',vx],['z',vz]]) {
      const old = p[axis];
      p[axis] = Math.max(-P.edge, Math.min(P.edge, old + v*t));
      const b = hit(p, solids, h);
      if (!b) continue;
      const oldY = p.y;
      if (p.grounded && b.y+b.h-p.y <= P.step) { p.y = b.y+b.h; if (!hit(p, solids, h)) continue; }
      p.y = oldY; p[axis] = old;
    }
    const oldY = p.y;
    p.y += p.vy*t; p.grounded = false;
    const b = hit(p, solids, h);
    if (b) {
      if (p.vy <= 0) { p.y = b.y+b.h; p.grounded = true; } else p.y = oldY;
      p.vy = 0;
    }
    if (p.y <= 0) { p.y = 0; p.vy = 0; p.grounded = true; }
    if (p.y > P.ceiling) { p.y = P.ceiling; p.vy = 0; }
  }
}
