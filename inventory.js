'use strict';
/*
 * GYLPH / Tabletop Troopers - owned weapon inventory (Stage 1)
 * The catalogue is not the player's inventory. Only owned items can be equipped.
 * Veyzereth's Fang is a unique, character-bound item and cannot be sold/traded.
 */
(() => {
  const STORAGE_KEY = 'gyph-player-inventory-v1';
  const FANG = "Veyzereth's Fang";
  const DEFAULT_STATE = {
    version: 1,
    owned: ['G17', FANG],
    equipped: { firearm: 'G17', melee: FANG },
    bound: [FANG]
  };

  class PlayerInventory {
    constructor(catalogue) {
      this.catalogue = catalogue || [];
      this.state = this.load();
      this.ensureValidState();
    }
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.owned)) return JSON.parse(JSON.stringify(DEFAULT_STATE));
        return {
          version: 1,
          owned: [...new Set(parsed.owned.filter(n => typeof n === 'string'))],
          equipped: { firearm: parsed.equipped?.firearm || 'G17', melee: parsed.equipped?.melee || FANG },
          bound: [...new Set([FANG, ...(Array.isArray(parsed.bound) ? parsed.bound : [])])]
        };
      } catch (_) { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
    }
    save() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); }
      catch (err) { console.warn('Inventory could not be saved:', err); }
    }
    ensureValidState() {
      // Always preserve the starter sidearm and Veyzereth's unique bound weapon.
      for (const n of [ 'G17', FANG ]) if (!this.state.owned.includes(n)) this.state.owned.push(n);
      this.state.bound = [...new Set([FANG, ...this.state.bound])];
      for (const slot of ['firearm', 'melee']) {
        const name = this.state.equipped[slot];
        const item = this.catalogue.find(w => w.name === name);
        if (!item || !this.state.owned.includes(name) || (slot === 'firearm' ? item.type === 'melee' : item.type !== 'melee')) {
          this.state.equipped[slot] = slot === 'firearm' ? 'G17' : FANG;
        }
      }
      this.save();
    }
    owns(name) { return this.state.owned.includes(name); }
    isBound(name) { return this.state.bound.includes(name); }
    get(name) { return this.catalogue.find(w => w.name === name) || null; }
    list(kind) {
      return this.state.owned.map(n => this.get(n)).filter(Boolean)
        .filter(w => !kind || (kind === 'melee' ? w.type === 'melee' : w.type !== 'melee'));
    }
    equip(name) {
      const item = this.get(name);
      if (!item || !this.owns(name)) return { ok:false, reason:'not-owned' };
      const slot = item.type === 'melee' ? 'melee' : 'firearm';
      this.state.equipped[slot] = name;
      this.save();
      return { ok:true, slot, item };
    }
    acquire(name, source) {
      const item = this.get(name);
      if (!item) return { ok:false, reason:'unknown-item' };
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
    export() { return JSON.parse(JSON.stringify(this.state)); }
  }
  window.PlayerInventory = PlayerInventory;
})();
