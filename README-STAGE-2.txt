GYLPH / TABLETOP TROOPERS — STAGE 2 PATCH
Version: 0.18.1
Base: user's confirmed-working v0.17.1 inventory patch

WHAT STAGE 2 ADDS
1. Player model refinement
   - More natural low-poly human proportions: shaped torso and pelvis, neck, shoulder transition, face/jaw/cheeks/nose/ears, fingers/knuckles, knees and calves.
   - Keeps Veyzereth's existing layered white hairstyle and dark clothing identity.
   - The mesh is a better procedural low-poly human, not a photorealistic Blender model or full skeletal rig. Blender/rigged animation remains a future upgrade path.

2. Great Sword and Veyzereth's Fang
   - Five distinct attacks: Overhead Hack, Horizontal Cleave, Reverse Cleave, Rising Diagonal Slash and Heavy Finisher.
   - The five attacks are shuffled and all five are used before reshuffle; the first move of a new set is adjusted to avoid an immediate repeat.
   - Great Sword uses a slower heavy attack duration; the final finisher has a longer wind-up and stronger prototype damage/knockback.
   - All weapons configured with look='great' (currently Great Sword and Veyzereth's Fang) use this profile.
   - Back mount now points the hilt-end upward above the shoulder and the blade diagonally down across the back. Its scale and local offset may need small visual tuning after live testing.

3. Blocking, Perfect Block and Parry
   - New mobile Block (hold) and Parry (tap) controls.
   - Keyboard: F holds block; G attempts parry.
   - Melee weapons use a front guard pose; firearms use a close braced pose; unarmed/Tiger Fist uses a two-hand guard.
   - Base guard breaks after five consecutive blocked hits. Block reduces incoming NPC damage; the fifth qualifying hit triggers a two-second guard-break state.
   - Tapping/starting Block opens a short perfect-block timing window. A successful Perfect Block greatly reduces that hit and briefly staggers/pushes the attacker.
   - Parry has a separate timing window and cooldown. A successful parry cancels the incoming hit and staggers/pushes the attacker; a failed attempt has recovery.
   - These mechanics currently affect the prototype's existing NPC damage path. They are not a multiplayer server-authoritative combat service yet.

4. Aura and Tiger Fist Primal Rage presentation
   - Aura remains the enveloping, colour-driven energy system: three rotating flame veils, a pulsing ground-pressure ring, a Pressure Aura ring and rising Aura fragments.
   - Tiger Fist Primal Rage now has its own distinct presentation: red/orange claw-pressure streaks around both fists, glowing predatory eyes, rising body-vapour wisps and a heartbeat-like HUD pulse. It does NOT reuse the Aura flame veils or Aura ground ring.
   - If Primal Rage and Aura are active together, the two visual systems layer independently; a chest-height pulse is added to communicate the combined state.
   - Tiger Fist Bleed is shown on affected NPC targets as visible claw-wound marks; this is a target debuff indicator, not an Aura effect.
   - Primal Rage is interpreted from the supplied Tiger Fist specification as the temporary enhancement/buff. Its post-effect Predator Exhaustion is a separate debuff/state and is not represented by the Aura visual.

5. General inventory foundation
   - Inventory save schema upgraded to v2 with separate per-profile local saves.
   - Stack categories: ammo, materials, consumables, trade goods, products and currency.
   - Item categories: armour, equipment, quest items and misc.
   - Wearable slots prepared: helmet, chest, gloves, boots and accessory.
   - Loaded magazine count is displayed in the Ammunition inventory section; loose reserve ammo stacks can be added through the inventory API. The full reload/reserve-ammo pickup and merchant economy will be integrated in later world/economy stages.
   - One equipped melee slot and one equipped firearm/heavy-ranged slot remain the only carried weapon slots.
   - Veyzereth's Fang is seeded only for the Veyzereth profile, is bound, cannot be removed and cannot be acquired through purchase/craft/quest/loot. Because the current game is a browser single-player prototype, true multiplayer exclusivity must later be enforced by server authentication/entitlement. Local storage is not a security boundary.

FILES TO REPLACE IN YOUR EXISTING REPOSITORY ROOT
- index.html
- game.js
- inventory.js
- anim.js
- hero.js
- sw.js

ADDITIONAL DOCUMENTS / TESTS
- MASTER_ROADMAP.md: whole-game vision and stage-by-stage plan.
- character-preview.html: optional standalone preview page (uses engine.js and data.js already present in your repository).
- test-stage2.cjs and test-model.cjs: local Node checks; these are not loaded by the game.

INSTALLATION
1. Back up your currently working GitHub repository (v0.17.1).
2. Extract this ZIP.
3. Copy the six runtime files listed above into the root of your existing repository, replacing matching files.
4. Keep every other runtime dependency and asset already in the repository. Do NOT delete or replace world.js, input.js, combat.js, guns.js, vehicles.js, ai.js, map.js, modes.js, logic.js, settings.js, sound.js, blast.js, martial.js, images or any other existing asset.
5. Commit and deploy to GitHub Pages.
6. Hard-refresh the game. The status line should show v0.18.1 after the new service-worker cache activates.
7. Start the existing practice/combat test session. For incoming NPC attacks, use Survival only as a temporary developer combat test mode; it is not the intended final game mode.

CONTROLS
- Hold Block to guard. Releasing the button ends the block.
- Tap Parry shortly before an incoming attack.
- Keyboard F = block; G = parry.
- Equip Great Sword or Veyzereth's Fang and press Fire/M1 repeatedly to see five varied heavy attacks. The attack order is shuffled; it avoids immediate repeats and reshuffles after five moves.
- When not holding a melee weapon, the equipped melee weapon is mounted on the back. The hilt should now be high near/above the shoulder and the blade angled down across the back.
- Primal Rage should visibly differ from Aura: claw streaks, predatory eyes, rising vapor and a heartbeat-style status indicator, not a recolored Aura shell. Tiger Fist Bleed should mark affected targets with separate wound visuals.
- Tap Inventory to inspect the added ammunition/material/armour/equipment category sections.

TEST RESULTS IN THIS BUILD ENVIRONMENT
- JavaScript syntax check: passed for game.js, anim.js, hero.js, inventory.js, data.js, engine.js and sw.js.
- Inventory tests: passed for v1 save migration path, Veyzereth-only Fang ownership, bound removal protection, one melee slot, one firearm slot, stack add/consume for screws and ammo, armour item storage and wearable slot operations.
- Model/animation tests: passed for five Great Sword profiles and impact timings, hilt-up mount transform, detailed player mesh generation and compatibility with the older NPC rig.
- Full in-game browser play-test: NOT completed here. The uploaded source snapshot is incomplete; index.html references supporting scripts not included in the files I received. The live deployment must be tested in your existing complete GitHub repository before this stage is called fully accepted.

NEXT
Stage 2 needs your visual/playtest feedback. We will tune the human proportions, Fang mount, Great Sword swing weight, Aura motion and defensive timing from what you see. Do not move to Stage 3 until the Stage 2 behaviour is acceptable.
