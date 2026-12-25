// EXPORT: THE SCRIVENER SAMPLES (Fable's scrivener-import-brief-dec24.md: "make three samples with a script, in the harness and not as files of anyone's"). One small project, written as Scrivener
// writes it: version 3 (Files/Data/<UUID>/…), version 2 (Files/Docs/<ID>…, as on a Mac, with a .links file), and version 3 zipped with its folder inside a folder. Nothing here is anyone's work.
//   the Draft: "Chapter One" (a folder with words of its own) holding "The Letter" (a linked comment and footnote) and an untitled document (with a picture); "Unwritten" (never written in);
//              "Typed Notes" (a footnote and an annotation typed in the line, a styled heading)
//   outside it: Characters, Places, Research (a document and a picture), the Trash, a snapshot, a label, a status, a keyword, a target
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PNG = new Uint8Array(fs.readFileSync(path.join(HERE, '..', 'fixtures', 'import', 'harbor.png')));
export const NAME = 'Harbor Lights';
const enc = (s) => new TextEncoder().encode(s);
// a letter outside ASCII: by its Windows code page byte where that is the same as Unicode's (é), else by its Unicode number (’), as a Mac writes either
const esc = (s) => s.replace(/[\\{}]/g, (c) => `\\${c}`).replace(/[^\x00-\x7f]/g, (c) => { const n = c.charCodeAt(0); return n >= 0xa0 && n < 256 ? `\\'${n.toString(16)}` : `\\u${n}?`; });
const HEAD = '{\\rtf1\\ansi\\ansicpg1252\\cocoartf2580\n{\\fonttbl\\f0\\fswiss\\fcharset0 Helvetica;}\n{\\colortbl;\\red255\\green255\\blue255;}\n\\pard\\tx560\\pardirnatural\\partightenfactor0\n\\f0\\fs24 \\cf0 ';
/** A document as a Mac writes it: a paragraph ends with a backslash and a line's end. */
const rtf = (paragraphs) => enc(`${HEAD}${paragraphs.join('\\\n')}}`);
const link = (id, words) => `{\\field{\\*\\fldinst{HYPERLINK "scrivcmt://${id}"}}{\\fldrslt ${esc(words)}}}`;
const picture = `{\\pict\\pngblip\\picw2\\pich2\\picwgoal1440\\pichgoal960 ${[...PNG].map((b) => b.toString(16).padStart(2, '0')).join('')}}`;

export const WORDS = {
  chapter: 'Before the storm came, the harbor café was quiet.',
  letter: ['The letter came on a Tuesday, sealed with blue wax.', 'She did not open it.'],
  untitled: 'Nobody answered the door that night.',
  heading: 'The Dock',
  typed: 'The boats were tied. Ada waited by the rail.',
};
export const NOTES = { comment: 'Is wax right for 1890?', footnote: 'See the harbor master’s log, vol. 2.', typedFoot: 'Three of them, by the count.', typedComment: 'Too soon?', letterNote: 'Check the colour of the wax.' };
export const SYNOPSES = { chapter: 'The storm comes.', letter: 'A letter arrives.', untitled: 'Nobody answers.', ada: 'Keeper of the light.', tide: 'Tides for October.' };

const IDS = { draft: 1, chapter: 2, letter: 3, untitled: 4, unwritten: 5, typed: 6, characters: 7, ada: 8, places: 9, light: 10, research: 11, tide: 12, photo: 13, trash: 14, cut: 15 };

