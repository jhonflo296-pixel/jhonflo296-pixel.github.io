import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  clickCycleFaces,
  faceExpressions,
  faceRig,
  profile,
  releaseFaces,
  type FaceKey,
} from '../content';
import { FaceEngine } from '../face/engine';

const HOLD_MS = 5000;

type Props = {
  stageRef: RefObject<HTMLDivElement | null>;
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Expresión al agarrar el rostro según la zona (pelo/orejas, mejillas o centro). */
function pickGrabFace(u: number, v: number): FaceKey {
  const side = Math.abs(u - 0.5);
  if (v < faceRig.hairLine || (side > faceRig.sides && v < 0.6)) return 'g_ouch';
  if (side > 0.11 && v > 0.44 && v < 0.66) return 'g_squish';
  return 'g_grimace';
}

/**
 * Canvas WebGL2 a tamaño completo del hero + capa interactiva alineada sobre la tarjeta
 * del perfil (igual que Otis): el canvas no bloquea botones ni enlaces del hero, pero
 * permite que el rostro estirado como chicle sobresalga suavemente más allá del marco.
 */
export function InteractiveProfileFace({ stageRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    const ring = ringRef.current;
    if (!canvas || !hit || !ring) return;

    let engine: FaceEngine | null = null;
    let disposed = false;
    let resizeRaf = 0;
    const cleanups: (() => void)[] = [];

    const stage = { x: 0, y: 0, size: 1 };

    const layout = () => {
      const s = stageRef.current;
      if (!s) return;
      const c = canvas.getBoundingClientRect();
      const r = s.getBoundingClientRect();
      if (!c.width || !c.height || !r.width || !r.height) return;

      const size = Math.min(r.width, r.height) * 0.96;
      const sx = r.left - c.left + (r.width - size) / 2;
      const sy = r.top - c.top + Math.max(8, (r.height - size) * 0.54);

      Object.assign(stage, { x: sx, y: sy, size });
      Object.assign(hit.style, {
        left: `${sx}px`,
        top: `${sy}px`,
        width: `${size}px`,
        height: `${size}px`,
      });

      engine?.resize(c.width, c.height, Math.min(window.devicePixelRatio || 1, 2));
      engine?.setStage(stage);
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

      hit.dataset.face = 'base';

      const resolve = (k: FaceKey): FaceKey =>
        available.has(k)
          ? k
          : k.startsWith('g_') && available.has('g_grimace')
            ? 'g_grimace'
            : 'base';

      const show = (k: FaceKey, syncCycle = false) => {
        const next = resolve(k);
        currentFace = next;
        hit.dataset.face = next;
        if (syncCycle) {
          cyclePos = Math.max(0, clickCycleFaces.indexOf(next));
        }
        e.setFace(next);
      };

      // En reposo: los ojos siguen el cursor; pasar sobre la nariz lo pone bizco con mejillas infladas.
      const neutralFace = (): FaceKey => {
        if (!cursor) return 'base';
        const p = e.pick(cursor.x, cursor.y);
        if (p && Math.hypot(p.u - faceRig.nose.x, p.v - faceRig.nose.y) < faceRig.nose.r * 1.4) {
          return 'x_cross';
        }
        const dx = (cursor.x - (stage.x + stage.size / 2)) / Math.max(stage.size, 1);
        if (dx < -0.35) return 'l_left';
        if (dx > 0.22) return 'l_right';
        return 'base';
      };

      const local = (ev: PointerEvent) => {
        const c = canvas.getBoundingClientRect();
        return { x: ev.clientX - c.left, y: ev.clientY - c.top };
      };

      const setRing = (ev: PointerEvent, over: boolean) => {
        if (ev.pointerType !== 'mouse') return;
        ring.style.transform = `translate3d(${ev.clientX}px, ${ev.clientY}px, 0)`;
        const on = over || e.held;
        ring.dataset.on = on ? '1' : '';
        ring.dataset.held = e.held ? '1' : '';
        hit.style.cursor = on ? 'none' : '';
      };

      const onDown = (ev: PointerEvent) => {
        layout();
        const p = local(ev);
        const at = e.pick(p.x, p.y);
        if (!at) return;
        ev.preventDefault();
        hit.setPointerCapture(ev.pointerId);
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
        setRing(ev, true);
      };

      const onMove = (ev: PointerEvent) => {
        const p = local(ev);
        const d = downs.get(ev.pointerId);
        if (d) {
          d.moved = Math.max(d.moved, Math.hypot(p.x - d.x, p.y - d.y));
          e.drag(ev.pointerId, p.x, p.y);
        }
        setRing(ev, !!e.pick(p.x, p.y));
      };

      const onUp = (ev: PointerEvent) => {
        const d = downs.get(ev.pointerId);
        if (!d) return;
        downs.delete(ev.pointerId);
        e.release(ev.pointerId);
        const p = local(ev);
        setRing(ev, !!e.pick(p.x, p.y));
        if (downs.size) return;

        const isTap = performance.now() - d.t < 240 && d.moved < 8;
        if (isTap) {
          e.poke(d.u, d.v);
          // Primer toque desde reposo -> sorpresa (igual que Otis); toques seguidos recorren las 14 expresiones.
          if (interactMode === 'held' && afterAt === 0) {
            cyclePos = Math.max(0, clickCycleFaces.indexOf('x_shock'));
            show('x_shock', false);
          } else {
            cyclePos = (cyclePos + 1) % clickCycleFaces.length;
            show(clickCycleFaces[cyclePos], false);
          }
        } else {
          let next: FaceKey;
          if (e.flush > 0.8) {
            next = 'x_dizzy';
          } else {
            const pool = releaseFaces.filter((k) => k !== lastRelease && available.has(k));
            next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'base';
          }
          lastRelease = next;
          show(next, true);
        }
        interactMode = 'after';
        afterAt = performance.now();
      };

      // En móvil, solo bloquear el scroll cuando el toque empieza sobre píxeles opacos del personaje.
      const onTouchStart = (ev: TouchEvent) => {
        const t = ev.touches[0];
        if (!t) return;
        const c = canvas.getBoundingClientRect();
        if (e.pick(t.clientX - c.left, t.clientY - c.top)) {
          ev.preventDefault();
        }
      };

      const onWindowMove = (ev: PointerEvent) => {
        if (ev.pointerType !== 'mouse') return;
        cursor = local(ev);
        if (interactMode === 'neutral') {
          const n = neutralFace();
          if (n !== currentFace) show(n);
        }
      };

      const onLeaveHit = () => {
        if (!e.held) {
          ring.dataset.on = '';
          hit.style.cursor = '';
        }
      };

      const onWindowLeave = () => {
        cursor = null;
        ring.dataset.on = '';
      };

      const timer = window.setInterval(() => {
        if (interactMode === 'after' && !e.held && performance.now() - afterAt > HOLD_MS) {
          interactMode = 'neutral';
          afterAt = 0;
          show(neutralFace());
        }
      }, 120);

      const io = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) e.start();
        else e.stop();
      });
      io.observe(canvas);

      hit.addEventListener('pointerdown', onDown);
      hit.addEventListener('pointermove', onMove);
      hit.addEventListener('pointerup', onUp);
      hit.addEventListener('pointercancel', onUp);
      hit.addEventListener('pointerleave', onLeaveHit);
      hit.addEventListener('touchstart', onTouchStart, { passive: false });
      window.addEventListener('pointermove', onWindowMove, { passive: true });
      document.addEventListener('pointerleave', onWindowLeave);

      cleanups.push(
        () => window.clearInterval(timer),
        () => io.disconnect(),
        () => hit.removeEventListener('pointerdown', onDown),
        () => hit.removeEventListener('pointermove', onMove),
        () => hit.removeEventListener('pointerup', onUp),
        () => hit.removeEventListener('pointercancel', onUp),
        () => hit.removeEventListener('pointerleave', onLeaveHit),
        () => hit.removeEventListener('touchstart', onTouchStart),
        () => window.removeEventListener('pointermove', onWindowMove),
        () => document.removeEventListener('pointerleave', onWindowLeave),
        () => e.destroy(),
      );
    })();

    const scheduleLayout = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(layout);
    };
    const ro = new ResizeObserver(scheduleLayout);
    ro.observe(canvas);
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts?.ready.then(scheduleLayout);

    return () => {
      disposed = true;
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [stageRef]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
      <div
        ref={hitRef}
        role="img"
        aria-label="Personaje interactivo de Richy Da Freitas: haz clic o arrastra el rostro para estirar y cambiar entre sus 14 expresiones"
        className="absolute z-30 select-none"
      >
        {failed && (
          <img
            src={profile.avatarUrl}
            alt={`Retrato de ${profile.name}, estudiante de Ingeniería de Sistemas`}
            className="h-full w-full object-contain"
          />
        )}
      </div>
      <div ref={ringRef} aria-hidden="true" className="grab-ring" />
    </>
  );
}
