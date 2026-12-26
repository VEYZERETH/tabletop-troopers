# GYLPH — Master Game Vision & Staged Build Roadmap

> **Current build:** v0.18.1 — Stage 2 combat-feel/defence and distinct Primal Rage presentation.  
> **Confirmed by the user:** Stage 1 inventory entry point is visible and opens correctly.  
> **Development rule:** Every patch must preserve the complete long-term GYLPH vision. Do not remove working guns, cars, movement, map, customisation or other prototype assets unless they conflict with a confirmed core rule. Mark original suggestions separately from approved requirements.

## Stage 2 implementation status (v0.18.1)

- More human-proportioned player mesh: shaped chest/waist/pelvis, neck, shoulder transitions, jaw/cheeks, nose, ears, fingers, knuckles, knees and calves. Existing white layered hairstyle and clothing identity are preserved.
- Five distinct Great Sword/Fang attack profiles: Overhead Hack, Horizontal Cleave, Reverse Cleave, Rising Diagonal Slash and Heavy Finisher. A shuffled five-move bag prevents an immediate repeat and uses a heavier, slower duration. The Great Sword and Veyzereth's Fang share the heavy profile because both are configured as `look: great`.
- Back mount rotation corrected so the weapon's hilt-end points upward above the shoulder and its blade angles down across the back. Mount size/position remain tunable after the user's live visual review.
- Mobile Block (hold) and Parry (tap) controls added, with keyboard F/G support. Firearm bracing, melee weapon guard and unarmed hand guard have different poses.
- Prototype defence: five consecutive blocked hits trigger a two-second GuardBreak; normal block reduces incoming NPC damage; a short initial block window gives Perfect Block; a separate timed Parry cancels one incoming hit and pushes/staggers the attacker. These are local prototype rules, not yet server-authoritative multiplayer combat.
- Aura visuals now use independently rotating flame veils, a pulsing ground ring, a second Pressure Aura ring and rising aura fragments. Colour continues to use the existing Red/Blue/White choices.
- Tiger Fist Primal Rage is visually separate from Aura: red/orange hand-claw pressure streaks, predatory glowing eyes, rising body-vapour and a heartbeat-pulsing status chip. When both are active, they layer separately; Primal Rage does not become a recoloured Aura shell. The visual is based on the documented Primal Rage enhancement state; Predator Exhaustion remains a separate post-effect debuff.
- Inventory schema upgraded to v2 with profile-scoped saves and future-ready stacks for ammunition, materials/parts (including screws), consumables, trade goods, products and currency, plus armour/equipment/quest-item collections and wearable slots (helmet/chest/gloves/boots/accessory). The current HUD still displays the equipped firearm's loaded magazine; a full reserve-ammo pickup/shop/crafting economy is a later integration task.
- Veyzereth's Fang stays bound to the Veyzereth profile. It cannot be purchased, crafted, looted or removed. The current browser build is single-player/local-storage; true exclusivity in multiplayer must be enforced by server-side player identity and entitlement, never by client storage alone.

**Stage 2 verification:** JavaScript syntax checks, inventory migration/ownership/slot/stack/armour tests and model/profile geometry checks passed. A full live gameplay test is still required in the user's GitHub project because the source upload does not include all runtime dependencies referenced by `index.html`.

---


## Stage 1.1 — Inventory visibility correction (v0.17.1)

The initial v0.17.0 inventory entry point was only the small weapon/ammo text label. This was too subtle for mobile. v0.17.1 adds a dedicated **Inventory** button beside that label and keeps the label as a secondary shortcut.

Acceptance checks: the button is visible on mobile and desktop; opens the owned-items panel; shows Firearms and Melee sections; equipped items are highlighted; selecting an owned item equips it; Close hides the panel; ammo label still opens it; service-worker cache version is v0.17.1.


**Project baseline:** Tabletop Troopers browser/WebGL prototype, currently labelled v0.16.x.  
**Player identity:** The player character is Veyzereth. Veyzereth and Veyzereth's Fang are exclusive; nobody else may play as Veyzereth or own/use that weapon. Fang is never sold or traded.

## 1. Main vision

**Whole-vision traceability:** Every stage is an implementation slice of the same complete game. Do not let a narrow stage become the final product or remove an established feature merely because it is not being worked on now. Before modifying a subsystem, check its dependencies and the complete roadmap. Keep compatible guns, cars, movement, maps, customisation and other prototype assets available for later integration. Record every requirement as implemented, deferred, replaced or awaiting source detail.

