// nomad-s5a-frames.mjs - NOMAD S5a's screens for the frames job (.github/workflows/frames.yml, "screens_file"): Machina's, Arbor's and Nomad's tiles side by side, by day and by night.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=nomad/s5-tile -f themes=machina -f screens=nomad-tiles,nomad-chooser -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/nomad-s5a-frames.mjs
// The job's two tones are the two rooms (light = day, dark = night): the theme list's tiles follow data-room, the first-open chooser's follow the system's light or dark.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const press = async (app, x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(60); await app.mouseUp(x, y); };
const centre = (app, find) => app.evalJs(`(() => { const e = ${find}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const said = async (app, name, ctx, scope) => console.log(name, ctx.tone, JSON.stringify(await app.evalJs(`[...document.querySelectorAll('${scope} .wz-theme-card')].map((c) => [c.querySelector('.wz-theme-wm')?.textContent, c.getAttribute('data-tone'), !!c.querySelector('.wz-nomad-braid')])`)));

async function tiles(app, ctx) {
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'machina'); localStorage.setItem('wrizo-first-run-complete', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); const p = window.wrizoCreateJournalPage({ origin: 'loose', source: 'page', text: 'The coat stayed on the seat.' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-' + p.id, 'drafting'); location.hash = '#/page/' + p.id`);
  await waitSoft(app, "!!document.querySelector('.forward-only-editor')", { label: 'the page' });
  await sleep(1200);
  const door = await centre(app, "document.querySelector('[data-category=\"theme\"]')");
  if (door) await press(app, door.x, door.y);
  await waitSoft(app, "!!document.querySelector('.wz-theme-cards .wz-nomad-braid')", { label: 'the tile', timeout: 10000 });
  await app.evalJs("document.querySelector('.wz-theme-cards .wz-theme-card-nomad')?.scrollIntoView({ block: 'nearest' })");
  await app.mouseMove(1100, 500);
  await sleep(1200);
  await said(app, 'tiles', ctx, '.wz-theme-cards');
}

async function chooser(app, ctx) {
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: ctx.tone === 'light' ? 'light' : 'dark' }] });
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?nomad=1#/');");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await sleep(600);
  // Arbor's own door is drawn by hand: its name is its label, not its text
  const WRITE = "[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  await waitSoft(app, `!!(${WRITE})`, { label: 'the door', timeout: 20000 });
  // every lane: a check that opens Arbor chooses its room and reads back the room the page wears - no hour decides it
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${ctx.tone === 'light' ? 'light' : 'dark'}')`);
  await sleep(1500);
  const door = await centre(app, WRITE);
  console.log('door', ctx.tone, JSON.stringify(await app.evalJs(`(() => { const at = ${JSON.stringify(door)}; const hit = at && document.elementFromPoint(at.x, at.y); return { at, hit: hit && hit.tagName + '.' + hit.className, room: document.documentElement.getAttribute('data-arbor2-room'), writes: [...document.querySelectorAll('button')].filter((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim())).map((b) => [b.className, b.disabled, Math.round(b.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().top)]) }; })()`)));
  if (door) await press(app, door.x, door.y);
  if (!(await waitSoft(app, "!!document.querySelector('[data-theme-chooser] .wz-nomad-braid')", { label: 'the chooser', timeout: 10000 }))) console.log('no chooser', ctx.tone, JSON.stringify(await app.evalJs("({ hash: location.hash, done: localStorage.getItem('wrizo-first-run-complete'), theme: localStorage.getItem('wrizo-theme'), chooser: !!document.querySelector('[data-theme-chooser]'), editor: !!document.querySelector('.forward-only-editor'), splash: !!document.querySelector('.wz-splash') })")));
  await app.mouseMove(20, 20);
  await sleep(1200);
  await said(app, 'chooser', ctx, '[data-theme-chooser]');
}

export default { 'nomad-tiles': tiles, 'nomad-chooser': chooser };
