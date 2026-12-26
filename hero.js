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
  const cloth = [0.055,0.05,0.075], leather = [0.12,0.105,0.12];
  const skinShade = [0.62,0.50,0.47], skinLight = [0.86,0.72,0.67];
  return {
    // Anatomical torso: broad upper chest, defined rib cage, narrow waist and natural pelvis transition.
    torso: make(m => {
      tube(m, [[0,.245],[.10,.255],[.20,.285],[.32,.335],[.45,.365],[.56,.405],[.66,.415],[.74,.375],[.81,.245],[.86,.145]], .72, (y,a,p) => {
        const front = Math.sin(a) < -.48;
        if (y > .34 && (front ? Math.abs(p[0]) > .14 : true)) return tattoo(y,a);
        if (front && y > .22 && y < .38 && Math.abs(p[0]) < .025) return skinShade;
        if (front && y > .40 && y < .68 && Math.abs(p[0]) < .018) return skinLight;
        return SKIN;
      }, 24);
      // Pectoral and abdominal definition is subtle, not bodybuilder exaggeration.
      ball(m,-.16,.49,-.205,.17,.115,.055,SKIN);
      ball(m,.16,.49,-.205,.17,.115,.055,SKIN);
      for (const y of [.315,.225]) {
        m.box(0,y,-.205,.28,.012,.012,skinShade);
      }
      // Clavicle highlights and shoulder transitions.
      for (const side of [-1,1]) {
        m.box(side*.17,.695,-.225,.25,.018,.018,skinLight);
        ball(m,side*.385,.66,0,.155,.155,.15,SKIN);
      }
      // Lower waist cloth remains part of Veyzereth's established outfit.
      tube(m, [[-.16,.30],[-.04,.285],[.04,.275],[.12,.29]], .77, () => cloth, 20);
      m.box(0,.10,-.29,.18,.045,.018,leather);
    }),
    neck: make(m => {
      tube(m, [[-.10,.12],[-.035,.105],[.10,.115],[.20,.14]], .92, () => SKIN, 18);
      for (const side of [-1,1]) ball(m,side*.08,.06,-.082,.035,.095,.045,skinShade);
    }),
    pelvis: make(m => {
      tube(m, [[-.24,.25],[-.15,.29],[-.04,.30],[.055,.27]], .78, () => cloth, 20);
      for (const side of [-1,1]) ball(m,side*.19,-.10,0,.13,.16,.15,leather);
    }),
    shoulder: make(m => {
      ball(m,0,0,0,.165,.17,.16,SKIN);
      tube(m, [[-.20,.12],[-.08,.15],[.06,.145]], 1, () => SKIN, 16);
    }),
    head: make(m => {
      // Jaw, chin, cheekbones and cranium are separate overlapping forms for a more human silhouette.
      ball(m,0,.315,0,.188,.245,.185,SKIN);
      ball(m,0,.165,-.045,.137,.125,.145,SKIN);
      ball(m,-.125,.315,-.075,.078,.105,.105,SKIN);
      ball(m,.125,.315,-.075,.078,.105,.105,SKIN);
      // Ears with shallow inner detail.
      for (const side of [-1,1]) {
        ball(m,side*.19,.335,.005,.046,.082,.045,SKIN);
        ball(m,side*.207,.34,-.012,.018,.044,.025,skinShade);
      }
      // Nose bridge, tip and nostril shadow.
      ball(m,0,.292,-.176,.031,.076,.046,skinLight);
      ball(m,0,.247,-.205,.046,.032,.046,SKIN);
      for (const side of [-1,1]) ball(m,side*.026,.227,-.202,.012,.009,.012,skinShade);
      // Eyes, eyelids and brows face the front (-Z).
      for (const x of [-.073,.073]) {
        ball(m,x,.365,-.164,.047,.024,.018,[.96,.96,.98]);
        ball(m,x,.365,-.181,.014,.019,.009,[.33,.30,.34]);
        m.box(x,.403,-.165,.082,.014,.022,[.30,.23,.25]);
      }
      m.box(0,.184,-.174,.075,.012,.014,[.48,.29,.30]);
      // Scalp cap, layered fringe and temple locks retain the hairstyle the user liked.
      ball(m,0,.445,.02,.218,.205,.225,[.91,.93,.97],.015);
      const pale=[.96,.97,1], shade=[.82,.85,.91], cool=[.88,.91,.96];
      for (let i=0;i<5;i++) {
        const x=-.16+i*.08, bend=(i-2)*.012;
        hairStrand(m,[[x,.56,-.055],[x*.86,.635,-.005],[x*.72,.615,.105+bend],[x*.54,.525,.235+bend]],[.038,.060,.043,.002],i%2?pale:cool);
      }
      for (let i=0;i<5;i++) {
        const x=-.16+i*.08, drift=(i-2)*.012;
        hairStrand(m,[[x,.565,-.085],[x+drift,.535,-.16],[x+drift*1.3,.495,-.215],[x+drift*1.5,.455+(i%2)*.018,-.238]],[.036,.052,.035,.002],i%2?pale:shade);
      }
      for (const side of [-1,1]) {
        hairStrand(m,[[side*.17,.515,-.015],[side*.215,.425,-.055],[side*.235,.295,-.075],[side*.205,.145,-.055]],[.055,.064,.040,.002],pale);
        hairStrand(m,[[side*.19,.475,.075],[side*.225,.385,.13],[side*.22,.265,.19],[side*.18,.19,.21]],[.042,.050,.032,.002],cool);
      }
      for (let i=0;i<4;i++) {
        const x=-.14+i*.093;
        hairStrand(m,[[x,.50,.16],[x*1.12,.41,.22],[x*1.08,.29,.245],[x*.98,.22,.22]],[.045,.052,.032,.002],i%2?pale:shade);
      }
    }),
    thigh: make(m => {
      tube(m,[[-.62,.135],[-.52,.17],[-.35,.19],[-.16,.205],[0,.19],[.07,.15]],1,() => cloth,18);
      ball(m,0,-.20,-.012,.155,.22,.17,leather);
      // Knee seam and kneecap definition.
      ball(m,0,-.55,-.055,.118,.105,.12,cloth);
    }),
    shin: make(m => {
      tube(m,[[-.61,.105],[-.48,.12],[-.28,.145],[-.08,.125],[0,.115]],1,() => cloth,18);
      ball(m,0,-.25,.045,.112,.18,.105,leather);
      ball(m,0,-.61,-.095,.105,.075,.185,[.42,.36,.34]);
    }),
    arm: make(m => {
      ball(m,0,-.05,0,.16,.16,.155,SKIN);
      tube(m,[[-.58,.075],[-.46,.105],[-.30,.13],[-.12,.145],[0,.13]],1,() => SKIN,18);
      ball(m,0,-.30,-.005,.125,.19,.125,SKIN);
      ball(m,0,-.56,0,.095,.095,.095,skinShade);
      // Fine tattoo bands stay restrained and follow the upper arm surface.
      tube(m,[[-.45,.106],[-.40,.112]],1,() => INK,16);
    }),
    fore: make(m => {
      ball(m,0,0,0,.095,.10,.095,SKIN);
      tube(m,[[-.56,.055],[-.45,.075],[-.27,.096],[-.10,.105],[0,.09]],1,() => SKIN,18);
      ball(m,0,-.60,0,.078,.082,.065,SKIN); // wrist
      ball(m,0,-.69,-.018,.092,.105,.075,SKIN); // palm
      // Four separate fingers and a thumb make the hands readable at game scale.
      for (let i=0;i<4;i++) {
        const x=(i-1.5)*.041, length=.105+((i===1||i===2)?.018:0);
        ball(m,x,-.775,-.035,.019,.052,.021,SKIN);
        ball(m,x,-.815-length*.25,-.035,.016,.036,.018,SKIN);
      }
      ball(m,.105,-.705,-.025,.023,.065,.024,SKIN);
      ball(m,-.105,-.705,-.025,.023,.065,.024,SKIN);
      // Subtle knuckle highlights.
      for (let i=0;i<4;i++) ball(m,(i-1.5)*.041,-.735,-.081,.012,.014,.009,skinLight);
    }),
    sash: make(m => m.quad([-.09,0,0],[.09,0,0],[.04,-1.1,0],[-.12,-1,0],CLOTH,[0,0,1]))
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
