import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Download,
  Facebook,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  X,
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

const BRAND_ASSETS = [
  {
    title: 'Foto de perfil (WhatsApp y YouTube)',
    size: '800 × 800 px · Emblema dorado circular',
    src: '/kit-marca/perfil-whatsapp-youtube.png',
    filename: 'perfil-whatsapp-youtube.png',
    aspect: 'aspect-square max-w-[220px] mx-auto',
  },
  {
    title: 'Portada para WhatsApp Business',
    size: '1920 × 1080 px · Horizontal',
    src: '/kit-marca/portada-whatsapp-business.png',
    filename: 'portada-whatsapp-business.png',
    aspect: 'aspect-[16/9] w-full',
  },
  {
    title: 'Banner para canal de YouTube',
    size: '2560 × 1440 px · Zona segura móvil y TV',
    src: '/kit-marca/banner-youtube.png',
    filename: 'banner-youtube.png',
    aspect: 'aspect-[16/9] w-full',
  },
];

export function Footer() {
  const [kitOpen, setKitOpen] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  useEffect(() => {
    if (!kitOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setKitOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [kitOpen]);

  const handleDownloadAsset = async (src: string, filename: string) => {
    setDownloadingFile(filename);
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error('download-failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 2500);
      setDownloadedFile(filename);
      window.setTimeout(
        () => setDownloadedFile((curr) => (curr === filename ? null : curr)),
        2600
      );
    } catch {
      const link = document.createElement('a');
      link.href = src;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingFile(null);
    }
  };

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
          <div className="flex flex-wrap items-center gap-3">
            <p>jesushacetodonuevo.cl · Sur Austral de Chile</p>
            <button
              type="button"
              onClick={() => setKitOpen(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[#DFB86B]/50 bg-[#DFB86B]/10 px-3 py-1.5 text-xs font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kit visual (WhatsApp y YouTube)</span>
            </button>
          </div>
          <p>«He aquí, yo hago nuevas todas las cosas.» · Apocalipsis 21:5</p>
        </div>
      </div>

      {kitOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kit visual para WhatsApp y YouTube"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040C1A]/85 p-4 backdrop-blur-sm"
          onClick={() => setKitOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-[#DFB86B]/35 bg-[#08172B] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#BAD4F5]/12 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#DFB86B]">
                  Descarga directa
                </p>
                <h3 className="mt-1 font-serif text-3xl text-[#F2F5FA]">
                  Perfil y portadas unificadas
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#B6CAE2]">
                  Pulsa «Descargar imagen» en cada una. Si estás viendo esto desde el
                  panel de vista previa y no baja sola, haz clic derecho sobre la foto y
                  elige «Guardar imagen como…».
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKitOpen(false)}
                aria-label="Cerrar"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#BAD4F5]/20 text-[#BFD2EA] transition-colors hover:border-[#DFB86B] hover:text-[#F0D79F]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6">
              {BRAND_ASSETS.map((asset) => {
                const isBusy = downloadingFile === asset.filename;
                const isDone = downloadedFile === asset.filename;
                return (
                  <div
                    key={asset.filename}
                    className="rounded-sm border border-[#BAD4F5]/14 bg-[#061326]/80 p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl text-[#F2F5FA]">{asset.title}</p>
                        <p className="text-xs text-[#9DB4D0]">{asset.size}</p>
                      </div>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDownloadAsset(asset.src, asset.filename)}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-sm bg-[#DFB86B] px-4 py-1.5 text-xs font-semibold text-[#061326] transition-colors hover:bg-[#E9C982] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                      >
                        {isDone ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Descargada</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBusy ? 'Preparando...' : 'Descargar imagen'}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className={`overflow-hidden rounded-sm border border-[#DFB86B]/20 ${asset.aspect}`}>
                      <img
                        src={asset.src}
                        alt={asset.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
