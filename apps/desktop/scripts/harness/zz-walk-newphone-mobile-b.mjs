await step('U2 the way to an account', async () => {
  if (!(await press({ sel: '.wz-phonefront-signin' }, 2000))) await press({ text: 'Sign in' }, 2000);
  await see('signin');
  log('   any way to make an account here: ' + (await ev(`[...document.querySelectorAll('.wz-popout button, .wz-popout a')].map((e) => e.innerText.trim()).join(' | ')`)));
  log('   the field font: ' + (await ev(`getComputedStyle(document.querySelector('.wz-popout input[name=email]')).fontSize`)) + ' (an iPhone zooms the page into a field under 16px)');
  log('   "Full Screen" can be pressed: ' + (await ev(`(() => { const e = [...document.querySelectorAll('button, a')].find((x) => /full screen/i.test(x.getAttribute('aria-label') || x.innerText || '')); if (!e) return 'not there'; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === e || e.contains(h) ? 'yes' : 'no, ' + String(h && h.className).slice(0, 40) + ' lies on it'; })()`)));
  // she has no way to make one on the phone, so it is made as her computer would make it (without the hundred words it asks there first)
  const reg = await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...WHO, name: 'Nell', code: invite, adult: true }) });
  log('   an account made elsewhere: ' + reg.status);
});

await step('U3 she signs in on the phone', async () => {
  await press({ sel: '.wz-popout input[name=email]' }, 600); await kb(true); log('   email field, keys up: ' + JSON.stringify(await field())); await type(WHO.email); await shot('signin-keys');
  await press({ sel: '.wz-popout input[name=password]' }, 600); log('   password field: ' + JSON.stringify(await field())); await type(WHO.password);
  log('   the button while the keys stand: ' + JSON.stringify(await ev(`(() => { const b = document.querySelector('.wz-popout button[type=submit]'); if (!b) return null; const r = b.getBoundingClientRect(); return { bottom: Math.round(r.bottom), win: innerHeight }; })()`)));
  await kb(false);
  await press({ sel: '.wz-popout button[type=submit]' }, 9000);
  await see('signed-in');
  for (let i = 0; i < 4; i += 1) {
    if (await ev(`!!document.querySelector('.forward-only-editor, [contenteditable="true"], textarea')`)) break;
    const went = (await press({ text: 'Start in Machina' }, 4000)) || (await press({ text: 'Write' }, 4000)) || (await press({ text: 'Start Writing' }, 4000)) || (await press({ text: 'New' }, 3500)) || (await press({ text: 'Continue' }, 3000));
    await see('toward-writing-' + i);
    if (!went) break;
  }
  log('   now at ' + (await ev('location.pathname + location.hash')));
});

await step('U4 the first hundred words, the keys standing', async () => {
  const at = await locate({ sel: '.forward-only-editor, [contenteditable="true"], textarea' });
  log('   the place to write: ' + JSON.stringify(at && { y: Math.round(at.y), h: Math.round(at.h), w: Math.round(at.w) }));
  if (at) await tapAt(at.x, Math.min(at.y, 500), 900);
  await kb(true);
  await see('write-keys-up');
  for (let i = 0; i < SENTENCES.length; i += 1) {
    await type(SENTENCES[i]); await enter(); await sleep(700);
    log(`   after sentence ${i + 1}: words ${await words()}; caret ${JSON.stringify(await caret())}`);
    if (i === 1 || i === 4) await shot('writing-' + (i + 1));
  }
  await sleep(3500);
  await shot('writing-faded');
  await kb(false); await sleep(1200);
  await see('written');
});

await step('U5 saved: what the account holds', async () => {
  await sleep(12000);
  log('   the server holds: ' + JSON.stringify(await server_words()));
});

await step('U6 on the phone again, later', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(7000);
  await see('phone-again');
  log('   now at ' + (await ev('location.pathname + location.hash')));
});

await step('U7 the phone companion, signed in', async () => {
  await cdp('Page.navigate', { url: BASE + '/m/' }); await sleep(9000);
  await see('m-signed-in');
  log('   its words: ' + (await ev(`(document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 400)`)));
  if (await press({ sel: '[data-write]' }, 2500)) {
    await press({ sel: '[data-write-page]' }, 600); await kb(true); await see('m-writing-keys');
    await type('Written in the phone app: the smoker goes out if you leave it standing.'); await sleep(900);
    log('   companion caret: ' + JSON.stringify(await caret()));
    await shot('m-written-keys'); await kb(false);
    await press({ sel: '[data-done]' }, 6000); await see('m-after-done');
    log('   the server holds now: ' + JSON.stringify(await server_words()));
  }
});

const forget = async () => { await cdp('Page.navigate', { url: 'about:blank' }); await sleep(800); await cdp('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' }); await cdp('Network.clearBrowserCookies'); };

await step('U8 found again on the desk', async () => {
  await forget();
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', platform: 'Windows' });
  size = { w: 1366, h: 768 };
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(8000);
  await see('desk-first');
  if (!(await press({ sel: '.wz-arrival-signin' }, 2000))) await press({ text: 'Sign in' }, 2000);
  await press({ sel: '.wz-popout input[name=email]' }, 400); await type(WHO.email);
  await press({ sel: '.wz-popout input[name=password]' }, 400); await type(WHO.password);
  await press({ sel: '.wz-popout button[type=submit]' }, 9000);
  await see('desk-signed-in');
  if (await press({ text: 'Start in Machina' }, 4000)) await see('desk-after-look');
  if (!(await ev(`(document.body.innerText || '').includes('My mother kept bees')`))) { await press({ text: 'Pages' }, 2500); await see('desk-pages'); }
  log('   her words on the desk: ' + (await ev(`(document.body.innerText || '').includes('My mother kept bees')`)));
});

await step('U9 the companion on a phone that was never signed in', async () => {
  await forget();
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await turn(390, 844);
  await cdp('Page.navigate', { url: BASE + '/m/' }); await sleep(8000);
  await see('m-signed-out');
  log('   its words: ' + (await ev(`(document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 300)`)));
});

await step('end', async () => { while (faults.length) log('   ! ' + faults.shift()); });
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
try { proc.kill('SIGKILL'); server.kill('SIGKILL'); } catch {}
log('\nWALK-NEWPHONE-MOBILE-B VERIFY: PASS (a walk, read by a person)');
process.exit(0);
