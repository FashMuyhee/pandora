/**
 * Upper bound on the system font scale for floating feedback pills (toasts, snackbars, the
 * paste/progress bar). Their height and corner radius are fixed by the design, so at the
 * largest Android display and font sizes unbounded text overflowed the pill. 1.2 still
 * honours the user's setting, just stops it short of breaking the layout.
 */
export const FEEDBACK_MAX_FONT_SCALE = 1.2;
