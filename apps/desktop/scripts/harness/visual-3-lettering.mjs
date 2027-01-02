// VISUAL 3 - ARBOR'S HAND LETTERING (the Wrizors' arbor-lettering-brief.md §1, §2, §4; approved by Nick Nov 28; Fable's orders, Nov 28 1:30 pm, L20).
// The live defaults, real layout, a real pointer and real keys.
//   D   each splash door is Nick's drawing (box and word) as one mask the app colours; its word stays for screen readers; 105 x 46 at 1366 and
//       147 x 65 at 1920; the two stand apart; cream at rest, brass on hover and keyboard focus; the nudge colours the drawing
//   R   reduced motion: no rise, no nudge; cream at rest, brass on hover
//   C   "Create Account" under Sign in, signed out only; it opens the sign-in pop-out on its create-an-account face; inside a narrow window
//   M   the Mood menu's heading is Nick's drawing in Arbor (cream by night, deep olive by day); Machina and Flux keep their words
// Run: node scripts/harness/visual-3-lettering.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
// SUCCESSOR, Dec 17 (FIX, the intake on for everyone): this file reads the front door's doors and links as they stand with the intake off. A new device with the intake on is read in intake-on-dec16.mjs.
process.env.WS_INTAKE = '0';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const CREAM = 'rgb(239, 228, 203)', BRASS = 'rgb(255, 152, 0)', QUIET = 'rgb(185, 170, 140)', OLIVE = 'rgb(51, 64, 31)';
const near = (a, b, t) => Math.abs(a - b) <= t;

