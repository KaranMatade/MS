/**
 * Pure Web Audio API harmonic chime/harp synthesizer.
 * Zero external MP3 dependencies.
 */
class AmbientChimeEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
  }

  playNote(freq, durationSec, delaySec, gainPeak) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const subGain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1150, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    subGain.gain.setValueAtTime(0.14, now);

    osc.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + durationSec + 0.05);
    subOsc.stop(now + durationSec + 0.05);
  }

  schedulePhrase() {
    const phrases = [
      [293.66, 369.99, 440.0, 587.33],
      [329.63, 440.0, 493.88, 659.25],
      [293.66, 349.23, 440.0, 523.25]
    ];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    phrase.forEach((freq, idx) => {
      this.playNote(freq, 2.8, idx * 0.55, 0.026);
    });
  }

  playSealChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        this.playNote(f, 1.9, i * 0.12, 0.035);
      });
    } catch {
      // Ignore audio policy block
    }
  }

  start() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();

      this.isPlaying = true;
      this.schedulePhrase();
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        if (this.isPlaying) this.schedulePhrase();
      }, 4200);
      return true;
    } catch {
      return false;
    }
  }

  stop() {
    this.isPlaying = false;
    clearInterval(this.timer);
    this.ctx?.close();
    this.ctx = null;
    return false;
  }
}

export const ambientAudio = new AmbientChimeEngine();


