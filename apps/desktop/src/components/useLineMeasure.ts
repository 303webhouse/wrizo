// HOW LONG A LINE OF HERS IS, FOR A GOAL IN LINES (Fable, Dec 30; store/lineEquivalents.ts). Read off the writing surface once when it stands, when its width changes, when its letters change (`key`: her face, her size, the theme, the view)
// and when a face has arrived. Nothing here runs on a key: a line more makes the surface taller, not wider.
import { useEffect, type RefObject } from 'react';
import { forgetLines, setLineMeasure } from '../store/lineEquivalents';

export function useLineMeasure(editor: RefObject<HTMLElement | null>, key: string): void {
  useEffect(() => {
    const el = editor.current;
    if (!el) return undefined;
    let was = -1;
    const read = (): void => {
      const cs = getComputedStyle(el), width = parseFloat(cs.width) - (cs.boxSizing === 'border-box' ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) : 0);
      setLineMeasure({ font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, em: parseFloat(cs.fontSize) || 16, width: Math.round(width * 100) / 100, spacing: parseFloat(cs.letterSpacing) || 0 });
    };
    read();
    const seen = new ResizeObserver((all) => { const w = Math.round(all[all.length - 1]!.contentRect.width); if (w !== was) { was = w; read(); } });
    seen.observe(el);
    const came = (): void => { read(); forgetLines(); };
    document.fonts?.addEventListener?.('loadingdone', came);
    return () => { seen.disconnect(); document.fonts?.removeEventListener?.('loadingdone', came); setLineMeasure(null); };
  }, [editor, key]);
}
