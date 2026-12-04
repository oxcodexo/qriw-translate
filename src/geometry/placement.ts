export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface PlacementInput {
  anchor: Rect;
  viewport: Viewport;
  bubble: Size;
  gap?: number;
  margin?: number;
}

export interface Position {
  left: number;
  top: number;
}

const DEFAULT_GAP = 6;
const DEFAULT_MARGIN = 8;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

/**
 * Places the bubble beside its anchor. The preferred placement is below the
 * anchor, aligned to its left edge. It flips above or to the right edge when
 * the preferred side does not fit, then clamps to the viewport margins.
 */
export function placeBubble({
  anchor,
  viewport,
  bubble,
  gap = DEFAULT_GAP,
  margin = DEFAULT_MARGIN,
}: PlacementInput): Position {
  const anchorBottom = anchor.top + anchor.height;
  const belowTop = anchorBottom + gap;
  const aboveTop = anchor.top - gap - bubble.height;
  const bottomLimit = viewport.height - margin;
  const fitsBelow = belowTop + bubble.height <= bottomLimit;
  const fitsAbove = aboveTop >= margin;

  const roomBelow = bottomLimit - anchorBottom;
  const roomAbove = anchor.top - margin;
  const placeBelow = fitsBelow || (!fitsAbove && roomBelow >= roomAbove);

  const top = placeBelow ? belowTop : aboveTop;
  const topLimit = Math.max(margin, viewport.height - margin - bubble.height);

  const preferredLeft = anchor.left;
  const flippedLeft = anchor.left + anchor.width - bubble.width;
  const fitsRight = preferredLeft + bubble.width <= viewport.width - margin;
  const left = fitsRight ? preferredLeft : flippedLeft;
  const leftLimit = Math.max(margin, viewport.width - margin - bubble.width);

  return {
    left: clamp(left, margin, leftLimit),
    top: clamp(top, margin, topLimit),
  };
}
