// WHAT WAS READ, AND A SIGNAL THAT HANGS (Fable, Dec 26, 4:40 pm, on the 6,000-word walk): under an answer the panel says what was read for it; and after 90 seconds with nothing back she has "Try again"
// and her question in the box again. The Tutor is the harness double: no model is called.
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/what-was-read-dec26.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 600)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SENTENCE = 'Ilse counted the sandbags twice and found one missing before the water rose again.';
const LONG = Array.from({ length: 400 }, (_, i) => `${SENTENCE} (${i + 1})`).join(' ');
const SHORT = 'The lantern had been dark for nine days.';

try {
  // the wait she is given: ninety seconds (read where it is kept, so the check need not sit it)
  const api = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'store', 'api.ts'), 'utf8');
  ok('W0 she is given her question back after ninety seconds', /const ASK_WAIT_MS = 90_000;/.test(api));
  await withHarness(async (app) => {
    const ev = (js) => { return app.evalJs(js); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','8'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { for (const [id, text] of [['wr-long', ${JSON.stringify(LONG)}], ['wr-short', ${JSON.stringify(SHORT)}]]) window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-wr-long', 'draft'); localStorage.setItem('wrizo-mode-page-wr-short', 'draft'); return null; })()`);
    const open = async (id) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}')`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: id, timeout: 30000 });
      await sleep(900);
      await ev("fetch('/api/_tutor_mode', { method: 'POST', body: JSON.stringify({ configured: true, reply: 'Which of those nights matters most to you?' }) })");
      await menuAt(app, 'right', 'tutor');
      await sleep(600);
    };
    const panel = () => { return ev("(() => { const p = document.querySelector('.wz-tutor-convo'); return p ? { asked: [...p.querySelectorAll('.wz-tutor-msg-writer')].map((x) => x.textContent.trim()), answers: p.querySelectorAll('.wz-tutor-msg-tutor').length, read: p.querySelector('[data-read-said]')?.textContent ?? null, status: [...p.querySelectorAll('.wz-tutor-convo-status')].map((x) => x.textContent.trim()), retry: !!p.querySelector('.wz-tutor-retry'), box: p.querySelector('.wz-tutor-convo-input')?.value ?? null } : null; })()"); };
    const sent = () => { return ev("fetch('/api/_state').then((r) => r.json()).then((s) => { const d = s.lastTutorChatBody?.delta; return { delta: d === undefined ? null : d, count: s.tutorChatCount }; })"); };
    const ask = async (q, wait = 1500) => { await ev("document.querySelector('.wz-tutor-convo-input').focus()"); if (q) await app.type(q); await sleep(150); await app.key('Enter'); await sleep(wait); };

    await open('wr-long');
    await ask('What is weakest here?');
    let p = await panel(), s = await sent();
    const words = String(s.delta || '').split('\n').slice(1).join(' ').split(/\s+/).filter(Boolean).length;
    const said = Number((p.read || '').replace(/[^0-9]/g, ''));
    ok('W1 a long Page, first ask: it says how many of the last words were read', /^It read the last [\d,]+ words of this Page\.$/.test(p.read || '') && Math.abs(said - words) <= 60 && words > 2000 && words < 4000, { read: p.read, words });
    await ask('And the opening?');
    p = await panel(); s = await sent();
    ok('W2 nothing new written: no word of the Page goes, and it says so', s.delta === null && p.read === 'Nothing on this Page is new since it last read.', { read: p.read, delta: s.delta && s.delta.slice(0, 60) });
    await ev("(() => { const el = document.querySelector('.forward-only-editor'); el.focus(); const sel = getSelection(); sel.selectAllChildren(el); sel.collapseToEnd(); })()");
    await app.type(' One more line for the end.'); await sleep(900);
    await ask('Does the new line help?');
    p = await panel();
    ok('W3 a line added: it says how many words it read since', p.read === 'It read the 6 words written since it last read.', { read: p.read });

    await open('wr-short');
    await ask('Is this enough?');
    p = await panel();
    ok('W4 a short Page, first ask: it says it read the whole Page', p.read === 'It read this whole Page.', { read: p.read });

    // the signal hangs: the ask goes out and nothing comes back
    await ev('window.__wrizoAskWaitMs = 3000; null');
    await app.cdp('Network.enable');
    const net = async (latency) => { await app.cdp('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: -1, uploadThroughput: -1 }); };   // (braces of its own: item141 reads a helper by them)
    await net(600000);
    await ask('Where does it sag?', 800);
    const waiting = await panel();
    await sleep(4500);
    p = await panel();
    ok('W5 while it hangs she is told it is thinking; when the time is up she has Try again, her question back in the box, and it stands once in the talk',
      waiting.status.some((x) => /Thinking/.test(x)) && !p.status.some((x) => /Thinking/.test(x)) && p.retry && p.box === 'Where does it sag?' && p.asked.filter((x) => x.startsWith('Where does it sag?')).length === 1 && p.read === null, { waiting: waiting.status, after: p });
    await net(0);
    await ev("document.querySelector('.wz-tutor-retry')?.click()"); await sleep(1500);
    p = await panel();
    ok('W6 Try again, with the signal back: the answer comes, the box is emptied, what was read is said', p.answers >= 2 && p.box === '' && !!p.read && !p.retry, p);
    await net(600000);
    await ask('And the last line?', 4800);
    const given = await panel();
    await net(0);
    await ask('', 1500);   // she presses Enter on the question as it came back
    p = await panel();
    ok('W7 sent again from the box it stands once in the talk and is answered', given.box === 'And the last line?' && p.asked.filter((x) => x.startsWith('And the last line?')).length === 1 && p.box === '' && p.answers >= 3 && !!p.read, { given, p });
  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 8;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nWHAT-WAS-READ VERIFY: PASS (${checks.length} checks)` : `\nWHAT-WAS-READ VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);
