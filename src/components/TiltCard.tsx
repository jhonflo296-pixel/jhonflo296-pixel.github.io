import { useEffect, useRef, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Physical 3D tilt wrapper with a sleeping spring loop writing CSS custom properties
 * straight to the DOM node (zero React re-renders). Disabled on touch & reduced motion.
 */
export function TiltCard({ children, className = '', maxTilt = 7 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const canTilt =
      window.matchMedia('(hover: hover)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canTilt) return;

    let rx = 0;
    let ry = 0;
    let vrx = 0;
    let vry = 0;
    let trx = 0;
    let try_ = 0;
    let glow = 0;
    let tGlow = 0;
    let raf = 0;
    let lastTime = 0;

    const STIFF = 170;
    const DAMP = 20;

    const apply = () => {
      el.style.setProperty('--rx', `${rx.toFixed(3)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(3)}deg`);
      el.style.setProperty('--glow', glow.toFixed(3));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ax = (trx - rx) * STIFF - vrx * DAMP;
      const ay = (try_ - ry) * STIFF - vry * DAMP;
      vrx += ax * dt;
      vry += ay * dt;
      rx += vrx * dt;
      ry += vry * dt;
      glow += (tGlow - glow) * Math.min(1, dt * 10);

      apply();

      const settled =
        Math.abs(trx - rx) < 0.02 &&
        Math.abs(try_ - ry) < 0.02 &&
        Math.abs(vrx) < 0.02 &&
        Math.abs(vry) < 0.02 &&
        Math.abs(tGlow - glow) < 0.005;

      if (!settled) {
        raf = requestAnimationFrame(tick);
      } else {
        rx = trx;
        ry = try_;
        glow = tGlow;
        apply();
        raf = 0;
      }
    };

    const wake = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      try_ = (px - 0.5) * maxTilt * 2;
      trx = (0.5 - py) * maxTilt * 2;
      tGlow = 1;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      wake();
    };

    const onLeave = () => {
      trx = 0;
      try_ = 0;
      tGlow = 0;
      wake();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxTilt]);

  return (
    <div ref={ref} className={`tilt-card relative ${className}`}>
      <div className="tilt-card__sheen" aria-hidden="true" />
      {children}
    </div>
  );
}
