// PHASE 1, S5 - THE TYPEWRITER IS REMEMBERED PER PAGE (Nick, Oct 11; Fable's spec). Browserless and REAL: the shipped store modules (store/writingSettings.ts +
// store/theme.ts) are bundled with esbuild and run against a fake localStorage, so the rule is exercised, not read. "Reload" is a fresh module instance over the same
// storage - the app's own boot. The browser half (a real page, a real click, a real reload) is a box turn.
//
// The rule, as claims:
//   - a NEW (empty) page takes its theme's default: Arbor (plateau) ON, Flux OFF; the default is a value in each theme's config, with marked slots for the unbuilt themes;
//   - toggle, reload, and the SAME page keeps it; a SECOND page keeps its OWN setting;
//   - a page with NO saved value that already holds text opens OFF - and then remembers;
//   - the 1-9-line seed rule and the session-only flag are gone; Free Write is unchanged (a toggle there writes no page value); Tab still indents.
//
// Run: node scripts/harness/typewriter-page.mjs   (from apps/desktop)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const desktop = join(here, '..', '..');
const SRC = join(desktop, 'src');
const { build } = createRequire(createRequire(join(desktop, 'package.json')).resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const read = (rel) => noCR(readFileSync(join(SRC, rel), 'utf8'));

// ---- the fake device ------------------------------------------------------------------------------------------------------------------
function fakeStorage(seed = {}) {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, clear: () => m.clear(), _m: m };
}

// ---- bundle the two real stores, with optional source overrides (for mutants) ---------------------------------------------------------
async function bundle(overrides = {}) {
  const res = await build({
    stdin: { contents: "export * from './store/writingSettings'; export * from './store/theme';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'ov', setup(b) {
      b.onLoad({ filter: /\.ts$/ }, (a) => {
        const rel = relative(SRC, a.path).split('\\').join('/');
        const text = readFileSync(a.path, 'utf8');
        return { contents: overrides[rel] ? overrides[rel](noCR(text)) : text, loader: 'ts' };
      });
    } }],
  });
  return res.outputFiles[0].text;
}
// One "boot" of the app over a given storage: a fresh module instance (the store hydrates once, at module init, exactly as the app does).
let bootN = 0;
async function boot(code, storage) {
  globalThis.localStorage = storage;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}#boot${bootN++}`);
}
const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error(`mutation anchor missing: ${from.slice(0, 60)}`); return t.replace(from, () => to); };

