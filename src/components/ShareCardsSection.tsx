import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Film,
  Share2,
  X,
} from 'lucide-react';
import { musicBoxEngine } from '../audio/musicBoxEngine';
import {
  GOLDEN_EMBLEM_IMAGE,
  SHARE_CARDS,
  SHARE_CARD_CATEGORIES,
  type ShareCardCategory,
  type ShareCardItem,
} from '../data/nativityBoxes';

const SPARKLES = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 19 + 11) % 90) / 100 + 0.05,
  y: ((i * 23 + 7) % 44) / 100 + 0.05,
  r: 1.8 + (i % 3) * 1.4,
  phase: i * 0.72,
  drift: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5),
}));

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Shared high-resolution 4:5 card painter used for BOTH static PNG and animated 6-second video */
function drawCardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  _card: ShareCardItem,
  bgImg: HTMLImageElement | null,
  tSec: number,
  animated: boolean
) {
  ctx.clearRect(0, 0, width, height);

  // Subtle gentle Ken Burns zoom during animated video export
  const progress = animated ? Math.min(1, tSec / 6) : 0;
  const zoom = animated ? 1 + Math.sin(progress * Math.PI * 0.5) * 0.032 : 1;

  if (bgImg) {
    ctx.save();
    ctx.translate(width / 2, height * 0.55);
    ctx.scale(zoom, zoom);
    ctx.drawImage(bgImg, -width / 2, -height * 0.55, width, height);
    ctx.restore();
  } else {
    ctx.fillStyle = '#093135';
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle golden sparkle twinkle across stardust swoop & star during animation
  if (animated) {
    for (const s of SPARKLES) {
      const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 2.8 + s.phase));
      const sx = s.x * width;
      const sy = (0.52 + s.y * 0.75) * height - progress * 14 + Math.sin(tSec + s.phase) * 4;
      ctx.save();
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#FFF3C4';
      ctx.shadowColor = '#E7BA48';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * (width / 720), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

async function renderCardPngBlob(card: ShareCardItem): Promise<Blob | null> {
  const bgImg = await loadImage(card.image);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawCardFrame(ctx, 1080, 1350, card, bgImg, 5, false);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

async function renderCardVideoBlob(
  card: ShareCardItem
): Promise<{ blob: Blob; ext: string } | null> {
  if (typeof MediaRecorder === 'undefined') return null;
  const bgImg = await loadImage(card.image);

  const width = 864;
  const height = 1080;
  const durationMs = 6000;
  const durationSec = durationMs / 1000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') return null;

  const videoStream = canvas.captureStream(30);
  const audioCapture = await musicBoxEngine.createScoreCaptureStream(card.boxId, durationSec);
  const audioTracks = audioCapture?.stream.getAudioTracks() ?? [];
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioTracks,
  ]);

  // Only pick explicit audio+video MIME types (avoid bare 'video/mp4' or Opus-in-MP4 that QuickTime mutes)
  const audioCandidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ].filter((t) => MediaRecorder.isTypeSupported(t));

  let recorder: MediaRecorder | null = null;
  if (audioTracks.length > 0) {
    for (const mime of audioCandidates) {
      try {
        recorder = new MediaRecorder(combinedStream, {
          mimeType: mime,
          videoBitsPerSecond: 3_500_000,
          audioBitsPerSecond: 128_000,
        });
        break;
      } catch {
        recorder = null;
      }
    }
    if (!recorder) {
      try {
        recorder = new MediaRecorder(combinedStream);
      } catch {
        recorder = null;
      }
    }
  }

  if (!recorder) {
    audioCapture?.cleanup();
    const fallbackMime = [
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm',
    ].find((t) => MediaRecorder.isTypeSupported(t));
    recorder = fallbackMime
      ? new MediaRecorder(videoStream, { mimeType: fallbackMime, videoBitsPerSecond: 3_500_000 })
      : new MediaRecorder(videoStream);
  }

  const resolvedMime = recorder.mimeType || 'video/webm';
  const ext = resolvedMime.includes('mp4') ? 'mp4' : 'webm';

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<Blob | null>((resolve) => {
    recorder!.onstop = () => {
      audioCapture?.cleanup();
      resolve(chunks.length ? new Blob(chunks, { type: resolvedMime }) : null);
    };
  });

  recorder.start(250);
  const startTime = performance.now();

  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      drawCardFrame(ctx, width, height, card, bgImg, elapsedSec, true);
      if (now - startTime >= durationMs) {
        recorder!.stop();
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  const blob = await done;
  return blob ? { blob, ext } : null;
}

function getCardShareUrl(cardId: string): string {
  return `https://jesushacetodonuevo.cl/tarjeta/${cardId}/`;
}

function detectInitialSharedCardId(): string | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/\/tarjeta\/([^/]+)/);
  const queryId = new URLSearchParams(window.location.search).get('tarjeta');
  const candidate = pathMatch?.[1] ?? queryId;
  if (!candidate) return null;
  return SHARE_CARDS.some((c) => c.id === candidate) ? candidate : null;
}

