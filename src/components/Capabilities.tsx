import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { services, stackDetails, stackGroups } from '../content';
import { watchReveals } from '../lib/reveals';
import { TiltCard } from './TiltCard';

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedTech, setSelectedTech] = useState<string>('Python');

  useEffect(() => {
    if (!sectionRef.current) return;
    return watchReveals(sectionRef.current);
  }, []);

  const detail = stackDetails[selectedTech] ?? {
    role: 'Tecnología aplicada en proyectos reales dentro de mi portafolio en GitHub.',
    project: 'GitHub',
    repoUrl: 'https://github.com/jhonflo296-pixel',
  };

  return (
    <section
      ref={sectionRef}
      id="capacidades"
      className="relative bg-[#05070c] py-24 sm:py-32"
      aria-labelledby="capacidades-heading"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div data-reveal className="max-w-3xl">
          <p className="hud-mono text-[#38bdf8]">Capacidades y stack</p>
          <h2
            id="capacidades-heading"
            className="mt-3 font-medium tracking-[-0.03em] text-[#f3f6fb]"
            style={{ fontSize: 'clamp(2rem, 4.8vw, 3.8rem)', lineHeight: 1 }}
          >
            Ingeniería práctica con criterio{' '}
            <em className="serif-word text-[#38bdf8]">visual</em>.
          </h2>
        </div>

        {/* 3 Services cards wrapped in physical 3D TiltCard */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {services.map((srv, idx) => (
            <div key={srv.number} data-reveal style={{ ['--i' as string]: idx }}>
              <TiltCard
                maxTilt={5}
                className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0b0f18] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors duration-200 hover:border-[#38bdf8]/35"
              >
                <div className="relative z-10">
                  <span className="hud-mono text-[#38bdf8]">{srv.number}</span>
                  <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[#f3f6fb]">
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9aa8bf]">{srv.body}</p>
                </div>

                <ul className="relative z-10 mt-7 space-y-2 border-t border-white/[0.07] pt-5">
                  {srv.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 font-mono text-xs text-[#c9d4e6]"
                    >
                      <span className="h-1 w-1 rounded-full bg-[#38bdf8]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </div>
          ))}
        </div>

        {/* Interactive technical stack matrix */}
        <div
          data-reveal
          style={{ ['--i' as string]: 2 }}
          className="mt-10 rounded-[28px] border border-white/[0.09] bg-[#0b0f18] p-6 sm:p-9"
        >
          <div className="flex flex-col gap-2 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#f3f6fb]">
                Tecnologías con proyectos reales
              </h3>
              <p className="mt-1 text-xs text-[#8998b3]">
                Haz clic en cualquier tecnología para ver dónde y cómo la aplico.
              </p>
            </div>
            <span className="hud-mono text-[#38bdf8]">Interactivo · Verificable en GitHub</span>
          </div>

          <div className="mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stackGroups.map((g) => (
              <div key={g.group}>
                <p className="hud-mono text-[#7c8aa3]">{g.group}</p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {g.items.map((tech) => {
                    const isActive = selectedTech === tech;
                    return (
                      <button
                        key={tech}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedTech(tech)}
                        className={`cursor-pointer rounded-[6px] border px-2.5 py-1.5 font-mono text-xs transition-colors duration-200 ${
                          isActive
                            ? 'border-[#38bdf8] bg-[#38bdf8] font-medium text-[#05070c]'
                            : 'border-white/[0.09] bg-[#111725] text-[#e2ecfa] hover:border-[#38bdf8]/55 hover:text-[#38bdf8]'
                        }`}
                      >
                        {tech}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Inline engineering detail bar */}
          <div
            aria-live="polite"
            className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#38bdf8]/20 bg-[#05070c]/80 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="max-w-2xl">
              <p className="hud-mono text-[#38bdf8]">
                {selectedTech} · {detail.project}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#d7e2f2]">{detail.role}</p>
            </div>

            <a
              href={detail.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/14 bg-[#111725] px-4 py-2 text-xs font-semibold text-[#f3f6fb] transition-colors duration-200 hover:border-[#38bdf8] hover:text-[#38bdf8]"
            >
              <span>Ver en GitHub</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