/** The .scrivx: the binder, and the settings the counts are made from. */
function scrivx(v) {
  const id = (k) => (v === 3 ? `UUID="${uuid(k)}"` : `ID="${IDS[k]}"`);
  const item = (k, type, title, { compile = true, meta = '', children = '' } = {}) =>
    `<BinderItem ${id(k)} Type="${type}" Created="2026-10-01 10:00:00 -0600" Modified="2026-10-02 10:00:00 -0600">${title === null ? '' : `<Title>${title}</Title>`}<MetaData>${compile ? '<IncludeInCompile>Yes</IncludeInCompile>' : ''}${meta}</MetaData>${children ? `<Children>${children}</Children>` : ''}</BinderItem>`;
  const binder = [
    item('draft', 'DraftFolder', 'Manuscript', { children: [
      item('chapter', 'Folder', 'Chapter One', { children: [
        item('letter', 'Text', 'The Letter', { meta: '<LabelID>1</LabelID>' }),
        item('untitled', 'Text', null, { meta: '<StatusID>0</StatusID>' }),
      ].join('') }),
      item('unwritten', 'Text', 'Unwritten'),
      item('typed', 'Text', 'Typed Notes', { compile: false }),
    ].join('') }),
    item('characters', 'Folder', 'Characters', { compile: false, children: item('ada', 'Text', 'Ada Marsh', { compile: false }) }),
    item('places', 'Folder', 'Places', { compile: false, children: item('light', 'Text', 'The Lighthouse', { compile: false }) }),
    item('research', 'ResearchFolder', 'Research', { compile: false, children: [item('tide', 'Text', 'Tide Tables', { compile: false }), item('photo', 'Image', 'Harbor Photo', { compile: false })].join('') }),
    item('trash', 'TrashFolder', 'Trash', { compile: false, children: item('cut', 'Text', 'Cut Scene', { compile: false }) }),
  ].join('');
  return enc(`<?xml version="1.0" encoding="UTF-8"?>\n<ScrivenerProject Version="${v === 3 ? '2.0' : '1.0'}" Identifier="S${v}">\n<Binder>${binder}</Binder>\n<LabelSettings><Title>Label</Title><Labels><Label ID="-1">No Label</Label><Label ID="1">Red</Label></Labels></LabelSettings>\n<StatusSettings><Title>Status</Title><StatusItems><Status ID="-1">No Status</Status><Status ID="0">First Draft</Status></StatusItems></StatusSettings>\n<Keywords><Keyword ID="0"><Title>sea</Title></Keyword></Keywords>\n<ProjectTargets Notify="No"><DraftTarget Type="Words">50000</DraftTarget><SessionTarget Type="Words">0</SessionTarget></ProjectTargets>\n</ScrivenerProject>\n`);
}
export const uuid = (k) => `11111111-0000-4000-8000-0000000000${String(IDS[k]).padStart(2, '0')}`;

const COMMENT_ID = 'C0000000-0000-4000-8000-000000000001', FOOT_ID = 'F0000000-0000-4000-8000-000000000002';
const sideRtf = (text) => `{\\rtf1\\ansi\\ansicpg1252{\\fonttbl\\f0\\fswiss Helvetica;}\\f0\\fs22 ${esc(text)}}`;
/** content.comments / <ID>.comments (version 3, and version 2 on Windows). */
const commentsXml = () => enc(`<?xml version="1.0" encoding="UTF-8"?>\n<Comments Version="1.0"><Comment ID="${COMMENT_ID}" Color="1 0.9 0.4"><![CDATA[${sideRtf(NOTES.comment)}]]></Comment><Comment ID="${FOOT_ID}" Footnote="Yes"><![CDATA[${sideRtf(NOTES.footnote)}]]></Comment></Comments>`);
/** <ID>.links (version 2 on a Mac): each note by its start and length in the document's letters, a paragraph's end being one. */
function linksXml() {
  const text = WORDS.letter.join('\n');
  const range = (w) => `${text.indexOf(w)},${w.length}`;
  const one = (foot, w, body) => `<Comment IsFootnote="${foot ? 'Yes' : 'No'}" Collapsed="No"><Range>${range(w)}</Range><Color>0.992 0.929 0.525</Color><RTF><![CDATA[${sideRtf(body)}]]></RTF></Comment>`;
  return enc(`<?xml version="1.0" encoding="UTF-8"?>\n<Links Version="1.0"><CommentsAndFootnotes>${one(true, 'Tuesday', NOTES.footnote)}${one(false, 'blue wax', NOTES.comment)}</CommentsAndFootnotes></Links>`);
}

const letterLinked = () => [
  `The letter came on a ${link(FOOT_ID, 'Tuesday')}, sealed with ${link(COMMENT_ID, 'blue wax')}.`,
  WORDS.letter[1],
];
const typedDoc = () => [
  `<$Scr_H::2>${WORDS.heading}<!$Scr_H::2>`,
  `The boats were tied.\\{\\\\Scrv_fn=${NOTES.typedFoot}\\\\end_Scrv_fn\\} Ada waited \\{\\\\Scrv_annot \\\\color=\\{\\\\R=1.000000\\\\G=0.000000\\\\B=0.000000\\} \\\\text=${NOTES.typedComment}\\\\end_Scrv_annot\\}by the rail.`,
];

