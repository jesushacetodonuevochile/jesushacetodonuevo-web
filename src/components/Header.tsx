import { useEffect, useRef, useState } from 'react';
import { Gift, HeartHandshake, Pause, Play } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/nativityBoxes';

interface HeaderProps {
  isTourPlaying: boolean;
  onToggleTour: () => void;
}

const GOLDEN_IASD_LOGO = '/src/assets/images/logo_iasd_dorado.png';

/** Crisp official-style WhatsApp glyph tinted in matching antique brass gold */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.7Z" />
      <path d="M9.2 8.7c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.1.1-.1.3 0 .5a6.6 6.6 0 0 0 2.9 2.6c.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.8c.2.1.4.3.3.6-.1.7-.6 1.5-1.4 1.6-.8.1-2-.1-3.7-1a9.8 9.8 0 0 1-3.5-3.4c-.9-1.5-1-2.7-.5-3.7Z" />
    </svg>
  );
}

export function Header({ isTourPlaying, onToggleTour }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-[#BAD4F5]/12 bg-[#061326]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6">
        <a
          href="#inicio"
          aria-label="Inicio · Iglesia Adventista del Séptimo Día · Jesús hace todo nuevo"
          className="inline-flex shrink-0 items-center rounded-sm py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
        >
          <img
            src={GOLDEN_IASD_LOGO}
            alt="Iglesia Adventista del Séptimo Día"
            className="h-8 w-auto object-contain sm:h-9 md:h-10"
          />
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 text-sm font-medium text-[#9DB4D0] lg:flex xl:gap-7"
        >
          <a
            href="#tarjetas"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F5FA] hover:underline hover:underline-offset-8 hover:decoration-[#DFB86B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] rounded-sm"
          >
            Regala Esperanza
          </a>
          <a
            href="#video"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F5FA] hover:underline hover:underline-offset-8 hover:decoration-[#DFB86B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] rounded-sm"
          >
            Video
          </a>
          <a
            href="#comienzo"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F5FA] hover:underline hover:underline-offset-8 hover:decoration-[#DFB86B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] rounded-sm"
          >
            Oración
          </a>
          <a
            href="#historia"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F5FA] hover:underline hover:underline-offset-8 hover:decoration-[#DFB86B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] rounded-sm"
          >
            La Historia
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {/* Golden WhatsApp icon with temporary choice between prayer request & cards */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Opciones de WhatsApp"
              title="WhatsApp · Oración o tarjetas"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFB86B]/55 bg-[#DFB86B]/10 text-[#E6C27A] transition-colors duration-200 hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <WhatsAppIcon className="h-[19px] w-[19px]" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-sm border border-[#DFB86B]/35 bg-[#091A31] p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.92)]"
              >
                <a
                  role="menuitem"
                  href={buildWhatsAppUrl(
                    'Hola, visité jesushacetodonuevo.cl y quisiera enviar un pedido de oración.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-start gap-3 rounded-sm px-3 py-2.5 text-left transition-colors hover:bg-[#DFB86B]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <HeartHandshake
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB86B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#F2F5FA]">
                      Enviar pedido de oración
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9DB4D0]">
                      Abrir chat en WhatsApp
                    </p>
                  </div>
                </a>
                <a
                  role="menuitem"
                  href="#tarjetas"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-start gap-3 rounded-sm px-3 py-2.5 text-left transition-colors hover:bg-[#DFB86B]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <Gift
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB86B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#F2F5FA]">
                      Compartir tarjetas de Navidad
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9DB4D0]">
                      Descargar y enviar por WhatsApp
                    </p>
                  </div>
                </a>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTour}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#DFB86B]/55 bg-[#DFB86B]/14 px-3.5 py-2 text-xs font-medium tracking-wide text-[#F0D79F] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] sm:px-4"
          >
            {isTourPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Pausar melodía</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="hidden sm:inline">Escuchar todas</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
