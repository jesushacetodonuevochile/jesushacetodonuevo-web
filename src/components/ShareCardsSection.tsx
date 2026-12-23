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

/** Shared high-resolution 9:16 card painter used for BOTH static PNG and animated 5-second video */
function drawCardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  card: ShareCardItem,
  bgImg: HTMLImageElement | null,
  emblemImg: HTMLImageElement | null,
  tSec: number,
  animated: boolean
) {
  ctx.clearRect(0, 0, width, height);

  // Subtle slow Ken Burns zoom during animation
  const progress = animated ? Math.min(1, tSec / 6) : 1;
  const zoom = animated ? 1 + Math.sin(progress * Math.PI * 0.5) * 0.045 : 1;

  if (bgImg) {
    ctx.save();
    ctx.translate(width / 2, height * 0.58);
    ctx.scale(zoom, zoom);
    ctx.drawImage(bgImg, -width / 2, -height * 0.58, width, height);
    ctx.restore();
  } else {
    const fallback = ctx.createLinearGradient(0, 0, 0, height);
    fallback.addColorStop(0, '#FBF3E4');
    fallback.addColorStop(1, '#F1DEC0');
    ctx.fillStyle = fallback;
    ctx.fillRect(0, 0, width, height);
  }

  // Gentle sunlit cream glow veil at the top so typography pops cleanly over soft gold & pastels
  const topVeil = ctx.createLinearGradient(0, 0, 0, height * 0.44);
  topVeil.addColorStop(0, 'rgba(255, 250, 240, 0.42)');
  topVeil.addColorStop(0.65, 'rgba(255, 250, 240, 0.14)');
  topVeil.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.fillStyle = topVeil;
  ctx.fillRect(0, 0, width, height * 0.44);

  // Twinkling warm golden sparkles across the bright upper backdrop
  for (const s of SPARKLES) {
    const twinkle = animated
      ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + s.phase))
      : 0.72;
    const sx = s.x * width;
    const sy = s.y * height - (animated ? progress * 24 : 0) + (animated ? Math.sin(tSec + s.phase) * 5 : 0);
    ctx.save();
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#FFFDF6';
    ctx.shadowColor = '#DFB86B';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r * (width / 720), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Official circular golden Seventh-day Adventist emblem in the top-right corner
  if (emblemImg) {
    const size = Math.round(width * 0.115);
    const pad = Math.round(width * 0.055);
    ctx.save();
    ctx.shadowColor = 'rgba(12, 33, 66, 0.24)';
    ctx.shadowBlur = 16;
    ctx.drawImage(emblemImg, width - size - pad, pad, size, size);
    ctx.restore();
  }

  // Subtle fade-and-rise animation on the text when recording the short video
  const titleAlpha = animated ? Math.min(1, Math.max(0, (tSec - 0.15) / 0.85)) : 1;
  const titleRise = animated ? (1 - titleAlpha) * 26 : 0;
  const bodyAlpha = animated ? Math.min(1, Math.max(0, (tSec - 0.55) / 0.9)) : 1;
  const bodyRise = animated ? (1 - bodyAlpha) * 22 : 0;

  const scale = width / 1080;

  // Flowing burnished gold-bronze calligraphic headline (Great Vibes)
  ctx.save();
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7C5010';
  ctx.shadowColor = 'rgba(255, 251, 244, 0.92)';
  ctx.shadowBlur = 12 * scale;
  const scriptSize = Math.round(98 * scale);
  ctx.font = `400 ${scriptSize}px "Great Vibes", "Cormorant Garamond", cursive`;
  const titleLines = wrapLines(ctx, card.scriptTitle, width - Math.round(130 * scale));
  let ty = Math.round(285 * scale + titleRise * scale);
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, ty);
    ty += Math.round(104 * scale);
  }
  ctx.restore();

  // Thin ornamental warm gold divider hairline
  ctx.save();
  ctx.globalAlpha = bodyAlpha * 0.78;
  ctx.strokeStyle = '#B5842C';
  ctx.lineWidth = Math.max(1.5, 2.2 * scale);
  const divY = ty - Math.round(52 * scale) + Math.round(bodyRise * scale);
  ctx.beginPath();
  ctx.moveTo(width / 2 - Math.round(90 * scale), divY);
  ctx.lineTo(width / 2 + Math.round(90 * scale), divY);
  ctx.stroke();
  ctx.restore();

  // Crisp royal navy editorial serif body message (Cormorant Garamond)
  ctx.save();
  ctx.globalAlpha = bodyAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0C2142';
  ctx.shadowColor = 'rgba(255, 251, 244, 0.9)';
  ctx.shadowBlur = 10 * scale;
  const bodySize = Math.round(44 * scale);
  ctx.font = `600 italic ${bodySize}px "Cormorant Garamond", Georgia, serif`;
  const bodyLines = wrapLines(ctx, card.body, width - Math.round(170 * scale));
  let by = divY + Math.round(62 * scale);
  for (const line of bodyLines) {
    ctx.fillText(line, width / 2, by);
    by += Math.round(58 * scale);
  }
  ctx.restore();

  // Luminous soft ivory bottom mist and crisp navy site signature
  const bottomVeil = ctx.createLinearGradient(0, height - Math.round(140 * scale), 0, height);
  bottomVeil.addColorStop(0, 'rgba(255, 249, 239, 0)');
  bottomVeil.addColorStop(0.55, 'rgba(255, 249, 239, 0.58)');
  bottomVeil.addColorStop(1, 'rgba(255, 249, 239, 0.88)');
  ctx.fillStyle = bottomVeil;
  ctx.fillRect(0, height - Math.round(140 * scale), width, Math.round(140 * scale));

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0C2142';
  ctx.shadowColor = 'rgba(255, 251, 244, 0.85)';
  ctx.shadowBlur = 6 * scale;
  ctx.font = `600 ${Math.round(28 * scale)}px "Manrope", sans-serif`;
  ctx.fillText('jesushacetodonuevo.cl', width / 2, height - Math.round(48 * scale));
  ctx.restore();
}