/** The project's files by their paths, under `top` (the .scriv folder's own path). Version 2 is as a Mac writes it: The Letter's notes are in its .links. */
export function sample(version, top = `${NAME}.scriv/`) {
  const files = new Map();
  const put = (p, bytes) => files.set(top + p, bytes);
  put(`${NAME}.scrivx`, scrivx(version));
  const at = (k, part) => (version === 3 ? `Files/Data/${uuid(k)}/${{ text: 'content.rtf', synopsis: 'synopsis.txt', notes: 'notes.rtf', comments: 'content.comments', image: 'content.png' }[part]}`
    : `Files/Docs/${IDS[k]}${{ text: '.rtf', synopsis: '_synopsis.txt', notes: '_notes.rtf', comments: '.comments', links: '.links', image: '.png' }[part]}`);
  put(at('chapter', 'text'), rtf([esc(WORDS.chapter)]));
  put(at('chapter', 'synopsis'), enc(SYNOPSES.chapter));
  if (version === 3) {
    put(at('letter', 'text'), rtf(letterLinked()));
    put(at('letter', 'comments'), commentsXml());
  } else {
    put(at('letter', 'text'), rtf(WORDS.letter.map(esc)));
    put(at('letter', 'links'), linksXml());
  }
  put(at('letter', 'synopsis'), enc(SYNOPSES.letter));
  put(at('letter', 'notes'), rtf([esc(NOTES.letterNote)]));
  put(at('untitled', 'text'), rtf([esc(WORDS.untitled), picture]));
  put(at('untitled', 'synopsis'), enc(SYNOPSES.untitled));
  put(at('typed', 'text'), rtf(typedDoc()));
  put(at('ada', 'text'), rtf(['She keeps the lighthouse.']));
  put(at('ada', 'synopsis'), enc(SYNOPSES.ada));
  put(at('light', 'text'), rtf(['White, with a red door.']));
  put(at('tide', 'text'), rtf(['High water at six.']));
  put(at('tide', 'synopsis'), enc(SYNOPSES.tide));
  put(at('photo', 'image'), PNG);
  put(at('cut', 'text'), rtf(['This was cut.']));
  put(version === 3 ? `Snapshots/${uuid('letter')}.snapshots/2026-10-02-10-00-00-0600.rtf` : 'Snapshots/3.snapshots/2026-10-02-10-00-00.rtf', rtf(['An older letter.']));
  return files;
}

/** A zip of those files (deflated), as Scrivener's backups and a Mac's Compress make them. `locked`: each file marked as locked with a password. */
export function zipOf(files, { locked = false } = {}) {
  const table = Int32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const u = (n, len) => Buffer.from(Array.from({ length: len }, (_, i) => Math.floor(n / 256 ** i) & 255));
  const parts = [], central = [];
  let at = 0;
  for (const [name, bytes] of files) {
    const n = Buffer.from(name, 'utf8'), packed = zlib.deflateRawSync(bytes), sum = crc(bytes), flags = 0x800 | (locked ? 1 : 0);
    const head = Buffer.concat([u(0x04034b50, 4), u(20, 2), u(flags, 2), u(8, 2), u(0, 4), u(sum, 4), u(packed.length, 4), u(bytes.length, 4), u(n.length, 2), u(0, 2), n, packed]);
    central.push(Buffer.concat([u(0x02014b50, 4), u(20, 2), u(20, 2), u(flags, 2), u(8, 2), u(0, 4), u(sum, 4), u(packed.length, 4), u(bytes.length, 4), u(n.length, 2), u(0, 12), u(at, 4), n]));
    parts.push(head);
    at += head.length;
  }
  const dir = Buffer.concat(central);
  return new Uint8Array(Buffer.concat([...parts, dir, u(0x06054b50, 4), u(0, 4), u(files.size, 2), u(files.size, 2), u(dir.length, 4), u(at, 4), u(0, 2)]));
}
