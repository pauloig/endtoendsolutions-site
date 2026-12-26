/*
 * Motion values for scripts. The Web Animations API can't read CSS variables,
 * so these mirror the `@theme static` block in global.css: change both.
 */

export const EASE = {
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  draw: "cubic-bezier(0.37, 0, 0.63, 1)",
} as const;

export const DURATION = {
  press: 140,
  ui: 200,
  enter: 260,
  draw: 900,
  reveal: 600,
} as const;

export const RISE = { sm: 6, md: 8 } as const;

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)");