async function renderCardPngBlob(card: ShareCardItem): Promise<Blob | null> {
  if (document.fonts) await document.fonts.ready;
  const [bgImg, emblemImg] = await Promise.all([
    loadImage(card.image),
    loadImage(GOLDEN_EMBLEM_IMAGE),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawCardFrame(ctx, 1080, 1920, card, bgImg, emblemImg, 5, false);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

async function renderCardVideoBlob(
  card: ShareCardItem
): Promise<{ blob: Blob; ext: string } | null> {
  if (typeof MediaRecorder === 'undefined') return null;
  if (document.fonts) await document.fonts.ready;
  const [bgImg, emblemImg] = await Promise.all([
    loadImage(card.image),
    loadImage(GOLDEN_EMBLEM_IMAGE),
  ]);

  const width = 720;
  const height = 1280;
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
      drawCardFrame(ctx, width, height, card, bgImg, emblemImg, elapsedSec, true);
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
                className="group flex w-[76%] shrink-0 snap-start flex-col overflow-hidden rounded-sm border border-[#C9A66B]/55 bg-[#FBF4E8] shadow-[0_16px_34px_-18px_rgba(88,60,24,0.34)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B5842C] hover:shadow-[0_22px_42px_-18px_rgba(88,60,24,0.45)] sm:w-[46%] md:w-[31.2%] lg:w-[23.4%]"
              >
                <button
                  type="button"
                  onClick={() => setSharedCardId(card.id)}
                  title="Ver tarjeta en grande"
                  aria-label={`Ver tarjeta en grande: ${card.scriptTitle}`}
                  className="relative aspect-[9/16] w-full cursor-zoom-in overflow-hidden bg-[#FBF3E4] text-left [container-type:inline-size] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C5010]"
                >
                  <img
                    src={card.image}
                    alt={`${card.scriptTitle} ${card.body}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Soft sunlit cream glow veil matching PNG export */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#FFFAF0]/42 via-[#FFFAF0]/14 to-transparent"
                  />

                  {/* Subtle twinkling golden star flecks in the bright sky */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[40%]">
                    {SPARKLES.slice(0, 6).map((s, i) => (
                      <span
                        key={i}
                        className="stage-sparkle-mote absolute rounded-full bg-[#FFFDF6] shadow-[0_0_8px_rgba(223,184,107,0.95)]"
                        style={{
                          left: `${Math.round(s.x * 100)}%`,
                          top: `${Math.round(s.y * 165)}%`,
                          width: `${i % 2 === 0 ? 3 : 2}px`,
                          height: `${i % 2 === 0 ? 3 : 2}px`,
                          animationDelay: `${s.phase * 0.5}s`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Official circular golden Seventh-day Adventist emblem (top-right corner) */}
                  <img
                    src={GOLDEN_EMBLEM_IMAGE}
                    alt="Emblema Iglesia Adventista del Séptimo Día"
                    className="pointer-events-none absolute right-[5.5cqw] top-[5.5cqw] h-[11.5cqw] w-[11.5cqw] object-contain drop-shadow-[0_2px_10px_rgba(12,33,66,0.22)]"
                  />

                  {/* Proportional two-tier typography anchored cleanly inside the upper light sky */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-[6cqw] pt-[18.5cqw] text-center">
                    <p
                      className="text-[8.8cqw] leading-[1.06] text-[#7C5010] drop-shadow-[0_1px_10px_rgba(255,251,244,0.95)]"
                      style={{ fontFamily: 'var(--font-script)' }}
                    >
                      {card.scriptTitle}
                    </p>
                    <span className="mt-[2.2cqw] h-[1px] w-[16.5cqw] bg-[#B5842C]/80" />
                    <p className="mt-[2.4cqw] max-w-[84cqw] font-serif text-[4cqw] font-semibold italic leading-[1.32] text-[#0C2142] drop-shadow-[0_1px_8px_rgba(255,251,244,0.92)]">
                      {card.body}
                    </p>
                  </div>

                  {/* Soft bottom ivory veil & crisp navy site signature matching exported PNG */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%] bg-gradient-to-t from-[#FFF9EF]/88 via-[#FFF9EF]/45 to-transparent"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-[2.8cqw] text-center text-[2.6cqw] font-semibold tracking-wide text-[#0C2142]/90">
                    jesushacetodonuevo.cl
                  </span>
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
            className="relative flex w-[min(90vw,340px,calc((88vh-84px)*9/16))] flex-col overflow-hidden rounded-sm border border-[#DFB86B]/45 bg-[#071528] text-[#F2F5FA] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
          >
            <button
              type="button"
              onClick={closeSharedCardModal}
              aria-label="Cerrar vista de tarjeta"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F0D79F]/35 bg-[#061326]/75 text-[#F2F5FA] transition-colors hover:border-[#DFB86B] hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative aspect-[9/16] w-full shrink-0 overflow-hidden bg-[#FBF3E4] [container-type:inline-size]">
              <img
                src={sharedCard.image}
                alt={`${sharedCard.scriptTitle} ${sharedCard.body}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#FFFAF0]/42 via-[#FFFAF0]/14 to-transparent"
              />
              <img
                src={GOLDEN_EMBLEM_IMAGE}
                alt="Emblema Iglesia Adventista del Séptimo Día"
                className="pointer-events-none absolute left-[5.5cqw] top-[5.5cqw] h-[11.5cqw] w-[11.5cqw] object-contain drop-shadow-[0_2px_10px_rgba(12,33,66,0.22)]"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-[6cqw] pt-[18.5cqw] text-center">
                <h3
                  id="shared-card-modal-title"
                  className="text-[8.8cqw] leading-[1.06] text-[#7C5010] drop-shadow-[0_1px_10px_rgba(255,251,244,0.95)]"
                  style={{ fontFamily: 'var(--font-script)' }}
                >
                  {sharedCard.scriptTitle}
                </h3>
                <span className="mt-[2.2cqw] h-[1px] w-[16.5cqw] bg-[#B5842C]/80" />
                <p className="mt-[2.4cqw] max-w-[84cqw] font-serif text-[4cqw] font-semibold italic leading-[1.32] text-[#0C2142] drop-shadow-[0_1px_8px_rgba(255,251,244,0.92)]">
                  {sharedCard.body}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%] bg-gradient-to-t from-[#FFF9EF]/88 via-[#FFF9EF]/45 to-transparent"
              />
              <span className="pointer-events-none absolute inset-x-0 bottom-[2.8cqw] text-center text-[2.6cqw] font-semibold tracking-wide text-[#0C2142]/90">
                jesushacetodonuevo.cl
              </span>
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
