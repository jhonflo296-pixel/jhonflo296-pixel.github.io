import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Globe, Info } from 'lucide-react';
import { projects, type ProjectItem } from '../content';
import { clamp, drive, range } from '../lib/scroll';
import { ProjectModal } from './ProjectModal';

export function ProjectReel() {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentNearest = -1;

    return drive(stage, (p) => {
      const vw = window.innerWidth;
      const isMobile = vw < 768;
      const k = range(p, 0.05, 0.95);
      // Sweep focus line gently so wide desktop screens cleanly progress 01 -> 02 -> 03 -> 04
      const focusLine = isMobile ? 0.5 : 0.25 + k * 0.55;

      const travel = Math.max(0, track.scrollWidth - vw);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      // Read all card rects first, then write styles (zero layout thrash)
      const rects = cardRefs.current.map((c) => (c ? c.getBoundingClientRect() : null));

      rects.forEach((r, i) => {
        const card = cardRefs.current[i];
        const img = imgRefs.current[i];
        if (!r || !card) return;

        const off = (r.left + r.width / 2 - vw * focusLine) / vw;
        const dist = clamp(Math.abs(off) * (isMobile ? 1.1 : 1.05));
        card.style.opacity = String(1 - dist * (isMobile ? 0.35 : 0.34));
        card.style.transform = `scale(${1 - dist * 0.035})`;

        if (img && !reduced) {
          img.style.transform = `translate3d(${off * -36}px, 0, 0) scale(1.12)`;
        }
      });

      const nearest = Math.min(
        projects.length - 1,
        Math.max(0, Math.round(k * (projects.length - 1))),
      );

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.06, k)})`;
      }
      if (nowRef.current && nearest !== currentNearest) {
        currentNearest = nearest;
        nowRef.current.textContent = String(nearest + 1).padStart(2, '0');
      }
    });
  }, []);

  return (
    <>
      <section
        ref={stageRef}
        id="proyectos"
        className="stage bg-[#05070c]"
        style={{ height: '320svh' }}
        aria-labelledby="proyectos-heading"
      >
        <div className="stage__pin reel">
          <div className="reel__header flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="hud-mono text-[#38bdf8]">Trabajo seleccionado</p>
              <h2
                id="proyectos-heading"
                className="mt-2 font-medium tracking-[-0.03em] text-[#f3f6fb]"
                style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3.2rem)', lineHeight: 1 }}
              >
                Cuatro sistemas, cero{' '}
                <em className="serif-word text-[#38bdf8]">relleno</em>.
              </h2>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <p className="hidden max-w-sm text-right text-xs leading-relaxed text-[#92a0b8] md:block">
                Cada proyecto enlaza directo a su plataforma oficial o repositorio en GitHub y
                resuelve un caso concreto con código propio.
              </p>
              <p className="hud-mono flex items-center gap-3 text-[#92a0b8]" aria-hidden="true">
                <span ref={nowRef} className="text-[#f3f6fb]">
                  01
                </span>
                <span>/ 0{projects.length}</span>
                <span className="reel__bar">
                  <span ref={barRef} />
                </span>
              </p>
            </div>
          </div>

          <div className="reel__viewport">
            <ol ref={trackRef} className="reel__track">
              {projects.map((project, idx) => (
                <li
                  key={project.name}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="reel__card project-card flex flex-col rounded-[26px] border border-white/[0.09] bg-[#0b0f18] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-5"
                >
                  <div className="reel__frame">
                    <img
                      ref={(el) => {
                        imgRefs.current[idx] = el;
                      }}
                      src={project.image}
                      alt={project.alt}
                      loading="eager"
                      decoding="async"
                    />
                  </div>

                  <div className="mt-4 flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="hud-mono text-[#38bdf8]">
                          {project.index} · {project.category}
                        </span>
                        <span className="hud-mono text-[#7c8aa3]">{project.year}</span>
                      </div>

                      <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[#f3f6fb] sm:text-xl">
                        {project.name}
                      </h3>

                      <p className="mt-1.5 text-xs leading-relaxed text-[#9aa8bf] sm:text-sm">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-white/[0.07] pt-3.5">
                      <ul className="flex flex-wrap gap-1.5" aria-label="Tecnologías usadas">
                        {project.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-[5px] border border-white/[0.08] bg-[#111725] px-2 py-0.5 font-mono text-[11px] text-[#b7c4d9]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        {project.primaryAction === 'demo' && project.demoUrl ? (
                          <>
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f6fb] px-4 py-2 text-xs font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
                            >
                              <Globe size={13} />
                              <span>{project.primaryLabel ?? 'Abrir plataforma'}</span>
                              <ArrowUpRight size={13} />
                            </a>

                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-[#111725]/70 px-3.5 py-2 text-xs font-medium text-[#f3f6fb] transition-colors duration-200 hover:border-[#38bdf8] hover:text-[#38bdf8]"
                            >
                              <Info size={13} />
                              <span>Detalles</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f6fb] px-4 py-2 text-xs font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
                            >
                              <Github size={13} />
                              <span>Ver código</span>
                              <ArrowUpRight size={13} />
                            </a>

                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-[#111725]/70 px-3.5 py-2 text-xs font-medium text-[#f3f6fb] transition-colors duration-200 hover:border-[#38bdf8] hover:text-[#38bdf8]"
                            >
                              <Info size={13} />
                              <span>Detalles</span>
                            </button>

                            {project.demoUrl && (
                              <a
                                href={project.demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-3.5 py-2 text-xs font-medium text-[#e0f2fe] transition-colors duration-200 hover:bg-[#38bdf8] hover:text-[#05070c]"
                              >
                                <span>Demo</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}
