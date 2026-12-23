'use strict';
function makeInput(layer) {
  const state = {mx:0, mz:0, jump:false, jet:false, crouch:false, slide:false, free:false, fire:false, reload:false, swap:false, melee:false, lookX:0, lookY:0, third:true};
  const active = new Map(), stick = document.getElementById('stick'), knob = stick.firstElementChild;
  const down = e => {
    e.preventDefault();
    const el = e.currentTarget, act = el.dataset.act;
    const move = !act && e.clientX < innerWidth*.45 && ![...active.values()].some(t => t.move);
    el.setPointerCapture(e.pointerId);
    active.set(e.pointerId, {x:e.clientX, y:e.clientY, ox:e.clientX, oy:e.clientY, act, move});
    if (['jump','jet','slide','free','fire','reload','swap','melee'].includes(act)) state[act] = true;
    if (act === 'crouch') el.classList.toggle('on', state.crouch = !state.crouch);
    if (act === 'camera') state.third = !state.third;
    if (move) { stick.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; knob.style.transform = ''; }
  };
  const drag = e => {
    const t = active.get(e.pointerId); if (!t) return;
    if (t.move) {
      let dx = (e.clientX-t.ox)/55, dy = (e.clientY-t.oy)/55;
      const l = Math.hypot(dx,dy); if (l > 1) { dx /= l; dy /= l; }
      state.mx = dx; state.mz = -dy; knob.style.transform = `translate(${dx*40}px,${dy*40}px)`;
    } else { state.lookX += e.clientX-t.x; state.lookY += e.clientY-t.y; }
    t.x = e.clientX; t.y = e.clientY;
  };
  const up = e => {
    const t = active.get(e.pointerId); if (!t) return;
    active.delete(e.pointerId);
    if (['jump','jet','free','fire'].includes(t.act)) state[t.act] = false;
    if (t.move) { state.mx = state.mz = 0; stick.style.display = 'none'; }
  };
  for (const el of [layer, ...document.querySelectorAll('[data-act]')]) {
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', drag);
    for (const n of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(n, up);
  }
  return state;
}
