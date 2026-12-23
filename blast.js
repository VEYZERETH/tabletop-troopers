'use strict';
// Grenades, explosions and loose barrels and crates (no graphics).
const newNade = (from, dir) => ({p:[...from], v:[dir[0]*24, dir[1]*24+6, dir[2]*24], fuse:2});
// moves a point with gravity, bouncing off the ground and walls (windows are open)
function bounce(o, dt, near) {
  o.v[1] -= 22*dt;
  for (let n = 0; n < 4; n++) for (let k = 0; k < 3; k++) {
    const old = o.p[k]; o.p[k] += o.v[k]*dt/4;
    const [x,y,z] = o.p;
    if (y < .2 || Math.abs(x) > 149 || Math.abs(z) > 149 || near(x,z).some(s =>
        Math.abs(x-s.x) < s.w/2 && Math.abs(z-s.z) < s.d/2 && y > s.y && y < s.y+s.h)) {
      o.p[k] = old; o.v[k] *= -.4;
      if (k === 1) { o.v[0] *= .8; o.v[2] *= .8; }
    }
  }
}
function blast(at, targets, player, props, solids) {
  const reach = (x,y,z, radius) => {   // 0..1, walls give cover
    const d = [x-at[0], y-at[1], z-at[2]], l = Math.hypot(...d);
    if (l > radius) return 0;
    if (l > 1 && castRay(at, M.norm(d), l, solids, []).t < l-.6) return 0;
    return 1-l/(radius*1.3);
  };
  const hits = [];
  for (const g of targets) { const k = g.dead ? 0 : reach(g.x, g.y+1.2, g.z, 8); if (k) hits.push([g, 130*k]); }
  for (const o of props) {
    const k = reach(o.p[0], o.p[1]+.6, o.p[2], 9);
    if (!k) continue;
    const dx = o.p[0]-at[0], dz = o.p[2]-at[2], l = Math.hypot(dx,dz) || 1;
    o.v = [dx/l*26*k, 8+10*k, dz/l*26*k]; o.asleep = false;
    if (o.barrel && !o.fuse) o.fuse = .25;
  }
  return {hits, self: Math.round(45*reach(player.x, player.y+1.2, player.z, 7))};
}
function makeProps(solids) {
  const list = [], spots = [[14,0],[21,-14],[-14,8]];
  for (let n = 0; n < 500 && list.length < 70; n++) {
    const [x,z] = spots[list.length] || [Math.random()*280-140, Math.random()*280-140];
    if (!hit({x,y:0,z}, solids, 2)) list.push({p:[x,.2,z], v:[0,0,0], asleep:true, barrel:list.length%2===0, fuse:0});
  }
  return list;
}
