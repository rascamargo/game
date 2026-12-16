const home = new URL(self.registration.scope);
const cachePrefix = `game:${home.pathname}:`;
const cacheName = `${cachePrefix}v12-godot`;
const shell = new URL('index.html', home).href;
const assets = new Set([
  'styles.css',
  'game.js',
  'godot-web.js',
  'engine/rota.js',
  'engine/rota.pck',
  'engine/rota.wasm',
  'engine/rota.audio.worklet.js',
  'engine/rota.audio.position.worklet.js',
  'online.js',
  'roteiro.js',
  'icons/turma.svg',
  'manifest.webmanifest',
].map(path => new URL(path, home).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([shell, ...assets].map(url => new Request(url, { cache: 'reload' })));
    // A nova versão assume depois que todos os arquivos estão disponíveis.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function loadResource(url, request) {
  const cache = await caches.open(cacheName);
  return (await cache.match(url)) || fetch(request);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (assets.has(request.url)) {
    event.respondWith(loadResource(request.url, request));
    return;
  }

  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.origin === home.origin &&
      (url.pathname === home.pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith(loadResource(shell, request));
  }
});