// ---- the scenario, as one function of the code so a mutant can change any one of its claims -----------------------------------------
//
// typewriter-scope (Fable, Oct 21) - `out.*` fields read via `m.getWritingSettings().typewriter`
// right after an `enterPageTypewriter(...)` call used to be a valid proxy for "what did this page's
// own memory resolve to", because enterPageTypewriter used to MIRROR its resolved value into that
// shared field. The fix (this ticket) removes that mirror on purpose - enterPageTypewriter still
// resolves and SAVES the page's own memory, it just no longer writes the shared field at all. Every
// such read below is kept EXACTLY as it was (P1-P4 below still read it, verbatim) for the parked
// block's own audit trail; a `*PP` ("per-page") field is added alongside each one, reading
// `m.typewriterForPage(id, empty)` directly - the pure function this ticket added for exactly this -
// and the real successor checks (P1-P4 in the main tally) assert against those instead.
async function scenario(code) {
  const out = {};
  // (a) a NEW page opens ON in Arbor, OFF in Flux
  { const s = fakeStorage(); const m = await boot(code, s);
    m.setTheme('plateau'); m.enterPageTypewriter('new-arbor', true); out.arborNew = m.getWritingSettings().typewriter; out.arborNewPP = m.typewriterForPage('new-arbor', true); out.arborSaved = s.getItem('wrizo-typewriter-page-new-arbor'); }
  { const s = fakeStorage(); const m = await boot(code, s);
    m.setTheme('flux'); m.enterPageTypewriter('new-flux', true); out.fluxNew = m.getWritingSettings().typewriter; out.fluxNewPP = m.typewriterForPage('new-flux', true); out.fluxSaved = s.getItem('wrizo-typewriter-page-new-flux'); }
  // typewriter-scope (Fable, Oct 21) - typewriterForPage's OWN pure fallback, called on a page
  // that has NEVER had enterPageTypewriter run for it at all (no prior save to fall back to) -
  // its advertised shape ("a side-effect-free read any component already holding the page's id
  // can call directly"), not downstream of a mount effect that already saved something first.
  { const s = fakeStorage(); const m = await boot(code, s); m.setTheme('plateau'); out.pureArborNew = m.typewriterForPage('never-opened-arbor', true); }
  { const s = fakeStorage(); const m = await boot(code, s); m.setTheme('flux'); out.pureFluxNew = m.typewriterForPage('never-opened-flux', true); }
  { const s = fakeStorage(); const m = await boot(code, s); m.setTheme('plateau'); out.pureTextDefault = m.typewriterForPage('never-opened-text', false); }
  // (b) toggle, reload, the same page keeps it - both directions - and (c) a second page keeps its OWN
  { const s = fakeStorage(); let m = await boot(code, s);
    m.setTheme('plateau');
    m.enterPageTypewriter('A', true);                 // Arbor new page: ON
    const release = m.holdTypewriterPage('A');
    m.setTypewriterExplicit(false);                   // the writer turns it OFF
    out.liveAfterToggle = m.getWritingSettings().typewriter;
    release();
    m = await boot(code, s);                          // RELOAD
    m.enterPageTypewriter('A', false);                // the page reopens (text now); the SAVED value must win over "has text -> off" and over the theme
    out.aKeepsOffAfterReload = m.getWritingSettings().typewriter;
    out.aKeepsOffAfterReloadPP = m.typewriterForPage('A', false);
    m.enterPageTypewriter('B', true);                 // a second NEW page: its own default (Arbor ON), not A's OFF
    out.bOwn = m.getWritingSettings().typewriter;
    out.bOwnPP = m.typewriterForPage('B', true);
    const rb = m.holdTypewriterPage('B'); m.setTypewriterExplicit(false); m.setTypewriterExplicit(true); rb();
    m = await boot(code, s);
    m.enterPageTypewriter('A', false); const aAgain = m.getWritingSettings().typewriter; const aAgainPP = m.typewriterForPage('A', false);
    m.enterPageTypewriter('B', false); const bAgain = m.getWritingSettings().typewriter; const bAgainPP = m.typewriterForPage('B', false);
    out.pair = { aAgain, bAgain }; out.pairPP = { aAgain: aAgainPP, bAgain: bAgainPP };
    // and the other direction: a Flux page turned ON survives a reload
    m.setTheme('flux'); m.enterPageTypewriter('F', true); const rf = m.holdTypewriterPage('F'); out.fluxDefault = m.getWritingSettings().typewriter; out.fluxDefaultPP = m.typewriterForPage('F', true);
    m.setTypewriterExplicit(true); rf();
    m = await boot(code, s); m.enterPageTypewriter('F', false); out.fluxOnKept = m.getWritingSettings().typewriter; out.fluxOnKeptPP = m.typewriterForPage('F', false);
    // WIRE IN (Nov 12): the paper Typewriter is retired in Flux - the page's stored ON is kept as DATA, Flux reads false, and any other theme reads the stored value again
    out.fluxOnData = s.getItem('wrizo-typewriter-page-F');
    m.setTheme('flux'); out.fluxOnReadFlux = m.typewriterForPage('F', false);
    m.setTheme('plateau'); out.fluxOnReadArbor = m.typewriterForPage('F', false);
  }
  // (d) a PRE-EXISTING page (no saved value) that already holds text opens OFF - in Arbor too - and then remembers (a later theme change cannot flip it)
  { const s = fakeStorage(); let m = await boot(code, s);
    m.setTheme('plateau'); m.enterPageTypewriter('old', false); out.oldWithText = m.getWritingSettings().typewriter; out.oldWithTextPP = m.typewriterForPage('old', false); out.oldSaved = s.getItem('wrizo-typewriter-page-old');
    m.setWritingSettings({ typewriter: true });       // something else turned the live value on meanwhile
    m = await boot(code, s); m.setTheme('plateau'); m.enterPageTypewriter('old', false); out.oldStillOff = m.getWritingSettings().typewriter; out.oldStillOffPP = m.typewriterForPage('old', false);
    // a short page (1-9 "lines" - the old seed rule's ON band) is OFF now: text is text
    m.enterPageTypewriter('short', false); out.shortWithText = m.getWritingSettings().typewriter; out.shortWithTextPP = m.typewriterForPage('short', false);
  }
  // (e) FREE WRITE IS UNCHANGED: a toggle with no held Draft page writes no page value; and a released page no longer receives toggles
  { const s = fakeStorage(); const m = await boot(code, s);
    m.setTypewriterExplicit(true); m.setTypewriterExplicit(false);
    const keysFree = [...s._m.keys()].filter((k) => k.startsWith('wrizo-typewriter-page-'));
    const rel = m.holdTypewriterPage('Z')(); m.setTypewriterExplicit(true);
    const keysAfterRelease = [...s._m.keys()].filter((k) => k.startsWith('wrizo-typewriter-page-'));
    out.free = { keysFree, keysAfterRelease };
  }
  // (g) FREE WRITE = TYPEWRITER: a value already stored is KEPT AS DATA and READ BY NOTHING: a seeded 'on' is still answered false, survives enter/toggle calls untouched, and no other key appears
  { const s = fakeStorage({ 'wrizo-typewriter-page-kept': 'on', 'wrizo-writing-settings': JSON.stringify({ typewriter: true }) }); const m = await boot(code, s);
    m.setTheme('plateau'); const r0 = m.typewriterForPage('kept', true); m.enterPageTypewriter('kept', true); const rel = m.holdTypewriterPage('kept'); m.setTypewriterExplicit(false); rel();
    out.kept = { r0, r1: m.typewriterForPage('kept', false), value: s.getItem('wrizo-typewriter-page-kept'), keys: [...s._m.keys()].filter((k) => k.startsWith('wrizo-typewriter-page-')).length, setting: (JSON.parse(s.getItem('wrizo-writing-settings')) || {}).typewriter };
  }
  // (f) the retired machinery is gone from the module's surface
  { const s = fakeStorage(); const m = await boot(code, s);
    out.retired = { seed: 'seedTypewriterDefault' in m, threshold: 'DRAFT_TYPEWRITER_LINE_THRESHOLD' in m };
  }
  return out;
}
function verdict(o) {
  return {
    // ORIGINAL (pre-typewriter-scope) keys - kept for the parked block below,
    // predicate text byte-for-byte unchanged. These read the shared field
    // enterPageTypewriter no longer mirrors into, so they no longer measure
    // the claim their name describes; see the PP keys for the real proof.
    newPages: o.arborNew === true && o.fluxNew === false && o.arborSaved === 'on' && o.fluxSaved === 'off',
    persists: o.liveAfterToggle === false && o.aKeepsOffAfterReload === false && o.fluxDefault === false && o.fluxOnKept === true,
    ownPerPage: o.bOwn === true && o.pair?.aAgain === false && o.pair?.bAgain === true,
    existingText: o.oldWithText === false && o.oldSaved === 'off' && o.oldStillOff === false && o.shortWithText === false,
    freeWrite: Array.isArray(o.free?.keysFree) && o.free.keysFree.length === 0 && o.free.keysAfterRelease.length === 0,
    retired: o.retired?.seed === false && o.retired?.threshold === false,
    // typewriter-scope successors (Fable, Oct 21) - the SAME claims, read via
    // typewriterForPage (this ticket's own pure per-page read) instead of the
    // retired shared-field mirror. `liveAfterToggle` is reused as-is in
    // persistsPP: it reads the LIVE value right after an explicit toggle,
    // which setTypewriterExplicit still updates unconditionally by design -
    // that part of the old probe was never broken.
    newPagesPP: o.arborNewPP === true && o.fluxNewPP === false && o.arborSaved === 'on' && o.fluxSaved === 'off',
    persistsPP: o.liveAfterToggle === false && o.aKeepsOffAfterReloadPP === false && o.fluxDefaultPP === false && o.fluxOnKeptPP === true,
    ownPerPagePP: o.bOwnPP === true && o.pairPP?.aAgain === false && o.pairPP?.bAgain === true,
    existingTextPP: o.oldWithTextPP === false && o.oldSaved === 'off' && o.oldStillOffPP === false && o.shortWithTextPP === false,
    // typewriterForPage's own fallback, in true isolation (no prior enterPageTypewriter save) -
    // what the three theme-default mutants below actually need to target.
    pureRead: o.pureArborNew === true && o.pureFluxNew === false && o.pureTextDefault === false,
    // WIRE IN successors (Nov 12) - the paper Typewriter is retired in Flux: typewriterForPage reads false there, the page's stored value is kept as data, and any other theme reads it again
    persistsWI: o.liveAfterToggle === false && o.aKeepsOffAfterReloadPP === false && o.fluxDefaultPP === false && o.fluxOnData === 'on' && o.fluxOnKeptPP === false && o.fluxOnReadFlux === false && o.fluxOnReadArbor === true,
    fluxTable: o.fluxSaved === 'off',
    // FREE WRITE = TYPEWRITER successors: the keys the live mutants below read (each is TRUE on the clean build)
    newFW: o.arborNewPP === false && o.fluxNewPP === false && o.arborSaved === null && o.fluxSaved === null,
    persistsFW: o.aKeepsOffAfterReloadPP === false && o.fluxOnData === null && o.fluxOnKeptPP === false && o.fluxOnReadFlux === false && o.fluxOnReadArbor === false,
    ownFW: o.bOwnPP === false && o.pairPP?.aAgain === false && o.pairPP?.bAgain === false,
    existingFW: o.oldWithTextPP === false && o.oldSaved === null && o.oldStillOffPP === false && o.shortWithTextPP === false,
    pureFW: o.pureArborNew === false && o.pureFluxNew === false && o.pureTextDefault === false,
    fluxTableFW: o.fluxSaved === null,
    keptFW: o.kept?.r0 === false && o.kept?.r1 === false && o.kept?.value === 'on' && o.kept?.keys === 1 && o.kept?.setting === true,
  };
}

