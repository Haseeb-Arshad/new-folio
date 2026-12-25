/**
 * What the page asks of the sky behind it. The page writes here, the render
 * loop in Backdrop.tsx reads it every frame, and nothing re-renders.
 */
export const scene = {
  /** Extra turning speed, which dies away on its own. */
  push: 0,
  /** Set to play the opening again. */
  reopen: false,
  /** The words on screen, so stars behind them can dim. */
  words: null as HTMLElement | null,
}
