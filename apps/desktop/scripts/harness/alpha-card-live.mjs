// THE ALPHA CARD, IN THE BROWSER (TRUST Q5; Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm). Real presses; the live defaults in Arbor, Flux and Machina at 1366 x 768. The page's own fetch is stood in for /api/alpha*,
// so NOTHING IS SENT ANYWHERE, and every request is kept and read. The server's own rules are proven by apps/server/scripts/harness/alpha-record.mjs; the store's by alpha-record-unit.mjs.
//   C1  CONTROL: a writer who is not invited sees no card and no switch in Settings
//   A1  invited and not yet asked: the card stands on her page, with the accepted words, "Yes, help", "No thanks" and a Privacy notice link that opens a new tab
//   A2  it does not move the page (same rect with and without it) and stands inside the window
//   A3  it takes no focus: the caret stays in her page and what she types lands there
//   A4  it is not on the front door
//   A5  it waits while she free-writes
//   A6  "No thanks", pressed with the mouse: one {yes:false}, the card goes, her focus stays; doors opened afterwards are not sent
//   A7  Settings then holds the switch, off; one press sends {yes:true} and turns it on
//   A8  with it on, a rail door and a New door are sent, by name, when the page is left; closing them adds nothing
//   A9  the switch off: {yes:false}, and what had been counted but not sent is dropped
//   A10 "Yes, help" on the card: one {yes:true}, the card goes
//   A11 when the server does not take her answer, the card stays and says so
//   A12 at 1366 the card covers neither her page nor a button
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/alpha-card-live.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const ASK = 'Help us learn how Wrizo is used? You are one of the invited writers. If you say yes, Wrizo notes which doors you open, and on which days, so we can see what helps and what gets in the way. It never notes what you write or the names of anything you make. You can turn this off in Settings at any time, and that deletes what we have. When the Alpha ends, all of it is deleted.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

// the stand-in for the server's three Alpha routes: it keeps what was posted
const STUB = `(() => {
  window.__alpha = { server: { invited: false, asked: false, on: false }, posts: [], gets: 0, fail: false };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u);
    if (!url.startsWith('/api/alpha')) return real(u, o);
    const A = window.__alpha;
    const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json' } });
    if (url === '/api/alpha') { A.gets += 1; return json(A.server); }
    const body = JSON.parse(o.body);
    A.posts.push({ url, body });
    if (url === '/api/alpha/consent') { if (A.fail) return json({ error: 'x' }, 500); A.server = { invited: true, asked: true, on: body.yes }; return json(A.server); }
    return new Response(null, { status: 204 });
  };
})()`;

/** A new signed-in writer, as the server would answer for her. */
const writer = async (app, id, server) => {
  await run(app, `window.__alpha.server = ${J(server)}; window.__alpha.fail = false; window.wrizoAlpha?.signIn(${J(id)}); return true;`);
  await sleep(500);
};
const posts = (app) => read(app, 'window.__alpha.posts.slice()');
const clearPosts = (app) => read(app, '(window.__alpha.posts.length = 0)');
const card = (app) => read(app, `(() => { const c = document.querySelector('[data-alpha-card]'); if (!c) return null; const r = c.getBoundingClientRect(); const a = c.querySelector('a');
  return { words: c.querySelector('p')?.textContent ?? null, yes: c.querySelector('[data-alpha-yes]')?.textContent ?? null, no: c.querySelector('[data-alpha-no]')?.textContent ?? null,
    link: a ? [a.textContent, a.getAttribute('href'), a.getAttribute('target')] : null, alert: c.querySelector('[role="alert"]')?.textContent ?? null,
    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], inWindow: r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight && r.width > 0 && r.height > 0 }; })()`);
const pageRect = (app) => read(app, `(() => { const p = document.querySelector('.desk-frame-stage .mode-page') || document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()`);
const EDITOR = `document.querySelector('.mode-page .forward-only-editor') || document.querySelector('.forward-only-editor') || document.querySelector('.mode-page textarea')`;
const focusEditor = (app) => run(app, `const e = ${EDITOR}; if (!e) return false; e.focus(); window.__ed = e; return true;`);
const inEditor = (app) => read(app, `!!window.__ed && (document.activeElement === window.__ed || window.__ed.contains(document.activeElement))`);
const editorText = (app) => read(app, `(window.__ed ? (window.__ed.value ?? window.__ed.textContent) : '')`);
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
const mousePress = async (app, sel) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(500);
  return true;
};
const RAIL = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const shareSwitch = (app) => read(app, `document.querySelector('[data-share-doors]')?.getAttribute('aria-checked') ?? null`);
const leave = async (app) => { await run(app, "window.dispatchEvent(new Event('pagehide')); return true;"); await sleep(300); };
const sentDoors = async (app) => (await posts(app)).filter((p) => p.url === '/api/alpha/events').flatMap((p) => p.body.doors);
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1200); };
const newPage = (app, id) => run(app, `window.wrizoCreateJournalPage({ id: ${J(id)}, text: 'The train was late.', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return true;`);
const openPage = async (app, id) => {
  await go(app, `#/page/${id}`);
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')", { label: `the page ${id}`, timeout: 20000 });
};

