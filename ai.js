'use strict';
// Enemy and match rules (no graphics).
const CELL = 20, cellKey = (x,z) => Math.floor(x/CELL)*100 + Math.floor(z/CELL);
function makeGrid(solids) {
  const grid = new Map();
  for (const s of solids)
    for (let x = Math.floor((s.x-s.w/2-1)/CELL); x <= Math.floor((s.x+s.w/2+1)/CELL); x++)
      for (let z = Math.floor((s.z-s.d/2-1)/CELL); z <= Math.floor((s.z+s.d/2+1)/CELL); z++) {
        const k = x*100+z; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s);
      }
  return (x,z) => grid.get(cellKey(x,z)) || [];
}
function spawnEnemy(level, player, near) {
  const e = Object.assign(newPlayer(), {w:1.1, d:1.1, h:2.4, hp:ENEMY[level].health, dead:0,
    seen:0, cool:1, look:0, sees:false, side:1, detour:0, turn:0, stuck:0, clock:0, phase:0, shot:0});
  for (let n = 0; n < 40; n++) {
    const a = Math.random()*Math.PI*2, r = 30+Math.random()*30;
    e.x = Math.max(-145, Math.min(145, player.x+Math.cos(a)*r));
    e.z = Math.max(-145, Math.min(145, player.z+Math.sin(a)*r));
    if (!hit(e, near(e.x,e.z), P.tall) && Math.hypot(e.x-player.x, e.z-player.z) > 20) break;
  }
  e.lx = Math.hypot(e.x-player.x, e.z-player.z);
  return e;
}
// returns the damage done to the player this step
function tickEnemy(e, p, level, dt, solids, near) {
  const c = ENEMY[level], dx = p.x-e.x, dz = p.z-e.z, dist = Math.hypot(dx,dz) || .01;
  if ((e.look -= dt) <= 0) {
    e.look = .2;
    const from = [e.x, e.y+2, e.z], to = [p.x, p.y+1.6, p.z];
    const d = M.sub(to, from), l = Math.hypot(...d);
    e.sees = l < 55 && castRay(from, M.norm(d), l, solids, []).t >= l-.6;
    if (Math.random() < .08) e.side = -e.side;
  }
  e.seen = e.sees ? e.seen+dt : 0;
  const toward = Math.atan2(-dx, -dz);
  let mx = 0, mz = .9, jump = false;
  if (e.detour > 0) { e.detour -= dt; e.yaw = toward+e.turn; jump = true; }
  else { e.yaw = toward; if (e.sees && dist < 16) { mx = .8*e.side; mz = dist < 7 ? -.5 : 0; } }
  e.mult = c.speed/P.walk; e.air = .4;
  stepPlayer(e, {mx, mz, jump}, dt, near(e.x,e.z));
  e.phase += dt*c.speed*1.5;
  if ((e.clock += dt) > 1.2) {   // not getting anywhere: go around
    // lx = distance to the player at the last check
    if (e.lx - dist < 1.5 && !e.sees) {
      e.stuck++; e.detour = .8+Math.random();
      e.turn = (Math.random() < .5 ? -1 : 1)*(1.3+Math.random());
    } else e.stuck = Math.max(0, e.stuck-1);
    e.clock = 0; e.lx = dist;
  }
  e.cool -= dt; e.shot -= dt;
  if (!e.sees || e.seen < c.react || e.cool > 0) return 0;
  e.cool = 1/c.rate; e.shot = .08; e.yaw = toward;
  const dodge = (p.crouched ? .6 : 1) * (p.running || p.flying || p.slide ? .5 : 1);
  return Math.random() < Math.min(1, .9/(c.aim*dist))*dodge ? c.damage : 0;
}
const newMatch = (mode, level, minutes) => ({mode, level, left:minutes*60, lasted:0, kills:0, score:0, over:false, wait:0});
function tickMatch(m, dt, health) {
  if (m.over) return;
  m.lasted += dt;
  if (m.mode === 'survival') m.left = Math.max(0, m.left-dt);
  m.over = m.mode === 'survival' && (health <= 0 || m.left <= 0);
}
const clockText = s => Math.floor(Math.ceil(s)/60) + ':' + String(Math.ceil(s)%60).padStart(2,'0');
