export interface MelodyNote {
  note: string;
  beats: number;
  velocity?: number;
  bass?: string;
}

export interface MelodyScore {
  id: string;
  bpm: number;
  notes: MelodyNote[];
}

const NOTE_SEMITONES: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

function noteToFrequency(note: string): number | null {
  if (!note || note === 'R') return null;
  const match = note.match(/^([A-G][b#]?)(-?\d)$/);
  if (!match) return null;
  const [, pitch, octaveStr] = match;
  const semitone = NOTE_SEMITONES[pitch];
  if (semitone === undefined) return null;
  const midi = (parseInt(octaveStr, 10) + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function noteToTineIndex(note: string): number {
  const match = note.match(/^([A-G][b#]?)(-?\d)$/);
  if (!match) return 0;
  const [, pitch, octaveStr] = match;
  const semitone = NOTE_SEMITONES[pitch] ?? 0;
  const midi = (parseInt(octaveStr, 10) + 1) * 12 + semitone;
  const normalized = Math.max(0, Math.min(24, midi - 60));
  return Math.round((normalized / 24) * 11);
}

const SILENT_NIGHT_NOTES: MelodyNote[] = [
  { note: 'G4', beats: 1.5, bass: 'C4' },
  { note: 'A4', beats: 0.5 },
  { note: 'G4', beats: 1 },
  { note: 'E4', beats: 3, bass: 'C4' },
  { note: 'G4', beats: 1.5, bass: 'C4' },
  { note: 'A4', beats: 0.5 },
  { note: 'G4', beats: 1 },
  { note: 'E4', beats: 3, bass: 'C4' },
  { note: 'D5', beats: 2, bass: 'G3' },
  { note: 'D5', beats: 1 },
  { note: 'B4', beats: 3, bass: 'G3' },
  { note: 'C5', beats: 2, bass: 'C4' },
  { note: 'C5', beats: 1 },
  { note: 'G4', beats: 3, bass: 'C4' },
  { note: 'A4', beats: 2, bass: 'F3' },
  { note: 'A4', beats: 1 },
  { note: 'C5', beats: 1.5, bass: 'F3' },
  { note: 'B4', beats: 0.5 },
  { note: 'A4', beats: 1 },
  { note: 'G4', beats: 1.5, bass: 'C4' },
  { note: 'A4', beats: 0.5 },
  { note: 'G4', beats: 1 },
  { note: 'E4', beats: 3, bass: 'C4' },
  { note: 'D5', beats: 2, bass: 'G3' },
  { note: 'D5', beats: 1 },
  { note: 'F5', beats: 1.5, bass: 'G3' },
  { note: 'D5', beats: 0.5 },
  { note: 'B4', beats: 1 },
  { note: 'C5', beats: 3, bass: 'C4' },
  { note: 'E5', beats: 3, bass: 'E4' },
  { note: 'C5', beats: 1.5, bass: 'C4' },
  { note: 'G4', beats: 0.5 },
  { note: 'E4', beats: 1 },
  { note: 'G4', beats: 1.5, bass: 'G3' },
  { note: 'F4', beats: 0.5 },
  { note: 'D4', beats: 1 },
  { note: 'C4', beats: 3.5, bass: 'C3' },
  { note: 'R', beats: 1.2 },
];

export const MELODY_SCORES: Record<string, MelodyScore> = {
  angel: {
    id: 'angel',
    bpm: 118,
    notes: [
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'A4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'C5', beats: 1 },
      { note: 'C5', beats: 1.5, bass: 'C4' },
      { note: 'Bb4', beats: 0.5 },
      { note: 'A4', beats: 2, bass: 'F3' },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'C5', beats: 1 },
      { note: 'A4', beats: 1.5, bass: 'F3' },
      { note: 'G4', beats: 0.5 },
      { note: 'F4', beats: 2, bass: 'F3' },
      { note: 'C5', beats: 2, bass: 'F3' },
      { note: 'D5', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'Bb4', beats: 0.5 },
      { note: 'A4', beats: 0.5 },
      { note: 'Bb4', beats: 2, bass: 'Bb3' },
      { note: 'C5', beats: 0.5 },
      { note: 'Bb4', beats: 0.5 },
      { note: 'A4', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'A4', beats: 2, bass: 'F3' },
      { note: 'Bb4', beats: 0.5 },
      { note: 'A4', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'F4', beats: 0.5 },
      { note: 'G4', beats: 3, bass: 'C4' },
      { note: 'C4', beats: 1 },
      { note: 'F4', beats: 1, bass: 'F3' },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'Bb4', beats: 1 },
      { note: 'A4', beats: 2, bass: 'F3' },
      { note: 'G4', beats: 2, bass: 'C4' },
      { note: 'F4', beats: 3.5, bass: 'F3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  maria: {
    id: 'maria',
    bpm: 88,
    notes: [
      { note: 'E4', beats: 2, bass: 'C4' },
      { note: 'E4', beats: 1 },
      { note: 'E4', beats: 1 },
      { note: 'G4', beats: 2.5, bass: 'C4' },
      { note: 'G4', beats: 0.5 },
      { note: 'A4', beats: 1.5, bass: 'F3' },
      { note: 'A4', beats: 0.5 },
      { note: 'F4', beats: 1 },
      { note: 'A4', beats: 1 },
      { note: 'C5', beats: 3, bass: 'C4' },
      { note: 'G4', beats: 1.5, bass: 'C4' },
      { note: 'G4', beats: 0.5 },
      { note: 'E4', beats: 1 },
      { note: 'D4', beats: 1 },
      { note: 'C4', beats: 2.5, bass: 'C3' },
      { note: 'E4', beats: 0.5 },
      { note: 'F4', beats: 1 },
      { note: 'G4', beats: 1 },
      { note: 'F4', beats: 2, bass: 'G3' },
      { note: 'D4', beats: 2, bass: 'G3' },
      { note: 'G4', beats: 2, bass: 'G3' },
      { note: 'F4', beats: 1 },
      { note: 'E4', beats: 1 },
      { note: 'A4', beats: 2, bass: 'A3' },
      { note: 'G4', beats: 1 },
      { note: 'E4', beats: 1 },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: 'B4', beats: 1 },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 3, bass: 'G3' },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: 'B4', beats: 1 },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 1.5, bass: 'F3' },
      { note: 'G4', beats: 0.5 },
      { note: 'F4', beats: 1 },
      { note: 'E4', beats: 1.5, bass: 'C4' },
      { note: 'D4', beats: 0.5 },
      { note: 'C4', beats: 3.5, bass: 'C3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  jose: {
    id: 'jose',
    bpm: 108,
    notes: [
      { note: 'G4', beats: 1, bass: 'G3' },
      { note: 'G4', beats: 2, bass: 'G3' },
      { note: 'D4', beats: 1 },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 2, bass: 'D4' },
      { note: 'D4', beats: 2, bass: 'D3' },
      { note: 'B4', beats: 1, bass: 'G3' },
      { note: 'A4', beats: 1 },
      { note: 'B4', beats: 1, bass: 'G3' },
      { note: 'C5', beats: 1 },
      { note: 'B4', beats: 2, bass: 'G3' },
      { note: 'A4', beats: 1, bass: 'D4' },
      { note: 'G4', beats: 1 },
      { note: 'G4', beats: 2, bass: 'E3' },
      { note: 'F#4', beats: 1, bass: 'D3' },
      { note: 'E4', beats: 1 },
      { note: 'F#4', beats: 1, bass: 'D3' },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'A3' },
      { note: 'B4', beats: 1 },
      { note: 'F#4', beats: 2, bass: 'D4' },
      { note: 'E4', beats: 1.5, bass: 'A3' },
      { note: 'D4', beats: 0.5 },
      { note: 'D4', beats: 3, bass: 'D3' },
      { note: 'D5', beats: 2, bass: 'G3' },
      { note: 'C5', beats: 1 },
      { note: 'B4', beats: 1 },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: 'B4', beats: 2, bass: 'G3' },
      { note: 'A4', beats: 1, bass: 'D4' },
      { note: 'B4', beats: 1 },
      { note: 'G4', beats: 1, bass: 'E3' },
      { note: 'A4', beats: 1 },
      { note: 'F#4', beats: 2, bass: 'D4' },
      { note: 'G4', beats: 3.5, bass: 'G3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  viaje: {
    id: 'viaje',
    bpm: 100,
    notes: [
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'A4', beats: 1 },
      { note: 'A4', beats: 1 },
      { note: 'G#4', beats: 1, bass: 'E3' },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'C5', beats: 1 },
      { note: 'Bb4', beats: 1, bass: 'Bb3' },
      { note: 'D4', beats: 1 },
      { note: 'G4', beats: 1, bass: 'C4' },
      { note: 'F4', beats: 1, bass: 'F3' },
      { note: 'E4', beats: 0.5 },
      { note: 'F4', beats: 0.5 },
      { note: 'G4', beats: 1, bass: 'C4' },
      { note: 'C4', beats: 1 },
      { note: 'F4', beats: 3, bass: 'F3' },
      { note: 'A4', beats: 1, bass: 'F3' },
      { note: 'A4', beats: 1 },
      { note: 'A4', beats: 1 },
      { note: 'D5', beats: 1, bass: 'D4' },
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'C5', beats: 1 },
      { note: 'Bb4', beats: 1, bass: 'Bb3' },
      { note: 'D4', beats: 1 },
      { note: 'G4', beats: 1, bass: 'C4' },
      { note: 'F4', beats: 1, bass: 'F3' },
      { note: 'E4', beats: 0.5 },
      { note: 'F4', beats: 0.5 },
      { note: 'A4', beats: 1, bass: 'C4' },
      { note: 'G4', beats: 1 },
      { note: 'F4', beats: 3.5, bass: 'F3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  nacimiento: {
    id: 'nacimiento',
    bpm: 94,
    notes: SILENT_NIGHT_NOTES,
  },
  pastor: {
    id: 'pastor',
    bpm: 112,
    notes: [
      { note: 'E4', beats: 1, bass: 'A3' },
      { note: 'E4', beats: 0.5 },
      { note: 'E4', beats: 0.5 },
      { note: 'E4', beats: 1, bass: 'A3' },
      { note: 'D4', beats: 0.5 },
      { note: 'E4', beats: 0.5 },
      { note: 'F4', beats: 1.5, bass: 'D4' },
      { note: 'E4', beats: 0.5 },
      { note: 'E4', beats: 2, bass: 'E3' },
      { note: 'A4', beats: 1, bass: 'A3' },
      { note: 'G4', beats: 0.5 },
      { note: 'A4', beats: 0.5 },
      { note: 'B4', beats: 1, bass: 'E4' },
      { note: 'C5', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'A4', beats: 2, bass: 'A3' },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: 'B4', beats: 0.5, bass: 'G3' },
      { note: 'B4', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'A4', beats: 0.5 },
      { note: 'B4', beats: 1, bass: 'E3' },
      { note: 'C5', beats: 1 },
      { note: 'A4', beats: 2, bass: 'A3' },
      { note: 'E5', beats: 1, bass: 'A3' },
      { note: 'D5', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'B4', beats: 1, bass: 'E4' },
      { note: 'A4', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 1.5, bass: 'C4' },
      { note: 'B4', beats: 0.5 },
      { note: 'A4', beats: 3, bass: 'A3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  sabios: {
    id: 'sabios',
    bpm: 112,
    notes: [
      { note: 'B4', beats: 2, bass: 'E3' },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 2, bass: 'E3' },
      { note: 'E4', beats: 1 },
      { note: 'F#4', beats: 1, bass: 'B3' },
      { note: 'G4', beats: 1 },
      { note: 'F#4', beats: 1 },
      { note: 'E4', beats: 3, bass: 'E3' },
      { note: 'B4', beats: 2, bass: 'E3' },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 2, bass: 'E3' },
      { note: 'E4', beats: 1 },
      { note: 'F#4', beats: 1, bass: 'B3' },
      { note: 'G4', beats: 1 },
      { note: 'F#4', beats: 1 },
      { note: 'E4', beats: 3, bass: 'E3' },
      { note: 'G4', beats: 2, bass: 'C4' },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 2, bass: 'D4' },
      { note: 'A4', beats: 1 },
      { note: 'B4', beats: 2, bass: 'G3' },
      { note: 'B4', beats: 1 },
      { note: 'D5', beats: 1.5, bass: 'G3' },
      { note: 'C5', beats: 0.5 },
      { note: 'B4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'D4' },
      { note: 'B4', beats: 1 },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 2, bass: 'G3' },
      { note: 'F#4', beats: 1, bass: 'B3' },
      { note: 'E4', beats: 3, bass: 'E3' },
      { note: 'A4', beats: 2, bass: 'D4' },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 2, bass: 'G3' },
      { note: 'G4', beats: 1 },
      { note: 'D4', beats: 2, bass: 'G3' },
      { note: 'G4', beats: 1 },
      { note: 'E4', beats: 2, bass: 'C4' },
      { note: 'G4', beats: 1 },
      { note: 'G4', beats: 3, bass: 'G3' },
      { note: 'R', beats: 1.2 },
    ],
  },
  pesebre: {
    id: 'pesebre',
    bpm: 84,
    notes: [
      // Gentle slower reprise of Noche de Paz for the finale
      ...SILENT_NIGHT_NOTES.slice(0, 14),
      { note: 'G4', beats: 1.5, bass: 'C4' },
      { note: 'A4', beats: 0.5 },
      { note: 'G4', beats: 1 },
      { note: 'E4', beats: 3, bass: 'C4' },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: 'G4', beats: 1, bass: 'C4' },
      { note: 'E4', beats: 1.5, bass: 'C4' },
      { note: 'D4', beats: 0.5, bass: 'G3' },
      { note: 'C4', beats: 4, bass: 'C3' },
      { note: 'R', beats: 1.2 },
    ],
  },
};

