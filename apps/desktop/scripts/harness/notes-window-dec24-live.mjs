// FROM MY NOTES, THE WINDOW, LIVE (PRESETS-B; Fable, Dec 24: preset-from-notes-brief-dec24.md parts 1 and 4; drawing D14). Machina. The road is a stand-in on the window (TRUST's is not built); real presses, real keys.
//   N1  as shipped the door is on: From My Notes stands beside New Preset (it was: no road, no door)
//   N2  with a road, "From My Notes" stands beside New Preset and opens the window: her notes box, Ask waiting for words, the side text, Save waiting for a name and rows
//   N3  the first Ask shows the agreement and sends nothing; after "I Agree", Ask sends her notes and nothing else
//   N4  the rows come dashed, coloured, one question each at most; a row she touches turns solid
//   N5  Ask Again puts the new rows where the dashed ones stood and leaves hers in place; one Undo brings the dashed ones back
//   N6  nothing of hers is written before Save, and her notes are nowhere in storage; Save puts rows of both kinds into My Presets under her name, chosen
//   N7  Escape closes; her notes are there when she opens it again, and gone after a reload
//   N8  the road's other answers say so in words, and change nothing
//   N9  the box takes 40,000 characters and no more, and says it is full
//   N10 with No AI on there is no door
//   N11 in Nomad, where rows are fills, a proposed row still has its dashed line, and loses it when she touches it (Fable, Dec 24, 8:15 am)
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/notes-window-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const { menuAt } = await import('../menu-at.mjs');
const fs = await import('node:fs'); const path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 11;

