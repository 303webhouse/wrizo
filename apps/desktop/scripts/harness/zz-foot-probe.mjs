// THROWAWAY probe (FIX, Dec 3): can she see and really press the Section foot in Free Write? Prints readings and frames, then exits 1 so the output is kept. Never merge.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIFT = ['top', 'front', 'back', 'split', 'uplink'].map((p) => `plateau.${p}`).join(',');
const CFGS = [
  { name: 'Machina', theme: 'machina', q: 'reorg=1' },
  { name: 'Arbor', theme: 'plateau', q: `reorg=1&arbor2=1&reorglift=${LIFT}` },
  { name: 'Flux', theme: 'flux', q: 'reorg=1&flux3=1' },
];
const SHORT = 'First Part, the opening words.';
const LONG = Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of a longer Section, with words enough to be a line.`).join('\n');
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key') + ':' + b.textContent.trim())";
const look = (sel) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); const stage = document.querySelector('.mode-stage');
  const out = { writing: stage && stage.getAttribute('data-writing'), jacked: document.documentElement.hasAttribute('data-flux3-jacked') };
  if (!el) return Object.assign(out, { there: false });
  const r = el.getBoundingClientRect(); let o = 1; for (let n = el; n; n = n.parentElement) o *= +getComputedStyle(n).opacity;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const hit = document.elementFromPoint(cx, cy);
  let sc = el.parentElement; while (sc && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement;
  const s = sc && sc.getBoundingClientRect();
  return Object.assign(out, { there: true, x: Math.round(cx), y: Math.round(cy), top: Math.round(r.top), bottom: Math.round(r.bottom), winH: innerHeight,
    scroller: sc ? { cls: String(sc.className).slice(0, 40), top: Math.round(s.top), bottom: Math.round(s.bottom), at: Math.round(sc.scrollTop), max: sc.scrollHeight - sc.clientHeight } : null,
    opacity: +o.toFixed(2), pointerEvents: getComputedStyle(el).pointerEvents, color: getComputedStyle(el).color,
    reachable: !!hit && (el === hit || el.contains(hit)), under: hit ? String(hit.className || hit.tagName).slice(0, 50) : null }); })()`;

const frames = [];
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const say = (...a) => console.log('READ', ...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));
  const press = async (x, y) => { await app.mouseMove(x, y); await sleep(250); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const move = async () => { for (const [x, y] of [[500, 300], [560, 340], [620, 380]]) { await app.mouseMove(x, y); await sleep(80); } await sleep(1600); };
  const shot = async (name) => frames.push([name, await app.screenshot()]);
  let n = 0;
  for (const [w, h] of [[1366, 768], [1920, 1080]]) for (const cfg of CFGS) for (const [len, text] of [['short', SHORT], ['long', LONG]]) {
    const tag = `${cfg.name}-${w}-${len}`;
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await ev(`localStorage.setItem('wrizo-theme', '${cfg.theme}'); history.replaceState(null, '', '/?${cfg.q}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
    const a = `fp-${n += 1}-a`, b = `fp-${n}-b`;
    await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Doc');
      W.wrizoCreateJournalPage({ id: '${a}', text: ${JSON.stringify(text)}, createdAt: new Date().toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: '${b}', text: 'Second Part, other words.', createdAt: new Date(Date.now() + 1).toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: 1 });
      localStorage.setItem('wrizo-mode-page-${a}', 'journal'); W.wrizoFlushNow(); return true; })()`);
    await ev(`location.hash = '#/page/${a}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1800);
    const FOOT = `[data-part-go="${b}"]`;
    say(tag, 'stage', await ev(STAGE));
    say(tag, 'on opening', await ev(look(FOOT)));
    const ed = await ev("(() => { const r = document.querySelector('.forward-only-editor').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(Math.min(r.top + 40, innerHeight - 60)) }; })()");
    await press(ed.x, ed.y); await sleep(300);
    for (const ch of 'more') { await app.typeKeys(ch); await sleep(90); }
    say(tag, 'while typing', await ev(look(FOOT)));
    await sleep(5000);
    say(tag, 'stopped 5s', await ev(look(FOOT)));
    await move();
    let at = await ev(look(FOOT));
    say(tag, 'mouse moved', at);
    if (w === 1366 && len === 'short') await shot(`${tag}-moved`);
    if (at.there && !at.reachable) {
      for (let i = 0; i < 6; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: ed.x, y: Math.round(h / 2), deltaX: 0, deltaY: 600 }); await sleep(250); }
      await sleep(900); await move();
      at = await ev(look(FOOT));
      say(tag, 'after wheel to the end', at);
      if (w === 1366) await shot(`${tag}-wheeled`);
    }
    say(tag, 'sections count', await ev(look('[data-top-part-count]')));
    if (len === 'short') {
      const c = await ev(look('[data-top-part-count]'));
      if (c.there) { await press(c.x, c.y); await sleep(800); say(tag, 'count pressed: list row', await ev(look(`[data-top-parts-drop] [data-part-row="${b}"]`))); if (w === 1366) await shot(`${tag}-count`); await press(c.x, c.y); await sleep(500); }
      await move(); at = await ev(look(FOOT));
    }
    if (at.there && at.reachable) {
      await press(at.x, at.y); await sleep(2500);
      say(tag, 'real press', { hash: await ev('location.hash'), arrived: await ev(`location.hash.indexOf('${b}') >= 0`), stage: await ev(STAGE) });
    } else say(tag, 'real press', 'not tried: not reachable');
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); }
for (const [name, data] of frames) console.log(`FRAME ${name} ${data}`);
console.log('\nZZ-FOOT-PROBE VERIFY: FAIL - a probe, exits 1 on purpose');
process.exit(1);
