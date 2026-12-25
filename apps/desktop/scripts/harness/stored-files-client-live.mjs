// THE FILE STORE, HER DEVICE'S HALF, IN A REAL BROWSER (INK): the real canvas that shrinks a picture and the real device box that keeps a file waiting. The server is a stand-in inside the page (as free-write-signed-in.mjs
// does it): /auth/me answers a signed-in writer, and /api/file keeps what it is sent. The rules are checked browserless in stored-files-client-unit.mjs; the server in apps/server/scripts/stored-files-pg.mjs.
//   L1  a 4000 x 3000 picture (a camera's JPEG, within the 10 MB she may add) goes up as 2560 x 1920 and under 2 MB; over 10 MB is refused first (the unit check's rule: the first fixture, a 12 MB PNG, met it here)
//   L2  a JPEG that carries an EXIF block goes up without it (the place a photo was taken does not travel)
//   L3  a GIF goes up byte for byte
//   L4  offline it waits on the device through a reload, shows from the device's copy, and goes when the network is back; then its address is /api/file/<id>
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/stored-files-client-live.mjs
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  window.__files = [];
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) {
      if (localStorage.getItem('test-offline') === '1') throw new TypeError('Failed to fetch');
      const body = init && init.body ? new Uint8Array(await new Response(init.body).arrayBuffer()) : null;
      window.__files.push({ url: u, method: (init && init.method) || 'GET', type: init && init.headers && init.headers['X-File-Type'], bytes: body });
      return json({}, 201);
    }
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;

// helpers run in the page
const PAGE = `
  window.__draw = (w, h, type) => new Promise((res) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, w, h); grad.addColorStop(0, '#123456'); grad.addColorStop(1, '#fedcba'); g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000'; for (let i = 0; i < 400; i++) g.fillRect((i * 97) % w, (i * 61) % h, 12, 12); c.toBlob(res, type, 0.95); });
  window.__sizeOf = async (bytes) => { const b = await createImageBitmap(new Blob([bytes])); return [b.width, b.height]; };
  window.__sent = () => window.__files.filter((f) => f.method === 'PUT');
`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); indexedDB.deleteDatabase('wrizo-files'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFiles === 'object'", { label: 'the file seam', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await ev(PAGE + 'null');

  const l1 = await ev(`(async () => { if (!window.wrizoFiles) return { missing: true }; const big = await __draw(4000, 3000, 'image/jpeg'); const r = await wrizoFiles.addFile(big, 'big.png'); const s = __sent().at(-1);
    return { ok: r.ok, why: r.why, from: big.size, sent: s ? s.bytes.length : null, type: s && s.type, size: s ? await __sizeOf(s.bytes) : null }; })()`);
  ok('L1 a 4000 x 3000 picture goes up as 2560 x 1920, under 2 MB', l1.ok === true && l1.from <= 10 * 1024 * 1024 && l1.sent <= 2 * 1024 * 1024 && String(l1.size) === '2560,1920', l1);

  const l2 = await ev(`(async () => { if (!window.wrizoFiles) return { missing: true }; const plain = new Uint8Array(await (await __draw(640, 480, 'image/jpeg')).arrayBuffer());
    const exif = new TextEncoder().encode('Exif\\0\\0MM-TEST-PLACE-39.7392N-104.9903W'); const seg = [0xff, 0xe1, ((exif.length + 2) >> 8) & 255, (exif.length + 2) & 255];
    const withExif = new Uint8Array([...plain.subarray(0, 2), ...seg, ...exif, ...plain.subarray(2)]);
    const r = await wrizoFiles.addFile(new Blob([withExif], { type: 'image/jpeg' }), 'photo.jpg'); const s = __sent().at(-1); const text = s ? new TextDecoder('latin1').decode(s.bytes) : '';
    return { ok: r.ok, why: r.why, had: new TextDecoder('latin1').decode(withExif).includes('TEST-PLACE'), has: text.includes('TEST-PLACE'), type: s && s.type, size: s ? await __sizeOf(s.bytes) : null }; })()`);
  ok('L2 a JPEG\'s EXIF block (where a photo was taken) does not travel', l2.ok === true && l2.had === true && l2.has === false && l2.type === 'image/jpeg' && String(l2.size) === '640,480', l2);

  const l3 = await ev(`(async () => { if (!window.wrizoFiles) return { missing: true }; const gif = Uint8Array.from(atob('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='), (c) => c.charCodeAt(0));
    const r = await wrizoFiles.addFile(new Blob([gif], { type: 'image/gif' }), 'dot.gif'); const s = __sent().at(-1);
    return { ok: r.ok, same: !!s && s.bytes.length === gif.length && gif.every((v, i) => s.bytes[i] === v) }; })()`);
  ok('L3 a GIF goes up byte for byte', l3.ok === true && l3.same === true, l3);

  const kept = await ev(`(async () => { if (!window.wrizoFiles) return { missing: true }; localStorage.setItem('test-offline', '1'); const r = await wrizoFiles.addFile(await __draw(300, 200, 'image/png'), 'later.png'); localStorage.setItem('test-ref', r.ref || ''); return { ok: r.ok, waiting: r.waiting }; })()`);
  await app.reload();
  await app.waitFor("typeof window.wrizoFiles === 'object'", { label: 'the file seam again', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await ev(PAGE + 'null');
  const l4 = await ev(`(async () => { if (!window.wrizoFiles) return { missing: true }; const ref = localStorage.getItem('test-ref'); const n = await wrizoFiles.waitingFileCount(); const url = await wrizoFiles.fileUrl(ref);
    const shows = await new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = url; });
    localStorage.removeItem('test-offline'); window.dispatchEvent(new Event('online')); await new Promise((r) => setTimeout(r, 1500));
    const after = await wrizoFiles.waitingFileCount(); const s = __sent(); return { n, url: url && url.slice(0, 5), shows, after, sent: s.length, to: s[0] && s[0].url, ref, now: await wrizoFiles.fileUrl(ref) }; })()`);
  ok('L4 offline it waits through a reload, shows from the device\'s copy, goes when the network is back', kept.ok === true && kept.waiting === true && l4.n === 1 && l4.url === 'blob:' && String(l4.shows) === '300,200' && l4.after === 0 && l4.sent === 1 && l4.to === '/api/file/' + String(l4.ref).slice(5), { kept, l4 });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 4;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nSTORED-FILES-CLIENT-LIVE VERIFY: PASS (${checks.length} checks)` : `\nSTORED-FILES-CLIENT-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
