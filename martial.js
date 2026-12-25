'use strict';
// Aura and Tiger Fist rules (no graphics). Tune the numbers here.
const AURA = {red:{dmg:1.15, drain:1.3, rgb:[1,.22,.15]}, blue:{dmg:1, drain:.7, rgb:[.25,.6,1]},
  white:{dmg:1.08, drain:1, rgb:[.95,.97,1]}};
const M1 = [14,14,20,24,36];
// name, stamina cost, cooldown seconds
const SKILLS = [['Barrage',20,5],['Spin Kick',20,6],['Power Punch',25,6],['Step',15,3],['Rage',0,30],['Cannon',50,20]];
const newFighter = () => ({aura:0, energy:100, burn:0, combo:0, chain:0, cool:0, cds:SKILLS.map(()=>0),
  rage:0, tired:0, hits:0, barrage:0, charge:0, swing:0});
function cycleAura(f, health) {
  if (f.aura === 0 && !f.burn && f.energy > 10) f.aura = 1;
  else if (f.aura === 1 && (health < 40 || f.energy >= 80)) f.aura = 2;
  else if (f.aura) { if (f.aura === 2) f.burn = 8; f.aura = 0; }
}
function tickFighter(f, dt, colour, flying) {
  const rate = f.aura === 2 ? 12 : f.aura === 1 ? 3 : -8;
  f.energy = Math.max(0, Math.min(100, f.energy - dt*(rate > 0 ? rate*AURA[colour].drain + (flying ? 4 : 0) : rate)));
  if (f.aura && f.energy <= 0) { if (f.aura === 2) f.burn = 8; f.aura = 0; }
  if (f.rage && !(f.rage = Math.max(0, f.rage-dt))) f.tired = 6;
  for (const k of ['burn','tired','cool','swing']) f[k] = Math.max(0, f[k]-dt);
  if (!(f.chain = Math.max(0, f.chain-dt))) f.combo = f.hits = 0;
  f.cds = f.cds.map(c => Math.max(0, c-dt));
}
const power = (f, colour) => (f.aura === 2 ? 1.6 : f.aura === 1 ? 1.3*AURA[colour].dmg : 1) * (f.rage ? 1.4 : 1) * (f.burn ? .8 : 1);
const defence = f => (f.aura === 2 ? .5 : f.aura === 1 ? .7 : 1) * (f.tired ? 1.25 : 1);
const moveBoost = f => f.tired ? .7 : f.rage ? 1.35 : 1;
// one claw strike of the 5 hit chain; landed hits speed up the next one
function strike(f) {
  if (f.cool) return null;
  const step = f.combo;
  f.combo = (step+1) % M1.length; f.chain = 1.1; f.swing = .2;
  f.cool = (step === 4 ? .7 : .34) / (1 + Math.min(5,f.hits)*.08);
  return {step, damage:M1[step]};
}
function useSkill(f, n, p) {
  const [, cost] = SKILLS[n];
  const price = f.tired ? cost*1.5 : cost;
  if (f.cds[n] || p.stamina < price) return false;
  p.stamina -= price; f.cds[n] = SKILLS[n][2]; f.swing = .35;
  return true;
}