const NOTES = 'Detective stories: the reader is playing too. Every clue on the page before the end. A wrong answer in the middle. Zyxq-marker.';
const FIRST = [{ name: 'The Ordinary Before the Crime', level: 1, question: 'Who would the reader trust here?' }, { name: 'The Crime', level: 2, question: 'What is taken, and who notices first?' }, { name: 'Every Clue on the Page', level: 1 }, { name: 'A Wrong Answer in the Middle', level: 2 }];
const SECOND = [{ name: 'The Second Crime', level: 1 }, { name: 'The End', level: 2 }, { name: 'The Reader', level: 1 }];
const ROAD = `window.wrizoNotesRoad = { calls: [], ask(n) { this.calls.push(n); const a = window.__answer || { ok: true, rows: ${J(FIRST)} }; return Promise.resolve(a); } };`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 450) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const to = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (to) { await app.mouseMove(to.x, to.y - 3); await sleep(60); await app.mouseMove(to.x, to.y); await sleep(200); }   // the pointer first (NOMAD, Dec 25): a menu faded by typing comes back when it moves
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const key = async (k) => { const vk = { Escape: 27 }[k] || 0; const p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(450); };
  const text = async (words) => { await app.cdp('Input.insertText', { text: words }); await sleep(300); };

  const boot = async ({ noAi = false, theme = 'machina' } = {}) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50');" + (noAi ? " localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '2026-04-01T00:00:00.000Z' } }));" : '') + ' Storage.prototype.setItem = () => {}; null');   // the page being left writes nothing more: N10's No AI came back in N11, and with it on there is no From My Notes (NOMAD, Dec 25)
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'me-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); window.wrizoTheme.set(" + J(theme) + "); localStorage.setItem('wrizo-mode-page-me-loose', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1" + (theme === 'nomad' ? '&nomad=1' : '') + "#/page/me-loose'); return null; })()");
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip, .nomad-door[data-side=\"right\"]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const openMine = async () => {
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { if (!(await press('.wz-tutor-grip', 700))) await press(".nomad-door[data-side='right']", 900); }
    //> await press('#wz-tutor-tab-plan');
    await menuAt(app, 'right', 'plan');
    await soft("!!document.querySelector('[data-back-plan]')", 10000);
    if (!(await ev("!!document.querySelector('[data-plan-preset-list]')"))) await press('[data-plan-presets]');
    await press('[data-plan-my-presets]', 700);
    return soft("!!document.querySelector('[data-mine-new]')", 8000);
  };
  const win = () => ev(`(() => { const d = document.querySelector('[data-notes-window]'); if (!d) return null; const t = (s) => (d.querySelector(s)?.textContent || '').trim() || null;
    return { ask: t('[data-pn-ask]'), askOff: !!d.querySelector('[data-pn-ask]')?.disabled, saveOff: !!d.querySelector('[data-pn-save]')?.disabled, agree: !!d.querySelector('[data-tutor-agree]'), said: t('[data-pn-said]'), count: t('[data-pn-count]'),
      notes: d.querySelector('[data-pn-notes]')?.value, side: d.querySelector('.wz-pn-side')?.textContent || '', gone: t('[data-pn-gone]'),
      rows: [...d.querySelectorAll('[data-pe-row]')].map((r) => ({ name: r.querySelector('[data-pe-text]')?.value, level: r.querySelector('[data-pe-level]')?.textContent.trim(), ask: r.querySelector('[data-pe-ask]')?.value ?? null, dashed: getComputedStyle(r).borderTopStyle, proposed: r.hasAttribute('data-pe-proposed'), colour: r.querySelector('[data-pe-colour]')?.getAttribute('data-pe-colour') })) }; })()`);
  const calls = () => ev('window.wrizoNotesRoad ? window.wrizoNotesRoad.calls : []');
  const answer = (a) => ev(`window.__answer = ${J(a)}; null`);
  const stored = () => ev("(() => { window.wrizoFlushNow(); return JSON.stringify(Object.entries(localStorage)); })()");
  const rowAt = (n) => `[data-notes-window] [data-pe-row]:nth-of-type(${n})`;
  const names = (w) => w.rows.map((r) => r.name);

  await boot();
  const opened = await openMine();
  // PARKED (PRESETS-B, Dec 24: From My Notes is on; Nick's yes of 1:54 pm, Fable 1:59 pm). The former line, verbatim:
  //>ok('N1: with no road there is no door: My Presets offers New Preset alone', opened && !(await ev("!!document.querySelector('[data-mine-notes]')")) && !!(await ev("!!document.querySelector('[data-mine-new]')")), { opened });
  ok('N1 [on successor]: with no stand-in road the door is there as shipped, beside New Preset', opened && !!(await ev("!!document.querySelector('[data-mine-notes]')")) && !!(await ev("!!document.querySelector('[data-mine-new]')")), { opened });

  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: ROAD });
  await boot();
  await openMine();
  const door = await ev("document.querySelector('[data-mine-notes]')?.textContent.trim() ?? null");
  await press('[data-mine-notes]', 800);
  const empty = await win();
  await shot('notes-empty-1366');
  // PARKED (menus piece D and Fable's Feedback patch, Dec 25: the two letters on the button that sends), verbatim:
  // ok('N2: "From My Notes" stands beside New Preset and opens the window: the notes box, Ask and Save waiting, the side text', door === 'From My Notes' && !!empty && empty.ask === 'Ask' && empty.askOff && empty.saveOff && empty.rows.length === 0
  ok('N2: "From My Notes" stands beside New Preset and opens the window: the notes box, Ask and Save waiting, the side text', door === 'From My Notes' && !!empty && empty.ask === 'Ask AI' && empty.askOff && empty.saveOff && empty.rows.length === 0
    && /From your material only\. It cannot open a book or watch a video\./.test(empty.side) && /Questions only\. No line for your Page\./.test(empty.side) && /No AI\? Build it row by row\./.test(empty.side) && /Replies are made by AI\./.test(empty.side), { door, empty });

  const before = await stored();
  await press('[data-notes-window] [data-pn-notes]', 300);
  await text(NOTES);
  await press('[data-pn-ask]', 700);
  const asked = await win();
  const none = await calls();
  await press('[data-notes-window] [data-tutor-agree-yes]', 500);
  await press('[data-pn-ask]', 900);
  const sent = await calls();
  ok('N3: the first Ask shows the agreement and sends nothing; after "I Agree", Ask sends her notes and nothing else', asked.agree && none.length === 0 && J(sent) === J([NOTES]), { agree: asked.agree, before: none.length, sent });

  const got = await win();
  await shot('notes-proposed-1366');
  await app.emulateDpr(1, 2560, 1250); await sleep(900); await shot('notes-proposed-2560'); await app.emulateDpr(1, 1366, 768); await sleep(900);
  const dashed = got.rows.every((r) => r.proposed && r.dashed === 'dashed');
  await press(`${rowAt(2)} [data-pe-text]`, 400);
  const touched = await win();
  // PARKED (menus piece D and Fable's Feedback patch, Dec 25: the two letters on the button that sends), verbatim:
  // ok('N4: the rows come dashed, coloured, a question where there is one; a row she touches turns solid', got.ask === 'Ask Again' && dashed && J(names(got)) === J(FIRST.map((r) => r.name)) && got.rows.map((r) => r.level).join() === 'L1,L2,L1,L2'
  ok('N4: the rows come dashed, coloured, a question where there is one; a row she touches turns solid', got.ask === 'Ask Again AI' && dashed && J(names(got)) === J(FIRST.map((r) => r.name)) && got.rows.map((r) => r.level).join() === 'L1,L2,L1,L2'
    && got.rows[0].colour !== got.rows[2].colour && got.rows[0].colour === got.rows[1].colour && got.rows[0].ask === FIRST[0].question && got.rows[2].ask === null
    && !touched.rows[1].proposed && touched.rows[1].dashed === 'solid' && touched.rows.filter((r) => r.proposed).length === 3, { got: got.rows, touched: touched.rows.map((r) => [r.name, r.proposed]) });

  await answer({ ok: true, rows: SECOND });
  await press('[data-pn-ask]', 900);
  const again = await win();
  await press('[data-pn-undo]', 600);
  const back = await win();
  ok('N5: Ask Again puts the new rows where the dashed ones stood and leaves hers in place; one Undo brings the dashed ones back',
    again.rows[1].name === 'The Crime' && !again.rows[1].proposed && J(names(again)) === J(['The Second Crime', 'The Crime', 'The End', 'The Reader']) && again.rows.filter((r) => r.proposed).length === 3 && J(names(back)) === J(FIRST.map((r) => r.name)) && back.rows.filter((r) => r.proposed).length === 3,
    { again: names(again), back: names(back), gone: again.gone });

  const notYet = await stored();
  await press('[data-notes-window] [data-pn-name]', 300);
  await text('Mystery, Fair Play');
  await press('[data-pn-save]', 900);
  const after = await stored();
  const list = await ev("window.wrizoMyPresets ? window.wrizoMyPresets.list() : null");
  const chosen = await ev("document.querySelector('.wz-mine-card[data-on=\"true\"] .wz-mine-name, [data-mine-card][aria-pressed=\"true\"]')?.textContent.trim() ?? document.querySelector('[data-mine-main], .wz-mine-main')?.textContent.includes('Mystery, Fair Play')");
  const saved = (list || []).map((x) => x.preset).find((p) => p.name === 'Mystery, Fair Play');
  ok('N6: nothing is written before Save and her notes are nowhere in storage; Save puts rows of both kinds into My Presets under her name',
    !notYet.includes('Ordinary Before the Crime') && !notYet.includes('Zyxq-marker') && !after.includes('Zyxq-marker') && !(await ev("!!document.querySelector('[data-notes-window]')")) && !!saved && J(saved.rows.map((r) => [r.name, r.level])) === J(FIRST.map((r, i) => [r.name, [0, 1, 0, 1][i]])) && saved.rows[0].ask === FIRST[0].question && after !== before,
    { saved: saved && saved.rows.map((r) => [r.name, r.level, r.ask ?? null]), chosen });

  await press('[data-mine-notes]', 800);
  const reopened = await win();
  await key('Escape');
  const shut = !(await ev("!!document.querySelector('[data-notes-window]')"));
  await press('[data-mine-notes]', 800);
  const reopened2 = await win();
  await key('Escape');
  await app.reload();
  await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
  await sleep(900);
  await openMine();
  await press('[data-mine-notes]', 800);
  const fresh = await win();
  ok('N7: Escape closes; her notes are there when she opens it again, and gone after a reload', reopened.notes === NOTES && shut && reopened2.notes === NOTES && reopened2.rows.length === 0 && fresh.notes === '', { a: reopened.notes?.length, shut, b: reopened2.notes?.length, c: fresh.notes });

  await press('[data-notes-window] [data-pn-notes]', 300);
  await text('Notes about a lighthouse.');
  const said = [];
  // PARKED (menus piece D and Fable's Feedback patch, Dec 25: the AI has one name), verbatim:
  // for (const [a, want] of [[{ ok: false, why: 'limit' }, 'The Tutor has reached its limit for now. Try again later.'], [{ ok: false, why: 'off' }, 'This is not turned on yet.'], [{ ok: false, why: 'offline' }, 'You’re offline. Nothing was sent.'], [{ ok: false, why: 'error' }, 'The AI could not answer. Nothing was changed. Try again in a moment.'], [{ ok: true, rows: [] }, 'Nothing to build from in these notes yet.']]) {
  for (const [a, want] of [[{ ok: false, why: 'limit' }, 'The AI has reached its limit for now. Try again later.'], [{ ok: false, why: 'off' }, 'This is not turned on yet.'], [{ ok: false, why: 'offline' }, 'You’re offline. Nothing was sent.'], [{ ok: false, why: 'error' }, 'The AI could not answer. Nothing was changed. Try again in a moment.'], [{ ok: true, rows: [] }, 'Nothing to build from in these notes yet.']]) {
    await answer(a);
    await press('[data-pn-ask]', 700);
    const w = await win();
    said.push({ got: w.said, want, rows: w.rows.length });
  }
  ok('N8: the road’s other answers say so in words, and change nothing', said.every((s) => s.got === s.want && s.rows === 0), said);

  await ev("(() => { const t = document.querySelector('[data-pn-notes]'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'a'.repeat(39999)); t.dispatchEvent(new Event('input', { bubbles: true })); return null; })()");
  await sleep(300);
  await press('[data-notes-window] [data-pn-notes]', 300);
  await ev("(() => { const t = document.querySelector('[data-pn-notes]'); t.setSelectionRange(t.value.length, t.value.length); return null; })()");
  await text('bcd');
  const full = await win();
  ok('N9: the box takes 40,000 characters and no more, and says it is full', full.notes.length === 40000 && /Full\. It takes no more\./.test(full.count) && /40,000 of 40,000/.test(full.count), { len: full.notes.length, count: full.count });

  await boot({ noAi: true });
  await openMine();
  ok('N10: with No AI on there is no door', !(await ev("!!document.querySelector('[data-mine-notes]')")) && !!(await ev("!!document.querySelector('[data-mine-new]')")), {});

  await boot({ theme: 'nomad' });
  const nomadDoor = await openMine();
  await press('[data-mine-notes]', 900);
  await press('[data-notes-window] [data-pn-notes]', 300);
  await text(NOTES);
  await press('[data-pn-ask]', 700);
  await press('[data-notes-window] [data-tutor-agree-yes]', 500);
  await press('[data-pn-ask]', 900);
  const edge = () => ev("[...document.querySelectorAll('[data-notes-window] [data-pe-row]')].map((r) => { const s = getComputedStyle(r); return [s.borderTopStyle, s.borderTopColor.replace(/ /g, '')]; })");
  const nomadBefore = await edge();
  await press(`${rowAt(2)} [data-pe-text]`, 500);
  const nomadAfter = await edge();
  await shot('notes-nomad-touched-1366');
  const seenLine = (e) => e[0] === 'dashed' && !/^rgba\(\d+,\d+,\d+,0\)$|^transparent$/.test(e[1]);
  ok('N11: in Nomad a proposed row has its dashed line over the fill, and loses it when she touches it', nomadBefore.length === 4 && nomadBefore.every(seenLine) && !seenLine(nomadAfter[1]) && nomadAfter.filter(seenLine).length === 3, { before: nomadBefore, after: nomadAfter, nomadDoor, menu: await ev("({ theme: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), tab: document.querySelector('[id^=wz-tutor-tab-][aria-selected=true]')?.id, list: !!document.querySelector('[data-plan-preset-list]'), mine: !!document.querySelector('[data-mine-notes]'), win: !!document.querySelector('[data-notes-window]') })"), w: await win() });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nNOTES-WINDOW VERIFY: PASS (${checks.length} checks)` : `\nNOTES-WINDOW VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
