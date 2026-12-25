// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   286: const marked = await app.evalJs("(() => { const b = [...document.querySelectorAll('button.wz-cascade-action')].find((x) => x.textContent.trim() === 'Sign out'); if (!b) return false; b.setAttribute('data-ag-signout', ''); return true; })()");
// SHE AGREES ONCE, AND SHE IS TOLD THE REPLIES ARE MADE BY AI (TUTOR-B with TRUST; Fable, Dec 4, 12:53 am; DeepSeek's terms 3.3 and 8.1). Before her first send, from any of the places words go to the model (the
// Tutor's Ask, a prompt request, the walk's ask, Wire In's prompt), she is shown one line naming DeepSeek, links to the Privacy notice and the Terms, and "I Agree"; nothing is sent until she presses it. The yes is
// the disclosure version already saved (now 5), so a writer who has an account is asked too. "Replies are made by AI." stands under Ask. Arbor, Flux and Machina; real pointer presses; the page's own fetch is
// stood in, so NO AI IS CALLED.
//   A1  a writer from before (version 4) presses Send: nothing leaves, her words stay in the box, the line, both links and "I Agree" show
//   A2  Enter sends nothing either
//   A3  "I Agree": the ask goes, the saved version is 5, still nothing has left; her next Send leaves once
//   A4  asked once: after a reload her Send leaves at once
//   A5  "Replies are made by AI." stands under the Ask box, in view
//   S1  Free Write's prompt button (Wire In's in Flux; no Back menu stands there, #149): the card shows the agreement and nothing leaves; after "I Agree" one press sends one request, the AI line in the card
//   S2  (control) her Consultant switch off: a press draws a local prompt, sends nothing and asks nothing
//   JP1 a Journal page's own prompt press, in its Feedback panel: the same
//   W1  the walk's ask: a question and her own Enter send nothing, the agreement shows; after "I Agree" one ask leaves
//   W2  the AI line stands under the walk's Ask box, in view
//   O1  a shared computer (TRUST, Dec 4, 1:24 am): she agrees and signs out by Settings' own button; another writer signs in on the same browser and asks: she is shown the agreement and nothing is sent
//   G0  every control pressed was reached by a real pointer, in the theme the check set
//   G1  (read in the source) the three sends are made in two files only, and the disclosure version is 5
// Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/tutor-agree-live.mjs
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const LINE = 'What you ask, and the writing that goes with it, goes to DeepSeek, a company in China, which writes the reply with AI.';
const MADE = 'Replies are made by AI.';
const KEY = 'wrizo-tutor-disclosure-seen-version';
// TRUST, Dec 24: what "I Agree" keeps is 6, and 7 once File It's door is open (store/fileItDoor.ts)
// PARKED (Fable, Dec 25: 8 once the three that only ask are open, store/questionsDoor.ts), the old line verbatim:
// const NOW = /FILE_IT_ON: boolean = true/.test(fs.readFileSync(new URL('../../src/store/fileItDoor.ts', import.meta.url), 'utf8')) ? '7' : '6';
const isOpen = (file, name) => new RegExp(`${name}: boolean = true`).test(fs.readFileSync(new URL(`../../src/store/${file}.ts`, import.meta.url), 'utf8'));
const NOW = isOpen('questionsDoor', 'QUESTIONS_ON') ? '8' : isOpen('fileItDoor', 'FILE_IT_ON') ? '7' : '6';
const WALK_PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js', './guide-walk/page.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const ROWS = ['Opening', 'Inciting Incident', 'First Turning Point', 'Rising Complications', 'Midpoint', 'Crisis', 'Second Turning Point', 'Climax', 'Resolution'];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = (app, cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);

// every send is recorded; nothing leaves the page
const SPY = `(() => {
  window.__sent = [];
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  const json = (o) => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (u, o) => {
    const url = String(u);
    if (url.includes('/api/tutor/notes')) return json({ notes: [] });
    if (url.includes('/api/tutor/chat')) { window.__sent.push('chat'); return json({ configured: true, reply: 'A reader keeps the coat.' }); }
    if (url.includes('/api/tutor/sprint-prompt')) { window.__sent.push('prompt'); return json({ configured: true, prompt: 'Write about the seat that stayed empty.' }); }
    return real(u, o);
  };
  null;
})()`;
const sent = (app) => app.evalJs('window.__sent.slice()');
const version = (app) => app.evalJs(`localStorage.getItem(${J(KEY)})`);

