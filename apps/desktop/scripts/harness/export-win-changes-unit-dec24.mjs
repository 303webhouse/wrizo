// EXPORT: HER CHANGES IN A WORD FILE (the Wrizors' picture 4, "With Changes Shown"; Track Changes' kept copy). No browser; the real walk and the real Word writer. The two things that must hold for any
// edit she makes: accept all in Word and the file says her words as they stand; reject all and it says them as they were kept.
//   W1  words added, taken out and typed over: Word's ins and del, the cut words in delText and nowhere else, no author's name, no date, every id its own
//   W2  a paragraph added whole and one taken out whole carry the change on their own ends: accepting or rejecting leaves no empty line
//   W3  a paragraph split, and two joined
//   W4  a footnote added, taken out and reworded
//   W5  a style alone (bold, a face) is no change; nothing changed writes the file as it was, byte for byte
//   W6  her Comments still stand at their words, with changes shown
//   W7  a numbered list with a line taken out stays Word's own list
//   W8  a table taken out and one added: its rows, its paragraphs
//   W9  three hundred random edits: accept all and reject all, every time
// Run: node scripts/harness/export-win-changes-unit-dec24.mjs (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const checks = [];
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nEXPORT-WIN-CHANGES-UNIT-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-CHANGES-UNIT-DEC24 VERIFY: FAIL - ${NAMES.length - passed} of ${NAMES.length} not passed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

const bundle = async (contents) => {
  const res = await build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)persistence(\/entries)?$/ }, () => ({ path: 'store', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'module.exports = {};', loader: 'js' }));
    } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
};

// a stored (not compressed) zip, as store/zipStore.ts writes it: name to text
function unzip(bytes) {
  const b = Buffer.from(bytes), out = {};
  for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28);
    const from = at + 30 + name + extra;
    out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
    at = from + size;
  }
  return out;
}

const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
/** A Word part's paragraphs as they would read after accepting all ('accept') or rejecting all ('reject'): a paragraph whose own end goes is joined to the next, a note's mark is read as that note's words. */
function reads(xml, side, notes = {}, styled = false) {
  const goes = side === 'accept' ? 'del' : 'ins';
  const out = [];
  let carried = '';
  for (const [, inner] of xml.matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)) {
    const pPr = /^<w:pPr>([\s\S]*?)<\/w:pPr>/.exec(inner)?.[0] ?? '';
    const body = inner.slice(pPr.length);
    let text = '';
    let inside = 0;
    for (const m of body.matchAll(/<w:(ins|del)\s[^>]*?(\/?)>|<\/w:(ins|del)>|<w:(t|delText)(?:\s[^>]*)?>([^<]*)<\/w:(?:t|delText)>|<w:(br|tab)\/>|<w:(footnote|endnote)Reference w:id="(\d+)"\/>/g)) {
      if (m[1] && !m[2]) { if (m[1] === goes) inside += 1; }
      else if (m[3]) { if (m[3] === goes) inside -= 1; }
      else if (inside) continue;
      else if (m[4]) text += unesc(m[5]);
      else if (m[6]) text += m[6] === 'br' ? '\n' : '\t';
      else if (m[7]) text += `{${m[7]} ${reads(notes[`${m[7]}:${m[8]}`] ?? '', side).join(' / ')}}`;
    }
    const ends = new RegExp(`<w:rPr>(?:<w:(?:ins|del) [^>]*/>)*?<w:${goes} [^>]*/>`).test(pPr);
    if (ends) carried += text;
    // a paragraph takes the look of the end that stays
    else { out.push((styled ? `${/<w:pStyle w:val="(\w+)"/.exec(pPr)?.[1] ?? ''}${/<w:numId w:val="(\d+)"/.test(pPr) ? '*' : ''}|` : '') + carried + text); carried = ''; }
  }
  if (carried) out.push(carried);
  return out;
}
/** The footnotes and endnotes of a file, each by its kind and number. */
const notesOf = (files) => {
  const notes = {};
  for (const kind of ['footnote', 'endnote']) {
    for (const m of (files[`word/${kind}s.xml`] ?? '').matchAll(new RegExp(`<w:${kind} w:id="(\\d+)">([\\s\\S]*?)</w:${kind}>`, 'g'))) notes[`${kind}:${m[1]}`] = m[2].replace(/<w:r><w:rPr><w:rStyle w:val="\w+Reference"\/><\/w:rPr><w:\w+Ref\/><\/w:r><w:r>(?:<w:rPr>[\s\S]*?<\/w:rPr>)?<w:t xml:space="preserve"> <\/w:t><\/w:r>/, '');
  }
  return notes;
};

