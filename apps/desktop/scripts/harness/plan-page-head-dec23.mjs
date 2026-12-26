// SCRIPT, A PROSE PAGE'S PLAN (Fable, Dec 23, 3:47 pm: "yes to the head, the folds and the numbers ... Her own words under a row ... three lines at most ... 'no Section' goes from every row ... A row that has one
// shows its link mark"). Machina 1366, from a preset's three acts; the other three themes for the head.
//   PH1  one head: the Plan's name, full, split, walk, "+" and Presets on it; no board card, and Presets nowhere else
//   PH2  a part is a fold: its name a heading with no number; the rows under it are numbered on through
//   PH3  her own words stand under their row, three lines at most, and that row's grey question steps aside; other rows keep theirs
//   PH4  no row says "no Section"; the row that has a Section wears a link mark, and no other
//   PH5  a part's fold is pressed with the pointer on its row, and its rows go
//   PH6  Arbor, Flux and Nomad: the same head, no board card
//   PH7  with the pointer on a part's row, its fold and its three dots are each the thing under the pointer
// Run: node scripts/harness/plan-page-head-dec23.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PH1', 'PH2', 'PH3', 'PH4', 'PH5', 'PH6', 'PH7'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = 'She walks the whole length of the quay before anyone speaks to her, counting the hulls twice because the first count cannot be right, and the harbour master watches her from the window the whole time without coming down.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document', 45000); };
  const door = () => ev("(() => { const g = document.querySelector('.wz-tutor-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-tutor-grip' : '.nomad-door[data-side=\"right\"]'; })()");
  const planTab = async () => {
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    //> await press('#wz-tutor-tab-plan', 900);
    await menuAt(app, 'right', 'plan');
  };
  const tab = () => ev(`(() => { const p = document.querySelector('[data-back-plan]'); if (!p) return null; const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; const txt = (s) => p.querySelector(s)?.textContent.trim() ?? null;
    // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
    //> return { theme: document.documentElement.getAttribute('data-theme'), headName: txt('[data-plan-head] [data-plan-board-name]'), head: ['[data-plan-full]', '[data-plan-split]', '[data-plan-walk]', '[data-plan-new]', '[data-plan-presets]'].map((s) => !!p.querySelector('[data-plan-head] ' + s)), presets: p.querySelectorAll('[data-plan-presets]').length, card: !!p.querySelector('.wz-plan-board'),
    // SUPERSEDED (PRESETS-B, Dec 25: Nomad has no head beside the × yet and keeps the tools in the Plan itself (HeadTool)). As it stood:
    //> return { theme: document.documentElement.getAttribute('data-theme'), headName: txt('[data-plan-head] [data-plan-board-name]'), head: ['[data-plan-full]', '[data-plan-split]', '[data-plan-walk]', '[data-plan-new]', '[data-plan-presets]'].map((s) => !!document.querySelector('.wz-tutor-panel ' + s)), presets: document.querySelectorAll('.wz-tutor-panel [data-plan-presets]').length, card: !!p.querySelector('.wz-plan-board'),
    return { theme: document.documentElement.getAttribute('data-theme'), headName: txt('[data-plan-head] [data-plan-board-name]'), head: ['[data-plan-full]', '[data-plan-split]', '[data-plan-walk]', '[data-plan-new]', '[data-plan-presets]'].map((s) => !!(document.querySelector('.wz-tutor-panel ' + s) || p.querySelector(s))), presets: document.querySelectorAll('[data-plan-presets]').length, card: !!p.querySelector('.wz-plan-board'),
      nosec: p.querySelectorAll('[data-plan-nosec]').length, saysNo: /no section/i.test(p.innerText),
      rows: [...p.querySelectorAll('[data-plan-row]')].filter(seen).map((li) => { const w = li.querySelector('.wz-back-plan-hint'), n = li.querySelector('.wz-back-plan-num'), name = li.querySelector('[data-plan-name]'); const cs = w && getComputedStyle(w);
        return { act: li.hasAttribute('data-act'), name: name?.value ?? name?.textContent, num: seen(n) ? n.textContent : '', fold: seen(li.querySelector('[data-plan-fold]')), linked: seen(li.querySelector('[data-plan-linked]')), words: w ? { text: w.textContent, hint: w.hasAttribute('data-plan-hint'), lines: Math.round(w.clientHeight / parseFloat(cs.lineHeight)), cut: w.scrollHeight > w.clientHeight + 1, face: cs.fontFamily } : null }; }) }; })()`);

  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-plans','1'); null");
  await fresh();
  const pid = `ph-${Date.now().toString(36)}`;
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: ${J(pid)}, text: 'Mara counts the hulls.', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-' + ${J(pid)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${pid}'); null`);
  await fresh();
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1200);
  await planTab();
  await press('[data-plan-presets]', 700);
  await ev("(() => { const b = [...document.querySelectorAll('[data-plan-presets-menu] button, .wz-back-plan-preset-list button, [role=\"menu\"] button')].find((x) => /three.?act/i.test(x.textContent)); if (b) b.setAttribute('data-ph-three', ''); return !!b; })()");
  await press('[data-ph-three]', 1500);
  // SUPERSEDED (PRESETS-B, Dec 25: Fable, 5:31 pm, "a preset she has just pressed opens with its steps standing open"; no press is needed now). As it stood:
  //> // a preset's parts arrive folded: open the first
  //> await press('[data-plan-row][data-act] [data-plan-fold="closed"]', 700);
  // her own words on the first row under it, written on its card
  const worded = await ev(`(() => { const W = window; W.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const page = all.find((x) => x.id === ${J(pid)}); const board = page && all.find((x) => x.id === page.planBoardId); if (!board) return null;
    const card = board.boxes.find((b) => /^Opening/.test(b.text || '')); if (!card) return board.boxes.slice(0, 4).map((b) => b.text);
    W.wrizoPatchEntry(board.id, { boxes: board.boxes.map((b) => (b.id === card.id ? { ...b, text: 'Opening\\n' + ${J(WORDS)} } : b)) }); W.wrizoFlushNow(); return 'ok'; })()`);
  await sleep(900);
  await frame('plan-page-head-machina-1366');
  const t1 = await tab();
  const acts = t1 ? t1.rows.filter((r) => r.act) : [];
  const under = t1 ? t1.rows.filter((r) => !r.act) : [];
  ok('PH1 one head, its doors and Presets on it, no board card', !!t1 && t1.headName === 'Plan' && t1.head.every(Boolean) && t1.presets === 1 && !t1.card, t1 && { headName: t1.headName, head: t1.head, presets: t1.presets, card: t1.card });
  ok('PH2 parts are folds with no number; the rows under are numbered on through', acts.length === 3 && acts.every((r) => r.fold && r.num === '') && under.length >= 3 && J(under.map((r) => r.num)) === J(under.map((_, i) => String(i + 1))), t1 && t1.rows.map((r) => [r.act, r.num, r.name]));
  const hers = under[0];
  ok('PH3 her words under her row, three lines at most, the grey question stepped aside there and not elsewhere', worded === 'ok' && !!hers?.words && !hers.words.hint && hers.words.text === WORDS && hers.words.lines === 3 && hers.words.cut && under.slice(1).some((r) => r.words?.hint), { worded, first: hers, next: under[1] });
  // make a Section from the second row under the first part, and come back to the tab
  await ev("(() => { const li = [...document.querySelectorAll('[data-plan-row]:not([data-act])')][1]; li?.querySelector('[data-plan-part=\"new\"]')?.click(); return !!li; })()");
  await sleep(1800);
  // a Section is made by its first word
  await until("!!document.querySelector('.forward-only-editor')", 'the new Section');
  await ev("document.querySelector('.forward-only-editor').focus(); null"); await sleep(300);
  await app.cdp('Input.insertText', { text: 'Tide.' }); await sleep(1500);
  await ev("window.wrizoFlushNow(); null");
  await ev(`location.hash = '#/page/${pid}'; null`);   // the new Section opened, with a Plan of its own: back to the first
  await sleep(1500);
  await planTab();
  // SUPERSEDED (PRESETS-B, Dec 25: Fable, 5:31 pm, "a preset she has just pressed opens with its steps standing open"; no press is needed now). As it stood:
  //> await press('[data-plan-row][data-act] [data-plan-fold="closed"]', 700);
  const t2 = await tab();
  const linked = t2 ? t2.rows.filter((r) => r.linked).map((r) => r.name) : [];
  await frame('plan-page-linked-machina-1366');
  ok('PH4 no "no Section"; the row with a Section wears a link mark and no other', !!t2 && t2.nosec === 0 && !t2.saysNo && linked.length === 1 && linked[0] === under[1]?.name, t2 && { nosec: t2.nosec, saysNo: t2.saysNo, linked, rows: t2.rows.map((r) => r.name) });
  const rowAt = await at('[data-plan-row][data-act]');
  if (rowAt) { await app.mouseMove(rowAt.x, rowAt.y); await sleep(500); }
  const reach = await ev(`(() => { const li = document.querySelector('[data-plan-row][data-act]'); if (!li) return null; return ['[data-plan-fold]', '[data-row-more]'].map((s) => { const b = li.querySelector(s); if (!b) return s + ' missing'; const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return b === hit || b.contains(hit) ? 'ok' : s + ' under ' + (hit && hit.className); }); })()`);
  ok('PH7 a part\'s fold and three dots can both be pressed', J(reach) === J(['ok', 'ok']), { reach });
  const before = t2 ? t2.rows.length : 0;
  await press('[data-plan-row][data-act] [data-plan-fold="open"]', 700);
  const t3 = await tab();
  ok('PH5 a part\'s fold is pressed with the pointer and its rows go', !!t3 && t3.rows.length < before, { before, after: t3?.rows.length });
  const others = [];
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(1200);
    await planTab();
    await frame(`plan-page-head-${theme}-1366`);
    others.push(await tab());
  }
  ok('PH6 Arbor, Flux and Nomad: the same head, no board card', others.length === 3 && others.every((v, i) => v && v.theme === ['plateau', 'flux', 'nomad'][i] && v.headName === 'Plan' && v.head[4] && !v.card && !v.saysNo), others.map((v) => v && { theme: v.theme, headName: v.headName, head: v.head, card: v.card, saysNo: v.saysNo }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1400)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nPLAN-PAGE-HEAD VERIFY: PASS (${checks.length} checks)` : `\nPLAN-PAGE-HEAD VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