let unreached = [];
const press = async (app, sel) => {
  const spot = () => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  await app.evalJs(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'nearest' }); null`);
  const first = await spot();
  if (!first) { unreached.push(sel + ': not there, or off'); return false; }
  await app.mouseMove(first.x, first.y);
  await sleep(500);
  const at = (await spot()) || first;
  const why = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${at.x}, ${at.y}); if (!hit || !(e === hit || e.contains(hit))) return 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); return ''; })()`);
  if (why) { unreached.push(sel + ': ' + why); return false; }
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  return true;
};
// the agreement as drawn, inside `root`
const agreement = (app, root) => app.evalJs(`(() => { const a = document.querySelector(${J(root)})?.querySelector('[data-tutor-agree]'); if (!a) return null;
  const link = (h) => { const l = a.querySelector('a[href="' + h + '"]'); return l ? { words: l.textContent.trim(), target: l.getAttribute('target') } : null; };
  const r = a.getBoundingClientRect();
  return { line: a.querySelector('[data-tutor-agree-line]')?.textContent ?? null, privacy: link('#/privacy'), terms: link('#/terms'), buttons: [...a.querySelectorAll('button')].map((b) => b.textContent.trim()), seen: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 }; })()`);
const asAsked = (a) => !!a && a.line === LINE && a.privacy?.words === 'Privacy notice' && a.privacy?.target === '_blank' && a.terms?.words === 'Terms' && a.terms?.target === '_blank' && J(a.buttons) === J(['I Agree']) && a.seen;
// the AI line inside `root`, under `box`, inside the window and not covered
const made = (app, root, box) => app.evalJs(`(() => { const m = document.querySelector(${J(root)})?.querySelector('[data-made-by-ai]'); if (!m) return null; m.scrollIntoView({ block: 'nearest' });
  const r = m.getBoundingClientRect(); const b = ${box ? `document.querySelector(${J(box)})?.getBoundingClientRect()` : 'null'};
  const hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
  return { words: m.textContent.trim(), inView: r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && !!hit && (hit === m || m.contains(hit)), under: !b || r.top >= b.bottom - 1 }; })()`);
const asMade = (m) => !!m && m.words === MADE && m.inView && m.under;

const type = (app, sel, text) => app.evalJs(`(() => { const t = document.querySelector(${J(sel)}); if (!t) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, ${J(text)}); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); return true; })()`);
const valueOf = (app, sel) => app.evalJs(`document.querySelector(${J(sel)})?.value ?? null`);

// a writer from before: she dismissed the old notice (version 4). `mode` is the Page's mode; `consult` false turns her Consultant switch off
const fresh = async (app, theme, { mode = 'drafting', settings = null, width = 1366, height = 768 } = {}) => {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem(${J(KEY)},'4'); null`);
  await app.reload();
  await until(app, "typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await app.emulateDpr(1, width, height);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'ag-p', text: 'The train was late and the coat stayed on the seat.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-ag-p', ${J(mode)});
    ${settings ? `localStorage.setItem('wrizo-writing-settings', ${J(J(settings))});` : ''} window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1#/page/ag-p'); null`);
  await app.reload();
};
const openTutor = async (app) => {
  await until(app, "!!document.querySelector('.wz-tutor-grip')", 'the Page and its Tutor');
  await until(app, "!document.querySelector('.wz-splash')", 'splash gone', 15000);
  await sleep(1200);
  await app.evalJs(SPY);
  // PARKED (TRUST, Dec 25; the Edge: the pointer on the resting tab brings the menus' squares out over it), the old line verbatim:
  //>if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) {
    const g = await app.evalJs("(() => { const r = document.querySelector('.wz-tutor-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    await app.mouseMove(g.x, g.y); await sleep(600); await press(app, '#wz-tutor-tab-tutor'); await sleep(900);
  }
  // PARKED (TRUST, Dec 25; piece A: a press on the open menu's own tab shuts it), the old line verbatim:
  //>if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) { await press(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor:not([aria-selected=\"true\"])')")) { await press(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  return app.evalJs("document.documentElement.getAttribute('data-theme')");
};
const PANEL = '.wz-tutor-panel';
const INPUT = '.wz-tutor-convo-input';
const SEND = '.wz-tutor-convo-send';
const YES = '[data-tutor-agree-yes]';

