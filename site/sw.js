/*
 * The planner used to live at the top of this site and left an offline worker here.
 * It now lives in app/ with its own worker, so this one clears the old copy and removes itself.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.delete('daybook-v1').then(() => self.registration.unregister()));
});
