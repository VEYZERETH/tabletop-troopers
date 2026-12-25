'use strict';
// Your character: white spiky hair, one violet eye, serpent coils, black wide trousers.
function buildHero(renderer) {
  const skin=[.72,.62,.6], shade=[.56,.47,.47], cloth=[.07,.06,.09], snake=[.12,.11,.14], scale=[.26,.24,.3], hair=[.93,.93,.96];
  const make = f => { const m = new Mesh(); f(m); return renderer.upload(m); };
  const flat = (m, from, k) => { for (let i = from+2; i < m.data.length; i += 9) m.data[i] *= k; };
  const coil = (m, y0, y1, r0, r1, turns, rz=1) => { const n = turns*18;
    for (let i = 0; i < n; i++) { const t = i/n, a = t*turns*Math.PI*2, r = r0+(r1-r0)*t;
      m.box(Math.cos(a)*r, y0+(y1-y0)*t, Math.sin(a)*r*rz, .09,.085,.09, i%3 ? snake : scale); } };
  const limb = (top, bottom, col, extra) => make(m => { m.cone(0,-.55,0, bottom,.55, col, top, 10); if (extra) extra(m); });
  return {
    torso: make(m => { m.cone(0,0,0, .27,.45, skin, .3, 12); m.cone(0,.45,0, .3,.36, skin, .46, 12); flat(m,0,.62);
      for (const x of [-.17,.17]) { m.box(x,.5,-.24, .3,.2,.07, skin); m.box(x*.45,.09,-.175, .12,.1,.04, shade);
        m.box(x*.45,.21,-.18, .12,.1,.04, shade); m.box(x*.45,.33,-.19, .12,.1,.04, shade); }
      coil(m, .06,.74, .33,.47, 2, .64); m.box(.06,.6,-.33, .14,.09,.2, snake); m.box(.1,.63,-.43, .03,.03,.03, [.7,.3,.9]);
      const a = m.data.length; m.cone(0,-.08,0, .34,.2, cloth, .29, 12); flat(m,a,.75); }),
    head: make(m => { m.cone(0,0,0, .1,.14, skin, .1, 8); m.cone(0,.1,0, .12,.2, skin, .25, 10); m.cone(0,.3,0, .25,.22, skin, .22, 10);
      for (const [x,col] of [[-.1,[.6,.2,1]],[.1,[.85,.86,.9]]]) { m.box(x,.28,-.235, .1,.055,.04, col); m.box(x,.355,-.24, .15,.03,.04, shade); }
      m.box(0,.2,-.25, .045,.09,.05, shade); m.box(0,.12,-.2, .11,.022,.04, [.4,.25,.27]);
      const c = [0,.42,0];
      for (let i = 0; i < 46; i++) { const a = i*2.4, up = (i%7)/7, r = .27-up*.12, y = .38+up*.2;
        const front = Math.sin(a) < -.5, tip = [Math.cos(a)*(r+.2), y+(front ? -.04 : .14+up*.12), Math.sin(a)*(r+.17)];
        const l = [Math.cos(a-.45)*r, y, Math.sin(a-.45)*r], q = [Math.cos(a+.45)*r, y, Math.sin(a+.45)*r];
        m.tri(l,q,tip, hair, c); m.tri(l,q,[0,.62,0], hair, [0,.3,0]); } }),
    thigh: limb(.24,.27, cloth), shin: limb(.27,.3, cloth, m => m.box(0,-.62,-.08, .22,.11,.42, shade)),
    arm: limb(.17,.12, skin, m => coil(m, -.5,0, .15,.19, 2)),
    fore: limb(.13,.085, skin, m => { coil(m, -.5,0, .11,.145, 2); m.box(0,-.66,0, .15,.14,.11, skin);
      for (const x of [-.05,0,.05]) m.box(x,-.73,-.02, .035,.1,.05, shade); }),
    sash: make(m => m.quad([-.09,0,0],[.09,0,0],[.04,-1.1,0],[-.12,-1,0], cloth, [0,0,1]))
  };
}
// flames that wrap the body
function buildFlames(renderer, rgb) {
  return [0,1].map(v => { const m = new Mesh();
    for (let i = 0; i < 13; i++) {
      const a = (i+v*.5)/13*Math.PI*2, h = 2.7+((i*7+v*3)%5)*.28, w = .3, low = -.05+((i*3)%4)*.15;
      const p = (da,r,y) => [Math.cos(a+da)*r, y, Math.sin(a+da)*r], c = [0,1.5,0];
      m.quad(p(-w,.6,low), p(w,.6,low), p(w*.8,.95,1.4), p(-w*.8,.95,1.4), rgb, c);
      m.tri(p(-w*.8,.95,1.4), p(w*.8,.95,1.4), p(v?.2:-.2,.4,h), rgb, c);
    }
    return renderer.upload(m); });
}
function tigerHead(m) {
  const o=[1,.55,.12], w=[1,.95,.85], k=[.15,.08,.05];
  m.box(0,-.5,0, 1.2,1,1, o); m.box(0,-.5,-.6, .7,.45,.35, w); m.box(0,-.85,-.55, .6,.2,.3, o);
  for (const x of [-.45,.45]) { m.box(x,.5,.1, .3,.35,.2, o); m.box(x*.6,.1,-.52, .22,.12,.06, w); m.box(x*.4,-.5,-.78, .08,.22,.06, w); }
  for (const y of [.25,.38]) m.box(0,y,-.52, .5,.06,.05, k);
  for (const x of [-.62,.62]) for (const y of [-.2,.1]) m.box(x,y,0, .06,.1,.6, k);
}