async function ask(app, theme, tag) {
  await fresh(app, theme);
  const worn = await openTutor(app);
  const before = await made(app, PANEL, INPUT);
  await type(app, INPUT, 'What should I keep?');
  await sleep(300);
  await press(app, SEND);
  await sleep(900);
  const a1 = { agree: await agreement(app, PANEL), sent: await sent(app), box: await valueOf(app, INPUT), version: await version(app) };
  ok('A1: her Send sends nothing, her words stay, the line, both links and "I Agree" show' + tag, asAsked(a1.agree) && a1.sent.length === 0 && a1.box === 'What should I keep?' && a1.version === '4', a1);
  await app.evalJs(`document.querySelector(${J(INPUT)})?.focus(); null`);
  await app.key('Enter');
  await sleep(900);
  const a2 = { sent: await sent(app), box: await valueOf(app, INPUT) };
  ok('A2: Enter sends nothing either' + tag, a2.sent.length === 0 && a2.box === 'What should I keep?', a2);
  await press(app, YES);
  await sleep(900);
  const agreed = { gone: (await agreement(app, PANEL)) === null, version: await version(app), sent: await sent(app), box: await valueOf(app, INPUT) };
  await press(app, SEND);
  await sleep(1500);
  const after = await sent(app);
// SUPERSEDED (TRUST, Dec 24: the agreement's number moved to 6 for From My Notes and File It). The old, verbatim:
//   ok('A3: "I Agree" takes the ask away and saves version 5 with nothing sent; her next Send leaves once' + tag, agreed.gone && agreed.version === '5' && agreed.sent.length === 0 && agreed.box === 'What should I keep?' && J(after) === J(['chat']), { agreed, after });
  // (its name said 6: the number is NOW's, Fable, Dec 25)
  ok(`A3: "I Agree" takes the ask away and saves version ${NOW} with nothing sent; her next Send leaves once` + tag, agreed.gone && agreed.version === NOW && agreed.sent.length === 0 && agreed.box === 'What should I keep?' && J(after) === J(['chat']), { agreed, after });
  const later = await made(app, PANEL, INPUT);
// PARKED (menus piece D, Dec 25; Fable, 1:42 am: the line leaves the resting menu, "the AI letters already say the first"). It stays under a reply, which the provider's terms (8.1) ask. The old line, verbatim:
//  ok('A5: "Replies are made by AI." stands under the Ask box, in view, before she agrees and after' + tag, asMade(before) && asMade(later), { before, later });
  ok('A5: "Replies are made by AI." is not on the resting menu and stands under the reply, in view' + tag, before === null && asMade(later), { before, later });

  await app.reload();
  await openTutor(app);
  await type(app, INPUT, 'And what should I cut?');
  await sleep(300);
  await press(app, SEND);
  await sleep(1500);
  const again = { agree: await agreement(app, PANEL), sent: await sent(app) };
  ok('A4: asked once: after a reload her Send leaves at once' + tag, again.agree === null && J(again.sent) === J(['chat']), again);
  return worn;
}

const CARD = '[data-flux3-prompt-card]';
// a Page in Free Write (wired in under Flux): only her page, and on demand the X with the prompt button
const freeWritePage = async (app, theme, settings) => {
  await fresh(app, theme, { mode: 'journal', settings: { instrumentsOn: true, ...settings } });
  await app.evalJs("history.replaceState(null, '', '/#/page/ag-p'); null");
  await app.reload();
  const mark = theme === 'flux' ? 'data-flux3-jacked' : 'data-wz-write';
  const there = await until(app, `document.documentElement.hasAttribute('${mark}') && !!document.querySelector('.forward-only-editor')`, 'Free Write');
  await until(app, "!document.querySelector('.wz-splash')", 'splash gone', 15000);
  await sleep(900);
  await app.evalJs(SPY);
  return there;
};
const promptButton = async (app) => { await app.mouseMove(600, 300); await app.mouseMove(620, 320); await sleep(600); return press(app, '[data-flux3-prompt]'); };
const cardText = (app) => app.evalJs(`document.querySelector('${CARD} [data-prompt-text]')?.textContent ?? null`);

