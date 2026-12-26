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
// Melee animation. h.swing counts down from 1 to 0, so time moves forward.
const swordClamp = v => Math.max(0, Math.min(1, v));
const swordSmooth = v => v*v*(3-2*v);
function swordPoseAt(keys, time) {
  let i = 0;
  while (i < keys.length-2 && time > keys[i+1][0]) i++;
  const a = keys[i], b = keys[i+1];
  const t = swordClamp((time-a[0]) / Math.max(.0001, b[0]-a[0]));
  // The strike accelerates sharply; anticipation, follow-through and recovery stay fluid.
  const e = i === 1 ? 1-Math.pow(1-t, 3) : swordSmooth(t);
  return a.slice(1).map((v,k) => v+(b[k+1]-v)*e);
}
function swordTransform(v) {
  return M.mul(at(v[0],v[1],v[2]), at(0,0,0,v[3],v[4]));
}
// Five deliberately different two-handed Great Sword motions.
// Coordinates are authored in chest space; progress runs from 0 (wind-up) to 1 (recovery).
const GREAT_SWORD_MOVES = [
  { // 1. Overhead Hack
    impact:.47, body:[[0,0,0],[.16,-.12,-.18],[.48,.18,.25],[.70,.10,.10],[.88,0,.02],[1,0,0]],
    keys:[[0,.22,.70,-.42,.22,1.35],[.16,.16,1.08,-.28,-.68,1.50],[.48,.17,.10,-.58,.95,1.12],[.70,-.12,-.10,-.55,1.15,.55],[.88,.02,.48,-.42,.58,.9],[1,.22,.70,-.42,.22,1.35]]
  },
  { // 2. Horizontal Cleave
    impact:.45, body:[[0,0,0],[.16,-.05,-.34],[.45,.05,.46],[.70,.02,.20],[.88,0,.02],[1,0,0]],
    keys:[[0,.22,.70,-.42,.22,1.35],[.16,.52,.68,-.30,-.12,-1.42],[.45,-.52,.48,-.72,.18,1.55],[.70,-.36,.32,-.55,.56,.82],[.88,.04,.48,-.42,.62,.98],[1,.22,.70,-.42,.22,1.35]]
  },
  { // 3. Reverse Cleave
    impact:.46, body:[[0,0,0],[.15,-.05,.32],[.46,.08,-.43],[.70,.03,-.22],[.88,0,-.02],[1,0,0]],
    keys:[[0,.22,.70,-.42,.22,1.35],[.15,-.48,.66,-.32,-.10,1.44],[.46,.50,.48,-.72,.16,-1.60],[.70,.34,.31,-.54,.50,-.84],[.88,-.04,.48,-.42,.58,-.96],[1,.22,.70,-.42,.22,1.35]]
  },
  { // 4. Rising Diagonal Slash
    impact:.49, body:[[0,0,0],[.19,.08,-.28],[.49,-.10,.42],[.72,-.04,.22],[.89,0,.02],[1,0,0]],
    keys:[[0,.22,.70,-.42,.22,1.35],[.19,-.42,.20,-.56,.98,-1.10],[.49,.40,1.14,-.42,-.72,.78],[.72,.42,1.05,-.32,-.48,.52],[.89,.02,.54,-.44,.52,1.02],[1,.22,.70,-.42,.22,1.35]]
  },
  { // 5. Heavy Finisher — longer loading phase and committed overhead impact
    impact:.62, body:[[0,0,0],[.24,-.18,-.20],[.62,.24,.42],[.79,.12,.20],[.93,0,.03],[1,0,0]],
    keys:[[0,.22,.70,-.42,.22,1.35],[.24,.08,1.20,-.20,-.92,1.68],[.43,.02,1.24,-.18,-.86,1.62],[.62,.12,.04,-.62,1.18,.95],[.79,-.18,-.12,-.58,1.30,.48],[.93,.02,.48,-.42,.58,.86],[1,.22,.70,-.42,.22,1.35]]
  }
];