Build a large, persistent open-world action RPG with the breadth of a GTA-style living world combined with GYLPH's original fantasy/combat progression. It is not intended to remain a survival-wave game. Players explore a greatly expanded world, travel between regions/islands/realms, develop a combat identity, acquire equipment, interact with a living population, take part in crime/faction/economic systems, and progress through quests, bosses, the Tower and the wider story.

The GTA comparison is a breadth target (open-world freedom, vehicles, activities, law/crime, economy, NPC life and traversal), not a direction to copy GTA's setting or identity. GYLPH's fantasy setting, Gylphs, Aura, Instinct, martial arts, realms and story remain its own.

## 2. Keep, replace, and rebuild

### Keep and evolve
- Existing firearm catalogue (29 guns in the current data file), grenades, vehicles, movement, camera, map/editor foundations, Aura visuals and Tiger Fist prototype.
- Existing useful renderer, world primitives, character rig and weapon meshes where they can support the final design.
- Veyzereth as the sole player identity and Veyzereth's Fang as an exclusive bound weapon.

### Replace or redesign
- Survival-wave mode as the primary game loop. Keep it only as a temporary developer test mode if useful; it is not the intended main game.
- Free-roam practice dummies/enemies where their behaviour conflicts with persistent NPCs, quests, factions and world encounters.
- The current flat/small prototype map: rebuild and greatly expand it into a connected world with distinct islands, settlements, cities, wilderness, oceans, dungeons, military areas and the Tower.
- The current unrestricted armory selection: replace it with owned inventory and equipped loadouts.
- Static always-visible mobile buttons: replace with contextual HUD states.

## 3. Core player systems

### Combat identities
- **Gylph users:** elemental abilities, range, area control, mobility and ability clashes.
- **Martial artists:** hand-to-hand systems, stance, movement, combos, reads, counters, pressure and defensive skill.
- **Weapon users:** weapon mastery, spacing, reach, timing, weapon-specific combos and defensive technique.
- Hybridisation is possible, but each component must retain its identity. Martial arts enhance weapons rather than erase weapon identity.

### Martial arts framework (from the design archive)
- One martial art equipped at a time.
- Switching martial arts is done through trainers/NPCs, not freely during combat or from the inventory.
- Six skills per martial art.
- Awakenings/evolution can be tied to quests, trials, realms, bosses, hidden NPCs and special conditions, not merely levels.
- Martial arts have distinct categories/identities such as Striker, Flow, Crusher, Phantom, Beast and Weapon Hybrid. The user's separately specified named styles must be sourced from the martial-arts document before implementing a style catalogue; do not invent replacements for those names.

### Resources and power systems
- **Energy:** base physical/martial combat and non-Aura movement/techniques.
- **Aura:** amplification and Aura-compatible techniques/weapons. Aura has Dormant, Active and Pressure states.
- **Instinct:** perception/limited automatic defensive evasion, with finite charges and cooldown; it is not invulnerability.
- Aura colours are mechanical identity, not just cosmetic: red aggression/raw force/fast drain; blue control/efficiency/Instinct synergy; purple ability-linked/unstable; white rare/balanced/lineage; black suppression/fear/danger.
- Active Aura improves defence, attack weight and knockback resistance, with stamina drain. Pressure Aura is a short overdrive with rapid drain and burnout/temporary-stat/Instinct-instability risks.
- Aura mastery grows through behaviour (strong opponents, blocking heavy hits, surviving low health, calm execution); spamming Pressure Aura and over-relying on Instinct are bad habits.
- Instinct V1 Awareness: name, health/energy and activity indicator under visibility rules. V2 Perception: combat style/ability category and limited hidden-enemy awareness. V3 is future-seeded only, not an early implementation target.
- Instinct charges are finite; design notes specify a low initial capacity, usage-based growth, a hard cap around 20, forced shutdown and roughly 3–5 seconds cooldown. Large AoE, rapid multi-hit and certain Aura/Pressure attacks can counter it.

## 4. Defensive combat rules