export function ShareCardsSection() {
  const [category, setCategory] = useState<ShareCardCategory | 'todas'>('todas');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingPngId, setDownloadingPngId] = useState<string | null>(null);
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [sharedCardId, setSharedCardId] = useState<string | null>(() =>
    detectInitialSharedCardId()
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const canShareImageFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    (() => {
      try {
        return navigator.canShare({
          files: [new File([''], 'tarjeta.png', { type: 'image/png' })],
        });
      } catch {
        return false;
      }
    })();

  const visibleCards =
    category === 'todas'
      ? SHARE_CARDS
      : SHARE_CARDS.filter((card) => card.category === category);

  const sharedCard = sharedCardId
    ? SHARE_CARDS.find((card) => card.id === sharedCardId) ?? null
    : null;

  useEffect(() => {
    if (detectInitialSharedCardId()) {
      document.getElementById('tarjetas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const closeSharedCardModal = useCallback(() => {
    setSharedCardId(null);
    if (
      window.location.pathname.includes('/tarjeta/') ||
      window.location.search.includes('tarjeta=')
    ) {
      window.history.replaceState(null, '', '/#tarjetas');
    }
  }, []);

  useEffect(() => {
    if (!sharedCardId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSharedCardModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sharedCardId, closeSharedCardModal]);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: 0, behavior: 'auto' });
    const id = window.requestAnimationFrame(updateScrollButtons);
    return () => window.cancelAnimationFrame(id);
  }, [category, updateScrollButtons]);

  useEffect(() => {
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const buildShareText = (card: ShareCardItem) =>
    `Con mucho cariño para ti ✨\n\n*${card.scriptTitle}*\n${card.body}\n\nDescubre más tarjetas y la historia navideña en nuestro sitio:\n${getCardShareUrl(card.id)}`;

  const buildImageShareCaption = (card: ShareCardItem) =>
    `Con mucho cariño para ti ✨\n\n*${card.scriptTitle}*\n${card.body}\n\nMás tarjetas e historias en:\nhttps://jesushacetodonuevo.cl`;

  const handleCopy = async (card: ShareCardItem) => {
    try {
      await navigator.clipboard.writeText(buildShareText(card));
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === card.id ? null : prev)), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const triggerDownload = (url: string, filename: string, revoke: boolean) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (revoke) window.setTimeout(() => URL.revokeObjectURL(url), 1800);
  };

  const handleDownloadPng = async (card: ShareCardItem) => {
    setDownloadingPngId(card.id);
    try {
      const blob = await renderCardPngBlob(card);
      if (blob) {
        triggerDownload(URL.createObjectURL(blob), `tarjeta-${card.id}.png`, true);
      } else {
        triggerDownload(card.image, `tarjeta-${card.id}.jpg`, false);
      }
    } finally {
      setDownloadingPngId(null);
    }
  };

  const handleDownloadVideo = async (card: ShareCardItem) => {
    setRecordingId(card.id);
    try {
      const result = await renderCardVideoBlob(card);
      if (result) {
        triggerDownload(
          URL.createObjectURL(result.blob),
          `tarjeta-animada-${card.id}.${result.ext}`,
          true
        );
      } else {
        await handleDownloadPng(card);
      }
    } finally {
      setRecordingId(null);
    }
  };

  const handleShareCardNative = async (card: ShareCardItem) => {
    setSharingId(card.id);
    const caption = buildImageShareCaption(card);
    try {
      // Copy caption cleanly in case some mobile WhatsApp versions omit text when sharing image files
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(caption).catch(() => {});
      }
      const blob = await renderCardPngBlob(card);
      if (blob) {
        const file = new File([blob], `tarjeta-${card.id}.png`, { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: `${card.scriptTitle} — Jesús hace todo nuevo`,
          text: caption,
        });
        return;
      }
      await navigator.share({
        title: `${card.scriptTitle} — Jesús hace todo nuevo`,
        text: caption,
        url: getCardShareUrl(card.id),
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const fallbackLink = document.createElement('a');
      fallbackLink.href = `https://wa.me/?text=${encodeURIComponent(buildShareText(card))}`;
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    } finally {
      setSharingId(null);
    }
  };

  return (
    <section
      id="tarjetas"
      className="relative z-10 border-t border-[#E2D6C5] bg-[#F4EDE3] py-20 text-[#0C1E38] md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#7D5A1C]">
              Descarga gratis · Para compartir
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#0C1E38] md:text-[44px]">
              Regala esperanza esta Navidad
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3D4C61]">
              Descarga gratis estas tarjetas en imagen o video animado con villancico de cajita
              musical y compártelas por WhatsApp o en tus estados.
            </p>
          </div>
        </div>

        {/* Compact header controls: category tabs + horizontal gallery arrows */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#0C1E38]/12 pb-4">
          <div
            role="tablist"
            aria-label="Filtrar tarjetas por motivo"
            className="flex flex-wrap items-center gap-2"
          >
            {SHARE_CARD_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[36px] rounded-sm px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5A1C] ${
                    active
                      ? 'bg-[#0C1E38] text-[#FAF6F0]'
                      : 'border border-[#0C1E38]/20 text-[#2B3B52] hover:border-[#7D5A1C] hover:text-[#0C1E38]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {visibleCards.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="mr-1 text-xs text-[#59677A] tabular-nums">
                {visibleCards.length} {visibleCards.length === 1 ? 'tarjeta' : 'tarjetas'}
              </span>
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                disabled={!canPrev}
                aria-label="Ver tarjetas anteriores"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0C1E38]/22 text-[#0C1E38] transition-colors hover:border-[#7D5A1C] hover:bg-[#0C1E38] hover:text-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5A1C]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                disabled={!canNext}
                aria-label="Ver más tarjetas"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0C1E38]/22 text-[#0C1E38] transition-colors hover:border-[#7D5A1C] hover:bg-[#0C1E38] hover:text-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5A1C]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Compact horizontal card gallery: 4 cards side-by-side on desktop, 3 on tablet */}
        <div
          ref={trackRef}
          onScroll={updateScrollButtons}
          className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-color:#b89552_transparent] [scrollbar-width:thin] sm:gap-5"
        >
          {visibleCards.map((card) => {
            const isCopied = copiedId === card.id;
            const isPngBusy = downloadingPngId === card.id;
            const isVideoBusy = recordingId === card.id;

            return (
              <article
                key={card.id}
                className="group flex w-[76%] shrink-0 snap-start flex-col overflow-hidden rounded-sm border border-[#DFB86B]/35 bg-[#072124] shadow-[0_18px_36px_-18px_rgba(4,20,22,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#DFB86B]/75 hover:shadow-[0_22px_42px_-18px_rgba(4,20,22,0.72)] sm:w-[46%] md:w-[31.2%] lg:w-[23.4%]"
              >
                <button
                  type="button"
                  onClick={() => setSharedCardId(card.id)}
                  title="Ver tarjeta en grande"
                  aria-label={`Ver tarjeta en grande: ${card.scriptTitle}`}
                  className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-[#093135] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DFB86B]"
                >
                  <img
                    src={card.image}
                    alt={`${card.scriptTitle} — ${card.body}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Subtle twinkling golden shimmer flecks over the stardust sweep */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[18%] h-[30%]">
                    {SPARKLES.slice(0, 7).map((s, i) => (
                      <span
                        key={i}
                        className="stage-sparkle-mote absolute rounded-full bg-[#FFF5CC] shadow-[0_0_8px_rgba(231,186,72,0.95)]"
                        style={{
                          left: `${Math.round(s.x * 100)}%`,
                          top: `${Math.round(s.y * 170)}%`,
                          width: `${i % 2 === 0 ? 3 : 2}px`,
                          height: `${i % 2 === 0 ? 3 : 2}px`,
                          animationDelay: `${s.phase * 0.5}s`,
                        }}
                      />
                    ))}
                  </div>
                </button>

                {/* Crisp Export Actions: PNG · Animated Video · Copy · WhatsApp */}
                <div className="flex items-center gap-1.5 border-t border-[#BAD4F5]/10 bg-[#071528] p-2.5">
                  <button
                    type="button"
                    disabled={isPngBusy || isVideoBusy}
                    onClick={() => void handleDownloadPng(card)}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-sm border border-[#DFB86B]/45 px-2 text-[11px] font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B] hover:text-[#061326] disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{isPngBusy ? '...' : 'PNG'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isVideoBusy || isPngBusy}
                    onClick={() => void handleDownloadVideo(card)}
                    title="Descargar tarjeta animada (5 segundos)"
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-sm bg-[#DFB86B] px-2 text-[11px] font-semibold text-[#061326] transition-colors hover:bg-[#E9C982] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                  >
                    <Film className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{isVideoBusy ? '...' : 'Animada'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy(card)}
                    title="Copiar mensaje"
                    aria-label={`Copiar mensaje: ${card.scriptTitle}`}
                    className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-sm border border-[#BAD4F5]/20 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#DFB86B]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {canShareImageFiles ? (
                    <button
                      type="button"
                      disabled={sharingId === card.id || isPngBusy || isVideoBusy}
                      onClick={() => void handleShareCardNative(card)}
                      title="Enviar tarjeta por WhatsApp"
                      aria-label={`Enviar tarjeta por WhatsApp: ${card.scriptTitle}`}
                      className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-sm border border-[#BAD4F5]/20 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(buildShareText(card))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir esta tarjeta por WhatsApp"
                      aria-label={`Compartir esta tarjeta por WhatsApp: ${card.scriptTitle}`}
                      className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-sm border border-[#BAD4F5]/20 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Focused enlarged card modal (when clicking any card or opening /tarjeta/<id>/) */}
      {sharedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shared-card-modal-title"
          onClick={closeSharedCardModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030A15]/88 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-[min(92vw,440px,calc((88vh-84px)*4/5))] flex-col overflow-hidden rounded-sm border border-[#DFB86B]/45 bg-[#071528] text-[#F2F5FA] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
          >
            <button
              type="button"
              onClick={closeSharedCardModal}
              aria-label="Cerrar vista de tarjeta"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F0D79F]/35 bg-[#061326]/75 text-[#F2F5FA] transition-colors hover:border-[#DFB86B] hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h3 id="shared-card-modal-title" className="sr-only">
              {sharedCard.scriptTitle}
            </h3>

            <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#093135]">
              <img
                src={sharedCard.image}
                alt={`${sharedCard.scriptTitle} — ${sharedCard.body}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="shrink-0 border-t border-[#BAD4F5]/14 bg-[#071528] p-3.5">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={downloadingPngId === sharedCard.id || recordingId === sharedCard.id}
                  onClick={() => void handleDownloadPng(sharedCard)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#DFB86B]/50 px-2.5 text-xs font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B] hover:text-[#061326] disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{downloadingPngId === sharedCard.id ? '...' : 'PNG'}</span>
                </button>

                <button
                  type="button"
                  disabled={recordingId === sharedCard.id || downloadingPngId === sharedCard.id}
                  onClick={() => void handleDownloadVideo(sharedCard)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm bg-[#DFB86B] px-2.5 text-xs font-semibold text-[#061326] transition-colors hover:bg-[#E9C982] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{recordingId === sharedCard.id ? '...' : 'Animada'}</span>
                </button>

                {canShareImageFiles ? (
                  <button
                    type="button"
                    disabled={sharingId === sharedCard.id}
                    onClick={() => void handleShareCardNative(sharedCard)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#BAD4F5]/25 px-2.5 text-xs font-medium text-[#D8E5F5] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Compartir</span>
                  </button>
                ) : (
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(buildShareText(sharedCard))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#BAD4F5]/25 px-2.5 text-xs font-medium text-[#D8E5F5] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Compartir</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
