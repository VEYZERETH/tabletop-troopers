'use strict';
// Settings and the button layout editor. Saved on this phone.
let EDITING = false;
const SETTINGS = {look:1, turn:2.6, layout:{wide:{}, tall:{}}};
try { Object.assign(SETTINGS, JSON.parse(localStorage.getItem('tabletop-settings'))); } catch (e) {}
(() => {
  const $ = id => document.getElementById(id), buttons = [...document.querySelectorAll('[data-act]')];
  const save = () => { try { localStorage.setItem('tabletop-settings', JSON.stringify(SETTINGS)); } catch (e) {} };
  const mode = () => SETTINGS.layout[innerWidth > innerHeight ? 'wide' : 'tall'];
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  let chosen = null, dragging = null;
  function place() {
    for (const b of buttons) {
      const c = mode()[b.dataset.act];
      if (!c) { b.style.cssText = ''; continue; }
      const x = clamp(c.x*innerWidth, c.s/2, innerWidth-c.s/2), y = clamp(c.y*innerHeight, c.s/2, innerHeight-c.s/2);
      b.style.cssText = `left:${x-c.s/2}px;top:${y-c.s/2}px;right:auto;bottom:auto;width:${c.s}px;height:${c.s}px`;
    }
  }
  const current = b => {
    const r = b.getBoundingClientRect();
    return mode()[b.dataset.act] = mode()[b.dataset.act] ||
      {x:(r.left+r.width/2)/innerWidth, y:(r.top+r.height/2)/innerHeight, s:r.width};
  };
  const select = b => {
    if (chosen) chosen.classList.remove('picked');
    chosen = b;
    if (b) { b.classList.add('picked'); $('size').value = current(b).s; }
  };
  for (const b of buttons) {
    b.addEventListener('pointerdown', e => { if (!EDITING) return; e.preventDefault(); b.setPointerCapture(e.pointerId); dragging = b; select(b); });
    b.addEventListener('pointermove', e => {
      if (!EDITING || dragging !== b) return;
      const c = current(b); c.x = e.clientX/innerWidth; c.y = e.clientY/innerHeight; place();
    });
    for (const n of ['pointerup','pointercancel']) b.addEventListener(n, () => { if (dragging === b) { dragging = null; save(); } });
  }
  const show = open => { EDITING = open; $('panel').hidden = !open; if (!open) { select(null); save(); } };
  $('gear').onclick = () => show(!EDITING);
  $('done').onclick = () => show(false);
  $('reset').onclick = () => { SETTINGS.layout = {wide:{}, tall:{}}; select(null); place(); save(); };
  $('size').oninput = e => { if (chosen) { current(chosen).s = +e.target.value; place(); } };
  for (const key of ['look','turn']) { $(key).value = SETTINGS[key]; $(key).oninput = e => { SETTINGS[key] = +e.target.value; save(); }; }
  addEventListener('resize', place);
  place();
})();
