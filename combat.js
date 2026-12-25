'use strict';
// Ammo, reload and hit rules (no graphics).
const GUNS = WEAPONS.filter(w => w.type !== 'melee'), BLADES = WEAPONS.filter(w => w.type === 'melee');
const newArms = () => ({i:0, ammo:GUNS.map(g=>g.mag), cool:0, reload:0, swing:0, blade:0, knife:false, tiger:false});
function startReload(a) { if (!a.reload && a.ammo[a.i] < GUNS[a.i].mag) a.reload = GUNS[a.i].reload; }
function tickArms(a, dt) {
  a.cool = Math.max(0, a.cool-dt); a.swing = Math.max(0, a.swing-dt);
  if (a.reload) { a.reload = Math.max(0, a.reload-dt); if (!a.reload) a.ammo[a.i] = GUNS[a.i].mag; }
}
function tryFire(a) {
  if (a.cool || a.reload || a.swing) return false;
  if (!a.ammo[a.i]) { startReload(a); return false; }
  a.ammo[a.i]--; a.cool = 1/GUNS[a.i].rate; return true;
}
function swapGun(a) { a.i = (a.i+1) % GUNS.length; a.reload = 0; a.cool = .3; }
function rayBox(o, d, s) {
  let near = 0, far = Infinity;
  const lo = [s.x-s.w/2, s.y, s.z-s.d/2], hi = [s.x+s.w/2, s.y+s.h, s.z+s.d/2];
  for (let k = 0; k < 3; k++) {
    const inv = 1/(d[k] || 1e-9), a = (lo[k]-o[k])*inv, b = (hi[k]-o[k])*inv;
    near = Math.max(near, Math.min(a,b)); far = Math.min(far, Math.max(a,b));
  }
  return near <= far ? near : Infinity;
}
function castRay(o, d, range, solids, targets) {
  let t = range, target = null;
  if (d[1] < 0) t = Math.min(t, -o[1]/d[1]);
  for (const s of solids) t = Math.min(t, rayBox(o,d,s));
  for (const g of targets) if (!g.dead) { const u = rayBox(o,d,g); if (u < t) { t = u; target = g; } }
  return {t, target, point: o.map((v,k) => v+d[k]*t)};
}
function hurt(g, dmg) {
  g.hp -= dmg;
  if (g.hp <= 0) g.dead = 3;
}
const newTarget = (x,z) => ({x, y:0, z, w:1.1, d:1.1, h:2.4, hp:100, dead:0});
const makeTargets = () => [[17,-8],[14,-20],[20,-34],[-17,-10],[30,17],[-30,-17],[17,62],[66,3]].map(a=>newTarget(...a));
