import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Instagram,
  Pause,
  Play,
  Share2,
  Trash2,
  Upload,
  Youtube,
} from 'lucide-react';
import {
  HERO_MUSIC_BOX_IMAGE,
  STAGE_BACKDROP_IMAGE,
  type NativityBox,
} from '../data/nativityBoxes';

interface VideoShareSectionProps {
  finaleBox: NativityBox;
  isFinalePlaying: boolean;
  onTogglePlayFinale: () => void;
}

/** Official ASACh channel links */
const SOCIAL_LINKS = {
  youtube: 'https://www.youtube.com/channel/UCO0AWusLJehculNjCwEEuvw',
  instagram: 'https://www.instagram.com/adventistas.asach/',
};

export function VideoShareSection({
  finaleBox,
  isFinalePlaying,
  onTogglePlayFinale,
}: VideoShareSectionProps) {
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    };
  }, [localVideoUrl]);

  const shareMessage =
    'Mira este mensaje de Navidad: «Jesús hace todo nuevo — Dale cuerda a la esperanza»\nhttps://jesushacetodonuevo.cl';

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    setLocalVideoUrl(URL.createObjectURL(file));
    setIsVideoPlaying(false);
    event.target.value = '';
  };

  const handleRemoveVideo = () => {
    if (videoRef.current) videoRef.current.pause();
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    setLocalVideoUrl(null);
    setIsVideoPlaying(false);
  };

  const handleTogglePlay = () => {
    if (localVideoUrl && videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
      } else {
        void videoRef.current.play();
      }
      return;
    }
    onTogglePlayFinale();
  };

  const handleCopyShareLink = async () => {
    try {
      const urlToCopy = SOCIAL_LINKS.youtube || 'https://jesushacetodonuevo.cl';
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const showPlaying = localVideoUrl ? isVideoPlaying : isFinalePlaying;

  return (
    <section
      id="video"
      className="relative z-10 border-t border-[#DFB86B]/20 bg-[#071426] py-20 md:py-24"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial copy & social sharing */}
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#DFB86B]">
            Comparte este video
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#F2F5FA] md:text-[42px]">
            Una canción de Navidad para compartir en redes
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B6CAE2]">
            Muy pronto podrás ver aquí el video animado oficial con el villancico de{' '}
            <span className="italic text-[#F0D79F]">Jesús hace todo nuevo</span>, listo
            para compartir en YouTube, Instagram y WhatsApp.
          </p>

          {/* Working share buttons + YouTube / Instagram link slots */}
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
            {SOCIAL_LINKS.youtube ? (
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
              >
                <Youtube className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
                <span>Ver en YouTube</span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs text-[#9DB4D0]">
                <Youtube className="h-4 w-4 text-[#DFB86B]/75" aria-hidden="true" />
                <span>YouTube · enlace por confirmar</span>
              </span>
            )}

            {SOCIAL_LINKS.instagram ? (
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
              >
                <Instagram className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
                <span>Ver en Instagram</span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs text-[#9DB4D0]">
                <Instagram className="h-4 w-4 text-[#DFB86B]/75" aria-hidden="true" />
                <span>Instagram · enlace por confirmar</span>
              </span>
            )}
          </div>
        </div>

        {/* Right 16:9 cinematic video frame (previews melody now + supports testing a local MP4/WebM) */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-sm border border-[#DFB86B]/30 bg-[#061326] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.92)]">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              {localVideoUrl ? (
                <video
                  ref={videoRef}
                  src={localVideoUrl}
                  controls
                  playsInline
                  poster={HERO_MUSIC_BOX_IMAGE}
                  onPlay={() => setIsVideoPlaying(true)}
                  onPause={() => setIsVideoPlaying(false)}
                  onEnded={() => setIsVideoPlaying(false)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <img
                    src={STAGE_BACKDROP_IMAGE}
                    alt="Escenario nocturno estrellado de Belén"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover object-bottom transition-transform duration-1000 ${
                      showPlaying ? 'stage-ken-burns' : ''
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061326]/82 via-[#061326]/22 to-[#061326]/28"
                  />

                  {/* Centered clay Nativity cutout silhouette awaiting the official animated video */}
                  <img
                    src={finaleBox.cutoutImage}
                    alt={finaleBox.imageAlt}
                    referrerPolicy="no-referrer"
                    className={`pointer-events-none absolute bottom-[5%] left-1/2 h-[64%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.72)] transition-transform duration-700 ${
                      showPlaying ? 'gentle-float' : ''
                    }`}
                  />

                  {/* Centered Play / Pause control */}
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={
                      showPlaying
                        ? 'Pausar vista previa musical'
                        : 'Escuchar vista previa de Noche de Paz'
                    }
                    className="group absolute left-1/2 top-1/2 z-10 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5DC9F]/70 bg-[#061326]/65 text-[#F5DC9F] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                  >
                    {showPlaying ? (
                      <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="h-6 w-6 translate-x-[2px] fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-serif text-xl text-[#F2F5FA] drop-shadow">
                        Jesús hace todo nuevo
                      </p>
                      <p className="text-xs text-[#E7D3A3]">
                        Vista previa musical · Video animado próximamente
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Subtle local video preview bar for the creator */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#BAD4F5]/12 bg-[#08172B] px-4 py-3">
              <p className="text-xs text-[#9DB4D0]">
                {localVideoUrl
                  ? 'Reproduciendo tu video de prueba local'
                  : '¿Ya tienes tu video listo? Puedes probarlo aquí antes de publicarlo.'}
              </p>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[#DFB86B]/45 px-3 py-1 text-xs font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{localVideoUrl ? 'Cambiar video' : 'Probar video'}</span>
                </button>
                {localVideoUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    aria-label="Quitar video de prueba"
                    className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-sm border border-[#BAD4F5]/20 text-[#9DB4D0] transition-colors hover:border-[#F0C28C]/50 hover:text-[#F0C28C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
