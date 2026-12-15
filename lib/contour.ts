import type { CSSProperties } from "react";

// Picks one of the static contour drawings in /public/contours (c1.svg ... c20.svg).
// The .glass class paints it very faintly behind the content of a panel.
export const contour = (n: number): CSSProperties =>
  ({ "--contour": `url(/contours/c${n}.svg)` }) as CSSProperties;
