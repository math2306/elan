// Service worker : met en cache l'interface pour un démarrage rapide et hors-ligne.
// Les données (Supabase) ne sont jamais mises en cache ici.
const VERSION = 'elan-v1.0.0';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'app.css', 'app.js', 'config.js', 'db.js', 'store.js', 'ui.js', 'program.js', 'stats.js', 'nutrition.js', 'reminders.js', 'supabase.js', 'training.js', 'foods.js', 'auth.js', 'forms.js', 'home.js', 'sport.js', 'food.js', 'progress.js', 'profile.js', 'widgets.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord pour l'interface (mises à jour immédiates), cache en secours hors-ligne.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    if (list.length) return list[0].focus();
    return self.clients.openWindow('./#/home');
  }));
});
