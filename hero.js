'use strict';
// Veyzereth: smooth mannequin body, painted tattoos, white hair and eyes. Only the player uses this.
const SKIN=[.76,.64,.6], INK=[.13,.1,.15], CLOTH=[.07,.06,.09], HAIR=[.94,.94,.97];
const push3 = (m, list, col) => { for (const [p,n] of list) m.data.push(...p, ...n, ...col); };
// rounded shape through rings [height, radius]; paint(t, angle) gives the colour
function tube(m, rings, depth, paint, sides=18) {
  for (let r = 0; r < rings.length-1; r++) for (let k = 0; k < 5; k++) for (let i = 0; i < sides; i++) {
    const v = (j,u) => { const [y0,a] = rings[r], [y1,b] = rings[r+1], f = u/5, q = j/sides*Math.PI*2, R = a+(b-a)*f;
      return [[Math.cos(q)*R, y0+(y1-y0)*f, Math.sin(q)*R*depth], M.norm([Math.cos(q), 0, Math.sin(q)/depth])]; };
    const a=v(i,k), b=v(i+1,k), c=v(i+1,k+1), d=v(i,k+1);
    push3(m, [a,b,c,a,c,d], paint(a[0][1], (i+.5)/sides*Math.PI*2, a[0][0]));
  }
}
function ball(m, x,y,z, rx,ry,rz, col, from=-1) {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) {
    const v = (u,w) => { const a = u/14*Math.PI*2, b = -Math.PI/2+w/8*Math.PI;
      const n = [Math.cos(b)*Math.cos(a), Math.sin(b), Math.cos(b)*Math.sin(a)];
      return [[x+n[0]*rx, y+n[1]*ry, z+n[2]*rz], n]; };
    if (Math.sin(-Math.PI/2+(j+.5)/8*Math.PI) < from) continue;
    const a=v(i,j), b=v(i+1,j), c=v(i+1,j+1), d=v(i,j+1);
    push3(m, [a,b,c,a,c,d], col);
  }
}
// A tapered four-sided lock gives the hairstyle volume instead of loose paper-like spikes.
function hairStrand(m, points, widths, col) {
  const rings = points.map((point,i) => {
    const before = points[Math.max(0,i-1)], after = points[Math.min(points.length-1,i+1)];
    const tangent = M.norm(M.sub(after,before));
    let side = M.cross(tangent,[0,0,1]);
    if (Math.hypot(...side) < .01) side = M.cross(tangent,[0,1,0]);
    side = M.norm(side);
    const depth = M.norm(M.cross(tangent,side)), w = widths[i];
    return [
      point.map((v,k)=>v+side[k]*w),
      point.map((v,k)=>v+depth[k]*w*.42),
      point.map((v,k)=>v-side[k]*w),
      point.map((v,k)=>v-depth[k]*w*.42)
    ];
  });
  for (let i=0;i<rings.length-1;i++) {
    const center = points[i].map((v,k)=>(v+points[i+1][k])/2);
    for (let j=0;j<4;j++) m.quad(rings[i][j],rings[i][(j+1)%4],rings[i+1][(j+1)%4],rings[i+1][j],col,center);
  }
}
// tribal flame streaks, flat on the skin
const tattoo = (y,a) => Math.sin(a*3+y*17) + .7*Math.sin(y*29-a*5) > 1.05 ? INK : SKIN;
function buildHero(renderer) {
  const make = f => { const m = new Mesh(); f(m); return renderer.upload(m); };
  const cloth = () => CLOTH;
  return {
    torso: make(m => {
      tube(m, [[0,.25],[.2,.24],[.45,.34],[.62,.42],[.73,.4],[.82,.13]], .62, (y,a,p) => {
        const front = Math.sin(a) < -.5;
        if (y > .36 && (front ? Math.abs(p[0]) > .13 : true)) return tattoo(y,a);
        if (front && y < .42 && (Math.abs(p[0]) < .025 || y%.12 < .022)) return [.62,.5,.48];
        return SKIN; });
      tube(m, [[-.14,.3],[.04,.27],[.11,.26]], .75, cloth); }),
    head: make(m => {
      tube(m, [[0,.09],[.16,.085]], 1, () => SKIN, 12);
      ball(m, 0,.35,0, .2,.235,.21, SKIN); ball(m, 0,.24,-.05, .13,.11,.15, SKIN);
      for (const x of [-.075,.075]) { m.box(x,.345,-.207, .072,.032,.012, [.98,.98,1]); m.box(x,.345,-.216, .018,.026,.006, [.7,.72,.78]);
        m.box(x,.383,-.207, .09,.014,.016, [.35,.27,.28]); }
      m.box(0,.27,-.215, .03,.07,.04, [.68,.55,.52]); m.box(0,.19,-.195, .08,.012,.012, [.45,.28,.3]);
      // Smooth scalp cap, swept-back crown locks, controlled fringe and cheek-length side locks.
      ball(m, 0,.405,.025, .222,.205,.23, [.91,.93,.97], .015);
      const pale=[.96,.97,1], shade=[.82,.85,.91], cool=[.88,.91,.96];
      // The top layers flow from the hairline toward the back of the head.
      for (let i=0;i<5;i++) {
        const x=-.16+i*.08, bend=(i-2)*.012;
        hairStrand(m, [[x,.535,-.055],[x*.86,.61,-.005],[x*.72,.59,.105+bend],[x*.54,.50,.235+bend]], [.038,.060,.043,.002], i%2 ? pale : cool);
      }
      // A separated, tapered fringe frames the forehead without hiding the eyes.
      for (let i=0;i<5;i++) {
        const x=-.16+i*.08, drift=(i-2)*.012;
        hairStrand(m, [[x,.545,-.085],[x+drift,.515,-.16],[x+drift*1.3,.475,-.215],[x+drift*1.5,.435+(i%2)*.018,-.238]], [.036,.052,.035,.002], i%2 ? pale : shade);
      }
      // Long temple locks soften the silhouette on both sides of the face.
      for (const side of [-1,1]) {
        hairStrand(m, [[side*.17,.49,-.015],[side*.215,.40,-.055],[side*.235,.27,-.075],[side*.205,.125,-.055]], [.055,.064,.040,.002], pale);
        hairStrand(m, [[side*.19,.45,.075],[side*.225,.36,.13],[side*.22,.245,.19],[side*.18,.17,.21]], [.042,.050,.032,.002], cool);
      }
      // Short layered locks at the nape keep the rear profile finished.
      for (let i=0;i<4;i++) {
        const x=-.14+i*.093;
        hairStrand(m, [[x,.48,.16],[x*1.12,.39,.22],[x*1.08,.27,.245],[x*.98,.20,.22]], [.045,.052,.032,.002], i%2 ? pale : shade);
      }
    }),
    thigh: make(m => tube(m, [[-.6,.21],[0,.2],[.06,.12]], 1, cloth, 14)),
    shin: make(m => { tube(m, [[-.57,.25],[-.2,.23],[0,.21]], 1, cloth, 14); ball(m, 0,-.6,-.07, .1,.07,.19, [.5,.42,.4]); }),
    arm: make(m => { ball(m, 0,0,0, .15,.15,.15, SKIN); tube(m, [[-.56,.085],[-.3,.125],[0,.13]], 1, tattoo, 14); }),
    fore: make(m => { ball(m, 0,0,0, .088,.088,.088, SKIN); tube(m, [[-.56,.058],[-.18,.105],[0,.088]], 1, tattoo, 14);
      ball(m, 0,-.63,0, .072,.09,.055, SKIN); m.box(0,-.74,-.015, .1,.07,.055, SKIN); }),
    sash: make(m => m.quad([-.09,0,0],[.09,0,0],[.04,-1.1,0],[-.12,-1,0], CLOTH, [0,0,1]))
  };
}
// Veyzereth's Fang: claw hilt, red eye, rough black spine, steel-green edges
function fangModel(m) {
  const dark=[.12,.12,.13], rough=[.21,.2,.2], edge=[.36,.55,.52], red=[.75,.06,.08];
  m.box(0,-.04,.12, .07,.08,.34, dark); ball(m, 0,0,.4, .05,.075,.075, red);
  for (const s of [-1,1]) { m.tri([0,s*.03,.3],[0,s*.11,.42],[0,s*.14,.55], dark, [.05,0,.4]);
    for (const [z,y] of [[-.06,.28],[-.2,.22]]) { m.box(0,s*.1-.035,z, .09,.07,.11, rough);
      m.tri([.04,s*.12,z-.06],[-.04,s*.12,z+.06],[0,s*y,z+.17], dark, [0,0,z]); } }
  for (const x of [-.018,.018]) { const c = [0,0,-1];
    m.quad([x,.13,-.12],[x,.14,-1.35],[x,-.14,-1.35],[x,-.13,-.12], edge, c);
    m.tri([x,.14,-1.35],[x,0,-1.85],[x,-.14,-1.35], edge, c); }
  for (let i = 0; i < 20; i++) { const z = -.14-i*.07, w = .085-i*.0023;
    m.box(0,-w,z, .075,w*2,.075, i%2 ? dark : rough);
    for (const s of [-1,1]) m.tri([0,s*w,z+.04],[0,s*w,z-.04],[s*.02,s*(w+.045),z+.05], dark, [0,0,z]); }
}
function bladeModel(m, w) {
  if (w.name === "Veyzereth's Fang") return fangModel(m);
  if (w.name === 'Frying Pan') { m.box(0,0,0, .1,.1,.35, [.4,.25,.15]); return m.cone(0,0,-.6, .35,.1, [.2,.2,.22], .35, 9); }
  const great = w.name === 'Great Sword', len = great ? 1.6 : w.name === 'Short Sword' ? .75 : 1.3;
  m.box(0,-.035,.14, .06,.07,.34, [.14,.1,.1]); m.box(0,-.11,-.05, great ? .14 : .1, great ? .42 : .22, .04, [.6,.5,.2]);
  m.box(0,great ? -.13 : -.045,-len/2-.07, .025,great ? .26 : .09,len, [.82,.85,.9]);
  m.tri([0,great ? .13 : .045,-len-.07],[0,0,-len-.3],[0,great ? -.13 : -.045,-len-.07], [.9,.92,.96], [.1,0,-len]);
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
