import type { SVGProps } from 'react';

export default function ThinArrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="18" height="11" viewBox="0 0 18 11" aria-hidden="true" {...props}>
      <path fill="none" stroke="currentColor" strokeWidth="2" d="M1 1l8 8 8-8" />
    </svg>
  );
}
