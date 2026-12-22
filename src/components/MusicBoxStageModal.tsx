import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  Music,
  Pause,
  Play,
  RotateCw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { NativityBox } from '../data/nativityBoxes';

interface MusicBoxStageModalProps {
  box: NativityBox | null;
  isPlaying: boolean;
  activeTine: number | null;
  progress: number;
  volume: number;
  isMuted: boolean;
  voiceoverUrl: string | null;
  isVoiceoverPlaying: boolean;
  onUploadVoiceover: (boxId: string, file: File) => void;
  onRemoveVoiceover: (boxId: string) => void;
  onToggleVoiceover: (box: NativityBox) => void;
  onClose: () => void;
  onTogglePlay: (box: NativityBox) => void;
  onWindKey: (box: NativityBox) => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
}

const COMB_TINES = Array.from({ length: 12 }, (_, idx) => idx);

export function MusicBoxStageModal({
  box,
  isPlaying,
  activeTine,
  progress,
  volume,
  isMuted,
  voiceoverUrl,
  isVoiceoverPlaying,
  onUploadVoiceover,
  onRemoveVoiceover,
  onToggleVoiceover,
  onClose,
  onTogglePlay,
  onWindKey,
  onPrev,
  onNext,
  onVolumeChange,
  onToggleMute,
}: MusicBoxStageModalProps) {
  const [windAngle, setWindAngle] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [box?.id]);

  useEffect(() => {
    if (!box) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target?.tagName !== 'BUTTON' && target?.tagName !== 'INPUT') {
          e.preventDefault();
          onTogglePlay(box);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [box, onClose, onPrev, onNext, onTogglePlay]);

  if (!box) return null;

  const handleWindClick = () => {
    setWindAngle((prev) => prev + 180);
    onWindKey(box);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadVoiceover(box.id, file);
    }
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B16]/84 p-4 backdrop-blur-md md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-[1080px] overflow-y-auto rounded-sm border border-[#BAD4F5]/20 bg-gradient-to-br from-[#0D203C] via-[#09162B] to-[#061326] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]">
        {/* Top bar inside modal */}
        <div className="flex items-center justify-between gap-4 border-b border-[#BAD4F5]/12 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#9DB4D0] tabular-nums">
            <span>Caja Musical {box.order} de 08</span>
            <span aria-hidden="true">·</span>
            <span>{box.toneName}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Caja musical anterior"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#BAD4F5]/16 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/50 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Siguiente caja musical"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#BAD4F5]/16 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/50 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista de caja musical"
              className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#BAD4F5]/16 text-[#BFD2EA] transition-colors hover:border-[#DFB86B]/50 hover:text-[#F2F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main 2-column sanctuary view */}
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          {/* Left: Music Box Visual & Brass Comb */}
          <div className="relative flex flex-col items-center justify-between border-b border-[#BAD4F5]/12 bg-[#071222]/75 p-6 md:col-span-6 md:border-b-0 md:border-r md:p-8">
            <div
              aria-hidden="true"
              className="candle-aura pointer-events-none absolute inset-0 opacity-70"
              style={{
                background: `radial-gradient(circle at 50% 42%, ${box.accentTint}, transparent 62%)`,
              }}
            />

            <div className="relative my-2 flex w-full max-w-[440px] items-center justify-center">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-2 rounded-sm border transition-colors duration-500 ${
                  isPlaying || isVoiceoverPlaying
                    ? 'border-[#DFB86B]/55 shadow-[0_0_32px_rgba(223,184,107,0.22)]'
                    : 'border-[#BAD4F5]/18'
                }`}
              />
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#DFB86B]/40 bg-[#071120] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.9)]">
                {imgFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B1C34] p-6 text-center">
                    <Music className="mb-2 h-10 w-10 text-[#DFB86B]/75" aria-hidden="true" />
                    <span className="font-serif text-xl text-[#F2F5FA]">{box.character}</span>
                  </div>
                ) : (
                  <img
                    src={box.image}
                    alt={box.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className={`h-full w-full object-cover transition-transform duration-1000 ${
                      isPlaying || isVoiceoverPlaying ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  />
                )}
              </div>
            </div>

            {/* Live Brass Comb Visualization */}
            <div className="relative mt-6 w-full max-w-[440px]">
              <div className="mb-2 flex items-center justify-between text-[12px] text-[#9DB4D0]">
                <span>Peine musical</span>
                <span className="tabular-nums">{Math.round(progress * 100)}%</span>
              </div>
              <div className="flex h-11 items-end justify-between gap-1.5 border-b border-[#DFB86B]/35 px-2 pb-1">
                {COMB_TINES.map((tineIdx) => {
                  const isStruck = isPlaying && activeTine === tineIdx;
                  const heightPercent = 44 + ((11 - tineIdx) / 11) * 52;
                  return (
                    <div
                      key={tineIdx}
                      aria-hidden="true"
                      className={`w-full rounded-t-[1px] transition-colors duration-150 ${
                        isStruck
                          ? 'tine-active bg-[#F0D79F] shadow-[0_0_12px_rgba(223,184,107,0.8)]'
                          : 'bg-[#DFB86B]/38'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  );
                })}
              </div>

              {/* Voiceover Audio Loader for testing user's AI narration */}
              <div className="mt-6 border-t border-[#BAD4F5]/12 pt-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {voiceoverUrl ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleVoiceover(box)}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[#DFB86B]/55 bg-[#DFB86B]/18 px-3.5 py-2 text-xs font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                      >
                        {isVoiceoverPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>Pausar locución</span>
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Escuchar locución</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-2 text-xs text-[#9DB4D0] hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                        >
                          <span>Cambiar audio</span>
                        </button>
                        {voiceoverUrl.startsWith('blob:') && (
                          <button
                            type="button"
                            onClick={() => onRemoveVoiceover(box.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-2 text-xs text-[#9DB4D0] hover:text-[#F2F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Original</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[#BAD4F5]/22 px-3.5 py-2 text-xs font-medium text-[#C7D7EB] transition-colors hover:border-[#DFB86B]/55 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                    >
                      <Mic className="h-3.5 w-3.5 text-[#DFB86B]" aria-hidden="true" />
                      <span>Cargar locución (MP3/WAV)</span>
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-[#7F98B8]">
                  Al escuchar la narración, la melodía de la caja musical baja suavemente de
                  volumen para acompañarla de fondo.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Controls, Full Narration Script & Verse */}
          <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
            <div>
              <p className="text-xs tracking-wide text-[#DFB86B]">{box.shortSubtitle}</p>
              <h2
                id="stage-modal-title"
                className="mt-2 font-serif text-4xl font-medium leading-tight text-[#F2F5FA]"
              >
                {box.character}
              </h2>
              <p className="mt-1.5 text-sm text-[#BFD2EA]">
                {box.melodyTitle}
                <span className="mx-2 text-[#9DB4D0]/60" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#9DB4D0]">{box.originNote}</span>
              </p>

              {/* Playback & Winding Controls */}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-[#BAD4F5]/12 py-4">
                <button
                  type="button"
                  onClick={() => onTogglePlay(box)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#DFB86B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#061326] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E9C982] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Pausar melodía</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Escuchar melodía</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleWindClick}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#BAD4F5]/25 px-4 py-2.5 text-xs font-medium text-[#F2F5FA] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/60 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <RotateCw
                    className="h-3.5 w-3.5 text-[#DFB86B] transition-transform duration-500 ease-out"
                    style={{ transform: `rotate(${windAngle}deg)` }}
                    aria-hidden="true"
                  />
                  <span>Dar cuerda</span>
                </button>

                <div className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#BFD2EA] transition-colors hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    aria-label="Volumen de la caja musical"
                    className="custom-range w-20"
                  />
                </div>
              </div>

              {/* Exact User Narration Script */}
              <div className="mt-5">
                <p className="text-xs font-medium text-[#9DB4D0]">Relato de esta caja</p>
                <div className="mt-2.5 space-y-3 text-[15px] leading-[1.72] text-[#D7E3F2]">
                  {box.narration.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Biblical Verse */}
              <blockquote className="mt-6 border-t border-[#BAD4F5]/12 pt-5">
                <p className="font-serif text-[21px] italic leading-relaxed text-[#F2F5FA]">
                  «{box.verse}»
                </p>
                <footer className="mt-1.5 text-xs text-[#DFB86B]">{box.verseRef}</footer>
              </blockquote>
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-[#BAD4F5]/12 pt-4 text-xs">
              <div>
                <dt className="text-[#9DB4D0]">Frase de cierre</dt>
                <dd className="mt-0.5 text-[#E7EDF7]">{box.engraving}</dd>
              </div>
              <div>
                <dt className="text-[#9DB4D0]">Melodía</dt>
                <dd className="mt-0.5 text-[#E7EDF7] tabular-nums">
                  {box.melodyTitle} · {box.durationLabel}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
