// A SMALL WEB PAGE READER FOR THE BOX'S BROWSERLESS CHECKS ONLY (EXPORT, Import a Draft). The app reads a page with the browser's DOMParser; Node has none, so the unit check reads them with this. It knows the
// habits the samples and the test pages use (tags left open, unquoted attributes, comments, raw style and script) and gives only what store/importFile/html.ts asks of an element. It is not a general page parser
// and no product code imports it: the check on screen reads the same sample with the browser's own.
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', middot: '·', copy: '©' };
const unescape = (s) => s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z]+);?/g, (m, e) => (e[0] === '#' ? String.fromCodePoint(/x/i.test(e[1]) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : NAMED[e] ?? m));
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const CLOSES_P = new Set(['address', 'article', 'aside', 'blockquote', 'center', 'div', 'dl', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
/** An opening tag closes these, where one is open above it and nothing that keeps it stands between. */
const ENDS = { li: [['li'], ['ul', 'ol']], tr: [['tr'], ['table']], td: [['td', 'th'], ['tr', 'table']], th: [['td', 'th'], ['tr', 'table']], dt: [['dt', 'dd'], ['dl']], dd: [['dt', 'dd'], ['dl']] };

class Node_ {
  constructor(nodeType, parentNode) { this.nodeType = nodeType; this.parentNode = parentNode; this.childNodes = []; this.nodeValue = null; }
}
class El extends Node_ {
  constructor(name, attrs, parentNode) { super(1, parentNode); this.localName = name; this.attrs = attrs; }
  getAttribute(q) { return this.attrs.has(q) ? this.attrs.get(q) : null; }
  get classList() { return [...new Set((this.attrs.get('class') ?? '').split(/[\t\n\f\r ]+/).filter(Boolean))]; }
}

export function parseHtml(source) {
  const root = new El('html', new Map(), null);
  let top = root;
  const leaf = (type, value) => { const n = new Node_(type, top); n.nodeValue = value; top.childNodes.push(n); };
  const open = (names, stops) => { for (let e = top; e && e !== root; e = e.parentNode) { if (names.includes(e.localName)) return e; if (stops.includes(e.localName)) return null; } return null; };
  const re = /<!--([\s\S]*?)(?:-->|$)|<![^>]*>|<\?[^>]*>|<\/([a-zA-Z][^\s>/]*)[^>]*>|<([a-zA-Z][^\s>/]*)(?![^\s>/])((?:\s|\/(?!>)|[^\s"'>/=]+(?![^\s"'>/=])(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\/?>|([^<]+|<)/g;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    const [whole, comment, close, start, attrText, chars] = m;
    if (comment !== undefined) leaf(8, comment);
    else if (whole.startsWith('<!') || whole.startsWith('<?')) { if (!/^<!doctype/i.test(whole)) leaf(8, whole.slice(2, -1)); }
    else if (close !== undefined) {
      const name = close.toLowerCase();
      if (name === 'html' || name === 'body') continue;
      for (let e = top; e && e !== root; e = e.parentNode) if (e.localName === name) { top = e.parentNode; break; }
    } else if (start !== undefined) {
      const name = start.toLowerCase();
      const attrs = new Map();
      for (const a of attrText.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) if (!attrs.has(a[1].toLowerCase())) attrs.set(a[1].toLowerCase(), unescape(a[2] ?? a[3] ?? a[4] ?? ''));
      if (name === 'html') { for (const [k, v] of attrs) root.attrs.set(k, v); continue; }
      if (CLOSES_P.has(name)) { const p = open(['p'], ['table', 'td', 'th', 'li', 'div', 'blockquote']); if (p) top = p.parentNode; }
      if (ENDS[name]) { const e = open(...ENDS[name]); if (e) top = e.parentNode; }
      const el = new El(name, attrs, top);
      top.childNodes.push(el);
      if (RAW.has(name)) {
        const end = new RegExp(`</${name}\\s*>`, 'ig');
        end.lastIndex = re.lastIndex;
        const at = end.exec(source);
        const text = new Node_(3, el);
        text.nodeValue = source.slice(re.lastIndex, at ? at.index : source.length);
        el.childNodes.push(text);
        re.lastIndex = at ? end.lastIndex : source.length;
      } else if (!VOID.has(name)) top = el;
    } else {
      const value = unescape(chars);
      const last = top.childNodes[top.childNodes.length - 1];
      if (last?.nodeType === 3) last.nodeValue += value; else leaf(3, value);
    }
  }
  return { documentElement: root };
}
