'use strict';
function makeInput(layer) {
  const state = {mx:0, mz:0, jump:false, jet:false, crouch:false, slide:false, free:false, fire:false, aimX:0, aimY:0, reload:false, swap:false, melee:false, lookX:0, lookY:0, third:true, held:{}, view:0, use:false};
  const active = new Map(), stick = document.getElementById('stick'), knob = stick.firstElementChild;
  const down = e => {
    e.preventDefault();
    if (EDITING) return;
    const el = e.currentTarget, act = el.dataset.act;
    const move = !act && e.clientX < innerWidth*.45 && ![...active.values()].some(t => t.move);
    el.setPointerCapture(e.pointerId); if (act) state.held[act] = true;
    active.set(e.pointerId, {x:e.clientX, y:e.clientY, ox:e.clientX, oy:e.clientY, act, move});
    if (['jump','jet','slide','free','fire','reload','swap','melee','nade','use','scope','aura','roll','s0','s1','s2','s3','s4','s5'].includes(act)) state[act] = true;
    if (act === 'crouch') el.classList.toggle('on', state.crouch = !state.crouch);
    if (act === 'camera') { state.view = (state.view+1)%3; state.third = state.view < 2; }
    if (move) { stick.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; knob.style.transform = ''; }
  };
  const drag = e => {
    const t = active.get(e.pointerId); if (!t) return;
    if (t.move) {
      let dx = (e.clientX-t.ox)/55, dy = (e.clientY-t.oy)/55;
      const l = Math.hypot(dx,dy); if (l > 1) { dx /= l; dy /= l; }
      state.mx = dx; state.mz = -dy; knob.style.transform = `translate(${dx*40}px,${dy*40}px)`;
    } else if (t.act === 'fire') {   // fire stick: push to keep turning
      let dx = (e.clientX-t.ox)/50, dy = (e.clientY-t.oy)/50;
      const l = Math.hypot(dx,dy); if (l > 1) { dx /= l; dy /= l; }
      const dead = v => Math.abs(v) < .12 ? 0 : v*Math.abs(v);
      state.aimX = dead(dx); state.aimY = dead(dy);
      e.currentTarget.style.translate = `${dx*25}px ${dy*25}px`;
    } else { state.lookX += e.clientX-t.x; state.lookY += e.clientY-t.y; }
    t.x = e.clientX; t.y = e.clientY;
  };
  const up = e => {
    const t = active.get(e.pointerId); if (!t) return;
    active.delete(e.pointerId); if (t.act) state.held[t.act] = false;
    if (['jump','jet','free','fire'].includes(t.act)) state[t.act] = false;
    if (t.act === 'fire') { state.aimX = state.aimY = 0; e.currentTarget.style.translate = ''; }
    if (t.move) { state.mx = state.mz = 0; stick.style.display = 'none'; }
  };
  for (const el of [layer, ...document.querySelectorAll('[data-act]')]) {
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', drag);
    for (const n of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(n, up);
  }
  return state;
}
