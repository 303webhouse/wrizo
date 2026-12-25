// nomad-s5a-live.mjs - NOMAD S5a ON THE SCREEN (the browserless half is nomad-s5a.mjs). Nomad's tile on a gated device (?nomad=1), in the theme list and in the first-open chooser:
//   V1  in the theme list, under another theme: the drawing is inside Nomad's tile, under its name, with the five glyphs; no other tile has any of it
//   V2  the tile wears the room: Nomad's night ground and ink, and its day ones
//   V3  a real pointer reaches the tile, and a press wears Nomad
//   V4  in a narrow rail pop-out the drawing keeps its own strip under the name
//   V5  the first-open chooser: the drawing under the name, clear of "Start with Nomad"
//   V6  a device that never asked for Nomad has no tile and does not fetch the drawing
// Run: node scripts/harness/nomad-s5a-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const CARD = '.wz-theme-card-nomad';

// what the tile shows: its boxes, its colours, and whether anything of its drawing is on another tile
const READ = (scope) => `(() => {
  const root = document.querySelector(${JSON.stringify(scope)}); const card = root?.querySelector('${CARD}'); if (!card) return null;
  const box = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const art = [...card.querySelectorAll('.wz-nomad-braid, .wz-nomad-plate')].find((s) => getComputedStyle(s).display !== 'none') ?? null, word = card.querySelector('.wz-theme-wm-nomad'), plate = card.querySelector('.wz-theme-plate'), start = card.querySelector('.wz-chooser-start');
  const drawn = art ? [...art.querySelectorAll('.gl, .go, .ch, rect, path')].map((e) => e.getBoundingClientRect()) : [];
  const ink = drawn.length ? { t: Math.round(Math.min(...drawn.map((r) => r.top))), b: Math.round(Math.max(...drawn.map((r) => r.bottom))) } : null;
  return { card: box(card), art: art ? box(art) : null, ink, word: box(word), start: start && getComputedStyle(start).display !== 'none' && getComputedStyle(start).visibility !== 'hidden' ? box(start) : null,
    glyphs: art ? [...art.querySelectorAll('g.gl')].filter((g) => g.getBoundingClientRect().width > 3).length : 0, nearest: art ? Math.round(art.querySelector('g.gl')?.getBoundingClientRect().height ?? 0) : 0, tone: card.getAttribute('data-tone'), pressed: card.getAttribute('aria-pressed'),
    ground: getComputedStyle(plate).backgroundColor, wordInk: getComputedStyle(word).color, route: art?.querySelector('.go') ? getComputedStyle(art.querySelector('.go')).stroke : '', land: !!art?.matches('.wz-nomad-plate'), stars: art?.querySelector('.stars') && getComputedStyle(art.querySelector('.stars')).display !== 'none' ? art.querySelectorAll('.stars circle').length : 0,
    elsewhere: [...document.querySelectorAll('.wz-theme-card:not(${CARD})')].filter((c) => c.querySelector('.wz-nomad-braid, .wz-nomad-plate')).length };
})()`;
// the drawing stands inside its card and wholly under the name (the glyphs and channels as drawn, not just the svg's box)
const placed = (s) => !!s && !!s.art && !!s.ink && s.art.l >= s.card.l - 1 && s.art.r <= s.card.r + 1 && s.art.b <= s.card.b + 1 && s.ink.t >= s.word.b - 2 && s.ink.b <= s.card.b && s.glyphs === 5;

