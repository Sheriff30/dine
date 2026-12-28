import type { SVGProps } from 'react';

export default function Divider(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="71" height="7" viewBox="0 0 71 7" aria-hidden="true" {...props}>
      <circle cx="3.500" cy="3.500" r="3" fill="none" stroke="currentColor" />
      <path className="draw-line" fill="currentColor" d="M15 3h56v1H15z" />
    </svg>
  );
}
