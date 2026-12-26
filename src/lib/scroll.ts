import Lenis from 'lenis';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

type FrameSubscriber = (time: number) => void;

const subscribers = new Set<FrameSubscriber>();
let lenis: Lenis | null = null;

export function startScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: FrameSubscriber) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/**
 * Drives a pinned section only while visible and only when progress moves.
 */
export function drive(
  section: HTMLElement,
  render: (p: number, rect: DOMRect, vh: number) => void,
) {
  let last = -1;
  // Render initial state immediately on mount so above-the-fold or first paint is ready.
  const initial = pinProgress(section);
  last = initial.p;
  render(initial.p, initial.rect, initial.vh);

  return onFrame(() => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < -120 || rect.top > vh + 120) return;
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p, rect, vh);
  });
}

export function scrollToTarget(hashOrY: string | number) {
  const target =
    typeof hashOrY === 'number' ? hashOrY : document.querySelector<HTMLElement>(hashOrY);
  if (target == null) return;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.35 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
  }
}
