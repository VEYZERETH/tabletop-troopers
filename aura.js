'use strict';
// Anime-style aura: a jagged flame outline that always faces the camera.
function auraFlame(rgb, t, size, outer, inner) {
  const m = new Mesh(), N = 26, sun = M.norm([.4,.85,.3]);
  const edge = (side, i, scale) => {
    const u = i/N, y = -.1 + u*4.1*size*(.65+.35*scale);
    const body = Math.sin(Math.PI*Math.min(1, u*.82+.16))*(1-u*u*.55);
    const wave = (u*6 - t*3.2 + (side > 0 ? .5 : 0)) % 1, spike = i && i < N ? Math.pow((wave+1)%1, 2)*.55 : 0;
    const x = side*(1.25*body*(1+spike)*size*scale) + Math.sin(u*9-t*11+side)*.05;
    return [x, y + spike*.5*scale, 0];
  };
  for (const side of [-1,1]) for (let i = 0; i < N; i++)
    for (const p of [edge(side,i,inner), edge(side,i,outer), edge(side,i+1,outer), edge(side,i,inner), edge(side,i+1,outer), edge(side,i+1,inner)])
      m.data.push(...p, ...sun, ...rgb);
  return m;
}
