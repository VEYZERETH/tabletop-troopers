GYLPH / TABLETOP TROOPERS — STAGE 1 CUMULATIVE PATCH
Version: 0.17.0
Base: v0.16.1 character / mannequin / sword-animation patch

WHAT THIS PATCH INCLUDES
- Preserves v0.16.1's revised staged melee animation, updated hair, slim mannequin practice dummy and swordBackMount() attachment helper.
- Adds an owned-weapon inventory, separate from the complete weapon catalogue.
- Seeds a new inventory with G17 and Veyzereth's Fang.
- Keeps the existing firearms and melee definitions in the catalogue; unowned items cannot be equipped through the inventory.
- Adds separate firearm and melee equipment slots.
- Opens the inventory by tapping the weapon/ammo label. The label is explicitly tap-enabled despite the HUD header's pointer-events setting.
- Saves owned weapons and equipment in browser local storage.
- Keeps Veyzereth's Fang bound to Veyzereth and prevents its removal.
- Preserves the existing project scripts referenced by index.html and bumps the service-worker cache to v0.17.0.
- Includes MASTER_ROADMAP.md with the complete game vision and all planned stages.

FILES IN THIS PATCH
- index.html
- game.js
- inventory.js
- anim.js
- hero.js
- sw.js
- README-STAGE-1.txt
- MASTER_ROADMAP.md

INSTALLATION
1. Back up the GitHub repository first.
2. Extract this ZIP.
3. Copy the seven runtime/document files into the repository root, replacing the matching files. Keep every other existing project file.
4. Do not delete guns.js, combat.js, sound.js, world.js, logic.js, settings.js, input.js, vehicles.js, ai.js, blast.js, map.js, modes.js or martial.js.
5. Commit and push to GitHub Pages.
6. Open the game, refresh fully, start a match, and tap the weapon/ammo label at the top to open Weapon Inventory.
7. Verify that only G17 and Veyzereth's Fang are initially owned, select each, refresh, and verify equipment is retained.

SAVE NOTE
The inventory uses browser localStorage under gyph-player-inventory-v1. Existing prototype saves have no authoritative owned-item list, so the migration starts the inventory with the defined starter pair. Do not clear all site storage unless you intend to reset other settings too. For a clean test, use a separate browser profile.

TEST STATUS
- JavaScript syntax checks: passed for all included runtime scripts.
- Inventory logic unit checks: passed for starter ownership, ownership checks, valid/invalid acquisition sources, equipment slots, bound Fang protection, removal restrictions, filtering and localStorage persistence.
- Full browser/gameplay integration test: not completed in this environment because the uploaded source snapshot omits 13 runtime dependencies referenced by index.html. The patch is therefore verified at syntax and inventory-logic level, not certified as a full live-game test. The missing dependencies must remain in your GitHub repository for the page to run.

NEXT STAGE
Stage 2 is combat feel and defence: Great Sword/Fang five-move combo, correct Fang back mount refinement, weapon and unarmed block, guard capacity/break, perfect block and first-pass parry. The whole-game roadmap remains in MASTER_ROADMAP.md; each stage must be checked against it so the broader vision is not lost.
