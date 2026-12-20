/** True when the visitor has asked the OS for less motion: animations then run with zero duration. */
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A duration that collapses to 0 under reduced motion. */
export const ms = (duration) => (reducedMotion ? 0 : duration);