const base = await scenario(await bundle());
const v = verdict(base);
// typewriter-scope (Fable, Oct 21) - P1-P4 ORIGINALLY read the shared `typewriter` field as
// their signal, which was a valid proxy only while enterPageTypewriter mirrored its resolution
// into it. This ticket removes that mirror on purpose (store/writingSettings.ts's own SUPERSEDED
// comment above pageKey). The four claims themselves are UNCHANGED and still hold - this ticket's
// own job was to keep them true while fixing the cross-page leak the mirror caused - so each is
// re-proven below via typewriterForPage (the PP verdict keys), the pure per-page read this ticket
// added for exactly this. The originals are parked verbatim, not deleted: run
// HARNESS_PARKED=1 node scripts/harness/typewriter-page.mjs to see them re-assert the mirror's
// retirement (its own new, opposite truth) rather than silently vanishing from the audit trail.
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P1) a NEW page opens ON in Arbor (plateau) and OFF in Flux, and remembers that choice from its first open', v.newPagesPP === true, JSON.stringify({ arbor: base.arborNewPP, flux: base.fluxNewPP, arborSaved: base.arborSaved, fluxSaved: base.fluxSaved }));
ok('(P1) [Free Write = Typewriter successor] a NEW page asks for no Typewriter in ANY theme (Arbor and Flux both read false) and nothing is saved for it: its own key is never created', base.arborNewPP === false && base.fluxNewPP === false && base.arborSaved === null && base.fluxSaved === null, JSON.stringify({ arbor: base.arborNewPP, flux: base.fluxNewPP, arborSaved: base.arborSaved, fluxSaved: base.fluxSaved }));
// ---- PARKED - SUPERSEDED (Nov 12, Wire In: Fable's go "BUILD the Corridor on its own in today's Flux"): the paper Typewriter is RETIRED in Flux - typewriterForPage reads false there whatever a page stored - so "ON in Flux"
// (fluxOnKeptPP === true) no longer holds; the Arbor half (OFF kept) is unchanged. Kept VERBATIM below and no longer run; the successor follows (the stored ON is kept as DATA, Flux reads false, any other theme reads it
// again) and the original is run as a PARKED RECORD (HARNESS_PARKED=1). ----
// ok('(P2) toggle, reload, and the SAME page keeps it - OFF in Arbor and ON in Flux (the saved value beats both the theme and "has text")', v.persistsPP === true, JSON.stringify({ afterToggle: base.liveAfterToggle, aOff: base.aKeepsOffAfterReloadPP, fluxDefault: base.fluxDefaultPP, fluxOnKept: base.fluxOnKeptPP }));
// ------------------------------------------------------------------
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P2) [Wire In successor] toggle, reload, and the SAME page keeps it - OFF in Arbor; a Flux page\'s stored ON is kept as DATA (still saved after the reload), read again as ON the moment the theme is not Flux, and read as OFF in Flux itself (the paper Typewriter is retired there)', v.persistsWI === true, JSON.stringify({ afterToggle: base.liveAfterToggle, aOff: base.aKeepsOffAfterReloadPP, fluxDefault: base.fluxDefaultPP, fluxOnData: base.fluxOnData, fluxOnKept: base.fluxOnKeptPP, readFlux: base.fluxOnReadFlux, readArbor: base.fluxOnReadArbor }));
ok('(P2) [Free Write = Typewriter successor] toggle, reload, and the page still reads OFF: setTypewriterExplicit writes nothing (no page key, ever), a stored ON is kept as DATA and read by nothing (OFF in Arbor and OFF in Flux)', base.aKeepsOffAfterReloadPP === false && base.fluxOnData === null && base.fluxOnKeptPP === false && base.fluxOnReadFlux === false && base.fluxOnReadArbor === false, JSON.stringify({ aOff: base.aKeepsOffAfterReloadPP, fluxOnData: base.fluxOnData, fluxOnKept: base.fluxOnKeptPP, readFlux: base.fluxOnReadFlux, readArbor: base.fluxOnReadArbor }));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P3) a SECOND page keeps its OWN setting: A (turned off) and B (its own) each come back as they were', v.ownPerPagePP === true, JSON.stringify({ bOwn: base.bOwnPP, pair: base.pairPP }));
ok('(P3) [Free Write = Typewriter successor] two pages read the same: A and B are both OFF (Draft never runs it), whatever either was last given', base.bOwnPP === false && base.pairPP?.aAgain === false && base.pairPP?.bAgain === false, JSON.stringify({ bOwn: base.bOwnPP, pair: base.pairPP }));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P4) a pre-existing page with text and no saved value opens OFF (in Arbor too), is saved as OFF, and a later change cannot flip it; a SHORT page is no longer ON (the 1-9-line rule is gone)', v.existingTextPP === true, JSON.stringify({ old: base.oldWithTextPP, saved: base.oldSaved, stillOff: base.oldStillOffPP, short: base.shortWithTextPP }));
ok('(P4) [Free Write = Typewriter successor] a pre-existing page with text, and a SHORT page, read OFF and nothing is saved for either (no old-page value is ever written)', base.oldWithTextPP === false && base.oldSaved === null && base.oldStillOffPP === false && base.shortWithTextPP === false, JSON.stringify({ old: base.oldWithTextPP, saved: base.oldSaved, stillOff: base.oldStillOffPP, short: base.shortWithTextPP }));
ok('(P5) FREE WRITE is unchanged: a toggle with no held Draft page writes no page value, and a page that has been released stops receiving toggles', v.freeWrite === true, JSON.stringify(base.free));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P12, new) typewriterForPage resolves the theme default correctly for a page that has NEVER been opened (no prior enterPageTypewriter save to fall back on) - Arbor ON, Flux OFF, a pre-existing-text page OFF', v.pureRead === true, JSON.stringify({ arbor: base.pureArborNew, flux: base.pureFluxNew, text: base.pureTextDefault }));
ok('(P12, new) [Free Write = Typewriter successor] typewriterForPage reads OFF for a page that has NEVER been opened, in every theme and for an empty or a non-empty page (Arbor, Flux, text)', base.pureArborNew === false && base.pureFluxNew === false && base.pureTextDefault === false, JSON.stringify({ arbor: base.pureArborNew, flux: base.pureFluxNew, text: base.pureTextDefault }));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Draft NEVER runs the Typewriter, typewriterForPage answers false for every page, and nothing records a per-page value any more; the original check, verbatim:
// ok('(P13, new) [Wire In] Flux\'s own row of the theme table is KEPT as data: a brand-new Flux page\'s first open still SAVES the table\'s default (OFF) - the retired paper Typewriter\'s default is stored, never read in Flux', v.fluxTable === true, JSON.stringify({ fluxSaved: base.fluxSaved }));
ok('(P13, new) [Free Write = Typewriter successor] a brand-new Flux page\'s first open saves NOTHING for the Typewriter (the table\'s default is read by no page, and no key is written)', base.fluxSaved === null, JSON.stringify({ fluxSaved: base.fluxSaved }));
// P14 (Free Write = Typewriter): values already stored are KEPT AS DATA, read by nothing, deleted by nothing: a seeded 'on' and a seeded shared setting survive every call, and typewriterForPage still answers false
{ const s = fakeStorage({ 'wrizo-typewriter-page-kept': 'on', 'wrizo-writing-settings': JSON.stringify({ typewriter: true }) }); const m = await boot(await bundle(), s);
  m.setTheme('plateau'); const r0 = m.typewriterForPage('kept', true); m.enterPageTypewriter('kept', true); const rel = m.holdTypewriterPage('kept'); m.setTypewriterExplicit(false); rel();
  const r1 = m.typewriterForPage('kept', false); const keys = [...s._m.keys()].filter((k) => k.startsWith('wrizo-typewriter-page-'));
  ok('(P14, new) [Free Write = Typewriter] a stored page value is kept as data and read by nothing: seeded \'on\' survives enter and toggle calls untouched, typewriterForPage answers false, the shared setting is not rewritten, and no other key appears', r0 === false && r1 === false && s.getItem('wrizo-typewriter-page-kept') === 'on' && keys.length === 1 && JSON.parse(s.getItem('wrizo-writing-settings')).typewriter === true, JSON.stringify({ r0, r1, keys, setting: s.getItem('wrizo-writing-settings') })); }
