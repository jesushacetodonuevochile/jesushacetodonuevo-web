import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Instagram,
  Monitor,
  Share2,
  Smartphone,
  Youtube,
} from 'lucide-react';
import { type NativityBox } from '../data/nativityBoxes';

interface VideoShareSectionProps {
  finaleBox?: NativityBox;
  isFinalePlaying?: boolean;
  onTogglePlayFinale?: () => void;
}

type VideoFormat = '16x9' | '9x16';

const VIDEO_ASSETS: Record<
  VideoFormat,
  {
    src: string;
    downloadName: string;
    label: string;
    dimensions: string;
  }
> = {
  '16x9': {
    src: '/videos/la-luz-de-navidad-youtube-16x9.mp4',
    downloadName: 'La_Luz_de_Navidad_YouTube_16x9.mp4',
    label: 'YouTube (16:9)',
    dimensions: '1920 × 1080',
  },
  '9x16': {
    src: '/videos/la-luz-de-navidad-shorts-9x16.mp4',
    downloadName: 'La_Luz_de_Navidad_Shorts_Reels_9x16.mp4',
    label: 'Shorts / Reels (9:16)',
    dimensions: '1080 × 1920',
  },
};

/** Official ASACh channel links */
const SOCIAL_LINKS = {
  youtube: 'https://www.youtube.com/channel/UCO0AWusLJehculNjCwEEuvw',
  instagram: 'https://www.instagram.com/adventistas.asach/',
};

export function VideoShareSection(_props: VideoShareSectionProps) {
  const [selectedFormat, setSelectedFormat] = useState<VideoFormat>('16x9');
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState<VideoFormat | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [selectedFormat]);

  const shareMessage =
    'Escucha «La Luz de Navidad — Jesús hace todo nuevo» y recorre este mensaje de esperanza ✨\nhttps://jesushacetodonuevo.cl';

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

  const handleDownloadVideo = async (format: VideoFormat) => {
    const asset = VIDEO_ASSETS[format];
    setDownloadingFormat(format);
    try {
      const response = await fetch(asset.src);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = asset.downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      const fallback = document.createElement('a');
      fallback.href = asset.src;
      fallback.download = asset.downloadName;
      document.body.appendChild(fallback);
      fallback.click();
      fallback.remove();
    } finally {
      setDownloadingFormat(null);
    }
  };

  const activeAsset = VIDEO_ASSETS[selectedFormat];

  return (
    <section
      id="video"
      className="relative z-10 border-t border-[#DFB86B]/20 bg-[#071426] py-20 md:py-24"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial copy, download actions & social sharing */}
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#DFB86B]">
            Videoclip con letra
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#F2F5FA] md:text-[42px]">
            La Luz de Navidad, lista para cantar y compartir
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B6CAE2]">
            Acompaña el villancico <span className="italic text-[#F0D79F]">La Luz de Navidad</span> con
            nuestras escenas animadas y letra en pantalla. Puedes verlo aquí o descargarlo en formato
            horizontal para YouTube y vertical para Shorts y Reels.
          </p>

          {/* Direct MP4 download buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => void handleDownloadVideo('16x9')}
              disabled={downloadingFormat !== null}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#DFB86B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#061326] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E9C982] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {downloadingFormat === '16x9'
                  ? 'Preparando MP4...'
                  : 'Descargar YouTube (16:9)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadVideo('9x16')}
              disabled={downloadingFormat !== null}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#DFB86B]/55 bg-[#081A33] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#F0D79F] whitespace-nowrap shrink-0 transition-colors hover:border-[#F0D79F] hover:bg-[#DFB86B]/14 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {downloadingFormat === '9x16'
                  ? 'Preparando MP4...'
                  : 'Descargar Shorts / Reels (9:16)'}
              </span>
            </button>
          </div>

          {/* Share & copy link */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#BAD4F5]/25 px-4 py-2 text-xs font-medium text-[#E7EDF7] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#DFB86B]" aria-hidden="true" />
              <span>Compartir por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopyShareLink()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#BAD4F5]/25 px-4 py-2 text-xs font-medium text-[#E7EDF7] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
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
              href={SOCIAL_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
            >
              <Youtube className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
              <span>Canal de YouTube</span>
            </a>

            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#E7D3A3] transition-colors hover:text-[#F5DC9F]"
            >
              <Instagram className="h-4 w-4 text-[#DFB86B]" aria-hidden="true" />
              <span>Instagram ASACh</span>
            </a>
          </div>
        </div>

        {/* Right playable preview frame (supports toggling 16:9 YouTube and 9:16 Shorts/Reels) */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-sm border border-[#DFB86B]/30 bg-[#050F1F] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.92)]">
            <div className="flex items-center justify-center bg-[#040C1A]">
              <div
                className={
                  selectedFormat === '16x9'
                    ? 'relative aspect-[16/9] w-full overflow-hidden'
                    : 'relative my-3 aspect-[9/16] max-h-[520px] w-auto overflow-hidden rounded-sm border border-[#DFB86B]/25'
                }
              >
                <video
                  ref={videoRef}
                  src={activeAsset.src}
                  controls
                  playsInline
                  preload="metadata"
                  poster={
                    selectedFormat === '16x9'
                      ? '/kit-marca/portada-whatsapp-business.png'
                      : undefined
                  }
                  className="h-full w-full bg-[#050F1F] object-contain"
                />
              </div>
            </div>

            {/* Format preview selector bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#BAD4F5]/12 bg-[#08172B] px-4 py-3">
              <div className="text-xs text-[#9DB4D0]">
                <span className="font-medium text-[#E7D3A3]">{activeAsset.label}</span>
                {' · '}
                <span>{activeAsset.dimensions} · MP4 con letra y música</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFormat('16x9')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] ${
                    selectedFormat === '16x9'
                      ? 'border-[#DFB86B] bg-[#DFB86B]/18 text-[#F5DC9F]'
                      : 'border-[#BAD4F5]/20 text-[#9DB4D0] hover:border-[#DFB86B]/45 hover:text-[#F0D79F]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Horizontal (16:9)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedFormat('9x16')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] ${
                    selectedFormat === '9x16'
                      ? 'border-[#DFB86B] bg-[#DFB86B]/18 text-[#F5DC9F]'
                      : 'border-[#BAD4F5]/20 text-[#9DB4D0] hover:border-[#DFB86B]/45 hover:text-[#F0D79F]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vertical (9:16)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
