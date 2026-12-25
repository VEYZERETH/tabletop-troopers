'use strict';
// Builds each gun from its shape numbers. Guns point towards -z.
const METAL = {k:[.11,.12,.14], g:[.36,.38,.42], s:[.78,.79,.83], w:[.55,.3,.13], t:[.7,.6,.42], o:[.32,.39,.22]};
function gunModel(m, w) {
  const [barrel, body, stock, mag, sight, mc, fc] = w.look, a = METAL[mc], b = METAL[fc], k = METAL.k;
  const small = w.type === 'pistol', front = .2-body, tip = front-barrel;
  // a slanted part made of thin slices
  const slant = (z,y,n,dz,wd,len,col) => { for (let i = 0; i < n; i++) m.box(0,y-i*.07,z+i*dz, wd,.075,len, col); };
  if (w.type === 'launcher' && mag !== 5) {
    m.box(0,-.05,-.3, .2,.2,body+barrel, a); m.box(0,-.08,.45, .28,.28,.25, k); slant(-.1,-.1,4,.02,.09,.12,b); slant(-.55,-.1,3,0,.08,.1,b);
    if (mag === 8) { m.box(0,-.09,tip-.15, .3,.3,.4, [.3,.4,.2]); m.box(0,-.02,tip-.45, .16,.16,.22, [.3,.4,.2]); m.box(0,-.07,.05, .24,.24,.6, b); }
    else m.box(0,-.09,tip-.1, .28,.28,.12, k);
  } else {
    m.box(0,0,.2-body/2, .13,small?.1:.17,body, a);                          // slide or receiver
    if (small) m.box(0,-.07,.2-body/2, .11,.07,body, b);
    m.box(0,small?.03:.06,front-barrel/2, .06,.06,barrel, k); m.box(0,small?.02:.05,tip, .09,.09,.06, k);
    if (!small) m.box(0,-.01,front-Math.min(barrel,.5)/2, .14,.13,Math.min(barrel,.5), b);  // handguard
    slant(.08,small?-.15:-.07,4,.03,.1,.13,b);                               // grip
    const mz = small ? .09 : -.25;
    if (mag === 1) slant(mz,small?-.42:-.1,small?3:6,0,.08,.12,k);
    if (mag === 2) slant(mz,-.1,6,-.035,.08,.15,mc === 'k' && fc === 'w' ? [.3,.18,.1] : k);
    if (mag === 3) m.box(0,-.4,mz, .16,.3,.3, k);
    if (mag === 4) { m.box(0,-.34,mz, .26,.26,.3, b); for (const x of [-.09,.09]) m.box(x,-.4,front-.2, .03,.45,.04, k); }
    if (mag === 5) m.box(0,-.08,front+.1, .22,.2,.26, a);                    // cylinder
    if (mag === 6) m.box(0,.16,-.35, .11,.07,.8, [.5,.45,.3]);               // top magazine
    if (mag === 7) m.box(0,-.09,front-.25, .09,.08,.6, k);                   // tube or pump
  }
  if (stock === 1) { slant(.3,.04,3,.1,.1,.22,b); m.box(0,-.16,.62, .11,.25,.16, b); }
  if (stock === 2) { m.box(0,.08,.45, .04,.04,.55, k); m.box(0,-.14,.72, .08,.26,.05, k); }
  if (stock === 3) { m.box(0,0,.36, .1,.1,.35, k); m.box(0,-.1,.58, .13,.25,.2, b); }
  const top = small ? .1 : .17;
  if (sight === 0) { m.box(0,top,tip+.1, .025,.07,.04, k); m.box(0,top,.1, .09,.05,.04, k); }
  if (sight === 1) { m.box(0,top,-.05, .09,.04,.18, k); for (const x of [-.04,.04]) m.box(x,top+.04,-.1, .02,.09,.04, k);
    m.box(0,top+.13,-.1, .1,.02,.04, k); m.box(0,top+.08,-.1, .02,.02,.02, [1,.1,.1]); }
  if (sight >= 2) { const l = sight === 3 ? .75 : .45; m.box(0,top+.07,-.2, .09,.09,l, k);
    for (const z of [-.2-l/2,-.2+l/2]) m.box(0,top+.05,z, .14,.14,.1, k);
    m.box(0,top+.07,-.14+l/2, .1,.1,.02, [.3,.65,.95]); for (const z of [-.32,-.08]) m.box(0,top,z, .04,.08,.05, k); }
}
