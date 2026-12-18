/**
 * ============================================================================
 * DREAMY BIRTHDAY AUDIO ENGINE
 * - Soft Web Audio API Music Box + Warm Ambient Pad ("Happy Birthday" melody)
 * - Optional custom MP3 override via BIRTHDAY_CONFIG.music.customAudioUrl
 * - Celebration Sound Effects (chimes, candle blow, gift open, fireworks)
 * - Strictly starts only after explicit user interaction
 * ============================================================================
 */

(function () {
  const NOTE_FREQ = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.0,
  };

  // Gentle 3/4 waltz-time arrangement of "Happy Birthday" + dreamy interlude
  const MELODY = [
    ["C4", 0.45], ["C4", 0.3], ["D4", 0.7], ["C4", 0.7], ["F4", 0.7], ["E4", 1.3],
    ["C4", 0.45], ["C4", 0.3], ["D4", 0.7], ["C4", 0.7], ["G4", 0.7], ["F4", 1.3],
    ["C4", 0.45], ["C4", 0.3], ["C5", 0.7], ["A4", 0.7], ["F4", 0.7], ["E4", 0.7], ["D4", 1.2],
    ["Bb4", 0.45], ["Bb4", 0.3], ["A4", 0.7], ["F4", 0.7], ["G4", 0.7], ["F4", 1.6],
    // Dreamy harp turnaround
    ["C4", 0.4], ["F4", 0.4], ["A4", 0.4], ["C5", 0.8], ["A4", 0.4], ["F4", 0.9],
  ];

  class BirthdayAudioManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.isPlaying = false;
      this.sfxEnabled = true;
      this.stepIndex = 0;
      this.loopTimer = null;
      this.customAudio = null;
      this.onStateChange = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        const defaultVol =
          (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.defaultVolume) ||
          0.45;
        this.musicGain.gain.value = defaultVol;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.55;
        this.sfxGain.connect(this.masterGain);
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    getCustomUrl() {
      return (
        window.BIRTHDAY_CONFIG &&
        window.BIRTHDAY_CONFIG.music &&
        window.BIRTHDAY_CONFIG.music.customAudioUrl &&
        window.BIRTHDAY_CONFIG.music.customAudioUrl.trim()
      );
    }

    startMusic() {
      if (this.isPlaying) return;
      const customUrl = this.getCustomUrl();

      if (customUrl) {
        if (!this.customAudio) {
          this.customAudio = new Audio(customUrl);
          this.customAudio.loop = true;
          this.customAudio.volume =
            (window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.defaultVolume) || 0.45;
        }
        this.customAudio
          .play()
          .then(() => {
            this.isPlaying = true;
            this.emitState();
          })
          .catch(() => {});
        return;
      }

      const ctx = this.ensureContext();
      if (!ctx) return;
      this.isPlaying = true;
      this.emitState();
      this.scheduleNextNote();
    }

    pauseMusic() {
      this.isPlaying = false;
      if (this.loopTimer) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.emitState();
    }

    toggleMusic() {
      if (this.isPlaying) {
        this.pauseMusic();
      } else {
        this.startMusic();
      }
      return this.isPlaying;
    }

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      this.emitState();
      if (this.sfxEnabled) {
        this.playSparkle();
      }
      return this.sfxEnabled;
    }

    emitState() {
      if (typeof this.onStateChange === "function") {
        this.onStateChange({
          isPlaying: this.isPlaying,
          sfxEnabled: this.sfxEnabled,
        });
      }
    }

    scheduleNextNote() {
      if (!this.isPlaying || !this.ctx) return;
      const [noteName, durationSec] = MELODY[this.stepIndex];
      const freq = NOTE_FREQ[noteName];
      const now = this.ctx.currentTime;

      this.playMusicBoxNote(freq, now, durationSec * 1.15);

      // Gentle warm harmony pad at phrase boundaries
      if (this.stepIndex % 6 === 0) {
        this.playWarmPad(freq * 0.5, now, durationSec * 3.2);
      }

      this.stepIndex = (this.stepIndex + 1) % MELODY.length;
      this.loopTimer = setTimeout(() => this.scheduleNextNote(), durationSec * 1000);
    }

    playMusicBoxNote(freq, startTime, duration) {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, startTime);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(0.24, startTime + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.45);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.musicGain);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + duration + 0.5);
      overtone.stop(startTime + duration + 0.5);
    }

    playWarmPad(freq, startTime, duration) {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(0.08, startTime + 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    }

    // ========================================================================
    // CELEBRATION SOUND EFFECTS
    // ========================================================================

    playSparkle() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        this.triggerSfxTone(f, ctx.currentTime + idx * 0.07, 0.38, "sine", 0.16);
      });
    }

    playWishBlow() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      // Soft airy breath using filtered white noise
      const bufferSize = Math.floor(ctx.sampleRate * 0.45);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, ctx.currentTime);
      filter.Q.value = 1.6;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 0.08);
      env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      noise.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain);
      noise.start();

      // Followed by magical celebration chimes
      const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
      chord.forEach((f, i) => {
        this.triggerSfxTone(f, ctx.currentTime + 0.28 + i * 0.08, 0.55, "triangle", 0.17);
      });
    }

    playLetterOpen() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        this.triggerSfxTone(f, ctx.currentTime + i * 0.09, 0.45, "sine", 0.14);
      });
    }

    playGiftOpen() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const fanfare = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
      fanfare.forEach((f, i) => {
        this.triggerSfxTone(f, ctx.currentTime + i * 0.075, 0.58, "triangle", 0.2);
      });
    }

    playFirework() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [659.25, 880, 1174.66, 1567.98];
      notes.forEach((f, i) => {
        this.triggerSfxTone(f, ctx.currentTime + i * 0.045, 0.35, "sine", 0.12);
      });
    }

    triggerSfxTone(freq, startTime, duration, type, peakGain) {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  window.birthdayAudio = new BirthdayAudioManager();
})();
