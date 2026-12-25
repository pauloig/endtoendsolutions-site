/*
 * Shared button styles.
 *
 * One source of truth for the two button variants so their colours can never
 * drift apart between pages or between `.astro` and the React island:
 *
 *   - `primary`    — the standard call to action: brand violet with white text.
 *   - `onGradient` — a white button for the gradient band, with dark ink
 *                    text (a violet button would disappear into the gradient).
 *
 * Both variants use fixed brand tokens only. They must never use the
 * theme-aware `accent`, `ink` or `surface` tokens, which flip in dark mode and
 * would put white text on a light background.
 */

export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold " +
  "[transition:scale_var(--dur-press)_var(--ease-out),background-color_var(--dur-ui)_var(--ease-out)] " +
  "motion-safe:active:scale-[0.97]";

export type ButtonVariant = "primary" | "onGradient";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-brand-violet text-white hover:bg-brand-violet-ink",
  onGradient:
    "bg-white text-brand-plum hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
};

/** Compose the shared variant with any size/layout classes. */
export function buttonClass(variant: ButtonVariant, extra = ""): string {
  return [buttonBase, buttonVariants[variant], extra].filter(Boolean).join(" ");
}
