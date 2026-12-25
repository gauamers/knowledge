import { describe, expect, it } from 'vitest';
import { hasOverlappingRectangles, rectanglesOverlap } from './layout-safety';

describe('responsive layout safety geometry', () => {
  it('recognises two controls occupying the same visible space', () => {
    expect(rectanglesOverlap(
      { left: 0, right: 120, top: 0, bottom: 48 },
      { left: 110, right: 220, top: 10, bottom: 58 },
    )).toBe(true);
  });

  it('does not treat controls that only touch edges as overlapping', () => {
    expect(rectanglesOverlap(
      { left: 0, right: 100, top: 0, bottom: 48 },
      { left: 100, right: 200, top: 0, bottom: 48 },
    )).toBe(false);
  });

  it('detects an overlap anywhere in a control group', () => {
    expect(hasOverlappingRectangles([
      { left: 0, right: 100, top: 0, bottom: 40 },
      { left: 110, right: 210, top: 0, bottom: 40 },
      { left: 190, right: 280, top: 0, bottom: 40 },
    ])).toBe(true);
  });

  it('allows a group whose controls have separate hit areas', () => {
    expect(hasOverlappingRectangles([
      { left: 0, right: 100, top: 0, bottom: 40 },
      { left: 110, right: 210, top: 0, bottom: 40 },
      { left: 0, right: 100, top: 48, bottom: 88 },
    ])).toBe(false);
  });
});
