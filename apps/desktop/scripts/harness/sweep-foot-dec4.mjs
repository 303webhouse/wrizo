// Probe (never merged): is the "next Section" link at a Page's foot seen, as the Page opens and once scrolled to its end, at 2560 in each theme? Unmarked pictures.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'sweep-foot');
fs.mkdirSync(FRAMES, { recursive: true });
const READ = `(() => { const e = document.querySelector('.reorg-part-foot-go.is-next'); if (!e) return null; const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op *= +getComputedStyle(n).opacity; const s = getComputedStyle(e);
  let sc = e.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
  return { box: [r.left, r.top, r.width, r.height].map(Math.round), opacity: Math.round(op * 100) / 100, color: s.color, text: e.textContent.trim(), onTop: !!hit && (hit === e || e.contains(hit)), over: hit ? hit.tagName + '.' + (hit.getAttribute('class') || '') : null,
    mask: (() => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const m = getComputedStyle(n).maskImage; if (m && m !== 'none') return String(n.className).slice(0, 40) + ' ' + m.slice(0, 90); } return null; })(),
    scroll: sc ? { cls: String(sc.className).slice(0, 50), left: Math.round(sc.scrollHeight - sc.clientHeight - sc.scrollTop) } : null }; })()`;
let n = 0;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'sf-1', text: ${J(['Chapter One', ...LINES].join('\n'))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'sf-2', text: 'Chapter Two\\nThe second morning.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoFlushNow(); return true; })()`);
  for (const theme of ['plateau', 'flux', 'machina']) {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-sf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/sf-1'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-part-foot') && !document.querySelector('.wz-splash')", { label: theme, timeout: 25000 });
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(2500);
    const shot = async (id) => { await sleep(900); console.log(`FOOT ${theme} ${id} ${J(await ev(READ))}`); fs.writeFileSync(path.join(FRAMES, `${theme}-${id}.png`), Buffer.from(await app.screenshot(), 'base64')); n += 1; };
    await app.mouseMove(2, 700);
    await shot('as-it-opens');
    for (let i = 0; i < 12; i += 1) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 1280, y: 700, deltaX: 0, deltaY: 600, pointerType: 'mouse' });
    await sleep(600);
    await app.mouseMove(1281, 702);
    await shot('scrolled-to-end');
  }
});
console.log(`\nSWEEP-FOOT VERIFY: PASS (${n} checks) - a probe: it ran to its end`);
process.exit(n ? 0 : 1);
