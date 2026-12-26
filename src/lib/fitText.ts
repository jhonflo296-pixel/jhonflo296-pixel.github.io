/**
 * Measures an inline-block nowrap wordmark at a probe size and scales it
 * edge-to-edge inside its parent container without overflow.
 * Defers ResizeObserver callbacks to rAF to avoid browser loop warnings.
 */
export function fitText(el: HTMLElement) {
  const parent = el.parentElement;
  if (!parent) return () => {};
  const PROBE = 100;
  let raf = 0;

  const fit = () => {
    el.style.fontSize = `${PROBE}px`;
    const cs = getComputedStyle(parent);
    const available =
      parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = el.offsetWidth;
    if (natural > 0 && available > 0) {
      el.style.fontSize = `${Math.floor(((PROBE * available) / natural) * 0.995)}px`;
    }
  };

  const scheduleFit = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fit);
  };

  scheduleFit();
  document.fonts?.ready.then(scheduleFit);
  const ro = new ResizeObserver(scheduleFit);
  ro.observe(parent);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
