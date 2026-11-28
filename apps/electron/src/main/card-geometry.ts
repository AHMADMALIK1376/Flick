/**
 * Where Flick's floating card goes when it is dragged, shrunk to a bar and opened again.
 * Plain numbers in, plain numbers out, so it can be tested without a screen.
 */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Point {
  x: number;
  y: number;
}

/** The card opened, and as a bar (the header only: logo, name, state and the buttons). */
export const CARD_SIZE = { width: 440, height: 340 } as const;
export const CARD_BAR = { width: 320, height: 66 } as const;

/** At least this much of the card must stay on a screen, so it can always be grabbed again. */
const KEEP_VISIBLE = 80;

/** The card, kept where it can be grabbed: not dragged off the screen. */
export function keepReachable(rect: Rect, area: Rect): Rect {
  const x = Math.min(Math.max(rect.x, area.x - rect.width + KEEP_VISIBLE), area.x + area.width - KEEP_VISIBLE);
  const y = Math.min(Math.max(rect.y, area.y), area.y + area.height - KEEP_VISIBLE);
  return { ...rect, x: Math.round(x), y: Math.round(y) };
}

/** Dragging: the card moves by as much as the pointer did since the grab. Its size never changes. */
export function dragged(start: Rect, grab: Point, now: Point, area: Rect): Rect {
  return keepReachable({ ...start, x: start.x + (now.x - grab.x), y: start.y + (now.y - grab.y) }, area);
}

/** Shrinking to a bar: it stays where it is, on the same top and right edge. */
export function collapsed(rect: Rect): Rect {
  return { x: rect.x + rect.width - CARD_BAR.width, y: rect.y, ...CARD_BAR };
}

/** Opening again: the same top and right edge, at the size it had, and on the screen. */
export function expanded(rect: Rect, size: { width: number; height: number }, area: Rect): Rect {
  const open = { x: rect.x + rect.width - size.width, y: rect.y, width: size.width, height: size.height };
  const x = Math.max(open.x, area.x);
  const y = Math.min(open.y, area.y + area.height - open.height);
  return keepReachable({ ...open, x: Math.min(x, area.x + area.width - open.width), y: Math.max(y, area.y) }, area);
}
