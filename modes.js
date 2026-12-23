'use strict';
// Start menu and results screen.
(() => {
  const $ = id => document.getElementById(id);
  let saved = {mode:'survival', level:'easy', minutes:3};
  try { Object.assign(saved, JSON.parse(localStorage.getItem('tabletop-match'))); } catch (e) {}
  for (const k of ['mode','level','minutes']) $(k).value = saved[k];
  const label = () => $('mins').textContent = $('minutes').value + ' min';
  $('minutes').oninput = label; label();
  $('start').onclick = () => {
    saved = {mode:$('mode').value, level:$('level').value, minutes:+$('minutes').value};
    try { localStorage.setItem('tabletop-match', JSON.stringify(saved)); } catch (e) {}
    $('menu').hidden = true; startMatch(saved.mode, saved.level, saved.minutes);
  };
  $('quit').onclick = () => { $('done').onclick(); $('result').textContent = ''; $('menu').hidden = false; };
})();
function showResults(m) {
  const key = 'tabletop-best-' + m.level;
  let best = 0;
  try { best = +localStorage.getItem(key) || 0; localStorage.setItem(key, Math.max(best, m.score)); } catch (e) {}
  document.getElementById('result').textContent = (m.left <= 0 ? 'Time is up!' : 'You were knocked out.') +
    `\nKills: ${m.kills}\nScore: ${m.score}\nLasted: ${clockText(m.lasted)}\nBest (${m.level}): ${Math.max(best, m.score)}`;
  document.getElementById('menu').hidden = false;
}
