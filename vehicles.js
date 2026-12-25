'use strict';
// Cars, bikes, tanks, boats and planes.
const RIDES = {car:{top:30,turn:1.8,r:1.8,cam:12}, bike:{top:36,turn:2.4,r:.9,cam:9},
  tank:{top:14,turn:1.1,r:2.4,cam:15}, boat:{top:22,turn:1.2,r:2,cam:15}, plane:{top:55,turn:1.1,r:2.5,cam:22}};
const RIDE_SPOTS = [['car',23,8],['bike',11,8],['car',-44,30],['car',56,-30],['car',-56,-60],['bike',6,70],['bike',-80,56],['car',56,90],
  ['tank',100,0],['tank',128,20],['car',128,-20],['boat',-158,0],['boat',-158,40],['boat',0,160],['plane',185,-25],['plane',185,25]];
function solidAt(x,y,z,r,solids) {
  return solids.some(s => Math.abs(x-s.x) < s.w/2+r && Math.abs(z-s.z) < s.d/2+r && y < s.y+s.h-.3 && y+1.5 > s.y);
}
function makeRides(solids) {
  return RIDE_SPOTS.map(([type,x,z]) => {
    for (let n = 0; n < 60 && solidAt(x,0,z,RIDES[type].r,solids); n++) x += n%2 ? n : -n;
    return {type, x, z, y: type === 'boat' ? -.6 : 0, yaw:0, v:0, pitch:0, cool:0, hp:100};
  });
}
// i = {mx: steer, mz: throttle, jump: climb, jet: dive}
function drive(o, i, dt, solids) {
  const t = RIDES[o.type], air = o.type === 'plane' && o.y > .1;
  const want = air ? Math.max(24, o.v + i.mz*20*dt) : i.mz*t.top*(i.mz < 0 ? .4 : 1);
  if (air) o.v = Math.min(t.top, o.v+16*dt);   // cruises by itself in the air
  else o.v += Math.max(-22*dt, Math.min(16*dt, want-o.v));
  o.yaw -= i.mx*t.turn*dt*(o.type === 'tank' || air ? 1 : Math.max(-1, Math.min(1, o.v/8)));
  const x = o.x - Math.sin(o.yaw)*o.v*dt, z = o.z - Math.cos(o.yaw)*o.v*dt;
  const blocked = Math.abs(x) > 320 || Math.abs(z) > 320 || solidAt(x,o.y,z,t.r,solids) ||
    (!air && (o.type === 'boat' ? onLand(x,z) : !onLand(x,z)));
  if (blocked) o.v *= -.3; else { o.x = x; o.z = z; }
  if (o.type !== 'plane') return;
  // takes off alone at speed; then stick up climbs and stick down descends
  let climb = 0;
  if (o.v > 28) climb = i.jet ? -10 : i.jump ? 12 : o.y < 16 && i.mz >= -.3 ? 9 : i.mz*12;
  else if (air) climb = -10;
  o.y = Math.max(onLand(o.x,o.z) ? 0 : -.6, Math.min(70, o.y + climb*dt));
  o.pitch = o.y > .1 ? climb*.025 : 0;
}
// bullets barely scratch; explosives do the real damage
const ARMOUR = {car:{bullet:.12,blast:.6}, bike:{bullet:.2,blast:1}, boat:{bullet:.08,blast:.55},
  plane:{bullet:.15,blast:.9}, tank:{bullet:0,blast:.3}};
