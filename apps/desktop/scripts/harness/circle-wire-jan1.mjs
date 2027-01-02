// WORKSHOP'S RIGHT SIDE, WIRED (WEAVE; Fable, Dec 30, 10:56 pm and Jan 1, 2:19 am). Slices A and B against the builders' stand-in (circle/standin.ts), pressed as she would. In Machina, wide.
//   W1  coming in: a writer Read does not know is asked what to call her, sees the charter, and then has the window she had pressed for
//   W2  she starts a circle that reads blind: the link stands there, and at its table her page says Yours
//   W3  she joins by an invitation: she sees whose and how it reads before she joins
//   W4  she sends a Page: the window names who will see it, and shuts when it has gone
//   W5  she reports a comment and is told
//   W6  where readers choose, she signs or not, and is shown what the writer will see
//   W7  Read out of reach: the calm line and Try Again, and no table made up; with Read back, Try Again brings it
//   W8  a slow Read: nothing at first, then the bare table with nothing to press, then the calm line
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('CIRCLE-WIRE-JAN1', 11, async (k) => { const { app, ev, ok } = k; await k.window(2048, 1152, 1.25); await k.fresh();
  // `press` is her own press of Show My Circles: until then nothing is asked of Read (W0)
  const workshop = async (key, fault, wait = "!!document.querySelector('[data-circle] .wz-table, [data-circle] .wz-page-side')", press = true, keep = false) => {
    await ev(`${keep ? '' : "localStorage.removeItem('wrizo-circle-in'); "}localStorage.setItem('wrizo-circle', '${key}'); ${fault ? `localStorage.setItem('wrizo-circle-fault', '${fault}')` : "localStorage.removeItem('wrizo-circle-fault')"}; null`); await k.go('zp', { theme: 'machina', tone: 'dark' }); await sleep(900);
    await ev("[...document.querySelectorAll('button')].find((e) => /^workshop$/i.test((e.getAttribute('aria-label') || e.textContent || '').trim()))?.click(); null");
    await app.waitFor("!!document.querySelector('[data-circle]')", { label: 'the side', timeout: 12000 }).catch(() => {}); if (press) { await sleep(300); await ev("document.querySelector('[data-circle-show]')?.click(); null"); await sleep(200); } if (wait) { await app.waitFor(wait, { label: 'what it shows', timeout: 12000 }).catch(() => {}); await sleep(700); } };
  const type = async (words) => { for (const ch of words) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(8); } };
  const win = () => ev("document.querySelector('[data-circle-win]')?.innerText ?? null");

  const asked = () => ev("[(globalThis.wrizoCircleAsked ?? []), performance.getEntriesByType('resource').filter((e) => e.name.includes('/api/read')).length]");
  await workshop('1', null, undefined, false); await sleep(1500); const quiet = await asked();
  const doors = await ev("[!!document.querySelector('[data-circle-start]'), !!document.querySelector('[data-circle-join]'), document.querySelector('[data-circle-show]')?.innerText ?? null]");
  ok('W0 the Workshop opens with its two doors and Show My Circles, and asks nothing', quiet[0].length === 0 && quiet[1] === 0 && doors[0] && doors[1] && /show my circles/i.test(doors[2] ?? ''), [quiet, doors]);
  await k.press('[data-circle-show]', 900); const pressed = await asked();
  await workshop('1', null, undefined, false, true); const kept = await ev("[document.querySelector('.wz-table-name h2')?.innerText ?? null, !!document.querySelector('[data-circle-show]')]");
  ok('W9 pressed, it asks who she is first; and this browser remembers her circle', pressed[0][0] === 'GET /me' && /Night Ferry/i.test(kept[0] ?? '') && !kept[1], [pressed, kept]);
  await workshop('new', null, "!!document.querySelector('[data-circle-win=arrive]')"); const named = await win();
  ok('W10 unknown to Read and pressed, she is asked her name', /call you/i.test(named ?? ''), named);

  await workshop('new', null, undefined, false); await k.press('[data-circle-start]', 700); await sleep(500); const first = await win(); await k.press('[data-circle-win=arrive] input', 200); await type('Wren'); await k.press('[data-circle-win=arrive] [type=submit]', 900);
  const inside = await ev("[document.querySelector('[data-circle-win]')?.getAttribute('data-circle-win') ?? null, !!document.querySelector('[data-circle-start]')]");
  ok('W1 asked what to call her, with the charter; then what she had pressed for', /call you/i.test(first ?? '') && /How We Read Here/i.test(first ?? '') && inside[0] === 'start' && inside[1], [first, inside]);

  await workshop('none'); await k.press('[data-circle-start]', 600); await k.press('[data-circle-win=start] input', 200); await type('Blind Oars'); await k.press('.wz-circle-kinds button:nth-child(2)', 300); await k.press('[data-circle-win=start] [type=submit]', 900);
  const link = await ev("document.querySelector('.wz-circle-link')?.innerText ?? null"); await k.press('[data-circle-win=invite] .wz-circle-win-acts button[type=button]', 900);
  const blind = await ev("[document.querySelector('.wz-table-name h2')?.innerText, document.querySelector('.wz-seat[data-you] .wz-seat-who')?.innerText]");
  ok('W2 the link stands; the circle reads blind and her page says Yours', /#invite=/.test(link ?? '') && /Blind Oars/i.test(blind[0] ?? '') && /yours/i.test(blind[1] ?? ''), [link, blind]);

  await workshop('none'); await k.press('[data-circle-join]', 600); await k.press('[data-circle-win=join] input', 200); await type('an-example-invitation-key-0000'); await k.press('[data-circle-win=join] [type=submit]', 800); const look = await win(); await k.press('[data-circle-win=join] [type=submit]', 900);
  const joined = await ev("[!!document.querySelector('[data-circle-win]'), document.querySelector('.wz-table-name h2')?.innerText ?? null]");
  ok('W3 whose it is and how it reads, then she is at its table', /Lantern Table/i.test(look ?? '') && /Bo Lindqvist/.test(look ?? '') && /signs or not/i.test(look ?? '') && !joined[0] && /Lantern Table/i.test(joined[1] ?? ''), [look, joined]);

  await workshop('1'); await k.press('[data-circle-send]', 900); const send = await win(); await k.press('[data-circle-win=send] [type=submit]', 1200); const shut = await ev("!!document.querySelector('[data-circle-win]')");
  ok('W4 the window names who will see it, and shuts when it has gone', /Night Ferry/i.test(send ?? '') && /Mara Quay/.test(send ?? '') && !shut, [send, shut]);

  await workshop('sent'); await k.press('[data-circle-report]', 700); const told = await ev("document.querySelector('.wz-comment-told')?.innerText ?? null");
  ok('W5 a report is acknowledged', /reported/i.test(told ?? ''), told);

  await workshop('1'); await k.press('.wz-sheet[data-asks]', 900); await k.press('.wz-reading footer textarea', 200); await type('It turned.'); await sleep(200);
  const signed = await ev("document.querySelector('.wz-reading-signed')?.innerText ?? null"); await k.press('[data-circle-signed]', 300); const unsigned = await ev("document.querySelector('.wz-reading-signed')?.innerText ?? null");
  // SUCCESSOR (WEAVE, Jan 2): Read's desk now says the made-up name an unsigned comment carries, so that is what she is shown. The old line, verbatim:
  //> ok('W6 she signs or not, and is shown what the writer will see', /Mara Quay/.test(signed ?? '') && /reader in this circle/i.test(unsigned ?? ''), [signed, unsigned]);
  ok('W6 she signs or not, and is shown what the writer will see', /Mara Quay/.test(signed ?? '') && /Plain Heron/.test(unsigned ?? '') && !/Mara Quay/.test(unsigned ?? ''), [signed, unsigned]);

  await workshop('1', 'down', "!!document.querySelector('[data-circle-out]')"); const out = await ev("[document.querySelector('[data-circle-out]')?.innerText ?? null, !!document.querySelector('.wz-table')]");
  await ev("localStorage.removeItem('wrizo-circle-fault'); null"); await k.press('[data-circle-out] button', 1200); const back = await ev("document.querySelector('.wz-table-name h2')?.innerText ?? null");
  ok('W7 the calm line and Try Again; then her circle', /can.t be reached/i.test(out[0] ?? '') && !out[1] && /Night Ferry/i.test(back ?? ''), [out, back]);

  await workshop('1', 'slow', null); const at0 = await ev("document.querySelector('.wz-circle-body')?.childElementCount ?? null"); await sleep(2500);
  const at2 = await ev("[document.querySelector('.wz-table')?.getAttribute('data-table') ?? null, !!document.querySelector('[data-circle-start]')]"); await sleep(7000); const at9 = await ev("document.querySelector('[data-circle-out]')?.innerText ?? null");
  ok('W8 nothing, then the bare table with nothing to press, then the line', at0 === 0 && at2[0] === 'bare' && !at2[1] && /can.t be reached/i.test(at9 ?? ''), [at0, at2, at9]);
});
