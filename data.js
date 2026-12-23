'use strict';
// Tune weapons here. rate = shots per second, speed = movement multiplier.
const WEAPONS = [
 // name, type, damage, rate, magazine, reload s, range, spread, recoil, speed
 ['Pip Pistol','pistol',22,4,12,1.1,60,.015,.007,1.05],
 ['Buzz SMG','smg',12,12,30,1.6,45,.05,.004,1],
 ['Ranger Rifle','rifle',24,8,30,2,110,.02,.006,.95],
 ['Boomstick','shotgun',11,1.2,6,2.4,26,.09,.025,.92],
 ['Longshot','sniper',95,.8,5,2.8,250,.002,.03,.85],
 ['Toy Rocket','launcher',90,.7,3,3,120,.01,.025,.8],
 ['Ruler Sword','melee',45,2,0,0,3.4,0,0,1.15],
 ['Frying Pan','melee',65,1.2,0,0,3,0,0,1.08]
].map(r => Object.fromEntries('name type damage rate mag reload range spread recoil speed'.split(' ').map((k,i)=>[k,r[i]])));

// Enemy levels. aim = error (bigger misses more), react = seconds, rate = shots per second.
const ENEMY = {
  easy:  {aim:.16, react:1.2, health:60,  speed:4.5, damage:5, rate:.9, points:100},
  medium:{aim:.09, react:.7,  health:100, speed:6,   damage:7, rate:1.4, points:200},
  hard:  {aim:.045,react:.35, health:140, speed:7.5, damage:9, rate:2,  points:300}
};
