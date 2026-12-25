'use strict';
// The human character: jointed parts and their poses.
const at = (x,y,z,rx=0,ry=0,k=1) => {
  const a=Math.cos(rx), b=Math.sin(rx), c=Math.cos(ry), s=Math.sin(ry);
  return M.mul([c,0,-s,0, 0,1,0,0, s,0,c,0, x,y,z,1], [k,0,0,0, 0,a,b,0, 0,-b,a,0, 0,0,0,1]);
};
function buildParts(renderer, shirt=[.22,.45,.32]) {
  const pants=[.2,.25,.34], skin=[.82,.6,.45], dark=[.12,.1,.1];
  const make = f => { const m = new Mesh(); f(m); return renderer.upload(m); };
  const limb = (r, col, endCol, endH) => make(m => {
    m.cone(0,-.55,0, r*.8,.6, col, r, 7);
    m.box(0,-.55-endH*.3,endH>.15?-.08:0, r*1.8,endH,endH>.15?.45:r*1.8, endCol);
  });
  return {
    torso: make(m => { m.cone(0,0,0, .3,.8, shirt, .42, 8); m.box(0,0,0, .62,.14,.45, dark);
      m.box(0,.15,.38, .55,.55,.25, [.85,.4,.2]); }),
    head: make(m => { m.cone(0,0,0, .1,.14, skin, .1, 7); m.cone(0,.12,0, .2,.2, skin, .27, 8);
      m.cone(0,.32,0, .27,.2, skin, .2, 8); m.cone(0,.46,0, .3,.14, shirt, .14, 8);
      for (const x of [-.1,.1]) { m.box(x,.27,-.25, .13,.1,.05, [1,1,1]); m.box(x,.28,-.28, .06,.08,.04, dark);
        m.box(x,.39,-.26, .15,.04,.05, dark); }
      m.box(0,.19,-.28, .07,.1,.08, [.72,.48,.36]); m.box(0,.12,-.23, .16,.035,.05, [.55,.15,.15]);
      for (const x of [-.27,.27]) m.box(x,.22,0, .07,.14,.1, skin);
      m.box(0,.2,.2, .44,.28,.14, dark); m.box(0,.46,-.3, .4,.05,.26, shirt); }),
    thigh: limb(.18, pants, pants, .1), shin: limb(.15, pants, dark, .2),
    arm: limb(.14, shirt, shirt, .1), fore: limb(.11, skin, skin, .14)
  };
}
// angles: positive swings a limb forward
function targetPose(p, phase, move) {
  const s = Math.sin(phase), c = Math.cos(phase);
  let o = {hl:0,kl:0,hr:0,kr:0,al:0,el:.15,ar:0,er:.15,lean:0};
  if (p.slide > 0) o = {hl:1.5,kl:-.1,hr:1.1,kr:-1.6,al:-.8,el:.3,ar:1.2,er:.4,lean:.7};
  else if (p.flying) o = {hl:.2,kl:-.5,hr:-.1,kr:-.7,al:-.3,el:.4,ar:-.3,er:.4,lean:-.25};
  else if (!p.grounded) o = {hl:1.2,kl:-1.7,hr:.6,kr:-1.4,al:2,el:.5,ar:1.6,er:.8,lean:-.15};
  else {
    const a = p.running ? 1.15 : .75*move, bend = p.running ? 1.8 : 1.15*move;
    o.hl = s*a; o.hr = -s*a; o.al = -s*a; o.ar = s*a;
    o.kl = -Math.max(0,c)*bend; o.kr = -Math.max(0,-c)*bend;
    o.el = o.er = p.running ? 1.4 : .25; o.lean = p.running ? -.3 : 0;
    if (p.crouched) { o.hl += 1.1; o.hr += 1.1; o.kl -= 1.9; o.kr -= 1.9; o.lean = -.4; }
  }
  return o;
}
// hip height that keeps the lower foot on the ground
const hipHeight = o => Math.max(.3, .6*Math.max(
  Math.cos(o.hl)+Math.cos(o.hl+o.kl), Math.cos(o.hr)+Math.cos(o.hr+o.kr)));
