const CACHE_NAME = 'p6-eng-town-v2-3-20261227';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/ui.css',
  './vendor/three.min.js',
  './js/app.js',
  './js/engine/AvatarAndNPCs.js',
  './js/engine/IndoorBuilder.js',
  './js/engine/InputAndNavigation.js',
  './js/engine/OutdoorBuilder.js',
  './js/engine/ResourcePool.js',
  './js/engine/TownEngine.js',
  './js/ui/AudioManager.js',
  './js/ui/EventBus.js',
  './js/ui/GameStore.js',
  './js/ui/HudController.js',
  './js/ui/InterviewMissionModal.js',
  './js/ui/ParentSummaryModal.js',
  './js/ui/SpeechCoach.js',
  './js/ui/TownModals.js',
  './js/ui/WeekPackLoader.js',
  './data/weeks/manifest.json',
  './data/weeks/week_01.json',
  './data/weeks/week_02.json',
  './data/weeks/week_03.json',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirstWithTimeout(request, timeoutMs = 4500) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(request, controller ? { signal: controller.signal } : undefined);
    if (timer) clearTimeout(timer);
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
      return response;
    }
  } catch (e) {
    if (timer) clearTimeout(timer);
  }

  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  if (request.mode === 'navigate') {
    const fallback = (await caches.match('./index.html')) || (await caches.match('./'));
    if (fallback) return fallback;
  }
  return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(networkFirstWithTimeout(request, 4500));
});