async function freeWrite(app, theme, tag) {
  // control first: her Consultant switch off
  const there0 = await freeWritePage(app, theme, { consultant: false });
  await promptButton(app);
  await sleep(900);
  const off = { agree: await agreement(app, CARD), sent: await sent(app), text: await cardText(app), line: await made(app, CARD, null) };
  ok('S2 (control): her Consultant switch off: a local prompt, nothing sent, nothing asked' + tag, there0 && off.agree === null && off.sent.length === 0 && (off.text || '').length > 3 && off.line === null, off);

  const there = await freeWritePage(app, theme, {});
  await promptButton(app);
  await sleep(900);
  const s1 = { agree: await agreement(app, CARD), sent: await sent(app), version: await version(app) };
  await press(app, `${CARD} ${YES}`);
  await sleep(700);
  const still = await sent(app);
  await promptButton(app);
  await sleep(1500);
  const s1b = { agree: await agreement(app, CARD), sent: await sent(app), text: await cardText(app), line: await made(app, CARD, null) };
  ok('S1: Free Write\'s prompt button sends nothing until "I Agree"; then one request leaves, the AI line in the card' + tag,
    there && asAsked(s1.agree) && s1.sent.length === 0 && s1.version === '4' && still.length === 0 && s1b.agree === null && J(s1b.sent) === J(['prompt']) && /empty/.test(s1b.text || '') && asMade(s1b.line), { there, s1, still, s1b });
}

async function journalPrompt(app, theme, tag) {
  await fresh(app, theme);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'ag-j', text: 'A journal page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'journal' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-ag-j', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ag-j'); null`);
  await app.reload();
  await until(app, "!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-tutor-grip')", 'the Journal page');
  await until(app, "!document.querySelector('.wz-splash')", 'splash gone', 15000);
  await sleep(1200);
  await press(app, '.reorg-top [data-mode-key="draft"]');   // a Journal page opens in Free Write; she moves on from there
  await sleep(800);
  await openTutor(app);
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> const BUTTON = '.wz-tutor-panel .wz-sprint-press';
  //> await press(app, BUTTON);
  //> await sleep(900);
  //> const p1 = { agree: await agreement(app, PANEL), sent: await sent(app) };
  //> await press(app, `${PANEL} ${YES}`);
  //> await sleep(700);
  //> const still = await sent(app);
  //> await press(app, BUTTON);
  //> await sleep(1500);
  //> const p2 = { agree: await agreement(app, PANEL), sent: await sent(app), line: await made(app, PANEL, BUTTON) };
  //> ok('JP1: a Journal page\'s prompt press sends nothing until "I Agree"; then one request leaves, the AI line in view' + tag,
  //>   asAsked(p1.agree) && p1.sent.length === 0 && still.length === 0 && p2.agree === null && J(p2.sent) === J(['prompt']) && asMade(p2.line), { p1, still, p2 });
  const own = await app.evalJs("document.querySelectorAll('.wz-tutor-panel .wz-sprint-press').length");
  const quiet = await sent(app);
  ok('JP1 [Notes successor]: a Page born in the Journal is a loose Page: it has no prompt press of its own, and opening its Feedback sends nothing (its Ask is behind "I Agree", as the Ask part above reads)' + tag,
    own === 0 && quiet.length === 0, { own, quiet });
}

