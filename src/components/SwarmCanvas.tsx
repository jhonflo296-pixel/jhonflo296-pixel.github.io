import { useEffect, useRef } from 'react';

interface KeywordToken {
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  isCyan: boolean;
  orbitPhase: number;
  orbitRadius: number;
}

const KEYWORDS = [
  'True',
  'False',
  'if',
  'elif',
  'else',
  'def',
  'return',
  'import',
  'None',
  'async',
  'await',
  'const',
  'let',
  'class',
  'try',
  'except',
  'for',
  'while',
  'match',
  'type',
  'interface',
  'SELECT',
  'FROM',
  '=>',
  '{ }',
  '0x38',
  'lambda',
  'yield',
];

const CYAN_WORDS = new Set([
  'True',
  'False',
  'if',
  'elif',
  'else',
  'def',
  'return',
  'async',
  'await',
  'class',
  'lambda',
  'yield',
  'SELECT',
]);

/**
 * Interactive floating field of real programming keywords (Python, TypeScript, JS, SQL)
 * that gently drift and smoothly follow/orbit the user's cursor while staying readable.
 * Pauses off-screen and in hidden tabs; renders one calm static frame under reduced motion.
 */
export function SwarmCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover)').matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let visible = true;
    let raf = 0;
    let resizeRaf = 0;
    let tokens: KeywordToken[] = [];

    const pointer = { x: 0, y: 0, active: false };

    const seedTokens = () => {
      const count = width < 700 ? 20 : 36;
      const cols = width < 700 ? 4 : 6;
      const rows = Math.ceil(count / cols);
      const cellW = width / cols;
      const cellH = (height * 0.78) / rows;

      tokens = Array.from({ length: count }, (_, i) => {
        const label = KEYWORDS[i % KEYWORDS.length];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const jx = (((i * 73.1) % 100) / 100 - 0.5) * cellW * 0.58;
        const jy = (((i * 41.7) % 100) / 100 - 0.5) * cellH * 0.58;
        const x = Math.min(width - 40, Math.max(40, (col + 0.5) * cellW + jx));
        const y = Math.min(height - 50, Math.max(70, height * 0.1 + (row + 0.5) * cellH + jy));
        const angle = (i * 2.39996) % (Math.PI * 2);
        const baseSpeed = 0.25 + (i % 5) * 0.08;
        const depth = 0.45 + ((i * 37) % 100) / 180; // 0.45..1.0

        return {
          label,
          x,
          y,
          vx: Math.cos(angle) * baseSpeed,
          vy: Math.sin(angle) * baseSpeed * 0.7,
          depth,
          isCyan: CYAN_WORDS.has(label),
          orbitPhase: angle,
          orbitRadius: 68 + (i % 6) * 28,
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (tokens.length === 0) {
        seedTokens();
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        const fontSize = Math.round(11 + t.depth * 4);
        ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;

        let nearBoost = 0;
        if (pointer.active) {
          const d = Math.hypot(pointer.x - t.x, pointer.y - t.y);
          if (d < 210) {
            nearBoost = 1 - d / 210;
          }
        }

        const baseAlpha = 0.14 + t.depth * 0.24; // 0.25..0.38 for front layer
        const alpha = Math.min(0.86, baseAlpha + nearBoost * 0.52);

        if (nearBoost > 0.15) {
          ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
          ctx.shadowBlur = 10 * nearBoost;
          ctx.fillStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = t.isCyan
            ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
            : `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        }

        ctx.fillText(t.label, t.x, t.y);
      }

      ctx.shadowBlur = 0;
    };

    const stepTokens = (timeSec: number) => {
      const n = tokens.length;
      const sepDist = width < 700 ? 90 : 115;
      const maxSpeed = pointer.active ? 2.4 : 0.72;
      const minSpeed = 0.2;

      for (let i = 0; i < n; i++) {
        const t = tokens[i];

        // Gentle organic floating drift
        t.vx += Math.sin(timeSec * 0.45 + t.orbitPhase) * 0.004;
        t.vy += Math.cos(timeSec * 0.38 + t.orbitPhase * 1.3) * 0.004;

        // Wide pairwise separation so keywords never clump or overlap unreadably
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const o = tokens[j];
          const dx = o.x - t.x;
          const dy = o.y - t.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < sepDist) {
            const push = ((sepDist - dist) / sepDist) * 0.065;
            t.vx -= (dx / dist) * push;
            t.vy -= (dy / dist) * push;
          }
        }

        // Smoothly follow & loosely orbit the user's cursor on hover-capable devices
        if (pointer.active) {
          const targetAngle = t.orbitPhase + timeSec * (0.28 + t.depth * 0.14);
          const targetX = pointer.x + Math.cos(targetAngle) * t.orbitRadius;
          const targetY = pointer.y + Math.sin(targetAngle) * (t.orbitRadius * 0.72);
          const dx = targetX - t.x;
          const dy = targetY - t.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 6) {
            // Pull strength proportional to depth so foreground tokens follow slightly faster
            const follow = (0.0012 + t.depth * 0.0014) * Math.min(1, dist / 60);
            t.vx += dx * follow;
            t.vy += dy * follow;
          }
          // Gentle damping so tokens glide smoothly without overshooting wildly
          t.vx *= 0.965;
          t.vy *= 0.965;
        }

        // Clamp speed
        const speed = Math.hypot(t.vx, t.vy) || 0.001;
        if (speed > maxSpeed) {
          t.vx = (t.vx / speed) * maxSpeed;
          t.vy = (t.vy / speed) * maxSpeed;
        } else if (!pointer.active && speed < minSpeed) {
          t.vx = (t.vx / speed) * minSpeed;
          t.vy = (t.vy / speed) * minSpeed;
        }

        t.x += t.vx;
        t.y += t.vy;

        // Soft edge steering margins so keywords remain in frame
        const marginX = 52;
        const marginTop = 76;
        const marginBottom = 64;
        if (t.x < marginX) t.vx += 0.05;
        if (t.x > width - marginX) t.vx -= 0.05;
        if (t.y < marginTop) t.vy += 0.05;
        if (t.y > height - marginBottom) t.vy -= 0.05;
      }
    };

    resize();

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resize();
        if (reduced) drawFrame();
      });
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    if (finePointer && !reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
    }

    const fontsReady = document.fonts?.ready;
    if (fontsReady) {
      fontsReady.then(() => {
        if (reduced) drawFrame();
      });
    }

    if (reduced) {
      drawFrame();
    } else {
      const start = performance.now();
      const loop = (now: number) => {
        if (visible && !document.hidden) {
          stepTokens((now - start) / 1000);
          drawFrame();
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
