import { useState } from 'react';
import {
  Check,
  Copy,
  Instagram,
  Share2,
  Youtube,
} from 'lucide-react';
import { type NativityBox } from '../data/nativityBoxes';

interface VideoShareSectionProps {
  finaleBox?: NativityBox;
  isFinalePlaying?: boolean;
  onTogglePlayFinale?: () => void;
}

/** Official video & ASACh channel links */
const SOCIAL_LINKS = {
  youtubeVideo: 'https://www.youtube.com/watch?v=cYKDb9fDSqU',
  instagram: 'https://www.instagram.com/adventistas.asach/',
};

export function VideoShareSection(_props: VideoShareSectionProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const shareMessage =
    'Escucha «La Luz de Navidad — Jesús hace todo nuevo» 🎶✨\nhttps://www.youtube.com/watch?v=cYKDb9fDSqU\n\nRecorre la historia completa y descarga tarjetas gratis en:\nhttps://jesushacetodonuevo.cl';

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.youtubeVideo);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <section
      id="video"
      className="relative z-10 border-t border-[#DFB86B]/20 bg-[#071426] py-20 md:py-24"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial copy & public social sharing */}
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#DFB86B]">
            Comparte este video
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#F2F5FA] md:text-[42px]">
            La Luz de Navidad, una canción para cantar juntos
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B6CAE2]">
            Acompaña el villancico{' '}
            <span className="italic text-[#F0D79F]">La Luz de Navidad</span> con
            las escenas de nuestro pesebre y la letra en pantalla para compartir
            esperanza en YouTube, Instagram y WhatsApp.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#DFB86B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#061326] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E9C982] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compartir por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopyShareLink()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#BAD4F5]/25 px-4 py-2.5 text-xs font-medium text-[#E7EDF7] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#DFB86B]" aria-hidden="true" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#BAD4F5]/12 pt-5">
            <a
              href={SOCIAL_LINKS.youtubeVideo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
            >
              <Youtube className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
              <span>Ver video en YouTube</span>
            </a>

            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
            >
              <Instagram className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
              <span>Ver en Instagram</span>
            </a>
          </div>
        </div>

        {/* Right 16:9 public playable lyric video */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-sm border border-[#DFB86B]/30 bg-[#050F1F] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.92)]">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#040C1A]">
              <video
                src="/videos/la-luz-de-navidad-youtube-16x9.mp4"
                controls
                playsInline
                preload="metadata"
                poster="/kit-marca/portada-whatsapp-business.png"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
