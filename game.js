'use strict';
(() => {
  const $ = id => document.getElementById(id), canvas = $('view'), info = $('info');
  const inventory = new PlayerInventory(WEAPONS,{profileId:'veyzereth',isMainCharacter:true});
  let foeParts, match = null, near, pickups = [], kit, renderer, land, parts, world, pose, phase = 0, turn = 0, tilt = 0;
  const build = () => {
    renderer = new Renderer(canvas); world = buildWorld();
    land = renderer.upload(world.mesh); parts = buildParts(renderer); foeParts = buildParts(renderer, [.75,.2,.18]);
  };
  const gunMesh = {}, arms = newArms(), targets = makeTargets(), pops = [];
  const applyEquippedLoadout = () => {
    const firearm = inventory.state.equipped.firearm, melee = inventory.state.equipped.melee;
    const gi = GUNS.findIndex(w => w.name === firearm), bi = BLADES.findIndex(w => w.name === melee);
    if (gi >= 0 && inventory.owns(firearm)) arms.i = gi;
    if (bi >= 0 && inventory.owns(melee)) arms.blade = bi;
  };
  applyEquippedLoadout();
  let dummy, spark, auraShards = {}, auraRings = {}, rageClaws = null, rageVapor = null, rageEyes = null, ragePulse = null, bleedMarks = null, flash = 0, mark = 0, impact;
  const solidMesh = f => { const m = new Mesh(); f(m); return renderer.upload(m); };
  const buildArms = () => {
    for (const w of WEAPONS) gunMesh[w.name] = solidMesh(m => {
      return w.type === 'melee' ? bladeModel(m, w) : gunModel(m, w);
    });
    dummy = solidMesh(m => {
      const shell=[.79,.82,.85], joint=[.52,.57,.62], accent=[.68,.72,.76];
      const tubeAt = (cx,cz,rings,depth,col) => {
        const part=new Mesh(); tube(part,rings,depth,()=>col,14);
        for (let i=0;i<part.data.length;i+=9) {
          part.data[i]+=cx; part.data[i+2]+=cz;
        }
        m.data.push(...part.data);
      };
      // Narrow waist, shaped chest and pelvis create a clean store-mannequin silhouette.
      tubeAt(0,0,[[.72,.15],[.82,.19],[.96,.18],[1.18,.24],[1.39,.29],[1.49,.20]],.76,shell);
      ball(m,0,.79,0,.19,.15,.14,shell);
      tubeAt(0,0,[[1.43,.065],[1.60,.075]],.9,accent);
      ball(m,0,1.79,0,.155,.19,.145,shell);
      // Featureless face keeps the target recognisably mannequin-like.
      for (const side of [-1,1]) {
        ball(m,side*.30,1.37,0,.105,.115,.105,shell);
        tubeAt(side*.37,0,[[.66,.055],[.78,.074],[1.02,.082],[1.25,.095],[1.39,.105]],.82,shell);
        ball(m,side*.37,.67,0,.067,.07,.067,joint);
        ball(m,side*.37,.57,-.005,.058,.09,.06,shell);
        // Slim articulated legs with distinct knees and feet.
        tubeAt(side*.145,0,[[.09,.075],[.18,.105],[.42,.115],[.68,.125],[.82,.14]],.82,shell);
        ball(m,side*.145,.43,0,.105,.10,.095,accent);
        ball(m,side*.145,.075,-.075,.105,.07,.17,shell);
      }
      // Small joint collars define the elbows and wrists without breaking the smooth form.
      for (const side of [-1,1]) {
        ball(m,side*.37,.93,0,.075,.07,.075,accent);
      }
    });
    kit = {health: solidMesh(m => { m.box(0,0,0, 1,.7,1, [1,1,1]); m.box(0,.7,0, .7,.06,.22, [.9,.15,.15]); m.box(0,.7,0, .22,.07,.7, [.9,.15,.15]); }),
      fuel: solidMesh(m => { m.box(0,0,0, .8,1,.5, [.95,.5,.1]); m.box(0,1,0, .3,.2,.3, [.2,.2,.2]); })};
    box = solidMesh(m => m.box(0,0,0, 1.3,1.3,1.3, [.85,.65,.35]));
    barrel = solidMesh(m => m.cone(0,0,0, .6,1.4, [.8,.2,.15], .6, 8));
    nadeMesh = solidMesh(m => m.box(0,-.15,0, .35,.4,.35, [.2,.35,.15]));
    for (const t in RIDES) rideMesh[t] = solidMesh(m => rideModel(t, m));
    for (const c in AURA) flames[c] = buildFlames(renderer, AURA[c].rgb);
    hero = buildHero(renderer); tiger = solidMesh(tigerHead);
    spark = solidMesh(m => m.box(0,-.12,0, .24,.24,.24, [1,.85,.2]));
    for (const c in AURA) {
      const rgb=AURA[c].rgb;
      auraShards[c]=solidMesh(m => {
        m.cone(0,-.12,0,.085,.32,rgb,.012,6);
        m.tri([0,.25,0],[.11,-.08,0],[-.11,-.08,0],rgb,[0,0,.2]);
      });
      auraRings[c]=solidMesh(m => {
        const inner=.48, outer=.62, y=.015, sides=48;
        for(let i=0;i<sides;i++) {
          const a=i/sides*Math.PI*2,b=(i+1)/sides*Math.PI*2;
          const point=(r,t)=>[Math.cos(t)*r,y,Math.sin(t)*r];
          m.quad(point(inner,a),point(inner,b),point(outer,b),point(outer,a),rgb,[0,-.2,0]);
        }
      });
    }
    // Primal Rage is a martial buff, NOT another Aura skin. Its signature is
    // red claw pressure at the hands, predatory eyes and rising body-vapour.
    rageClaws=solidMesh(m=>{
      const red=[.95,.12,.10],hot=[1,.48,.16],bright=[1,.78,.34];
      for(let i=0;i<3;i++){
        const x=(i-1)*.145,lean=(i-1)*.028;
        m.quad([x-.032,-.20,0],[x+.025,-.16,0],[x+.092+lean,.25,-.012],[x+.035+lean,.19,-.012],red,[x,.02,.2]);
        m.tri([x+.035+lean,.19,-.012],[x+.092+lean,.25,-.012],[x+.115+lean,.34,-.018],bright,[x,.02,.2]);
        m.quad([x-.012,-.08,.012],[x+.022,-.04,.012],[x+.060+lean,.18,0],[x+.025+lean,.14,0],hot,[x,.04,.2]);
      }
    });
    rageVapor=solidMesh(m=>{
      const c=[.92,.22,.12],c2=[1,.48,.20];
      m.cone(-.10,-.10,0,.055,.42,c,.004,5);
      m.cone(.08,-.04,-.02,.045,.34,c2,.003,5);
      m.tri([-.10,.32,0],[-.04,.06,0],[-.02,.48,-.02],c2,[0,.12,.1]);
      m.tri([.08,.27,-.02],[.12,.03,0],[.20,.40,-.03],c,[.08,.12,.1]);
    });
    rageEyes=solidMesh(m=>{
      const red=[1,.055,.035],gold=[1,.42,.10];
      m.box(-.075,-.005,0,.052,.026,.014,red);
      m.box(.075,-.005,0,.052,.026,.014,red);
      m.box(-.075,.018,-.004,.044,.008,.009,gold);
      m.box(.075,.018,-.004,.044,.008,.009,gold);
    });
    ragePulse=solidMesh(m=>{
      const inner=.47,outer=.53,y=0,sides=48,col=[.95,.16,.08];
      for(let i=0;i<sides;i++){
        const a=i/sides*Math.PI*2,b=(i+1)/sides*Math.PI*2;
        const point=(r,t)=>[Math.cos(t)*r,y,Math.sin(t)*r];
        m.quad(point(inner,a),point(inner,b),point(outer,b),point(outer,a),col,[0,-.2,0]);
      }
    });
    // Tiger Fist's Bleed is an enemy debuff, so show claw wounds on the target
    // rather than wrapping the target in Aura-like energy.
    bleedMarks=solidMesh(m=>{
      const deep=[.58,.035,.045],bright=[.92,.12,.10];
      for(let i=0;i<3;i++){
        const x=(i-1)*.105;
        m.quad([x-.028,-.18,0],[x+.018,-.15,0],[x+.082,.18,-.004],[x+.035,.15,-.004],deep,[x,0,.12]);
        m.tri([x+.035,.15,-.004],[x+.082,.18,-.004],[x+.105,.25,-.006],bright,[x,0,.12]);
      }
    });
  };
  const note = (point, text) => {
    const el = document.createElement('b'); el.className = 'pop'; el.textContent = text;
    document.body.appendChild(el); pops.push({el, point:[...point], life:.8});
  };
  const damage = (g, amount, point) => {
    hurt(g, Math.round(amount)); if (amount >= 30) { stop = .06; shake = Math.max(shake, .12); } note(point, Math.round(amount)); mark = .15; play('hit');
    if (navigator.vibrate) navigator.vibrate(25);
  };
  let props = [], nades = [], booms = [], stock = 3, refill = 0, kick = 0, box, barrel, nadeMesh;
  const explode = point => {
    const from = [point[0], point[1]+.4, point[2]];
    const r = blast(from, targets, p, props, world.solids);
    for (const [g,dmg] of r.hits) damage(g, dmg, [g.x, g.y+2, g.z]);
    if (survival()) p.health = Math.max(0, p.health-r.self);
    booms.push({point:from, life:.35}); play('launcher'); shake = Math.max(shake, .5 - Math.hypot(from[0]-p.x, from[2]-p.z)/80);
    for (const o of [...rides]) { const q = Math.hypot(o.x-from[0], o.y+1-from[1], o.z-from[2]);
      if (q < 7 && !(o === ride && o.type === 'tank' && o.cool > 1.8)) hitRide(o, 90*(1-q/10), true); }
  };
  const updateBlasts = dt => {
    if (input.nade && stock) { stock--; const d = [-Math.sin(p.yaw)*Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw)*Math.cos(p.pitch)];
      nades.push(newNade([p.x, p.y+2, p.z], d)); }
    input.nade = false;
    if (stock < 3 && (refill += dt) > 12) { stock++; refill = 0; }
    for (let i = nades.length-1; i >= 0; i--) { const n = nades[i]; bounce(n, dt, near);
      if ((n.fuse -= dt) <= 0) { nades.splice(i,1); explode(n.p); } }
    for (let i = props.length-1; i >= 0; i--) {
      const o = props[i];
      if (!o.asleep) { bounce(o, dt, near); if (o.p[1] < .5 && Math.hypot(...o.v) < 1.5) o.asleep = true; }
      const dx = o.p[0]-p.x, dz = o.p[2]-p.z, q = Math.hypot(dx,dz);
      if (q < 1.3 && Math.abs(o.p[1]-p.y) < 1.5) { o.v = [dx/(q||1)*7, 2, dz/(q||1)*7]; o.asleep = false; }
      if (o.fuse && (o.fuse -= dt) <= 0) { props.splice(i,1); explode(o.p); i = Math.min(i, props.length); }
    }
  };
  const drawBlasts = dt => {
    for (const o of props) if (Math.hypot(o.p[0]-p.x, o.p[2]-p.z) < 110) renderer.mesh(o.barrel ? barrel : box, at(...o.p));
    for (const n of nades) renderer.mesh(nadeMesh, at(...n.p));
    for (const b of booms) { b.life -= dt; const k = 4+(.35-b.life)*50; if (b.life > 0) renderer.mesh(spark, M.mul(at(...b.point), [k,0,0,0, 0,k,0,0, 0,0,k,0, 0,0,0,1])); }
    booms = booms.filter(b => b.life > 0);
  };
  const fire = (eye, dir, head) => {
    const w = GUNS[arms.i];
    play(w.type); flash = .05;
    const skip = Math.hypot(...M.sub(head, eye));   // ignore things behind the player
    const start = eye.map((v,k) => v+dir[k]*skip);
    const aim = castRay(start, dir, w.range, world.solids, targets).point;
    const base = M.norm(M.sub(aim, head)), spread = w.spread*(p.crouched ? .5 : 1)*(scoped ? .35 : 1);
    for (let n = 0; n < (w.type === 'shotgun' ? 8 : 1); n++) {
      const d = M.norm(base.map(v => v + (Math.random()-.5)*2*spread));
      const hit = castRay(head, d, w.range, world.solids, targets);
      impact = {point: hit.point, life: .12};
      for (const o of props) if (rayBox(head, d, {x:o.p[0], y:o.p[1], z:o.p[2], w:1.2, d:1.2, h:1.4}) < Math.hypot(...M.sub(hit.point, head))) {
        if (o.barrel) o.fuse = o.fuse || .05; else { o.v = [d[0]*8, 5, d[2]*8]; o.asleep = false; } }
      if (w.type !== 'launcher') for (const o of [...rides]) if (rayBox(head, d, {x:o.x, y:o.y, z:o.z, w:2.4, d:2.4, h:2}) <= Math.hypot(...M.sub(hit.point, head))) hitRide(o, w.damage, false);
      if (w.type === 'launcher') explode(hit.point);
      else if (hit.target) damage(hit.target, w.damage, hit.point);
    }
    kick = Math.min(.07, kick + w.recoil); shake = Math.max(shake, w.recoil*1.5);
  };
  // Stage 2 combat presentation and defensive state. These values are prototype-tunable.
  const DEFENSE_CONFIG = {guardBreakHits:5, guardBreakSeconds:2, guardRegenDelay:3, parryWindow:.24, parryCooldown:.82, parryRecovery:.42, blockDamageScale:.28};
  const defenseState = {blockHeld:false,blocking:false,perfectBlockTimer:0,parryTimer:0,parryCooldown:0,parryRecovery:0,guardHits:0,guardBreak:0,guardDelay:0,guardRegen:0};
  const meleeAction = {active:false,move:0,elapsed:0,duration:0,impactAt:0,hitDone:false};
  let greatSwordBag=[];
  const nextGreatSwordMove = () => {
    if (!greatSwordBag.length) {
      greatSwordBag=[0,1,2,3,4];
      for(let i=greatSwordBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[greatSwordBag[i],greatSwordBag[j]]=[greatSwordBag[j],greatSwordBag[i]];}
      if (greatSwordBag[greatSwordBag.length-1] === nextGreatSwordMove.last) greatSwordBag.reverse();
    }
    const n=greatSwordBag.pop(); nextGreatSwordMove.last=n; return n;
  };
  const beginGreatSwordAttack = weapon => {
    const move=nextGreatSwordMove(), base=move===4?1.48:1.22;
    meleeAction.active=true; meleeAction.move=move; meleeAction.elapsed=0;
    meleeAction.duration=base*1.08;
    meleeAction.impactAt=[.47,.45,.46,.49,.62][move]; meleeAction.hitDone=false;
    arms.swing=0; arms.cool=meleeAction.duration;
    play('melee');
  };
  const moveCombatTarget = (target, distance) => {
    if(!target) return;
    const dx=target.x-p.x,dz=target.z-p.z,q=Math.hypot(dx,dz)||1;
    const x=target.x+dx/q*distance,z=target.z+dz/q*distance;
    if(!hit({x,y:target.y,z},world.solids,2.4)){target.x=x;target.z=z;}
    target.cool=Math.max(target.cool||0,.8);target.seen=0;
  };
  const resolveGreatSwordHit = weapon => {
    const move=meleeAction.move, forward=[-Math.sin(p.yaw),-Math.cos(p.yaw)];
    const ranges=[weapon.range,weapon.range+.15,weapon.range,weapon.range+.25,weapon.range+.35];
    const arcs=[.38,.20,.20,.34,.48], damageScale=[.92,1,1.02,1.08,1.42], knock=[1.1,1.15,1.2,1.45,2.2];
    let landed=0;
    for(const g of targets){
      const dx=g.x-p.x,dz=g.z-p.z,q=Math.hypot(dx,dz);
      if(g.dead||q>ranges[move]||Math.abs(g.y-p.y)>2.4) continue;
      const facing=(dx*forward[0]+dz*forward[1])/(q||1);
      if(facing<arcs[move]) continue;
      damage(g,weapon.damage*damageScale[move]*power(fighter,colour),[g.x,g.y+1.8,g.z]);
      moveCombatTarget(g,knock[move]); landed++;
    }
    if(landed&&move===4){shake=Math.max(shake,.24);stop=Math.max(stop,.025);}
    note([p.x+forward[0]*1.5,p.y+1.8,p.z+forward[1]*1.5],['OVERHEAD','CLEAVE','REVERSE','RISING','FINISHER'][move]);
  };
  const tickMeleeAction = dt => {
    if(!meleeAction.active) return;
    meleeAction.elapsed+=dt;
    const progress=Math.min(1,meleeAction.elapsed/meleeAction.duration);
    if(!meleeAction.hitDone&&progress>=meleeAction.impactAt){
      meleeAction.hitDone=true;
      const w=BLADES[arms.blade]; if(w) resolveGreatSwordHit(w);
    }
    if(progress>=1){meleeAction.active=false;arms.cool=Math.max(arms.cool,.18);}
  };
  const startParry = () => {
    if(ride||!match||defenseState.parryCooldown>0||defenseState.parryRecovery>0||defenseState.guardBreak>0||meleeAction.active) return;
    defenseState.blocking=false; defenseState.parryTimer=DEFENSE_CONFIG.parryWindow;
    defenseState.parryCooldown=DEFENSE_CONFIG.parryCooldown; play('reload');
  };
  const tickDefense = dt => {
    const d=defenseState;
    d.parryCooldown=Math.max(0,d.parryCooldown-dt);
    d.perfectBlockTimer=Math.max(0,d.perfectBlockTimer-dt);
    d.parryRecovery=Math.max(0,d.parryRecovery-dt);
    d.guardBreak=Math.max(0,d.guardBreak-dt);
    d.guardDelay=Math.max(0,d.guardDelay-dt);
    if(d.parryTimer>0){
      d.parryTimer=Math.max(0,d.parryTimer-dt);
      if(d.parryTimer===0) d.parryRecovery=DEFENSE_CONFIG.parryRecovery;
    }
    d.blocking=!!(d.blockHeld&&!ride&&d.guardBreak<=0&&d.guardHits<DEFENSE_CONFIG.guardBreakHits&&d.parryTimer<=0&&d.parryRecovery<=0&&!meleeAction.active&&!(fighter&&fighter.feral));
    if(d.guardDelay<=0&&d.guardHits>0){
      d.guardRegen+=dt;
      if(d.guardRegen>=1.15){d.guardHits--;d.guardRegen=0;}
    } else d.guardRegen=0;
  };
  const applyIncomingDefense = (enemy, amount) => {
    if(amount<=0) return 0;
    const d=defenseState;
    if(d.parryTimer>0){
      d.parryTimer=0;d.parryRecovery=0;d.guardHits=0;d.guardDelay=0;
      if(enemy){enemy.stuck=Math.max(enemy.stuck||0,.85);enemy.shot=0;moveCombatTarget(enemy,2.8);}
      note([p.x,p.y+2,p.z],'PERFECT PARRY');play('reload');shake=Math.max(shake,.18);
      return 0;
    }
    if(d.blocking){
      if(d.perfectBlockTimer>0){
        d.perfectBlockTimer=0;d.guardDelay=DEFENSE_CONFIG.guardRegenDelay;
        if(enemy){enemy.stuck=Math.max(enemy.stuck||0,.35);moveCombatTarget(enemy,1.55);}
        note([p.x,p.y+2,p.z],'PERFECT BLOCK');play('reload');shake=Math.max(shake,.10);
        return amount*.08;
      }
      d.guardHits++;d.guardDelay=DEFENSE_CONFIG.guardRegenDelay;d.guardRegen=0;
      const reduced=amount*DEFENSE_CONFIG.blockDamageScale;
      if(d.guardHits>=DEFENSE_CONFIG.guardBreakHits){
        d.guardBreak=DEFENSE_CONFIG.guardBreakSeconds;d.blockHeld=false;d.blocking=false;
        note([p.x,p.y+1.8,p.z],'GUARD BROKEN');play('hit');shake=Math.max(shake,.20);
        return amount*.65;
      }
      return reduced;
    }
    d.guardHits=0;d.guardDelay=0;
    return amount;
  };

  const combat = (eye, dir, head, dt) => {
    tickArms(arms, dt);
    tickMeleeAction(dt);
    if (input.melee) { const was = arms.knife; arms.knife = !was && !arms.tiger; arms.tiger = was; arms.reload = 0; arms.cool = .2; play('reload'); }
    if (input.swap) {
      if (arms.knife) {
        const next = inventory.next('melee'), i = BLADES.findIndex(w => w.name === next);
        if (i >= 0) { arms.blade = i; inventory.equip(next); }
      } else {
        const next = inventory.next('firearm'), i = GUNS.findIndex(w => w.name === next);
        if (i >= 0) { arms.i = i; inventory.equip(next); }
      }
      play('reload'); renderInventory();
    }
    if (input.reload && !arms.knife) { startReload(arms); play('reload'); }
    input.swap = input.reload = input.melee = false;
    if (input.fire && arms.knife && !meleeAction.active && !arms.swing && !arms.cool) {
      const w = BLADES[arms.blade];
      if(w && w.look==='great') beginGreatSwordAttack(w);
      else {
        arms.swing = 1/w.rate; play('melee');
        const f = [-Math.sin(p.yaw), -Math.cos(p.yaw)];
        for (const g of targets) { const dx = g.x-p.x, dz = g.z-p.z, q = Math.hypot(dx,dz);
          if (!g.dead && q < w.range && Math.abs(g.y-p.y) < 2 && (dx*f[0]+dz*f[1])/(q||1) > .4) damage(g, w.damage*power(fighter,colour), [g.x,2,g.z]); }
      }
    } else if (input.fire && !arms.knife && !arms.tiger && tryFire(arms)) fire(eye, dir, head);
    for (const g of targets) if (g.dead) { g.dead = Math.max(0, g.dead-dt); if (!g.dead) g.hp = 100; }
  };
  const scene = (eye, yaw, pitch, gunAt, dt) => {
    for (const g of survival() ? [] : targets) if (!g.dead) renderer.mesh(dummy, at(g.x,g.y,g.z));
    const w = arms.knife ? BLADES[arms.blade] : GUNS[arms.i];
    const attackProgress=meleeAction.active?Math.min(1,meleeAction.elapsed/meleeAction.duration):0;
    const swing = meleeAction.active ? 1-attackProgress : (arms.swing ? arms.swing*w.rate*1.6 - .5 : 0);
    const hold = input.third && gunAt ? gunAt
      : M.mul(M.mul(at(...eye,0,yaw), at(0,0,0,pitch)), at(.28,-.3-(arms.reload ? .25 : 0),-.75,swing+(arms.reload ? -.7 : 0)));
    if (!arms.tiger) renderer.mesh(gunMesh[w.name], hold);
    if ((flash -= dt) > 0) renderer.mesh(spark, M.mul(hold, at(0,0,-1.2)));
    if (impact && (impact.life -= dt) > 0) renderer.mesh(spark, at(...impact.point,0,0,impact.size||1));
    for (const o of [...pops]) {
      o.life -= dt; o.point[1] += dt*2;
      const v = renderer.vp, q = o.point, cw = v[3]*q[0]+v[7]*q[1]+v[11]*q[2]+v[15];
      o.el.style.display = cw > 0 ? '' : 'none';
      o.el.style.left = ((v[0]*q[0]+v[4]*q[1]+v[8]*q[2]+v[12])/cw+1)*innerWidth/2+'px';
      o.el.style.top = (1-(v[1]*q[0]+v[5]*q[1]+v[9]*q[2]+v[13])/cw)*innerHeight/2+'px';
      if (o.life <= 0) { o.el.remove(); pops.splice(pops.indexOf(o),1); }
    }
    $('dot').style.background = (mark -= dt) > 0 ? '#f22' : '#fff';
    const g = GUNS[arms.i];
    $('ammo').textContent = arms.tiger ? 'Tiger Fist' : arms.knife ? BLADES[arms.blade].name : g.name + '  ' + (arms.reload ? 'reloading' : arms.ammo[arms.i] + ' / ' + g.mag);
  };
  let rides = [], ride = null, orbit = Math.PI, tilted = 0;
  const rideMesh = {};
  const nearRide = () => rides.find(o => Math.hypot(o.x-p.x, o.z-p.z) < RIDES[o.type].r+2.5 && Math.abs(o.y-p.y) < 3);
  const useRide = () => {
    if (ride) { const side = ride.r || RIDES[ride.type].r+1; p.x = ride.x+Math.cos(ride.yaw)*side; p.z = ride.z-Math.sin(ride.yaw)*side; p.y = ride.y; ride.v = 0; ride = null; }
    else if ((ride = nearRide())) p.yaw = ride.yaw;
  };
  let scoped = false, lock = null;
  // aim assist: locks on to a target near the crosshair and eases back to it
  const assist = (dt, lift) => {
    if (SETTINGS.assist === false || ride || arms.knife || arms.tiger || input.view === 1) return lock = null;
    const from = [p.x, p.y+(p.crouched ? 1.3 : 2.1)+lift, p.z];
    const off = g => { const dx = g.x-from[0], dy = g.y+1.4-from[1], dz = g.z-from[2], flat = Math.hypot(dx,dz);
      const yaw = Math.atan2(-dx,-dz)-p.yaw;
      const o = {g, yaw:Math.atan2(Math.sin(yaw), Math.cos(yaw)), pitch:Math.atan2(dy,flat)-p.pitch, far:Math.hypot(flat,dy)};
      o.angle = Math.hypot(o.yaw, o.pitch); return o; };
    const seen = o => !o.g.dead && o.far < GUNS[arms.i].range &&
      castRay(from, M.norm([o.g.x-from[0], o.g.y+1.4-from[1], o.g.z-from[2]]), o.far, world.solids, []).t >= o.far-.7;
    let best = lock && targets.includes(lock) ? off(lock) : null;
    if (!best || best.angle > (scoped ? .05 : .22) || !seen(best)) best = targets.map(off).filter(o => o.angle < (scoped ? .06 : .12) && seen(o)).sort((a,b) => a.angle-b.angle)[0];
    lock = best ? best.g : null;
    if (best) { const k = 1-Math.exp(-5*dt); p.yaw += best.yaw*k; p.pitch += best.pitch*k; }
  };
  const hitRide = (o, amount, explosive) => {
    if (!damageRide(o, amount, explosive)) return;
    rides.splice(rides.indexOf(o), 1);
    if (ride === o) { ride = null; p.health = Math.max(0, p.health-40); }
    explode([o.x, o.y+1, o.z]);
    setTimeout(() => rides.push(makeRides(world.solids).find(n => n.type === o.type)), 30000);
  };
  const pickGun = i => {
    const weapon = GUNS[i];
    if (!weapon || !inventory.owns(weapon.name)) { note([p.x,p.y+2,p.z], 'Not owned'); return; }
    const equipped = inventory.equip(weapon.name);
    if (!equipped.ok || equipped.slot !== 'firearm') { note([p.x,p.y+2,p.z], 'Cannot equip'); return; }
    arms.i = i; arms.knife = false; arms.tiger = false; arms.reload = 0;
    $('armory').hidden = true; $('inventory').hidden = true; renderInventory(); play('reload');
  };
  const equipInventoryItem = name => {
    const result = inventory.equip(name);
    if (!result.ok) return;
    if (result.slot === 'firearm') {
      const i = GUNS.findIndex(w => w.name === name);
      if (i >= 0) { arms.i = i; arms.knife = false; arms.tiger = false; arms.reload = 0; }
    } else {
      const i = BLADES.findIndex(w => w.name === name);
      if (i >= 0) { arms.blade = i; arms.knife = true; arms.tiger = false; arms.reload = 0; }
    }
    $('inventory').hidden = true;
    renderInventory(); play('reload');
  };
  const renderInventory = () => {
    const panel = $('inventory');
    panel.innerHTML = '<div class="inv-head"><h3>Inventory</h3><button class="inv-close" id="inventoryClose">Close</button></div>' +
      '<p>Weapons, ammunition, materials, armour, equipment, consumables and trade goods are being brought into this shared inventory.</p>';
    for (const kind of ['firearm','melee']) {
      const title = document.createElement('h3'); title.textContent = kind === 'firearm' ? 'Firearms' : 'Melee weapons'; panel.appendChild(title);
      const grid = document.createElement('div'); grid.className = 'inv-grid';
      const equipped = inventory.state.equipped[kind];
      for (const w of inventory.list(kind)) {
        const b = document.createElement('button'); b.className = 'inv-item' + (w.name === equipped ? ' equipped' : '');
        const bound = inventory.isBound(w.name) ? ' · Bound to Veyzereth' : '';
        b.innerHTML = '<strong></strong><small></small>';
        b.querySelector('strong').textContent = w.name;
        b.querySelector('small').textContent = (w.name === equipped ? 'EQUIPPED' : 'Tap to equip') + bound;
        b.onclick = () => equipInventoryItem(w.name); grid.appendChild(b);
      }
      panel.appendChild(grid);
    }
    const extra=[
      ['Ammunition','ammo','Loose ammunition is stored here. Magazine counts remain visible beside the equipped weapon.'],
      ['Materials & Parts','materials','Ores, wood, leather, screws, gears, cloth and crafting components.'],
      ['Consumables','consumables','Food, health items, repair kits, ammunition packs and temporary-use items.'],
      ['Products & Trade Goods','tradeGoods','Items collected, manufactured, purchased or carried for sale and trade.'],
      ['Other Products','products','General products and useful items acquired in the world.'],
      ['Currency','currency','Coins and other accepted forms of payment.']
    ];
    for(const [title,category,description] of extra){
      const section=document.createElement('div');section.className='inv-category';
      const h=document.createElement('h3');h.textContent=title;
      const p=document.createElement('p');p.textContent=description;
      section.append(h,p);
      const entries=inventory.stackEntries(category);
      const list=document.createElement('ul');list.className='inv-stack-list';
      for(const [name,amount] of entries){const li=document.createElement('li');li.textContent=`${name} × ${amount}`;list.appendChild(li);}
      if(category==='ammo'&&!arms.knife){
        const active=GUNS[arms.i];
        if(active){const li=document.createElement('li');li.textContent=`${active.name} loaded magazine: ${arms.ammo[arms.i]} / ${active.mag}`;list.appendChild(li);}
      }
      if(list.children.length)section.appendChild(list);
      else {const empty=document.createElement('small');empty.className='inv-empty';empty.textContent='Nothing stored here yet.';section.appendChild(empty);}
      if(category==='ammo'){const hint=document.createElement('small');hint.className='inv-empty';hint.textContent='Reserve ammunition stacks will be added through pickups, merchants and crafting.';section.appendChild(hint);}
      panel.appendChild(section);
    }
    for(const [title,category] of [['Armour & Equipment','armour'],['Equipment & Accessories','equipment'],['Quest & Special Items','questItems']]){
      const section=document.createElement('div');section.className='inv-category';
      const h=document.createElement('h3');h.textContent=title;section.appendChild(h);
      const items=inventory.listItems(category);
      const p=document.createElement('p');p.textContent=items.length?items.map(x=>x.name).join(' · '):'Helmets, chest armour, gloves, boots, accessories, quest objects, keys and relics will appear here as they are acquired.';
      section.appendChild(p);panel.appendChild(section);
    }
    const close = panel.querySelector('#inventoryClose');
    if (close) close.onclick = () => { panel.hidden = true; };
  };
  renderInventory();
  const toggleInventory = () => {
    $('armory').hidden = true;
    $('inventory').hidden = !$('inventory').hidden;
    if (!$('inventory').hidden) renderInventory();
  };
  // Dedicated, visible mobile entry point. Keep the ammo label as a secondary shortcut.
  $('inventoryButton').onclick = toggleInventory;
  $('ammo').onclick = toggleInventory;
  $('assist').onchange = e => { SETTINGS.assist = e.target.checked; };
  $('assist').checked = SETTINGS.assist !== false;
  let vel = [0,0], hipYaw = 0, shake = 0, stop = 0, landed = 0, bodyYaw = 0, grounded = true, rolling = false;
  let fighter = newFighter(), colour = 'red', clock = 0, flame = {};
  const push = (g, dist) => {
    const dx = g.x-p.x, dz = g.z-p.z, q = Math.hypot(dx,dz) || 1;
    const x = g.x+dx/q*dist, z = g.z+dz/q*dist;
    if (survival() && !hit({x, y:g.y, z}, world.solids, 2.4)) { g.x = x; g.z = z; }
    g.cool = Math.max(g.cool || 0, .8); g.seen = 0;
  };
  // hits every target within range and inside the arc (-1 = all around)
  const area = (range, arc, amount, knock) => {
    let landed = 0;
    for (const g of targets) { const dx = g.x-p.x, dz = g.z-p.z, q = Math.hypot(dx,dz);
      if (!g.dead && q < range && Math.abs(g.y-p.y) < 3 && (-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))/(q||1) >= arc) {
        damage(g, amount*power(fighter,colour), [g.x,g.y+2,g.z]); push(g, knock); landed++; } }
    return landed;
  };
  let shot = null, hero, flames = {}, tiger, bleedClock = 0;
  const forward = () => [-Math.sin(p.yaw), -Math.cos(p.yaw)];
  const claw = (range, arc, amount, knock) => {
    const before = targets.filter(g => !g.dead).map(g => [g, g.hp]);
    const n = area(range, arc, amount, knock);
    if (fighter.rage) for (const [g,hp] of before) if (g.hp < hp) { g.bleed = Math.min(5, (g.bleed||0)+1); g.bleedT = 4; }
    return n;
  };
  const skill = (n, hold) => {
    const f = fighter;
    if (n === 3 && f.feral) { f.feral = false; return; }
    if (!useSkill(f, n, p)) return;
    const [fx,fz] = forward();
    if (n === 0) f.barrage = hold ? 14 : 6;
    if (n === 1) { f.spin = .5; play('melee'); if (hold) { p.leap = .35; claw(7.5,-1,45,-2); } else claw(5,-1,35,2.5); }
    if (n === 2) { claw((f.aura ? 18 : 8)*(hold ? 1.4 : 1), .9, hold ? 65 : 45, hold ? 5 : 3); play('shotgun'); f.step = 1; f.anim = .32;
      booms.push({point:[p.x+fx*4, p.y+1.6, p.z+fz*4], life:.25}); }
    if (n === 3) { if (hold) f.feral = true; else { p.leap = .45; p.vy = 9; p.grounded = false; } }
    if (n === 4) f.rage = 10;
    if (n === 5) { f.big = 1; if (hold) f.charging = true; else f.charge = .8; }
  };
  const martial = (eye, dir, dt) => {
    const f = fighter; clock += dt;
    if (input.aura) { const was = f.aura; cycleAura(f, p.health); play('reload');
      if (f.aura === 2 && was !== 2) { play('launcher'); area(8, -1, 5, 2); } }
    tickFighter(f, dt, colour, f.aura && input.jet);
    if (!arms.tiger || ride) { f.feral = f.charging = false; f.charge = 0; }
    else {
      if (input.fire && !f.feral && !f.charge && !f.charging) { const s = strike(f); if (s) { play('melee');
        if (claw(s.step > 2 ? 4.2 : 3.6, .4, s.damage, s.step > 2 ? 1.5 : .3)) f.hits++; else f.hits = 0; } }
      for (let n = 0; n < 6; n++) { const kind = pressType(f, n, input.held['s'+n], dt); if (kind) skill(n, kind === 'hold'); }
    }
    if (f.feral) { p.stamina = Math.max(0, p.stamina-22*dt); if (!p.stamina) f.feral = false; }
    if (f.barrage && !f.cool) { f.barrage--; f.cool = .09; f.step = f.barrage % 2; f.anim = .14; claw(3.8, .4, 9, .2); play('melee'); }
    let release = false;
    if (f.charging) { f.big = Math.min(3, f.big+dt); if (!input.held.s5) { f.charging = false; release = true; } }
    if (f.charge && !(f.charge = Math.max(0, f.charge-dt))) release = true;
    if (release) { const d = [-Math.sin(p.yaw)*Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw)*Math.cos(p.pitch)];
      shot = {pos:[p.x+d[0]*1.6, p.y+1.3, p.z+d[2]*1.6], d, big:f.big, life:2}; play('launcher'); }
    if (shot) {
      const step = 34*dt, hitAt = castRay(shot.pos, shot.d, step+shot.big*.6, world.solids, targets);
      shot.pos = shot.pos.map((v,k) => v+shot.d[k]*step);
      if ((shot.life -= dt) <= 0 || hitAt.t < step+shot.big*.6) {
        for (const g of targets) if (!g.dead && Math.hypot(g.x-shot.pos[0], g.z-shot.pos[2]) < 4*shot.big) damage(g, 45*shot.big, [g.x,g.y+2,g.z]);
        explode(shot.pos); shot = null; }
    }
    if ((bleedClock += dt) > .5) { bleedClock = 0;
      for (const g of targets) if (g.bleed && !g.dead) { damage(g, 2*g.bleed, [g.x,g.y+1.5,g.z]); if ((g.bleedT -= .5) <= 0) g.bleed = 0; } }
    for (let n = 0; n < 6; n++) input['s'+n] = false;
    input.aura = false;
    for (let n = 0; n < 6; n++) { const b = document.querySelector('[data-act=s'+n+']');
      set(b,'hidden', !arms.tiger || !!ride); set(b,'textContent', String(f.cds[n] ? Math.ceil(f.cds[n]) : SKILLS[n][0])); }
    $('au').style.width = f.energy+'%';
  };
  const sized = (x,y,z,w,h,yaw=0) => M.mul(at(x,y,z,0,yaw), [w,0,0,0, 0,h,0,0, 0,0,w,0, 0,0,0,1]);
  const drawAura = () => {
    const f=fighter;
    if(shot){const k=shot.big*(1+(2-shot.life));
      renderer.mesh(tiger,sized(...shot.pos,k,k,Math.atan2(-shot.d[0],-shot.d[2])));
      renderer.glow(flames.white[0],sized(shot.pos[0],shot.pos[1]-k,shot.pos[2],k,k*.6,clock*9),.35);}
    if(f.charge||f.charging){const [fx,fz]=forward(),k=.25+f.big*.25;
      renderer.glow(flames.white[1],sized(p.x+fx*1.5,p.y+1.3-k,p.z+fz*1.5,k,k*.6,clock*12),.8);}
    if(input.view===2||ride)return;

    // AURA: continuous, enveloping energy around the whole character.
    // This branch is independent from Primal Rage below.
    if(f.aura){
      const key=flames[colour]?colour:'red',layer=flames[key],ring=auraRings[key],shard=auraShards[key];
      const pressure=f.aura===2,intensity=pressure?1.48:1,pulse=1+.07*Math.sin(clock*(pressure?13:8));
      for(let i=0;i<3;i++){
        const direction=i===1?-1:1,rate=(i===0?1.2:i===1?-.82:1.65),angle=clock*rate+i*2.08;
        const x=p.x+Math.cos(angle)*(.07+i*.035),z=p.z+Math.sin(angle)*(.07+i*.035);
        const model=layer[i%2],width=intensity*pulse*(i===2?.78:1.02-i*.12),height=intensity*(1+.06*Math.sin(clock*10+i));
        renderer.glow(model,sized(x,p.y-.06+(i===2?.12:0),z,width,height,angle*direction),pressure?.38:.24);
      }
      if(ring){
        renderer.glow(ring,sized(p.x,p.y+.025,p.z,pressure?1.75:1.22,.035,clock*.42),pressure?.48:.30);
        if(pressure)renderer.glow(ring,sized(p.x,p.y+.04,p.z,2.05+.12*Math.sin(clock*6),.022,-clock*.28),.24);
      }
      if(shard)for(let i=0;i<8;i++){
        const a=clock*(.62+(i%3)*.16)+i*Math.PI/4;
        const rise=(clock*(.42+(i%2)*.12)+i*.19)%1;
        const radius=.48+Math.sin(clock*2+i)*.08;
        const x=p.x+Math.cos(a)*radius,z=p.z+Math.sin(a)*radius,y=p.y+.25+rise*1.65;
        renderer.glow(shard,sized(x,y,z,.42,.36,a+Math.PI/2),pressure?.44:.27);
      }
    }

    // PRIMAL RAGE: physical predator-state presentation. It deliberately does
    // not reuse Aura's flame veils or Aura-colour ring. If both are active, the
    // claw/eye/vapour layer sits on top of Aura as a separate martial buff.
    if(f.rage&&rageClaws&&rageVapor&&rageEyes){
      const pulse=.72+.20*(.5+.5*Math.sin(clock*12.5));
      const yaw=p.yaw,rx=Math.cos(yaw),rz=-Math.sin(yaw),fx=-Math.sin(yaw),fz=-Math.cos(yaw);
      for(const side of [-1,1]){
        const hx=p.x+rx*side*.43+fx*.17,hz=p.z+rz*side*.43+fz*.17;
        renderer.glow(rageClaws,sized(hx,p.y+1.12,hz,.72,.82,yaw+side*.12+Math.sin(clock*8+side)*.10),pulse);
      }
      // Eyes only glow during the predator state, making the face readable at a glance.
      renderer.glow(rageEyes,at(p.x+fx*.19,p.y+1.94,p.z+fz*.19,0,yaw),.72+.18*Math.sin(clock*13));
      // Short rising wisps of body vapour; unlike Aura these appear in bursts
      // around the shoulders and fade as they rise.
      for(let i=0;i<4;i++){
        const a=clock*(.75+(i%2)*.28)+i*Math.PI/2;
        const rise=(clock*(.72+(i%2)*.13)+i*.23)%1;
        const radius=.34+Math.sin(clock*5+i)*.035;
        const x=p.x+Math.cos(a)*radius,z=p.z+Math.sin(a)*radius;
        renderer.glow(rageVapor,sized(x,p.y+.78+rise*.92,z,.25,.42,a+Math.PI/2),.22*(1-rise)+.06);
      }
      // A chest-height heartbeat pulse is reserved for Primal Rage + Aura.
      if(f.aura&&ragePulse){
        const beat=Math.pow(Math.max(0,Math.sin(clock*12.5)),5);
        renderer.glow(ragePulse,sized(p.x,p.y+1.18,p.z,.78+beat*.16,.04,yaw),.20+beat*.22);
      }
    }
  };
  $('colour').onchange = e => colour = e.target.value;
  const set = (el, key, value) => { if (el[key] !== value) el[key] = value; };
  const survival = () => match && match.mode === 'survival';
  window.startMatch = (mode, level, minutes) => {
    match = newMatch(mode, level, minutes); near = near || makeGrid(world.solids);
    props = makeProps(world.solids); nades = []; booms = []; stock = 3; kick = 0;
    Object.assign(p, newPlayer()); Object.assign(arms, newArms()); applyEquippedLoadout(); pickups = []; pose = null; fighter = newFighter(); rides = makeRides(world.solids); ride = null;
    Object.assign(defenseState,{blockHeld:false,blocking:false,perfectBlockTimer:0,parryTimer:0,parryCooldown:0,parryRecovery:0,guardHits:0,guardBreak:0,guardDelay:0,guardRegen:0});
    Object.assign(meleeAction,{active:false,move:0,elapsed:0,duration:0,impactAt:0,hitDone:false}); greatSwordBag=[];
    targets.length = 0;
    if (mode === 'free') targets.push(...makeTargets());
    else for (let i = 0; i < 3; i++) targets.push(spawnEnemy(level, p, near));
  };
  const enemies = dt => {
    for (let i = targets.length-1; i >= 0; i--) {
      const e = targets[i];
      if (e.dead) {
        targets.splice(i,1); match.kills++; match.score += ENEMY[match.level].points;
        if (Math.random() < .6) pickups.push({x:e.x, y:e.y, z:e.z, type: Math.random() < .7 ? 'health' : 'fuel'});
        continue;
      }
      const d = (p.roll > 0 ? 0 : defence(fighter)) * tickEnemy(e, p, match.level, dt, world.solids, near);
      if (e.shot > .07) play('rifle');
      const incoming=d?applyIncomingDefense(e,d):0;
      if (incoming && ride) hitRide(ride, e.rocket ? 30 : incoming, e.rocket);
      else if (incoming) { p.health = Math.max(0, p.health-incoming); document.body.classList.add('ouch');
        setTimeout(() => document.body.classList.remove('ouch'), 150); if (navigator.vibrate) navigator.vibrate(40); }
      if (e.stuck > 4) targets[i] = spawnEnemy(match.level, p, near);
    }
    if (targets.length < Math.min(10, 3 + (match.kills/4|0)) && (match.wait += dt) > 2) {
      match.wait = 0; const fresh = spawnEnemy(match.level, p, near);
      fresh.rocket = match.level !== 'easy' && Math.random() < .25; targets.push(fresh);
    }
    for (let i = pickups.length-1; i >= 0; i--) {
      const k = pickups[i];
      if (Math.hypot(k.x-p.x, k.z-p.z) < 1.8 && Math.abs(k.y-p.y) < 2) {
        if (k.type === 'health') p.health = Math.min(100, p.health+35); else p.fuel = 100;
        play('reload'); pickups.splice(i,1);
      }
    }
  };
  const drawFoes = () => {
    for (const k of pickups) renderer.mesh(kit[k.type], at(k.x,k.y+.2,k.z,0,performance.now()/600));
    if (!survival()) return;
    for (const e of targets) {
      if (Math.hypot(e.x-p.x, e.z-p.z) > 130) continue;
      const o = targetPose(e, e.phase, 1), W = GUNS.find(g => g.name === (e.rocket ? 'RPG-7' : 'AK-47'));
      const {gun} = drawPerson(renderer, foeParts, e, o, 0, 0, {w:W, pitch:0, swing:0, reload:0});
      renderer.mesh(gunMesh[W.name], gun);
      if(e.bleed>0&&bleedMarks){
        const faceYaw=Math.atan2(-(p.x-e.x),-(p.z-e.z));
        const markPlace=M.mul(at(e.x,e.y+1.02,e.z,0,faceYaw),at(0,0,-.255));
        renderer.glow(bleedMarks,markPlace,.22+Math.min(5,e.bleed)*.075);
      }
      if (e.shot > 0) renderer.mesh(spark, M.mul(gun, at(0,0,-1.5)));
    }
  };
  try { build(); buildArms(); } catch (e) { info.textContent = 'Graphics could not start: ' + e.message; return; }
  const p = newPlayer(), input = makeInput(canvas);
  const bindHoldControl=(selector,onDown,onUp)=>{
    const el=document.querySelector(selector);if(!el)return;
    const release=e=>{if(e)e.preventDefault();onUp();el.classList.remove('on');};
    el.addEventListener('pointerdown',e=>{e.preventDefault();if(el.setPointerCapture)el.setPointerCapture(e.pointerId);onDown();el.classList.add('on');});
    el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);
  };
  bindHoldControl('[data-act=block]',()=>{defenseState.blockHeld=true;defenseState.perfectBlockTimer=.16;},()=>{defenseState.blockHeld=false;defenseState.perfectBlockTimer=0;});
  const parryButton=document.querySelector('[data-act=parry]');
  if(parryButton)parryButton.addEventListener('pointerdown',e=>{e.preventDefault();if(parryButton.setPointerCapture)parryButton.setPointerCapture(e.pointerId);startParry();parryButton.classList.add('on');});
  if(parryButton)for(const ev of ['pointerup','pointercancel','lostpointercapture'])parryButton.addEventListener(ev,()=>parryButton.classList.remove('on'));
  window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyF'){defenseState.blockHeld=true;defenseState.perfectBlockTimer=.16;}if(e.code==='KeyG')startParry();});
  window.addEventListener('keyup',e=>{if(e.code==='KeyF'){defenseState.blockHeld=false;defenseState.perfectBlockTimer=0;}});
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { build(); buildArms(); });
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  $('map').onclick = () => { if (!match) return; $('mapview').hidden = false; drawMap(world, p, survival() ? targets : []); };
  $('mapview').onclick = () => $('mapview').hidden = true;
  let last = performance.now(), frames = 0, since = last;
  function loop(now) {
    const paused = EDITING || !match || match.over;
    const real = paused ? 0 : Math.max(0, Math.min((now-last)/1000, .05)); last = now;
    const dt = stop > 0 ? real*.2 : real;
    tickDefense(real);
    stop = Math.max(0, stop-real); shake *= Math.exp(-9*real); landed = Math.max(0, landed-real);
    if (p.roll > 0) p.roll -= dt;
    if (input.roll && !ride && p.grounded && !paused) { input.slide = true; rolling = true; }
    input.roll = false;
    input.lookX *= SETTINGS.look; input.lookY *= SETTINGS.look;
    if (input.view === 1) {   // 360 view: drag to circle your character
      orbit -= input.lookX*.008; tilted = Math.max(-1, Math.min(.4, tilted-input.lookY*.005)); input.lookX = input.lookY = 0;
    } else { orbit = Math.PI; tilted = 0; }
    if (scoped) { const z = GUNS[arms.i].zoom; input.lookX /= Math.sqrt(z); input.lookY /= Math.sqrt(z); }
    const steering = Math.abs(input.lookX)+Math.abs(input.lookY)+Math.abs(input.aimX)+Math.abs(input.aimY) > 0;
    const limit = v => Math.max(-1.3, Math.min(1.3, v));
    if (input.free) {   // turn the head only
      turn = Math.max(-3.1, Math.min(3.1, turn - input.lookX*.006));
      tilt = limit(tilt - input.lookY*.005);
    } else {
      p.yaw -= input.lookX*.006; p.pitch = limit(p.pitch - input.lookY*.005);
      turn *= Math.exp(-10*dt); tilt *= Math.exp(-10*dt);
    }
    input.lookX = input.lookY = 0;
    p.yaw -= input.aimX*SETTINGS.turn*dt; p.pitch = limit(p.pitch - input.aimY*SETTINGS.turn*.6*dt);
    const ox = p.x, oz = p.z;
    p.mult = (arms.tiger ? 1.15 : (arms.knife ? BLADES[arms.blade] : GUNS[arms.i]).speed) * moveBoost(fighter);
    if (fighter.aura && input.jet) p.fuel = 100; if (input.use && !paused) useRide();
    input.use = false;
    if (input.scope && $('inventory').hidden) scoped = !scoped;
    input.scope = false;
    if (ride || arms.knife || arms.tiger || !match || match.over) scoped = false;
    const wasThird = input.third; if (scoped) input.third = false;
    if (dt && !steering) assist(dt, input.third ? 1.2 : 0);
    if (ride) {
      drive(ride, input, dt, world.solids);
      p.x = ride.x; p.y = ride.y; p.z = ride.z; p.yaw = ride.yaw; p.vy = 0; p.grounded = true; p.running = p.flying = false;
      input.nade = input.melee = input.swap = input.reload = false;
      if ((ride.cool -= dt) <= 0 && input.fire && ride.type === 'tank' && !paused) {
        const d = [-Math.sin(ride.yaw), .02, -Math.cos(ride.yaw)];
        explode(castRay([p.x-Math.sin(p.yaw)*5, p.y+1.9, p.z-Math.cos(p.yaw)*5], d, 90, world.solids, targets).point); ride.cool = 2;
      }
    } else stepPlayer(p, input, dt, world.solids);
    if (rolling && p.slide > 0) p.roll = .5;
    rolling = false;
    if (p.grounded && !grounded && !ride) landed = .25;
    grounded = p.grounded;
    if (p.health <= 0 && match && match.mode === 'free') Object.assign(p, newPlayer());
    input.slide = false;
    const speed = dt ? Math.hypot(p.x-ox, p.z-oz)/dt : 0;
    vel = dt ? [(p.x-ox)/dt, (p.z-oz)/dt] : [0,0];
    phase += Math.hypot(p.x-ox, p.z-oz)*1.5;
    const want = targetPose(p, phase, Math.min(1, speed/6));
    pose = pose || want;
    for (const key in want) pose[key] += (want[key]-pose[key]) * (1-Math.exp(-18*dt));
    kick *= Math.exp(-9*dt);
    const yaw = p.yaw + turn, pitch = limit(p.pitch + tilt + kick);
    const dir = [-Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw)*Math.cos(pitch)];
    const head = [p.x, p.y + (p.crouched ? 1.3 : 2.1), p.z];
    let eye = head, at_ = head.map((v,i) => v+dir[i]);
    const camYaw = input.view === 1 ? yaw+orbit : yaw, camPitch = input.view === 1 ? tilted-.15 : pitch;
    const cam = [-Math.sin(camYaw)*Math.cos(camPitch), Math.sin(camPitch), -Math.cos(camYaw)*Math.cos(camPitch)];
    if (input.third) {
      const indoors = world.solids.some(s => s.y > p.y+2 && s.y < p.y+5 &&
        Math.abs(p.x-s.x) < s.w/2 && Math.abs(p.z-s.z) < s.d/2);
      const pivot = [head[0], head[1]+(indoors ? .7 : 1.2), head[2]];
      for (let d = .5; d <= (ride ? RIDES[ride.type].cam : indoors ? 4.5 : 9); d += .5) {
        const q = pivot.map((v,i) => v-cam[i]*d);
        if (q[1] < (p.y < 0 ? -.3 : .5) || world.solids.some(s => Math.abs(q[0]-s.x) < s.w/2+.3 &&
            Math.abs(q[2]-s.z) < s.d/2+.3 && q[1] > s.y && q[1] < s.y+s.h+.3)) break;
        eye = q;
      }
      if (eye === head) eye = pivot;
      var near = Math.hypot(...M.sub(eye, pivot)) < 1.5;
      at_ = input.view === 1 ? pivot : pivot.map((v,i) => v+cam[i]*8);
    }
    if (ride) tickArms(arms, dt);
    else if (input.view === 1) combat(head, dir, head, dt);
    else combat(eye, M.norm(M.sub(at_, eye)), head, dt);
    if (match && !paused) martial(eye, dir, dt);
    if (match && !match.over && !paused) updateBlasts(dt);
    if (survival() && !match.over) enemies(dt);
    if (match && !match.over) { tickMatch(match, dt, p.health); if (match.over) showResults(match); }
    const zoom = scoped ? GUNS[arms.i].zoom : 1;
    const jolt = [0,1,2].map(() => (Math.random()-.5)*shake);
    renderer.begin(eye.map((v,i) => v+jolt[i]), at_.map((v,i) => v+jolt[i]), 130*zoom, zoom);
    $('scope').hidden = zoom < 2.5; $('dot').classList.toggle('lock', !!lock);
    renderer.mesh(land);
    let gunAt = null;
    if (input.third && !near && ride && ride.type === 'bike')
      drawPerson(renderer, hero, {...p, y:p.y+.15, grounded:false}, {...pose, hl:1.4, kl:-1.3, hr:1.4, kr:-1.3, al:1.2, ar:1.2, el:.4, er:.4, lean:-.3}, 0, 0);
    else if (input.third && !near && !ride) {
      const o = {...pose}, W = arms.knife ? BLADES[arms.blade] : GUNS[arms.i];
      bodyYaw += Math.atan2(Math.sin(p.yaw-bodyYaw), Math.cos(p.yaw-bodyYaw))*(1-Math.exp(-16*dt));
      o.lean += Math.sin(clock*2.2)*.025;                                   // breathing
      const k = landed/.25; o.hl += .7*k; o.hr += .7*k; o.kl -= 1.4*k; o.kr -= 1.4*k;   // landing
      let hold = {w:W,pitch,swing:meleeAction.active?1-Math.min(1,meleeAction.elapsed/meleeAction.duration):arms.swing*W.rate,reload:arms.reload?1-arms.reload/W.reload:0,attackIndex:meleeAction.move,blocking:defenseState.blocking,parrying:defenseState.parryTimer>0};
      // legs follow the way you move while the chest keeps aiming
      let way = Math.atan2(-vel[0], -vel[1]) - bodyYaw; way = Math.atan2(Math.sin(way), Math.cos(way));
      const moving = Math.hypot(...vel) > 1.5 && p.grounded;
      if (Math.abs(way) > 2) way -= Math.sign(way)*Math.PI;
      hipYaw += ((moving ? Math.max(-1, Math.min(1, way)) : 0) - hipYaw)*(1-Math.exp(-10*dt));
      o.hipYaw = hipYaw; o.bob = moving ? Math.abs(Math.cos(phase))*.09 : 0; o.twist = moving ? Math.sin(phase)*.16 : 0;
      if (arms.tiger) hold = tigerPose(fighter, o, clock);
      if(defenseState.blocking||defenseState.parryTimer>0){
        if(arms.tiger){
          hold={fist:true,blocking:defenseState.blocking,parrying:defenseState.parryTimer>0,
            right:[.27,.86,-.42],left:[-.27,.86,-.42]};
        } else if(arms.knife){
          hold={w:W,pitch,swing:0,attackIndex:0,blocking:defenseState.blocking,parrying:defenseState.parryTimer>0};
        } else {
          hold={w:W,pitch,swing:0,reload:0,blocking:defenseState.blocking,parrying:defenseState.parryTimer>0};
        }
      }
      if (p.roll > 0 || p.slide > 0 && arms.tiger) hold = null;
      if (p.roll > 0) Object.assign(o, {hl:1.6, kl:-2.1, hr:1.6, kr:-2.1, al:1.2, ar:1.2, el:1.8, er:1.8});
      const body = drawPerson(renderer, hero, {...p, yaw:bodyYaw + (fighter.spin ? fighter.spin*Math.PI*4 : 0)}, o, Math.max(-1.4, Math.min(1.4, turn)), pitch*.6, hold);
      gunAt = body.gun;
      if (body.gun2) renderer.mesh(gunMesh[BLADES[arms.blade].name], body.gun2);
      if (!arms.knife) {   // the sword rides on his back until drawn
        renderer.mesh(gunMesh[BLADES[arms.blade].name], swordBackMount(body.chest, BLADES[arms.blade]));
      }
      const flow = Math.min(1.2, Math.hypot(...vel)/10) + Math.sin(clock*4)*.08;
      for (const x of [-.24,.24]) renderer.mesh(hero.sash, M.mul(at(p.x, p.y+1.05, p.z, 0, bodyYaw), at(x,0,.3,flow)));
    }
    drawBlasts(dt); drawFoes();
    for (const o of rides) if (input.third || o !== ride) renderer.mesh(rideMesh[o.type], at(o.x,o.y,o.z,o.pitch,o.yaw));
    const useButton = document.querySelector('[data-act=use]');
    set(useButton,'hidden', !ride && !nearRide()); set(useButton,'textContent', ride ? 'Exit' : 'Drive');
    if (!ride) scene(eye, yaw, pitch, gunAt, dt);
    drawAura();
    input.third = wasThird;
    $('hp').style.width = p.health+'%'; $('st').style.width = p.stamina+'%'; $('fu').style.width = p.fuel+'%';
    const guardBar=$('guard'),guardLabel=$('guardCount');
    if(guardBar)guardBar.style.width=(100*(1-defenseState.guardHits/DEFENSE_CONFIG.guardBreakHits))+'%';
    if(guardLabel)guardLabel.textContent=defenseState.guardBreak>0?'BROKEN':`${DEFENSE_CONFIG.guardBreakHits-defenseState.guardHits}/${DEFENSE_CONFIG.guardBreakHits}`;
    const blockButton=document.querySelector('[data-act=block]');
    if(blockButton){blockButton.disabled=defenseState.guardBreak>0||defenseState.guardHits>=DEFENSE_CONFIG.guardBreakHits;blockButton.hidden=!!ride;blockButton.textContent=defenseState.guardBreak>0?'Guard':(defenseState.guardHits>=DEFENSE_CONFIG.guardBreakHits?'Recover':'Block');}
    const parryButton=document.querySelector('[data-act=parry]');if(parryButton)parryButton.hidden=!!ride;
    const combatStatus=$('combatStatus');
    if(combatStatus){combatStatus.hidden=!(fighter&&fighter.rage>0);combatStatus.textContent=(fighter&&fighter.rage>0)?'PRIMAL RAGE · PREDATOR MOMENTUM':'';}
    frames++;
    if (now-since > 500) {
      info.textContent = areaAt(p.x,p.z) + ', ' + Math.round(frames*1000/(now-since)) + ' fps, v0.18.1' + (ride ? ', vehicle ' + Math.ceil(ride.hp) + '%' : '') + ', grenades ' + stock + (survival() ? '  |  ' + clockText(match.left) + '  |  Kills ' + match.kills : '');
      frames = 0; since = now;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
