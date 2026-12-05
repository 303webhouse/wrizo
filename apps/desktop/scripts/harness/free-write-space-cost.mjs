// A SPACE IN FREE WRITE COSTS WHAT A LETTER COSTS (Fable, Dec 4, 5:41 pm). Every committed word restyled every line of the page, about 3,000 of them at 50,000 words, to add one word: the one thing a Space did that a letter did not.
//   F1  a 50,000-word Free Write page, real keys: the page's SCRIPT time for a Space is no more than 1.4 times a letter's (medians of 20; before the mend it was about twice)
//   F2  what she typed is on the page and saved, in order
//   F3  A PAGE WITH A HEADING, A BULLET, A QUOTE, BOLD AND A NOTE LINE, typed on across Enter: its committed runs read exactly as a fresh opening of the saved page draws them
// The room is chosen and read back (Arbor, night). Script time is the browser's own (Performance.getMetrics ScriptDuration) around each key. Run on Actions: harness.yml, files=free-write-space-cost.mjs.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const MARKED = '# A heading\n- a bullet\n> a quote\nsome **bold** and *slanted* words\nThe claim.[^1]\n[^1]: a note line\n';
const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
let fails = 0;
let checks = 0;
const ok = (msg, cond, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${detail}]` : ''}`); if (!cond) fails += 1; };
const AFTER = 'new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(true), 0)))';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 15000, label: 'splash gone' }).catch(() => {});
    const script = async () => (await app.cdp('Performance.getMetrics')).metrics.find((m) => m.name === 'ScriptDuration').value * 1000;
    const open = async (id, wait) => {
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 60000, label: 'the page' });
      await splashGone();
      await ev("document.documentElement.setAttribute('data-room', 'dark'); true");
      await app.mouseMove(8, 8);
      await sleep(wait);
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); const s = getSelection(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); s.removeAllRanges(); s.addRange(r); return true; })()");
    };
    const seed = async (id, text) => {
      await ev(`window.wrizoCreateJournalPage(${J({ id, text, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
      await sleep(500);
      await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', 'journal'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    };
    const stored = (id) => ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}') || {}).text || ''`);
    const runs = () => ev("[...document.querySelectorAll('.forward-only-editor .fo-run')].map((e) => e.innerHTML).join('')");
    const type = async (s) => { for (const ch of s) { await app.typeKeys(ch); await sleep(15); } };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau');");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
    await splashGone();

    // F3 first, on a small page of every kind of line
    const small = `marked-${Date.now()}`;
    await seed(small, `${MARKED}and then `);
    await open(small, 1500);
    const stood = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room'), document.querySelector('.forward-only-editor').getAttribute('aria-label')]");
    ok('the theme and room worn are Arbor, night', stood[0] === 'plateau' && stood[1] === 'night', J(stood));
    await type('more words here\nand a second line of them\n\nafter a gap ');
    await sleep(3000);
    const typed = await runs();
    const saved = await stored(small);
    await open(small, 1500);
    const fresh = await runs();
    const at = [...typed].findIndex((c, i) => c !== fresh[i]);
    ok('F3 the typed page\'s lines read exactly as a fresh opening draws them', typed.length > 200 && typed === fresh, `${typed.length} against ${fresh.length}; first difference at ${at}: ${J(typed.slice(Math.max(0, at - 40), at + 40))} | ${J(fresh.slice(Math.max(0, at - 40), at + 40))}`);
    ok('F3 the small page saved what she typed', saved.startsWith(MARKED) && saved.endsWith('more words here\nand a second line of them\n\nafter a gap '), J(saved.slice(-70)));

    // F1 and F2 at 50,000 words
    const big = `big-${Date.now()}`;
    const text = pageOf(50000);
    await seed(big, `${text} `);
    await open(big, 7000);
    await app.cdp('Performance.enable');
    await type('ab ab ab ');
    await ev(AFTER);
    await sleep(600);
    const cost = { letter: [], space: [] };
    for (let round = 0; round < 20; round += 1) {
      for (const [kind, ch] of [['letter', 'q'], ['letter', 'z'], ['space', ' ']]) {
        const before = await script();
        await app.typeKeys(ch);
        await ev(AFTER);
        await sleep(60);
        cost[kind].push((await script()) - before);
      }
    }
    const L = median(cost.letter);
    const S = median(cost.space);
    ok('F1 at 50,000 words a Space\'s script time is no more than 1.4 times a letter\'s', S <= L * 1.4, `Space ${S.toFixed(1)} ms, letter ${L.toFixed(1)} ms, ratio ${(S / L).toFixed(2)}`);
    await sleep(3500);
    const kept = await stored(big);
    const want = 'ab ab ab ' + 'qz '.repeat(20);
    const shown = await ev("(document.querySelector('.forward-only-editor').textContent || '').split('\\u200b').join('').slice(-30)");
    ok('F2 what she typed is saved at the page\'s end and shown there', kept === `${text} ${want}` && shown === want.slice(-30), `saved ends ${J(kept.slice(-30))}; shown ${J(shown)}`);
  });
} catch (e) { fails += 1; console.log('HARNESS ERROR', (e && e.stack) || e); }
console.log(`\nFREE-WRITE-SPACE-COST VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${checks - fails}/${checks}`);
process.exit(fails ? 1 : 0);