async function walk(app, theme, tag) {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem(${J(KEY)},'4'); history.replaceState(null, '', '/'); null`);
  await app.reload();
  await until(app, "!!document.querySelector('.wz-arrival')", 'Desk');
  await app.emulateDpr(1, 1536, 864);
  for (const p of WALK_PAGES) await app.evalJs(p);
  const run = (js) => app.evalJs(`(async () => { ${js} })()`);
  const s = await run(`return await window.__gw.setup(${J(theme)}, 'The train was late.');`);
  const boxes = ROWS.map((n, i) => ({ id: `ag-${i}`, kind: 'text', x: 0.05, y: 0.05 + i * 0.1, w: 0.4, h: 0.08, z: i + 1, text: n, seq: i }));
  await run(`window.wrizoPatchEntry(${J(s.board)}, { boxes: ${J(boxes)} }); window.wrizoFlushNow(); await window.__vi.sleep(900);`);
  await run('await window.__gw.toDoor(); await window.__vi.sleep(700); await window.__gw.openWalk();');
  await sleep(700);
  await app.evalJs(SPY);
  await press(app, '[data-walk-row="ag-0"]');
  await sleep(900);
  const WALK = '[data-walk-ai]';
  const line = await made(app, WALK, '[data-walk-own]');
  await press(app, '[data-walk-ask]');
  await sleep(900);
  const w1 = { agree: await agreement(app, WALK), sent: await sent(app), questions: await app.evalJs("document.querySelectorAll('[data-walk-ask]').length") };
  await type(app, '[data-walk-own]', 'Why does the middle sag');
  await sleep(300);
  await app.key('Enter');
  await sleep(900);
  const own = { sent: await sent(app), box: await valueOf(app, '[data-walk-own]') };
  await press(app, YES);
  await sleep(700);
  const still = await sent(app);
  await press(app, '[data-walk-send]');
  await sleep(1500);
  const w1b = { agree: await agreement(app, WALK), sent: await sent(app), replies: await app.evalJs("document.querySelectorAll('[data-walk-reply]').length") };
  ok('W1: the walk\'s ask sends nothing until "I Agree" (a question, then her own Enter); her words and the questions stay; then one ask leaves' + tag,
    asAsked(w1.agree) && w1.sent.length === 0 && w1.questions === 4 && own.sent.length === 0 && own.box === 'Why does the middle sag' && still.length === 0 && w1b.agree === null && J(w1b.sent) === J(['chat']) && w1b.replies === 1, { w1, own, still, w1b });
  const later = await made(app, WALK, '[data-walk-own]');
  ok('W2: the AI line stands under the walk\'s Ask box, in view' + tag, asMade(line) && asMade(later), { line, later });
}

// a stood-in account server: who is signed in sits in sessionStorage, so a reload keeps her; nothing leaves the page
const ACCOUNTS = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    const who = sessionStorage.getItem('fake-who');
    if (u.includes('/auth/me')) return who ? json({ id: 'u-' + who, email: who + '@example.invalid', name: who }) : json({ error: 'signed out' }, 401);
    if (u.includes('/auth/logout')) { sessionStorage.removeItem('fake-who'); return json({ ok: true }); }
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (['prefs', 'rail', 'page-defaults', 'proofing', 'theme-unlock', 'alpha', 'contact', 'files'].some((p) => u.includes('/api/' + p))) return json({}, 404);
    return orig(url, init);
  };
})();`;

async function sharedComputer(app, theme, tag) {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: ACCOUNTS });
  const signIn = async (who, id) => {
    await app.evalJs(`sessionStorage.setItem('fake-who', ${J(who)}); localStorage.removeItem('wz.signedOutHere'); null`);   // what signing in does
    await app.reload();
    await until(app, "typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await sleep(1500);
    await app.evalJs(`window.wrizoCreateJournalPage(${J({ id, text: 'The coat stayed on the seat.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); location.hash = '#/page/${id}'; null`);
  };
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem(${J(KEY)},'4'); null`);
  await app.emulateDpr(1, 1366, 768);
  await signIn('writer-a', 'ag-a');
  await openTutor(app);
  await type(app, INPUT, 'What should I keep?');
  await press(app, SEND);
  await sleep(700);
  await press(app, YES);
  await sleep(500);
  await press(app, SEND);
  await sleep(1500);
  const first = { sent: await sent(app), version: await version(app) };
  await press(app, '[data-category="settings"]');
  await sleep(900);
  const marked = await app.evalJs("(() => { const b = [...document.querySelectorAll('button.wz-cascade-action')].find((x) => x.textContent.trim() === 'Sign Out'); if (!b) return false; b.setAttribute('data-ag-signout', ''); return true; })()");
  await press(app, '[data-ag-signout]');
  const out = await until(app, "localStorage.getItem('wz.signedOutHere') === '1' && !sessionStorage.getItem('fake-who')", 'signed out', 20000);
  await sleep(900);
  const afterOut = await version(app);
  await signIn('writer-b', 'ag-b');
  await openTutor(app);
  await type(app, INPUT, 'And mine?');
  await press(app, SEND);
  await sleep(900);
  const b = { agree: await agreement(app, PANEL), sent: await sent(app) };
  ok('O1: after she signs out, the next writer on the same browser is asked again, and nothing of hers is sent first' + tag,
// SUPERSEDED (TRUST, Dec 24: the agreement's number moved to 6 for From My Notes and File It). The old, verbatim:
//     J(first.sent) === J(['chat']) && first.version === '5' && marked && out && asAsked(b.agree) && b.sent.length === 0, { first, marked, out, afterOut, b });
    J(first.sent) === J(['chat']) && first.version === NOW && marked && out && asAsked(b.agree) && b.sent.length === 0, { first, marked, out, afterOut, b });
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.AG_ONLY && process.env.AG_ONLY !== name) continue;
    const tag = ` [${name}]`;
    unreached = [];
    let worn = null;
    for (const [part, go] of [['the Ask', async () => { worn = await ask(app, theme, tag); }], ['Free Write', () => freeWrite(app, theme, tag)], ['the Journal page', () => journalPrompt(app, theme, tag)], ['the walk', () => walk(app, theme, tag)]]) {
      try { await go(); }
      catch (e) { ok(`RUN [${name}]: ${part} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
    ok('G0: every control pressed was reached by a real pointer, in the theme the check set' + tag, unreached.length === 0 && worn === theme, { unreached, worn });
    await app.evalJs("location.hash = '#/'; null");
    await sleep(600);
  }
  // once, last (it stands an account server under every later load)
  unreached = [];
  try { await sharedComputer(app, 'plateau', ' [Arbor]'); }
  catch (e) { ok('RUN [Arbor]: the shared computer ran to the end', false, String(e && e.message).slice(0, 900)); }
  ok('G0: every press on the shared computer was reached by a real pointer', unreached.length === 0, unreached);
  const src = new URL('../../src/', import.meta.url);
  const callers = [];
  const walkDir = (dir) => { for (const e of fs.readdirSync(new URL(dir, src), { withFileTypes: true })) { const p = dir + e.name; if (e.isDirectory()) walkDir(p + '/'); else if (/\.tsx?$/.test(e.name) && p !== 'store/api.ts' && /\bapi(TutorChat|TutorWalk|SprintPrompt)\b/.test(fs.readFileSync(new URL(p, src), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''))) callers.push(p); } };
  walkDir('');
  const flag = fs.readFileSync(new URL('store/tutorDisclosure.ts', src), 'utf8');
