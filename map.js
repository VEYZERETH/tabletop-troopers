'use strict';
// Full map view. Enemies show only just after they shoot.
function drawMap(world, p, foes) {
  const c = document.getElementById('mapview'), g = c.getContext('2d');
  const size = Math.min(innerWidth, innerHeight)-24;
  c.width = c.height = size;
  const k = size/300, u = v => (v+150)*k;
  const colors = ['#e0bd78','#e6edf5','#5c8f4d','#9ea39e','#8f9499','#a19a6b','#a8b857','#75b35c','#998c80'];
  colors.forEach((col,i) => { g.fillStyle = col; g.fillRect(i%3*size/3, (i/3|0)*size/3, size/3+1, size/3+1); });
  for (const r of world.roads) { g.strokeStyle = '#555b66'; g.lineWidth = r.width*k; g.beginPath(); g.moveTo(u(r.ax),u(r.az)); g.lineTo(u(r.bx),u(r.bz)); g.stroke(); }
  g.fillStyle = '#5a3d33'; for (const s of world.lots) g.fillRect(u(s.x-s.w/2), u(s.z-s.d/2), s.w*k, s.d*k);
  g.fillStyle = '#111'; g.font = 'bold 10px system-ui'; g.textAlign = 'center';
  AREAS.forEach((row,z) => row.forEach((name,x) => g.fillText(name, (x+.5)*size/3, (z+.15)*size/3)));
  g.fillStyle = '#e22'; for (const e of foes) if (e.cool > 0 && e.sees) { g.beginPath(); g.arc(u(e.x),u(e.z),4,0,7); g.fill(); }
  g.save(); g.translate(u(p.x),u(p.z)); g.rotate(-p.yaw);
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0,-9); g.lineTo(6,7); g.lineTo(-6,7); g.closePath(); g.stroke(); g.fill(); g.restore();
}
