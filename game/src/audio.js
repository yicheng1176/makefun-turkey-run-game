// Synthesized sound effects: every sound is built with the Web Audio API
// in code, so the game ships no audio files and makes no network request.
export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
  }

  tone(freqFrom, freqTo, durationMs, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + durationMs / 1000);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  playJumpSound() { this.tone(280, 620, 140, 'square', 0.08); }
  playPickupSound() {
    this.tone(660, 660, 70, 'sine', 0.12);
    setTimeout(() => this.tone(990, 990, 90, 'sine', 0.12), 70);
  }
  playHitSound() { this.tone(220, 55, 260, 'sawtooth', 0.16); }
  playAlarmSound() { this.tone(440, 440, 110, 'square', 0.07); }
  playClickSound() { this.tone(520, 700, 60, 'sine', 0.1); }
  playEscapeFanfare() {
    [523, 659, 784, 1047].forEach((freq, i) =>
      setTimeout(() => this.tone(freq, freq, 180, 'triangle', 0.14), i * 130));
  }
  playCaughtSound() {
    [392, 330, 262, 196].forEach((freq, i) =>
      setTimeout(() => this.tone(freq, freq * 0.94, 220, 'triangle', 0.13), i * 160));
  }
}
