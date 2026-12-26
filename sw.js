const VERSION = '0.19.0'; // change this on every update
const CACHE = 'tabletop-' + VERSION;
const FILES = ['./', 'index.html', 'inventory.js', 'engine.js', 'world.js', 'game.js', 'logic.js', 'input.js', 'ai.js', 'aura.js', 'hero.js', 'martial.js', 'guns.js', 'vehicles.js', 'blast.js', 'map.js', 'modes.js', 'settings.js', 'anim.js', 'data.js', 'combat.js', 'sound.js',
  'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only remove this game's old caches, never another app's
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tabletop-') && k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, {ignoreSearch: true}))
    .then(hit => hit || fetch(e.request)));
});
