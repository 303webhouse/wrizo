// The alignment, indent and quote glyphs of the Text tab (cut from Sliver.tsx unchanged, so that a Card's window draws the same ones: Fable, Dec 25, 4:11 am).
export function FormatMark({ kind }: { kind: 'outdent' | 'indent' | 'left' | 'center' | 'right' | 'quote' }) {
  const svg = {
    width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true as const,
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
    className: 'wz-format-mark',
  };
  if (kind === 'left' || kind === 'center' || kind === 'right') {
    const lengths = [12, 8, 11, 6];
    const ys = [2.5, 6, 9.5, 13];
    const span = 12;
    const origin = 2;
    return (
      <svg {...svg}>
        {lengths.map((len, i) => {
          const x = kind === 'left' ? origin : kind === 'right' ? origin + span - len : origin + (span - len) / 2;
          return <path key={ys[i]} d={`M${x} ${ys[i]}h${len}`} />;
        })}
      </svg>
    );
  }
  // a block quote: the bar down its side and the lines it holds (the bare quote character read as a stray dot, A10)
  if (kind === 'quote') return <svg {...svg}><path d="M2.5 2.5v11M6 4.5h8M6 8h8M6 11.5h5" /></svg>;
  const arrow = kind === 'indent' ? 'M1.5 3.2H9.2M7.2 1.3 9.8 3.2 7.2 5.1' : 'M14.5 3.2H6.8M8.8 1.3 6.2 3.2 8.8 5.1';
  return (
    <svg {...svg}>
      <path d={arrow} />
      <path d="M4 8h10M4 11h10M4 14h7" />
    </svg>
  );
}
