// WEAVE: READING AND FILING AT A CIRCLE'S TABLE, slice C (Fable, Jan 1, 8:02 pm; Jan 2, 9:33 am). Against the builders' stand-in (circle/standin.ts), pressed as she would. In Machina, wide.
//   C1  opening a page asks for its desk and opens no reading
//   C2  words she marks take a comment; half-written, it stays when she leaves and comes back, and nothing is sent
//   C3  one File: her comment goes on the words as Read anchors them, with the whole and Signed; then, and only then, what another reader left, under their name
//   C4  I've Read It opens a reading and says she has read: the sheet says so in Read's own line, and the table no longer asks
//   C5  a desk that will not open says Read's own line, with Try Again
//   C6  a Section she has not named lies on the table under her first words and an ellipsis
//   C7  what cannot be sent stays as she wrote it, with one line that says why (no answer; signed out; taken back)
//   C8  an answer lost on the way: pressed again, it is there once and not twice
//   C9  a piece that will not open shows her the words she had kept
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('CIRCLE-READ-JAN2', 9, async (k) => { const { app, ev, ok } = k; await k.window(2048, 1152, 1.25); await k.fresh();
  await ev("window.wrizoCreateJournalPage({ id: 'lone', text: 'Cooper and Maren Oake cross the frozen harbour at night carrying two lanterns and a map', createdAt: '2026-04-07T00:00:00.000Z', source: 'page', origin: 'system' }); null");
  const workshop = async (id = 'zp') => {
    await ev("localStorage.removeItem('wrizo-circle-in'); localStorage.removeItem('wrizo-circle-fault'); localStorage.setItem('wrizo-circle', '1'); null"); await k.go(id, { theme: 'machina', tone: 'dark' }); await sleep(900);
    await ev("[...document.querySelectorAll('button')].find((e) => /^workshop$/i.test((e.getAttribute('aria-label') || e.textContent || '').trim()))?.click(); null");
    await app.waitFor("!!document.querySelector('[data-circle]')", { label: 'the side', timeout: 12000 }).catch(() => {}); await sleep(300); await ev("globalThis.wrizoCircleAsked = []; document.querySelector('[data-circle-show]')?.click(); null"); await app.waitFor("!!document.querySelector('.wz-sheet[data-asks]')", { label: 'the table', timeout: 12000 }).catch(() => {}); await sleep(600); };
  const type = async (words) => { for (const ch of words) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(8); } };
  const asked = () => ev("globalThis.wrizoCircleAsked ?? []");
  const mark = async (from, to) => {   // her own drag over the first line, from one character to another
    const r = await ev(`(() => { const p = document.querySelector('.wz-reading-page [data-para]'); if (!p) return null; const at = (n) => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let left = n, x; while ((x = w.nextNode())) { if (left <= x.length) return [x, left]; left -= x.length; } return null; }; const g = document.createRange(); g.setStart(...at(${from})); g.setEnd(...at(${to})); const q = g.getClientRects()[0]; return [q.left + 1, q.right - 1, q.top + q.height / 2, g.toString()]; })()`);
    if (!r) return null; const y = Math.round(r[2]), a = Math.round(r[0]), b = Math.round(r[1]);
    await app.mouseMove(a, y); await sleep(60); await app.mouseDown(a, y); for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(a + ((b - a) * i) / 8), y, button: 'left', buttons: 1 }); await sleep(20); } await app.mouseUp(b, y); await sleep(350); return r[3]; };
  const open = async () => { await k.press('.wz-sheet[data-asks]', 900); };
  const page = () => ev("[document.querySelector('.wz-remark textarea')?.value ?? null, document.querySelector('.wz-reading footer textarea')?.value ?? null, Object.keys(localStorage).filter((x) => x.startsWith('wrizo-circle-draft:')).length]");

  await workshop(); await open(); const c1 = await asked();
  ok('C1 the desk is asked for, and no reading is opened', c1.includes('GET /pieces/s3/desk') && !c1.some((x) => x.startsWith('POST /pieces')), c1);

  const words = await mark(10, 24); await k.press('[data-circle-comment]', 400); await type('Twice is good.'); await k.press('.wz-reading footer textarea', 200); await type('Keep him.'); await sleep(200);
  await k.press('.wz-reading-back', 600); await open(); const kept = await page(), c2 = await asked();
  ok('C2 half-written, it stays; nothing is sent', !!words && kept[0] === 'Twice is good.' && kept[1] === 'Keep him.' && kept[2] === 1 && !c2.some((x) => x.startsWith('POST')), [words, kept, c2]);

  await k.press('[data-circle-file]', 1400);
  const filed = await ev("[globalThis.wrizoCircleFiled ?? null, [...document.querySelectorAll('.wz-remark')].map((e) => e.innerText), document.querySelector('.wz-reading-whole')?.innerText ?? null, !!document.querySelector('.wz-reading textarea'), Object.keys(localStorage).filter((x) => x.startsWith('wrizo-circle-draft:')).length]");
  const sent = filed[0]?.comments?.[0];
  ok('C3 one File, anchored on her words, signed; then what another reader left, by name', !!sent && sent.anchor.quote === words?.trim() && typeof sent.anchor.before === 'string' && sent.anchor.after.length > 0 && sent.body === 'Twice is good.' && filed[0].whole === 'Keep him.' && filed[0].signed === true && filed[1].some((x) => /Noor Haddad/.test(x)) && filed[1].some((x) => /Twice is good/.test(x)) && /Keep him/.test(filed[2] ?? '') && !filed[3] && filed[4] === 0, filed);

  await workshop(); await open(); await k.press('[data-circle-read]', 1400); const said = await ev("document.querySelector('[data-circle-said]')?.innerText ?? null"); await k.press('.wz-reading-back', 900); const c4 = await asked(), table = await ev("[!!document.querySelector('.wz-table'), [...document.querySelectorAll('.wz-sheet')].filter((e) => /Salt Year/.test(e.innerText)).map((e) => e.innerText)[0] ?? null]");
  ok('C4 I’ve Read It: a reading, Read’s own line, and the table asks no more', c4.indexOf('POST /pieces/s3/readings') >= 0 && c4.indexOf('POST /pieces/s3/read') > c4.indexOf('POST /pieces/s3/readings') && said === 'You said you’ve read it.' && table[0] && !!table[1] && !/Read and Comment/i.test(table[1]), [c4, said, table]);

  await workshop(); await ev("localStorage.setItem('wrizo-circle-fault', 'gone'); null"); await open(); const no = await ev("[document.querySelector('.wz-reading [data-circle-out]')?.innerText ?? null, !!document.querySelector('.wz-reading-page')]");
  ok('C5 a line and Try Again, and no page made up', /taken back/i.test(no[0] ?? '') && /try again/i.test(no[0] ?? '') && !no[1], no);

  await workshop('lone'); const name = await ev("document.querySelector('.wz-sheet.is-blank strong')?.innerText ?? null");
  ok('C6 her first words, cut at a word, and an ellipsis', /^Cooper and Maren Oake cross…$/.test(name ?? ''), name);
  const fault = (f) => ev(f ? `localStorage.setItem('wrizo-circle-fault', '${f}'); null` : "localStorage.removeItem('wrizo-circle-fault'); null");
  const clear = () => ev("for (const x of Object.keys(localStorage)) if (x.startsWith('wrizo-circle-draft:')) localStorage.removeItem(x); null");
  const write = async () => { await clear(); await workshop(); await open(); await mark(10, 24); await k.press('[data-circle-comment]', 400); await type('Twice is good.'); await sleep(200); };
  const now = () => ev("[document.querySelector('[data-circle-no]')?.innerText ?? null, document.querySelector('.wz-remark textarea')?.value ?? null, Object.keys(localStorage).filter((x) => x.startsWith('wrizo-circle-draft:')).length]");
  const lines = [];
  for (const [f, re] of [['down', /can.t be reached/i], ['signedout', /signed out/i], ['taken', /taken back/i]]) { await write(); await fault(f); await k.press('[data-circle-file]', 1200); const got = await now(); lines.push([f, re.test(got[0] ?? '') && /kept here/i.test(got[0] ?? '') && got[1] === 'Twice is good.' && got[2] === 1, got]); await fault(null); }
  ok('C7 it stays as she wrote it, and one line says why', lines.every((x) => x[1]), lines);

  await write(); await fault('lost'); await k.press('[data-circle-file]', 1200); await fault(null); await k.press('[data-circle-file]', 1600);
  const once = await ev("[[...document.querySelectorAll('.wz-remark:not([data-theirs])')].map((e) => e.innerText.trim()), !!document.querySelector('.wz-reading textarea'), Object.keys(localStorage).filter((x) => x.startsWith('wrizo-circle-draft:')).length, (globalThis.wrizoCircleAsked ?? []).filter((x) => x.endsWith('/file')).length]");
  ok('C8 sent once: her comment is there one time, and nothing is left to send', once[0].length === 1 && once[0][0] === 'Twice is good.' && !once[1] && once[2] === 0 && once[3] === 2, once);

  await write(); await k.press('.wz-reading-back', 600); await fault('taken'); await open();
  const held = await ev("[document.querySelector('[data-circle-held]')?.innerText ?? null, document.querySelector('.wz-reading [data-circle-out]')?.innerText ?? null]"); await fault(null);
  ok('C9 her words are shown, to copy', /Twice is good/.test(held[0] ?? '') && /kept here/i.test(held[0] ?? '') && /taken back/i.test(held[1] ?? ''), held);
});
