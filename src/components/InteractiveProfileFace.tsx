import { useEffect, useRef, useState } from 'react';
import {
  clickCycleFaces,
  faceExpressions,
  faceRig,
  profile,
  releaseFaces,
  type FaceKey,
} from '../content';
import { FaceEngine } from '../face/engine';

const HOLD_MS = 4500;

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function pickGrabFace(u: number, v: number): FaceKey {
  const side = Math.abs(u - 0.5);
  if (v < faceRig.hairLine || (side > faceRig.sides && v < 0.6)) return 'g_ouch';
  if (side > 0.07 && v > 0.44 && v < 0.66) return 'g_squish';
  return 'g_grimace';
}

export function InteractiveProfileFace() {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;

    let engine: FaceEngine | null = null;
    let disposed = false;
    let resizeRaf = 0;
    const cleanups: (() => void)[] = [];

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      engine?.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 2));
    };

    (async () => {
      const keys = Object.keys(faceExpressions) as FaceKey[];
      const loadedFaces = await Promise.all(keys.map((k) => loadImage(faceExpressions[k].src)));
      if (disposed) return;

      const base = loadedFaces[0];
      if (!base) {
        setFailed(true);
        return;
      }

      const images = new Map<string, HTMLImageElement>();
      const available = new Set<FaceKey>();
      keys.forEach((k, i) => {
        images.set(k, loadedFaces[i] ?? base);
        if (loadedFaces[i]) available.add(k);
      });

      try {
        engine = new FaceEngine(canvas, images, 'base', '#102942');
      } catch {
        setFailed(true);
        return;
      }
      const e = engine;
      layout();
      e.setMode('avatar', 'base');
      e.start();
      e.warm();

      let currentFace: FaceKey = 'base';
      let cyclePos = 0;
      let interactMode: 'neutral' | 'held' | 'after' = 'neutral';
      let afterAt = 0;
      let lastRelease: FaceKey | null = null;
      let cursor: { x: number; y: number } | null = null;
      const downs = new Map<
        number,
        { t: number; x: number; y: number; moved: number; u: number; v: number }
      >();

      const resolve = (k: FaceKey): FaceKey =>
        available.has(k)
          ? k
          : k.startsWith('g_') && available.has('g_grimace')
            ? 'g_grimace'
            : 'base';

      const show = (k: FaceKey, syncCycle = false) => {
        const next = resolve(k);
        currentFace = next;
        if (syncCycle) {
          cyclePos = Math.max(0, clickCycleFaces.indexOf(next));
        }
        e.setFace(next);
      };

      const neutralFace = (): FaceKey => {
        if (!cursor) return 'base';
        const p = e.pick(cursor.x, cursor.y);
        if (p && Math.hypot(p.u - faceRig.nose.x, p.v - faceRig.nose.y) < faceRig.nose.r * 1.4) {
          return 'x_cross';
        }
        const { cx, size } = e.getStageCenter();
        const dx = (cursor.x - cx) / Math.max(size, 1);
        if (dx < -0.32) return 'l_left';
        if (dx > 0.32) return 'l_right';
        return 'base';
      };

      const local = (ev: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        return { x: ev.clientX - r.left, y: ev.clientY - r.top };
      };

      const onDown = (ev: PointerEvent) => {
        layout();
        const p = local(ev);
        const at = e.pick(p.x, p.y);
        if (!at) return;
        ev.preventDefault();
        canvas.setPointerCapture(ev.pointerId);
        e.grab(ev.pointerId, at.u, at.v, p.x, p.y);
        downs.set(ev.pointerId, {
          t: performance.now(),
          x: p.x,
          y: p.y,
          moved: 0,
          u: at.u,
          v: at.v,
        });
        if (downs.size === 1) {
          show(pickGrabFace(at.u, at.v));
        }
        interactMode = 'held';
        canvas.style.cursor = 'grabbing';
      };

      const onMove = (ev: PointerEvent) => {
        const p = local(ev);
        const d = downs.get(ev.pointerId);
        if (d) {
          d.moved = Math.max(d.moved, Math.hypot(p.x - d.x, p.y - d.y));
          e.drag(ev.pointerId, p.x, p.y);
        } else if (ev.pointerType === 'mouse') {
          canvas.style.cursor = e.pick(p.x, p.y) ? 'grab' : 'default';
        }
      };

      const onUp = (ev: PointerEvent) => {
        const d = downs.get(ev.pointerId);
        if (!d) return;
        downs.delete(ev.pointerId);
        e.release(ev.pointerId);
        const p = local(ev);
        if (ev.pointerType === 'mouse') {
          canvas.style.cursor = e.pick(p.x, p.y) ? 'grab' : 'default';
        }
        if (downs.size) return;

        const isTap = performance.now() - d.t < 240 && d.moved < 8;
        if (isTap) {
          e.poke(d.u, d.v);
          cyclePos = (cyclePos + 1) % clickCycleFaces.length;
          show(clickCycleFaces[cyclePos], false);
        } else {
          let next: FaceKey;
          if (e.flush > 0.8) {
            next = 'x_dizzy';
          } else {
            const pool = releaseFaces.filter((k) => k !== lastRelease && available.has(k));
            next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'x_tongue';
          }
          lastRelease = next;
          show(next, true);
        }
        interactMode = 'after';
        afterAt = performance.now();
      };

      // En móvil, solo bloquear el scroll cuando el toque empieza sobre el rostro.
      const onTouchStart = (ev: TouchEvent) => {
        if (!ev.touches.length) return;
        const r = canvas.getBoundingClientRect();
        const touch = ev.touches[0];
        if (e.pick(touch.clientX - r.left, touch.clientY - r.top)) {
          ev.preventDefault();
        }
      };

      const onGlobalMove = (ev: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        cursor = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      };

      const onWindowLeave = () => {
        cursor = null;
      };

      const watchId = window.setInterval(() => {
        if (interactMode === 'after' && performance.now() - afterAt > HOLD_MS) {
          interactMode = 'neutral';
        }
        if (interactMode === 'neutral') {
          const next = neutralFace();
          if (next !== currentFace) {
            currentFace = resolve(next);
            e.setFace(currentFace);
          }
        }
      }, 120);

      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(layout);
      });
      ro.observe(card);

      const io = new IntersectionObserver(
        (entries) => {
          e.setPaused(!(entries[0]?.isIntersecting ?? true));
        },
        { threshold: 0.01 },
      );
      io.observe(card);

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('touchstart', onTouchStart, { passive: false });
      window.addEventListener('pointermove', onGlobalMove, { passive: true });
      document.addEventListener('pointerleave', onWindowLeave);

      cleanups.push(
        () => window.clearInterval(watchId),
        () => ro.disconnect(),
        () => io.disconnect(),
        () => canvas.removeEventListener('pointerdown', onDown),
        () => canvas.removeEventListener('pointermove', onMove),
        () => canvas.removeEventListener('pointerup', onUp),
        () => canvas.removeEventListener('pointercancel', onUp),
        () => canvas.removeEventListener('touchstart', onTouchStart),
        () => window.removeEventListener('pointermove', onGlobalMove),
        () => document.removeEventListener('pointerleave', onWindowLeave),
      );
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(resizeRaf);
      cleanups.forEach((fn) => fn());
      engine?.destroy();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/[0.14] bg-[#0b0f18]/92 shadow-[0_24px_70px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] lg:ml-auto lg:mr-0 lg:max-w-[420px]"
    >
      <div className="relative aspect-[4/4.3] w-full overflow-hidden lg:aspect-[4/5]">
        {/* Halo sutil de fondo para integrar el personaje con el azul cian del portafolio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.20) 0%, rgba(11, 15, 24, 0.92) 64%, #05070c 100%)',
          }}
        />

        {failed ? (
          <img
            src={profile.avatarUrl}
            alt={`Retrato de ${profile.name}, estudiante de Ingeniería de Sistemas`}
            className="relative z-10 h-full w-full object-cover object-top"
          />
        ) : (
          <canvas
            ref={canvasRef}
            aria-label="Personaje interactivo de perfil: haz clic para cambiar entre 14 expresiones o arrastra para estirar el rostro"
            className="relative z-10 block h-full w-full select-none"
          />
        )}
      </div>
    </div>
  );
}
