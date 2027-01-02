// FLUX LIVE: THE SUCCESSORS, ON THE FLUX A WRITER GETS (Fable, Nov 23, 6:14 pm: "Successors: build them, ones about her words, saving, typing and getting around first"). The driver now pins ?flux3=0 for the older
// files, so each of their promises below is read again here with no ?flux3 and no ?reorg in the address: the redesign and the reorg, as they are on by default. The row numbers are docs/flux-live-pin-list.md's.
// HER WORDS AND SAVING
//   SL-PREMISE       every page below is the live Flux: theme flux, data-flux3 on the root, the reorg's top bar, no ?flux3 or ?reorg in its address
//   SL-COMPOSE       (row 20, hb1 F3) a second boot's [ COMPOSE ] opens a page with no veil and no gate, and the first words typed there are STORED
//   SL-SAVE-TEXT     words typed in TEXT are stored and are on the page after a reload
//   SL-SAVE-WIRE     words typed in Wire In are stored and are on the page after a reload
// TYPING
//   SL-CARET-LIGHT   (row 46, bug50) the block caret on the light page stands 4.5:1 or better on the DRAWN paper beside it, in the orange family
//   SL-CARET-WIRED   (row 46, bug50) a page saved light, in Wire In: the caret is the solid #FF9800 and stands 4.5:1 or better on the drawn ground
//   MUT-SL-CARET     the caret painted in the paper's colour: the same read goes red (the mutant LANDED)
// GETTING AROUND
//   SL-PLACE         (rows 3, 35) the rail's place reads New Drive for the untouched top drawer (its stored name unchanged), and her own Drive's name for hers
//   SL-LOG-DRIVES    (row 34) from a Log page the DRIVES door opens and lists her Drive
//   SL-TABS-KEYS     (row 15) the Front menu's tabs move by the arrow keys, report their state and take the focus, and the page keeps its rect
//   SL-VIEWS         (row 17) a Circuit offers its views in order: LIVE, SEQUENCE, SPINE, TRACE, STACK;  MUT-SL-VIEWS the order swapped goes red
//   SL-SPLIT-OPEN    (row 26) pressing Open Beside on an Input draws its words beside the page
//   SL-SPLIT-TYPE    (row 27) the reader stays drawn while she types, and her words are stored
//   SL-SPLIT-READ    (row 28) the reader cannot be edited: a press and a key in it change nothing stored;  MUT-SL-SPLIT-READ a reader made editable goes red
//   SL-SPLIT-CLOSE   (row 26) Close takes the reader away and gives the page its rect back
//   SL-DOCK          (row 32) the docked Operator stays drawn while she types
//   SL-POPOUT        (rows 44, 45, the panel's way in and out) signed out, [ LOG IN ] opens the one sign-in dialog with the focus in its first field, and Escape gives the doors back
// HOW IT LOOKS AND READS (the second batch)
//   SL-ORANGE        (row 1, flux-v2 F6) with a rail door open, nothing outside the allowed places paints in Flux's orange;  MUT-SL-ORANGE one more orange element goes red
//   SL-TARGETS       (row 2, flux-v2 F7) every rail door and foot box is at least a 44 px target
//   SL-NO-PNG        (row 7, flux-v2 F12 and F19) neither the front door nor the page draws Arbor's wrizo PNG
//   SL-DOOR          (row 8, flux-v2 F19) [ COMPOSE ]'s words are not brass, and its focus ring is the choice cyan
//   SL-ORDER         (row 12, drawers L5) MARKUP's sections run Typeface, Format, Commands, with no Presets or kind row among them
//   SL-HEADS         (row 25, page-templates X1) MARKUP's first head reads Typeface and TRACKS' head menu offers Presets
//   SL-GRIP          (row 14, drawers L6) an open drawer's tab is the choice cyan, never brass, and differs from the closed tab
//   SL-PROGRESS      (row 16, drawers L9) DOCS' Show the meter reports its state and writes the setting; no Typewriter toggle in TEXT
//   SL-FONTS         (row 41, th2 R2) the chrome's two faces, Rajdhani and Chakra Petch, are really loaded on the front door
//   SL-PAPER         (row 43, polish-arbor-chrome P8) the paper is the same width in Flux, Arbor and Machina at 1366 x 768, each on its own default, and ends at the same foot (MOVED ON PURPOSE, Dec 16: the running sheet ends at the bar, and Arbor's page starts 1 px higher; before, the same height)
// A read of the live build; no clock. Run: node scripts/harness/flux-live-successors.mjs   (from apps/desktop; Actions harness or a box turn)
process.env.WS_REORG = '1';
process.env.WS_FLUX3 = 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
// the app's switch (Dec 5): pressed with a real pointer, and only if it does not already read as wanted; false when no pointer can reach it
async function appSwitch(app, sel, on) {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled || (b.getAttribute('aria-checked') === 'true') === ${on}) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
}

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
const rgb = (s) => (String(s).match(/[0-9.]+/g) || []).slice(0, 3).map(Number);
const hue = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === mn || mx !== r ? null : (60 * (g - b)) / (mx - mn); };
const STORED = (id) => `((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${q(id)}) || {}).text || '')`;
const PAGE_RECT = "(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 100) / 100).join(); })()";
const LIVE = "({ theme: document.documentElement.getAttribute('data-theme'), flux3: document.documentElement.hasAttribute('data-flux3'), top: !!document.querySelector('.reorg-top'), search: location.search })";
const isLive = (l) => !!l && l.theme === 'flux' && l.flux3 && l.top && !/flux3|reorg/.test(l.search);
const CARET = "(() => { const c = document.querySelector('.flux-block-caret'); if (!c) return null; const r = c.getBoundingClientRect(), s = getComputedStyle(c); return { bg: s.backgroundColor, x: r.right, y: r.top, h: r.height }; })()";
const COMMON = (b64) => `new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; const n = new Map(); for (let i = 0; i < d.length; i += 4) { const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; n.set(k, (n.get(k) || 0) + 1); } res([...n.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number)); }; im.onerror = () => res(null); im.src = 'data:image/png;base64,${b64}'; })`;
const VIEWS = "[...document.querySelectorAll('.show-as .show-as-btn, .show-as [data-flux3-stack-tab]')].filter((b, i, a) => a.indexOf(b) === i).map((b) => (b.textContent || '').trim().toUpperCase())";

