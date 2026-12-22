import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { STAGE_BACKDROP_IMAGE, type NativityBox } from '../data/nativityBoxes';

interface RotatingStoryStageProps {
  boxes: NativityBox[];
  focusedIndex: number;
  onFocusChange: (index: number, autoPlay?: boolean) => void;
  activeBoxId: string | null;
  isPlaying: boolean;
  isVoiceoverPlaying: boolean;
  progress: number;
  onTogglePlay: (box: NativityBox) => void;
  onOpenStage: (box: NativityBox) => void;
  hideTopBanner?: boolean;
}

type FinalePhase = 'idle' | 'fading' | 'converging' | 'revealed';

const SPARKLE_MOTES = [
  { left: '22%', bottom: '28%', delay: '0s', size: 4 },
  { left: '36%', bottom: '40%', delay: '1.1s', size: 3 },
  { left: '50%', bottom: '22%', delay: '0.5s', size: 5 },
  { left: '64%', bottom: '36%', delay: '1.8s', size: 3 },
  { left: '78%', bottom: '26%', delay: '2.5s', size: 4 },
  { left: '46%', bottom: '48%', delay: '3.1s', size: 3 },
];

/** Compute shortest signed circular delta for smooth turntable rotation */
function shortestDelta(fromMod: number, toMod: number, count: number): number {
  let d = toMod - fromMod;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

export function RotatingStoryStage({
  boxes,
  focusedIndex,
  onFocusChange,
  activeBoxId,
  isPlaying,
  isVoiceoverPlaying,
  progress,
  onTogglePlay,
  onOpenStage,
  hideTopBanner = false,
}: RotatingStoryStageProps) {
  const storyCount = boxes.length - 1; // 7 orbiting chapters (0..6)
  const finaleIndex = boxes.length - 1; // 7 (El Pesebre Completo)
  const isFinale = focusedIndex === finaleIndex;
  const focusedBox = boxes[focusedIndex] ?? boxes[0];
  const isFocusedActive = activeBoxId === focusedBox.id && (isPlaying || isVoiceoverPlaying);

  // Continuous turntable step so clicking Next/Prev always rotates smoothly around the table
  const [orbitStep, setOrbitStep] = useState(isFinale ? 0 : focusedIndex);
  const [finalePhase, setFinalePhase] = useState<FinalePhase>(isFinale ? 'revealed' : 'idle');
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });
  const touchStartXRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Keep continuous orbit angle synchronized if parent jumps directly (e.g. clicking a story chapter or tour auto-advance)
  useEffect(() => {
    if (isFinale) return;
    setOrbitStep((prev) => {
      const currentMod = ((prev % storyCount) + storyCount) % storyCount;
      const delta = shortestDelta(currentMod, focusedIndex, storyCount);
      return prev + delta;
    });
  }, [focusedIndex, isFinale, storyCount]);

  const triggerFinaleTransition = useCallback(() => {
    clearTimers();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setFinalePhase('revealed');
      return;
    }
    setFinalePhase('fading');
    timersRef.current.push(
      window.setTimeout(() => setFinalePhase('converging'), 650),
      window.setTimeout(() => setFinalePhase('revealed'), 1450)
    );
  }, [clearTimers]);

  useEffect(() => {
    if (isFinale) {
      triggerFinaleTransition();
    } else {
      clearTimers();
      setFinalePhase('idle');
    }
    return () => clearTimers();
  }, [isFinale, triggerFinaleTransition, clearTimers]);

  const rotateBy = useCallback(
    (stepDelta: -1 | 1) => {
      if (isFinale) {
        const target = stepDelta === 1 ? 0 : storyCount - 1;
        setOrbitStep(target);
        onFocusChange(target);
        return;
      }
      const nextRaw = focusedIndex + stepDelta;
      if (nextRaw >= storyCount) {
        // From Chapter 7 (Los Sabios) advance straight into El Gran Encuentro!
        onFocusChange(finaleIndex);
        return;
      }
      if (nextRaw < 0) {
        // From Chapter 1 stepping back reveals El Gran Encuentro
        onFocusChange(finaleIndex);
        return;
      }
      setOrbitStep((prev) => prev + stepDelta);
      onFocusChange(nextRaw);
    },
    [finaleIndex, focusedIndex, isFinale, onFocusChange, storyCount]
  );

  const handleGoToIndex = useCallback(
    (targetIndex: number, autoPlay = false) => {
      if (targetIndex === focusedIndex) {
        if (autoPlay && boxes[targetIndex]) {
          onTogglePlay(boxes[targetIndex]);
        }
        return;
      }
      onFocusChange(targetIndex, autoPlay);
    },
    [boxes, focusedIndex, onFocusChange, onTogglePlay]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      rotateBy(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      rotateBy(1);
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      rotateBy(delta > 0 ? -1 : 1);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setPointerShift({ x: nx, y: ny });
  };

  const stageLabel = isFinale
    ? 'El Gran Encuentro · Final'
    : `Capítulo ${focusedIndex + 1} de ${storyCount}`;

  const storyBoxes = boxes.slice(0, storyCount);
  const finaleBox = boxes[finaleIndex];
  const showConvergenceOrbs =
    isFinale && (finalePhase === 'fading' || finalePhase === 'converging');

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Mesa giratoria interactiva de cajas musicales"
      className="relative overflow-hidden rounded-sm border border-[#DFB86B]/28 bg-[#061121] shadow-[0_32px_95px_-28px_rgba(0,0,0,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
    >
      {/* THE SINGLE PERMANENT ENCHANTED STAGE (fixed starry Bethlehem backdrop + revolving wooden table) */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setPointerShift({ x: 0, y: 0 })}
        className={`relative w-full select-none overflow-hidden ${
          hideTopBanner
            ? 'h-[360px] sm:h-[425px] md:h-[460px] lg:h-[490px]'
            : 'aspect-[16/10] min-h-[380px] sm:aspect-[16/9] md:min-h-[500px] lg:min-h-[540px]'
        }`}
      >
        {/* Fixed background sky with subtle parallax depth */}
        <img
          src={STAGE_BACKDROP_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-[-2.5%] h-[105%] w-[105%] max-w-none object-cover object-bottom transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${-pointerShift.x * 14}px, ${-pointerShift.y * 8}px, 0)`,
          }}
        />

        {/* Soft top atmospheric gradient so copy sits cleanly over the stars */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-[#061121]/72 via-[#061121]/22 to-transparent ${
            hideTopBanner ? 'h-16' : 'h-28'
          }`}
        />

        {/* Subtle warm spotlight cone illuminating whichever music box is at the front */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[85%] w-[56%] -translate-x-1/2 transition-opacity duration-700"
          style={{
            background: isFinale
              ? 'radial-gradient(ellipse 52% 88% at 50% 8%, rgba(248,226,168,0.34), rgba(223,184,107,0.10) 56%, transparent 80%)'
              : 'radial-gradient(ellipse 46% 78% at 50% 24%, rgba(248,226,168,0.20), rgba(145,190,242,0.06) 55%, transparent 80%)',
            opacity: isFocusedActive || isFinale ? 1 : 0.7,
          }}
        />

        {/* Top discreet caption floating over the starry sky */}
        {!hideTopBanner && (
          <div className="pointer-events-none relative z-40 flex flex-col items-center px-4 pt-5 text-center sm:pt-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#F0D79F]">
              {isFinale ? 'Clímax · Las siete historias reunidas' : 'Mesa giratoria de la Navidad'}
            </p>
            <p className="mt-1 font-serif text-lg italic text-[#F2F5FA]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-xl">
              {isFinale
                ? 'Jesús hace todo nuevo'
                : 'Todas las cajas descansan juntas bajo el cielo de Belén'}
            </p>
          </div>
        )}

        {/* Shared Revolving Wooden Turntable Rim etched gently onto the table floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-1/2 h-[31%] w-[92%] max-w-[1040px] -translate-x-1/2 sm:bottom-[5%] sm:h-[30%]"
        >
          <div className="h-full w-full rounded-[100%] border border-[#DFB86B]/34 bg-gradient-to-b from-[#1A3963]/36 via-[#0C203B]/58 to-[#061224]/78 shadow-[0_18px_50px_-10px_rgba(0,0,0,0.92),inset_0_2px_28px_rgba(248,226,168,0.12)]" />
          <div
            className="absolute inset-[7px] rounded-[100%] border border-[#F0D79F]/16 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 62%, rgba(223,184,107,0.14), transparent 72%)',
            }}
          />
          {/* Subtle brass tick markings around the turntable rim that rotate as you turn! */}
          <div
            className="absolute inset-0 transition-transform duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `rotate(${(-orbitStep * 360) / storyCount}deg)`,
              background:
                'repeating-conic-gradient(from 0deg, rgba(240,215,159,0.24) 0deg 1.5deg, transparent 1.5deg 51.43deg)',
              WebkitMaskImage:
                'radial-gradient(closest-side, transparent 88%, black 91%, black 99%, transparent 100%)',
              maskImage:
                'radial-gradient(closest-side, transparent 88%, black 91%, black 99%, transparent 100%)',
            }}
          />
        </div>

        {/* Radiant Bethlehem Star hovering cleanly above El Gran Encuentro */}
        {isFinale && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 z-50 transition-all duration-700 ${
              hideTopBanner ? 'top-[12%]' : 'top-[22%]'
            } ${finalePhase === 'idle' ? 'opacity-0' : 'opacity-100'}`}
          >
            <div className="stage-star-beacon relative flex items-center justify-center">
              <div className="h-24 w-24 rounded-full bg-[#F5D78A]/35 blur-2xl" />
              <svg
                viewBox="0 0 64 64"
                className="absolute h-12 w-12 text-[#F8E2A8] drop-shadow-[0_0_24px_rgba(248,226,168,0.95)] sm:h-14 sm:w-14"
                fill="currentColor"
              >
                <path d="M32 2 L37.5 24 L59 32 L37.5 40 L32 62 L26.5 40 L5 32 L26.5 24 Z" />
              </svg>
            </div>
          </div>
        )}

        {/* 7 ORBITING BACKGROUND-FREE CLAY MUSIC BOXES sitting directly on the shared turntable */}
        {storyBoxes.map((box, index) => {
          const theta = ((index - orbitStep) * (2 * Math.PI)) / storyCount;
          const sinT = Math.sin(theta);
          const cosT = Math.cos(theta); // 1 = front center, -1 = farthest back
          const depth01 = (cosT + 1) / 2; // 0 (back) .. 1 (front)

          const xPct = 50 + sinT * 37.5;
          // Lowest point on table ellipse is front center (bottom: 6%); back climbs to 27%
          const bottomPct = 6 + (1 - depth01) * 21;
          const scale = 0.34 + Math.pow(depth01, 1.18) * 0.66;
          const zIndex = Math.round(10 + depth01 * 50);

          const isFront = !isFinale && index === focusedIndex;
          const brightness = 0.56 + depth01 * 0.48;
          const blurPx = depth01 > 0.78 ? 0 : (0.78 - depth01) * 2.1;

          // During El Gran Encuentro, the 7 boxes gently shrink and dissolve into the golden orbs
          const boxOpacity = isFinale ? 0 : 0.72 + depth01 * 0.28;
          const finaleScale = isFinale ? scale * 0.72 : scale;

          return (
            <div
              key={box.id}
              style={{
                left: `${xPct}%`,
                bottom: `${bottomPct}%`,
                zIndex,
                opacity: boxOpacity,
                transform: `translateX(-50%) scale(${finaleScale})`,
                transformOrigin: 'bottom center',
                filter: `brightness(${brightness.toFixed(2)}) blur(${blurPx.toFixed(2)}px)`,
                pointerEvents: isFinale ? 'none' : 'auto',
              }}
              className="absolute w-[38%] max-w-[300px] min-w-[155px] transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[32%] lg:w-[27%]"
            >
              {/* Soft elliptical contact shadow resting on the wooden table under each box */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[3%] left-1/2 h-[12%] w-[78%] -translate-x-1/2 rounded-[100%] bg-black/65 blur-md"
              />

              {/* Warm lantern aura behind the front-center music box */}
              {isFront && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 top-[34%] h-[68%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-700 ${
                    isFocusedActive ? 'opacity-90' : 'opacity-45'
                  }`}
                  style={{ background: box.accentTint }}
                />
              )}

              <button
                type="button"
                onClick={() => {
                  if (isFront) {
                    onTogglePlay(box);
                  } else {
                    handleGoToIndex(index, true);
                  }
                }}
                aria-label={
                  isFront
                    ? isFocusedActive
                      ? `Pausar historia de ${box.character}`
                      : `Escuchar música y narración de ${box.character}`
                    : `Girar hacia ${box.character} y escuchar su historia`
                }
                className={`group relative block w-full origin-bottom focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] focus-visible:rounded-lg ${
                  isFront && isFocusedActive ? 'gentle-float' : ''
                }`}
              >
                <img
                  src={box.cutoutImage}
                  alt={box.imageAlt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={`block h-auto w-full object-contain transition-transform duration-500 ${
                    isFront
                      ? 'drop-shadow-[0_18px_28px_rgba(0,0,0,0.68)] group-hover:scale-[1.03]'
                      : 'drop-shadow-[0_10px_18px_rgba(0,0,0,0.62)] hover:brightness-115'
                  }`}
                />

                {/* Rising golden stardust motes around the front-center box while playing */}
                {isFront && isFocusedActive && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {SPARKLE_MOTES.map((mote, i) => (
                      <span
                        key={i}
                        className="stage-sparkle-mote absolute rounded-full bg-[#F8E2A8] shadow-[0_0_10px_rgba(248,226,168,0.95)]"
                        style={{
                          left: mote.left,
                          bottom: mote.bottom,
                          width: `${mote.size}px`,
                          height: `${mote.size}px`,
                          animationDelay: mote.delay,
                        }}
                      />
                    ))}
                  </div>
                )}
              </button>
            </div>
          );
        })}

        {/* 7 Luminous Convergence Orbs dancing along the exact same elliptical turntable arc */}
        {showConvergenceOrbs && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-50">
            {storyBoxes.map((box, index) => {
              const theta = ((index - orbitStep) * (2 * Math.PI)) / storyCount;
              const sinT = Math.sin(theta);
              const cosT = Math.cos(theta);
              const depth01 = (cosT + 1) / 2;
              const startX = 50 + sinT * 37.5;
              const startBottom = 18 + (1 - depth01) * 18;
              const converging = finalePhase === 'converging';

              return (
                <div
                  key={box.id}
                  className="stage-orb-pulse absolute flex items-center justify-center transition-all duration-700 ease-in-out"
                  style={{
                    left: converging ? '50%' : `${startX}%`,
                    bottom: converging ? '34%' : `${startBottom}%`,
                    transitionDelay: `${index * 45}ms`,
                  }}
                >
                  <span className="block h-5 w-5 rounded-full bg-[#F8E2A8] shadow-[0_0_24px_10px_rgba(223,184,107,0.78)]" />
                  <span className="absolute h-10 w-10 rounded-full border border-[#F0D79F]/45" />
                </div>
              );
            })}
          </div>
        )}

        {/* GRAND FINALE: Background-free El Pesebre Completo cutout emerging beneath the Bethlehem Star */}
        {isFinale && finaleBox && (
          <div
            style={{
              opacity: finalePhase === 'revealed' ? 1 : 0,
              transform:
                finalePhase === 'revealed'
                  ? 'translateX(-50%) scale(1)'
                  : 'translateX(-50%) scale(0.76) translateY(18px)',
              transformOrigin: 'bottom center',
            }}
            className="absolute bottom-[6%] left-1/2 z-40 w-[52%] max-w-[360px] min-w-[205px] transition-all duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-[40%] lg:w-[34%]"
          >
            {/* Soft contact shadow + golden floor glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[3%] left-1/2 h-[12%] w-[86%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-md"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[34%] h-[78%] w-[108%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5D78A]/28 blur-3xl"
            />

            <button
              type="button"
              onClick={() => onTogglePlay(finaleBox)}
              aria-label={
                isFocusedActive
                  ? 'Pausar cierre de El Pesebre Completo'
                  : 'Escuchar música y narración de El Pesebre Completo'
              }
              className={`group relative block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] focus-visible:rounded-lg ${
                isFocusedActive ? 'gentle-float' : ''
              }`}
            >
              <img
                src={finaleBox.cutoutImage}
                alt={finaleBox.imageAlt}
                draggable={false}
                referrerPolicy="no-referrer"
                className="block h-auto w-full object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.72)] transition-transform duration-500 group-hover:scale-[1.03]"
              />

              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {SPARKLE_MOTES.map((mote, i) => (
                  <span
                    key={i}
                    className="stage-sparkle-mote absolute rounded-full bg-[#F8E2A8] shadow-[0_0_12px_rgba(248,226,168,0.95)]"
                    style={{
                      left: mote.left,
                      bottom: mote.bottom,
                      width: `${mote.size}px`,
                      height: `${mote.size}px`,
                      animationDelay: mote.delay,
                    }}
                  />
                ))}
              </div>
            </button>
          </div>
        )}

        {/* Quiet Floating Left/Right Side Chevrons on the Stage Edges */}
        <button
          type="button"
          onClick={() => rotateBy(-1)}
          aria-label="Girar hacia la caja anterior"
          className="absolute left-3 top-1/2 z-50 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0D79F]/35 bg-[#061326]/65 text-[#F2F5FA] backdrop-blur-sm transition-colors hover:border-[#DFB86B] hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => rotateBy(1)}
          aria-label="Girar hacia la siguiente caja"
          className="absolute right-3 top-1/2 z-50 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0D79F]/35 bg-[#061326]/65 text-[#F2F5FA] backdrop-blur-sm transition-colors hover:border-[#DFB86B] hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Slim Golden Playback Progress Bar right under the stage edge */}
      <div className="relative h-[3px] w-full bg-[#BAD4F5]/12">
        <div
          className="h-full bg-[#DFB86B] transition-all duration-300"
          style={{
            width:
              activeBoxId === focusedBox.id
                ? `${Math.max(2, Math.round(progress * 100))}%`
                : '0%',
          }}
        />
      </div>

      {/* Editorial Narrative & Controls Panel below the table (keeps the scene 100% unobstructed) */}
      <div className="bg-gradient-to-b from-[#08172B] to-[#061121] px-5 py-7 text-center sm:px-8 sm:py-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#DFB86B] tabular-nums">
          {stageLabel}
        </p>

        <h3 className="mt-1.5 font-serif text-3xl font-medium leading-tight text-[#F2F5FA] sm:text-4xl">
          {isFinale ? 'El Pesebre Completo' : focusedBox.character}
        </h3>

        <p className="mt-1 text-sm text-[#BFD2EA]">
          {isFinale ? focusedBox.engraving : focusedBox.shortSubtitle}
          {' · '}
          <span className="text-[#F0D79F]">{focusedBox.melodyTitle}</span>
        </p>

        <p className="mx-auto mt-3 line-clamp-2 max-w-2xl text-[14px] leading-relaxed text-[#9DB4D0]">
          {focusedBox.narration[0]}
        </p>

        {/* Single seamless Play button (starts music box chime + ElevenLabs narration automatically) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onTogglePlay(focusedBox)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#DFB86B] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#061326] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E9C982] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
          >
            {isFocusedActive ? (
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
            onClick={() => onOpenStage(focusedBox)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#DFB86B]/50 bg-[#0D213D]/70 px-5 py-2.5 text-xs font-medium tracking-wide text-[#F0D79F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#DFB86B]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Leer texto</span>
          </button>

          {isFinale && (
            <button
              type="button"
              onClick={triggerFinaleTransition}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-sm border border-[#BAD4F5]/24 px-4 py-2 text-xs font-medium text-[#BFD2EA] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/50 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Repetir encuentro</span>
            </button>
          )}
        </div>

        {/* Bottom Step Bar: Anterior · 7 Dots + Star · Siguiente */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#BAD4F5]/12 pt-5">
          <button
            type="button"
            onClick={() => rotateBy(-1)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#BAD4F5]/28 bg-[#091A30]/75 px-4 py-2 text-xs font-medium text-[#D8E5F5] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/65 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          <nav
            aria-label="Capítulos de la historia"
            className="flex items-center justify-center gap-2 sm:gap-2.5"
          >
            {boxes.map((box, index) => {
              const isDotActive = index === focusedIndex;
              const isStar = index === finaleIndex;

              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => handleGoToIndex(index)}
                  title={
                    isStar
                      ? 'El Gran Encuentro · Pesebre Completo'
                      : `${box.order} · ${box.character}`
                  }
                  aria-label={
                    isStar
                      ? 'Ir al Gran Encuentro final'
                      : `Ir al capítulo ${index + 1}: ${box.character}`
                  }
                  aria-current={isDotActive ? 'step' : undefined}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] ${
                    isStar
                      ? isDotActive
                        ? 'scale-115 text-[#F8E2A8] drop-shadow-[0_0_10px_rgba(248,226,168,0.9)]'
                        : 'text-[#DFB86B]/75 hover:text-[#F8E2A8]'
                      : 'hover:bg-[#BAD4F5]/10'
                  }`}
                >
                  {isStar ? (
                    <Star
                      className={`h-4 w-4 ${isDotActive ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isDotActive
                          ? 'h-3 w-3 bg-[#DFB86B] shadow-[0_0_12px_rgba(223,184,107,0.85)]'
                          : !isFinale && index < focusedIndex
                            ? 'h-2 w-2 bg-[#DFB86B]/55'
                            : 'h-2 w-2 bg-[#9DB4D0]/38'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => rotateBy(1)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#BAD4F5]/28 bg-[#091A30]/75 px-4 py-2 text-xs font-medium text-[#D8E5F5] whitespace-nowrap shrink-0 transition-colors hover:border-[#DFB86B]/65 hover:text-[#F0D79F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
          >
            <span>{focusedIndex === storyCount - 1 ? 'Gran Encuentro' : 'Siguiente'}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