export interface NoteCallbackPayload {
  note: string;
  tineIndex: number;
  progress: number;
}

class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private timerId: number | null = null;

  private isPlaying = false;
  private currentScore: MelodyScore | null = null;
  private noteIndex = 0;
  private volume = 0.72;
  private duckMultiplier = 1;
  private onNote: ((payload: NoteCallbackPayload) => void) | null = null;
  private onComplete: (() => void) | null = null;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * this.duckMultiplier * 0.42;

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createReverbImpulse(2.6, 2.8);
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.34;

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private createReverbImpulse(duration: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay) * 0.32;
      }
    }
    return impulse;
  }

  private triggerTine(freq: number, velocity = 0.85, isBass = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const duration = isBass ? 2.8 : 2.3;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * (isBass ? 2 : 3.005), now);

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 4.01, now);

    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();
    const gain3 = this.ctx.createGain();
    const amp = (isBass ? 0.24 : 0.44) * velocity;

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(amp, now + 0.009);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(amp * (isBass ? 0.14 : 0.18), now + 0.005);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.42);

    gain3.gain.setValueAtTime(0.0001, now);
    gain3.gain.exponentialRampToValueAtTime(amp * (isBass ? 0.04 : 0.08), now + 0.004);
    gain3.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc1.connect(gain1).connect(this.masterGain);
    osc2.connect(gain2).connect(this.masterGain);
    osc3.connect(gain3).connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.46 + 0.05);
    osc3.stop(now + 0.42);
  }

  public playWindClick() {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public setVolume(value: number) {
    this.volume = Math.max(0, Math.min(1, value));
    this.applyGain();
  }

  /** Softly lowers the music-box volume while a narration voiceover plays */
  public setDucking(ducked: boolean) {
    this.duckMultiplier = ducked ? 0.28 : 1;
    this.applyGain();
  }

  private applyGain() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * this.duckMultiplier * 0.42,
        this.ctx.currentTime,
        0.18
      );
    }
  }

  public playScore(
    score: MelodyScore,
    options?: {
      startIndex?: number;
      onNote?: (payload: NoteCallbackPayload) => void;
      onComplete?: () => void;
    }
  ) {
    this.stop();
    this.ensureContext();
    this.currentScore = score;
    this.noteIndex = options?.startIndex ?? 0;
    this.onNote = options?.onNote ?? null;
    this.onComplete = options?.onComplete ?? null;
    this.isPlaying = true;
    this.scheduleNextNote();
  }

  private scheduleNextNote() {
    if (!this.isPlaying || !this.currentScore) return;
    const notes = this.currentScore.notes;
    if (this.noteIndex >= notes.length) {
      const done = this.onComplete;
      this.stop();
      if (done) done();
      return;
    }

    const event = notes[this.noteIndex];
    const freq = noteToFrequency(event.note);
    if (freq) this.triggerTine(freq, event.velocity ?? 0.9, false);
    if (event.bass) {
      const bassFreq = noteToFrequency(event.bass);
      if (bassFreq) this.triggerTine(bassFreq, 0.72, true);
    }

    if (event.note !== 'R' && this.onNote) {
      this.onNote({
        note: event.note,
        tineIndex: noteToTineIndex(event.note),
        progress: (this.noteIndex + 1) / notes.length,
      });
    }

    const beatMs = (60 / this.currentScore.bpm) * 1000;
    this.noteIndex += 1;
    this.timerId = window.setTimeout(() => this.scheduleNextNote(), Math.max(120, event.beats * beatMs));
  }

  public pause(): number {
    const saved = this.noteIndex;
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    return saved;
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.noteIndex = 0;
  }

  /**
   * Renders a Christmas music-box score directly into a stereo MediaStream
   * so animated share cards export with crisp celesta chimes + hall reverb.
   */
  public async createScoreCaptureStream(
    scoreId: string,
    durationSec: number
  ): Promise<{ stream: MediaStream; cleanup: () => void } | null> {
    if (typeof window === 'undefined') return null;
    const score = MELODY_SCORES[scoreId] ?? MELODY_SCORES.pesebre;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    if (typeof ctx.createMediaStreamDestination !== 'function') {
      void ctx.close();
      return null;
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Proceed if resume rejects in restricted context
      }
    }

    const dest = ctx.createMediaStreamDestination();
    const masterGain = ctx.createGain();
    const now = ctx.currentTime;
    const fadeStart = Math.max(0.4, durationSec - 0.85);

    masterGain.gain.setValueAtTime(0.75, now);
    masterGain.gain.setValueAtTime(0.75, now + fadeStart);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    // Warm concert hall reverb matching live playback
    const reverbLength = Math.floor(ctx.sampleRate * 2.2);
    const impulse = ctx.createBuffer(2, reverbLength, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < reverbLength; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLength, 2.8) * 0.3;
      }
    }
    const reverbNode = ctx.createConvolver();
    reverbNode.buffer = impulse;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.38;

    masterGain.connect(dest);
    masterGain.connect(reverbNode);
    reverbNode.connect(reverbGain);
    reverbGain.connect(dest);

    // Keep-alive oscillator wired to both destination & capture stream so Chrome/Safari pump audio frames from t=0
    const keepAlive = ctx.createOscillator();
    const destKeepAliveGain = ctx.createGain();
    const speakerKeepAliveGain = ctx.createGain();
    destKeepAliveGain.gain.value = 0.00001;
    speakerKeepAliveGain.gain.value = 0.00001;
    keepAlive.connect(destKeepAliveGain).connect(dest);
    keepAlive.connect(speakerKeepAliveGain).connect(ctx.destination);
    keepAlive.start(now);
    keepAlive.stop(now + durationSec + 0.15);

    const scheduleTine = (startTime: number, freq: number, velocity: number, isBass: boolean) => {
      const noteDuration = isBass ? 2.6 : 2.1;
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * (isBass ? 2 : 3.005), startTime);

      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 4.01, startTime);

      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      const gain3 = ctx.createGain();
      const amp = (isBass ? 0.24 : 0.44) * velocity;

      gain1.gain.setValueAtTime(0.0001, startTime);
      gain1.gain.exponentialRampToValueAtTime(amp, startTime + 0.009);
      gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + noteDuration);

      gain2.gain.setValueAtTime(0.0001, startTime);
      gain2.gain.exponentialRampToValueAtTime(amp * (isBass ? 0.14 : 0.18), startTime + 0.005);
      gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + noteDuration * 0.42);

      gain3.gain.setValueAtTime(0.0001, startTime);
      gain3.gain.exponentialRampToValueAtTime(amp * (isBass ? 0.04 : 0.08), startTime + 0.004);
      gain3.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

      osc1.connect(gain1).connect(masterGain);
      osc2.connect(gain2).connect(masterGain);
      osc3.connect(gain3).connect(masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);
      osc1.stop(startTime + noteDuration + 0.05);
      osc2.stop(startTime + noteDuration * 0.46 + 0.05);
      osc3.stop(startTime + 0.42);
    };

    const beatSec = 60 / score.bpm;
    let cursor = 0.06;
    let idx = 0;
    while (cursor < durationSec - 0.15) {
      const event = score.notes[idx % score.notes.length];
      const freq = noteToFrequency(event.note);
      if (freq) {
        scheduleTine(now + cursor, freq, event.velocity ?? 0.9, false);
      }
      if (event.bass) {
        const bassFreq = noteToFrequency(event.bass);
        if (bassFreq) {
          scheduleTine(now + cursor, bassFreq, 0.72, true);
        }
      }
      cursor += Math.max(0.12, event.beats * beatSec);
      idx += 1;
    }

    return {
      stream: dest.stream,
      cleanup: () => {
        try {
          keepAlive.stop();
        } catch {
          // Ignore already stopped oscillator
        }
        void ctx.close();
      },
    };
  }
}

export const musicBoxEngine = new MusicBoxEngine();