- Base guard capacity is 4–5 hits/charges. Martial artists and Aura-armour users can gain +2 or +3, for 7–8 total.
- Multi-hit attacks consume guard per hit; once guard is depleted, remaining hits can damage normally.
- Certain clearly signalled high-tier attacks ignore or break guard. The archive references eight such skills; exact named list must be confirmed against the complete skill catalogue before coding.
- Perfect block/Just Block rewards precise timing with a defensive advantage, interruption/knockback against suitable heavy attacks and a counter opportunity. It must not negate every ultimate.
- Parry is a timing-based clash between compatible close-combat attacks. A successful clash causes a short reset/knockback and visual clash effect, not automatic damage. Optional advanced timing can give one fighter faster recovery.
- Weapon users block/parry with their weapon; unarmed players use hands/forearms. Defensive posture and properties vary by weapon/style.
- Compatible ranged skills can enter a beam clash. The archive's later hybrid design uses a short 3–4 second struggle, energy drain while held, release-before-opponent loses, and outcomes influenced primarily by level gap, then mastery, skill tier, slight elemental advantage and remaining energy. Ultimate-vs-ultimate can trigger the full struggle. Contradictions/edge cases should be resolved in a combat specification before implementation.

## 5. Weapon and equipment economy

- Catalogue and personal inventory are separate. A catalogue entry is not owned by default.
- Inventory is a general item container, not a weapon-only menu: ammunition/reserves, crafting materials and parts (including screws), helmets/armour, equipment/accessories, consumables, products, trade goods, currency and quest/special items all belong here.
- Only equipped weapons are carried; wearable armour/equipment uses defined gear slots. Ammunition reserves are separate from the ammunition already loaded in a weapon's magazine.
- A player may equip/use only weapons they own. Weapons are acquired by purchase, crafting, quest rewards or loot.
- Crafting requires gathered materials and appropriate crafting stations/professions. The archive describes blacksmiths, forges, materials, crafting quality/durability, profession mastery and selling creations.
- Only equipped weapons are physically carried/usable. Unequipped owned weapons remain in inventory/storage.
- Weapon records should eventually track unique item identity, quality, durability, upgrades, enchantments, owner and acquisition source.
- Weapon families include great, chained, short, long, katana, odachi, dual-wield and other specified categories. Each family has its own attack cadence, reach, combos, stance and defence.
- Great Sword / Fang attack concept: five distinct, weighty slash animations (overhead vertical, horizontal, reverse horizontal, rising diagonal, heavy finisher), selected with controlled variation. Heavy weapons have slower wind-up, impact and recovery.
- Veyzereth's Fang is permanently bound to Veyzereth, never sold/traded, and must be mounted correctly on the character's back with the hilt above the shoulder and blade diagonally down.

## 6. World, travel and vehicles

- Rebuild the current map as a much larger world able to host the named islands/regions in the source files, multiple settlements/cities, wilderness, military bases, oceans, dungeons, the Tower and future realms.
- Realm 1 must be complete and performant before Realm 2 is expanded. The design roadmap references nine realms overall; Realm 2 should follow only after Realm 1 works well.
- Realm 1 island progression in GYLPH notes includes Origin (starter faction island), The Badlands (Chaos), The Living Wake (Instinct), Upper Skylands (Sanctum/Aura progression) and Forgefall Expanse (weapon mastery/preparation), then Free World travel at higher progression. Preserve exact island names and quest gates from source documents.
- Travel modes include boats/ships, cars, army vehicles, bikes, mounts, parachutes and other transportation described in the archive. Ships support cargo/trade and pirate encounters. Vehicles should support repair and passenger seating as later features.
- Keep existing cars and guns as useful prototype assets; integrate them into the final world rather than deleting them.
- Vehicle control presets: (1) arcade directional controls (forward/reverse/left/right), (2) realistic steering wheel plus accelerator, brake, handbrake, clutch and gear selection with manual/automatic transmission. Bikes get their own suitable controls. Save the player's preferred preset.

## 7. Living world and GTA-scale activities

- Persistent NPC populations: merchants, trainers, guards, police, military, pirates, criminals, civilians, faction members, quest givers and other roles.
- NPCs have schedules/roles, reactions, relationships and memory where feasible. The archive roadmap includes ageing, births, deaths and offline time; these are late-stage simulation features, not MVP requirements.
- Hostile AI should be world-driven rather than survival waves: ambushes, bandits, pirates, thieves, hostile factions, monster territories, bounty targets and faction conflict.
- Crime/law systems: wanted/infamy, police response, army escalation, jail/prison, bounty hunting, reputation and faction consequences.
- Dynamic events: raids, disasters, wars and other world events.
- RPG life: quests, trainers, factions, races, professions, prestige, trade, loans, mounts, weapon stores, housing/business opportunities and story progression.
- Country/economy simulation (leadership/president duties, markets, trade, crime and disasters) is a long-range feature and must be scoped carefully for performance.

## 8. Multiplayer, persistence and customisation

