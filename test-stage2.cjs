const fs=require('fs'),vm=require('vm'),assert=require('assert');
const storage=new Map();
const context={window:{},localStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,v)},console};
vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/inventory.js','utf8'),context);
const catalogue=[
 {name:'G17',type:'pistol'},{name:"Veyzereth's Fang",type:'melee'},
 {name:'Great Sword',type:'melee'},{name:'RPG-7',type:'launcher'}
];
const own=new context.window.PlayerInventory(catalogue,{profileId:'veyzereth',isMainCharacter:true});
assert(own.owns('G17'));assert(own.owns("Veyzereth's Fang"));
assert.deepStrictEqual(own.equip('Great Sword').ok,false);
assert.strictEqual(own.acquire("Veyzereth's Fang",'purchase').reason,'exclusive-weapon');
assert.strictEqual(own.remove("Veyzereth's Fang").reason,'bound-item');
assert.strictEqual(own.acquire('Great Sword','craft').ok,true);
assert.strictEqual(own.equip('Great Sword').slot,'melee');
assert.strictEqual(own.state.equipped.melee,'Great Sword');
assert.strictEqual(own.state.equipped.firearm,'G17');
assert.strictEqual(own.addStack('materials','screws',12).amount,12);
assert.strictEqual(own.consumeStack('materials','screws',3).amount,9);
assert.strictEqual(own.addStack('ammo','9mm',30).amount,30);
assert.strictEqual(own.addItem('armour',{id:'iron-helmet',name:'Iron Helmet',slot:'helmet'}).ok,true);
assert.strictEqual(own.listItems('armour').length,1);
assert.strictEqual(own.equipWearable('iron-helmet','helmet').ok,true);
assert.strictEqual(own.state.worn.helmet,'iron-helmet');
assert.strictEqual(own.unequipWearable('helmet').ok,true);
assert.strictEqual(own.equipWearable('iron-helmet','helmet').ok,true);
assert.strictEqual(own.removeItem('armour','iron-helmet').ok,true);
assert.strictEqual(own.state.worn.helmet,null,'removing a worn item clears its equipment slot');
const saved=own.export();
const other=new context.window.PlayerInventory(catalogue,{profileId:'other-player',isMainCharacter:false});
assert.strictEqual(other.owns("Veyzereth's Fang"),false);
assert.strictEqual(other.acquire("Veyzereth's Fang",'loot').reason,'exclusive-weapon');
other.state.owned.push("Veyzereth's Fang");other.state.equipped.melee="Veyzereth's Fang";other.save();
const otherReloaded=new context.window.PlayerInventory(catalogue,{profileId:'other-player',isMainCharacter:false});
assert.strictEqual(otherReloaded.owns("Veyzereth's Fang"),false,'non-owner save cannot inject the Fang');
assert.strictEqual(otherReloaded.state.equipped.melee,null);
console.log('Stage 2 inventory checks: PASS (exclusive Fang, bound removal, one melee slot, one firearm slot, materials/ammo stacks, armour items, non-owner denial)');

const gameSource=fs.readFileSync(__dirname+'/game.js','utf8');
assert(gameSource.includes('const equipped = inventory.equip(weapon.name)'), 'Armory firearm selection persists into the single firearm slot');
assert(gameSource.includes('rageClaws=solidMesh'), 'Primal Rage gets its own claw meshes');
assert(gameSource.includes('rageVapor=solidMesh'), 'Primal Rage gets separate body-vapor meshes');
assert(gameSource.includes('rageEyes=solidMesh'), 'Primal Rage gets separate eye effect');
assert(gameSource.includes("if(f.aura){"), 'Aura has its own visual branch');
assert(gameSource.includes('if(f.rage&&rageClaws&&rageVapor&&rageEyes)'), 'Primal Rage has its own independent visual branch');
assert(gameSource.includes("$('combatStatus')"), 'Primal Rage has a dedicated HUD status indicator');
assert(gameSource.includes('bleedMarks=solidMesh'), 'Tiger Fist Bleed has its own enemy wound visual');
assert(gameSource.includes('if(e.bleed>0&&bleedMarks)'), 'Bleed wound is only drawn on targets with the debuff');
console.log('Stage 2 Primal Rage visual checks: PASS (Aura, Primal Rage and enemy Bleed use independent visual layers)');