ok('(P6) the retired machinery is gone from the store: no seedTypewriterDefault, no DRAFT_TYPEWRITER_LINE_THRESHOLD (and no session flag, below)', v.retired === true, JSON.stringify(base.retired));

// ---- source claims ------------------------------------------------------------------------------------------------------------------------
const p7Reads = {};   // the default leg's own P7 reads, for the parked record at the foot (Machina's build)
{
  const ws = read('store/writingSettings.ts'), theme = read('store/theme.ts'), pe = noCR(srcText(SRC, 'pages/PageEditor.tsx')), se = read('components/ScriptEditor.tsx');
  // SUPERSEDED (Machina's build, Phase A, Oct 22): P7 used to say "the default is a VALUE in each theme's config (plateau true, flux false), and Machina (off), Nomad (on) and Volant (TBD) are marked slots
  // in comments - not registered, not guessed" - its THEME_CONFIG regex wanted exactly plateau + flux, and its slots check wanted Machina as a comment-only slot. Machina is a registered theme now (typewriterDefault
  // false - the very value the old comment marked); Nomad (on) and Volant (TBD) are still comment-only slots. The original is quoted verbatim in the PARKED record at the foot; the live successor is below.
// PARKED 2026-12-02 (Fable, Dec 2 1:08 am: NOMAD S1 added a fourth theme id, nomad, gated to a device that asked; the product is right, the check read the app as it was before it). The line as it stood, verbatim; live successor below:
//   const tc = /export const THEME_CONFIG: Record<ThemeId, ThemeConfig> = \{\s*plateau: \{ typewriterDefault: true \},\s*flux: \{ typewriterDefault: false \},\s*machina: \{ typewriterDefault: false \},\s*\};/.test(theme);
//   const slots = /nomad:\s+\{ typewriterDefault: true \}/.test(theme) && /volant:\s+TBD/.test(theme)
//     && !/^\s*(nomad|volant):/m.test(theme.replace(/\/\/.*$/gm, ''));
  // [successor] four themes: Nomad is a registered slot now, gated to a device that asked (isRegistered admits it only through NOMAD_GATE), with typewriterDefault false ("No Typewriter outside Arbor", Nick Oct 22); Volant stays a comment-only slot
  const tc = /export const THEME_CONFIG: Record<ThemeId, ThemeConfig> = \{\s*plateau: \{ typewriterDefault: true \},\s*flux: \{ typewriterDefault: false \},\s*machina: \{ typewriterDefault: false \},\s*nomad: \{ typewriterDefault: false \},[^\n]*\n\};/.test(theme);
  const slots = /volant:\s+TBD/.test(theme) && !/^\s*volant:/m.test(theme.replace(/\/\/.*$/gm, ''))
    && /\(v === 'nomad' && NOMAD_GATE\)/.test(theme);
  p7Reads.tc = tc; p7Reads.slots = slots;
  const tcF = /export const THEME_CONFIG: Record<ThemeId, ThemeConfig> = \{\s*plateau: \{ typewriterDefault: true \},\s*flux: \{ typewriterDefault: false \},\s*machina: \{ typewriterDefault: false \},\s*nomad: \{ typewriterDefault: false \},[^\n]*\n\s*volant: \{ typewriterDefault: false \},[^\n]*\n\};/.test(theme);
  const slotsF = /\(v === 'nomad' && NOMAD_GATE\)/.test(theme) && /\(v === 'volant' && FUGUE_GATE\)/.test(theme);
// PARKED 2026-12-02 (Fable, Dec 2 1:08 am: NOMAD S1 added a fourth theme id, nomad, gated to a device that asked; the product is right, the check read the app as it was before it). The line as it stood, verbatim; live successor below:
//   ok('(P7) [Machina successor] the default is a VALUE in each REGISTERED theme\'s config (plateau true, flux false, machina false), and Nomad (on) and Volant (TBD) are marked slots in comments - not registered, not guessed', tc && slots, JSON.stringify({ tc, slots }));
  // SUCCESSOR (FIX, Dec 31; Fugue, the fifth theme, is in the tables now, behind its own gate as Nomad is behind its). The old lines, verbatim:
  //> ok('(P7) [Nomad successor] the default is a VALUE in each theme\'s config (plateau true, flux false, machina false, nomad false), Nomad is registered only through its gate, and Volant (TBD) is a marked slot in a comment - not registered, not guessed', tc && slots, JSON.stringify({ tc, slots }));
  ok('(P7) [Fugue successor] the default is a VALUE in each theme\'s config (plateau true, flux false, machina false, nomad false), Nomad is registered only through its gate, and Fugue (volant) is registered only through its own, its default false', tcF && slotsF, JSON.stringify({ tcF, slotsF }));
  ok('(P8) the session-only flag is gone: no explicitlySetThisSession anywhere in the store', !/explicitlySetThisSession/.test(ws.replace(/\/\/.*$/gm, '')), '');
  ok('(P9) PageEditor reads the page\'s memory ONCE, at mount, and only when the page opens into Draft (Free Write never calls it); the page is held only while Draft is mounted',
    /useEffect\(\(\) => \{\n[\s\S]{0,1800}?if \(mode === 'drafting'\) \{ enterPageTypewriter\(id, initialText\.trim\(\)\.length === 0\); typewriterEnteredRef\.current = true; \}[^\n]*\n\s*\/\/ eslint-disable-next-line react-hooks\/exhaustive-deps\n\s*\}, \[\]\);/.test(pe)
      && /if \(mode !== 'drafting'\) return undefined;\n\s*if \(!typewriterEnteredRef\.current\) \{ typewriterEnteredRef\.current = true; enterPageTypewriter\(id, textRef\.current\.trim\(\)\.length === 0\); \}\n\s*return holdTypewriterPage\(id\);\n\s*\}, \[mode, id\]\);/.test(pe) && !/seedTypewriterDefault|DRAFT_TYPEWRITER_LINE_THRESHOLD/.test(pe.replace(/\/\/.*$/gm, '')), '');
  ok('(P9b) a page opened in FREE WRITE reads its memory the FIRST time it reaches Draft (by the strip), once per mount - so a page that remembers OFF is never left on the global ON left by another page',
    /const typewriterEnteredRef = useRef\(false\);/.test(pe) && (pe.match(/typewriterEnteredRef\.current = true/g) || []).length === 2, '');
  ok('(P10) SCREENPLAY follows the same rule: ScriptEditor enters the page\'s memory at mount (empty = no scenes with text) and holds the page while mounted',
    /enterPageTypewriter\(id, !initialEntry\?\.script \|\| isScriptEmpty\(initialEntry\.script\)\);\s*return holdTypewriterPage\(id\);/.test(se), '');
  ok('(P11) TAB STILL INDENTS: the Tab path (applyFormatAt, a separate gate from applyRailFormat) is untouched by S5 - it does not mention the typewriter',
    (() => { const a = pe.indexOf('const applyFormatAt = (action: FormatAction) => {'); const b = pe.indexOf('\n  };\n', a); return a > 0 && b > a && !/typewriter/i.test(pe.slice(a, b)); })(), '');
}