// SUPERSEDED (TRUST, Dec 24: the agreement's number moved to 6 for From My Notes and File It). The old, verbatim:
//   ok('G1: the three sends are made from Tutor.tsx and the walk only, and the disclosure version is 5', J(callers.sort()) === J(['components/Tutor.tsx', 'reorg/walk/WalkAi.tsx']) && /CURRENT_DISCLOSURE_VERSION = 5;/.test(flag), callers);
// PARKED (Fable, Dec 25: 8 with the three that only ask), the old line verbatim:
//   ok('G1: the three sends are made from Tutor.tsx and the walk only, and the disclosure version is 6, the older doors asking from 5', J(callers.sort()) === J(['components/Tutor.tsx', 'reorg/walk/WalkAi.tsx']) && /CURRENT_DISCLOSURE_VERSION: number = FILE_IT_ON \? 7 : 6;\r?\nconst OLDER_DOORS_VERSION = 5;/.test(flag), callers);
  ok('G1: the three sends are made from Tutor.tsx and the walk only, and the disclosure version is 8, 7 or 6 by its doors, the older doors asking from 5', J(callers.sort()) === J(['components/Tutor.tsx', 'reorg/walk/WalkAi.tsx']) && /CURRENT_DISCLOSURE_VERSION: number = QUESTIONS_ON \? 8 : FILE_IT_ON \? 7 : 6;\r?\nconst OLDER_DOORS_VERSION = 5;/.test(flag), callers);
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nTUTOR-AGREE VERIFY: PASS (${checks.length} checks)` : `\nTUTOR-AGREE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exitCode = pass ? 0 : 1;
