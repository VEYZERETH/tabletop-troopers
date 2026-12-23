'use strict';
// Toy Town. "solids" lists what the player will collide with in Stage 2.
function buildToyTown() {
  const m = new Mesh(), solids = [];
  const solid = (x,y,z,w,h,d,col) => { m.box(x,y,z,w,h,d,col); solids.push({x,y,z,w,h,d}); };
  const shadow = (x,z,w,d) => m.box(x+.8, .02, z+.8, w, .04, d, [.34,.55,.29]);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  m.box(0,-4,0, 108,3,108, [.55,.36,.22]);       // wooden table
  m.box(0,-1,0, 100,1,100, [.46,.70,.36]);       // grass
  m.box(0,0,0, 100,.08,8, [.42,.44,.48]);        // roads
  m.box(0,0,0, 8,.1,100, [.42,.44,.48]);
  for (let i = -46; i <= 46; i += 6) if (Math.abs(i) > 5) {
    m.box(i,.08,0, 2.5,.05,.4, [1,.95,.7]);
    m.box(0,.1,i, .4,.05,2.5, [1,.95,.7]);
  }
  const walls = [[.95,.55,.45],[.98,.82,.4],[.5,.68,.9],[.93,.9,.82],[.72,.6,.85]];
  const roofs = [[.75,.25,.22],[.25,.42,.55],[.45,.3,.25]];
  const house = (x,z,w,d,h,wc,rc) => {
    shadow(x,z,w,d);
    solid(x,0,z, w,h,d, wc);
    const l=x-w/2-.4, r=x+w/2+.4, f=z-d/2-.4, b=z+d/2+.4, t=h+h*.5, c=[x,h+.5,z];
    m.quad([l,h,f],[r,h,f],[r,t,z],[l,t,z], rc, c);
    m.quad([l,h,b],[r,h,b],[r,t,z],[l,t,z], rc, c);
    m.tri([l,h,f],[l,h,b],[l,t,z], wc, c);
    m.tri([r,h,f],[r,h,b],[r,t,z], wc, c);
    m.box(x,0,z+d/2, 1.4,2.4,.15, [.35,.22,.15]);
    for (const s of [-1,1]) m.box(x+s*w*.3,h*.55,z+d/2, 1.2,1.2,.15, [.8,.95,1]);
  };
  for (const sx of [-1,1]) for (const sz of [-1,1]) {
    for (const [px,pz] of [[14,14],[32,14],[14,32]])
      house(sx*px, sz*pz, 8+rnd()*3, 7+rnd()*2, 4+rnd()*4,
            walls[rnd()*walls.length|0], roofs[rnd()*roofs.length|0]);
    for (let i = 0; i < 9; i++) {
      const x = sx*(24+rnd()*22), z = sz*(24+rnd()*22), s = .8+rnd()*.7;
      shadow(x,z,2.4*s,2.4*s);
      solid(x,0,z, .7*s,2*s,.7*s, [.45,.3,.18]);
      m.cone(x,1.6*s,z, 2.2*s,3*s, [.2,.52,.3]);
      m.cone(x,3.2*s,z, 1.7*s,2.6*s, [.27,.62,.33]);
    }
    for (let i = 0; i < 3; i++) solid(sx*(7+i*2.1),0,sz*6.5, 1.8,1.8,1.8, [.8,.6,.32]);
  }
  solid(30,0,-34, 6,14,6, [.9,.88,.82]);          // tower, a jetpack goal
  m.cone(30,14,-34, 5,5, [.8,.25,.25], 0, 4);
  for (let i = -49; i <= 49; i += 3.5) for (const e of [-49,49]) {
    m.box(i,0,e, .5,1.6,.5, [1,1,.95]); m.box(e,0,i, .5,1.6,.5, [1,1,.95]);
  }
  return {mesh: m, solids};
}
