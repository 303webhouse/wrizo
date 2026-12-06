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
  // PARKED (was, Dec 6: the door reads Start Writing / Resume Writing since L57, polish/door-words; the old word "Write" no longer starts the door's text): const WRITE = "[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  const WRITE = "[...document.querySelectorAll('button')].find((b) => /^(start writing|write)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  // every lane: a check that opens Arbor chooses its room and reads back the room the page wears - no hour decides it
  const room = ctx.tone === 'light' ? 'day' : 'night';
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${ctx.tone === 'light' ? 'light' : 'dark'}')`);
  await waitSoft(app, `document.documentElement.getAttribute('data-arbor2-room') === '${room}'`, { label: 'the room', timeout: 10000 });
  const worn = await app.evalJs("document.documentElement.getAttribute('data-arbor2-room')");
  if (worn !== room) throw new Error(`the front door wears ${worn}, not ${room}`);
  // her doors rise after the drawing: press only once the pointer would land on Write itself
  const REACH = `(() => { const b = ${WRITE}; if (!b) return null; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && b.contains(hit) ? { x, y } : null; })()`;
  await waitSoft(app, `!!(${REACH})`, { label: 'the door', timeout: 25000 });
  await sleep(700);
  const door = await app.evalJs(REACH);
  if (!door) throw new Error('Write cannot be reached by a pointer');
  await press(app, door.x, door.y);
  if (!(await waitSoft(app, "!!document.querySelector('[data-theme-chooser] .wz-nomad-braid')", { label: 'the chooser', timeout: 12000 }))) throw new Error('the chooser did not open');
  await app.mouseMove(20, 20);
  await sleep(1200);
  await said(app, 'chooser', ctx, '[data-theme-chooser]');
}

// the theme list in a narrow pop-out (nomad-s5a-live.mjs V4's width): Nomad's short card carries its one-row drawing
async function narrow(app, ctx) {
  await tiles(app, ctx);
  await app.evalJs("document.querySelector('.wz-theme-cards').closest('.wz-cascade-panel').style.setProperty('width','214px','important')");
  await sleep(500);
  await app.evalJs("document.querySelector('.wz-theme-cards .wz-theme-card-nomad')?.scrollIntoView({ block: 'nearest' })");
  await sleep(700);
  await said(app, 'narrow', ctx, '.wz-theme-cards');
}

export default { 'nomad-tiles': tiles, 'nomad-chooser': chooser, 'nomad-narrow': narrow };
