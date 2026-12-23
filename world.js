'use strict';
// Toy Country, 300 x 300: nine districts. "solids" is the collision list for Stage 2.
const AREAS = [
  ['Dusty Desert','Frost Peak','Pine Forest'],
  ['Harbor','Downtown','Fort Bravo'],
  ['Farmlands','Toy Village','Cargo Yard']];
const areaAt = (x,z) => {
  const i = v => Math.max(0, Math.min(2, Math.floor((v+150)/100)));
  return AREAS[i(z)][i(x)];
};
function buildWorld() {
  const m = new Mesh(), solids = [], roads = [];
  let seed = 11;
  const rnd = (a=0,b=1) => a + (b-a) * ((seed = seed*16807 % 2147483647) / 2147483647);
  const pick = list => list[rnd()*list.length|0];
  const solid = (x,y,z,w,h,d,col) => { m.box(x,y,z,w,h,d,col); solids.push({x,y,z,w,h,d}); };
  const shade = (x,z,w,d) => m.box(x+.8,.02,z+.8, w,.03,d, [.3,.33,.28]);
  const road = (ax,az,bx,bz,width=8,col=[.42,.44,.48],y=.09) => {
    const l = Math.hypot(bx-ax,bz-az), nx = -(bz-az)/l*width/2, nz = (bx-ax)/l*width/2;
    m.quad([ax+nx,y,az+nz],[bx+nx,y,bz+nz],[bx-nx,y,bz-nz],[ax-nx,y,az-nz], col, [(ax+bx)/2,y-1,(az+bz)/2]);
    roads.push({ax,az,bx,bz,width});
  };
  const nearRoad = (x,z,r) => roads.some(o => {
    const dx=o.bx-o.ax, dz=o.bz-o.az;
    const t = Math.max(0, Math.min(1, ((x-o.ax)*dx+(z-o.az)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-o.ax-t*dx, z-o.az-t*dz) < o.width/2 + r;
  });
  const free = (x,z,r) => !nearRoad(x,z,r) && !solids.some(s =>
    Math.abs(x-s.x) < r+s.w/2+1 && Math.abs(z-s.z) < r+s.d/2+1);
  // place n things at random clear spots in a district
  const scatter = (cx,cz,n,r,make) => {
    for (let t = 0; n > 0 && t < 600; t++) {
      const x = cx+rnd(-43,43), z = cz+rnd(-43,43);
      if (free(x,z,r)) { make(x,z); n--; }
    }
  };
  const house = (x,z,wall,roof) => {
    const w=rnd(7,10), d=rnd(6,8), h=rnd(4,7), t=h*1.5;
    const l=x-w/2-.4, r=x+w/2+.4, f=z-d/2-.4, b=z+d/2+.4, c=[x,h+.5,z];
    shade(x,z,w,d); solid(x,0,z, w,h,d, wall);
    m.quad([l,h,f],[r,h,f],[r,t,z],[l,t,z], roof, c);
    m.quad([l,h,b],[r,h,b],[r,t,z],[l,t,z], roof, c);
    m.tri([l,h,f],[l,h,b],[l,t,z], wall, c); m.tri([r,h,f],[r,h,b],[r,t,z], wall, c);
    m.box(x,0,z+d/2, 1.4,2.4,.15, [.3,.2,.15]);
    for (const [y,k] of [[h,.7],[h*1.25,.3]]) solids.push({x,y,z,w,h:h*.25,d:d*k});
  };
  const tower = (x,z) => {
    const w=rnd(8,13), d=rnd(8,13), h=rnd(10,30);
    shade(x,z,w,d); solid(x,0,z, w,h,d, pick([[.75,.78,.82],[.9,.7,.55],[.45,.6,.75],[.8,.45,.4]]));
    for (let y=2; y<h-2; y+=4) m.box(x,y,z, w+.2,1.4,d+.2, [.7,.88,.98]);
    m.box(x,h,z, w*.4,1.5,d*.4, [.35,.37,.4]);
  };
  const pine = snow => (x,z) => {
    const s=rnd(.8,1.6);
    solid(x,0,z, .7*s,2*s,.7*s, [.45,.3,.18]);
    m.cone(x,1.6*s,z, 2.2*s,3*s, snow?[.3,.55,.45]:[.2,.5,.3], 0, 6);
    m.cone(x,3.2*s,z, 1.6*s,2.6*s, snow?[.93,.96,1]:[.27,.62,.33], 0, 6);
  };
  const rock = col => (x,z) => {
    const s=rnd(1.5,3.5);
    solid(x,0,z, s*1.3,s,s*1.3, col); m.cone(x,s,z, s*.8,s*.6, col, 0, 5);
  };
  const crate = (x,z) => { solid(x,0,z, 2,2,2, [.8,.6,.32]); if (rnd()<.4) solid(x,2,z, 1.6,1.6,1.6, [.72,.52,.27]); };
  const cactus = (x,z) => {
    const h=rnd(3,6), g=[.3,.6,.35];
    solid(x,0,z, 1,h,1, g); m.box(x+1,h*.5,z, 1.2,.6,.6, g); m.box(x+1.5,h*.5,z, .6,1.8,.6, g);
  };

  m.box(0,-5,0, 312,4,312, [.55,.36,.22]);
  const ground = [[[.88,.74,.47],[.9,.93,.96],[.36,.56,.3]],
                  [[.62,.64,.62],[.56,.58,.6],[.63,.6,.42]],
                  [[.66,.72,.34],[.46,.7,.36],[.6,.55,.5]]];
  for (let r=0;r<3;r++) for (let c=0;c<3;c++) m.box((c-1)*100,-1,(r-1)*100, 100,1,100, ground[r][c]);

  // main grid, outer diagonals, winding dirt tracks, village and city streets
  for (const v of [-50,50]) { road(v,-150,v,150); road(-150,v,150,v); }
  road(-50,-50,-112,-112,6); road(50,50,112,112,6); road(50,-50,108,-108,5,[.55,.42,.28],.11);
  const dirt = [.74,.58,.36];
  road(-146,-80,-115,-100,5,dirt,.1); road(-115,-100,-85,-75,5,dirt,.1); road(-85,-75,-54,-95,5,dirt,.1);
  road(0,50,0,150,6,[.42,.44,.48],.1); road(-50,100,50,100,6,[.42,.44,.48],.11);
  for (const v of [-17,17]) { road(v,-50,v,50,5,[.35,.37,.4],.1); road(-50,v,50,v,5,[.35,.37,.4],.11); }

  // Downtown
  for (const x of [-34,0,34]) for (const z of [-34,0,34])
    if (x || z) tower(x,z);
  solid(0,0,0, 4,24,4, [.9,.88,.82]); m.cone(0,24,0, 4,6, [.95,.75,.2], 0, 4);
  // Desert: pyramid, mud houses, cacti, rocks
  for (let i=0;i<6;i++) solid(-118,i*2,-122, 30-i*5,2,30-i*5, [.8,.62,.36]);
  scatter(-100,-100,6,6,(x,z)=>house(x,z,[.83,.6,.4],[.66,.4,.26]));
  scatter(-100,-100,25,2,cactus); scatter(-100,-100,14,3,rock([.72,.5,.32]));
  // Snow: mountains, cabins, pines
  for (const [x,z,s] of [[0,-126,18],[-24,-118,12],[25,-120,13]]) {
    solid(x,0,z, s,s*.5,s, [.55,.6,.68]);
    m.cone(x,s*.5,z, s*.75,s, [.6,.65,.74], s*.25);
    m.cone(x,s*1.5,z, s*.25,s*.35, [.97,.98,1]);
    solids.push({x,y:s*.5,z,w:s*.75,h:s,d:s*.75});
  }
  scatter(0,-100,7,6,(x,z)=>house(x,z,[.55,.36,.24],[.95,.97,1]));
  scatter(0,-100,35,2,pine(true));
  // Forest
  scatter(100,-100,4,6,(x,z)=>house(x,z,[.6,.45,.3],[.3,.4,.25]));
  scatter(100,-100,110,1.8,pine(false)); scatter(100,-100,10,3,rock([.55,.57,.55]));
  // Harbor: sea, piers, boats, warehouses
  m.box(-132,0,0, 36,.05,92, [.25,.56,.78]);
  for (const z of [-30,0,30]) {
    solid(-122,0,z, 18,1,5, [.6,.45,.3]);
    m.box(-135,0,z+10, 12,2,5, [.85,.3,.25]); m.box(-137,2,z+10, 4,2.5,3, [.95,.95,.9]);
  }
  for (const z of [-28,4,32]) house(-92,z,[.6,.66,.72],[.35,.4,.5]);
  scatter(-90,0,18,2,crate);
  // Fort: walls with gates, corner towers
  const wall=[.55,.56,.42];
  for (const s of [-1,1]) for (const h of [-1,1]) {
    solid(100+h*20,0,s*34, 28,5,2, wall); solid(100+s*34,0,h*20, 2,5,28, wall);
    solid(100+s*34,0,h*34, 6,10,6, [.45,.47,.34]);
  }
  for (const [x,z] of [[87,-15],[113,-15],[87,15],[113,15]]) solid(x,0,z, 14,5,9, [.42,.5,.33]);
  scatter(100,0,30,2,crate);
  // Farm: fields, red barns, hay
  for (let i=0;i<8;i++) m.box(-118,0,66+i*9, 44,.08,4, i%2?[.55,.4,.22]:[.92,.78,.28]);
  scatter(-78,100,6,6,(x,z)=>house(x,z,[.75,.24,.2],[.4,.3,.28]));
  scatter(-100,100,35,2,(x,z)=>solid(x,0,z, 2.4,1.8,2.4, [.93,.76,.3]));
  // Village
  scatter(0,100,18,6,(x,z)=>house(x,z,pick([[.95,.55,.45],[.98,.82,.4],[.5,.68,.9],[.72,.6,.85]]),
    pick([[.75,.25,.22],[.25,.42,.55],[.45,.3,.25]])));
  scatter(0,100,20,2,pine(false));
  // Cargo yard: stacked containers make a maze
  for (let x=66;x<=138;x+=14) for (let z=64;z<=136;z+=12) {
    if (!free(x,z,5) || rnd()<.2) continue;
    const n=1+(rnd()*3|0);
    for (let i=0;i<n;i++) solid(x,i*3,z, 9,3,4, pick([[.8,.3,.25],[.2,.5,.7],[.9,.65,.2],[.3,.6,.45]]));
  }
  // border fence
  for (let i=-149;i<=149;i+=5) for (const e of [-149,149]) {
    m.box(i,0,e, .6,2,.6, [1,1,.95]); m.box(e,0,i, .6,2,.6, [1,1,.95]);
  }
  return {mesh: m, solids};
}
