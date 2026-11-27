// Synthesized defaults; optional same-origin samples share the existing effects gain/mute.
export const AUDIO_DEFAULTS = {
  effectsEnabled: true,
  effectsVolume: 0.55,
  musicEnabled: false,
  musicVolume: 0.25,
};
export function normalizeAudio(value = {}, legacyMuted = false) {
  const volume = (v, fallback) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fallback;
  return {
    effectsEnabled:
      typeof value?.effectsEnabled === 'boolean' ? value.effectsEnabled : !legacyMuted,
    effectsVolume: volume(value?.effectsVolume, AUDIO_DEFAULTS.effectsVolume),
    musicEnabled: value?.musicEnabled === true,
    musicVolume: volume(value?.musicVolume, AUDIO_DEFAULTS.musicVolume),
  };
}

const tone = (frequency, duration, volume, delay = 0, end = frequency, type = 'sine') => ({
  frequency,
  duration,
  volume,
  delay,
  end,
  type,
});
export const SOUNDS = {
  click: [tone(650, 0.065, 0.12, 0, 470)],
  select: [tone(880, 0.09, 0.14, 0, 1100)],
  deselect: [tone(520, 0.09, 0.11, 0, 400)],
  countdown: [tone(580, 0.18, 0.15)],
  countdownLast: [tone(780, 0.18, 0.16)],
  start: [tone(660, 0.18, 0.15), tone(990, 0.25, 0.13, 0.12)],
  correct: [tone(1050, 0.115, 0.22, 0, 360)],
  wrong: [tone(190, 0.1, 0.075, 0, 125)],
  missed: [tone(480, 0.28, 0.15, 0, 160)],
  speed: [tone(260, 0.38, 0.08, 0, 900, 'triangle')],
  finish: [tone(660, 0.38, 0.13), tone(520, 0.38, 0.12, 0.35), tone(392, 0.5, 0.1, 0.7)],
  record: [
    tone(660, 0.28, 0.15),
    tone(830, 0.28, 0.14, 0.22),
    tone(990, 0.35, 0.14, 0.44),
    tone(1320, 0.65, 0.11, 0.85),
    tone(660, 0.65, 0.07, 0.85),
  ],
};

export class GameAudio {
  constructor(
    createContext = () => new (window.AudioContext || window.webkitAudioContext)(),
    samples = {},
    options = {},
  ) {
    this.samples = { ...samples };
    this.options = options;
    this.buffers = {};
    this.sampleLoads = {};
    this.sampleBindings = {};
    this.createContext = createContext;
    this.preferences = { ...AUDIO_DEFAULTS };
    this.groups = [];
    this.musicVoices = new Set();
    this.active = false;
    this.destroyed = false;
    this.lastEffect = -Infinity;
  }

  unlock() {
    if (this.destroyed) return;
    try {
      if (!this.context) {
        this.context = this.createContext();
        this.effectsGain = this.context.createGain();
        this.musicGain = this.context.createGain();
        this.effectsGain.connect(this.context.destination);
        this.musicGain.connect(this.context.destination);
        this.configure(this.preferences);
      }
      const resumed = this.context.resume();
      for (const [kind, sample] of Object.entries(this.samples)) {
        if (this.sampleBindings[kind] === sample.src) continue;
        this.sampleBindings[kind] = sample.src;
        this.sampleLoads[sample.src] ??= fetch(sample.src)
          .then((r) => {
            if (!r.ok) throw Error('Audio unavailable');
            return r.arrayBuffer();
          })
          .then((bytes) => this.context.decodeAudioData(bytes))
          .catch(() => {});
        this.sampleLoads[sample.src].then((buffer) => {
          if (buffer && !this.destroyed) {
            this.buffers[kind] = buffer;
            this.syncLoop();
          }
        });
      }
      Promise.resolve(resumed)
        .then(() => this.syncMusic())
        .catch(() => {});
      this.syncMusic();
    } catch {
      /* Browsers without Web Audio can still play the game. */
    }
  }

  configure(preferences) {
    this.preferences = normalizeAudio(preferences);
    if (this.context) {
      const now = this.context.currentTime;
      this.effectsGain.gain.setTargetAtTime(
        this.preferences.effectsEnabled ? this.preferences.effectsVolume * 0.65 : 0,
        now,
        0.015,
      );
      this.musicGain.gain.setTargetAtTime(
        this.preferences.musicEnabled ? this.preferences.musicVolume * 0.32 : 0,
        now,
        0.02,
      );
      if (!this.preferences.effectsEnabled || !this.preferences.effectsVolume) this.stopEffects();
    }
    this.syncMusic();
    this.syncLoop();
  }

  voice(note, destination, voices) {
    const ctx = this.context;
    const start = ctx.currentTime + (note.delay || 0);
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = note.type || 'sine';
    oscillator.frequency.setValueAtTime(note.frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(
      note.end || note.frequency,
      start + note.duration,
    );
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(note.volume, start + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + note.duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    const voice = { oscillator, envelope };
    voices.add(voice);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      voices.delete(voice);
    };
    oscillator.start(start);
    oscillator.stop(start + note.duration + 0.01);
  }

  stopVoices(voices) {
    for (const { oscillator, envelope } of voices) {
      try {
        envelope.gain.cancelScheduledValues(this.context.currentTime);
        envelope.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.008);
        oscillator.stop(this.context.currentTime + 0.025);
      } catch {
        /* Already ended. */
      }
    }
    voices.clear();
  }