try {
  const M = await bundle(`export { proseDocx } from './store/proseDocx'; export { proseDocWithNotes } from './store/proseDoc'; export { trackedDoc } from './store/trackedDoc';`);
  const part = (id, name, words, more = {}) => ({ id, name, level: 0, md: words, txt: words, src: words, html: '', ...more });
  const note = (label, words, endnote = false) => ({ label, endnote, md: words, txt: words, html: words });
  const file = (now, was, more = {}) => {
    const bytes = M.proseDocx(more.title ?? null, now, null, null, null, more.comments ?? [], undefined, null, was ? { parts: was, merge: M.trackedDoc } : null);
    return unzip(bytes);
  };
  const doc = (f) => f['word/document.xml'];
  const both = (f) => ({ accept: reads(doc(f), 'accept', notesOf(f)), reject: reads(doc(f), 'reject', notesOf(f)) });
  /** what the file of these words says when no change is shown */
  const plain = (parts, more = {}) => { const f = file(parts, null, more); return reads(doc(f), 'accept', notesOf(f)); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const holds = (name, nowParts, wasParts, detail = {}, more = {}) => {
    const f = file(nowParts, wasParts, more), r = both(f), want = { accept: plain(nowParts, more), reject: plain(wasParts, more) };
    return { f, pass: same(r.accept, want.accept) && same(r.reject, want.reject), why: { name, got: r, want, ...detail } };
  };
  const one = (words, more) => [part('p', '', words, more)];

  // ---- W1
  {
    const was = one('The tide had gone out further than anyone on the quay could remember, and it did not come back that morning.');
    const now = one('The tide had gone out much further than anyone on the quay could recall, and did not come back.');
    const h = holds('typed over', now, was);
    const x = doc(h.f), ins = [...x.matchAll(/<w:ins ([^>]*)>/g)], del = [...x.matchAll(/<w:del ([^>]*)>/g)];
    const ids = [...x.matchAll(/<w:(?:ins|del) w:id="(\d+)"/g)].map((m) => m[1]);
    const inT = [...x.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('|'), inDel = [...x.matchAll(/<w:delText(?:\s[^>]*)?>([^<]*)<\/w:delText>/g)].map((m) => m[1]).join('|');
    ok('W1: words added, taken out and typed over are Word\'s ins and del; cut words only in delText; author empty, no date, ids unique', h.pass && ins.length > 0 && del.length > 0
      && [...ins, ...del].every((m) => m[1].includes('w:author=""') && !m[1].includes('w:date')) && new Set(ids).size === ids.length
      && inDel.includes('remember') && !inT.includes('remember') && inT.includes('much') && inT.includes('recall'), { ...h.why, inT, inDel, ids });
  }

  // ---- W2
  {
    const a = 'First line stays.\n\nThe second will be taken out.\n\nThird stays.';
    const b = 'First line stays.\n\nThird stays.\n\nA fourth she added.';
    const h = holds('whole paragraphs', one(b), one(a));
    const ends = [...doc(h.f).matchAll(/<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*?<w:rPr><w:(ins|del) /g)].map((m) => m[1]);
    ok('W2: a paragraph added whole and one taken out whole carry it on their own ends', h.pass && ends.includes('ins') && ends.includes('del'), { ...h.why, ends });
  }

  // ---- W3
  {
    const split = holds('split', one('The bell waited through the hour.\n\nAnd the master counted.'), one('The bell waited through the hour. And the master counted.'));
    const joined = holds('join', one('The bell waited through the hour. And the master counted.'), one('The bell waited through the hour.\n\nAnd the master counted.'));
    ok('W3: a paragraph split and two joined read right both ways', split.pass && joined.pass, { split: split.why, joined: joined.why });
  }

  // ---- W4
  {
    const n1 = { notes: [note('a', 'A pier is not a quay.')] }, n2 = { notes: [note('a', 'A quay is not a pier.'), note('b', 'Said of the ferry.')] };
    const added = holds('added', one('The quay\u0001a\u0002 was empty.\n\nThe ferry\u0001b\u0002 was late.', n2), one('The quay\u0001a\u0002 was empty.\n\nThe ferry was late.', n1));
    const gone = holds('gone', one('The quay was empty.'), one('The quay\u0001a\u0002 was empty.', n1));
    ok('W4: a footnote added, taken out and reworded reads right both ways, its words marked in the notes too', added.pass && gone.pass && /<w:ins /.test(added.f['word/footnotes.xml'] ?? '') && /<w:del /.test(added.f['word/footnotes.xml'] ?? '') && /<w:delText/.test(gone.f['word/footnotes.xml'] ?? ''), { added: added.why, gone: gone.why });
  }

  // ---- W5
  {
    const styled = file(one('A **bold** word and an *odd* one.'), one('A bold word and an odd one.'));
    const plainly = file(one('A bold word, and nothing moved.'), one('A bold word, and nothing moved.')), before = file(one('A bold word, and nothing moved.'), null);
    ok('W5: a style alone is no change; nothing changed writes the file as it was', !/<w:(?:ins|del) /.test(doc(styled)) && /<w:b\/>/.test(doc(styled)) && same(plainly, before), { styled: doc(styled).slice(-300) });
  }

  // ---- W6
  {
    const open = '\u000E', close = '\u0010', k = String.fromCharCode(0xe000);
    const now = one(`The harbour ${open}${k}master${close}${k} counted the boats twice.`);
    const f = file(now, one('The harbour master counted the boats.'), { comments: ['Who is this?'] });
    ok('W6: her Comment still stands at its word, with changes shown', /<w:commentRangeStart w:id="0"\/>/.test(doc(f)) && /<w:commentRangeEnd w:id="0"\/>/.test(doc(f)) && /<w:ins [^>]*><w:r>(?:(?!<\/w:r>)[\s\S])*twice/.test(doc(f)) && /Who is this\?/.test(f['word/comments.xml'] ?? ''), { x: doc(f).slice(-600) });
  }

  // ---- W7
  {
    const now = one('#. Cast off\n#. Stow the lines\n#. Set the watch');
    const was = one('#. Cast off\n#. Ring the bell\n#. Stow the lines\n#. Set the watch');
    const h = holds('list', now, was);
    const paras = [...doc(h.f).matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)].map((m) => m[1]);
    const kept = paras.filter((p) => !/<w:rPr><w:del /.test(p) && /<w:t/.test(p)), lost = paras.filter((p) => /<w:rPr><w:del /.test(p));
    ok('W7: a numbered list with a line taken out stays Word\'s own list, and the line taken out says so', kept.length === 3 && kept.every((p) => /<w:numPr>/.test(p)) && lost.length === 1 && /Ring the bell/.test(lost[0]) && /<w:numPr>/.test(lost[0])
      && h.pass, { ...h.why, kept: kept.length, lost: lost.length, x: paras });
  }

  // ---- W8
  {
    const table = (cell) => ({ kind: 'table', above: [[{ t: 'Figure 1. Ferries' }]], head: ['Boat', 'Seats'], rows: [['Marsh', cell]], below: [], right: [false, true], part: 1, alt: '', words: { missing: 'No picture.' } });
    const now = one('Before.\n\n\u00030\u0004\n\nAfter.', { figures: [table('14')] }), was = one('Before.\n\n\u00030\u0004\n\nAfter.', { figures: [table('12')] });
    const h = holds('changed table', now, was);
    const rows = [...doc(h.f).matchAll(/<w:tr>(?:<w:trPr>)([\s\S]*?)<\/w:trPr>/g)].map((m) => m[1]);
    ok('W8: a table changed is shown as the old one taken out and the new one added, rows and paragraphs both', h.pass && rows.filter((r) => /<w:del /.test(r)).length === 2 && rows.filter((r) => /<w:ins /.test(r)).length === 2
      && /<w:delText[^>]*>12<\/w:delText>/.test(doc(h.f)), { ...h.why, rows });
  }

  // ---- W9
  {
    let seed = 7;
    const rnd = (n) => { seed = (Math.imul(seed, 48271) >>> 0) % 2147483647; return seed % n; };
    const WORDS = ['tide', 'bell', 'quay', 'ferry', 'master', 'gull', 'the', 'a', 'and', 'went', 'out', 'grey', 'hour', 'lantern', '—', ',', '.', '“stay”', 'café', '🌊'];
    const word = () => WORDS[rnd(WORDS.length)];
    const sentence = () => Array.from({ length: 3 + rnd(9) }, word).join(' ');
    const start = () => Array.from({ length: 1 + rnd(5) }, () => (rnd(6) === 0 ? `## ${sentence()}` : rnd(5) === 0 ? `- ${sentence()}` : sentence()));
    const edit = (paras) => {
      const p = paras.slice();
      for (let e = 1 + rnd(5); e > 0; e -= 1) {
        const at = rnd(p.length), words = p[at].split(' ');
        const what = rnd(8);
        if (what === 0) words.splice(rnd(words.length + 1), 0, word());
        else if (what === 1 && words.length > 1) words.splice(rnd(words.length), 1 + rnd(2));
        else if (what === 2) words[rnd(words.length)] = word();
        else if (what === 3) { p.splice(at, 0, sentence()); continue; }
        else if (what === 4 && p.length > 1) { p.splice(at, 1); continue; }
        else if (what === 5 && words.length > 2) { const k = 1 + rnd(words.length - 1); p.splice(at, 1, words.slice(0, k).join(' '), words.slice(k).join(' ')); continue; }
        else if (what === 6 && at + 1 < p.length) { p.splice(at, 2, `${p[at]} ${p[at + 1]}`); continue; }
        else { const k = rnd(words.length); if (/^\p{L}/u.test(words[k] ?? '')) words[k] = `**${words[k]}**`; }
        p[at] = words.join(' ');
      }
      return p.filter((x) => x.trim() && !/^(##|-)\s*$/.test(x.trim()));
    };
    let bad = null, runs = 0;
    for (let i = 0; i < 300 && !bad; i += 1) {
      const a = start(), b = edit(a);
      if (!b.length) continue;
      runs += 1;
      const h = holds(`run ${i}`, one(b.join('\n\n')), one(a.join('\n\n')), { a, b });
      if (!h.pass) bad = h.why;
      else {
        const stands = file(one(b.join('\n\n')), null), got = reads(doc(h.f), 'accept', {}, true), want = reads(doc(stands), 'accept', {}, true);
        if (!same(got, want)) bad = { run: i, styles: true, a, b, got, want };
      }
    }
    ok('W9: three hundred random edits: accept all reads as her words now, headings and bullets too; reject all as they were kept', !bad && runs > 280, bad ?? { runs });
  }
} catch (e) {
  ok('W9: the checks ran', false, String(e?.stack ?? e).slice(0, 700));
}
done();