- Save player progression, inventory, equipment, materials, currencies, quests, faction state and world consequences.
- Backups and recovery are required before large persistence changes.
- Friends, teams, team matches, hotspot/local play, gamepad and Android app are in the existing roadmap. Online multiplayer/network authority should be a separate technical milestone.
- Character customisation includes hairstyles, colours, complexion, clothes and markings. Preserve the improved hair and mannequin-like body direction.

## 9. Staged implementation roadmap

### Stage 0 — Project stabilisation and design lock
**Goal:** Make the existing prototype reproducible before large changes.
- Collect every script referenced by `index.html`, verify script order, create a baseline backup and a clean version tag.
- Separate test mode from intended free-roam RPG mode. Keep survival only behind a developer/test switch.
- Establish versioning, save schema, error reporting and a lightweight test checklist.
**Acceptance:** Fresh GitHub Pages deployment loads without missing scripts; baseline can be restored; current cars/guns remain available.

### Stage 1 — Player inventory and equipment foundation (first implementation)
**Goal:** Owned items only; equipment is authoritative.
- Add persistent owned-weapon inventory, separate from catalogue.
- Seed the prototype player with G17 and Veyzereth's Fang only; keep all other gun/melee definitions in catalogue but locked until acquired.
- Equip at most one firearm/heavy ranged weapon and at most one melee weapon at a time; reject a second weapon in the same slot category and any unowned selection.
- Preserve Fang as unique, bound and non-tradeable.
- Create inventory UI and stable item IDs/schema for later crafting/shop/loot integration; include ammo, materials/parts, armour, equipment, consumables, products, trade goods, currency and quest items.
**Acceptance:** Reload preserves ownership/equipment; unowned catalogue weapons cannot be equipped; Fang cannot be removed; equipped firearm/melee are the only carried weapons.

### Stage 2 — Combat feel, character presentation and defence
- Improve the player mesh toward a recognisably human low-poly RPG character: natural proportions, anatomy, hands, face, joints, clothing and movement. Keep the approved hair design.
- Refine the three-state Aura presentation, including flowing/pulsing flame layers, pressure rings and style-aware effects as the combat styles arrive.
- Weapon-specific five-move Great Sword/Fang combo with weight, anticipation, impact, follow-through, recovery and controlled random selection.
- Correct Fang back mount orientation: hilt above shoulder, blade down diagonally, close to the back.
- Add firearm bracing, weapon block, unarmed block, guard capacity/break, perfect block and a separate timing-based parry.
- Keep five-hit base guard; data-drive martial/Aura bonuses, guard pressure, unblockables and future weapon-specific defence.
- Preserve the three distinct combat pillars: Gylph, Martial Arts and Weapon Users. Do not implement the detailed Tiger Fist/Deadly Steps/Iron Body M1 identities as a generic Great Sword sequence.
**Acceptance:** Five visibly distinct Great Sword/Fang strikes; no immediate repeated move in the random cycle; back mount orientation is confirmed visually; human model remains compatible with NPC rigs; firearm/melee/fist guards display correctly; block/guard-break/perfect-block/parry behaviours pass in the prototype test mode; Aura motion is visible without excessive mobile effects.

### Stage 3 — Contextual mobile HUD and vehicle controls
- HUD states for exploration, firearm, melee, martial arts/Gylph, vehicle and menus.
- Hide irrelevant buttons; prevent combat input while in vehicle.
- Arcade and realistic car presets; bike-specific controls; persistent preference.
**Acceptance:** No irrelevant controls appear; all controls remain reachable on portrait/landscape mobile; entering/exiting vehicle switches HUD correctly.

### Stage 4 — Player progression and persistence
- Player stats, XP, levels, skills, currencies, materials, quest state and save backup/restore.
- Character identity, death/respawn rules and safe progression migration.
**Acceptance:** Reload and app restart preserve progress; invalid/corrupt save can recover from backup.

### Stage 5 — Martial arts framework
- One equipped martial art, six skills, trainer-based switching, mastery and awakening hooks.
- Implement only the exact named martial arts from the source archive; don't substitute guessed styles.
- Weapon synergy without erasing weapon identity.
**Acceptance:** Trainer unlock/switch rules work; skills consume correct resources; mastery/awakening persists.

### Stage 6 — Gylph, Aura and Instinct systems
- Build elemental Gylph catalogue and skills from the source document (Fire, Water, Wind, Lightning and remaining elements).
- Aura Dormant/Active/Pressure states, colour mechanics, mastery, burnout and Instinct synergy.
- Instinct V1/V2; reserve V3.
- Add compatible skill clashes and beam struggles after combat balance tests.
**Acceptance:** Costs, cooldowns, counters and progression match the design specification; no infinite dodge/overdrive.