// ARCHIVED PARK (#13 step 14): archive/typewriter-page.mjs.parked.md record 1
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  const SENTINEL = 'SENTINEL-UNTOUCHED';
  const untouched = async (fn) => {
    const s = fakeStorage(); const m = await boot(await bundle(), s);
    m.setWritingSettings({ typewriter: SENTINEL });
    await fn(m);
    return m.getWritingSettings().typewriter === SENTINEL;
  };
  pok('PARKED (was "(P1) a NEW page opens ON in Arbor and OFF in Flux" via the shared field) - the shared field is UNTOUCHED by enterPageTypewriter for a brand-new page, in either theme; the mirror is gone, not merely wrong',
    (await untouched(async (m) => { m.setTheme('plateau'); m.enterPageTypewriter('p-sentinel-a', true); }))
    && (await untouched(async (m) => { m.setTheme('flux'); m.enterPageTypewriter('p-sentinel-b', true); })));
  pok('PARKED (was "(P2) toggle, reload, and the SAME page keeps it" via the shared field) - the shared field is UNTOUCHED by enterPageTypewriter on reload, for a page with an already-saved value',
    await untouched(async (m) => { m.enterPageTypewriter('p-sentinel-c', false); }));
  pok('PARKED (was "(P3) a SECOND page keeps its OWN setting" via the shared field) - the shared field is UNTOUCHED by enterPageTypewriter for a second, different page',
    await untouched(async (m) => { m.enterPageTypewriter('p-sentinel-d', true); }));
  pok('PARKED (was "(P4) a pre-existing page with text opens OFF" via the shared field) - the shared field is UNTOUCHED by enterPageTypewriter for a pre-existing page that already holds text',
    await untouched(async (m) => { m.setTheme('plateau'); m.enterPageTypewriter('p-sentinel-e', false); }));
  pok('PARKED (was "(P7) the default is a VALUE in each theme\'s config (plateau true, flux false), and Machina (off), Nomad (on) and Volant (TBD) are marked slots in comments - not registered, not guessed") - Machina\'s build (Phase A, Oct 22): Machina is a REGISTERED theme (THEME_CONFIG = plateau + flux + machina, typewriterDefault false); Nomad and Volant stay comment-only slots; live successor: (P7) [Machina successor]',
    p7Reads.tc === true && p7Reads.slots === true, JSON.stringify(p7Reads));
  // WIRE IN (Nov 12) - four parks: (P2)'s "ON in Flux" and the three mutants whose target no longer sees what its name says. Each record re-verifies the new truth from the default leg's reads.
  pok('PARKED (was "(P2) toggle, reload, and the SAME page keeps it - OFF in Arbor and ON in Flux (the saved value beats both the theme and "has text")") - Wire In (Nov 12): the paper Typewriter is retired in Flux (typewriterForPage reads false there whatever a page stored); the stored ON is kept as data and read again in any other theme; live successor: (P2) [Wire In successor]',
    // SUPERSEDED (Free Write = Typewriter, Nov 19): the record re-verified the old claim from these reads; they now read the retired memory as nothing, so it asserts the new truth. The original assertion, verbatim:
    // base.fluxOnKeptPP === false && base.fluxOnData === 'on' && base.fluxOnReadFlux === false && base.fluxOnReadArbor === true, JSON.stringify({ fluxOnData: base.fluxOnData, fluxOnKeptPP: base.fluxOnKeptPP, readFlux: base.fluxOnReadFlux, readArbor: base.fluxOnReadArbor }));
    base.fluxOnKeptPP === false && base.fluxOnData === null && base.fluxOnReadFlux === false && base.fluxOnReadArbor === false, JSON.stringify({ fluxOnData: base.fluxOnData, fluxOnKeptPP: base.fluxOnKeptPP, readFlux: base.fluxOnReadFlux, readArbor: base.fluxOnReadArbor }));
  pok('PARKED (was "a toggle is not written to the page") - the (M) mutant of that name; Wire In (Nov 12): its target key (persistsPP) is false on the CLEAN build now (Flux no longer keeps ON), so it goes red with or without the mutation and proves nothing; live successor: (M) a toggle is not written to the page [Wire In successor]',
    // SUPERSEDED (Free Write = Typewriter, Nov 19): the record re-verified the old claim from these reads; they now read the retired memory as nothing, so it asserts the new truth. The original assertion, verbatim:
    // v.persistsPP === false && v.persistsWI === true, JSON.stringify({ persistsPP: v.persistsPP, persistsWI: v.persistsWI }));
    v.persistsPP === false && v.persistsFW === true, JSON.stringify({ persistsPP: v.persistsPP, persistsWI: v.persistsWI }));
  pok('PARKED (was "the saved value is ignored at mount (text pages always OFF)") - the (M) mutant of that name; Wire In (Nov 12): its target key (persistsPP) is false on the CLEAN build now, so it proves nothing; live successor: (M) the saved value is ignored at mount [Wire In successor]',
    // SUPERSEDED (Free Write = Typewriter, Nov 19): the record re-verified the old claim from these reads; they now read the retired memory as nothing, so it asserts the new truth. The original assertion, verbatim:
    // v.persistsPP === false && v.persistsWI === true, JSON.stringify({ persistsPP: v.persistsPP, persistsWI: v.persistsWI }));
    v.persistsPP === false && v.persistsFW === true, JSON.stringify({ persistsPP: v.persistsPP, persistsWI: v.persistsWI }));
  { const oFx = await scenario(await bundle({ 'store/writingSettings.ts': swap('THEME_CONFIG[getTheme()].typewriterDefault', 'THEME_CONFIG.plateau.typewriterDefault') }));
    pok('PARKED (was "Flux inherits Arbor\'s default (the table is read wrongly)") - the (M) mutant of that name; Wire In (Nov 12): typewriterForPage answers false for Flux before it reads the table, so this mutation (first occurrence, inside typewriterForPage) no longer turns pureRead red; the table is now seen through the first-open SAVE; live successor: (M) Flux\'s saved default is read from Arbor\'s row [Wire In successor]',
      // SUPERSEDED (Free Write = Typewriter, Nov 19): the record re-verified the old claim from these reads; they now read the retired memory as nothing, so it asserts the new truth. The original assertion, verbatim:
      // verdict(oFx).pureRead === true && v.fluxTable === true, JSON.stringify({ pureReadUnderMutant: verdict(oFx).pureRead, fluxTable: v.fluxTable })); }
      verdict(oFx).pureFW === true && v.fluxTableFW === true, JSON.stringify({ pureReadUnderMutant: verdict(oFx).pureRead, fluxTable: v.fluxTable })); }
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nTYPEWRITER-PAGE PARKED: PASS (${parkedChecks.length} checks) - HARNESS_PARKED=1 armed; P1-P4's old shared-field probes retired on purpose, successors in the main tally above.`
    : `\nTYPEWRITER-PAGE PARKED: FAIL - ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

// =============================================================================
// MUTATIONS - each asserts it LANDED, and that the scenario (not a crash) is what went red.
// =============================================================================
async function mutant(name, overrides, which) {
  let o;
  try { o = await scenario(await bundle(overrides)); } catch (e) {
    if (/mutation anchor missing/.test(String(e))) { ok(`(M) ${name}: THE MUTATION LANDED`, false, 'anchor missing'); return; }
    ok(`(M) ${name}: the proof goes RED`, false, 'CRASHED, which is not evidence: ' + String(e).slice(0, 140)); return;
  }
  ok(`(M) ${name}: the proof goes RED`, verdict(o)[which] === false, JSON.stringify(verdict(o)));
}
// typewriter-scope (Fable, Oct 21) - every mutant below used to target an ORIGINAL verdict key
// (newPages/persists/ownPerPage/existingText). Those keys read the shared field enterPageTypewriter
// no longer mirrors into, so they are now UNCONDITIONALLY false regardless of mutation - a mutant
// "passing" against one of them proves nothing (guard-can-pass-while-blind), and two had drifted
// anchors besides (the refactor renamed an intermediate `on` variable out of existence). Retargeted
// to the PP ("per-page", typewriterForPage-based) keys the real P1-P4 successors above use; the
// 'freeWrite' mutants are untouched - that key was never shared-field-based and still measures
// what it always did.
const WS = 'store/writingSettings.ts';
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('the theme default is ignored (every new page OFF)', { [WS]: swap('empty ? THEME_CONFIG[getTheme()].typewriterDefault : false', 'false') }, 'pureRead');
// ---- PARKED - SUPERSEDED (Nov 12, Wire In: Fable's go "BUILD the Corridor on its own in today's Flux"): the paper Typewriter is RETIRED in Flux, so typewriterForPage answers false for Flux before it reads the table. (1) The mutant that reads Flux's
// default from Arbor's row (first occurrence = inside typewriterForPage) no longer turns `pureRead` red - the table is seen through the first-open SAVE now. (2)+(3) The two mutants targeting `persistsPP` aim at a key that is
// false on the CLEAN build now (it demands "ON kept in Flux"), so they go red with or without their mutation and prove nothing. Kept VERBATIM below and no longer run; the successors follow (each targets a key that is true on the clean
// build) and each original is run as a PARKED RECORD (HARNESS_PARKED=1). ----
// await mutant('Flux inherits Arbor\'s default (the table is read wrongly)', { [WS]: swap('THEME_CONFIG[getTheme()].typewriterDefault', 'THEME_CONFIG.plateau.typewriterDefault') }, 'pureRead');
// await mutant('a toggle is not written to the page', { [WS]: swap('if (heldPageId != null) writePageTypewriter(heldPageId, on);', '') }, 'persistsPP');
// await mutant('the saved value is ignored at mount (text pages always OFF)', { [WS]: swap('return saved ?? (empty', 'return (empty') }, 'persistsPP');
// ------------------------------------------------------------------
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('Flux\'s saved default is read from Arbor\'s row (the table is read wrongly where a page\'s first open is saved) [Wire In successor]', { [WS]: swap('if (saved == null) writePageTypewriter(id, empty ? THEME_CONFIG[getTheme()].typewriterDefault : false);', 'if (saved == null) writePageTypewriter(id, empty ? THEME_CONFIG.plateau.typewriterDefault : false);') }, 'fluxTable');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('a toggle is not written to the page [Wire In successor]', { [WS]: swap('if (heldPageId != null) writePageTypewriter(heldPageId, on);', '') }, 'persistsWI');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('the saved value is ignored at mount (text pages always OFF) [Wire In successor]', { [WS]: swap('return saved ?? (empty', 'return (empty') }, 'persistsWI');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('Flux reads the stored value again (the retired paper Typewriter comes back) [Wire In successor]', { [WS]: swap("  if (getTheme() === 'flux') return false;\n", '') }, 'persistsWI');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('every page shares ONE key', { [WS]: swap("const pageKey = (id: string) => `wrizo-typewriter-page-${id}`;", "const pageKey = (_id: string) => `wrizo-typewriter-page`;") }, 'ownPerPagePP');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('a page with text takes the theme default', { [WS]: swap('(empty ? THEME_CONFIG[getTheme()].typewriterDefault : false)', 'THEME_CONFIG[getTheme()].typewriterDefault') }, 'pureRead');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('the first open is not saved (the page does not remember until it is toggled)', { [WS]: swap('if (saved == null) writePageTypewriter(id, empty ? THEME_CONFIG[getTheme()].typewriterDefault : false);', '') }, 'newPagesPP');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('Free Write toggles write a page value (no held-page test)', { [WS]: swap('if (heldPageId != null) writePageTypewriter(heldPageId, on);', "writePageTypewriter(heldPageId ?? 'free', on);") }, 'freeWrite');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the per-page memory is retired, so this mutant's anchor lands in a parked comment and its target key is permanently false (a blind guard); the original, verbatim:
// await mutant('a released page keeps receiving toggles', { [WS]: swap('return () => { if (heldPageId === id) heldPageId = null; };', 'return () => {};') }, 'freeWrite');

// FREE WRITE = TYPEWRITER: the OLD behaviour put back, each edit on a LIVE line, each going RED on a key that is true on the clean build
await mutant('typewriterForPage reads a page\'s stored value again', { [WS]: swap('export function typewriterForPage(_id: string, _empty: boolean): boolean {', 'export function typewriterForPage(_id: string, _empty: boolean): boolean {\n  if (readPageTypewriter(_id) === true) return true;') }, 'keptFW');
await mutant('typewriterForPage gives a new page its theme default again', { [WS]: swap('export function typewriterForPage(_id: string, _empty: boolean): boolean {', 'export function typewriterForPage(_id: string, _empty: boolean): boolean {\n  if (_empty) return THEME_CONFIG[getTheme()].typewriterDefault;') }, 'pureFW');
await mutant('the first open saves a page value again', { [WS]: swap('export function enterPageTypewriter(_id: string, _empty: boolean): void {', 'export function enterPageTypewriter(_id: string, _empty: boolean): void {\n  writePageTypewriter(_id, _empty ? THEME_CONFIG[getTheme()].typewriterDefault : false);') }, 'newFW');
await mutant('a toggle writes the held page\'s value again', { [WS]: swap('export function setTypewriterExplicit(_on: boolean): void {', 'export function setTypewriterExplicit(_on: boolean): void {\n  if (heldPageId != null) writePageTypewriter(heldPageId, _on);') }, 'persistsFW');
await mutant('a page that holds text saves OFF again', { [WS]: swap('export function enterPageTypewriter(_id: string, _empty: boolean): void {', 'export function enterPageTypewriter(_id: string, _empty: boolean): void {\n  if (!_empty) writePageTypewriter(_id, false);') }, 'existingFW');
await mutant('Free Write toggles write a page value (no held-page test)', { [WS]: swap('export function setTypewriterExplicit(_on: boolean): void {', "export function setTypewriterExplicit(_on: boolean): void {\n  writePageTypewriter(heldPageId ?? 'free', _on);") }, 'freeWrite');
await mutant('a released page keeps receiving toggles', { [WS]: (t) => swap('return () => { if (heldPageId === id) heldPageId = null; };', 'return () => {};')(swap('export function setTypewriterExplicit(_on: boolean): void {', 'export function setTypewriterExplicit(_on: boolean): void {\n  if (heldPageId != null) writePageTypewriter(heldPageId, _on);')(t)) }, 'freeWrite');

let failed = 0;
for (const c of checks) {
  if (!c.pass) failed += 1;
  console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + String(c.detail).slice(0, 300)));
}
console.log(failed === 0 ? `\nTYPEWRITER-PAGE VERIFY: PASS (${checks.length} checks)` : `\nTYPEWRITER-PAGE VERIFY: FAIL — ${failed}/${checks.length}`);
process.exit(failed === 0 ? 0 : 1);