const PAGE = `(() => {
  const q = (s) => document.querySelector(s);
  const rect = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
  const shown = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const mask = (e) => { const s = getComputedStyle(e); return (/url\\("?([^")]+)"?\\)/.exec(s.maskImage || s.webkitMaskImage || '') || [])[1] || null; };
  const lum = (s) => { const [r, g, b] = (String(s).match(/[\\d.]+/g) || []).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hit = (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); };
  window.__v3 = {
    doors: () => [...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].map((b) => {
      const hand = b.querySelector('.arbor2-door-hand'), word = b.querySelector('.arbor2-door-word'), sketch = b.querySelector('.arbor2-door-sketch');
      const w = word && word.getBoundingClientRect();
      const c = b.getBoundingClientRect(), tall = [-11.5, 11.5].every((dy) => document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2 + dy) === b);
      return { name: (b.textContent || '').trim(), box: rect(b), colour: getComputedStyle(b).color, hit: hit(b), tall,
        hand: hand ? { file: (mask(hand) || '').split('/').pop(), url: mask(hand), ink: getComputedStyle(hand).backgroundColor, box: rect(hand), shown: shown(hand), hidden: hand.getAttribute('aria-hidden'), anim: getComputedStyle(hand).animationName, size: getComputedStyle(hand).maskSize } : null,
        wordHidden: !!word && w.width <= 1.5 && w.height <= 1.5, sketchShown: shown(sketch) };
    }),
    // PIECE B (Dec 5): the doors are a drawn box (the hand's border, currentColor) round a typed word; doors() above is the reading of Nick's drawings, kept
    doors2: () => [...document.querySelectorAll('.arbor2-front-doors .arbor2-door')].map((b) => {
      const hand = b.querySelector('.arbor2-door-hand'), word = b.querySelector('.arbor2-door-word');
      const hs = hand && getComputedStyle(hand), ws = word && getComputedStyle(word), wr = word && word.getBoundingClientRect(), hr = hand && hand.getBoundingClientRect();
      const c = b.getBoundingClientRect(), tall = [-11.5, 11.5].every((dy) => document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2 + dy) === b);
      return { name: (b.textContent || '').trim(), box: rect(b), colour: getComputedStyle(b).color, hit: hit(b), tall,
        hand: hand ? { ring: hs.borderTopColor, ringW: parseFloat(hs.borderTopWidth), ringStyle: hs.borderTopStyle, mask: mask(hand), box: rect(hand), anim: hs.animationName } : null,
        word: word ? { ink: ws.color, font: ws.fontFamily, size: parseFloat(ws.fontSize), seen: wr.width > 4 && wr.height > 4, cut: word.scrollWidth > word.clientWidth + 1 || word.scrollHeight > word.clientHeight + 1,
          inside: wr.left >= hr.left - 0.5 && wr.right <= hr.right + 0.5 && wr.top >= hr.top - 0.5 && wr.bottom <= hr.bottom + 0.5 } : null };
    }),
    create: () => { const c = q('.arbor2-door-create'); if (!c) return null; const s = getComputedStyle(c), text = c.querySelector('span') || c, ts = getComputedStyle(text);
      const door = q('.arbor2-door.wz-arrival-signin'), ground = (() => { for (let n = c; n; n = n.parentElement) { const bg = getComputedStyle(n).backgroundColor; if (!/rgba\\(.*, 0\\)|transparent/.test(bg)) return bg; } return 'rgb(11, 6, 3)'; })();
      return { words: (c.textContent || '').trim(), tag: c.tagName, box: rect(c), text: rect(text), door: door ? rect(door) : null, font: ts.fontFamily, size: parseFloat(ts.fontSize), colour: ts.color,
        line: ts.textDecorationLine + ' ' + ts.textDecorationStyle + ' / ' + ts.borderBottomStyle + ' ' + ts.borderBottomWidth, contrast: (Math.max(lum(ts.color), lum(ground)) + 0.05) / (Math.min(lum(ts.color), lum(ground)) + 0.05),
        hit: hit(c), tab: c.tabIndex, vw: innerWidth, opacity: Number(s.opacity) };
    },
    load: async (url) => { const i = new Image(); i.src = url; try { await i.decode(); return { w: i.naturalWidth, h: i.naturalHeight }; } catch { return null; } },
    mood: () => { const t = q('.wz-cascade-panel-title'); if (!t) return null; const b = getComputedStyle(t, '::before'), s = getComputedStyle(t);
      const drawn = b.content !== 'none' && b.content !== 'normal';
      return { words: (t.textContent || '').trim(), wordSeen: parseFloat(s.fontSize) > 1,
        hand: drawn ? { file: ((/url\\("?([^")]+)"?\\)/.exec(b.maskImage || b.webkitMaskImage || '') || [])[1] || '').split('/').pop(), box: { w: parseFloat(b.width), h: parseFloat(b.height) }, ink: b.backgroundColor, shown: b.display !== 'none' && parseFloat(b.width) > 1 } : null };
    },
  };
})();`;

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PAGE });
  const ev = (js) => app.evalJs(js);
  const v = (call) => ev(`window.__v3.${call}`);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr, timeout }); return true; } catch { return false; } };
  const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String((e && e.message) || e).slice(0, 220)); } };
  const seed = (theme) => ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
  // the front door as a writer finds it: signed out or in (the double answers /auth/me by WS_ANON, read on each request)
  const front = async ({ authed = false, width = 1366, height = 768, reduced = false } = {}) => {
    if (authed) delete process.env.WS_ANON; else process.env.WS_ANON = '1';
    await app.emulateMedia(reduced ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : []);
    await app.emulateDpr(1, width, height);
    await app.goto('/'); await seed('plateau'); await ev("history.replaceState(null, '', '/#/'); true"); await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("(() => { const f = document.querySelector('.arbor2-front-doors'); return !!f && f.getAttribute('data-phase') === 'shown' && !!document.querySelector('.arbor2-door:not([disabled])'); })()", 25000);
    await app.mouseMove(5, 5); await sleep(500);
  };
  const centre = (b) => ({ x: Math.round(b.x + b.w / 2), y: Math.round(b.y + b.h / 2) });
  const click = async (b) => { const p = centre(b); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };

  const SIZES = [{ width: 1366, height: 768, w: 105, h: 46 }, { width: 1920, height: 1080, w: 147, h: 65 }];
  const FILES = { false: [['Write', 'arbor-hand-write.png', 798, 410], ['Sign in', 'arbor-hand-signin.png', 1136, 484]], true: [['Write', 'arbor-hand-write.png', 798, 410], ['Open', 'arbor-hand-open.png', 1325, 590]] };

  for (const authed of [false, true]) for (const size of SIZES) {
    const at = `${authed ? 'signed in' : 'signed out'}, ${size.width}`;
    await part(`D ${at}`, async () => {
      await front({ authed, width: size.width, height: size.height });
      const d = await v('doors()'), want = FILES[authed];
      // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
      //> const d2 = await v('doors2()'), WORDS = ['Start Writing', 'Resume Writing'];
      const d2 = await v('doors2()'), WORDS = ['Write', 'Resume'];
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //ok(`D1 [${at}]: two doors, each its own drawing; the word stays in the button, visually hidden; the drawn box is gone`,
      //  d.length === 2 && want.every(([name, file], i) => d[i] && d[i].name === name && d[i].hand && d[i].hand.file === file && d[i].hand.shown && d[i].hand.hidden === 'true' && d[i].wordHidden && !d[i].sketchShown), d.map((x) => ({ name: x.name, hand: x.hand && x.hand.file, wordHidden: x.wordHidden, sketch: x.sketchShown })));
      // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
      //> ok(`D1 [${at}]: [successor] two doors, "Start Writing" and "Resume Writing", each a drawn box round its typed word, seen; no drawing of Nick's in them`,
      // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
      //> ok(`D1 [${at}]: [successor] two doors, "Write" and "Resume", each a drawn box round its typed word, seen; no drawing of Nick's in them`,
      //> d2.length === 2 && WORDS.every((w, k) => d2[k] && d2[k].name === w && d2[k].hand && d2[k].hand.ringStyle === 'solid' && d2[k].hand.ringW >= 1 && !d2[k].hand.mask && d2[k].word && d2[k].word.seen && /Alegreya Sans/.test(d2[k].word.font)), d2.map((x) => ({ name: x.name, ring: x.hand && x.hand.ringStyle, mask: x.hand && x.hand.mask, font: x.word && x.word.font })));
      ok(`D1 [${at}]: [successor 2] two doors, "Write" and "Resume", each drawn in his own hand, the word kept in the button for a screen reader and not drawn twice`,
        d2.length === 2 && WORDS.every((w, k) => d2[k] && d2[k].name === w && d2[k].hand && String(d2[k].hand.mask || '').includes(`/brand/arbor2/hand/arbor-hand-${w.toLowerCase()}.png`) && d2[k].hand.ringStyle === 'none' && d2[k].word && !d2[k].word.seen), d2.map((x) => ({ name: x.name, mask: x.hand && x.hand.mask, seen: x.word && x.word.seen })));
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //ok(`D2 [${at}]: each door ${size.w} x ${size.h}, the drawing whole inside it, at least 10 px apart, pressable`,
      //  d.length === 2 && d.every((x) => near(x.box.w, size.w, 2.5) && near(x.box.h, size.h, 2) && x.hit && x.hand && x.hand.size === 'contain' && near(x.hand.box.w, x.box.w, 1) && near(x.hand.box.h, x.box.h, 1)) && d[1].box.x - d[0].box.r >= 10, d.map((x) => x.box));
      // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
      //> ok(`D2 [${at}]: [successor] each door ${size.w} x ${size.h}, the box whole inside it, the word whole inside the box and not cut, at least 10 px apart, pressable`,
      //> d2.length === 2 && d2.every((x) => near(x.box.w, size.w, 2.5) && near(x.box.h, size.h, 2) && x.hit && x.hand && x.word && x.word.inside && !x.word.cut && near(x.hand.box.w, x.box.w, 1) && near(x.hand.box.h, x.box.h, 1)) && d2[1].box.x - d2[0].box.r >= 10, d2.map((x) => ({ box: x.box, word: x.word && { inside: x.word.inside, cut: x.word.cut, size: x.word.size } })));
      ok(`D2 [${at}]: [successor 2] each door ${size.w} x ${size.h}, his drawing over the whole of it, at least 10 px apart, pressable`,
        d2.length === 2 && d2.every((x) => near(x.box.w, size.w, 2.5) && near(x.box.h, size.h, 2) && x.hit && x.hand && near(x.hand.box.w, x.box.w, 1) && near(x.hand.box.h, x.box.h, 1)) && d2[1].box.x - d2[0].box.r >= 10, d2.map((x) => ({ box: x.box, hand: x.hand && x.hand.box })));
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //const loaded = [];
      //for (let i = 0; i < d.length; i++) loaded.push(d[i].hand ? await v(`load(${J(d[i].hand.url)})`) : null);
      //ok(`D3 [${at}]: both ink files load, at their own size`, want.every(([, , w, h], i) => loaded[i] && loaded[i].w === w && loaded[i].h === h), loaded);
      // PARKED Dec 16 (the Arbor splash v2.1, Nick: one combined fade, his hand-lettered doors). Was, verbatim:
      //> ok(`D3 [${at}]: [successor] the words are typed in Alegreya Sans, 12 px or more, and no ink file is asked for`, d2.length === 2 && d2.every((x) => x.word && /Alegreya Sans/.test(x.word.font) && x.word.size >= 12 && !x.hand.mask), d2.map((x) => x.word && [x.word.font, x.word.size]));
      const inks = [];
      for (const x of d2) inks.push(x.hand && x.hand.mask ? await ev(`fetch(${J(x.hand.mask)}).then((r) => r.blob()).then(createImageBitmap).then((b) => [b.width, b.height], () => null)`) : null);
      ok(`D3 [${at}]: [successor 2] both of his files load, at their own size`, J(inks) === J([[798, 410], [1136, 484]]), inks);
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //ok(`D4 [${at}]: cream at rest, and the drawing takes the button's colour`, d.every((x) => x.colour === CREAM && x.hand && x.hand.ink === CREAM), d.map((x) => [x.colour, x.hand && x.hand.ink]));
      ok(`D4 [${at}]: [successor] cream at rest: the word and the box take the button's colour`, d2.length === 2 && d2.every((x) => x.colour === CREAM && x.hand && x.hand.ring === CREAM && x.word && x.word.ink === CREAM), d2.map((x) => [x.colour, x.hand && x.hand.ring, x.word && x.word.ink]));
      const c = await v('create()');
      if (authed) {
        ok(`C3 [${at}]: signed in there is no Create Account link`, c === null, c);
        return;
      }
      ok(`C1 [${at}]: "Create Account", a button centred under Sign in, its words 10 px below the door, a press area of 24 px or more, pressable, inside the window`,
        // SUCCESSOR (FIX, Jan 1: Afacad Flux's letters are measured 21 px tall in a 16 px line, so the gap is read at the line itself: 4 px inside the button, which starts 6 px under the door). The old line:
        //> !!c && c.tag === 'BUTTON' && c.words === 'Create Account' && near(c.box.x + c.box.w / 2, c.door.x + c.door.w / 2, 1.5) && near(c.text.y - c.door.b, 10, 2) && c.box.h >= 24 && c.box.w >= 24 && c.hit && c.box.r <= c.vw && c.box.x >= 0, c);
        !!c && c.tag === 'BUTTON' && c.words === 'Create Account' && near(c.box.x + c.box.w / 2, c.door.x + c.door.w / 2, 1.5) && near(c.box.y + 4 - c.door.b, 10, 1) && c.box.h >= 24 && c.box.w >= 24 && c.hit && c.box.r <= c.vw && c.box.x >= 0, c);
      // PARKED (VISUAL-B, Dec 26; Nick's yes, 6:52 pm: Arbor in its own serif, and an open door a green outline with nothing behind it). As it stood:
      //> ok(`C2 [${at}]: Alegreya Sans 13.5 px, quiet cream at 4.5:1 or better, a dashed underline`, !!c && /Alegreya Sans/.test(c.font) && near(c.size, 13.5, 0.05) && c.colour === QUIET && c.contrast >= 4.5 && /(underline dashed|dashed 1px)/.test(c.line), c);
      // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "I don't like the all-caps font in Arbor for menus/headings. Let's go with a sans serif that will compliment the serif text on the page"). The old line, verbatim:
      //> ok(`C2 [${at}]: Arbor Garamond 13.5 px, quiet cream at 4.5:1 or better, a dashed underline`, !!c && /Arbor Garamond/.test(c.font) && near(c.size, 13.5, 0.05) && c.colour === QUIET && c.contrast >= 4.5 && /(underline dashed|dashed 1px)/.test(c.line), c);
      ok(`C2 [${at}]: Arbor Sans 13.5 px, quiet cream at 4.5:1 or better, a dashed underline`, !!c && /Arbor Sans/.test(c.font) && near(c.size, 13.5, 0.05) && c.colour === QUIET && c.contrast >= 4.5 && /(underline dashed|dashed 1px)/.test(c.line), c);
    });
  }

  await part('D5 hover, focus and the nudge', async () => {
    await front({ authed: false });
    const d = await v('doors()');
    for (let i = 0; i < 2; i++) {
      const p = centre(d[i].box); await app.mouseMove(p.x, p.y); await sleep(450);
      const h = (await v('doors()'))[i];
      const h2 = (await v('doors2()'))[i];
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //ok(`D5 [${d[i].name}]: brass on hover`, h.colour === BRASS && !!h.hand && h.hand.ink === BRASS, [h.colour, h.hand && h.hand.ink]);
      ok(`D5 [${d[i].name}]: [successor] brass on hover: the word and the box`, h2.colour === BRASS && !!h2.hand && h2.hand.ring === BRASS && !!h2.word && h2.word.ink === BRASS, [h2.colour, h2.hand && h2.hand.ring, h2.word && h2.word.ink]);
    }
    await app.mouseMove(5, 5); await sleep(450);
    // a real Tab from the page's start reaches the doors in order
    const seen = [];
    for (let i = 0; i < 8 && seen.length < 3; i++) {
      await app.key('Tab'); await sleep(350);
      // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
      //const f = await ev("(() => { const a = document.activeElement; if (!a || !a.closest('.arbor2-front-doors')) return null; const t = a.querySelector('.arbor2-door-hand') || a.querySelector('span') || a; const s = getComputedStyle(t); return { name: (a.textContent || '').trim(), ink: a.classList.contains('arbor2-door') ? s.backgroundColor : s.color }; })()");
      const f = await ev("(() => { const a = document.activeElement; if (!a || !a.closest('.arbor2-front-doors')) return null; const t = a.querySelector('.arbor2-door-hand') || a.querySelector('span') || a; const s = getComputedStyle(t); return { name: (a.textContent || '').trim(), ink: a.classList.contains('arbor2-door') ? s.borderTopColor : s.color }; })()");
      if (f) seen.push(f);
    }
    // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
    //ok('D6 the keyboard reaches Write, then Sign in, then Create Account, and each turns brass', seen.map((s) => s.name).join('|') === 'Write|Sign in|Create Account' && seen.every((s) => s.ink === BRASS), seen);
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> ok('D6 [successor] the keyboard reaches Start Writing, then Resume Writing, then Create Account, and each turns brass', seen.map((s) => s.name).join('|') === 'Start Writing|Resume Writing|Create Account' && seen.every((s) => s.ink === BRASS), seen);
    ok('D6 [successor] the keyboard reaches Write, then Resume, then Create Account, and each turns brass', seen.map((s) => s.name).join('|') === 'Write|Resume|Create Account' && seen.every((s) => s.ink === BRASS), seen);
    const nudge = await ev("(() => { const f = document.querySelector('.arbor2-front-doors'); f.setAttribute('data-pulse', '1'); return [...f.querySelectorAll('.arbor2-door-hand')].map((h) => getComputedStyle(h).animationName); })()");
    ok('D7 the nudge animates the drawing itself', nudge.length === 2 && nudge.every((n) => n === 'arbor2-door-nudge'), nudge);
    const hovered = await v('create()');
    if (hovered) { const p = centre(hovered.box); await app.mouseMove(p.x, p.y); await sleep(450); }
    const h = await v('create()');
    ok('C4 the link turns brass on hover', !!h && h.colour === BRASS, h && h.colour);
  });

  await part('R reduced motion', async () => {
    await front({ authed: false, reduced: true });
    const d = await v('doors()');
    const still = await ev("(() => { const f = document.querySelector('.arbor2-front-doors'); f.setAttribute('data-pulse', '1'); return [...f.querySelectorAll('.arbor2-door, .arbor2-door-hand')].map((e) => getComputedStyle(e).animationName); })()");
    const r2d = await v('doors2()');
    // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
    //ok('R1 reduced motion: no rise and no nudge; the drawings cream at rest', still.length === 4 && still.every((n) => n === 'none') && d.every((x) => !!x.hand && x.hand.ink === CREAM), { still, ink: d.map((x) => x.hand && x.hand.ink) });
    ok('R1 reduced motion: [successor] no rise and no nudge; the boxes and words cream at rest', still.length === 4 && still.every((n) => n === 'none') && r2d.length === 2 && r2d.every((x) => !!x.hand && x.hand.ring === CREAM && x.word && x.word.ink === CREAM), { still, ink: r2d.map((x) => x.hand && x.hand.ring) });
    const p = centre(d[0].box); await app.mouseMove(p.x, p.y); await sleep(200);
    const h = (await v('doors()'))[0];
    const hr2 = (await v('doors2()'))[0];
    // PARKED 2026-12-05 (POLISH, piece B: the doors read "Start Writing" and "Resume Writing", typed in Alegreya Sans inside a drawn box, until Nick writes them by hand; his old drawings are kept, unused). As it stood, verbatim; live successor below:
    //ok('R2 reduced motion: brass on hover, so the pointed door still shows', !!h.hand && h.hand.ink === BRASS, h.hand && h.hand.ink);
    ok('R2 reduced motion: [successor] brass on hover, so the pointed door still shows', !!hr2.hand && hr2.hand.ring === BRASS && !!hr2.word && hr2.word.ink === BRASS, [hr2.hand && hr2.hand.ring, hr2.word && hr2.word.ink]);
  });

  await part('C5 the link opens sign-up', async () => {
    await front({ authed: false });
    const c = await v('create()');
    if (c) await click(c.box);
    await soft("!!document.querySelector('.wz-popout')", 8000); await sleep(600);
    const pop = await ev("(() => { const p = document.querySelector('.wz-popout'); return p ? { face: p.getAttribute('data-popout'), name: !!p.querySelector(\"input[autocomplete='given-name']\"), front: !!document.querySelector('.arbor2-front.behind') } : null; })()");
    ok('C5 pressing it opens the sign-in pop-out on its create-an-account face, over the front door', !!pop && pop.face === 'account' && pop.name && pop.front, pop);
  });

  await part('C6 a narrow window', async () => {
    await front({ authed: false, width: 375, height: 740 });
    const d = await v('doors()'), c = await v('create()');
    ok('C6 [375]: the doors and the link stand inside the window, apart, each pressable', !!c && c.box.x >= 0 && c.box.r <= c.vw && c.hit && d.length === 2 && d.every((x) => x.box.x >= 0 && x.box.r <= c.vw && x.hit && x.tall) && d[1].box.x >= d[0].box.r && c.box.y >= d[1].box.b - 1, { c, d: d.map((x) => ({ ...x.box, tall: x.tall })) });
  });

  // THE MOOD HEADING
  const menu = async ({ theme, room = 'dark', open = 'theme' }) => {
    delete process.env.WS_ANON;
    await app.emulateMedia([]);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/'); await seed(theme); await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')");
    await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); const p = window.wrizoCreateJournalPage({ origin: 'loose', source: 'page', text: 'The coat stayed on the seat.' }); window.wrizoFlushNow(); location.hash = '#/page/' + p.id; true`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
    await sleep(1200);
    if (await ev("document.documentElement.hasAttribute('data-flux3-jacked')")) { await app.key('Escape'); await sleep(900); }
    await ev("[...document.querySelectorAll('button')].find((b) => /^(draft|build|text)$/i.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0)?.click(); true");
    await sleep(1500);
    await ev(`document.querySelector('[data-category="${open}"]')?.click(); true`);
    await soft("!!document.querySelector('.wz-cascade-panel-title')");
    await sleep(900);
    return v('mood()');
  };
  for (const [room, ink] of [['dark', CREAM], ['light', OLIVE]]) {
    await part(`M1 ${room}`, async () => {
      const m = await menu({ theme: 'plateau', room });
      // SUPERSEDED (Nov 30, Nick: Arbor's heading reads "Themes" in plain type, the lettering is scratched), the original verbatim:
      // ok(`M1 [Arbor, ${room === 'dark' ? 'night' : 'day'}]: the heading is Nick's "Mood", about 22 px cap height, in the room's heading colour; the word stays for screen readers`,
      // !!m && m.words === 'Mood' && !m.wordSeen && !!m.hand && m.hand.shown && m.hand.file === 'arbor-hand-mood.png' && near(m.hand.box.h, 31, 2) && near(m.hand.box.w, 58, 4) && m.hand.ink === ink, m);
      ok(`M1 [successor] [Arbor, ${room === 'dark' ? 'night' : 'day'}]: the heading is plain type, seen, with no lettering drawn over it`,
        !!m && m.wordSeen && !m.hand && m.words.length > 0, m);
    });
  }
  for (const theme of ['machina', 'flux']) {
    await part(`M2 ${theme}`, async () => {
      const m = await menu({ theme });
      ok(`M2 [${theme}]: the menu keeps its word and draws no lettering`, !!m && m.wordSeen && !m.hand && m.words.length > 0, m);
    });
  }
  await part('M3 another Arbor menu', async () => {
    const m = await menu({ theme: 'plateau', open: 'settings' });
    ok('M3 [Arbor, Settings]: other headings are as before', !!m && m.wordSeen && !m.hand && m.words === 'Settings', m);
  });
  delete process.env.WS_ANON;
}, { label: 'visual-3-lettering' });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`);
if (process.env.HARNESS_PARKED === '1') console.log('\nVISUAL-3-LETTERING PARKED: PASS (0 records) - a new file; it parks nothing of its own');
const WANT = 36;
const pass = checks.length === WANT && checks.every((c) => c.pass);
console.log(pass ? `\nVISUAL-3-LETTERING VERIFY: PASS (${checks.length} checks)` : `\nVISUAL-3-LETTERING VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length !== WANT ? ` (${checks.length} ran, ${WANT} expected)` : ''}`);
process.exit(pass ? 0 : 1);
