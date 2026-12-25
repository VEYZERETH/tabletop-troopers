'use strict';
// Movement rules, no graphics, so they can be tested. Tune numbers here.
const P = {walk:8, sprint:13, crouch:4, fly:16, jump:10, gravity:28, jet:45, jetMax:12,
  burn:20, refill:35, slideTime:.7, slideSpeed:22, slideCost:15, drain:20, rest:15, radius:.6, tall:2.4, low:1.5, step:.7, ceiling:60, edge:320};
// dry ground as [x0,x1,z0,z1]; everything else is sea
const LAND = [[-150,150,-150,150],[150,232,-60,60]];
const onLand = (x,z) => LAND.some(([a,b,c,d]) => x >= a && x <= b && z >= c && z <= d);
const newPlayer = () => ({x:17,y:0,z:8,vy:0,yaw:0,pitch:0,health:100,stamina:100,fuel:100,
  grounded:true,crouched:false,tired:false,slide:0,leap:0,sx:0,sz:0,flying:false,running:false});
// the highest solid overlapping the player, so stairs and landings work
function hit(p, solids, h) {
  const r = P.radius;
  let best;
  for (const s of solids) if (Math.abs(p.x-s.x) < s.w/2+r && Math.abs(p.z-s.z) < s.d/2+r &&
      p.y < s.y+s.h-.001 && p.y+h > s.y+.001 && (!best || s.y+s.h > best.y+best.h)) best = s;
  return best;
}
// i = {mx: right, mz: forward, jump, jet, crouch}
function stepPlayer(p, i, dt, solids) {
  const wet = !onLand(p.x,p.z);
  if (i.crouch && p.grounded) p.crouched = true;
  else if (!hit(p, solids, P.tall)) p.crouched = false;
  const len = Math.hypot(i.mx, i.mz), k = len > 1 ? 1/len : 1;
  if (i.slide && p.grounded && p.slide <= 0 && p.stamina >= P.slideCost) {
    const mx = len > .2 ? i.mx/len : 0, mz = len > .2 ? i.mz/len : 1;
    p.sx = mx*Math.cos(p.yaw) - mz*Math.sin(p.yaw); p.sz = -mx*Math.sin(p.yaw) - mz*Math.cos(p.yaw);
    p.slide = P.slideTime; p.stamina -= P.slideCost;
  }
  if (i.jump || i.jet) p.slide = 0;
  p.slide = Math.max(0, p.slide - dt);
  if (p.slide > 0) p.crouched = true;
  const h = p.crouched ? P.low : P.tall;
  p.flying = !!i.jet && p.fuel > 0;
  p.running = len > .95 && i.mz > 0 && !p.tired && !p.crouched && !p.flying && p.grounded && !p.slide;
  p.stamina = Math.max(0, Math.min(100, p.stamina + (p.running ? -P.drain : P.rest)*dt));
  if (p.stamina <= 0) p.tired = true; else if (p.stamina > 25) p.tired = false;
  if (p.flying) {
    p.fuel = Math.max(0, p.fuel - P.burn*dt);
    p.vy = Math.min(P.jetMax, p.vy + P.jet*dt); p.crouched = false;
  } else if (p.grounded) p.fuel = Math.min(100, p.fuel + P.refill*dt);
  if (i.jump && p.grounded && !p.crouched) p.vy = P.jump;
  if (!p.flying) p.vy = Math.max(-30, p.vy - P.gravity*dt);
  if (wet && !p.flying && p.y < 0) {   // swim: hold Jump to rise, let go to sink
    p.vy = i.jump ? (p.y < -1.6 ? 3.5 : 0) : Math.max(-1.5, Math.min(0, p.vy)-4*dt); p.slide = 0; }
  if (p.y < -2.6) { p.stamina = Math.max(0, p.stamina-30*dt); if (!p.stamina) p.health = Math.max(0, p.health-12*dt); }
  const speed = p.crouched ? P.crouch : !p.grounded ? P.fly*(p.air||1) : p.running ? P.sprint : P.walk*(p.mult||1);
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
  const fast = 8 + (P.slideSpeed-8)*p.slide/P.slideTime;
  const drag = wet && p.y < 0 ? .5 : 1;
  const vx = p.slide ? p.sx*fast : (i.mx*c - i.mz*s)*k*speed*drag;
  const vz = p.slide ? p.sz*fast : (-i.mx*s - i.mz*c)*k*speed*drag;
  let mx = vx, mz = vz;
  if (p.leap > 0) { p.leap -= dt; mx = -s*24; mz = -c*24; }   // Predator Step
  const n = 4, t = dt/n;
  for (let j = 0; j < n; j++) {
    for (const [axis, v] of [['x',mx],['z',mz]]) {
      const old = p[axis];
      p[axis] = Math.max(-P.edge, Math.min(P.edge, old + v*t));
      if (p.y < 0 && onLand(p.x,p.z)) { if (p.y > -2.5) p.y = 0; else p[axis] = old; }
      const b = hit(p, solids, h);
      if (!b) continue;
      const oldY = p.y;
      if (p.grounded && b.y+b.h-p.y <= P.step) { p.y = b.y+b.h; if (!hit(p, solids, h)) continue; }
      p.y = oldY; p[axis] = old;
    }
    const oldY = p.y, was = p.grounded;
    p.y += p.vy*t; p.grounded = false;
    const b = hit(p, solids, h);
    if (b) {
      if (p.vy <= 0) { p.y = b.y+b.h; p.grounded = true; } else p.y = oldY;
      p.vy = 0;
    }
    if (was && !p.grounded && p.vy <= 0 && !p.flying) {
      const y = p.y; p.y -= .55;
      const under = hit(p, solids, h);
      if (under) { p.y = under.y+under.h; p.grounded = true; p.vy = 0; }
      else if (p.y > 0) p.y = y;
    }
    const floor = onLand(p.x,p.z) ? 0 : -8;
    if (p.y <= floor) { p.y = floor; p.vy = 0; p.grounded = true; }
    if (p.y > P.ceiling) { p.y = P.ceiling; p.vy = 0; }
  }
}
