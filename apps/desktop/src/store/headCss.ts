// A HEAD'S ROOM IN THE WEB PAGE AND THE E-BOOK (Fable, Dec 27): over a name or a heading of hers one and a half times its size, under it half, none over the first, its own lines single. Marks the writers put
// (reorg/publishingText.ts headsIn): data-own-rules, a poem's, a Title Page's and an in-world document's headings, which keep their own; data-sub, one straight under its name or under another heading
const EACH = [1, 2, 3, 4, 5, 6].map((n) => `h${n}`);
export const HEAD_CSS = `h1,h2,h3,h4,h5,h6{line-height:1.25}${EACH.map((h) => `${h}:not([data-own-rules])`).join(',')}{margin:1.5em 0 .5em;break-after:avoid;page-break-after:avoid}`
  + `${EACH.map((h) => `${h}:first-child`).join(',')}{margin-top:0}${EACH.map((h) => `${h}[data-sub]`).join(',')}{margin-top:0}`;
