/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Gift, Heart, Play } from 'lucide-react';
import { MELODY_SCORES, musicBoxEngine } from './audio/musicBoxEngine';
import { CandleReflectionSection } from './components/CandleReflectionSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MiniPlayerBar } from './components/MiniPlayerBar';
import { MusicBoxStageModal } from './components/MusicBoxStageModal';
import { RotatingStoryStage } from './components/RotatingStoryStage';
import { ShareCardsSection } from './components/ShareCardsSection';
import { StarlightCanvas } from './components/StarlightCanvas';
import { StoryTimelineSection } from './components/StoryTimelineSection';
import { VideoShareSection } from './components/VideoShareSection';
import {
  NATIVITY_BOXES,
  type NativityBox,
} from './data/nativityBoxes';

const PORTAL_PILLARS = [
  {
    href: '#tarjetas',
    title: 'Regala esperanza',
    caption: 'Descarga gratis',
    icon: Gift,
  },
  {
    href: '#video',
    title: 'Comparte el video',
    caption: 'Villancico y redes',
    icon: Play,
  },
  {
    href: '#comienzo',
    title: 'Queremos orar por ti',
    caption: 'Un nuevo comienzo',
    icon: Heart,
  },
  {
    href: '#historia',
    title: 'Recorre la historia',
    caption: 'Textos bíblicos',
    icon: BookOpen,
  },
];

