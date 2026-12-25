// THE WAY BACK (FIX; Fable, Dec 24, Opens With No Signal). Copied over sw.js (the desk's and /m/'s) and deployed, this worker takes the old one's place at her next visit: it empties every cache the app keeps,
// takes itself off the device and reloads its windows (but one holding her words), which then come from the server. It answers nothing from the device (it has no fetch handler). A worker file is asked afresh at every visit (the server says
// no-store and the app registers with updateViaCache: 'none'), so nothing between can hold the old one. It stays harmless while it is up: each start registers it, and it takes itself off again.
// Put it up: copy this file over apps/desktop/public/m/sw.js (and public/sw.js once the desk has one), build, deploy. Take it down the same way, with the real worker back.
// HER WORDS FIRST (Fable's question, Dec 25): a window that answers that it is holding some (the phone's Write, Sketch, or a note not yet sent: mobile/Companion.tsx) is left as it is; the worker and its files
// are gone all the same, so its next load comes from the server. A window that does not answer (an older copy of the app, or a broken one) is reloaded.
const holds = (client) => new Promise((done) => {
  const wire = new MessageChannel();
  const late = setTimeout(() => done(false), 1500);
  wire.port1.onmessage = (e) => { clearTimeout(late); done(e.data === 'holding'); };
  client.postMessage('wrizo-way-back', [wire.port2]);
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
  await self.registration.unregister();
  await Promise.all((await self.clients.matchAll({ type: 'window' })).map(async (client) => {
    if (!(await holds(client))) client.navigate(client.url).catch(() => { /* she is mid-navigation: the next load comes from the server anyway */ });
  }));
})()));
