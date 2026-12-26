// CHECK THIS SCRIPT, ON THE SCREEN (Fable, Dec 25, 8:55 pm; NOMAD; reorg/ScriptCheck.tsx). The rules: script-check-unit-dec25.mjs. Nomad by night at 1366 and by day at 2560, Machina, Arbor and Flux at 1366.
//   L1  with No AI on it stands at Feedback's foot; a press lists the faults of the whole script in its order, a sentence each, and sends nothing anywhere; the button keeps its ground under the pointer
//   L2  a press on a line puts her caret there and lights it, once; it goes out by itself, and no word of hers has changed
//   L3  a line she mends leaves the list by itself, two seconds after she stops
//   L4  "Two names, or one?" opens Rename Everywhere on the seldom name with the other one offered; nothing changes until she presses Rename; then the line is gone
//   L5  a line of another Section opens it with her caret there and lights it; the way back to the list is the menu's own
//   L6  with the AI on it stands in Checks, and does the same; every word of it reads at 4.5
//   L7  a script with nothing to mend says so
// Control: a Page that is not a script has no such button.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const el = (id, t, text) => ({ id, t, text }), sc = (id, heading, ...body) => ({ id, heading: el(id, 'scene', heading), body });
const talk = (k, who, n) => Array.from({ length: n }, (_, i) => [el(`${k}c${i}`, 'character', who), el(`${k}d${i}`, 'dialogue', 'Nobody has said who bought the rope.')]).flat();
const ONE = { v: 1, scenes: [sc('s1', 'INT. KITCHEN - NIGHT', el('a1', 'action', 'Water stands to the third stair.'), ...talk('m', 'MAREN', 4), el('cj', 'character', 'JORY'), el('a2', 'action', 'He waits.')), sc('s2', 'EXT. HARBOR WALL - DAWN', el('a3', 'action', 'The bell.'), el('cx', 'character', 'MARAN'), el('dx', 'dialogue', 'Who bought it?')), sc('s3', 'THE LOW ROAD - DUSK', el('a4', 'action', 'Rain.'))] };
const TWO = { v: 1, scenes: [sc('t1', 'INT. BELL TOWER - DAY', el('b1', 'action', 'The rope is new.'), el('bd', 'dialogue', 'It rang once. Then it held.'), el('b2', 'action', 'She turns.'))] };
const CLEAN = { v: 1, scenes: [sc('u1', 'INT. HALL - DAY', el('v1', 'action', 'A lamp.'), el('v2', 'character', 'MAREN'), el('v3', 'dialogue', 'Good.'))] };
const WANT = ['Nothing is said under JORY.', 'MARAN and MAREN: two names, or one?', 'THE LOW ROAD - DUSK does not say INT. or EXT.', 'No name stands over “It rang once. Then it held.”'];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // what stands round the page goes while she writes, and comes back when the mouse has truly moved
    const wake = async () => { for (const y of [260, 300, 340]) { await app.mouseMove(700, y); await sleep(70); } await sleep(500); };
    const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { const e = (${q}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 120), y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 9, p.y + 4); await sleep(50); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const rows = () => ev("[...document.querySelectorAll('.wz-sc-row')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())"), row = (k) => `document.querySelector('.wz-sc-row[data-script-find=${k}]')`, GO = "document.querySelector('[data-script-check-go]')";
    const now = () => ev("(() => { const a = document.querySelector('.script-el-active'), h = CSS.highlights, n = (k) => h.get(k)?.size ?? 0; return { at: location.hash, type: a?.dataset.type ?? null, text: (a?.textContent ?? '').trim(), focus: document.activeElement === a, lit: n('wz-said-here') + n('wz-said-here-pale') }; })()");
    const kept = () => ev("window.wrizoFlushNow(), ['ck-1', 'ck-2'].map((id) => (window.wrizoEntry?.(id) ?? JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === id))?.script?.scenes.flatMap((s) => [s.heading.text, ...s.body.map((x) => x.text)]).join('|') ?? null)");
    const open = async (theme, tone, noAi, id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: `${theme} ${id}`, timeout: 25000 }).catch(() => {}); if (tone) await ev(`document.documentElement.setAttribute('data-room', '${tone}'); null`); await sleep(2600); if (noAi !== null) { await ev(`window.wrizoNoAi?.set?.(${noAi}); null`); await sleep(300); } };
    const setNoAi = async (want) => { await press("document.querySelector('.wz-reorg-rail [data-category=\"settings\"]')", 1000); if ((await ev("document.querySelector('[data-no-ai]')?.getAttribute('aria-checked')")) !== String(want)) await press("document.querySelector('[data-no-ai]')", 700); const is = await ev("document.querySelector('[data-no-ai]')?.getAttribute('aria-checked') ?? null"); await press("document.querySelector('.wz-reorg-rail [data-category=\"settings\"]')", 700); return is === String(want); };
    for (const [theme, tone, W, H] of [['nomad', 'dark', 1366, 768], ['nomad', 'light', 2560, 1250], ['machina', null, 1366, 768], ['plateau', null, 1366, 768], ['flux', null, 1366, 768]]) {
      const tag = `[${theme}${tone ? ` ${tone === 'dark' ? 'night' : 'day'}` : ''} ${W}]`; await app.emulateDpr(1, W, H);
      await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Wall'), p = W.wrizoCreateProject('Script', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id); const mk = (id, script, k, o) => { W.wrizoCreateJournalPage({ id, text: '', pageType: 'script', script, createdAt: '2026-12-25T00:00:0' + k + '.000Z', source: 'page', ...o }); }; mk('ck-1', ${J(ONE)}, 1, { origin: 'project', projectId: p.id, orderIndex: 0 }); mk('ck-2', ${J(TWO)}, 2, { origin: 'project', projectId: p.id, orderIndex: 1 }); mk('ck-3', ${J(CLEAN)}, 3, { origin: 'loose' });
        W.wrizoCreateJournalPage({ id: 'ck-4', text: 'It was the first night.', createdAt: '2026-12-25T00:00:04.000Z', source: 'page', origin: 'loose' }); for (const id of ['ck-1', 'ck-2', 'ck-3', 'ck-4']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await open(theme, tone, null, 'ck-1'); const none = await setNoAi(true);
      await ev("window.__sent = 0; (() => { const f = window.fetch; window.fetch = (...a) => { window.__sent += 1; return f(...a); }; const b = navigator.sendBeacon?.bind(navigator); if (b) navigator.sendBeacon = (...a) => { window.__sent += 1; return b(...a); }; })(); null");
      await menuAt(app, 'right', 'tutor'); await sleep(700); const was = await kept(), sent0 = await ev('window.__sent'), stood = await press(GO), under_ = await ev(`(() => { const e = ${GO}; if (!e) return null; const c = getComputedStyle(e).backgroundColor; return [e.matches(':hover'), c]; })()`), list = await rows(), sent = (await ev('window.__sent')) - sent0;
      ok(`${tag} L1 with No AI on a press lists the whole script's faults, in its order, and sends nothing`, none && stood && J(list) === J(WANT) && sent === 0 && !!under_?.[0] && !/rgba\(0, 0, 0, 0\)|transparent|\/ 0\)/.test(under_[1]), { none, stood, list, sent, under_ });
      const p1 = await press(row('unsaid'), 500), a = await now(); await sleep(2400); const b = await now();
      ok(`${tag} L2 a press on a line puts her caret there and lights it once; no word has changed`, p1 && a.type === 'character' && /^JORY/.test(a.text) && a.lit > 0 && b.lit === 0 && J(await kept()) === J(was), { p1, a, b });
      await app.key('End'); await app.typeKeys('\n'); await app.typeKeys('Eleven.'); await sleep(3000); const after = await rows();
      ok(`${tag} L3 the line she has mended leaves the list by itself`, J(after) === J(WANT.slice(1)), after);
      const words0 = await kept(), p2 = await press(row('twins'), 1400), form = await ev("(() => ({ was: document.querySelector('[data-rename-old]')?.value ?? null, now: document.querySelector('[data-rename-new]')?.value ?? null }))()"), still = J(await kept()) === J(words0), went = await press("document.querySelector('[data-rename-go]')", 1200), words1 = await kept();
      ok(`${tag} L4 "two names, or one?" opens the rename with both names; it changes nothing until she presses Rename`, p2 && form.was === 'MARAN' && form.now === 'MAREN' && still && went && !/MARAN/.test(words1[0] ?? '') && /MAREN/.test(words1[0] ?? ''), { p2, form, still, went });
      await menuAt(app, 'right', 'tutor'); await sleep(2900); if (!(await rows()).length) await press(GO); const left = await rows(), p3 = await press(row('unnamed'), 1700), c = await now();
      ok(`${tag} L5 a line of another Section opens it, her caret there, lit`, J(left) === J(WANT.slice(2)) && p3 && /ck-2/.test(c.at) && c.type === 'dialogue' && /^It rang once/.test(c.text) && c.lit > 0, { left, p3, c });
      await open(theme, tone, null, 'ck-1'); const some = await setNoAi(false); await menuAt(app, 'right', 'tutor'); await sleep(700); const shut = await ev(`!${GO}`); await press("document.querySelector('[data-fb-foot=checks] .wz-fb-foot-head')", 900); const there = await press(GO), l6 = await rows(), low = under((await readWords(app)).filter((q) => /wz-sc|Check This/.test(`${q.cls} ${q.word}`))).map((q) => [q.word, q.most]);
      ok(`${tag} L6 with the AI on it stands in Checks and does the same, and reads`, some && shut && there && J(l6) === J(WANT.slice(2)) && low.length === 0, { some, shut, there, l6, low });
      await open(theme, tone, null, 'ck-3'); await menuAt(app, 'right', 'tutor'); await sleep(700); if (await ev(`!${GO}`)) await press("document.querySelector('[data-fb-foot=checks] .wz-fb-foot-head')", 900); const p7 = await press(GO), says = await ev("document.querySelector('[data-script-check-none]')?.innerText ?? null");
      ok(`${tag} L7 a script with nothing to mend says so`, p7 && says === 'Nothing to mend.' && (await rows()).length === 0, { p7, says });
      await open(theme, tone, null, 'ck-4'); await menuAt(app, 'right', 'tutor'); await sleep(700); const foot = await press("document.querySelector('[data-fb-foot=checks] .wz-fb-foot-head')", 900);
      ok(`${tag} control: a Page that is not a script has no such button`, foot && await ev(`!${GO}`), { foot });
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`SCRIPT-CHECK-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
