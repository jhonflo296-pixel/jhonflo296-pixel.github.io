import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { nav, profile } from '../content';
import { scrollToTarget } from '../lib/scroll';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('es-PE', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: profile.timeZone,
        }).format(new Date());
        setClock(`${formatted} PET · LIMA`);
      } catch {
        setClock('LIMA, PERÚ');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToTarget(href);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#05070c]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-5 sm:px-8">
        <a
          href="#inicio"
          onClick={(e) => handleLink(e, '#inicio')}
          className="flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[#f3f6fb]"
        >
          <span className="h-2 w-2 rounded-full bg-[#38bdf8]" aria-hidden="true" />
          <span>{profile.name}</span>
        </a>

        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLink(e, item.href)}
              className="text-[13px] font-medium text-[#92a0b8] transition-colors duration-200 hover:text-[#f3f6fb]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <span className="hud-mono text-[#92a0b8]" aria-hidden="true">
            {clock}
          </span>
          <a
            href="#contacto"
            onClick={(e) => handleLink(e, '#contacto')}
            className="rounded-full bg-[#f3f6fb] px-4 py-2 text-xs font-semibold text-[#05070c] transition-colors duration-200 hover:bg-[#38bdf8]"
          >
            Conversemos
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#f3f6fb] md:hidden"
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Menú móvil con fondo sólido oscuro (sin transparencia flotante rota) */}
      {menuOpen && (
        <div className="border-t border-white/[0.08] bg-[#05070c] px-5 py-6 md:hidden">
          <div className="flex flex-col gap-4">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="text-lg font-medium text-[#f3f6fb]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="hud-mono text-[#92a0b8]">{clock}</span>
              <a
                href={`mailto:${profile.email}`}
                className="rounded-full bg-[#38bdf8] px-4 py-2 text-xs font-semibold text-[#05070c]"
              >
                Escribir correo
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