// the new tile: the land fills its card from side to side and stands on its foot, inside it
const laid = (s) => !!s && s.land && !!s.art && s.art.w >= s.card.w - 4 && s.art.l >= s.card.l - 1 && s.art.r <= s.card.r + 1 && s.art.t >= s.card.t - 1 && s.art.b <= s.card.b + 1 && s.glyphs === 0;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const worn = () => ev("document.documentElement.getAttribute('data-theme')");
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(60); await app.mouseUp(x, y); };

  // a page open under a theme, with the theme list open
  const open = async ({ theme = 'machina', room = 'dark', gate = true } = {}) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); history.replaceState(null,'','/?reorg=1${gate ? '&nomad=1' : '&nomad=0'}#/')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`document.documentElement.setAttribute('data-room','${room}'); const p = window.wrizoCreateJournalPage({ origin: 'loose', source: 'page', text: 'The coat stayed on the seat.' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-' + p.id, 'drafting'); location.hash = '#/page/' + p.id`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
    await sleep(1200);
    if ((await worn()) !== theme) throw new Error(`the page wears ${await worn()}, not ${theme}`);
    const door = await ev(`(() => { const b = document.querySelector('[data-category="theme"]'); if (!b) return null; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit === b || b.contains(hit) ? { x, y } : null; })()`);
    if (!door) throw new Error('the theme row cannot be reached by a pointer');
    await press(door.x, door.y);
    if (!(await soft("!!document.querySelector('.wz-theme-cards')"))) throw new Error('the theme list did not open');
    await sleep(900);
  };
  const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String((e && e.message) || e).slice(0, 220)); } };

  await part('V1-V4', async () => {
    await open({ theme: 'machina', room: 'dark' });
    const night = await ev(READ('.wz-theme-cards'));
    // PARKED, NOT DELETED (Fable, Dec 25, 9:37 am: Nomad's tile is the land itself, with no path and no glyph; the old drawing stands behind ?land=0). It stood as
    //> ok('V1 in the theme list the drawing is inside Nomad\'s tile, under its name, with five glyphs, and on no other tile', placed(night) && night.nearest >= 9 && night.elsewhere === 0, JSON.stringify(night));
    ok('V1b [successor] in the theme list Nomad\'s tile is its land, side to side, with six stars by night, and no other tile has any of it', laid(night) && night.stars === 6 && night.elsewhere === 0, JSON.stringify(night));
    await ev("document.documentElement.setAttribute('data-room','light')"); await sleep(700);
    const day = await ev(READ('.wz-theme-cards'));
    // PARKED, NOT DELETED (Fable, Dec 25, 9:37 am: Nomad's tile is the land itself, with no path and no glyph; the old drawing stands behind ?land=0). It stood as
    //> ok('V2 the tile wears the room: Nomad\'s night ground and ink, and its day ones; the route is orange in both',
    //> night?.tone === 'dark' && night.ground === 'rgb(20, 7, 8)' && night.wordInk === 'rgb(240, 233, 214)' && day?.tone === 'light' && day.ground === 'rgb(245, 244, 230)' && day.wordInk === 'rgb(31, 36, 21)'
    //> && night.route === 'rgb(255, 152, 0)' && day.route === night.route && placed(day), JSON.stringify({ night: [night?.tone, night?.ground, night?.wordInk], day: [day?.tone, day?.ground, day?.wordInk], route: day?.route }));
    ok('V2b [successor] the tile wears the room: Nomad\'s night ground and ink with its stars, and its day ones with none',
      night?.tone === 'dark' && night.ground === 'rgb(20, 7, 8)' && night.wordInk === 'rgb(240, 233, 214)' && day?.tone === 'light' && day.ground === 'rgb(245, 244, 230)' && day.wordInk === 'rgb(31, 36, 21)' && laid(day) && day.stars === 0, JSON.stringify({ night, day }));

    // V4 (before the press, which closes nothing but changes the theme): the pop-out narrowed to the rail's smallest room
    await ev("document.querySelector('.wz-theme-cards').closest('.wz-cascade-panel').style.setProperty('width','214px','important')"); await sleep(600);
    const narrow = await ev(READ('.wz-theme-cards'));
    // PARKED, NOT DELETED (Fable, Dec 25, 9:37 am: Nomad's tile is the land itself, with no path and no glyph; the old drawing stands behind ?land=0). It stood as
    //> ok('V4 in a narrow pop-out the drawing keeps its own strip under the name', placed(narrow) && narrow.card.h <= 90, JSON.stringify(narrow));
    ok('V4b [successor] in a narrow pop-out the land fills the short card too', laid(narrow) && narrow.card.h <= 90, JSON.stringify(narrow));
    await ev("document.querySelector('.wz-theme-cards').closest('.wz-cascade-panel').style.removeProperty('width')"); await sleep(600);

    const at = await ev(`(() => { const c = document.querySelector('.wz-theme-cards ${CARD}'); c.scrollIntoView({ block: 'nearest' }); const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.7; const hit = document.elementFromPoint(x, y); return hit && c.contains(hit) ? { x, y } : null; })()`);
    if (at) await press(at.x, at.y);
    await soft("document.documentElement.getAttribute('data-theme') === 'nomad'"); await sleep(900);
    const after = await ev(READ('.wz-theme-cards'));
    ok('V3 a real pointer reaches the tile, and a press wears Nomad', !!at && (await worn()) === 'nomad' && (after === null || after.pressed === 'true'), JSON.stringify({ at, worn: await worn(), pressed: after?.pressed }));
  });

  await part('V5', async () => {
    await app.emulateDpr(1, 1366, 768);
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); history.replaceState(null,'','/?nomad=1#/')");
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 20000);
    await sleep(600);
    // the front door's Write (a real press): the first Write shows the chooser
    // Arbor's own door is drawn by hand: its name is its label, not its text (theme-chooser.mjs)
    // PARKED (was, Dec 6: the door reads Start Writing / Resume Writing since L57, polish/door-words; the old word "Write" no longer starts the door's text): const WRITE = "[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> const WRITE = "[...document.querySelectorAll('button')].find((b) => /^(start writing|write)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    const WRITE = "[...document.querySelectorAll('button')].find((b) => /^(new$|write$)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    // every lane: a check that opens Arbor chooses its room and reads back the room the page wears
    await ev("document.documentElement.setAttribute('data-room','light')");
    await soft("document.documentElement.getAttribute('data-arbor2-room') === 'day'");
    const arbor = await ev("document.documentElement.getAttribute('data-arbor2-room')");
    if (arbor !== 'day') throw new Error(`the front door wears ${arbor}, not day`);
    // her doors rise after the drawing: press only once the pointer would land on Write itself
    const REACH = `(() => { const b = ${WRITE}; if (!b) return null; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && b.contains(hit) ? { x, y } : null; })()`;
    await soft(`!!(${REACH})`, 25000); await sleep(700);
    const door = await ev(REACH);
    if (!door) throw new Error('Write cannot be reached by a pointer');
    await press(door.x, door.y);
    if (!(await soft("!!document.querySelector('[data-theme-chooser]')"))) throw new Error('the chooser did not open');
    await sleep(900);
    const c = await ev(READ('[data-theme-chooser]'));
    // PARKED, NOT DELETED (Fable, Dec 25, 9:37 am: Nomad's tile is the land itself, with no path and no glyph; the old drawing stands behind ?land=0). It stood as
    //> ok('V5 in the first-open chooser the drawing is under the name and clear of the start line, in the day',
    //> placed(c) && c.tone === 'light' && c.ground === 'rgb(245, 244, 230)' && !!c.start && c.ink.b <= c.start.t + 1, JSON.stringify(c));
    ok('V5b [successor] in the first-open chooser the land stands on the start line, not under it, in the day',
      laid(c) && c.tone === 'light' && c.ground === 'rgb(245, 244, 230)' && !!c.start && c.art.b <= c.start.t + 1, JSON.stringify(c));
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  });

  await part('V6', async () => {
    const fetched = () => ev("performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()).filter((n) => /^Plate-/.test(n))");
    await open({ theme: 'machina', gate: true });
    const with_ = await fetched();
    await open({ theme: 'machina', gate: false });
    const without = await fetched();
    const tiles = await ev(`document.querySelectorAll('${CARD}').length`);
    ok('V6 a device that never asked has no tile and does not fetch the drawing (a device that asked does)', with_.length > 0 && without.length === 0 && tiles === 0, JSON.stringify({ with_, without, tiles }));
  });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 6 ? 'NOMAD-S5A-LIVE VERIFY: PASS (6 checks)' : `NOMAD-S5A-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
