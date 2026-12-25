// A SMALL XML READER FOR THE BOX'S BROWSERLESS CHECKS ONLY (EXPORT, Import a Draft). The app reads Word files with the browser's DOMParser; Node has none, so the unit check reads them with this. It gives only
// what store/importFile/docx.ts asks of an element. It is not a general XML parser and no product code imports it.
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(#x[0-9a-fA-F]+|#\d+|\w+);/g, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITY[e] ?? m));

class El {
  constructor(qname, attrs, scope) {
    const colon = qname.indexOf(':');
    this.localName = colon < 0 ? qname : qname.slice(colon + 1);
    this.namespaceURI = scope[colon < 0 ? '' : qname.slice(0, colon)] ?? null;
    this.attrs = attrs;
    this.scope = scope;
    this.children = [];
    this.parts = [];
  }
  get textContent() { return this.parts.map((p) => (typeof p === 'string' ? p : p.textContent)).join(''); }
  // odt.ts reads a paragraph's words between its elements, as the browser gives them
  get childNodes() { return this.parts.map((p) => (typeof p === 'string' ? { nodeType: 3, textContent: p } : p)); }
  get nodeType() { return 1; }
  getAttribute(q) { return this.attrs.has(q) ? this.attrs.get(q) : null; }
  hasAttribute(q) { return this.attrs.has(q); }
  find(ns, local) {
    for (const [q, v] of this.attrs) {
      const colon = q.indexOf(':');
      if (colon > 0 && q.slice(colon + 1) === local && this.scope[q.slice(0, colon)] === ns) return v;
    }
    return null;
  }
  getAttributeNS(ns, local) { return this.find(ns, local); }
  hasAttributeNS(ns, local) { return this.find(ns, local) !== null; }
}

export function parseXml(text) {
  const stack = [];
  let root = null, bad = false;
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([^\s>]+)\s*>|<([^\s/>!?]+)((?:\s+[^\s=]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)|(<)/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const [, cdata, close, open, attrText, selfClose, chars, stray] = m;
    const top = stack[stack.length - 1];
    if (open) {
      const attrs = new Map();
      for (const a of attrText.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs.set(a[1], unescape(a[2] ?? a[3]));
      let scope = top ? top.scope : { xml: 'http://www.w3.org/XML/1998/namespace' };
      const declared = [...attrs].filter(([q]) => q === 'xmlns' || q.startsWith('xmlns:'));
      if (declared.length) { scope = { ...scope }; for (const [q, v] of declared) scope[q === 'xmlns' ? '' : q.slice(6)] = v; }
      const el = new El(open, attrs, scope);
      if (top) { top.children.push(el); top.parts.push(el); } else if (root) bad = true; else root = el;
      if (!selfClose) stack.push(el);
    } else if (close !== undefined) {
      if (!top || (close.includes(':') ? close.slice(close.indexOf(':') + 1) : close) !== top.localName) bad = true;
      stack.pop();
    } else if (cdata !== undefined) top?.parts.push(cdata);
    else if (chars !== undefined) top?.parts.push(unescape(chars));
    else if (stray) bad = true;
  }
  if (stack.length || !root) bad = true;
  return { documentElement: root, getElementsByTagName: (name) => (bad && name === 'parsererror' ? [{}] : []) };
}
