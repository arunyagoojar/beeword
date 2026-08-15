let activeTransition = null;

export function runViewTransition(update) {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!document.startViewTransition || prefersReducedMotion || activeTransition) {
    update();
    return;
  }

  activeTransition = document.startViewTransition(update);
  activeTransition.finished.finally(() => {
    activeTransition = null;
  });
}
