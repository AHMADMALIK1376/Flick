// The floating card: its top bar is the handle to move it, and a button shrinks it to just that bar.
import { MantineProvider } from '@mantine/core';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const desktop = vi.hoisted(() => ({
  isDesktop: true as const,
  onToggleAsk: () => () => undefined,
  setListening: vi.fn(),
  onListening: () => () => undefined,
  showCard: vi.fn(),
  hideCard: vi.fn(),
  showCanvas: vi.fn(),
  hideCanvas: vi.fn(),
  dragCard: vi.fn(),
  setCardCollapsed: vi.fn(),
}));

vi.mock('../../desktop', () => ({ desktop }));
vi.mock('../../api/flick', () => ({ api: { getSettings: () => Promise.resolve({ ask_hotkey: 'Ctrl+Shift+Space' }) } }));
vi.mock('../../hooks/useEvents', () => ({ useFlickEvent: () => undefined }));
vi.mock('./useAutoSpeak', () => ({ useAutoSpeak: () => undefined }));
vi.mock('../useTransparentWindow', () => ({ useTransparentWindow: () => undefined }));
vi.mock('../../hooks/usePresenter', () => ({
  usePresenter: () => ({
    active: true,
    status: { state: 'presenting', study: false, line: 'Chalein, ab dekhte hain.', slide: 1, total: 10, paused_for: null },
  }),
}));
vi.mock('../../components/PresentControls', () => ({ PresentControls: () => null, presentLabel: () => 'Slide 1 of 10 · Presenting' }));

import { AnswerCard } from './AnswerCard';

const show = () =>
  render(
    <MantineProvider>
      <AnswerCard />
    </MantineProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
  Element.prototype.setPointerCapture = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AnswerCard: move and shrink', () => {
  it('pressing the top bar starts a drag, and letting go ends it', () => {
    show();
    const bar = screen.getByTitle(/drag to move/i);
    fireEvent.pointerDown(bar, { button: 0, pointerId: 1 });
    expect(desktop.dragCard).toHaveBeenCalledWith('start');
    fireEvent.pointerUp(bar, { pointerId: 1 });
    expect(desktop.dragCard).toHaveBeenLastCalledWith('end');
  });

  it('pressing a button on the bar is a click, not the start of a drag', () => {
    show();
    fireEvent.pointerDown(screen.getByRole('button', { name: /hide answer card/i }), { button: 0, pointerId: 1 });
    expect(desktop.dragCard).not.toHaveBeenCalled();
  });

  it('the minus button shrinks the card to its bar; the same button opens it again', () => {
    show();
    expect(screen.getByText('Chalein, ab dekhte hain.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /shrink the card/i }));
    expect(desktop.setCardCollapsed).toHaveBeenLastCalledWith(true);
    expect(screen.queryByText('Chalein, ab dekhte hain.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /open the card/i }));
    expect(desktop.setCardCollapsed).toHaveBeenLastCalledWith(false);
    expect(screen.getByText('Chalein, ab dekhte hain.')).toBeTruthy();
  });

  it('double-clicking the bar shrinks it too', () => {
    show();
    fireEvent.doubleClick(screen.getByTitle(/drag to move/i));
    expect(desktop.setCardCollapsed).toHaveBeenLastCalledWith(true);
  });
});
