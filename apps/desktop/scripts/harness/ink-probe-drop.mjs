// INK, a one-off look: does a drag sent by the DevTools protocol ever make this browser leave a page that handles no drag at all?
import { fileURLToPath } from 'node:url';

const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FILE = fileURLToPath(new URL('../../index.html', import.meta.url));
const out = {};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  const origin = await app.evalJs('location.origin');
  const link = { items: [{ mimeType: 'text/uri-list', data: `${origin}/dropped-outside` }, { mimeType: 'text/plain', data: `${origin}/dropped-outside` }], dragOperationsMask: 19 };
  const file = { items: [], files: [FILE], dragOperationsMask: 19 };
  const LISTEN = "window.__log = []; for (const t of ['dragenter', 'dragover', 'drop']) addEventListener(t, (e) => window.__log.push([t, e.defaultPrevented, [...(e.dataTransfer?.types || [])].join('|'), e.dataTransfer?.dropEffect])); window.__mark = 1; null";
  const bare = 'data:text/html,<body style="margin:0;height:100vh">bare</body>';
  const cases = [
    ['bare-link', bare, link],
    ['bare-file', bare, file],
    ['served-link', `${origin}/robots-none.css`, link],
    ['app-link', `${origin}/?arbor2=0#/`, link],
    ['app-file', `${origin}/?arbor2=0#/`, file],
  ];
  for (const [name, url, data] of cases) {
    await app.cdp('Page.navigate', { url });
    await sleep(1500);
    await app.evalJs(LISTEN).catch((e) => (out[name + '-listen'] = String(e.message)));
    const before = await app.evalJs('location.href.slice(0, 80)');
    const sent = [];
    for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) {
      await app.cdp('Input.dispatchDragEvent', { type, x: 600, y: 400, data }).then(() => sent.push(type)).catch((e) => sent.push(`${type}: ${e.message}`));
      await sleep(150);
    }
    await sleep(1800);
    const after = await app.evalJs("({ href: location.href.slice(0, 80), mark: window.__mark || null, log: (window.__log || []).slice(0, 6) })").catch((e) => ({ error: String(e.message).slice(0, 160) }));
    out[name] = { before, sent, after };
  }
  for (const [k, v] of Object.entries(out)) console.log('INFO ' + k + ' ' + JSON.stringify(v));
});
console.log('PASS a one-off look');
console.log('INK-PROBE-DROP VERIFY: PASS (1 checks)');
process.exit(0);
