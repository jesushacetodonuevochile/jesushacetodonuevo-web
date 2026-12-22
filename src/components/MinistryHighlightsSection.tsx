import { ArrowUpRight, BookOpen, Globe, Heart, MapPin } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/nativityBoxes';
import clayPesebre from '../assets/images/muestra_ceramica_matte_tierna_1797880905342.jpg';
import clayViaje from '../assets/images/clay_viaje_belen_1797882600697.jpg';
import clayOracionEstudio from '../assets/images/escena_navidad_mensaje_oracion_1797899031503.jpg';
import clayPastores from '../assets/images/clay_pastores_1797882029618.jpg';

const MINISTRY_CARDS = [
  {
    id: 'campana-oficial',
    eyebrow: 'Campaña mundial',
    title: 'Jesús hace todo nuevo',
    description:
      'Conoce la campaña oficial de Navidad y descubre más recursos de esperanza para compartir.',
    action: 'Visitar campaña oficial',
    href: 'https://www.jesushacetodonuevo.com/',
    image: clayPesebre,
    imageAlt: 'Pesebre navideño de la campaña Jesús hace todo nuevo',
    icon: Globe,
  },
  {
    id: 'encuentra-iglesia',
    eyebrow: 'Comunidad cercana',
    title: 'Encuentra tu iglesia',
    description:
      'Ubica la Iglesia Adventista del Séptimo Día más cercana a tu hogar en Chile o el mundo.',
    action: 'Buscar iglesia cercana',
    href: 'https://iglesias.adventistas.org/',
    image: clayViaje,
    imageAlt: 'José y María rumbo a Belén buscando un hogar',
    icon: MapPin,
  },
  {
    id: 'estudio-biblico',
    eyebrow: 'WhatsApp oficial',
    title: 'Estudia la Biblia',
    description:
      'Conversa por WhatsApp oficial para recibir estudios bíblicos gratuitos y acompañamiento espiritual.',
    action: 'Abrir WhatsApp oficial',
    href: 'https://api.whatsapp.com/send/?phone=5512981001460&text&type=phone_number&app_absent=0',
    image: clayOracionEstudio,
    imageAlt: 'Estudio de la Biblia y oración en hogar navideño',
    icon: BookOpen,
  },
  {
    id: 'oracion-asach',
    eyebrow: 'Sur Austral de Chile',
    title: 'Oremos juntos en ASACh',
    description:
      'Escríbenos directamente a nuestro WhatsApp pastoral de la Asociación Sur Austral de Chile.',
    action: 'Escribir por WhatsApp ASACh',
    href: buildWhatsAppUrl(
      'Hola, quiero compartir un pedido de oración con el equipo de ASACh en esta Navidad.'
    ),
    image: clayPastores,
    imageAlt: 'Pastores contemplando la estrella de Belén con esperanza',
    icon: Heart,
  },
];

export function MinistryHighlightsSection() {
  return (
    <section
      id="enlaces-oficiales"
      className="relative z-10 border-t border-[#DFB86B]/20 bg-[#061326] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-[#DFB86B]">
            Da el siguiente paso
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#F2F5FA] md:text-[42px]">
            Conéctate con esperanza y fe
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#B6CAE2]">
            Elige una de estas opciones para seguir creciendo, encontrar una comunidad cercana
            o conversar con nosotros por WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {MINISTRY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.id}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-sm border border-[#DFB86B]/30 bg-[#08172B] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F] sm:min-h-[320px]"
              >
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050E1E] via-[#061326]/72 to-[#061326]/20 transition-opacity duration-300 group-hover:via-[#061326]/65"
                />

                <div className="relative z-10 p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.16em] text-[#F0D79F]">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFB86B]/60 bg-[#061326]/80 text-[#DFB86B]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{card.eyebrow}</span>
                  </div>

                  <h3 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#F2F5FA] group-hover:text-[#F5DC9F]">
                    {card.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#D0DFEF]">
                    {card.description}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#DFB86B] px-4 py-2 text-xs font-semibold tracking-wide text-[#061326] transition-colors group-hover:bg-[#E9C982]">
                    <span>{card.action}</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
