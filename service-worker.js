const CACHE='cm-deluxe-v1';
const ASSETS=['./','./index.html','./styles.css','./game.js','./manifest.webmanifest','./icons/logo.png',
'./mascots/bunny.png','./mascots/bear.png','./mascots/robot.png',
'./audio/bg_loop.wav','./audio/bg_game.wav','./audio/click.wav','./audio/start.wav','./audio/pause.wav','./audio/restart.wav','./audio/menu.wav','./audio/cheer.wav','./audio/badge.wav'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE&&caches.delete(k))))) });
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))) });