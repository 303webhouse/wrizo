// WEAVE: READING AND FILING AT A CIRCLE'S TABLE, slice C (Fable, Jan 1, 8:02 pm; Jan 2, 9:33 am). Against the builders' stand-in (circle/standin.ts), pressed as she would. In Machina, wide.
//   C1  opening a page asks for its desk and opens no reading
//   C2  words she marks take a comment; half-written, it stays when she leaves and comes back, and nothing is sent
//   C3  one File: her comment goes on the words as Read anchors them, with the whole and Signed; then, and only then, what another reader left, under their name
//   C4  I've Read It opens a reading, says she has read, and gives her back the table
//   C5  a desk that will not open says Read's own line, with Try Again
//   C6  a Section she has not named lies on the table under her first words and an ellipsis
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('CIRCLE-READ-JAN2', 6, async (k) => { const { app, ev, ok } = k; await k.window(2048, 1152, 1.25); await k.fresh();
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

  await workshop(); await open(); await k.press('[data-circle-read]', 1400); const c4 = await asked(), table = await ev("[!!document.querySelector('.wz-table'), [...document.querySelectorAll('.wz-sheet')].filter((e) => /Salt Year/.test(e.innerText)).map((e) => e.innerText)[0] ?? null]");
  ok('C4 I’ve Read It: a reading, the word, and the table again', c4.indexOf('POST /pieces/s3/readings') >= 0 && c4.indexOf('POST /pieces/s3/read') > c4.indexOf('POST /pieces/s3/readings') && table[0] && !!table[1] && !/Read and Comment/i.test(table[1]), [c4, table]);

  await workshop(); await ev("localStorage.setItem('wrizo-circle-fault', 'gone'); null"); await open(); const no = await ev("[document.querySelector('.wz-reading [data-circle-out]')?.innerText ?? null, !!document.querySelector('.wz-reading-page')]");
  ok('C5 Read’s own line and Try Again, and no page made up', /door is closed/i.test(no[0] ?? '') && /try again/i.test(no[0] ?? '') && !no[1], no);

  await workshop('lone'); const name = await ev("document.querySelector('.wz-sheet.is-blank strong')?.innerText ?? null");
  ok('C6 her first words, cut at a word, and an ellipsis', /^Cooper and Maren Oake cross…$/.test(name ?? ''), name);
});
