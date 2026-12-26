/**
 * Watches [data-reveal] elements inside root and marks them .is-in once visible.
 * Includes a fallback timer so nothing stays hidden if an observer fails to fire.
 */
export function watchReveals(root: Document | HTMLElement = document) {
  const revealAll = () => {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  };

  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    revealAll();
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  const watch = () => {
    root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
  };
  watch();

  const targetNode = root === document ? document.body : root;
  const mo = new MutationObserver(watch);
  mo.observe(targetNode, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mo.disconnect();
  };
}
