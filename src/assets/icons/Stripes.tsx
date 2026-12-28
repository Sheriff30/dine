import type { CSSProperties, SVGProps } from 'react';

const LINES = [0, 14, 28, 42, 56, 70];

/** The design's six stripes, drawn one after another. */
export default function Stripes(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="160" height="76" viewBox="0 0 160 76" aria-hidden="true" {...props}>
      {LINES.map((y, index) => (
        <path key={y} className="draw-line" style={{ '--step': index } as CSSProperties} fill="currentColor" d={`M0 ${y}h160v6H0z`} />
      ))}
    </svg>
  );
}
