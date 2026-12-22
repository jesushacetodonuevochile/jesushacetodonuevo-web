import { Maximize2, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { NativityBox } from '../data/nativityBoxes';

interface MiniPlayerBarProps {
  box: NativityBox | null;
  isPlaying: boolean;
  progress: number;
  isTourMode: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenStage: () => void;
  onClose: () => void;
}

export function MiniPlayerBar({
  box,
  isPlaying,
  progress,
  isTourMode,
  onTogglePlay,
  onPrev,
  onNext,
  onOpenStage,
  onClose,
}: MiniPlayerBarProps) {
  if (!box) return null;

  return (
    <aside
      aria-label="Reproductor de caja musical"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#BAD4F5]/18 bg-[#071120]/94 backdrop-blur-md"
    >
      {/* Thin brass progress line along top edge */}
      <div className="h-[2px] w-full bg-[#BAD4F5]/10">
        <div
          className="h-full bg-[#DFB86B] transition-all duration-300"
          style={{ width: `${Math.max(1, Math.round(progress * 100))}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3">
        <button
          type="button"
          onClick={onOpenStage}
          className="flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] rounded-sm"
        >
          <img
            src={box.image}
            alt={box.character}
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-full border border-[#DFB86B]/45 object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-serif text-lg leading-tight text-[#F2F5FA]">
              {box.character}
            </p>
            <p className="truncate text-xs text-[#9DB4D0]">
              {box.melodyTitle}
              {isTourMode ? ' · Recorrido continuo' : ''}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Melodía anterior"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#BFD2EA] transition-colors hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pausar melodía' : 'Reproducir melodía'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DFB86B] text-[#071120] transition-colors hover:bg-[#E9C982] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px] fill-current" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Siguiente melodía"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#BFD2EA] transition-colors hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenStage}
            aria-label="Expandir caja musical"
            className="hidden h-9 w-9 items-center justify-center rounded-sm text-[#9DB4D0] transition-colors hover:text-[#F2F5FA] sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Detener y cerrar reproductor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#9DB4D0] transition-colors hover:text-[#F2F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
