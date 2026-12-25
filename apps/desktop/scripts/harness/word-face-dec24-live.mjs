// A WORD'S CARD SHOWS WHAT IT MEANS, LIVE (PRESETS-B; Fable, Dec 24, 3:16 pm). A Board seeded through the app's own seams; the Cards as they are drawn.
//   W1  a Word's Card carries its meaning on its face; a Word with none, and a Person's Card with such a field, carry nothing
//   W2  the Card's words stay hers alone: the meaning is never text of the Card
//   W3  the meaning is cut at two lines: a very long one stands no taller than a two-line one, and a one-line one is shorter
//   W4  drawing only: what is saved on the Board is what was seeded
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/word-face-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 4;
const AT = '2026-04-01T00:00:00.000Z';
const TWO = 'What the tide leaves on the stones: weed, rope, broken pots and the small things a town has lost and will not ask after.';
const LONG = Array.from({ length: 6 }, () => TWO).join(' ');
const card = (id, x, y, text, kind, means) => ({ id, kind: 'text', x, y, w: 0.22, h: 0.02, z: 1, text, cardKind: kind, ...(means ? { fields: { means } } : {}), updatedAt: AT });
const BOXES = [
  card('w-two', 0.03, 0.04, 'Tidewrack', 'word', TWO),
  card('w-long', 0.27, 0.04, 'Wrackline', 'word', LONG),
  card('w-one', 0.51, 0.04, 'Slack', 'word', 'Still\nwater.'),
  card('w-none', 0.75, 0.04, 'Neap', 'word'),
  card('p-one', 0.03, 0.25, 'Nora', 'person', 'Not a Word.'),
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'b-words', text: 'Words', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${J(BOXES)} }); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const open = async () => {
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/b-words'); null");
    await app.reload();
    await soft("!!document.querySelector('.board-canvas .board-text') && !document.querySelector('.wz-splash')", 20000);
    await sleep(1500);
  };
  const faces = () => ev(`(() => ${J(BOXES.map((b) => b.id))}.map((id) => {
    const e = document.querySelector('[data-box-id="' + id + '"] .board-text') || [...document.querySelectorAll('.board-text')].find((x) => (x.textContent || '').startsWith(${J(Object.fromEntries(BOXES.map((b) => [b.id, b.text])))}[id]));
    if (!e) return { id, gone: true };
    const after = getComputedStyle(e, '::after');
    return { id, means: e.getAttribute('data-means'), words: e.textContent, h: Math.round(e.getBoundingClientRect().height), clamp: after.webkitLineClamp, content: after.content.slice(0, 60) };
  }))()`);

  await open();
  const f = await faces();
  const by = Object.fromEntries(f.map((x) => [x.id, x]));
  await shot('word-face-machina-1366');
  ok('W1: a Word’s Card carries its meaning on its face; a Word with none, and a Person’s Card with such a field, carry nothing',
    by['w-two']?.means === TWO && by['w-long']?.means === LONG && by['w-one']?.means === 'Still water.' && !by['w-none']?.gone && by['w-none']?.means === null && !by['p-one']?.gone && by['p-one']?.means === null
    && by['w-two']?.content.startsWith('"What the tide'), f.map((x) => [x.id, x.means && x.means.slice(0, 20), x.content]));
  ok('W2: the Card’s words stay hers alone: the meaning is never text of the Card', BOXES.every((b) => by[b.id]?.words === b.text), f.map((x) => x.words));
  ok('W3: the meaning is cut at two lines: a very long one stands no taller than a two-line one, a one-line one is shorter, and none shorter still',
    by['w-two']?.clamp === '2' && Math.abs(by['w-long'].h - by['w-two'].h) <= 1 && by['w-two'].h - by['w-one'].h >= 8 && by['w-one'].h - by['w-none'].h >= 8, f.map((x) => [x.id, x.h, x.clamp]));
  const saved = await ev("(() => { window.wrizoFlushNow(); return ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'b-words') || {}).boxes || []).filter((x) => !x.deletedAt && x.kind === 'text').map((x) => [x.id, x.text, x.cardKind, x.fields?.means ?? null]); })()");
  ok('W4: drawing only: what is saved on the Board is what was seeded', J(saved) === J(BOXES.map((b) => [b.id, b.text, b.cardKind, b.fields?.means ?? null])), saved.map((x) => [x[0], x[1]]));

  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); window.wrizoFlushNow(); null`);
    await open();
    await shot(`word-face-${theme}-1366`);
  }
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nWORD-FACE VERIFY: PASS (${checks.length} checks)` : `\nWORD-FACE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
