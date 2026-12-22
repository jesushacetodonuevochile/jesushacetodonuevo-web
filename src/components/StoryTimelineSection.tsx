import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play } from 'lucide-react';
import { BIBLICAL_STORY_CHAPTERS, type NativityBox } from '../data/nativityBoxes';

interface StoryTimelineSectionProps {
  boxes: NativityBox[];
  activeBoxId: string | null;
  isPlaying: boolean;
  isVoiceoverPlaying: boolean;
  onTogglePlay: (box: NativityBox) => void;
  onOpenStage: (box: NativityBox) => void;
}

export function StoryTimelineSection({
  boxes,
  activeBoxId,
  isPlaying,
  isVoiceoverPlaying,
  onTogglePlay,
  onOpenStage,
}: StoryTimelineSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(true);

  const activeBox = boxes[selectedIndex] ?? boxes[0];
  const activeChapter =
    BIBLICAL_STORY_CHAPTERS[selectedIndex] ?? BIBLICAL_STORY_CHAPTERS[0];
  const isSelectedActive = activeBoxId === activeBox.id && (isPlaying || isVoiceoverPlaying);

  const handleSelectStep = (idx: number) => {
    if (idx === selectedIndex) {
      setIsExpanded((prev) => !prev);
    } else {
      setSelectedIndex(idx);
      setIsExpanded(true);
    }
  };

  const handleCycleStep = (delta: -1 | 1) => {
    const nextIdx = (selectedIndex + delta + boxes.length) % boxes.length;
    setSelectedIndex(nextIdx);
    setIsExpanded(true);
  };

  return (
    <section
      id="historia"
      className="relative z-10 border-t border-[#DFB86B]/20 bg-[#071426] py-20 text-[#F2F5FA] md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#DFB86B]">
              Cierre · Textos bíblicos y narración
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-tight text-[#F2F5FA] md:text-[44px]">
              Recorre la historia paso a paso
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#B6CAE2]">
            Haz clic en cualquier capítulo del 01 al 08 para desplegar su narración
            escrita, su texto bíblico y la melodía de su caja musical.
          </p>
        </div>

        {/* Horizontal connected numbered timeline strip (01 - 08) */}
        <div className="relative mt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-6 right-6 top-6 hidden h-[1px] bg-gradient-to-r from-[#DFB86B]/15 via-[#DFB86B]/45 to-[#DFB86B]/15 lg:block"
          />

          <div
            role="tablist"
            aria-label="Capítulos de la historia bíblica"
            className="flex gap-2 overflow-x-auto pb-3 lg:grid lg:grid-cols-8 lg:gap-3 lg:overflow-visible lg:pb-0"
          >
            {boxes.map((box, idx) => {
              const selected = isExpanded && idx === selectedIndex;
              return (
                <button
                  key={box.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectStep(idx)}
                  className="group relative flex min-w-[104px] shrink-0 flex-col items-center gap-2 rounded-sm px-2 py-1 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] lg:min-w-0"
                >
                  <span
                    className={`relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-all duration-200 ${
                      selected
                        ? 'scale-105 border-[#F5DC9F] bg-[#DFB86B] text-[#061326] shadow-[0_0_24px_rgba(223,184,107,0.45)]'
                        : 'border-[#DFB86B]/35 bg-[#091A32] text-[#E7D3A3] group-hover:border-[#DFB86B] group-hover:text-[#F5DC9F]'
                    }`}
                  >
                    {box.order}
                  </span>
                  <span
                    className={`text-xs leading-tight transition-colors ${
                      selected
                        ? 'font-semibold text-[#F5DC9F]'
                        : 'text-[#B6CAE2] group-hover:text-[#F2F5FA]'
                    }`}
                  >
                    {box.character}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expandable closing editorial panel displaying written narration + Bible verse */}
        {isExpanded && (
          <div className="mt-7 overflow-hidden rounded-sm border border-[#DFB86B]/28 bg-[#0A1D36] shadow-[0_26px_70px_-28px_rgba(0,0,0,0.9)]">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              {/* Left music-box preview + audio triggers */}
              <div className="flex flex-col justify-between border-b border-[#BAD4F5]/12 bg-[#08172B] p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenStage(activeBox)}
                    aria-label={`Ampliar caja musical ${activeBox.character}`}
                    className="group relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#DFB86B]/22 bg-[#061326] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <img
                      src={activeBox.image}
                      alt={activeBox.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#061326]/70 text-[#F2F5FA] opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#DFB86B]">
                        Melodía · {activeBox.melodyTitle}
                      </p>
                      <p className="text-xs text-[#9DB4D0]">
                        {activeBox.originNote} · {activeBox.durationLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onTogglePlay(activeBox)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-sm bg-[#DFB86B] px-4 py-2 text-xs font-semibold tracking-wide text-[#061326] transition-colors hover:bg-[#E9C982] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                  >
                    {isSelectedActive ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Pausar historia</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Dar cuerda y escuchar</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenStage(activeBox)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-sm border border-[#DFB86B]/45 px-3.5 py-2 text-xs font-medium text-[#F0D79F] transition-colors hover:bg-[#DFB86B]/16 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <span>Ver caja</span>
                  </button>
                </div>
              </div>

              {/* Right full written narration + highlighted Scripture */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#DFB86B]">
                    <span className="uppercase tracking-[0.16em]">
                      Capítulo {activeChapter.number} · {activeBox.character}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      className="text-xs text-[#9DB4D0] underline-offset-4 hover:text-[#F0D79F] hover:underline"
                    >
                      Ocultar lectura
                    </button>
                  </div>

                  <h3 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#F2F5FA]">
                    {activeChapter.title}
                  </h3>

                  <div className="mt-5 space-y-3.5 text-[15px] leading-[1.75] text-[#D2E0F2]">
                    {activeBox.narration.map((paragraph, i) => (
                      <p key={i} className={i === 0 ? 'editorial-drop-cap' : undefined}>
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  <figure className="mt-6 border-y border-[#DFB86B]/22 py-4">
                    <blockquote className="font-serif text-xl italic leading-relaxed text-[#F5DC9F]">
                      «{activeBox.verse}»
                    </blockquote>
                    <figcaption className="mt-1.5 text-xs tracking-wide text-[#B6CAE2]">
                      {activeBox.verseRef}
                    </figcaption>
                  </figure>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#BAD4F5]/12 pt-4">
                  <button
                    type="button"
                    onClick={() => handleCycleStep(-1)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#C2D4E8] transition-colors hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Capítulo anterior</span>
                  </button>

                  <span className="text-xs text-[#7F98B8] tabular-nums">
                    {activeChapter.number} / 08
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCycleStep(1)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#F0D79F] transition-colors hover:text-[#F5DC9F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                  >
                    <span>Siguiente capítulo</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
