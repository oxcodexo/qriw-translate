import { describe, expect, it } from 'vitest';
import { placeBubble } from './placement';

const viewport = { width: 1000, height: 800 };
const bubble = { width: 360, height: 200 };
const icon = { left: 100, top: 100, width: 24, height: 24 };

describe('placeBubble', () => {
  it('places the bubble below and left-aligned when there is room', () => {
    expect(placeBubble({ anchor: icon, viewport, bubble })).toEqual({
      left: 100,
      top: 130,
    });
  });

  it('flips above the anchor when there is not enough room below', () => {
    expect(
      placeBubble({
        anchor: { ...icon, top: 700 },
        viewport,
        bubble,
      }),
    ).toEqual({ left: 100, top: 494 });
  });

  it('aligns to the right edge when the bubble would overflow the right margin', () => {
    expect(
      placeBubble({
        anchor: { ...icon, left: 900 },
        viewport,
        bubble,
      }),
    ).toEqual({ left: 564, top: 130 });
  });

  it('flips above and left together near the bottom-right corner', () => {
    expect(
      placeBubble({
        anchor: { ...icon, left: 900, top: 700 },
        viewport,
        bubble,
      }),
    ).toEqual({ left: 564, top: 494 });
  });

  it('clamps the left edge to the viewport margin', () => {
    expect(
      placeBubble({
        anchor: { ...icon, left: 0 },
        viewport,
        bubble,
      }),
    ).toEqual({ left: 8, top: 130 });
  });

  it('clamps a bubble wider than the viewport to the left margin', () => {
    expect(
      placeBubble({
        anchor: icon,
        viewport,
        bubble: { width: 1200, height: 200 },
      }),
    ).toEqual({ left: 8, top: 130 });
  });

  it('clamps the top edge to the viewport margin when neither side fits', () => {
    expect(
      placeBubble({
        anchor: { ...icon, top: 790 },
        viewport,
        bubble: { width: 360, height: 900 },
      }),
    ).toEqual({ left: 100, top: 8 });
  });

  it('clamps the bottom edge when below is the roomier side', () => {
    expect(
      placeBubble({
        anchor: { ...icon, top: 20 },
        viewport,
        bubble: { width: 360, height: 780 },
      }),
    ).toEqual({ left: 100, top: 12 });
  });

  it('stays below when it fits exactly against the bottom margin', () => {
    expect(
      placeBubble({
        anchor: { ...icon, top: 562 },
        viewport,
        bubble,
      }),
    ).toEqual({ left: 100, top: 592 });
  });
});
