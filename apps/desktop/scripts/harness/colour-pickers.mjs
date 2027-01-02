// THE COLOUR PICKERS, TIP 1 (Nick's Nov 30 review §7; nov30-frames §3; themes-panel-v1.png; Fable, Dec 1 10:26: the plan accepted with A to C). In Customize, under
// the switches: Arbor's Tab colours, Page and Accent; Flux's Page; Machina's Accent and Page. Three swatches and "+". The first swatch is today's look and saves
// nothing. A Page pick colours the page whatever the Page row says and holds its words at 13.9:1; the first swatch gives the row back. THE REAL APP, signed out,
// 1366x768, a Draft page outside the Journal; every colour is read off the screen (computed styles), never off the store alone.
// Run: node scripts/harness/colour-pickers.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

// the swatches as the Wrizors drew them (themes-panel-v1.png); tabs are the app's own cloths (ruling A: today's three, all olive, all blue)
const THEMES = [
  { id: 'plateau', name: 'Arbor', query: '?arbor2room=day', colours: ['tabs', 'page', 'accent'], page: ['#FBF7EC', '#FFFFFF', '#F3EBD8'], accent: ['#C9D19F', '#E0B66A', '#B9AA8C'], first: { tabs: 'Garden', page: 'Cream', accent: 'Olive' } },
  // SUCCESSOR (Fable, Jan 2, L139C: a setting's name is in Title Case, as every other is). The old line, verbatim:
  //> { id: 'flux', name: 'Flux', query: '', colours: ['page', 'glow'], page: ['#0D1927', '#101418', '#E7F4F1'], first: { page: 'As set above', glow: 'Cyan' } },
  { id: 'flux', name: 'Flux', query: '', colours: ['page', 'glow'], page: ['#0D1927', '#101418', '#E7F4F1'], first: { page: 'As Set Above', glow: 'Cyan' } },
  { id: 'machina', name: 'Machina', query: '', colours: ['accent', 'page'], page: ['#FFFFFF', '#F6F4EE', '#1A1D25'], accent: ['#9DB8CF', '#D9C27A', '#A9B8A0'], first: { accent: 'Steel', page: 'White' } },
];