### Stage 7 — World map rebuild: Realm 1
- Replace small prototype map with modular, streamed/partitioned world regions.
- Build Origin, Badlands, Living Wake, Upper Skylands, Forgefall Expanse and remaining Realm 1 islands exactly as specified in source.
- Settlements, cities, barracks, wilderness, oceans, dungeons, Tower, landmarks and fast-travel/travel routes.
- Day/night and weather foundation.
**Acceptance:** Regions connect through intended travel; landmarks and quest gates work; mobile performance remains acceptable.

### Stage 8 — Transportation and world traversal
- Cars, bikes, boats, ships, mounts, army vehicles and passenger/cargo systems.
- Vehicle damage, fuel, repairs, garage/ownership and control presets.
- Parachutes and other traversal abilities.
**Acceptance:** Vehicles spawn, persist/garage, enter/exit reliably, support travel and do not break player state.

### Stage 9 — Living NPCs, enemies and missions
- Replace wave spawning with persistent/region-based AI and encounter directors.
- Civilians, merchants, trainers, guards, police, army, thieves, pirates, bandits, monsters and bosses.
- Quests, contracts, ambushes, theft, escort, bounty and faction activities.
**Acceptance:** NPCs have distinct behaviours; encounters are world-contextual; no endless survival-wave loop in normal play.

### Stage 10 — Economy, crafting and professions
- Resource gathering, recipes, forges, weapon crafting, quality/durability, merchants, trade, markets, loans, housing and player commerce.
- Acquisition pipeline (purchase/craft/quest/loot) writes to the same inventory API.
**Acceptance:** Every weapon acquisition creates an owned item; material costs and crafting outputs are auditable; no catalogue bypass.

### Stage 11 — Crime, factions and living-country simulation
- Wanted/infamy, police/army escalation, jail, bounty, faction politics, raids, disasters, wars and reputation.
- Add ageing/birth/death/offline simulation only after world persistence is stable.
**Acceptance:** Player actions have persistent, understandable consequences; simulation can be throttled on mobile.

### Stage 12 — Tower, story and multi-realm expansion
- Complete Tower progression, story arcs, realm transitions and Realm 2 onward.
- Nine-realm long-range structure; only unlock later realms after Realm 1 quality/performance gates.
**Acceptance:** Story and progression gates are coherent; new realms reuse stable world/content pipelines.

### Stage 13 — Multiplayer, social and release
- Friends, teams, local/hotspot play, online multiplayer architecture, team modes, gamepad, Android packaging, tutorials, accessibility, optimisation and QA.
**Acceptance:** Authoritative state/persistence, reconnect handling, anti-cheat boundaries, mobile QA and release checklist complete.

## 10. Original recommendations (not approved requirements)

1. **Data-driven content definitions:** keep weapons, skills, NPC archetypes, recipes, regions and quests in structured data rather than hard-coding each into the main loop.
2. **One acquisition API:** shops, crafting, quests and loot all call the same inventory acquisition method. This prevents duplicated ownership logic and exploits.
3. **Developer sandbox:** retain a hidden developer test area where all weapons/skills can be spawned for animation and balance testing without granting them to the real player save.
4. **World streaming by region:** load nearby world cells and NPC activity rather than rendering the entire expanded map at once; essential for Android performance.
5. **Save migration and backups from the start:** each save schema has a version and safe migration path.
6. **Accessibility control profiles:** allow button resizing/repositioning and left/right-handed layouts alongside the two driving presets.
7. **Separate world simulation from rendering:** NPC schedules, crime, economy and region state should tick independently so the world can scale without overloading the frame loop.

## 11. Current source limitations

The uploaded project snapshot contains `index.html`, `game.js`, `data.js`, `engine.js`, `anim.js`, `hero.js`, `sw.js` and `STAGES.md`, plus the GYLPH text and martial-arts DOCX. However, `index.html` references additional runtime scripts not included in this upload: `guns.js`, `combat.js`, `sound.js`, `world.js`, `logic.js`, `settings.js`, `input.js`, `vehicles.js`, `ai.js`, `blast.js`, `map.js`, `modes.js` and `martial.js`. A full clean deployment/build cannot be verified without those files. Do not overwrite the live repository with a partial source bundle; merge the Stage 1 patch into the complete GitHub repository.