await withHarness(async (app) => {
  const ev = (s) => app.evalJs(s);
  const soft = async (expr, timeout = 6000, label = expr.slice(0, 60)) => { try { await app.waitFor(expr, { timeout, label }); return true; } catch { return false; } };
  const key = async (k, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await sleep(180); };
  const section = async (names, fn) => { try { await fn(); } catch (e) { for (const n of names) if (!checks.some((c) => c.name.startsWith(n + ' '))) ok(`${n} (the section stopped)`, false, String(e && e.message || e).slice(0, 300)); } };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await soft("!document.querySelector('.wz-splash')", 20000);
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  const seeded = await ev(`(() => {
    const W = window; const at = '2026-04-01T00:00:00.000Z';
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: at, source: 'page', ...extra });
    const top = JSON.parse(localStorage.getItem('writer-studio-drawers')).find((d) => /^top-drawer-/.test(d.id));
    const fiction = W.wrizoCreateDrawer('Fiction');
    const novel = W.wrizoCreateProject('Novel'); W.wrizoSetProjectDrawer(novel.id, fiction.id);
    const inTop = W.wrizoCreateProject('Ledger'); W.wrizoSetProjectDrawer(inTop.id, top.id);
    page('sl-1', 'The harbour was quiet when she arrived.', { origin: 'project', projectId: novel.id, orderIndex: 0 });
    page('sl-2', 'A second chapter.', { origin: 'project', projectId: novel.id, orderIndex: 1 });
    page('sl-w', 'The corridor hums.', { origin: 'project', projectId: novel.id, orderIndex: 2 });
    page('sl-t', 'A page in the top drawer.', { origin: 'project', projectId: inTop.id, orderIndex: 0 });
    page('sl-note', 'Field notes\\nThe rain came late, and the river ran brown for a week.', { origin: 'loose' });
    page('sl-j', 'A log page.', { origin: 'journal' });
    W.wrizoCreateJournalPage({ id: 'sl-b', text: 'A circuit', createdAt: at, origin: null, source: null, pageType: 'board', boxes: [{ id: 'k1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'The mill floods' }] });
    const link = W.wrizoAddPageLink('sl-1', { bEntryId: 'sl-note' });
    W.wrizoFlushNow();
    return { link: !!link, top: top.id, topName: top.name };
  })()`);
  await sleep(500);

  const open = async (id, { tone = 'dark', mode = 'drafting', w = 1366, h = 768, theme = 'flux', ready = "!!document.querySelector('.forward-only-editor')" } = {}) => {
    await ev(`(() => { const p = JSON.parse(localStorage.getItem('wrizo-theme-prefs') || '{}'); p.page = ${q(tone)}; localStorage.setItem('wrizo-theme-prefs', JSON.stringify(p)); localStorage.setItem('wrizo-theme', ${q(theme)}); localStorage.setItem('wrizo-mode-page-${id}', ${q(mode)}); history.replaceState(null, '', ${q(`/#/page/${id}`)}); return true; })()`);
    await app.emulateDpr(1, w, h);
    await app.reload();
    await app.waitFor(ready, { label: `the page ${id}`, timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft(theme === 'flux' ? "document.documentElement.hasAttribute('data-flux3') && !!document.querySelector('.reorg-top')" : "!!document.querySelector('.reorg-top')", 10000);
    await sleep(900);
  };
  const toEnd = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()");
  const typeAndStore = async (id, words) => { await toEnd(); await sleep(200); await app.typeKeys(words); return soft(`${STORED(id)}.includes(${q(words)})`, 9000); };

  // ---- HER WORDS AND SAVING --------------------------------------------------------------------------------------------------------------
  const premises = [];
  await section(['SL-COMPOSE'], async () => {
    await ev(`history.replaceState(null, '', '/#/'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-flux-door=compose]:not([data-wait])')", { label: 'the live COMPOSE door', timeout: 25000 });
    const p = await ev("(() => { const b = document.querySelector('[data-flux-door=compose]').getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()");
    await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y);
    const reached = await soft("/^#\\/page\\//.test(location.hash) && !!document.querySelector('.forward-only-editor')", 10000);
    await sleep(500);
    const gate = await ev("({ veil: document.querySelectorAll(\".hb1-veil[data-veiled='true']\").length, banner: !!document.querySelector('.hb1-gate-banner'), id: location.hash.replace('#/page/', '') })");
    const words = 'Words from the second boot';
    // the address reads /page/new until the first key makes the page, so the stored row is found by her words
    let stored = false;
    if (reached) { await toEnd(); await sleep(200); await app.typeKeys(words); stored = await soft(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').some((e) => (e.text || '').includes(${q(words)}))`, 9000); }
    ok('SL-COMPOSE a second boot\'s [ COMPOSE ] opens a page with no veil and no gate, and the first words typed there are stored', reached && gate.veil === 0 && !gate.banner && stored, { reached, gate, stored });
  });
  for (const [name, id, mode] of [['SL-SAVE-TEXT', 'sl-2', 'drafting'], ['SL-SAVE-WIRE', 'sl-w', 'journal']]) {
    await section([name], async () => {
      await open(id, { mode });
      premises.push(await ev(LIVE));
      const words = ` saved in ${name}`;
      const stored = await typeAndStore(id, words);
      await sleep(400);
      await open(id, { mode });
      const after = await ev("(document.querySelector('.forward-only-editor').innerText || '').replace(/\\s+/g, ' ')");
      ok(`${name} words typed are stored and on the page after a reload`, stored && after.includes(words.trim()), { stored, after: after.slice(-60) });
    });
  }

  // ---- TYPING ----------------------------------------------------------------------------------------------------------------------------
  const readCaret = async () => {
    await toEnd();
    await soft("!!document.querySelector('.flux-block-caret')", 4000);
    await app.mouseMove(8, 8);
    await sleep(700);
    const c = await ev(CARET);
    if (!c) return null;
    const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: c.x + 4, y: c.y, width: 26, height: Math.max(8, c.h), scale: 1 } });
    const ground = await ev(COMMON(shot.data));
    return { ...c, ground, ratio: ground ? ratio(rgb(c.bg), ground) : null, hue: hue(rgb(c.bg)), jacked: await ev("document.documentElement.hasAttribute('data-flux3-jacked')"), page: await ev("document.documentElement.getAttribute('data-page')") };
  };
  const orange = (c) => !!c && c.ratio >= 4.5 && c.hue !== null && c.hue >= 15 && c.hue <= 45;
  await section(['SL-CARET-LIGHT', 'MUT-SL-CARET'], async () => {
    await open('sl-1', { tone: 'light' });
    premises.push(await ev(LIVE));
    const c = await readCaret();
    ok(`SL-CARET-LIGHT the block caret on the light page stands 4.5:1 or better on the drawn paper, in the orange family (printed: ${c && c.ratio}:1, hue ${c && c.hue !== null ? Math.round(c.hue) : null})`, orange(c) && c.page === 'light', c);
    await ev(`(() => { const s = document.createElement('style'); s.id = 'sl-mut'; s.textContent = ":root[data-theme='flux'][data-page='light'] .flux-block-caret{ background:rgb(${c.ground.join(',')}) !important; box-shadow:none !important; }"; document.head.appendChild(s); return true; })()`);
    await sleep(150);
    const m = await readCaret();
    await ev("document.getElementById('sl-mut')?.remove(); null");
    ok('MUT-SL-CARET the caret painted in the paper\'s colour: the read goes red (the mutant LANDED)', !!m && rgb(m.bg).join() === c.ground.join() && !orange(m), m);
  });
  await section(['SL-CARET-WIRED'], async () => {
    await open('sl-1', { tone: 'light', mode: 'journal' });
    const c = await readCaret();
    ok(`SL-CARET-WIRED a page saved light, in Wire In: the caret is the solid #FF9800, 4.5:1 or better on the drawn ground (printed: ${c && c.ratio}:1)`, orange(c) && c.jacked === true && c.bg === 'rgb(255, 152, 0)', c);
  });

  // ---- GETTING AROUND --------------------------------------------------------------------------------------------------------------------
  const whereName = "(document.querySelector('[data-reorg-rail] .wz-reorg-where-name') || {}).textContent || null";
  await section(['SL-PLACE'], async () => {
    await open('sl-t');
    const top = await ev(whereName);
    const storedTop = await ev(`(JSON.parse(localStorage.getItem('writer-studio-drawers')).find((d) => d.id === ${q(seeded.top)}) || {}).name`);
    await open('sl-1');
    const mine = await ev(whereName);
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the first Project's born-with name reads "My Project"): the original, verbatim:
    // ok('SL-PLACE the rail\'s place reads New Drive for the untouched top drawer (its stored name unchanged) and her own Drive\'s name for hers', top === 'New Drive' && storedTop === seeded.topName && mine === 'Fiction', { top, storedTop, seeded: seeded.topName, mine });
    ok('SL-PLACE [successor] the rail\'s place reads My Project for the untouched top drawer (its stored name unchanged) and her own Project\'s name for hers', top === 'My Project' && storedTop === seeded.topName && mine === 'Fiction', { top, storedTop, seeded: seeded.topName, mine });
  });
  await section(['SL-LOG-DRIVES'], async () => {
    await open('sl-j');
    // SUPERSEDED (Nov 30, nov30-review-plan.md section 8: a Journal Page always opens in Free Write): SL-LOG-DRIVES read this Page in Draft straight from the load. It now presses Draft first; the check's line is unchanged.
    await ev("document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await sleep(900);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-projects\"]')?.click(); null");
    await sleep(700);
    const panel = await ev("(() => { const p = document.querySelector('.wz-cascade-panel[data-category=\"reorg-projects\"]:not([data-leaving=\"true\"])'); return p ? (p.textContent || '') : null; })()");
    ok('SL-LOG-DRIVES from a Log page the DRIVES door opens and lists her Drive', !!panel && /Fiction/.test(panel), { panel: panel && panel.slice(0, 120) });
  });
  await section(['SL-TABS-KEYS'], async () => {
    await open('sl-1');
    const before = await ev(PAGE_RECT);
    await ev("document.querySelector('.wz-sliver-grip')?.click(); null");
    await soft("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'", 4000);
    await sleep(500);
    const TAB = "(() => { const on = document.querySelector('.wz-sliver-panel [role=tab][aria-selected=true]'); return { on: on && on.id, focused: document.activeElement === on }; })()";
    const ICONS = "(() => ({ on: document.querySelector('[id^=wz-sliver-tab-][aria-selected=true]')?.id.replace('wz-sliver-tab-', '') ?? null, at: document.activeElement?.id?.replace('wz-sliver-tab-', '') ?? null }))()", walk = [];   // the keyboard among the icons: where it stands, and which menu is open
    const opened = await ev(PAGE_RECT);
    await ev("document.getElementById('wz-sliver-tab-text')?.focus(); null");
    const a = await ev(TAB);
    // SUPERSEDED (VISUAL 1a.3: BUILD's Front menu has an INK tab between TEXT and PARTS, so one arrow now reaches INK), kept verbatim:
    // await key('ArrowRight', 'ArrowRight', 39);
    // const b = await ev(TAB);
    // await key('ArrowLeft', 'ArrowLeft', 37);
    // const c = await ev(TAB);
    // const after = await ev(PAGE_RECT);
    // ok('SL-TABS-KEYS the Front menu\'s tabs move by the arrow keys, report their state and take the focus, and the page keeps its rect', !!a && a.on === 'wz-sliver-tab-text' && b.on === 'wz-sliver-tab-parts' && b.focused && c.on === 'wz-sliver-tab-text' && c.focused && before === after, { a, b, c, before, after });
    await key('ArrowRight', 'ArrowRight', 39);
    const b = await ev(TAB);
    await key('ArrowRight', 'ArrowRight', 39);
    const b2 = await ev(TAB);
    await key('ArrowLeft', 'ArrowLeft', 37);
    const b3 = await ev(TAB);
    await key('ArrowLeft', 'ArrowLeft', 37);
    const c = await ev(TAB);
    const after = await ev(PAGE_RECT);
    const at = (s, id) => !!s && s.on === 'wz-sliver-tab-' + id;
    // SUPERSEDED (Nov 30, nov30-review-plan.md section 3: the Front menu is as wide as the Back, so at 1600 and narrower opening it takes more room from the page's side than before). `before` is read ahead of the menu opening; the tabs are read against the page as it stands with the menu open. The original, verbatim:
    // ok('SL-TABS-KEYS the Front menu\'s tabs (TEXT, INK, PARTS) move by the arrow keys, one at a time, report their state and take the focus, and the page keeps its rect', at(a, 'text') && at(b, 'ink') && b.focused && at(b2, 'parts') && b2.focused && at(b3, 'ink') && b3.focused && at(c, 'text') && c.focused && before === after, { a, b, b2, b3, c, before, after });
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head; with the menu shut an arrow only moves along them (page-edge-dec25 E6)):
    //> ok('SL-TABS-KEYS [successor] the Front menu\'s tabs (TEXT, INK, PARTS) move by the arrow keys, one at a time, report their state and take the focus, and the page keeps the rect it has with the menu open', at(a, 'text') && at(b, 'ink') && b.focused && at(b2, 'parts') && b2.focused && at(b3, 'ink') && b3.focused && at(c, 'text') && c.focused && opened === after, { a, b, b2, b3, c, before, opened, after });
    await ev("document.getElementById('wz-sliver-tab-text')?.focus(); null"); walk.push(await ev(ICONS)); await key('ArrowRight', 'ArrowRight', 39); walk.push(await ev(ICONS)); await key('ArrowRight', 'ArrowRight', 39); walk.push(await ev(ICONS)); await key('ArrowLeft', 'ArrowLeft', 37); walk.push(await ev(ICONS)); const still = await ev(PAGE_RECT);
    ok('SL-TABS-KEYS [successor 2] with the menu open the arrows go along its icons (Text, Ink, Sections) one at a time, the keyboard and the menu together; the page keeps the rect it has with the menu open', walk.map((w) => w.at).join() === 'text,ink,parts,ink' && walk.every((w) => w.on === w.at) && still === opened, { walk, opened, still });
    await ev("document.querySelector('.wz-sliver-grip')?.click(); null");
  });
  await section(['SL-VIEWS', 'MUT-SL-VIEWS'], async () => {
    await open('sl-b', { ready: "!!document.querySelector('.board-canvas .board-box')" });
    //> const WANT = ['LIVE', 'SEQUENCE', 'SPINE', 'TRACE', 'STACK'];
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
    //> const WANT = ['CARDS', 'STORYBOARD', 'MORE'];
    const WANT = ['BOARD', 'STORYBOARD', 'MORE'];
    const v = await ev(VIEWS);
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: one set of words for a Board's views in every look (Fable, Dec 25, 4:00 am), the rarer ones under More):
    //> ok('SL-VIEWS a Circuit offers its views in order: LIVE, SEQUENCE, SPINE, TRACE, STACK', JSON.stringify(v) === JSON.stringify(WANT), v);
    await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400); const under = await ev("[...document.querySelectorAll('[data-board-more-menu] .show-as-btn')].map((b) => (b.textContent || '').trim().toUpperCase())"); await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(300);
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
    //> ok('SL-VIEWS [successor] a Board offers its views as words: CARDS, STORYBOARD, MORE; and under More PLAN, WALK and Flux\'s own STACK, in that order', JSON.stringify(v) === JSON.stringify(WANT) && JSON.stringify(under.filter((x) => /^(PLAN|WALK|STACK)$/.test(x))) === JSON.stringify(['PLAN', 'WALK', 'STACK']), { v, under });
    // SUCCESSOR (FIX, Jan 1: L137 says under each view's name in More what it is for). The old line:
    //> ok('SL-VIEWS [successor] a Board offers its views as words: BOARD, STORYBOARD, MORE; and under More PLAN, WALK and Flux\'s own STACK, in that order', JSON.stringify(v) === JSON.stringify(WANT) && JSON.stringify(under.filter((x) => /^(PLAN|WALK|STACK)$/.test(x))) === JSON.stringify(['PLAN', 'WALK', 'STACK']), { v, under });
    ok('SL-VIEWS [successor] a Board offers its views as words: BOARD, STORYBOARD, MORE; and under More PLAN, WALK and Flux\'s own STACK, in that order', JSON.stringify(v) === JSON.stringify(WANT) && JSON.stringify(under.map((x) => (x.match(/^(PLAN|WALK|STACK)/) || [])[1]).filter(Boolean)) === JSON.stringify(['PLAN', 'WALK', 'STACK']), { v, under });
    await ev("(() => { const a = document.querySelector('.show-as .show-as-btn'); a.parentElement.appendChild(a); return true; })()");
    const m = await ev(VIEWS);
    ok('MUT-SL-VIEWS the first view moved to the end: the read goes red (the mutant LANDED)', JSON.stringify(m) !== JSON.stringify(WANT) && m.length === WANT.length, m);
  });
  await section(['SL-SPLIT-OPEN', 'SL-SPLIT-TYPE', 'SL-SPLIT-READ', 'MUT-SL-SPLIT-READ', 'SL-SPLIT-CLOSE'], async () => {
    await ev("localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); null");   // [successor, section 10] Sources' groups opened before, as she left them
    await open('sl-1', { w: 1920, h: 1080 });
    const rest = await ev(PAGE_RECT);
    await ev("document.querySelector('.wz-tutor-grip')?.click(); null");
    await soft("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'", 4000);
    await sleep(400);
    await ev("document.getElementById('wz-tutor-tab-links')?.click(); null");
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // await soft("!!document.querySelector('[data-back-beside]')", 4000);
    // await ev("document.querySelector('[data-back-beside]')?.click(); null");
    // [successor] her linked page's row is in the "Linked Pages" group, which she has opened (wz.sources.open, as in reorg-backmenu; set before the page opens, above)
    await soft("!!document.querySelector('[data-source-group=linked] [data-back-beside]')", 4000);
    const inGroup = await ev("(() => { const b = document.querySelector('[data-source-group=linked] [data-back-beside]'); b?.click(); return !!b; })()");
    const opened = await soft("document.querySelector('.wz-split-asset')?.getAttribute('data-split-asset') === 'sl-note'", 6000);
    await sleep(500);
    const READER = "(() => { const a = document.querySelector('.wz-split-asset'); if (!a) return null; let o = 1; for (let n = a; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return { words: (a.querySelector('.wz-link-dock-text') || {}).textContent || '', o, editable: !!a.querySelector('[contenteditable=true], textarea, input') }; })()";
    const r0 = await ev(READER);
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // ok('SL-SPLIT-OPEN pressing Open Beside on an Input draws its words beside the page', opened && !!r0 && /The rain came late/.test(r0.words) && r0.o === 1, r0);
    ok('SL-SPLIT-OPEN [sources successor] pressing Open Beside on an Input in the opened Linked Pages group draws its words beside the page', inGroup && opened && !!r0 && /The rain came late/.test(r0.words) && r0.o === 1, { inGroup, r0 });
    await ev("(() => { const p = document.querySelector('.wz-tutor-panel'); if (p && p.getAttribute('data-open') === 'true') document.querySelector('.wz-tutor-grip')?.click(); return true; })()");
    await sleep(500);
    const words = ' typed beside it';
    const stored = await typeAndStore('sl-1', words);
    await sleep(500);
    const r1 = await ev(READER);
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // ok('SL-SPLIT-TYPE the reader stays drawn while she types, and her words are stored', stored && !!r1 && r1.o === 1 && /The rain came late/.test(r1.words), { stored, r1 });
    ok('SL-SPLIT-TYPE [sources successor] the reader stays drawn while she types, and her words are stored', stored && !!r1 && r1.o === 1 && /The rain came late/.test(r1.words), { stored, r1 });
    const noteBefore = await ev(STORED('sl-note'));
    const p = await ev("(() => { const t = document.querySelector('.wz-split-asset .wz-link-dock-text'); const b = t.getBoundingClientRect(); return { x: Math.round(b.left + 40), y: Math.round(b.top + 12) }; })()");
    await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(150);
    const inReader = await ev("!!document.activeElement && !!document.activeElement.closest('.wz-split-asset') && document.activeElement.isContentEditable");
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); if (document.activeElement === e) e.blur(); return true; })()");
    await app.typeKeys('x');
    await sleep(900);
    const noteAfter = await ev(STORED('sl-note'));
    const r2 = await ev(READER);
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // ok('SL-SPLIT-READ the reader cannot be edited: a press and a key in it change nothing stored', !!r2 && !r2.editable && !inReader && noteAfter === noteBefore && r2.words === r1.words, { editable: r2 && r2.editable, inReader, same: noteAfter === noteBefore });
    ok('SL-SPLIT-READ [sources successor] the reader cannot be edited: a press and a key in it change nothing stored', !!r2 && !r2.editable && !inReader && noteAfter === noteBefore && r2.words === r1.words, { editable: r2 && r2.editable, inReader, same: noteAfter === noteBefore });
    await ev("document.querySelector('.wz-split-asset .wz-link-dock-text').setAttribute('contenteditable', 'true'); null");
    const rm = await ev(READER);
    await ev("document.querySelector('.wz-split-asset .wz-link-dock-text').removeAttribute('contenteditable'); null");
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // ok('MUT-SL-SPLIT-READ a reader made editable: the read goes red (the mutant LANDED)', !!rm && rm.editable === true, rm);
    ok('MUT-SL-SPLIT-READ [sources successor] a reader made editable: the read goes red (the mutant LANDED)', !!rm && rm.editable === true, rm);
    await ev("document.querySelector('.wz-split-asset [data-split-close]')?.click(); null");
    const closed = await soft("!document.querySelector('.wz-split-asset')", 4000);
    await sleep(600);
    const back = await ev(PAGE_RECT);
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 10, PRESETS-B: Sources are grouped by kind and each group starts closed; Fable, Nov 30 10:20 pm). The original, verbatim:
    // ok('SL-SPLIT-CLOSE Close takes the reader away and gives the page its rect back', closed && back === rest, { closed, rest, back });
    ok('SL-SPLIT-CLOSE [sources successor] Close takes the reader away and gives the page its rect back', closed && back === rest, { closed, rest, back });
  });
  await section(['SL-DOCK'], async () => {
    await open('sl-2', { w: 1920, h: 1080 });
    await ev("document.querySelector('.wz-tutor-grip')?.click(); null");
    await soft("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'", 4000);
    await sleep(400);
    await ev("document.getElementById('wz-tutor-tab-tutor')?.click(); null");
    await soft("!!document.querySelector('.wz-tutor-dock-btn')", 4000);
    await ev("document.querySelector('.wz-tutor-dock-btn')?.click(); null");
    const docked = await soft("document.querySelector('.wz-tutor-panel')?.getAttribute('data-docked') === 'true'", 4000);
    await typeAndStore('sl-2', ' typed while docked');
    await sleep(1400);
    const o = await ev("(() => { const a = document.querySelector('.wz-tutor-panel'); if (!a) return null; let o = 1; for (let n = a; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return { o, docked: a.getAttribute('data-docked'), writing: document.documentElement.getAttribute('data-wz-writing') }; })()");
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: a menu is not docked any more: it stands open beside the Page and fades while she writes, as everything round her words does):
    //> ok('SL-DOCK the docked Operator stays drawn while she types', docked && !!o && o.o === 1 && o.docked === 'true' && o.writing === 'true', { docked, o });
    const dockBtn = await ev("document.querySelectorAll('.wz-tutor-dock-btn').length"), stood = await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open')"); await app.mouseMove(900, 300); await sleep(120); await app.mouseMove(960, 360); await sleep(1100);
    const again = await ev("(() => { let o = 1; for (let n = document.querySelector('.wz-tutor-panel'); n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; })()");
    ok('SL-DOCK [successor] no dock button: Feedback goes with the rest while she types, still open, and is there again when the pointer moves', dockBtn === 0 && !!o && o.o < 0.05 && o.writing === 'true' && stood === 'true' && again > 0.95, { dockBtn, o, stood, again });
  });
  // ---- HOW IT LOOKS AND READS ------------------------------------------------------------------------------------------------------------
  await section(['SL-ORANGE2', 'MUT-SL-ORANGE', 'SL-TARGETS'], async () => {
    await open('sl-1');
    // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
    // await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null");
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); null");
    await sleep(700);
    // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 5: drop the orange block and the blue underline; one orange line on the left marks what is selected, and a boxed tab turns only its left side). The original, verbatim:
    // const SCAN = `(() => { const O = /rgba?\\(\\s*255,\\s*152,\\s*0/; const bad = []; const allowed = (e) => e.closest('.flux-block-caret, .mode-pfill, .mode-pfill-sparks, [data-uplink], [data-flux-mark], .wz-logo, .wz-mark, .splash-mark, .brand-mark, .flux5-appmark') || e.closest('[aria-current]');
    //   for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if ([cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderLeftColor, cs.outlineColor, cs.boxShadow, cs.fill, cs.stroke].some((v) => v && O.test(v)) && !allowed(e)) bad.push((e.tagName + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ').slice(0, 2).join('.')).slice(0, 60)); }
    //   return [...new Set(bad)].slice(0, 12); })()`;
    // [successor] as before, and one more home: the ORANGE LINE ON THE LEFT of what is selected (its left border, or a shadow thrown only sideways), never anything else of it
    const SCAN = `(() => { const O = /rgba?\\(\\s*255,\\s*152,\\s*0/; const bad = []; const allowed = (e) => e.closest('.flux-block-caret, .mode-pfill, .mode-pfill-sparks, [data-uplink], [data-flux-mark], .wz-logo, .wz-mark, .splash-mark, .brand-mark, .flux5-appmark') || e.closest('[aria-current]');
      const selected = (e) => e.matches(".active, .is-here, [aria-pressed='true'], [aria-checked='true'], [data-on='true']") || !!e.closest('.is-here');
      const leftOnly = (cs) => (!O.test(cs.boxShadow) || /^rgb\\(255, 152, 0\\) -?\\d+px 0px 0px( -?\\d+px)?( inset)?$/.test(cs.boxShadow));
      for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); const other = [cs.color, cs.backgroundColor, cs.borderTopColor, cs.outlineColor, cs.fill, cs.stroke].some((v) => v && O.test(v)); const side = O.test(cs.borderLeftColor) || O.test(cs.boxShadow);
        if ((other || side) && !allowed(e) && !(!other && selected(e) && leftOnly(cs))) bad.push((e.tagName + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ').slice(0, 2).join('.')).slice(0, 60)); }
      return [...new Set(bad)].slice(0, 12); })()`;
    const scan = await ev(SCAN);
    ok('SL-ORANGE2 [successor] with a rail door open, nothing outside the allowed places paints in Flux\'s orange (the selected thing\'s left line is one)', Array.isArray(scan) && scan.length === 0, scan);
    await ev("(() => { const d = document.createElement('div'); d.id = 'sl-orange'; d.style.cssText = 'position:fixed;left:0;top:0;width:4px;height:4px;background:rgb(255,152,0)'; document.body.appendChild(d); return true; })()");
    const m = await ev(SCAN);
    await ev("document.getElementById('sl-orange')?.remove(); null");
    ok('MUT-SL-ORANGE one more orange element: the scan goes red (the mutant LANDED)', Array.isArray(m) && m.some((x) => x.startsWith('DIV.')) && m.length === scan.length + 1, m);
    // SUCCESSOR (FIX; d76c9bf8c (Fable, Dec 30): the rail's boxes give way from 860 px of height, not 700, so at 1366 x 768 the three dots stand 30, as they did on a shorter window before). The old line, verbatim:
    //> const small = await ev("[...document.querySelectorAll('[data-reorg-rail] .wz-reorg-doors .wz-strip-item, [data-reorg-rail] .wz-strip-foot .wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute('data-category'), Math.round(Math.min(r.width, r.height))]; })");
    const small = await ev("[...document.querySelectorAll('[data-reorg-rail] .wz-reorg-doors .wz-strip-item, [data-reorg-rail] .wz-strip-foot .wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute('data-category') || (b.classList.contains('wz-rail-more') ? 'dots' : null), Math.round(Math.min(r.width, r.height))]; })");
    // SUCCESSOR (FIX; d76c9bf8c (Fable, Dec 30): the rail's boxes give way from 860 px of height, not 700, so at 1366 x 768 the three dots stand 30, as they did on a shorter window before). The old line, verbatim:
    //> ok('SL-TARGETS every rail door and foot box is at least a 44 px target', Array.isArray(small) && small.length >= 7 && small.every(([, n]) => n >= 44), small);
    ok('SL-TARGETS every rail door and foot box is at least a 44 px target, but the three dots, 30 on a short window', Array.isArray(small) && small.length >= 7 && small.every(([k, n]) => n >= (k === 'dots' ? 30 : 44)), small);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null");
  });
  await section(['SL-NO-PNG', 'SL-DOOR', 'SL-FONTS'], async () => {
    const PNG = "[...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); return (e.tagName === 'IMG' && /wrizo/i.test(e.currentSrc || e.src || '')) || /wrizo[^)]*\\.png/i.test(s.backgroundImage + s.maskImage); }).length";
    const onPage = await ev(PNG);
    await ev("history.replaceState(null, '', '/#/'); null");
    await app.reload();
    const live = await soft("!!document.querySelector('[data-flux-door=compose]:not([data-wait])')", 25000);
    await sleep(500);
    const onDoor = await ev(PNG);
    ok('SL-NO-PNG neither the front door nor the page draws Arbor\'s wrizo PNG', live && onPage === 0 && onDoor === 0, { live, onPage, onDoor });
    // PARKED, NOT DELETED (FIX, Dec 5; the Flux v6 ending (Fable, Dec 5, 3:07 pm): the doors have no box, so there is no focus ring; the hover colour is on Tab focus only). The old lines, verbatim, then the successor.
    //>    const door = await ev("(() => { const d = document.querySelector('[data-flux-door=compose]'); if (!d) return null; d.focus(); const c = d.querySelector('.cmd'), r = d.querySelector('.ring'); return { text: getComputedStyle(c).fill, ring: r.getAttribute('stroke'), focused: document.activeElement === d }; })()");
    //>    await sleep(250);
    //>    const ringOn = await ev("(() => { const r = document.querySelector('[data-flux-door=compose] .ring'); return r ? Number(getComputedStyle(r).opacity) : null; })()");
    //>    ok('SL-DOOR [ COMPOSE ]\'s words are not brass, and its focus ring is the choice cyan', !!door && door.focused && !/255,\s*152,\s*0/.test(door.text) && /^#00C2FF$/i.test(door.ring) && ringOn > 0, { door, ringOn });
    const door = await ev("(() => { const d = document.querySelector('[data-flux-door=compose]'); if (!d) return null; d.focus(); return { text: getComputedStyle(d.querySelector('.cmd')).fill, focused: document.activeElement === d }; })()");
    await app.key('Tab');
    await sleep(250);
    const tabbed = await ev("(() => { const d = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-flux-door=compose]'); return d ? { fill: getComputedStyle(d.querySelector('.cmd')).fill, ring: !!d.querySelector('.ring') } : null; })()");
    ok('SL-DOOR [successor] [ COMPOSE ]\'s words are not brass, and Tab\'s focus on it is the choice cyan, with no ring', !!door && door.focused && !/255,\s*152,\s*0/.test(door.text) && !!tabbed && tabbed.fill === 'rgb(0, 194, 255)' && !tabbed.ring, { door, tabbed });
    await ev('document.fonts.ready.then(() => true)');
    const fonts = await ev("({ rajdhani: document.fonts.check(\"700 12px 'Rajdhani'\"), chakra: document.fonts.check(\"600 12px 'Chakra Petch'\") })");
    ok('SL-FONTS the chrome\'s two faces, Rajdhani and Chakra Petch, are really loaded on the front door', fonts.rajdhani && fonts.chakra, fonts);
  });
  await section(['SL-ORDER', 'SL-HEADS', 'SL-GRIP'], async () => {
    await open('sl-1');
    const closed = await ev("(() => { const g = document.querySelector('.wz-sliver-grip'); return g ? getComputedStyle(g).color : null; })()");
    await ev("document.querySelector('.wz-sliver-grip')?.click(); null");
    await soft("document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'", 4000);
    await sleep(500);
    const openColour = await ev("(() => { const g = document.querySelector('.wz-sliver-grip'); return g ? getComputedStyle(g).color : null; })()");
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head; the handle is the menu's × while it is open):
    //> ok('SL-GRIP an open drawer\'s tab is the choice cyan, never brass, and differs from the closed tab', openColour === 'rgb(0, 194, 255)' && closed !== openColour, { closed, openColour });
    const cloth = await ev("['text', 'parts'].map((k) => getComputedStyle(document.getElementById('wz-sliver-tab-' + k)).backgroundColor)");
    ok('SL-GRIP [successor] the open menu\'s icon stands on the choice cyan, the others on nothing of their own, and none on brass', cloth[0] === 'rgb(0, 194, 255)' && /, 0\)$/.test(cloth[1]), { closed, openColour, cloth });
    // SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone; it draws no Commands section, its acts are icons under the folds). The lines as they stood, verbatim:
    //>    const order = await ev("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-body > .wz-sliver-section')].map((s) => [...s.classList].find((c) => /^wz-sliver-(type|actions|templates|page-kind)$/.test(c)) || (s.querySelector('.wz-sliver-fieldset, .wz-sliver-format--letters') ? 'format' : 'other')).filter((x) => x !== 'other')");
    //>    ok('SL-ORDER MARKUP\'s sections run Typeface, Format, Commands, with no Presets or kind row among them', JSON.stringify(order) === JSON.stringify(['wz-sliver-type', 'format', 'wz-sliver-actions']), order);
    // PARKED (EXPORT, Dec 25: MARKUP is the Text menu (menu-review brief, piece B): the row of Aa's, the format row, the typeface line, no heads). As the lines stood, verbatim:
    //   const order = await ev("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-body .wz-sliver-type, .wz-sliver-panel .wz-sliver-body [data-v2-lit], .wz-sliver-panel .wz-sliver-body .wz-sliver-actions, .wz-sliver-panel .wz-sliver-body .wz-sliver-templates, .wz-sliver-panel .wz-sliver-body .wz-sliver-page-kind')].map((e) => e.hasAttribute('data-v2-lit') ? 'format' : [...e.classList].find((c) => /^wz-sliver-(type|actions|templates|page-kind)$/.test(c)))");
    //   ok('SL-ORDER [successor] MARKUP runs Typeface, then Format, with no Commands section and no Presets or kind row among them', JSON.stringify(order) === JSON.stringify(['wz-sliver-type', 'format']), order);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const order = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-text-menu] [data-aa-row], .wz-sliver-panel [data-text-menu] [data-eight], .wz-sliver-panel [data-text-menu] [data-font-line], .wz-sliver-panel .wz-sliver-actions, .wz-sliver-panel .wz-sliver-templates, .wz-sliver-panel .wz-sliver-page-kind')].map((e) => e.hasAttribute('data-aa-row') ? 'styles' : e.hasAttribute('data-eight') ? 'format' : e.hasAttribute('data-font-line') ? 'typeface' : 'other')");
    //> ok('SL-ORDER [successor 2] MARKUP runs the styles, the format row, then the typeface, with no Commands section and no Presets or kind row among them', JSON.stringify(order) === JSON.stringify(['styles', 'format', 'typeface']), order);
    const order = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-text-menu] [data-font-line], .wz-sliver-panel [data-text-menu] [data-row], .wz-sliver-panel [data-text-menu] [data-tm-headings], .wz-sliver-panel .wz-sliver-actions, .wz-sliver-panel .wz-sliver-templates, .wz-sliver-panel .wz-sliver-page-kind')].map((e) => e.hasAttribute('data-tm-headings') ? 'styles' : e.hasAttribute('data-row') ? 'format' : e.hasAttribute('data-font-line') ? 'typeface' : 'other')");
    ok('SL-ORDER [successor 3] MARKUP runs the typeface, the three format rows, then the styles under Headings, with no Commands section and no Presets or kind row among them', JSON.stringify(order) === JSON.stringify(['typeface', 'format', 'format', 'format', 'styles']), order);
    // PARKED (EXPORT, Dec 25: MARKUP is the Text menu (menu-review brief, piece B): the row of Aa's, the format row, the typeface line, no heads). As the lines stood, verbatim:
    //   const head = await ev("(document.querySelector('.wz-sliver-panel .wz-sliver-type .wz-sliver-h') || {}).textContent || null");
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const head = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-text-menu] .wz-sliver-h')].filter((e) => e.getClientRects().length).length");
    const head = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-text-menu] .wz-sliver-h')].filter((e) => e.getClientRects().length).map((e) => (e.textContent || '').trim())");
    await ev("document.getElementById('wz-sliver-tab-parts')?.click(); null");
    await sleep(400);
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> await ev("document.querySelector('.wz-sliver-panel [data-doc-kind]')?.click(); null");
    await ev("document.querySelector('.wz-sliver-panel [data-doc-menu-item=special]')?.click(); null");
    await sleep(300);
    await ev("document.querySelector('.wz-sliver-panel [data-doc-kind]')?.click(); null");
    await sleep(350);
    const menu = await ev("(document.querySelector('.wz-sliver-panel .reorg-dockind-menu, .wz-sliver-panel [data-doc-menu]') || {}).textContent || null");
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the kind box is gone; TRACKS' Presets is a button whose list opens at once, so the list's own words no longer say "Presets"). As it stood: ok('SL-HEADS MARKUP\'s first head reads Typeface and TRACKS\' head menu offers Presets', head === 'Typeface' && /Presets/.test(menu || ''), { head, menu: menu && menu.slice(0, 80) });
    const door = await ev("(() => ({ word: (document.querySelector('.wz-sliver-panel [data-doc-kind]')?.textContent || '').trim(), list: !!document.querySelector('.wz-sliver-panel [data-doc-sub=presets]') }))()");
    // PARKED (EXPORT, Dec 25: MARKUP is the Text menu (menu-review brief, piece B): the row of Aa's, the format row, the typeface line, no heads). As the lines stood, verbatim:
    //   ok('SL-HEADS MARKUP\'s first head reads Typeface and TRACKS\' head has a Presets button that opens its list', head === 'Typeface' && door.word === 'Presets' && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    //   ok('SL-HEADS [successor] MARKUP draws no head, and TRACKS\' head has a Presets button that opens its list', head === 0 && door.word === 'Presets' && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
    //> ok('SL-HEADS MARKUP\'s first head reads Typeface and TRACKS\' head has a Presets button that opens its list', head === 'Typeface' && door.word === 'Presets' && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    // PARKED (EXPORT, Dec 25: both of the above at once: MARKUP draws no head, TRACKS has one +). As PRESETS-B's successor stood:
    //   ok('SL-HEADS [successor] MARKUP\'s first head reads Typeface and TRACKS\' one + holds From a Preset, which opens its list', head === 'Typeface' && /^From a Preset/.test(door.word) && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('SL-HEADS [successor 2] MARKUP draws no head, and TRACKS\' one + holds From a Preset, which opens its list', head === 0 && /^From a Preset/.test(door.word) && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
    //> ok('SL-HEADS [successor 3] MARKUP draws one head, Headings, and TRACKS\' one + holds From a Preset, which opens its list', JSON.stringify(head) === JSON.stringify(['Headings']) && /^From a Preset/.test(door.word) && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('SL-HEADS [successor 4] MARKUP draws no small head, and TRACKS\' one + holds From a Preset, which opens its list', JSON.stringify(head) === JSON.stringify([]) && /^From a Preset/.test(door.word) && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    ok('SL-HEADS [successor 4] MARKUP draws no small head, and TRACKS\' one + holds From a Preset, which opens its list', JSON.stringify(head) === JSON.stringify([]) && /^From Preset/.test(door.word) && door.list, { head, door, menu: menu && menu.slice(0, 80) });
    await ev("document.querySelector('.wz-sliver-grip')?.click(); null");
  });
  await section(['SL-PROGRESS'], async () => {
    await open('sl-1');
    const tw = await ev("[...document.querySelectorAll('.typewriter-toggle')].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0; }).length");
    // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The three lines as they stood, verbatim; live successor below:
    // await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null");
    // await sleep(600);
    // if (!(await ev("!!document.querySelector('[data-reorg-default=\"progress\"]')"))) { await ev("document.querySelector('.wz-cascade-panel [data-session-fold]')?.click(); null"); await sleep(350); }
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); null");
    await sleep(600);
    if (!(await ev("!!document.querySelector('[data-reorg-default=\"progress\"]')"))) { await ev("document.querySelector('.wz-cascade-panel [data-defaults-fold]')?.click(); null"); await sleep(350); }
    // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//    const READ = "(() => { const on = document.querySelector('[data-reorg-default=\"progress\"] [data-toggle=on]'), off = document.querySelector('[data-reorg-default=\"progress\"] [data-toggle=off]'); return on && off ? { on: on.getAttribute('aria-pressed'), off: off.getAttribute('aria-pressed'), stored: (JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}')).instrumentsOn } : null; })()";
    const READ = "(() => { const s = document.querySelector('[data-reorg-default=\"progress\"] [role=switch]'); return s ? { on: s.getAttribute('aria-checked'), off: String(s.getAttribute('aria-checked') !== 'true'), stored: (JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}')).instrumentsOn } : null; })()";
    const start = await ev(READ);
    // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//    await ev("document.querySelector('[data-reorg-default=\"progress\"] [data-toggle=off]')?.click(); null");
    await appSwitch(app, '[data-reorg-default="progress"] [role="switch"]', false);
    await sleep(500);
    const off = await ev(READ);
    // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//    await ev("document.querySelector('[data-reorg-default=\"progress\"] [data-toggle=on]')?.click(); null");
    await appSwitch(app, '[data-reorg-default="progress"] [role="switch"]', true);
    await sleep(500);
    const on = await ev(READ);
    ok('SL-PROGRESS DOCS\' Show the meter reports its state and writes the setting; no Typewriter toggle in TEXT', tw === 0 && !!off && off.off === 'true' && off.on === 'false' && off.stored === false && !!on && on.on === 'true' && on.off === 'false' && on.stored === true, { tw, start, off, on });
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null");
  });
  await section(['SL-PAPER'], async () => {
    const sizes = {};
    for (const theme of ['flux', 'plateau', 'machina']) {
      await open('sl-2', { theme });
      sizes[theme] = await ev("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return { w: r.width, h: r.height, foot: r.bottom }; })()");
    }
    const near = (a, b) => Math.abs(a - b) <= 0.6;
    // MOVED ON PURPOSE (Nick, Dec 16: the running sheet). As it stood, verbatim:
    //   ok('SL-PAPER the paper is the same size in Flux, Arbor and Machina at 1366 x 768, each on its own default', near(sizes.flux.w, sizes.plateau.w) && near(sizes.flux.h, sizes.plateau.h) && near(sizes.flux.w, sizes.machina.w) && near(sizes.flux.h, sizes.machina.h), sizes);
    ok('SL-PAPER the paper is the same width in Flux, Arbor and Machina at 1366 x 768, each on its own default, and ends at the same foot', near(sizes.flux.w, sizes.plateau.w) && near(sizes.flux.foot, sizes.plateau.foot) && near(sizes.flux.w, sizes.machina.w) && near(sizes.flux.foot, sizes.machina.foot), sizes);
    await ev("localStorage.setItem('wrizo-theme', 'flux'); null");
  });
  await section(['SL-POPOUT'], async () => {
    process.env.WS_ANON = '1';
    // TRUST piece D (Dec 5): this section is a device that never signed in. A device that signed in earlier and then finds no session is LOCKED on the sign-in form (its session ended; nothing is removed),
    // so the earlier sections' marks (who held the device, when it last synced) are forgotten first. Not run by the lines above; added.
    await ev("localStorage.removeItem('wz.owner'); localStorage.removeItem('writer-studio-last-sync'); null");
    await ev("history.replaceState(null, '', '/#/'); null");
    await app.reload();
    const live = await soft("!!document.querySelector('[data-flux-door=login]:not([data-wait])')", 25000);
    const p = live ? await ev("(() => { const b = document.querySelector('[data-flux-door=login]').getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()") : null;
    if (p) { await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); }
    const opened = await soft("!!document.querySelector('.wz-popout[data-popout=signin]')", 5000);
    await sleep(500);
    const panel = await ev("(() => { const a = document.querySelector('.wz-popout'); return a ? { dialogs: document.querySelectorAll('.wz-popout').length, modal: a.getAttribute('role') === 'dialog' && a.getAttribute('aria-modal') === 'true', first: document.activeElement === a.querySelector('input.wz-field') } : null; })()");
    await key('Escape', 'Escape', 27);
    const back = await soft("!document.querySelector('.wz-popout') && !!document.querySelector('[data-flux-door=compose]')", 5000);
    process.env.WS_ANON = '0';
    ok('SL-POPOUT signed out, [ LOG IN ] opens the one sign-in dialog with the focus in its first field, and Escape gives the doors back', opened && !!panel && panel.dialogs === 1 && panel.modal && panel.first && back, { live, opened, panel, back });
  });
  ok('SL-PREMISE every page read here is the live Flux: the redesign and the reorg by default, no ?flux3 or ?reorg in the address', premises.length === 3 && premises.every(isLive) && seeded.link === true, { premises, link: seeded.link });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1200)}`);
const EXPECTED = 30;   // 19 + the second batch's ten and MUT-SL-ORANGE
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nFLUX-LIVE-SUCCESSORS VERIFY: PASS (${checks.length} checks)`
  : `\nFLUX-LIVE-SUCCESSORS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
