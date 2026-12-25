TABLETOP TROOPERS — CHARACTER / SWORD ANIMATION PATCH
Version: 0.16.1

FILES TO REPLACE
Copy these four files into the root folder of your existing game, overwriting the old versions:
  anim.js
  hero.js
  game.js
  sw.js

WHAT CHANGED
1. anim.js
   - Rebuilt the melee swing as a staged animation: anticipation, accelerated strike,
     follow-through, and recovery.
   - Added coordinated torso lean and twist during the sword attack.
   - Added a centered diagonal back-mount transform for the currently selected blade.

2. hero.js
   - Replaced the scattered procedural hair spikes with a smooth scalp cap, swept-back
     crown locks, separated fringe, side locks, and layered nape locks.

3. game.js
   - Rebuilt the free-roam practice target as a slim, articulated, featureless mannequin.
   - Uses the new swordBackMount() helper for the stowed weapon.
   - Updated the displayed build version to 0.16.1.

4. sw.js
   - Bumped the service-worker cache version to 0.16.1 so changed assets are fetched again.

NO CHANGES REQUIRED
You do not need to replace data.js, engine.js, or index.html for this patch.

CHECKS PERFORMED
- JavaScript syntax checks passed for all four replacement files.
- The player meshes and mannequin mesh were generated in a lightweight geometry test;
  their vertex data contained no non-finite values.
- Melee pose transforms were checked at several points for great, low, dual, and one-handed
  swing styles.

NOTE
The supplied upload did not include all game dependencies referenced by index.html
(for example combat.js, logic.js, world.js, martial.js, and several other modules), so the
full game could not be launched here for a live visual play-test. The patch is built around
the interfaces already present in the uploaded files. Please test it in the full project.
