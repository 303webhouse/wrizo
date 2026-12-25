import { useEffect, useRef } from 'react';
import { PRESSABLE, nibWidth, onBrushes, renderStroke } from '../../store/ink';
import type { StrokeTip } from '../../types';

// EACH BRUSH SHOWN BY A SHORT STROKE MADE WITH IT (Fable, Dec 24, wave four, part 1): painted by the same renderStroke as her drawing, in the button's own color, so the picture cannot say one thing and the brush do another.
export function BrushSample({ tip, w = 44, h = 20 }: { tip: StrokeTip; w?: number; h?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const paint = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // one rise and fall across the button, pressed harder in its middle; a wide brush is drawn no wider than the button takes
      const points = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return { x: (4 + t * (w - 8)) / w, y: (h / 2 + Math.sin(t * Math.PI * 2) * h * 0.2) / w, p: 0.2 + 0.8 * Math.sin(t * Math.PI) }; });
      const width = Math.max(1.2, Math.min(h * 0.55, nibWidth(tip, 'regular')));
      renderStroke(ctx, { points, tip, size: width, ...(PRESSABLE.includes(tip) && tip !== 'pen' ? { press: true as const } : {}) }, w, getComputedStyle(canvas).color, width);
    };
    paint();
    const off = onBrushes(paint);
    const watch = new MutationObserver(paint);   // a change of look changes the button's color
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-page'] });
    return () => { off(); watch.disconnect(); };
  }, [tip, w, h]);
  return <canvas ref={ref} className="wz-ink-sample" style={{ width: w, height: h }} aria-hidden="true" />;
}