function damageRide(o, amount, explosive) {
  o.hp = Math.max(0, o.hp - amount*ARMOUR[o.type][explosive ? 'blast' : 'bullet']);
  return o.hp <= 0;
}
// wheel or track roller lying sideways
function wheel(m, x,y,z, r, w, col=[.08,.08,.09]) {
  const c = [x,y,z];
  for (let k = 0; k < 12; k++) {
    const p = (a,side) => [x+side*w/2, y+Math.sin(a*Math.PI/6)*r, z+Math.cos(a*Math.PI/6)*r];
    m.quad(p(k,-1), p(k+1,-1), p(k+1,1), p(k,1), col, c);
    for (const s of [-1,1]) m.tri([x+s*w/2,y,z], p(k,s), p(k+1,s), k%2 ? [.75,.77,.8] : [.55,.57,.6], c);
  }
}
// all vehicles face -z
function rideModel(type, m) {
  const glass=[.55,.8,.95], dark=[.12,.13,.15], light=[1,.95,.6], red=[.8,.12,.1], army=[.33,.4,.22], steel=[.75,.77,.8];
  if (type === 'car') {
    m.box(0,.45,0, 2.3,.7,4.6, red); m.box(0,1.15,.35, 2.1,.75,2.3, glass); m.box(0,1.88,.45, 2.15,.14,1.9, red);
    for (const x of [-1.05,1.05]) { for (const z of [-.75,.45,1.45]) m.box(x,1.15,z, .12,.75,.12, red);
      for (const z of [-1.55,1.55]) wheel(m, x,.52,z, .52,.38); }
    for (const x of [-.75,.75]) { m.box(x,.8,-2.32, .5,.22,.06, light); m.box(x,.8,2.32, .5,.22,.06, [1,.2,.1]); }
    m.box(0,.55,-2.32, 1.2,.25,.06, dark);
  } else if (type === 'bike') {
    for (const z of [-1.1,1.1]) wheel(m, 0,.55,z, .55,.24);
    m.box(0,.55,0, .35,.45,1.5, dark); m.box(0,1,-.3, .55,.35,.9, red); m.box(0,1,.55, .4,.18,.9, dark);
    m.box(0,.6,-1, .14,.9,.14, steel); m.box(0,1.5,-.85, 1.1,.1,.1, dark); m.box(0,1.2,-1.05, .3,.28,.2, light);
  } else if (type === 'tank') {
    for (const x of [-1.6,1.6]) { m.box(x,.75,0, .75,.3,5.6, dark); m.box(x,.02,0, .75,.15,4.6, dark);
      for (let z = -2.2; z <= 2.3; z += 1.1) wheel(m, x,.48,z, .45,.6); }
    m.box(0,.7,0, 2.5,.8,5.4, army); m.box(0,1.5,.3, 2.3,.8,2.6, army); m.box(.5,2.3,.7, .8,.25,.8, dark);
    m.box(0,1.75,-2.6, .3,.3,3.4, army); m.box(0,1.7,-4.3, .42,.42,.4, dark);
  } else if (type === 'boat') {
    const c=[0,.6,0], hull=[.9,.9,.92];
    m.box(0,0,.6, 2.8,1,4.4, hull); m.box(0,.35,.6, 2.85,.2,4.45, red);
    for (const y of [0,1]) m.tri([-1.4,y,-1.6],[1.4,y,-1.6],[0,y,-4], hull, c);
    for (const s of [-1.4,1.4]) m.quad([s,0,-1.6],[0,0,-4],[0,1,-4],[s,1,-1.6], hull, c);
    m.box(0,1,1.2, 1.8,1,1.6, [.2,.4,.6]); m.box(0,1.45,.38, 1.6,.45,.06, glass); m.box(0,2,1.2, 2,.12,1.9, hull);
  } else {
    wheel(m,-1,.35,-.5,.35,.2); wheel(m,1,.35,-.5,.35,.2); wheel(m,0,.25,3.2,.25,.15);
    m.box(0,.8,.3, 1.3,1.2,6.4, steel); m.box(0,.95,-3.4, 1,.9,1, red); m.box(0,1.95,-.8, 1,.55,1.8, glass);
    m.box(0,1.2,-.3, 11,.18,1.8, [.2,.45,.7]); m.box(0,1.4,3.2, 4,.15,1, [.2,.45,.7]); m.box(0,1.8,3.3, .18,1.6,1, red);
    m.box(0,.55,-3.98, 2.6,.16,.08, dark); for (const x of [-1,1]) m.box(x,.4,-.5, .12,.5,.12, dark);
  }
}
