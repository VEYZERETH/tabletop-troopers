'use strict';
// Tune weapons here. rate = shots per second, speed = movement multiplier.
const WEAPONS = [
 // name, type, damage, rate, magazine, reload, range, spread, recoil, speed, scope zoom,
 // shape: [barrel, body, stock, magazine, sight, metal colour, furniture colour]
  ['G17','pistol',22,4,17,1.1,60,.015,.007,1.05,1.3,[.1,.6,0,0,0,'k','k']],
  ['M1911','pistol',31,3,8,1.2,60,.014,.009,1.05,1.3,[.2,.7,0,0,0,'s','w']],
  ['Desert Eagle','pistol',48,2,7,1.5,75,.015,.018,1,1.6,[.3,.85,0,0,1,'s','k']],
  ['Magnum Revolver','pistol',55,1.4,6,2.1,80,.01,.022,1,1.6,[.7,.45,0,5,0,'g','w']],
  ['M93 Burst','pistol',19,9,20,1.3,50,.03,.006,1.05,1.3,[.2,.65,2,1,1,'k','g']],
  ['Uzi','smg',13,11,32,1.6,45,.05,.004,1,1.5,[.25,.7,2,0,0,'k','k']],
  ['MP5','smg',15,12,30,1.7,55,.03,.004,1,1.8,[.35,.8,1,2,1,'k','k']],
  ['P90','smg',13,15,50,2.1,55,.035,.003,1,1.8,[.15,1.2,3,6,1,'g','k']],
  ['Vector','smg',14,17,25,1.5,40,.045,.003,1,1.5,[.15,.9,2,1,1,'t','k']],
  ['MP40','smg',18,8,32,1.9,55,.035,.005,.98,1.5,[.6,.8,2,1,0,'g','w']],
  ['AK-47','rifle',32,9,30,2.3,110,.022,.008,.93,2,[.7,.9,1,2,0,'k','w']],
  ['M4 Carbine','rifle',27,11,30,2,115,.016,.005,.95,2.5,[.7,.8,3,2,1,'k','k']],
  ['SCAR','rifle',34,9,20,2.2,125,.015,.007,.93,3,[.6,1,3,1,1,'t','k']],
  ['AUG','rifle',28,10,30,2.4,130,.012,.005,.95,3.5,[.6,1.3,3,2,2,'o','k']],
  ['FAMAS','rifle',25,14,25,2.3,100,.02,.005,.95,2,[.45,1.3,3,1,1,'g','k']],
  ['M249','lmg',24,13,100,4.5,110,.04,.005,.8,2,[1,1.1,3,4,0,'k','o']],
  ['RPK','lmg',33,9,75,3.8,120,.03,.007,.85,2.5,[1.3,.9,1,3,0,'k','w']],
  ['MG42','lmg',23,18,120,5,100,.05,.004,.78,1.8,[1.1,1.3,1,4,0,'g','w']],
  ['M60','lmg',36,8,100,4.8,130,.035,.008,.78,2.5,[1.2,1.2,3,4,2,'k','k']],
  ['PKM','lmg',37,10,100,5,130,.038,.008,.78,2,[1.2,1,2,4,0,'k','w']],
  ['Pump 870','shotgun',11,1.2,6,2.4,26,.09,.025,.92,1.3,[.9,.8,1,7,0,'k','w']],
  ['SPAS-12','shotgun',10,2,8,2.8,28,.1,.022,.9,1.3,[.8,.9,2,7,0,'g','k']],
  ['AA-12','shotgun',8,4,20,3,24,.12,.012,.88,1.5,[.5,1.1,3,3,1,'k','k']],
  ['Kar98','sniper',80,.9,5,2.6,220,.003,.025,.9,4,[1.4,.8,1,7,2,'g','w']],
  ['AWM','sniper',120,.65,5,3,300,.001,.035,.82,8,[1.5,1,3,1,3,'o','k']],
  ['Barrett .50','sniper',170,.5,10,3.8,350,.001,.05,.72,10,[1.8,1.4,3,1,3,'k','g']],
  ['RPG-7','launcher',90,.6,1,2.8,120,.012,.03,.82,2,[1,1,0,8,1,'o','w']],
  ['Bazooka','launcher',110,.45,1,3.4,130,.01,.035,.78,2,[1.2,1.5,0,9,0,'o','k']],
  ['Grenade Launcher','launcher',70,1.5,6,3.5,70,.02,.015,.85,1.5,[.4,.8,2,5,1,'k','k']],
  // melee: the last value is the stance
  ["Veyzereth's Fang",'melee',90,1.2,0,0,4.3,0,0,1.08,1,'great'],
  ['Katana','melee',55,1.8,0,0,3.6,0,0,1.15,1,'low'],
  ['Short Sword','melee',35,2.8,0,0,2.8,0,0,1.18,1,'low'],
  ['Twin Katanas','melee',42,3,0,0,3.4,0,0,1.15,1,'dual'],
  ['Great Sword','melee',100,.8,0,0,4.4,0,0,.95,1,'great'],
  ['Frying Pan','melee',65,1.2,0,0,3,0,0,1.08,1,'one']
].map(r => Object.fromEntries('name type damage rate mag reload range spread recoil speed zoom look'.split(' ').map((k,i)=>[k,r[i]])));

// Enemy levels. aim = error (bigger misses more), react = seconds, rate = shots per second.
const ENEMY = {
  easy:  {aim:.16, react:1.2, health:60,  speed:4.5, damage:5, rate:.9, points:100},
  medium:{aim:.09, react:.7,  health:100, speed:6,   damage:7, rate:1.4, points:200},
  hard:  {aim:.045,react:.35, health:140, speed:7.5, damage:9, rate:2,  points:300}
};
