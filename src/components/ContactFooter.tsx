import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Mail, Send } from 'lucide-react';
import { contact, profile } from '../content';
import { fitText } from '../lib/fitText';
import { watchReveals } from '../lib/reveals';

export function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sent'>('idle');

  useEffect(() => {
    const cleanups: (() => void)[] = [];
    if (footerRef.current) cleanups.push(watchReveals(footerRef.current));
    if (wordmarkRef.current) cleanups.push(fitText(wordmarkRef.current));
    return () => cleanups.forEach((fn) => fn());
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Contacto desde portafolio — ${name.trim() || 'Consulta'}`);
    const body = encodeURIComponent(
      `Hola Richy,\n\nSoy ${name.trim()} (${senderEmail.trim()}).\n\n${message.trim()}`,
    );
    setStatus('sent');
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <footer
      ref={footerRef}
      id="contacto"
      className="relative border-t border-white/[0.08] bg-[#070a12] pt-24 pb-10 sm:pt-32"
      aria-labelledby="contacto-heading"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* Left column: direct channels */}
          <div data-reveal>
            <p className="hud-mono text-[#38bdf8]">{contact.eyebrow}</p>
            <h2
              id="contacto-heading"
              className="mt-3 font-medium tracking-[-0.03em] text-[#f3f6fb]"
              style={{ fontSize: 'clamp(2.1rem, 4.8vw, 3.8rem)', lineHeight: 0.98 }}
            >
              {contact.headingPrefix}
              <em className="serif-word text-[#38bdf8]">{contact.headingSerif}</em>.
            </h2>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#9aa8bf]">
              {contact.body}
            </p>

            <div className="mt-8 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#f3f6fb] px-6 py-3.5 text-sm font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
                >
                  <Mail size={15} />
                  <span>{contact.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-[#0b0f18] px-5 py-3.5 text-sm font-medium text-[#f3f6fb] transition-colors duration-200 hover:border-[#38bdf8]/60 hover:text-[#38bdf8]"
                >
                  {copied ? <Check size={15} className="text-[#38bdf8]" /> : <Copy size={15} />}
                  <span>{copied ? 'Correo copiado' : 'Copiar correo'}</span>
                </button>
              </div>

              <div className="pt-2">
                <a
                  href={contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#9aa8bf] transition-colors duration-200 hover:text-[#f3f6fb]"
                >
                  <Github size={16} />
                  <span>{contact.githubLabel}</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <p className="mt-8 font-mono text-xs text-[#6f7e99]">{contact.note}</p>
          </div>

          {/* Right column: honest mailto-backed form */}
          <form
            data-reveal
            style={{ ['--i' as string]: 1 }}
            onSubmit={handleSubmit}
            className="rounded-[28px] border border-white/[0.08] bg-[#0b0f18] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8"
          >
            <div className="grid gap-5">
              <div>
                <label htmlFor="contact-name" className="hud-mono block text-[#92a0b8]">
                  Tu nombre
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Andrea Torres"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#05070c] px-4 py-3 text-sm text-[#f3f6fb] placeholder:text-[#5d6b84]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="hud-mono block text-[#92a0b8]">
                  Tu correo
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="nombre@empresa.com"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#05070c] px-4 py-3 text-sm text-[#f3f6fb] placeholder:text-[#5d6b84]"
                />
              </div>

              <div>
                <label htmlFor="contact-msg" className="hud-mono block text-[#92a0b8]">
                  Mensaje o propuesta
                </label>
                <textarea
                  id="contact-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntame sobre el puesto o el proyecto que tienes en mente..."
                  className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#05070c] px-4 py-3 text-sm text-[#f3f6fb] placeholder:text-[#5d6b84]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#38bdf8] px-6 py-3 text-sm font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#f3f6fb]"
                >
                  <Send size={14} />
                  <span>Abrir correo listo para enviar</span>
                </button>
                {status === 'sent' && (
                  <span className="font-mono text-xs text-[#38bdf8]">
                    Borrador abierto en tu app de correo.
                  </span>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Fitted edge-to-edge closing wordmark */}
        <div className="mt-20 border-t border-white/[0.08] pt-8 sm:mt-24">
          <div className="w-full overflow-hidden">
            <span
              ref={wordmarkRef}
              className="wordmark-fit select-none text-[#f3f6fb]"
              aria-hidden="true"
            >
              RICHY DA FREITAS
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#7c8aa3]">
            <span>
              © {new Date().getFullYear()} {profile.name} · {profile.location}
            </span>
            <span className="hud-mono">Hecho con React, TypeScript &amp; WebGL2</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