const move = (m,v) => [0,1,2].map(k => m[k]*v[0]+m[4+k]*v[1]+m[8+k]*v[2]+m[12+k]);
// a limb that starts at s and points at e
function aim(s, e) {
  const y = M.norm(M.sub(s,e));
  let x = M.cross(y,[0,0,1]); x = Math.hypot(...x) < .01 ? [1,0,0] : M.norm(x);
  const z = M.cross(x,y);
  return [...x,0, ...y,0, ...z,0, ...s,1];
}
// two-bone reach: where the elbow goes so the hand lands on the target
function reach(s, t, side) {
  const a = .55, b = .6, d = M.sub(t,s), far = Math.hypot(...d);
  const len = Math.max(.2, Math.min(a+b-.01, far)), n = M.norm(d);
  const cos = (a*a+len*len-b*b)/(2*a*len), sin = Math.sqrt(Math.max(0,1-cos*cos));
  const pole = [side*.7,-1,.3], along = M.dot(pole,n), q = M.norm(M.sub(pole, n.map(v => v*along)));
  return {elbow: s.map((v,k) => v+(n[k]*cos+q[k]*sin)*a), hand: s.map((v,k) => v+n[k]*len)};
}
// sword stances. u runs from 0 to 1 during a cut
function stance(h, kind) {
  const cut = h.swing > 0, u = cut ? 1-Math.min(1,h.swing) : 0, arc = Math.sin(u*Math.PI);
  const place = (x,y,z,rx,ry=0) => M.mul(at(x,y,z), at(0,0,0,rx,ry));
  let gun, gun2 = null, second = [0,0,.2];
  if (kind === 'great') gun = cut ? place(.2-u*.2, .8-u*.25, -.45-arc*.4, .15, -1.4+u*3) : place(.22,.7,-.42, .22,1.35);
  else if (kind === 'low') gun = cut ? place(.05, 1.15-u*.95, -.5-arc*.35, 2.2-u*3) : place(.04,.22,-.62, .85);
  else if (kind === 'dual') {
    gun = cut ? place(.35, 1.15-u*.8, -.35-arc*.5, 2-u*2.8) : place(.36,1.14,-.2, .55,1);
    gun2 = cut ? place(-.3, .4+arc*.4, -.65-arc*.3, 1.4-u*2) : place(-.24,.36,-.62, 1.45);
    second = null;
  } else { gun = cut ? place(.4, 1.1-u*.8, -.5-arc*.4, 2-u*2.8) : place(.46,.2,-.45, .5); second = null; }
  return {gun, gun2, right: move(gun,[0,0,.03]), left: gun2 ? move(gun2,[0,0,.03]) : second && move(gun,second)};
}
// where the weapon and both hands sit, in chest space
function grip(h, lean) {
  const w = h.w, long = !['pistol','melee'].includes(w.type);
  let at_ = long ? [.16,.55,-.32] : [.08,.74,-1.08], tip = h.pitch - lean, right = [0,-.15,.1], left = [-.05,-.2,.08];
  if (w.type === 'melee') return stance(h, w.look);
  if (long) left = w.type === 'launcher' ? [0,-.12,-.55] : [0,-.05,Math.max(-.6, .2-w.look[1]-.15)];
  const busy = Math.sin(Math.PI*h.reload);          // reload: left hand fetches a magazine
  tip -= busy*.35;
  const P = [0,.72,0];
  const gun = M.mul(M.mul(at(...P), at(0,0,0,tip)), at(at_[0]-P[0], at_[1]-P[1], at_[2]-P[2]));
  let lh = left && move(gun,left);
  if (lh && busy) lh = lh.map((v,k) => v + ([-.3,.05,-.15][k]-v)*busy);
  return {gun, right: move(gun,right), left: lh};
}
function drawPerson(r, parts, p, o, headTurn, headTilt, hold) {
  const hip = (o.hip || (p.slide > 0 ? .4 : p.grounded ? hipHeight(o) : 1.2)) + (o.bob || 0);
  let root = M.mul(at(p.x,p.y,p.z,0,p.yaw), at(0,hip,0));
  if (p.roll > 0)   // somersault around the middle of the body
    root = M.mul(at(p.x,p.y+.8,p.z,0,p.yaw), M.mul(at(0,0,0,-(1-p.roll/.5)*Math.PI*2), at(0,-.3,0)));
  const chest = M.mul(root, at(0,0,0,o.lean,o.twist||0));
  const legs = M.mul(root, at(0,0,0,0,o.hipYaw||0));
  r.mesh(parts.torso, chest);
  r.mesh(parts.head, M.mul(chest, at(0,.8,0,o.tilt ?? headTilt,headTurn-(o.twist||0))));
  const g = hold && (hold.fist ? {right:hold.right, left:hold.left} : grip(hold, o.lean));
  for (const [x,h,k,a,e] of [[-1,o.hl,o.kl,o.al,o.el],[1,o.hr,o.kr,o.ar,o.er]]) {
    const thigh = M.mul(legs, at(x*.2,0,0,h));
    r.mesh(parts.thigh, thigh); r.mesh(parts.shin, M.mul(thigh, at(0,-.55,0,k)));
    const target = g && (x < 0 ? g.left : g.right);
    if (target) {
      const sh = [x*.46,.72,0], q = reach(sh, target, x);
      r.mesh(parts.arm, M.mul(chest, aim(sh,q.elbow))); r.mesh(parts.fore, M.mul(chest, aim(q.elbow,q.hand)));
    } else {
      const arm = M.mul(chest, at(x*.52,.72,0,a));
      r.mesh(parts.arm, arm); r.mesh(parts.fore, M.mul(arm, at(0,-.55,0,e)));
    }
  }
  return {hip: p.y+hip, chest, gun: g && g.gun && M.mul(chest, g.gun), gun2: g && g.gun2 && M.mul(chest, g.gun2)};
}