async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB);
  await run(app, `window.wrizoTheme?.set(${J(theme)}); return true;`);
  await newPage(app, 'al-a');
  await openPage(app, 'al-a');
  await click(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(900);

  // C1
  await writer(app, 'h0', { invited: false, asked: false, on: false });
  const c0 = await card(app);
  await click(app, RAIL('settings'));
  await sleep(600);
  const s0 = await shareSwitch(app);
  const panelUp = await read(app, "!!document.querySelector('.wz-cascade-switch[data-no-ai]')");
  await click(app, RAIL('settings'));
  await sleep(500);
  ok('C1: a writer who is not invited sees no card, and Settings holds no switch for it' + tag, c0 === null && panelUp && s0 === null, { c0, panelUp, s0 });

  // A1..A3
  const had = await focusEditor(app);
  const before = await pageRect(app);
  await writer(app, 'h1', { invited: true, asked: false, on: false });
  const c1 = await card(app);
  const after = await pageRect(app);
  ok('A1: invited and not yet asked, the card stands on her page with the accepted words, "Yes, help", "No thanks" and a Privacy notice link to a new tab' + tag,
    !!c1 && c1.words === ASK && c1.yes === 'Yes, help' && c1.no === 'No thanks' && !!c1.link && c1.link[1] === '#/privacy' && c1.link[2] === '_blank', c1);
  ok('A2: the page does not move when the card appears, and the card is inside the window' + tag, !!c1 && c1.inWindow && !!before && J(before) === J(after), { before, after, card: c1?.rect });
  const covers = await read(app, `(() => { const c = document.querySelector('[data-alpha-card]'); if (!c) return null; const a = c.getBoundingClientRect();
    const meets = (r) => r.width > 0 && r.height > 0 && r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 1 && r.bottom > a.top + 1;
    const seen = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.pointerEvents === 'none' || Number(s.opacity) === 0) return false; for (let n = e; n; n = n.parentElement) if (Number(getComputedStyle(n).opacity) === 0) return false; return true; };
    const page = document.querySelector('.desk-frame-stage .mode-page')?.getBoundingClientRect();
    const buttons = [...document.querySelectorAll('button, a[href], input, [role="button"], [role="tab"]')].filter((e) => !c.contains(e) && meets(e.getBoundingClientRect()) && seen(e))
      .map((e) => (e.getAttribute('aria-label') || e.textContent.trim() || e.className).toString().slice(0, 40));
    const r = (x) => x ? [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)] : null;
    return { card: r(a), page: r(page), onPage: !!page && meets(page), buttons }; })()`);
  ok('A12: at 1366 the card covers neither her page nor a button' + tag, !!covers && !!covers.page && !covers.onPage && covers.buttons.length === 0, covers);
  console.log(`info card${tag} ${J(covers)}`);
  const stillIn = await inEditor(app);
  await app.typeKeys(' Still typing.');
  await sleep(300);
  const typed = await editorText(app);
  ok('A3: the card takes no focus: the caret stays in her page and what she types lands there' + tag, had && !!c1 && stillIn && String(typed).includes('Still typing.'), { had, stillIn, typed: String(typed).slice(-60) });

  // A4
  await go(app, '#/');
  const front = await card(app);
  const atDoor = await read(app, "!!document.querySelector('.wz-arrival')");
  await openPage(app, 'al-a');
  const back = await card(app);
  ok('A4: the card is not on the front door, and is there again on her page' + tag, atDoor && front === null && !!back, { atDoor, front, back: !!back });

  // A5: from Draft (a new Page with no saved stage opens writing, where the card waits already, so this starts from the page that is in Draft)
  const isWriting = () => read(app, "document.documentElement.hasAttribute('data-wz-write')");
  const inDraft = !(await isWriting()) && !!(await card(app));
  await click(app, '.reorg-top [data-mode-key="freewrite"]');
  await sleep(1200);
  const writing = await isWriting();
  const quietCard = await card(app);
  await click(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(1200);
  const left = !(await isWriting());
  const afterQuiet = await card(app);
  ok('A5: the card waits while she free-writes, and returns when she leaves it' + tag, inDraft && writing && quietCard === null && left && !!afterQuiet, { inDraft, writing, quietCard: !!quietCard, left, afterQuiet: !!afterQuiet });

  // A6
  await clearPosts(app);
  await focusEditor(app);
  const pressed = await mousePress(app, '[data-alpha-no]');
  const p6 = await posts(app);
  const c6 = await card(app);
  const kept = await inEditor(app);
  await click(app, RAIL('reorg-docs'));
  await sleep(600);
  await click(app, RAIL('reorg-docs'));
  await sleep(400);
  await leave(app);
  const sent6 = await sentDoors(app);
  ok('A6: "No thanks" sends one {yes:false}, the card goes, her focus stays in the page, and a door opened afterwards is not sent' + tag,
    pressed && p6.length === 1 && p6[0].url === '/api/alpha/consent' && p6[0].body.yes === false && c6 === null && kept && sent6.length === 0, { pressed, p6, c6: !!c6, kept, sent6 });

  // A7
  await clearPosts(app);
  await click(app, RAIL('settings'));
  await sleep(600);
  const off = await shareSwitch(app);
  await click(app, '[data-share-doors]');
  await sleep(600);
  const on = await shareSwitch(app);
  const p7 = await posts(app);
  ok('A7: Settings holds the switch, off; one press sends {yes:true} and turns it on' + tag, off === 'false' && on === 'true' && p7.length === 1 && p7[0].url === '/api/alpha/consent' && p7[0].body.yes === true, { off, on, p7 });

  // A8: the rail's Docs (which closes Settings), then the New card "Story" (it opens a list), then close
  await clearPosts(app);
  await click(app, RAIL('reorg-docs'));
  await sleep(800);
  // SUPERSEDED (PRESETS-B, Dec 25: one New window behind every + New; its Story ▾ is the New card "Story" opening its list, counted under the old name (Fable, 9:30 am)). As it stood:
  //> const door = await click(app, '[data-new-doors] [data-door="story"]');
  //> await sleep(700);
  await click(app, '[data-onelist] [data-new="window"]');
  await sleep(700);
  const door = await click(app, '[data-new-window] [data-new-more="story"]');
  await sleep(500);
  await click(app, '[data-new-window] [data-new-close]');
  await sleep(500);
  await click(app, RAIL('reorg-docs'));
  await sleep(500);
  const waiting = (await posts(app)).length;
  await leave(app);
  const sent8 = await sentDoors(app);
  ok('A8: with it on, the rail door and the New door are sent by name when the page is left, once each, and nothing goes before that' + tag,
    door && waiting === 0 && J(sent8) === J(['rail:reorg-docs', 'new:story']), { door, waiting, sent8 });

  // A9: open a door (counted, not sent), then switch off
  await clearPosts(app);
  await click(app, RAIL('journal'));
  await sleep(600);
  await click(app, RAIL('settings'));
  await sleep(600);
  const wasOn = await shareSwitch(app);
  await click(app, '[data-share-doors]');
  await sleep(600);
  const nowOff = await shareSwitch(app);
  await leave(app);
  const p9 = await posts(app);
  ok('A9: switched off, it sends {yes:false}, and the doors counted but not yet sent are dropped' + tag,
    wasOn === 'true' && nowOff === 'false' && p9.length === 1 && p9[0].url === '/api/alpha/consent' && p9[0].body.yes === false, { wasOn, nowOff, p9 });
  await click(app, RAIL('settings'));
  await sleep(500);

  // A10
  await openPage(app, 'al-a');
  await writer(app, 'h2', { invited: true, asked: false, on: false });
  await clearPosts(app);
  const yes = await mousePress(app, '[data-alpha-yes]');
  const p10 = await posts(app);
  const c10 = await card(app);
  ok('A10: "Yes, help" sends one {yes:true} and the card goes' + tag, yes && p10.length === 1 && p10[0].url === '/api/alpha/consent' && p10[0].body.yes === true && c10 === null, { yes, p10, c10: !!c10 });

  // A11
  await writer(app, 'h3', { invited: true, asked: false, on: false });
  await run(app, 'window.__alpha.fail = true; return true;');
  const yes2 = await mousePress(app, '[data-alpha-yes]');
  const c11 = await card(app);
  const state = await read(app, 'window.wrizoAlpha?.get() ?? null');
  ok('A11: when the server does not take her answer, the card stays, says so, and nothing is turned on' + tag, yes2 && !!c11 && c11.alert === 'That did not save. Try again.' && !!state && state.on === false, { yes2, alert: c11?.alert ?? null, state });
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.ALPHA_ONLY && process.env.ALPHA_ONLY !== name) continue;
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
}, process.env.WR_DIST ? { dist: (await import('node:path')).resolve(process.env.WR_DIST) } : undefined);   // PRESETS-B, Dec 25: a built app other than dist-web may be named, to see a check red first

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nALPHA-CARD VERIFY: PASS (${checks.length} checks)` : `\nALPHA-CARD VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