function stance(h, kind) {
  const active = h.swing > 0;
  const t = active ? swordClamp(1-h.swing) : 1;
  const idleGreat = [.22,.7,-.42,.22,1.35];
  const idleLow = [.04,.22,-.62,.85,0];
  let mainKeys, offKeys = null, second = [0,0,.25];

  // Defensive weapon posture: blade crosses the centreline, ready to receive an impact.
  if (h.blocking || h.parrying) {
    const guardPose = h.parrying
      ? [.02,.76,-.72,-.52,.30]
      : [.04,.78,-.58,-.34,.12];
    const gun = swordTransform(guardPose);
    return {gun, gun2:null, right:move(gun,[0,0,.035]), left:move(gun,[0,0,.30])};
  }

  if (kind === 'great') {
    const move = GREAT_SWORD_MOVES[Math.max(0,Math.min(4,h.attackIndex|0))];
    mainKeys = move.keys;
  } else if (kind === 'low') {
    mainKeys = [
      [0, ...idleLow],
      [.14,.28,.82,-.34,-.82,.72],
      [.41,-.34,.39,-.78,.96,-1.12],
      [.64,-.43,.22,-.48,.72,-1.48],
      [.86,.06,.45,-.50,.80,.18],
      [1, ...idleLow]
    ];
  } else if (kind === 'dual') {
    mainKeys = [
      [0,.36,1.14,-.20,.55,1],
      [.14,.48,1.08,-.30,-.72,1.15],
      [.42,-.36,.43,-.78,1.06,-1.02],
      [.66,-.42,.34,-.44,.72,-1.42],
      [.87,.22,.72,-.28,.15,.42],
      [1,.36,1.14,-.20,.55,1]
    ];
    offKeys = [
      [0,-.24,.36,-.62,1.45,0],
      [.14,-.45,.70,-.30,-.68,-.78],
      [.42,.36,.30,-.78,.90,1.08],
      [.66,.43,.24,-.45,.58,1.38],
      [.87,-.12,.43,-.30,-.18,-.42],
      [1,-.24,.36,-.62,1.45,0]
    ];
    second = null;
  } else {
    // One-handed weapons use a compact side cut, with a distinct follow-through.
    mainKeys = [
      [0,.46,.20,-.45,.50,0],
      [.14,.52,.83,-.30,-.85,.72],
      [.42,-.28,.38,-.74,.96,-1.08],
      [.65,-.36,.22,-.48,.70,-1.36],
      [.87,.32,.38,-.32,.28,.28],
      [1,.46,.20,-.45,.50,0]
    ];
    second = null;
  }

  const gun = swordTransform(swordPoseAt(mainKeys, t));
  const gun2 = offKeys ? swordTransform(swordPoseAt(offKeys, t)) : null;
  return {
    gun,
    gun2,
    right: move(gun,[0,0,.035]),
    left: gun2 ? move(gun2,[0,0,.035]) : second && move(gun,second)
  };
}
// A flat, close-fitting diagonal back mount. The hilt rises above the shoulder,
// while the blade descends toward the opposite hip; the broad face turns outward.
function swordBackMount(chest, weapon) {
  // Weapon model's hilt is at +Z and its point is at -Z. Rotate +Z upward
  // so the hilt sits above the shoulder and the blade tracks down to the opposite hip.
  const scale = weapon && weapon.name === "Veyzereth's Fang" ? .82 : .84;
  const mount = [
    0,0,1,0,       // local X points outward from the back
    .90,-.42,0,0,  // local Y follows the back plane
    .42,.90,0,0,   // local +Z (hilt end) points up and across the shoulder
    .02,.72,.255,1 // close to spine, upper back, slightly outward
  ];
  const sizing = [scale,0,0,0, 0,scale,0,0, 0,0,scale,0, 0,0,0,1];
  return M.mul(chest, M.mul(mount, sizing));
}
// The torso joins the cut instead of leaving the arms to do all the work.
function meleeBodyMotion(hold) {
  if (!hold || !hold.w || hold.w.type !== 'melee' || !(hold.swing > 0)) return {lean:0, twist:0};
  const profile = hold.w.look === 'great' ? GREAT_SWORD_MOVES[Math.max(0,Math.min(4,hold.attackIndex|0))] : null;
  const keys = profile ? profile.body : [[0,0,0],[.16,-.075,-.28],[.48,.12,.34],[.69,.075,.19],[.87,0,.025],[1,0,0]];
  const pose = swordPoseAt(keys, swordClamp(1-hold.swing));
  return {lean:pose[0], twist:pose[1]};
}
// where the weapon and both hands sit, in chest space
function grip(h, lean) {
  const w = h.w, long = !['pistol','melee'].includes(w.type);
  let at_ = long ? [.16,.55,-.32] : [.08,.74,-1.08], tip = h.pitch - lean, right = [0,-.15,.1], left = [-.05,-.2,.08];
  if (w.type === 'melee') return stance(h, w.look);
  if (h.blocking || h.parrying) {
    const P=[0,.72,0], gun=M.mul(M.mul(at(...P),at(0,0,0,h.parrying?tip-.12:tip+.28)),at(.03,-.16,-.60));
    return {gun,right:move(gun,[0,-.10,.10]),left:move(gun,[0,-.12,.38])};
  }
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
  const attack = meleeBodyMotion(hold);
  const chest = M.mul(root, at(0,0,0,o.lean+attack.lean,(o.twist||0)+attack.twist));
  const legs = M.mul(root, at(0,0,0,0,o.hipYaw||0));
  if(parts.pelvis) r.mesh(parts.pelvis, M.mul(root,at(0,-.05,0)));
  r.mesh(parts.torso, chest);
  if(parts.neck) r.mesh(parts.neck, M.mul(chest,at(0,.68,0)));
  r.mesh(parts.head, M.mul(chest, at(0,.88,0,o.tilt ?? headTilt,headTurn-(o.twist||0))));
  const g = hold && (hold.fist ? {right:hold.right, left:hold.left} : grip(hold, o.lean));
  for (const [x,h,k,a,e] of [[-1,o.hl,o.kl,o.al,o.el],[1,o.hr,o.kr,o.ar,o.er]]) {
    const thigh = M.mul(legs, at(x*.2,0,0,h));
    r.mesh(parts.thigh, thigh); r.mesh(parts.shin, M.mul(thigh, at(0,-.55,0,k)));
    const sh = [x*.48,.69,0];
    if(parts.shoulder) r.mesh(parts.shoulder, M.mul(chest,at(...sh)));
    const target = g && (x < 0 ? g.left : g.right);
    if (target) {
      const q = reach(sh, target, x);
      r.mesh(parts.arm, M.mul(chest, aim(sh,q.elbow))); r.mesh(parts.fore, M.mul(chest, aim(q.elbow,q.hand)));
    } else {
      const arm = M.mul(chest, at(x*.51,.68,0,a));
      r.mesh(parts.arm, arm); r.mesh(parts.fore, M.mul(arm, at(0,-.55,0,e)));
    }
  }
  return {hip: p.y+hip, chest, gun: g && g.gun && M.mul(chest, g.gun), gun2: g && g.gun2 && M.mul(chest, g.gun2)};
}
