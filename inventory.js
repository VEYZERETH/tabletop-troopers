'use strict';
/*
 * GYLPH - Stage 2 inventory foundation.
 * Weapons remain one-slot-per-category. General item stacks are stored beside
 * weapons so ammo, crafting parts, armour, consumables and trade goods can grow
 * without creating a second inventory system.
 *
 * IMPORTANT: this browser prototype identifies its single playable profile as
 * Veyzereth. The Fang entitlement is local-prototype only; the future online
 * build MUST validate the entitlement on the authoritative server.
 */
(() => {
  const STORAGE_KEY = 'gyph-player-inventory-v2';
  const LEGACY_KEY = 'gyph-player-inventory-v1';
  const FANG = "Veyzereth's Fang";
  const STACK_CATEGORIES = ['ammo', 'materials', 'consumables', 'tradeGoods', 'products', 'currency'];
  const ITEM_CATEGORIES = ['armour', 'equipment', 'questItems', 'misc'];

  const makeDefaultState = isVeyzereth => ({
    version: 2,
    owned: isVeyzereth ? ['G17', FANG] : ['G17'],
    equipped: { firearm: 'G17', melee: isVeyzereth ? FANG : null },
    bound: isVeyzereth ? [FANG] : [],
    stacks: {
      ammo: {}, materials: {}, consumables: {}, tradeGoods: {}, products: {}, currency: {}
    },
    items: {
      armour: [], equipment: [], questItems: [], misc: []
    },
    worn: { helmet: null, chest: null, gloves: null, boots: null, accessory: null }
  });

  class PlayerInventory {
    constructor(catalogue, profile = {}) {
      this.catalogue = catalogue || [];
      this.profileId = String(profile.profileId || 'veyzereth').toLowerCase();
      this.storageKey = `${STORAGE_KEY}:${this.profileId}`;
      this.isVeyzereth = this.profileId === 'veyzereth' && profile.isMainCharacter !== false;
      this.state = this.load();
      this.ensureValidState();
    }
    load() {
      const fallback = makeDefaultState(this.isVeyzereth);
      try {
        let raw = localStorage.getItem(this.storageKey);
        if (!raw && this.isVeyzereth) raw = localStorage.getItem(STORAGE_KEY);
        if (!raw && this.isVeyzereth) raw = localStorage.getItem(LEGACY_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.owned)) return fallback;
        const stacks = parsed.stacks && typeof parsed.stacks === 'object' ? parsed.stacks : {};
        const items = parsed.items && typeof parsed.items === 'object' ? parsed.items : {};
        const migrated = {
          version: 2,
          owned: [...new Set(parsed.owned.filter(n => typeof n === 'string'))],
          equipped: {
            firearm: parsed.equipped?.firearm || 'G17',
            melee: parsed.equipped?.melee || (this.isVeyzereth ? FANG : null)
          },
          bound: [...new Set(Array.isArray(parsed.bound) ? parsed.bound.filter(n => typeof n === 'string') : [])],
          stacks: Object.fromEntries(STACK_CATEGORIES.map(k => [k, this.cleanStacks(stacks[k])])),
          items: Object.fromEntries(ITEM_CATEGORIES.map(k => [k, this.cleanItems(items[k])])),
          worn: { ...fallback.worn, ...(parsed.worn && typeof parsed.worn === 'object' ? parsed.worn : {}) }
        };
        // A local save from another profile must never inherit Veyzereth's exclusive weapon.
        if (!this.isVeyzereth) {
          migrated.owned = migrated.owned.filter(n => n !== FANG);
          migrated.bound = migrated.bound.filter(n => n !== FANG);
          if (migrated.equipped.melee === FANG) migrated.equipped.melee = null;
        }
        return migrated;
      } catch (_) { return fallback; }
    }
    cleanStacks(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
      const out = {};
      for (const [key, amount] of Object.entries(value)) {
        const n = Number(amount);
        if (key && Number.isFinite(n) && n > 0) out[key] = Math.floor(n);
      }
      return out;
    }
    cleanItems(value) {
      if (!Array.isArray(value)) return [];
      return value.filter(x => x && typeof x === 'object' && typeof x.id === 'string' && typeof x.name === 'string')
        .map(x => ({ ...x }));
    }
    save() {
      try { localStorage.setItem(this.storageKey, JSON.stringify(this.state)); }
      catch (err) { console.warn('Inventory could not be saved:', err); }
    }
    ensureValidState() {
      if (!this.state.stacks) this.state.stacks = makeDefaultState(this.isVeyzereth).stacks;
      if (!this.state.items) this.state.items = makeDefaultState(this.isVeyzereth).items;
      if (!this.state.worn) this.state.worn = makeDefaultState(this.isVeyzereth).worn;
      for (const k of STACK_CATEGORIES) this.state.stacks[k] = this.cleanStacks(this.state.stacks[k]);
      for (const k of ITEM_CATEGORIES) this.state.items[k] = this.cleanItems(this.state.items[k]);
      for (const slot of ['helmet','chest','gloves','boots','accessory']) {
        const id=this.state.worn[slot];
        const wornItem=[...this.state.items.armour,...this.state.items.equipment].find(x=>x.id===id);
        if(!wornItem || (wornItem.slot && wornItem.slot!==slot)) this.state.worn[slot]=null;
      }
      if (!this.state.owned.includes('G17')) this.state.owned.push('G17');
      if (this.isVeyzereth && !this.state.owned.includes(FANG)) this.state.owned.push(FANG);
      if (!this.isVeyzereth) this.state.owned = this.state.owned.filter(n => n !== FANG);
      this.state.bound = this.isVeyzereth ? [...new Set([FANG, ...(this.state.bound || [])])] : (this.state.bound || []).filter(n => n !== FANG);
      for (const slot of ['firearm', 'melee']) {
        const name = this.state.equipped[slot];
        const item = this.catalogue.find(w => w.name === name);
        const isValidType = item && (slot === 'firearm' ? item.type !== 'melee' : item.type === 'melee');
        const validOwner = name && this.owns(name) && (name !== FANG || this.isVeyzereth);
        if (!isValidType || !validOwner) this.state.equipped[slot] = slot === 'firearm' ? 'G17' : (this.isVeyzereth ? FANG : null);
      }
      this.save();
    }
    owns(name) { return this.state.owned.includes(name) && (name !== FANG || this.isVeyzereth); }
    isBound(name) { return name === FANG && this.isVeyzereth && this.state.bound.includes(FANG); }
    get(name) { return this.catalogue.find(w => w.name === name) || null; }
    list(kind) {
      return this.state.owned.map(n => this.get(n)).filter(Boolean)
        .filter(w => (w.name !== FANG || this.isVeyzereth) && (!kind || (kind === 'melee' ? w.type === 'melee' : w.type !== 'melee')));
    }
    equip(name) {
      const item = this.get(name);
      if (!item || !this.owns(name)) return { ok:false, reason:name === FANG ? 'exclusive-weapon' : 'not-owned' };
      const slot = item.type === 'melee' ? 'melee' : 'firearm';
      this.state.equipped[slot] = name;
      this.save();
      return { ok:true, slot, item };
    }
    acquire(name, source) {
      const item = this.get(name);
      if (!item) return { ok:false, reason:'unknown-item' };
      if (name === FANG) return { ok:false, reason:'exclusive-weapon' };
      if (this.owns(name)) return { ok:false, reason:'already-owned' };
      if (!['purchase','craft','quest','loot','admin'].includes(source)) return { ok:false, reason:'invalid-source' };
      this.state.owned.push(name);
      this.save();
      return { ok:true, item };
    }
    remove(name) {
      if (!this.owns(name)) return { ok:false, reason:'not-owned' };
      if (this.isBound(name)) return { ok:false, reason:'bound-item' };
      if (Object.values(this.state.equipped).includes(name)) return { ok:false, reason:'equipped' };
      this.state.owned = this.state.owned.filter(n => n !== name);
      this.save();
      return { ok:true };
    }
    next(kind) {
      const items = this.list(kind);
      if (!items.length) return null;
      const slot = kind === 'melee' ? 'melee' : 'firearm';
      const current = this.state.equipped[slot];
      const i = items.findIndex(w => w.name === current);
      return items[(i + 1) % items.length].name;
    }
    addStack(category, itemId, amount = 1) {
      if (!STACK_CATEGORIES.includes(category) || typeof itemId !== 'string' || !itemId.trim()) return { ok:false, reason:'invalid-category-or-id' };
      const n = Math.floor(Number(amount));
      if (!Number.isFinite(n) || n <= 0) return { ok:false, reason:'invalid-amount' };
      const bucket = this.state.stacks[category];
      bucket[itemId] = (bucket[itemId] || 0) + n;
      this.save(); return { ok:true, amount:bucket[itemId] };
    }
    consumeStack(category, itemId, amount = 1) {
      if (!STACK_CATEGORIES.includes(category)) return { ok:false, reason:'invalid-category' };
      const n = Math.floor(Number(amount)), bucket = this.state.stacks[category];
      if (!Number.isFinite(n) || n <= 0 || (bucket[itemId] || 0) < n) return { ok:false, reason:'insufficient-quantity' };
      bucket[itemId] -= n; if (!bucket[itemId]) delete bucket[itemId];
      this.save(); return { ok:true, amount:bucket[itemId] || 0 };
    }
    stackEntries(category) { return STACK_CATEGORIES.includes(category) ? Object.entries(this.state.stacks[category]) : []; }
    addItem(category, item) {
      if (!ITEM_CATEGORIES.includes(category) || !item || typeof item.id !== 'string' || typeof item.name !== 'string') return { ok:false, reason:'invalid-item' };
      if (this.state.items[category].some(x => x.id === item.id)) return { ok:false, reason:'already-owned' };
      this.state.items[category].push({ ...item }); this.save(); return { ok:true };
    }
    removeItem(category, id) {
      if (!ITEM_CATEGORIES.includes(category)) return { ok:false, reason:'invalid-category' };
      const before=this.state.items[category].length;
      this.state.items[category]=this.state.items[category].filter(x=>x.id!==id);
      for (const slot of Object.keys(this.state.worn)) if (this.state.worn[slot] === id) this.state.worn[slot] = null;
      this.save(); return { ok:before!==this.state.items[category].length };
    }
    listItems(category) { return ITEM_CATEGORIES.includes(category) ? this.state.items[category].map(x=>({...x})) : []; }
    equipWearable(itemId, slot) {
      const slots=['helmet','chest','gloves','boots','accessory'];
      if(!slots.includes(slot)) return {ok:false,reason:'invalid-slot'};
      const item=[...this.state.items.armour,...this.state.items.equipment].find(x=>x.id===itemId);
      if(!item) return {ok:false,reason:'not-owned'};
      if(item.slot&&item.slot!==slot) return {ok:false,reason:'wrong-slot'};
      this.state.worn[slot]=itemId;this.save();return {ok:true,item,slot};
    }
    unequipWearable(slot) {
      if(!Object.prototype.hasOwnProperty.call(this.state.worn,slot)) return {ok:false,reason:'invalid-slot'};
      this.state.worn[slot]=null;this.save();return {ok:true};
    }
    countStack(category,itemId) { return STACK_CATEGORIES.includes(category) ? (this.state.stacks[category][itemId]||0) : 0; }
    export() { return JSON.parse(JSON.stringify(this.state)); }
  }
  window.PlayerInventory = PlayerInventory;
})();
