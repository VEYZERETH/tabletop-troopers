'use strict';
// Tune weapons here. rate = shots per second, speed = movement multiplier.
const WEAPONS = [
 // name, type, damage, rate, magazine, reload s, range, spread, recoil, speed
 ['Pip Pistol','pistol',22,4,12,1.1,60,.015,.02,1.05],
 ['Buzz SMG','smg',12,12,30,1.6,45,.05,.012,1],
 ['Ranger Rifle','rifle',24,8,30,2,110,.02,.018,.95],
 ['Boomstick','shotgun',11,1.2,6,2.4,26,.09,.08,.92],
 ['Longshot','sniper',95,.8,5,2.8,250,.002,.1,.85],
 ['Toy Rocket','launcher',90,.7,3,3,120,.01,.09,.8],
 ['Ruler Sword','melee',45,2,0,0,3.4,0,0,1.15],
 ['Frying Pan','melee',65,1.2,0,0,3,0,0,1.08]
].map(r => Object.fromEntries('name type damage rate mag reload range spread recoil speed'.split(' ').map((k,i)=>[k,r[i]])));
