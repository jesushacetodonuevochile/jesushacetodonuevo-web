import {
  ArrowUpRight,
  Facebook,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Youtube,
} from 'lucide-react';

/** Official ASACh social links */
const FOOTER_SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/adventistas.asach/', icon: Instagram },
  { label: 'Facebook', href: 'https://www.facebook.com/adventistas.asach', icon: Facebook },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCO0AWusLJehculNjCwEEuvw', icon: Youtube },
  { label: 'Sitio web', href: 'https://jesushacetodonuevo.cl', icon: Globe },
];

const OFFICIAL_RESOURCES = [
  {
    label: 'Campaña mundial oficial',
    caption: 'jesushacetodonuevo.com',
    href: 'https://www.jesushacetodonuevo.com/',
    icon: Globe,
  },
  {
    label: 'Encuentra una iglesia',
    caption: 'iglesias.adventistas.org',
    href: 'https://iglesias.adventistas.org/',
    icon: MapPin,
  },
  {
    label: 'WhatsApp oficial',
    caption: 'Esperanza y oración',
    href: 'https://api.whatsapp.com/send/?phone=5512981001460&text&type=phone_number&app_absent=0',
    icon: MessageCircle,
  },
];

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#BAD4F5]/12 bg-[#050E1D] py-14">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-md">
            <img
              src="/src/assets/images/logo_iasd_dorado.png"
              alt="Iglesia Adventista del Séptimo Día"
              className="h-9 w-auto object-contain"
            />
            <p className="mt-3 text-xs leading-relaxed text-[#B6CAE2]">
              Esta es una iniciativa de la{' '}
              <span className="font-medium text-[#F0D79F]">
                Asociación Sur Austral de Chile (ASACh)
              </span>{' '}
              de la Iglesia Adventista del Séptimo Día.
            </p>
          </div>

          <nav
            aria-label="Enlaces del pie de página"
            className="flex flex-wrap items-center gap-6 text-xs text-[#9DB4D0]"
          >
            <a href="#tarjetas" className="transition-colors hover:text-[#F0D79F]">
              Regala Esperanza
            </a>
            <a href="#video" className="transition-colors hover:text-[#F0D79F]">
              Video
            </a>
            <a href="#comienzo" className="transition-colors hover:text-[#F0D79F]">
              Nuevo Comienzo
            </a>
            <a href="#historia" className="transition-colors hover:text-[#F0D79F]">
              La Historia
            </a>
          </nav>

          <div className="flex items-center gap-2.5" aria-label="Redes sociales de ASACh">
            {FOOTER_SOCIALS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.label}
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFB86B]/40 text-[#DFB86B] transition-colors hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Official global campaign & church finder links */}
        <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#BAD4F5]/10 pt-6 sm:grid-cols-3">
          {OFFICIAL_RESOURCES.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-sm border border-[#BAD4F5]/14 bg-[#08172B]/80 px-4 py-3 transition-colors hover:border-[#DFB86B]/55 hover:bg-[#0D213D]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DFB86B]/35 text-[#DFB86B]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#F2F5FA] group-hover:text-[#F0D79F]">
                      {item.label}
                    </p>
                    <p className="truncate text-[11px] text-[#9DB4D0]">{item.caption}</p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#9DB4D0] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#DFB86B]"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#BAD4F5]/10 pt-5 text-xs text-[#7F98B8] sm:flex-row sm:items-center">
          <p>jesushacetodonuevo.cl · Sur Austral de Chile</p>
          <p>«He aquí, yo hago nuevas todas las cosas.» · Apocalipsis 21:5</p>
        </div>
      </div>
    </footer>
  );
}
