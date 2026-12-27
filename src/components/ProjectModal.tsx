import { useEffect, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Github, Globe, X } from 'lucide-react';
import type { ProjectItem } from '../content';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050a]/82 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/[0.12] bg-[#0b0f18] p-5 shadow-2xl sm:p-7">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles del proyecto"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-[#05070c]/85 text-[#f3f6fb] transition-colors duration-200 hover:border-[#38bdf8] hover:text-[#38bdf8]"
        >
          <X size={18} />
        </button>

        <div className="overflow-hidden rounded-2xl bg-[#05070c]">
          <img
            src={project.image}
            alt={project.alt}
            decoding="sync"
            className="aspect-[16/9] max-h-[320px] w-full object-cover object-top"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="hud-mono text-[#38bdf8]">
            {project.index} · {project.category}
          </span>
          <span className="hud-mono text-[#7c8aa3]">{project.year}</span>
        </div>

        <h3
          id="project-modal-title"
          className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#f3f6fb] sm:text-3xl"
        >
          {project.name}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-[#a8b6cc] sm:text-base">
          {project.summary}
        </p>

        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#05070c]/70 p-4 sm:p-5">
          <p className="hud-mono text-[#38bdf8]">Qué incluye técnicamente</p>
          <ul className="mt-3 space-y-2.5">
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#d7e2f2]">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#38bdf8]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tecnologías usadas">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-[5px] border border-white/[0.09] bg-[#111725] px-2.5 py-1 font-mono text-xs text-[#d7e2f2]"
            >
              {tech}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
          {project.primaryAction === 'demo' && project.demoUrl ? (
            <>
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#f3f6fb] px-5 py-2.5 text-sm font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
              >
                <Globe size={15} />
                <span>{project.primaryLabel ?? 'Abrir plataforma'}</span>
                <ArrowUpRight size={14} />
              </a>

              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/50 bg-[#38bdf8]/10 px-5 py-2.5 text-sm font-medium text-[#e0f2fe] transition-colors duration-200 hover:bg-[#38bdf8] hover:text-[#05070c]"
              >
                <Github size={15} />
                <span>Ver repositorio</span>
                <ArrowUpRight size={14} />
              </a>
            </>
          ) : (
            <>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#f3f6fb] px-5 py-2.5 text-sm font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
              >
                <Github size={15} />
                <span>Ver repositorio</span>
                <ArrowUpRight size={14} />
              </a>

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/50 bg-[#38bdf8]/10 px-5 py-2.5 text-sm font-medium text-[#e0f2fe] transition-colors duration-200 hover:bg-[#38bdf8] hover:text-[#05070c]"
                >
                  <span>Abrir demo en vivo</span>
                  <ArrowUpRight size={14} />
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