const PROBE = `(() => {
  const rgb = (c) => { const m = String(c).match(/[\\d.]+/g); if (m) return m.slice(0, 3).map(Number); return null; };
  const hexRgb = (h) => { const x = String(h).trim().replace('#', ''); return /^[0-9a-f]{6}$/i.test(x) ? [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)) : null; };
  const lum = (c) => c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { if (!a || !b) return 0; const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const q = (s) => document.querySelector(s);
  const page = q('.desk-frame-stage .mode-page');
  const ed = q('.desk-frame-stage .forward-only-editor');
  const bg = page ? rgb(getComputedStyle(page).backgroundColor) : null;
  const ink = ed ? rgb(getComputedStyle(ed).color) : null;
  const varOf = (el, name) => el ? hexRgb(getComputedStyle(el).getPropertyValue(name)) : null;
  const rows = [...document.querySelectorAll('[data-tc-colour]')];
  const saved = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}');
  const custom = saved.themeCustom ? Object.fromEntries(Object.entries(saved.themeCustom).filter(([k]) => k !== 'at' && k !== 'fieldAt')) : null;
  const toneRow = [...document.querySelectorAll('.wz-theme-picker-field button')].filter((b) => /^(Light|Dark)$/.test(b.textContent.trim()) && !b.closest('.arbor2-theme-room') && !b.closest('.machina2-theme-room'));
  const strip = q('.wz-reorg-rail') || q('.desk-frame-strip');
  const door = varOf(page, '--accent-door');
  return {
    bg, ink, contrast: ratio(bg, ink), tone: document.documentElement.getAttribute('data-page'),
    door, doorContrast: ratio(door, bg), help: varOf(document.documentElement, '--help'),
    rows: rows.map((r) => r.getAttribute('data-tc-colour')),
    picked: Object.fromEntries(rows.map((r) => [r.getAttribute('data-tc-colour'), [...r.querySelectorAll('button[data-swatch]')].findIndex((b) => b.getAttribute('aria-pressed') === 'true')])),
    counts: Object.fromEntries(rows.map((r) => [r.getAttribute('data-tc-colour'), [r.querySelectorAll('button[data-swatch]').length, r.querySelectorAll('input[type="color"]').length]])),
    dot0: (() => { const b = document.querySelector('[data-tc-colour="page"] button[data-swatch="0"]'); return b ? rgb(getComputedStyle(b).backgroundColor) : null; })(),
    names: Object.fromEntries(rows.map((r) => [r.getAttribute('data-tc-colour'), r.querySelector('.wz-tc-hint')?.textContent ?? null])),
    notes: [...document.querySelectorAll('[data-tc-moved]')].map((e) => e.textContent),
    toneRowOff: toneRow.length ? toneRow.every((b) => b.matches(':disabled')) : null,
    // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
    //> tabs: [...document.querySelectorAll('.arbor2-c2 .wz-drawer-tab')].map((b) => { const s = getComputedStyle(b), l = getComputedStyle(b, '::before'), fill = rgb(l.content !== 'none' && l.position === 'absolute' ? l.backgroundColor : s.backgroundColor); return { bg: rgb(s.backgroundColor), word: ratio(rgb(s.backgroundColor), rgb(s.color)), on: b.getAttribute('data-on') === 'true', fill, fillWord: ratio(fill, rgb(s.webkitTextFillColor || s.color)) }; }),
    tabs: [...document.querySelectorAll('.wz-pgedge .wz-drawer-tab')].map((b) => { const s = getComputedStyle(b), l = getComputedStyle(b, '::before'), fill = rgb(l.content !== 'none' && l.position === 'absolute' ? l.backgroundColor : s.backgroundColor); return { bg: rgb(s.backgroundColor), word: ratio(rgb(s.backgroundColor), rgb(s.color)), on: b.getAttribute('data-on') === 'true', fill, fillWord: ratio(fill, rgb(s.webkitTextFillColor || s.color)) }; }),
    stripBg: strip ? rgb(getComputedStyle(strip).backgroundColor) : null,
    custom,
  };
})()`;
const rgbOf = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
const near = (a, b) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= 2);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
  const DOOR = '.wz-reorg-rail [data-category="theme"]';
  const isOpen = () => ev("!!document.querySelector('.wz-theme-picker:not(.wz-chooser)')");
  const openPanel = async () => { if (!(await isOpen())) await press(DOOR); await sleep(400); if (!(await ev("!!document.querySelector('[data-tc-fold][aria-expanded=\"true\"]')"))) await press('[data-tc-fold]'); return isOpen(); };
  const swatch = (key, i) => press(`[data-tc-colour="${key}"] button[data-swatch="${i}"]`);
  // the browser's own colour picker cannot be driven from outside the page: the value is set on the input and React hears it
  const own = async (key, hex) => { await ev(`(() => { const el = document.querySelector('[data-tc-colour="${key}"] input[type="color"]'); if (!el) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${J(hex.toLowerCase())}); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); await sleep(600); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // shelved: a prose page outside the Journal (a Journal Page opens in Free Write, where the rail is not hers to press)
  for (const t of THEMES) await ev(`window.wrizoCreateJournalPage(${J({ id: `cp-${t.id}`, text: 'The lamp burned low over the harbour.', createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-cp-${t.id}', 'drafting'); window.wrizoFlushNow()`);

  const visit = async (t) => {
    await ev(`localStorage.setItem('wrizo-theme', '${t.id}')`);
    await ev(`history.replaceState(null, '', '/${t.query}#/page/cp-${t.id}')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
    await app.mouseMove(700, 20);
    await sleep(2500);
  };

  for (const t of THEMES) {
    await visit(t);
    const bare = await S();
    ok(`${t.name} (premise): the panel opens with Customize`, await openPanel(), bare.tone);
    const p = await S();
    ok(`${t.name} P1: under the switches, ${t.colours.join(', ')} - each three swatches and "+", the first one chosen and named`, J(p.rows) === J(t.colours) && t.colours.every((k) => J(p.counts[k]) === J([3, 1]) && p.picked[k] === 0 && p.names[k] === t.first[k]), { rows: p.rows, counts: p.counts, picked: p.picked, names: p.names });
    ok(`${t.name} P2: nothing saved by looking, and the page is as it was`, p.custom === null || !(t.id in p.custom) || J(p.custom[t.id]) === '{}', { custom: p.custom, bg: p.bg });

    ok(`${t.name} P3: the first Page swatch is today's own page, the colour on the screen`, near(p.dot0, p.bg), { dot: p.dot0, page: p.bg });
    if (t.id === 'flux') {
      // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the tone is a picture that carries its name). The original, verbatim:
      // const row = async (word) => { await ev(`[...document.querySelectorAll('.wz-theme-picker-field button')].find((b) => b.textContent.trim() === ${J(word)})?.click()`); await sleep(600); return S(); };
      const row = async (word) => { await ev(`[...document.querySelectorAll('.wz-theme-picker-field button')].find((b) => b.getAttribute('aria-label') === ${J(word)})?.click()`); await sleep(600); return S(); };
      const d = await row('Dark');
      ok('Flux P4: with the Page row on Dark the first swatch is Navy, the colour on the screen', d.names.page === 'Navy' && near(d.dot0, d.bg) && d.tone === 'dark', { name: d.names.page, dot: d.dot0, page: d.bg });
      await row('Light');
    }

    for (const i of [1, 2]) {
      await swatch('page', i);
      const s = await S();
      ok(`${t.name} G${i}: Page swatch ${i + 1} - the page is ${t.page[i]}, its words hold 13.9:1, and it is saved`, near(s.bg, rgbOf(t.page[i])) && s.contrast >= 13.9 && s.custom?.[t.id]?.page === t.page[i] && s.picked.page === i, { bg: s.bg, ink: s.ink, contrast: s.contrast, saved: s.custom?.[t.id] });
      const light = rgbOf(t.page[i])[0] > 128;
      ok(`${t.name} G${i}t: the page's tone follows the pick, and the Page row waits`, s.tone === (light ? 'light' : 'dark') && s.toneRowOff !== false, { tone: s.tone, rowOff: s.toneRowOff });
    }
    await visit(t);
    const again = await S();
    ok(`${t.name} R1: after a reload the page keeps the pick`, near(again.bg, rgbOf(t.page[2])) && again.contrast >= 13.9, { bg: again.bg, contrast: again.contrast });
    await openPanel();

    await own('page', '#808080');
    const grey = await S();
    ok(`${t.name} O1: her own mid grey is moved to a shade that holds 13.9:1, and one line says so`, grey.contrast >= 13.9 && !near(grey.bg, [128, 128, 128]) && grey.notes.length === 1 && /^#[0-9A-F]{6}$/.test(grey.custom?.[t.id]?.page || ''), { bg: grey.bg, contrast: grey.contrast, notes: grey.notes, saved: grey.custom?.[t.id] });

    await swatch('page', 0);
    const back = await S();
    ok(`${t.name} G0: the first swatch gives the page back - nothing kept for it, the same colour and tone as before, the row hers`, near(back.bg, bare.bg) && back.tone === bare.tone && back.custom?.[t.id]?.page === undefined && back.toneRowOff !== true, { bg: back.bg, was: bare.bg, tone: back.tone, saved: back.custom?.[t.id], rowOff: back.toneRowOff });

    if (t.accent) {
      const before = await S();
      for (const i of [1, 2]) {
        await swatch('accent', i);
        const a = await S();
        ok(`${t.name} A${i}: Accent swatch ${i + 1} - the door colour on the page changes and still holds 3:1 there; it is saved`, !!a.door && !near(a.door, before.door) && a.doorContrast >= 3 && a.custom?.[t.id]?.accent === t.accent[i], { door: a.door, was: before.door, contrast: a.doorContrast, saved: a.custom?.[t.id] });
      }
      await swatch('accent', 0);
      const a0 = await S();
      ok(`${t.name} A0: the first swatch gives today's accent back`, near(a0.door, before.door) && a0.custom?.[t.id]?.accent === undefined, { door: a0.door, was: before.door });
    }

    if (t.id === 'plateau') {
      const before = await S();
      ok('Arbor (premise): the icons are there, in more than one cloth', before.tabs.length >= 2 && new Set(before.tabs.map((x) => J(x.bg))).size > 1, before.tabs);
      for (const [i, cloth] of [[1, '#56632E'], [2, '#7FA0BC']]) {
        await swatch('tabs', i);
        const s = await S();
        // PARKED (Nick approved the wood, Nov 30: the open tab is brass over her own colour; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
        //  ok(`Arbor T${i}: Tab colours swatch ${i + 1} - every folder tab is ${cloth}, its word readable; it is saved`, s.tabs.length >= 2 && s.tabs.every((x) => near(x.bg, rgbOf(cloth)) && x.word >= 4.5) && s.custom?.plateau?.tabs === cloth, { tabs: s.tabs, saved: s.custom?.plateau });
        const shut = s.tabs.filter((x) => !x.on), open = s.tabs.filter((x) => x.on);
        // PARKED (Nick, Dec 15: the open tab keeps its own colour, not brass). The line, verbatim:
        //  ok(`Arbor T${i}-B: Tab colours swatch ${i + 1} - every shut folder tab is ${cloth} and the open ones stay brass, every word readable; it is saved`, shut.length >= 2 && shut.every((x) => near(x.bg, rgbOf(cloth)) && x.word >= 4.5) && open.length >= 1 && open.every((x) => near(x.fill, [242, 162, 58]) && x.fillWord >= 4.5) && s.custom?.plateau?.tabs === cloth, { tabs: s.tabs, saved: s.custom?.plateau });
        ok(`Arbor T${i}-C: Tab colours swatch ${i + 1} - every icon of both menus, shut or open, is ${cloth}, every word readable; it is saved`, shut.length >= 2 && open.length >= 1 && shut.every((x) => near(x.bg, rgbOf(cloth)) && x.word >= 4.5) && open.every((x) => near(x.fill, rgbOf(cloth)) && x.fillWord >= 4.5) && s.custom?.plateau?.tabs === cloth, { tabs: s.tabs, saved: s.custom?.plateau });
      }
      await swatch('tabs', 0);
      const g = await S();
      ok('Arbor T0: Garden gives the three cloths back', J(g.tabs.map((x) => x.bg)) === J(before.tabs.map((x) => x.bg)) && g.custom?.plateau?.tabs === undefined, g.tabs);
    }

    // Distraction Free is about motion and meters: her colours stay
    await swatch('page', 1);
    await press('[data-tc-df] [role="switch"]');
    const quiet = await S();
    ok(`${t.name} D1: Distraction Free leaves her colours and their rows`, near(quiet.bg, rgbOf(t.page[1])) && await ev("[...document.querySelectorAll('[data-tc-colour] button, [data-tc-colour] input')].every((b) => !b.disabled)"), quiet.bg);
    await press('[data-tc-df] [role="switch"]');
    await swatch('page', 0);
  }

  // one theme's colour is its own
  await visit(THEMES[2]);
  await openPanel();
  await swatch('page', 2);
  await visit(THEMES[0]);
  const other = await S();
  ok('Each theme keeps its own: Machina\'s dark page leaves Arbor\'s page light', other.tone === 'light' && other.contrast >= 13.9 && !near(other.bg, rgbOf('#1A1D25')), { tone: other.tone, bg: other.bg });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nCOLOUR-PICKERS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
