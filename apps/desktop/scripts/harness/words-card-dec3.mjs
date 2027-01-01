// A CARD IS A CARD, AND "PORT" SAYS NOTHING (POLISH; Nick, Dec 2, note C5; Fable, Dec 2, 4:17 pm item 5: "'Nodes' and 'PORT TO…' are outside the one set. With the one set on, a card is a Card. Say what
// 'PORT TO…' does and give it a plain verb. This replaces my Nov 30 yes to keeping Node"). Every word the app can say is read, in each theme on the redesign as it ships (?reorg=1), through the app's own
// lexicon. What the two old doors do: "PORT TO…" puts this Page on a card of a Board; "Port to a Board…" copies the Page's words onto a Board as a card that links back.
//
//   C1  no word says "node" or "block" where it means a card (the exceptions are named here, each with what it really means)
//   C2  no word says "port" as a verb
//   C3  the two doors say what they do: "Place on a Card…" and "Copy to a Board…"
//   C4  the sheet that opens for the second says the same, not "Port"
//   C5  the labels that name a card (buttons, heads, counts) are in Title Case (Fable, Dec 3, 1:55 pm); sentences stay sentences. The theme read is read back from the page
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/words-card-dec3.mjs
import fs from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';
process.env.WS_ALL_WORDS = '1';   // this file reads labels through the lexicon's seam: the words of the parts that wait are fetched with the page (Fable, Jan 1, 2027; scripts/later-words.mjs)

const checks = [];
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
//> const CASED = { walkPrev: 'Previous Card', walkNext: 'Next Card', walkResize: 'Resize Card', boardAddCard: 'Add Card', mobileAddCard: 'Add Card', graftPlanCardsOne: '1 Card', graftPlanCardsMany: '{n} Cards', helpBlocksN: '{n} Cards' };
const CASED = { walkPrev: 'Previous Note', walkNext: 'Next Note', walkResize: 'Resize Note', boardAddCard: 'Add Note', mobileAddCard: 'Add Note', graftPlanCardsOne: '1 Note', graftPlanCardsMany: '{n} Notes', helpBlocksN: '{n} Notes' };
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
// "block" that is not a card: a block of text, or a quotation set off as a block
const NOT_A_CARD = {
  draftQuote: 'the block quote of her text',
  samePageKeptBoth: 'a block of her text, kept twice when two windows wrote it',
  flux3BlockOne: "the paragraphs of her text, counted in the page header of Flux (INK's footer replaces that line)",
  flux3BlockMany: "the same, more than one",
};

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload();
  await app.waitFor('!!window.wrizoDeskLexicon', { label: 'the lexicon seam', timeout: 20000 });
  for (const [theme, name] of THEMES) {
    await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
    await app.reload();
    await app.waitFor('!!window.wrizoDeskLexicon', { label: 'the lexicon seam', timeout: 20000 });
    const read = await app.evalJs(`(() => { const L = window.wrizoDeskLexicon; const said = L.CANONICAL_TERMS.map((k) => [k, String(L.t(k, '${theme}') ?? '')]);
      return { count: said.length, card: said.filter(([, v]) => /\\b(nodes?|blocks?)\\b/i.test(v)), port: said.filter(([, v]) => /\\bport(ed|ing|s)?\\b/i.test(v)), place: L.t('graftPlaceThis', '${theme}'), copy: L.t('pageFacePortToBoard', '${theme}') }; })()`);
    const card = read.card.filter(([k]) => !NOT_A_CARD[k]);
    ok(`C1 [${name}]: no word says "node" or "block" for a card (${read.count} words read)`, read.count > 1000 && card.length === 0, card);
    ok(`C2 [${name}]: no word says "port"`, read.count > 1000 && read.port.length === 0, read.port);
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok(`C3 [${name}]: the two doors say what they do`, read.place === 'Place on a Card…' && read.copy === 'Copy to a Board…', { place: read.place, copy: read.copy });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok(`C3 [${name}]: the two doors say what they do`, read.place === 'Place on a Note…' && read.copy === 'Copy to a Board…', { place: read.place, copy: read.copy });
    ok(`C3 [${name}]: the two doors say what they do`, read.place === 'Place on Note…' && read.copy === 'Copy to Board…', { place: read.place, copy: read.copy });
    const cased = await app.evalJs(`(() => ({ worn: document.documentElement.getAttribute('data-theme'), said: Object.fromEntries(${JSON.stringify(Object.keys(CASED))}.map((k) => [k, String(window.wrizoDeskLexicon.t(k, '${theme}') ?? '')])) }))()`);
    const off = Object.entries(CASED).filter(([k, v]) => cased.said[k] !== v).map(([k]) => [k, cased.said[k]]);
    ok(`C5 [${name}]: the labels that name a card are in Title Case`, cased.worn === theme && off.length === 0, { worn: cased.worn, off });
    for (const [k, v] of [...card, ...read.port]) console.log(`WORD [${name}] ${k} = ${v}`);
  }
});

const sheet = fs.readFileSync(new URL('../../src/components/PortToBoardSheet.tsx', import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n');
const spread = fs.readFileSync(new URL('../../src/pages/Spread.tsx', import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*|\{\/\*)/.test(l)).join('\n');
const said = [...(sheet + spread).matchAll(/[>`'"]\s*Port(?: these| to|…| \{)[^<`'"]*/g)].map((m) => m[0]);
ok('C4: the copy sheet and the spread say no "Port"', said.length === 0, said);

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nWORDS-CARD-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWORDS-CARD-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
