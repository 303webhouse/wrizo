// THE CHART ON THE PAGE (Figures tip 4, FIX): <wz-chart> draws her chart with the drawer (store/chartDraw.ts) into its own shadow, so not one of its words is in the page's text (innerText, textContent, search,
// count, copy and the saved words read the block's lines alone), and they still wear the page's faces. It draws at the size it is given, again when that changes or the theme or the page's tone does.
import { drawChart, type ChartInks, type ChartKind } from '../store/chartDraw';
import { ensureThemeFonts } from '../store/themeFonts';

interface Spec { kind: ChartKind; rows: { label: string; value: number; text: string }[]; name: string; number: string; colour: string | null; note: string }

const rgb = (s: string): [number, number, number, number] => { const m = s.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return [m[0] ?? 0, m[1] ?? 0, m[2] ?? 0, m[3] ?? 1]; };
const hex = (c: [number, number, number]): string => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a: [number, number, number, number], b: [number, number, number, number], t: number): string => hex([0, 1, 2].map((i) => a[i]! * t + b[i]! * (1 - t)) as [number, number, number]);
// the paper she sees behind the chart: the nearest ancestor with a ground of its own
function paperBehind(el: Element): [number, number, number, number] {
  for (let e: Element | null = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0.5) return c; }
  return [251, 251, 250, 1];
}

const LIVE = new Set<WzChart>();
let watching = false;
function watchTheme(): void {
  if (watching) return;
  watching = true;
  new MutationObserver(() => LIVE.forEach((c) => c.draw())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-page', 'data-arbor2-room', 'data-machina2-room'] });
}

class WzChart extends HTMLElement {
  private sizes: ResizeObserver | null = null;
  private drawn = '';

  connectedCallback(): void {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    LIVE.add(this);
    watchTheme();
    ensureThemeFonts('machina');   // a chart's words are Source Sans in every theme (the Wrizors; themes note §1): the face comes with Machina's
    this.sizes = new ResizeObserver(() => this.draw());
    this.sizes.observe(this);
    this.draw();
  }

  disconnectedCallback(): void { this.sizes?.disconnect(); this.sizes = null; LIVE.delete(this); }

  draw(): void {
    const root = this.shadowRoot, w = this.clientWidth, h = this.clientHeight;
    if (!root || !w || !h) return;
    let spec: Spec;
    try { spec = JSON.parse(this.dataset.spec ?? '') as Spec; } catch { return; }
    const cs = getComputedStyle(this);
    const ink = rgb(cs.color), paper = paperBehind(this);
    const inks: ChartInks = { ink: hex([ink[0], ink[1], ink[2]]), soft: mix(ink, paper, 0.66), grid: mix(ink, paper, 0.13), axis: mix(ink, paper, 0.44), paper: hex([paper[0], paper[1], paper[2]]) };
    const dark = (0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2]) / 255 < 0.35;
    const fontSize = Math.max(11, Math.round(parseFloat(cs.fontSize) * 0.74));
    const key = `${this.dataset.spec}|${w}x${h}|${inks.ink}${inks.paper}|${fontSize}`;
    if (key === this.drawn) return;
    this.drawn = key;
    const noteH = spec.note ? Math.ceil(fontSize * 1.6) : 0;
    const d = drawChart({ kind: spec.kind, rows: spec.rows, xName: spec.name, yName: spec.number, colours: spec.colour ?? 'set' }, { width: w, height: Math.max(80, h - noteH), fontSize, target: dark ? 'dark' : 'light', inks });
    root.innerHTML = `<style>:host{display:block;overflow:hidden}svg{display:block;width:100%;height:${Math.max(0, h - noteH)}px}.n{font-size:${fontSize}px;line-height:${noteH}px;height:${noteH}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.n i{font-style:italic}</style>${d.svg}${spec.note ? '<div class="n"><i>Note.</i> <span></span></div>' : ''}`;
    const span = root.querySelector('.n span');
    if (span) span.textContent = spec.note;
  }

  static get observedAttributes(): string[] { return ['data-spec']; }
  attributeChangedCallback(): void { if (this.isConnected) this.draw(); }
}

if (typeof window !== 'undefined' && window.customElements && !window.customElements.get('wz-chart')) window.customElements.define('wz-chart', WzChart);
