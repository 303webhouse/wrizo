// INK, a measure only (never a tip). A one-off look (Nick's Dec 2 note C8: "the first column is cut off at the left edge"): a Flux Board in the column view, three columns,
// at 2560 and 1920: at rest, with the Front menu open, and with the rail's Boards pop-out open. Reads the first column's left edge and saves a frame.

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};

const READ = `(() => {
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const lane = document.querySelector('.board-storyboard .board-lane');
  if (!lane) return { none: true };
  const r = lane.getBoundingClientRect();
  const over = [8, 30, Math.min(80, r.height - 4)].map((dy) => { const e = document.elementFromPoint(Math.max(0, r.left + 1.5), r.top + dy); return !e ? 'nothing' : lane.contains(e) ? 'itself' : (e.className && String(e.className).slice(0, 60)) || e.tagName; });
  const clips = [];
  for (let n = lane.parentElement; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.overflowX !== 'visible') { const b = n.getBoundingClientRect(); clips.push({ cls: String(n.className).slice(0, 40), left: Math.round(b.left), scrollLeft: Math.round(n.scrollLeft), w: Math.round(n.clientWidth), sw: n.scrollWidth, cut: r.left < b.left - 0.5 }); } }
  const head = lane.querySelector('[class*="lane-title"], [class*="lane-head"], header, input');
  return { lane: R(lane), head: R(head), headText: head ? (head.value || head.textContent || '').trim().slice(0, 30) : null, over, clips };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const clickAt = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); return true; };
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 45000 });
  await ev(`(() => { const W = window; const m = W.wrizoCreateProject('The Mill');
    const card = (n, lane, y) => ({ id: 'c8-k' + n, kind: 'text', x: 0.04, y, w: 0.24, h: 0.12, z: n, text: 'The mill floods ' + n + '\\nThe sandbags hold until noon.', laneId: lane });
    W.wrizoCreateJournalPage({ id: 'c8-b', text: 'Plot', createdAt: '2026-04-01T00:00:00.000Z', origin: 'project', projectId: m.id, source: 'page', pageType: 'board',
      boxes: [card(1, 'l1', 0.06), card(2, 'l1', 0.24), card(3, 'l2', 0.42), card(4, 'l3', 0.6), { id: 'c8-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes: [{ id: 'l1', title: 'Cards 1' }, { id: 'l2', title: 'Cards 2' }, { id: 'l3', title: 'Cards' }] }] });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
  for (const [w, h] of [[2560, 1440], [1920, 1080]]) {
    for (const state of ['rest', 'front', 'popout']) {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'"); await sleep(300);
      await ev("history.replaceState(null, '', '/#/page/c8-b'); null");
      await app.reload();
      await app.waitFor("!!document.querySelector('.board-box .board-text, .board-storyboard .board-lane')", { label: 'the Board', timeout: 30000 });
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
      await sleep(1200);
      if (!(await ev("!!document.querySelector('.board-storyboard .board-lane')"))) await clickAt('.show-as-btn[data-view="storyboard"]');   // the Board keeps the view she left it in
      await sleep(1200);
      let pressed = null;
      if (state === 'front') pressed = await clickAt('.wz-sliver-grip');
      if (state === 'popout') {
        if (await ev("!!document.querySelector('.wz-sliver-grip[data-open=true], .wz-sliver-grip[data-docked=true]')")) { await clickAt('.wz-sliver-grip'); await sleep(900); }   // the Front menu stays open across a reload: close it
        const mark = await ev("(() => { const b = [...document.querySelectorAll('button')].find((x) => /^Boards[0-9]*$/.test(x.textContent.replace(/[^A-Za-z0-9]/g, '')) && x.getBoundingClientRect().left < 100); if (!b) return false; b.setAttribute('data-ink-rail', ''); return true; })()");
        pressed = mark && await clickAt('[data-ink-rail]');
      }
      await sleep(1800);
      await app.mouseMove(Math.round(w / 2), h - 20);
      await sleep(300);
      out[`${w}-${state}`] = { theme: await ev("document.documentElement.getAttribute('data-theme')"), pressed, ...(await ev(READ)) };
      out[`${w}-${state}`].open = await ev("[...document.querySelectorAll('.wz-sliver-grip, .wz-tutor-grip, .desk-rail [aria-expanded=true], [class*=popout], [class*=cascade-panel]')].filter((e) => e.getBoundingClientRect().width > 1).map((e) => [String(e.className).slice(0, 30), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().right), e.getAttribute('data-open')])");
      console.log(`C8 ${w}-${state} ` + JSON.stringify(out[`${w}-${state}`]));
    }
  }
  return [];
});
const took = Object.values(out).filter((v) => v.theme === 'flux' && !v.none).length;
console.log(took === 6 ? 'INK-C8-BOARD VERIFY: PASS (the measure was taken)' : `INK-C8-BOARD VERIFY: FAIL - only ${took} of 6 states were read`);
process.exit(took === 6 ? 0 : 1);
