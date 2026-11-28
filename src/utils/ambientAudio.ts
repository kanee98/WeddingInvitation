export function isWebpageAudioUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  if (!lower || lower.startsWith('data:') || lower.startsWith('./') || lower.startsWith('/')) {
    return false;
  }
  const hasAudioExt = /\.(mp3|m4a|aac|ogg|oga|wav|flac|webm)(\?.*)?$/i.test(lower);
  if (hasAudioExt) return false;
  return (
    lower.includes('audio.com/') ||
    lower.includes('youtube.com/') ||
    lower.includes('youtu.be/') ||
    lower.includes('spotify.com/') ||
    lower.includes('soundcloud.com/') ||
    lower.includes('drive.google.com/file')
  );
}

/**
 * Gentle ambient audio controller.
 * - If a direct audioUrl (e.g. `./audio/song.mp3`, `data:audio/...`, or `https://.../song.mp3`)
 *   is provided, plays it via HTMLAudioElement.
 * - If no URL is provided (or if a link fails to load), synthesizes a warm, minimalist
 *   chamber-harp ambient chord progression using the Web Audio API.
 */
class AmbientAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private activeUrl = '';

  private readonly chords: number[][] = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
  ];
  private chordIndex = 0;

  async start(audioUrl?: string): Promise<boolean> {
    this.stop();
    const trimmed = audioUrl?.trim() || '';
    this.activeUrl = trimmed;

    if (trimmed) {
      try {
        this.audioEl = new Audio(trimmed);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.35;
        await this.audioEl.play();
        this.isPlaying = true;
        return true;
      } catch {
        this.audioEl = null;
        // Fall through to gentle Web Audio synth
      }
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtx();
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.08, this.audioCtx.currentTime + 1.4);
      this.masterGain.connect(this.audioCtx.destination);

      this.isPlaying = true;
      this.playChord();
      this.loopTimer = window.setInterval(() => this.playChord(), 4200);
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  private playChord(): void {
    if (!this.audioCtx || !this.masterGain || !this.isPlaying) return;
    const notes = this.chords[this.chordIndex % this.chords.length];
    this.chordIndex += 1;

    const now = this.audioCtx.currentTime;
    notes.forEach((freq, idx) => {
      if (!this.audioCtx || !this.masterGain) return;
      const osc = this.audioCtx.createOscillator();
      const noteGain = this.audioCtx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      const start = now + idx * 0.22;
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(0.24 / notes.length, start + 0.5);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 3.8);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 3.9);
    });
  }

  stop(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
      this.masterGain = null;
    }
  }

  getPlaying(): boolean {
    return this.isPlaying;
  }

  getActiveUrl(): string {
    return this.activeUrl;
  }
}

export const ambientAudio = new AmbientAudioEngine();

