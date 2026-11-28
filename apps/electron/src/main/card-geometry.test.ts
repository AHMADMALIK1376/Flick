import { describe, expect, it } from 'vitest';
import { CARD_BAR, CARD_SIZE, collapsed, dragged, expanded, keepReachable } from './card-geometry';

const screen = { x: 0, y: 0, width: 1920, height: 1040 };
const card = { x: 1456, y: 24, ...CARD_SIZE };

describe('the floating card', () => {
  it('moves by as much as the pointer moved, and keeps its size', () => {
    const moved = dragged(card, { x: 1500, y: 40 }, { x: 900, y: 300 }, screen);
    expect(moved).toEqual({ x: 856, y: 284, width: 440, height: 340 });
  });

  it('cannot be dragged off the screen: part of it always stays to grab', () => {
    const away = dragged(card, { x: 1500, y: 40 }, { x: 5000, y: 5000 }, screen);
    expect(away.x).toBe(1840);
    expect(away.y).toBe(960);
    const back = dragged(card, { x: 1500, y: 40 }, { x: -5000, y: -5000 }, screen);
    expect(back.x).toBe(-360);
    expect(back.y).toBe(0);
  });

  it('shrinks to a bar on the same top and right edge', () => {
    const bar = collapsed(card);
    expect(bar).toEqual({ x: 1456 + 440 - CARD_BAR.width, y: 24, ...CARD_BAR });
    expect(bar.x + bar.width).toBe(card.x + card.width);
  });

  it('opens again at its old size, from the same edges', () => {
    expect(expanded(collapsed(card), CARD_SIZE, screen)).toEqual(card);
  });

  it('opens fully on the screen when the bar was dragged to the bottom or the left', () => {
    const bottom = expanded({ x: 1000, y: 1000, ...CARD_BAR }, CARD_SIZE, screen);
    expect(bottom.y + bottom.height).toBeLessThanOrEqual(1040);
    const left = expanded({ x: 0, y: 100, ...CARD_BAR }, CARD_SIZE, screen);
    expect(left.x).toBeGreaterThanOrEqual(0);
    expect(left.width).toBe(CARD_SIZE.width);
  });

  it('keepReachable leaves a card that is on screen alone', () => {
    expect(keepReachable(card, screen)).toEqual(card);
  });
});
