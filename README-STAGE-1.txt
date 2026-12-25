GYLPH / TABLETOP TROOPERS — STAGE 1 PATCH
Version: 0.17.0

WHAT THIS PATCH DOES
- Adds a real owned-weapon inventory, separate from the full weapon catalogue.
- Seeds a fresh save with G17 and Veyzereth's Fang only.
- Keeps the existing guns and melee weapon definitions in the catalogue; unowned items cannot be equipped.
- Adds firearm and melee equipment slots.
- Lets the player tap the weapon/ammo label at the top of the HUD to open the inventory and equip owned weapons.
- Persists owned weapons and equipped slots in browser local storage.
- Keeps Veyzereth's Fang bound to Veyzereth; the inventory API refuses to remove it.
- Bumps the service-worker cache to 0.17.0 and caches inventory.js.
- Includes MASTER_ROADMAP.md with the complete staged vision.

INSTALLATION
1. Back up your GitHub repository before replacing anything.
2. Copy inventory.js into the same folder as index.html and game.js.
3. Replace index.html, game.js and sw.js with the versions in this patch.
4. Commit and push to GitHub Pages.
5. On the game page, refresh. If the old UI persists, close the tab and reopen the page to let the new service-worker cache activate.
6. Start a game. Tap the weapon/ammo name in the HUD to open Weapon Inventory.

IMPORTANT SOURCE LIMITATION
This ZIP is a PATCH, not a complete runnable game repository. The uploaded snapshot did not include all scripts referenced by index.html (guns.js, combat.js, sound.js, world.js, logic.js, settings.js, input.js, vehicles.js, ai.js, blast.js, map.js, modes.js and martial.js). Those files must remain in your existing GitHub repository. Do not delete them or replace the entire repository with this patch ZIP.

FIRST-TIME SAVE
A fresh inventory starts with G17 and Veyzereth's Fang. Existing browser saves are migrated to the new inventory schema and retain only the starter pair unless the player has acquired items through this new inventory system. For a clean test, use a new browser profile or clear the site's local storage only if you are comfortable resetting the current local game save.

NEXT STAGES
See MASTER_ROADMAP.md. Stage 2 is combat feel and defence: Great Sword five-move combo, correct Fang back mount, weapon/unarmed block, guard charges, perfect block and first-pass parry.
