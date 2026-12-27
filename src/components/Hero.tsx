import { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight, Github, Mail } from 'lucide-react';
import { profile } from '../content';
import { onFrame, scrollToTarget } from '../lib/scroll';
import { MeshShaderCanvas } from './MeshShaderCanvas';
import { SwarmCanvas } from './SwarmCanvas';
import { InteractiveProfileFace } from './InteractiveProfileFace';

export function Hero() {
  const progressRef = useRef<HTMLSpanElement>(null);
  const faceStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onFrame(() => {
      if (!progressRef.current) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      progressRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
    });
  }, []);

  return (
    <section
      id="inicio"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-20 pb-8 sm:pt-24 sm:pb-10"
    >
      {/* Layer 1: Vivid WebGL2 aurora ribbons + perspective depth grid */}
      <MeshShaderCanvas />

      {/* Layer 2: Interactive floating programming keywords following the cursor */}
      <SwarmCanvas />

      {/* Text-protection radial scrim behind left column for crisp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 68% at 22% 48%, rgba(5, 7, 12, 0.72) 0%, rgba(5, 7, 12, 0.25) 58%, transparent 100%)',
        }}
      />

      {/* Seamless apron into dark ink ground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#05070c]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1380px] flex-1 items-center gap-8 px-5 py-6 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        {/* Left column: identity, headline, actions */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/30 bg-[#0b0f18]/85 px-3.5 py-1.5 backdrop-blur-md">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
              <span className="hud-mono text-[#e0f2fe]">{profile.availability}</span>
            </span>
            <span className="hud-mono text-[#9eb0c9]">{profile.heroEyebrow}</span>
          </div>

          <h1
            className="mt-6 max-w-4xl font-medium tracking-[-0.035em] text-[#f3f6fb]"
            style={{ fontSize: 'clamp(2.6rem, 5.8vw, 5.25rem)', lineHeight: 0.96 }}
          >
            Construyo software que se{' '}
            <em className="serif-word text-[#38bdf8]">siente</em> real.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#b8c6db] sm:text-lg">
            {profile.heroLead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToTarget('#proyectos')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f3f6fb] px-6 py-3.5 text-sm font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
            >
              <span>Explorar proyectos</span>
              <ArrowDownRight size={16} />
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0f18]/80 px-5 py-3.5 text-sm font-medium text-[#f3f6fb] backdrop-blur-sm transition-colors duration-200 hover:border-[#38bdf8]/60 hover:text-[#38bdf8]"
            >
              <Mail size={15} />
              <span>{profile.email}</span>
            </a>

            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0b0f18]/55 px-5 py-3.5 text-sm font-medium text-[#b8c6db] backdrop-blur-sm transition-colors duration-200 hover:border-white/30 hover:text-[#f3f6fb]"
            >
              <Github size={15} />
              <span>GitHub</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        {/* Right column: sleek dark-glass profile card frame (WebGL2 face renders above so pulls spill freely like Otis) */}
        <div className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/[0.14] bg-[#0b0f18]/92 shadow-[0_24px_70px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] lg:ml-auto lg:mr-0 lg:max-w-[420px]">
          <div
            ref={faceStageRef}
            className="relative aspect-[4/4.3] w-full overflow-hidden lg:aspect-[4/5]"
          >
            {/* Halo sutil de fondo para integrar el personaje con el azul cian del portafolio */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.20) 0%, rgba(11, 15, 24, 0.92) 64%, #05070c 100%)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Interactive WebGL2 elastic face canvas spanning the hero so taffy pulls spill freely over the card */}
      <InteractiveProfileFace stageRef={faceStageRef} />

      {/* Bottom telemetry & concrete numbers */}
      <div className="relative z-10 mx-auto mt-6 w-full max-w-[1380px] px-5 sm:px-8">
        <div className="flex flex-col gap-5 border-t border-white/[0.1] pt-5 sm:flex-row sm:items-end sm:justify-between">
          <dl className="grid grid-cols-3 gap-4 sm:gap-12">
            {profile.metrics.map((m) => (
              <div key={m.label}>
                <dt className="hud-mono text-[10px] text-[#8998b3] sm:text-[11px]">{m.label}</dt>
                <dd className="mt-1 text-base font-semibold tracking-[-0.02em] text-[#f3f6fb] tabular-nums sm:text-xl">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center gap-4 text-[#9eb0c9]" aria-hidden="true">
            <span className="hud-mono">Desliza para recorrer</span>
            <span
              ref={progressRef}
              className="hud-mono rounded-sm border border-white/12 bg-[#0b0f18]/85 px-2 py-1 text-[#38bdf8]"
            >
              00%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
