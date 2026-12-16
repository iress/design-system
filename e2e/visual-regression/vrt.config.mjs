// Settings for the visual regression checks. See README.md.

export default {
  /** The browser viewport for every screenshot. */
  viewport: { width: 1280, height: 800 },

  /** How long a story's layout must stay still before the screenshot, in ms. */
  settleMs: 300,

  /** An extra wait after that, for paints that don't move the layout, in ms. */
  paintMs: 400,

  /** The longest wait for the network to go idle (eg. images), in ms. */
  networkIdleTimeoutMs: 10_000,

  /**
   * Passed to toHaveScreenshot. `threshold` is how different a pixel's colour
   * can be and still match (0 to 1), and `maxDiffPixels` how many pixels can
   * differ before a story counts as changed.
   */
  screenshot: { threshold: 0.2, maxDiffPixels: 0 },

  /**
   * Story ids to leave out, as well as stories with
   * `chromatic: { disableSnapshot: true }`. Use this for a story that should
   * stay in Chromatic but can't be checked here.
   */
  skipStories: /** @type {string[]} */ ([]),

  /**
   * Story ids that render nothing visible on purpose. Any other story that
   * renders nothing (no text, images, form controls, backgrounds, borders or
   * shadows) is reported as blank, which usually means it failed to render.
   */
  knownBlankStories: [
    'components-label--hidden-label', // the label is only for screen readers
    'components-toaster--default', // an empty toaster until a toast is shown
    'patterns-loading--default', // nothing loads at the default args
    'patterns-loading--playground',
    'styling-props-accessibility--sr-only', // only for screen readers
    'styling-props-layout--hide-from', // hidden at the screenshot's width
  ],
};
