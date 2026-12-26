import { useEffect, useRef } from 'react';
import { processSection } from '../content';
import { clamp, drive, easeOutCubic, range } from '../lib/scroll';

const PATH_LEGS = [
  'M 90 250 C 170 250, 210 110, 340 110',
  'M 340 110 C 460 110, 480 265, 610 265',
  'M 610 265 C 730 265, 760 95, 890 95',
  'M 890 95 C 985 95, 1025 185, 1110 185',
];

const NODES = [
  { x: 90, y: 250, label: '01' },
  { x: 340, y: 110, label: '02' },
  { x: 610, y: 265, label: '03' },
  { x: 890, y: 95, label: '04' },
  { x: 1110, y: 185, label: 'FIN' },
];

export function ProcessPath() {
  const stageRef = useRef<HTMLElement>(null);
  const legRefs = useRef<(SVGPathElement | null)[]>([]);
  const riderRef = useRef<SVGGElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const codeRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let current = -1;
    const WINDOW: [number, number] = [0.06, 0.92];

    return drive(stage, (p) => {
      const totalLegs = PATH_LEGS.length;
      const norm = range(p, WINDOW[0], WINDOW[1]);
      const u = norm * totalLegs;
      const active = clamp(Math.floor(u), 0, totalLegs - 1);

      legRefs.current.forEach((path, i) => {
        if (!path) return;
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);

        if (i === active && riderRef.current) {
          const len = path.getTotalLength();
          const pt = path.getPointAtLength(len * k);
          riderRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });

      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(norm * 100)}%`;
      }

      barRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const fill = clamp(u - i);
        bar.style.transform = `scaleX(${fill})`;
      });

      if (active !== current) {
        current = active;
        const step = processSection.steps[active];
        if (codeRef.current) codeRef.current.textContent = step.code;
        if (titleRef.current) titleRef.current.textContent = step.title;
        if (bodyRef.current) bodyRef.current.textContent = step.body;
      }
    });
  }, []);

  const first = processSection.steps[0];

  return (
    <section
      ref={stageRef}
      id="proceso"
      className="stage bg-[#05070c]"
      style={{ height: '300svh' }}
      aria-labelledby="proceso-heading"
    >
      <div className="stage__pin flex flex-col justify-center">
        <div className="mx-auto w-full max-w-[1380px] px-5 pt-12 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="hud-mono text-[#38bdf8]">{processSection.eyebrow}</p>
              <h2
                id="proceso-heading"
                className="mt-2.5 font-medium tracking-[-0.03em] text-[#f3f6fb]"
                style={{ fontSize: 'clamp(1.9rem, 4.5vw, 3.6rem)', lineHeight: 1 }}
              >
                {processSection.headingPrefix}
                <em className="serif-word text-[#38bdf8]">{processSection.headingSerif}</em>.
              </h2>
            </div>

            <div className="flex items-center gap-3" aria-live="off">
              <span className="hud-mono text-[#7c8aa3]">Avance del flujo</span>
              <span
                ref={pctRef}
                className="font-mono text-2xl font-medium text-[#f3f6fb] tabular-nums sm:text-3xl"
              >
                0%
              </span>
            </div>
          </div>

          {/* Architectural self-drawing SVG path */}
          <div className="mt-6 rounded-[28px] border border-white/[0.08] bg-[#0b0f18] p-4 sm:mt-8 sm:p-8">
            <svg
              viewBox="0 0 1200 340"
              role="img"
              aria-label="Ruta de cuatro fases desde diagnóstico hasta despliegue en producción"
              className="h-auto w-full"
            >
              {/* Subtle reference grid lines */}
              <g stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1">
                <line x1="0" y1="110" x2="1200" y2="110" />
                <line x1="0" y1="185" x2="1200" y2="185" />
                <line x1="0" y1="265" x2="1200" y2="265" />
              </g>

              {/* Dashed ghost route */}
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.11"
                strokeWidth="2"
                strokeDasharray="4 8"
              >
                {PATH_LEGS.map((d, i) => (
                  <path key={`ghost-${i}`} d={d} />
                ))}
              </g>

              {/* Inked legs drawn by scroll */}
              <g fill="none" strokeWidth="2.5" strokeLinecap="round">
                {PATH_LEGS.map((d, i) => (
                  <path
                    key={`leg-${i}`}
                    ref={(el) => {
                      legRefs.current[i] = el;
                    }}
                    d={d}
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset="1"
                    stroke={i % 2 === 1 ? '#38bdf8' : '#e2ecfa'}
                  />
                ))}
              </g>

              {/* Milestone nodes */}
              {NODES.map((n) => (
                <g key={n.label} transform={`translate(${n.x} ${n.y})`}>
                  <circle r="5" fill="#0b0f18" stroke="#38bdf8" strokeWidth="1.5" />
                  <text
                    y="24"
                    textAnchor="middle"
                    fill="#92a0b8"
                    fontSize="12"
                    fontFamily="IBM Plex Mono, monospace"
                    letterSpacing="2"
                  >
                    {n.label}
                  </text>
                </g>
              ))}

              {/* Active rider dot */}
              <g ref={riderRef} transform="translate(90 250)">
                <circle r="13" fill="#38bdf8" opacity="0.22" />
                <circle r="5" fill="#ffffff" />
              </g>
            </svg>

            {/* Synchronized step card & 4-bar indicator */}
            <div className="mt-4 grid gap-6 border-t border-white/[0.07] pt-5 md:grid-cols-[1fr_1.3fr] md:items-end">
              <div aria-hidden="true" className="grid grid-cols-4 gap-2">
                {processSection.steps.map((s, i) => (
                  <div key={s.code} className="space-y-2">
                    <span className="hud-mono block text-[10px] text-[#7c8aa3]">0{i + 1}</span>
                    <div className="h-[2px] w-full overflow-hidden bg-white/10">
                      <span
                        ref={(el) => {
                          barRefs.current[i] = el;
                        }}
                        className="block h-full w-full origin-left bg-[#38bdf8]"
                        style={{ transform: 'scaleX(0)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div aria-live="polite" className="min-h-[92px]">
                <p ref={codeRef} className="hud-mono text-[#38bdf8]">
                  {first.code}
                </p>
                <h3
                  ref={titleRef}
                  className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#f3f6fb] sm:text-2xl"
                >
                  {first.title}
                </h3>
                <p ref={bodyRef} className="mt-1.5 text-sm leading-relaxed text-[#9aa8bf]">
                  {first.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