  play(kind, sample) {
    if (sample && !this.destroyed) {
      this.samples[kind] = sample;
      this.unlock();
      if (!this.buffers[kind]) {
        this.sampleLoads[sample.src]?.then(() => this.play(kind));
        return;
      }
    }
    if (
      this.destroyed ||
      !this.context ||
      this.context.state !== 'running' ||
      !this.preferences.effectsEnabled ||
      !this.preferences.effectsVolume ||
      (!SOUNDS[kind] && !this.samples[kind])
    )
      return;
    if (this.samples[kind] && !this.buffers[kind] && this.sampleLoads[this.samples[kind].src]) {
      const pending = this.sampleLoads[this.samples[kind].src];
      pending.then((buffer) => {
        if (buffer) this.play(kind);
        else if (this.samples[kind].fallback) this.play(this.samples[kind].fallback);
      });
      return;
    }
    const now = this.context.currentTime;
    this.groups = this.groups.filter((group) => group.until > now);
    // Limit rapid input sounds as well as the total overlapping sound groups.
    if (
      ['correct', 'wrong', 'click', 'select', 'deselect'].includes(kind) &&
      now - this.lastEffect < 0.045
    )
      return;
    if (['finish', 'record', 'start'].includes(kind)) this.stopEffects();
    if (this.groups.length >= 4) this.stopVoices(this.groups.shift().voices);
    const voices = new Set();
    const buffer = this.buffers[kind];
    if (buffer) {
      const oscillator = this.context.createBufferSource(),
        envelope = this.context.createGain();
      oscillator.buffer = buffer;
      envelope.gain.setValueAtTime(this.samples[kind].volume ?? 1, now);
      oscillator.connect(envelope);
      envelope.connect(this.effectsGain);
      const voice = { oscillator, envelope };
      voices.add(voice);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        voices.delete(voice);
      };
      oscillator.start(now);
      this.groups.push({ voices, until: now + buffer.duration });
      return;
    }
    const notes = SOUNDS[kind] || SOUNDS[this.samples[kind]?.fallback];
    if (!notes) return;
    for (const note of notes) this.voice(note, this.effectsGain, voices);
    this.groups.push({
      voices,
      until: now + Math.max(...notes.map((n) => n.delay + n.duration)) + 0.02,
    });
    this.lastEffect = now;
  }

  stopEffects() {
    for (const group of this.groups) this.stopVoices(group.voices);
    this.groups = [];
  }
  setActive(active) {
    this.active = active;
    this.syncMusic();
    this.syncLoop();
  }

  setLoop(kind) {
    this.loopKind = kind;
    this.syncLoop();
  }
  syncLoop() {
    const shouldPlay =
      !this.destroyed &&
      this.active &&
      this.preferences.effectsEnabled &&
      this.preferences.effectsVolume > 0 &&
      this.context?.state === 'running';
    const kind = shouldPlay ? this.loopKind : null;
    if (this.loopVoice?.kind === kind) return;
    if (this.loopVoice) {
      this.loopVoice.source.stop();
      this.loopVoice.source.disconnect();
      this.loopVoice.gain.disconnect();
      this.loopVoice = null;
    }
    const buffer = this.buffers[kind];
    if (!kind || !buffer) return;
    const source = this.context.createBufferSource(),
      gain = this.context.createGain();
    let loopBuffer = this.loopBuffers?.[kind] || buffer;
    if (!this.loopBuffers?.[kind]) {
      // Blend tail into head once; the loop boundary follows adjacent source samples.
      const fade = Math.min(Math.round(buffer.sampleRate * 0.08), Math.floor(buffer.length / 4));
      const joined = this.context.createBuffer(
        buffer.numberOfChannels,
        buffer.length - fade,
        buffer.sampleRate,
      );
      for (let c = 0; c < buffer.numberOfChannels; c++) {
        const input = buffer.getChannelData(c),
          output = joined.getChannelData(c);
        output.set(input.subarray(fade, buffer.length - fade));
        for (let i = 0; i < fade; i++)
          output[buffer.length - 2 * fade + i] =
            input[buffer.length - fade + i] * (1 - i / fade) + input[i] * (i / fade);
      }
      this.loopBuffers ??= {};
      this.loopBuffers[kind] = joined;
      loopBuffer = joined;
    }
    source.buffer = loopBuffer;
    source.loop = true;
    gain.gain.setValueAtTime(this.samples[kind].volume, this.context.currentTime);
    source.connect(gain);
    gain.connect(this.effectsGain);
    source.start();
    this.loopVoice = { kind, source, gain };
  }

  syncMusic() {
    const shouldPlay =
      !this.destroyed &&
      this.options.generatedMusic !== false &&
      this.active &&
      this.preferences.musicEnabled &&
      this.preferences.musicVolume > 0 &&
      this.context?.state === 'running';
    if (!shouldPlay) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
      this.stopVoices(this.musicVoices);
      return;
    }
    if (this.musicTimer) return;
    const melody = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 440, 523.25, 659.25, 523.25, 392,
      493.88, 587.33, 493.88,
    ];
    this.musicIndex ??= 0;
    const tick = () => {
      this.voice(
        tone(melody[this.musicIndex++ % melody.length], 0.7, 0.16),
        this.musicGain,
        this.musicVoices,
      );
      this.musicTimer = setTimeout(tick, 450);
    };
    tick();
  }

  destroy() {
    this.destroyed = true;
    this.setActive(false);
    this.stopEffects();
    this.context?.close().catch(() => {});
  }
}
