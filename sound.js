'use strict';
let audio;
addEventListener('pointerdown', () => {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
});
function noise(freq, len, vol) {
  if (!audio) return;
  const n = audio.sampleRate*len|0, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random()*2-1) * (1-i/n)**2;
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(audio.destination); src.start();
}
const SOUNDS = {pistol:[2500,.12,.4], smg:[3200,.07,.3], rifle:[1800,.14,.45], shotgun:[900,.3,.7],
  lmg:[1500,.11,.5], sniper:[1400,.5,.7], launcher:[400,.6,.8], melee:[5000,.12,.15], hit:[6000,.05,.3], reload:[4000,.08,.2]};
const play = k => noise(...SOUNDS[k]);
