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

export interface PlacementInput {
  anchor: Rect;
  viewport: Size;
  bubble: Size;
}

export interface Position {
  left: number;
  top: number;
}

export const VIEWPORT_MARGIN = 8;
const PLACEMENT_GAP = 6;

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

/**
 * Places the bubble beside its anchor. The preferred placement is below the
 * anchor, aligned to its left edge. It flips above or to the right edge when
 * the preferred side does not fit, then clamps to the viewport margins.
 */
export function placeBubble({ anchor, viewport, bubble }: PlacementInput): Position {
  const anchorBottom = anchor.top + anchor.height;
  const belowTop = anchorBottom + PLACEMENT_GAP;
  const aboveTop = anchor.top - PLACEMENT_GAP - bubble.height;
  const bottomLimit = viewport.height - VIEWPORT_MARGIN;
  const fitsBelow = belowTop + bubble.height <= bottomLimit;
  const fitsAbove = aboveTop >= VIEWPORT_MARGIN;

  const roomBelow = bottomLimit - anchorBottom;
  const roomAbove = anchor.top - VIEWPORT_MARGIN;
  const placeBelow = fitsBelow || (!fitsAbove && roomBelow >= roomAbove);

  const top = placeBelow ? belowTop : aboveTop;
  const topLimit = Math.max(VIEWPORT_MARGIN, viewport.height - VIEWPORT_MARGIN - bubble.height);

  const preferredLeft = anchor.left;
  const flippedLeft = anchor.left + anchor.width - bubble.width;
  const fitsRight = preferredLeft + bubble.width <= viewport.width - VIEWPORT_MARGIN;
  const left = fitsRight ? preferredLeft : flippedLeft;
  const leftLimit = Math.max(VIEWPORT_MARGIN, viewport.width - VIEWPORT_MARGIN - bubble.width);

  return {
    left: clamp(left, VIEWPORT_MARGIN, leftLimit),
    top: clamp(top, VIEWPORT_MARGIN, topLimit),
  };
}