export default function App() {
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);
  const [stageBoxId, setStageBoxId] = useState<string | null>(null);
  const [focusedStageIndex, setFocusedStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTourMode, setIsTourMode] = useState(false);
  const [activeTine, setActiveTine] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);

  // Per-box narration audio URLs (preloaded from ElevenLabs narration + optional custom test overrides)
  const [voiceovers, setVoiceovers] = useState<Record<string, string>>(() =>
    Object.fromEntries(NATIVITY_BOXES.map((box) => [box.id, box.audioSrc]))
  );
  const [isVoiceoverPlaying, setIsVoiceoverPlaying] = useState(false);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);

  const tourModeRef = useRef(false);
  const tineTimeoutRef = useRef<number | null>(null);
  const tourAdvanceTimeoutRef = useRef<number | null>(null);
  const voicePlayingRef = useRef(false);
  const activeBoxIdRef = useRef<string | null>(null);
  const voiceoversRef = useRef(voiceovers);

  useEffect(() => {
    tourModeRef.current = isTourMode;
  }, [isTourMode]);

  useEffect(() => {
    voicePlayingRef.current = isVoiceoverPlaying;
  }, [isVoiceoverPlaying]);

  useEffect(() => {
    activeBoxIdRef.current = activeBoxId;
  }, [activeBoxId]);

  useEffect(() => {
    voiceoversRef.current = voiceovers;
  }, [voiceovers]);

  useEffect(() => {
    musicBoxEngine.setVolume(isMuted ? 0 : volume);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.volume = isMuted ? 0 : Math.min(1, volume + 0.15);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    musicBoxEngine.setDucking(isVoiceoverPlaying);
  }, [isVoiceoverPlaying]);

  const clearScheduledTimeouts = useCallback(() => {
    if (tineTimeoutRef.current !== null) {
      window.clearTimeout(tineTimeoutRef.current);
      tineTimeoutRef.current = null;
    }
    if (tourAdvanceTimeoutRef.current !== null) {
      window.clearTimeout(tourAdvanceTimeoutRef.current);
      tourAdvanceTimeoutRef.current = null;
    }
  }, []);

  const stopVoiceover = useCallback(() => {
    if (tourAdvanceTimeoutRef.current !== null) {
      window.clearTimeout(tourAdvanceTimeoutRef.current);
      tourAdvanceTimeoutRef.current = null;
    }
    if (voiceAudioRef.current) {
      voiceAudioRef.current.onended = null;
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
    }
    voicePlayingRef.current = false;
    setIsVoiceoverPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      musicBoxEngine.stop();
      clearScheduledTimeouts();
      if (voiceAudioRef.current) {
        voiceAudioRef.current.onended = null;
        voiceAudioRef.current.pause();
      }
    };
  }, [clearScheduledTimeouts]);

  const activeBox = NATIVITY_BOXES.find((b) => b.id === activeBoxId) ?? null;
  const stageBox = NATIVITY_BOXES.find((b) => b.id === stageBoxId) ?? null;

  const startBoxMelody = useCallback(
    (box: NativityBox, keepTour = false) => {
      const score = MELODY_SCORES[box.id];
      if (!score) return;

      const boxIndex = NATIVITY_BOXES.findIndex((item) => item.id === box.id);
      if (boxIndex !== -1) {
        setFocusedStageIndex(boxIndex);
      }
      activeBoxIdRef.current = box.id;
      setActiveBoxId(box.id);
      setIsPlaying(true);
      tourModeRef.current = keepTour;
      setIsTourMode(keepTour);
      setProgress(0);

      musicBoxEngine.playScore(score, {
        onNote: ({ tineIndex, progress: nextProgress }) => {
          setProgress(nextProgress);
          setActiveTine(tineIndex);
          setPulseCount((c) => c + 1);
          if (tineTimeoutRef.current !== null) {
            window.clearTimeout(tineTimeoutRef.current);
          }
          tineTimeoutRef.current = window.setTimeout(() => {
            setActiveTine(null);
          }, 320);
        },
        onComplete: () => {
          // Keep soothing celesta accompaniment going softly until the voiceover finishes
          if (voicePlayingRef.current && activeBoxIdRef.current === box.id) {
            startBoxMelody(box, tourModeRef.current);
            return;
          }
          if (tourModeRef.current) {
            const idx = NATIVITY_BOXES.findIndex((item) => item.id === box.id);
            const nextBox = NATIVITY_BOXES[(idx + 1) % NATIVITY_BOXES.length];
            startUnifiedRef.current(nextBox, true);
          } else {
            setIsPlaying(false);
            setProgress(1);
            setActiveTine(null);
          }
        },
      });
    },
    []
  );

  const startUnifiedRef = useRef<(box: NativityBox, keepTour?: boolean) => void>(() => {});

  const startUnifiedExperience = useCallback(
    (box: NativityBox, keepTour = false) => {
      stopVoiceover();
      musicBoxEngine.playWindClick();

      const voiceUrl = voiceoversRef.current[box.id] ?? box.audioSrc;
      musicBoxEngine.setDucking(Boolean(voiceUrl));
      startBoxMelody(box, keepTour);

      if (!voiceUrl) return;

      if (!voiceAudioRef.current) {
        voiceAudioRef.current = new Audio();
      }
      const audio = voiceAudioRef.current;
      const absoluteTarget = new URL(voiceUrl, window.location.href).href;
      if (audio.src !== absoluteTarget) {
        audio.src = voiceUrl;
      } else {
        audio.currentTime = 0;
      }
      audio.volume = isMuted ? 0 : Math.min(1, volume + 0.15);
      audio.onended = () => {
        voicePlayingRef.current = false;
        setIsVoiceoverPlaying(false);
        if (tourModeRef.current) {
          const idx = NATIVITY_BOXES.findIndex((item) => item.id === box.id);
          const nextBox = NATIVITY_BOXES[(idx + 1) % NATIVITY_BOXES.length];
          tourAdvanceTimeoutRef.current = window.setTimeout(() => {
            if (tourModeRef.current) {
              startUnifiedRef.current(nextBox, true);
            }
          }, 1400);
        }
      };

      voicePlayingRef.current = true;
      setIsVoiceoverPlaying(true);
      void audio.play().catch(() => {
        voicePlayingRef.current = false;
        setIsVoiceoverPlaying(false);
      });
    },
    [isMuted, startBoxMelody, stopVoiceover, volume]
  );

  useEffect(() => {
    startUnifiedRef.current = startUnifiedExperience;
  }, [startUnifiedExperience]);

  const handleTogglePlayBox = useCallback(
    (box: NativityBox) => {
      if (activeBoxId === box.id && (isPlaying || isVoiceoverPlaying)) {
        musicBoxEngine.pause();
        stopVoiceover();
        setIsPlaying(false);
        tourModeRef.current = false;
        setIsTourMode(false);
        setActiveTine(null);
      } else {
        startUnifiedExperience(box, false);
      }
    },
    [activeBoxId, isPlaying, isVoiceoverPlaying, startUnifiedExperience, stopVoiceover]
  );

  const handleToggleTour = useCallback(() => {
    if (isPlaying || isVoiceoverPlaying) {
      musicBoxEngine.pause();
      stopVoiceover();
      setIsPlaying(false);
      tourModeRef.current = false;
      setIsTourMode(false);
      setActiveTine(null);
    } else {
      const target = activeBox ?? NATIVITY_BOXES[0];
      startUnifiedExperience(target, true);
    }
  }, [activeBox, isPlaying, isVoiceoverPlaying, startUnifiedExperience, stopVoiceover]);

  const handleWindKey = useCallback(
    (box: NativityBox) => {
      startUnifiedExperience(box, isTourMode);
    },
    [isTourMode, startUnifiedExperience]
  );

  const handleOpenStage = useCallback(
    (box: NativityBox) => {
      const boxIndex = NATIVITY_BOXES.findIndex((item) => item.id === box.id);
      if (boxIndex !== -1) {
        setFocusedStageIndex(boxIndex);
      }
      setStageBoxId(box.id);
      if (!activeBoxId) {
        setActiveBoxId(box.id);
      }
    },
    [activeBoxId]
  );

  const handleStageFocusChange = useCallback(
    (nextIndex: number, autoPlay = false) => {
      const nextBox = NATIVITY_BOXES[nextIndex];
      if (!nextBox) return;
      setFocusedStageIndex(nextIndex);
      if (autoPlay || isPlaying || isVoiceoverPlaying) {
        startUnifiedExperience(nextBox, isTourMode);
      }
    },
    [isPlaying, isTourMode, isVoiceoverPlaying, startUnifiedExperience]
  );

  const handleUploadVoiceover = useCallback(
    (boxId: string, file: File) => {
      setVoiceovers((prev) => {
        if (prev[boxId]?.startsWith('blob:')) URL.revokeObjectURL(prev[boxId]);
        return { ...prev, [boxId]: URL.createObjectURL(file) };
      });
    },
    []
  );

  const handleRemoveVoiceover = useCallback(
    (boxId: string) => {
      stopVoiceover();
      const boxDefault = NATIVITY_BOXES.find((b) => b.id === boxId)?.audioSrc;
      setVoiceovers((prev) => {
        const next = { ...prev };
        if (next[boxId]?.startsWith('blob:')) {
          URL.revokeObjectURL(next[boxId]);
          if (boxDefault) {
            next[boxId] = boxDefault;
          } else {
            delete next[boxId];
          }
          return next;
        }
        delete next[boxId];
        return next;
      });
    },
    [stopVoiceover]
  );

  const handleToggleVoiceover = useCallback(
    (box: NativityBox) => {
      handleTogglePlayBox(box);
    },
    [handleTogglePlayBox]
  );

  const handleCycleBox = useCallback(
    (direction: -1 | 1, openInStage: boolean) => {
      stopVoiceover();
      const refId = openInStage ? stageBoxId : activeBoxId;
      const currentIdx = NATIVITY_BOXES.findIndex((item) => item.id === refId);
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;
      const nextIdx = (safeIdx + direction + NATIVITY_BOXES.length) % NATIVITY_BOXES.length;
      const nextBox = NATIVITY_BOXES[nextIdx];
      setFocusedStageIndex(nextIdx);
      if (openInStage) {
        setStageBoxId(nextBox.id);
      }
      if (isPlaying || isVoiceoverPlaying || !openInStage) {
        startUnifiedExperience(nextBox, isTourMode);
      } else {
        setActiveBoxId(nextBox.id);
        setProgress(0);
      }
    },
    [activeBoxId, stageBoxId, isPlaying, isTourMode, isVoiceoverPlaying, startUnifiedExperience, stopVoiceover]
  );

  const handleStopAndClosePlayer = useCallback(() => {
    musicBoxEngine.stop();
    stopVoiceover();
    setIsPlaying(false);
    tourModeRef.current = false;
    setIsTourMode(false);
    setActiveBoxId(null);
    setProgress(0);
    setActiveTine(null);
  }, [stopVoiceover]);

  return (
    <div id="inicio" className="relative min-h-screen overflow-x-hidden">
      <StarlightCanvas isPlaying={isPlaying || isVoiceoverPlaying} pulseCount={pulseCount} />

      <Header isTourPlaying={isPlaying} onToggleTour={handleToggleTour} />

      <main className={`relative z-10 ${activeBox ? 'pb-20' : ''}`}>
        {/* Welcome Hero featuring the centered motto + live rotating starry turntable */}
        <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pt-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs tracking-[0.18em] uppercase text-[#DFB86B]">
              Feliz Navidad · Te invitamos a
            </p>

            <h1 className="mt-2.5 font-serif text-[clamp(2.3rem,5vw,4.15rem)] font-medium leading-[1.06] text-[#F2F5FA]">
              Dale cuerda a la esperanza,
              <span className="mt-0.5 block italic text-[#F0D79F]">
                Jesús hace todo nuevo
              </span>
            </h1>
          </div>

          <div className="mt-7 md:mt-8">
            <RotatingStoryStage
              boxes={NATIVITY_BOXES}
              focusedIndex={focusedStageIndex}
              onFocusChange={handleStageFocusChange}
              activeBoxId={activeBoxId}
              isPlaying={isPlaying}
              isVoiceoverPlaying={isVoiceoverPlaying}
              progress={progress}
              onTogglePlay={handleTogglePlayBox}
              onOpenStage={handleOpenStage}
              hideTopBanner
            />
          </div>

          {/* 4-Pillar Portal Navigation Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#BAD4F5]/14 pt-8 md:grid-cols-4">
            {PORTAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <a
                  key={pillar.href}
                  href={pillar.href}
                  className="group flex flex-col items-start gap-2 rounded-sm border border-[#BAD4F5]/14 bg-[#0B1F3A]/68 p-5 transition-all duration-200 hover:border-[#DFB86B]/55 hover:bg-[#10294C]/82 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <Icon
                    className="h-5 w-5 text-[#DFB86B] transition-transform duration-200 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span className="font-serif text-xl font-medium text-[#F2F5FA] group-hover:text-[#F0D79F]">
                    {pillar.title}
                  </span>
                  <span className="text-xs text-[#9DB4D0]">{pillar.caption}</span>
                </a>
              );
            })}
          </div>
        </section>

        <ShareCardsSection
          boxes={NATIVITY_BOXES}
          onPlayCard={(box) => {
            setStageBoxId(box.id);
            startUnifiedExperience(box, false);
          }}
        />

        <VideoShareSection
          finaleBox={NATIVITY_BOXES[NATIVITY_BOXES.length - 1]}
          isFinalePlaying={
            activeBoxId === NATIVITY_BOXES[NATIVITY_BOXES.length - 1].id && isPlaying
          }
          onTogglePlayFinale={() =>
            handleTogglePlayBox(NATIVITY_BOXES[NATIVITY_BOXES.length - 1])
          }
        />

        <CandleReflectionSection />

        <StoryTimelineSection
          boxes={NATIVITY_BOXES}
          activeBoxId={activeBoxId}
          isPlaying={isPlaying}
          isVoiceoverPlaying={isVoiceoverPlaying}
          onTogglePlay={handleTogglePlayBox}
          onOpenStage={handleOpenStage}
        />
      </main>

      <Footer />

      <MiniPlayerBar
        box={activeBox}
        isPlaying={isPlaying}
        progress={progress}
        isTourMode={isTourMode}
        onTogglePlay={() => {
          if (activeBox) handleTogglePlayBox(activeBox);
        }}
        onPrev={() => handleCycleBox(-1, false)}
        onNext={() => handleCycleBox(1, false)}
        onOpenStage={() => {
          if (activeBox) setStageBoxId(activeBox.id);
        }}
        onClose={handleStopAndClosePlayer}
      />

      <MusicBoxStageModal
        box={stageBox}
        isPlaying={stageBox !== null && activeBoxId === stageBox.id && isPlaying}
        activeTine={stageBox !== null && activeBoxId === stageBox.id ? activeTine : null}
        progress={stageBox !== null && activeBoxId === stageBox.id ? progress : 0}
        volume={volume}
        isMuted={isMuted}
        voiceoverUrl={stageBox ? voiceovers[stageBox.id] ?? null : null}
        isVoiceoverPlaying={
          stageBox !== null && activeBoxId === stageBox.id && isVoiceoverPlaying
        }
        onUploadVoiceover={handleUploadVoiceover}
        onRemoveVoiceover={handleRemoveVoiceover}
        onToggleVoiceover={handleToggleVoiceover}
        onClose={() => {
          stopVoiceover();
          setStageBoxId(null);
        }}
        onTogglePlay={handleTogglePlayBox}
        onWindKey={handleWindKey}
        onPrev={() => handleCycleBox(-1, true)}
        onNext={() => handleCycleBox(1, true)}
        onVolumeChange={(val) => {
          setVolume(val);
          if (val > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() => setIsMuted((m) => !m)}
      />
    </div>
  );
}
