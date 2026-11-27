// Every sound is synthesized on the spot: no files, no loading, no network.
// The context is created only after a real gesture, which keeps Chrome happy.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
      this.enabled = false;
      return;
    }
    try {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.26;
      this.master.connect(this.ctx.destination);
    } catch {
      this.enabled = false;
    }
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  tone(freq, duration, { type = 'sine', volume = 0.2, slide = 0, delay = 0, attack = 0.01 } = {}) {
    if (!this.ctx) return;
    const t0 = this.now + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq), t0);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  noise(duration, { volume = 0.2, cutoff = 1400, delay = 0, sweep = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.now + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, t0);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff + sweep), t0 + duration);
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  gobble() {
    if (!this.ctx) return;
    const base = 150;
    for (let i = 0; i < 3; i++) {
      const t0 = this.now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base + i * 14, t0);
      osc.frequency.linearRampToValueAtTime(base - 46, t0 + 0.11);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.14);
    }
    this.noise(0.16, { volume: 0.08, cutoff: 620, sweep: -280 });
  }

  step() {
    this.noise(0.045, { volume: 0.035, cutoff: 420 + Math.random() * 160 });
  }

  jump() {
    this.tone(330, 0.13, { type: 'triangle', volume: 0.14, slide: 260 });
    this.noise(0.08, { volume: 0.04, cutoff: 700 });
  }

  land() {
    this.noise(0.1, { volume: 0.1, cutoff: 300, sweep: -120 });
  }

  dash() {
    this.noise(0.22, { volume: 0.14, cutoff: 900, sweep: 1500 });
    this.tone(540, 0.16, { type: 'square', volume: 0.06, slide: 300 });
  }

  corn(step) {
    const scale = [660, 742, 830, 932, 1046, 1174];
    this.tone(scale[Math.min(step, scale.length - 1)], 0.075, { type: 'triangle', volume: 0.1 });
  }

  feather() {
    const notes = [784, 988, 1175, 1568];
    notes.forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', volume: 0.12, delay: i * 0.055 }));
    this.noise(0.3, { volume: 0.05, cutoff: 3200, sweep: 1800 });
  }

  knifeWarn() {
    this.tone(1480, 0.1, { type: 'square', volume: 0.05 });
    this.tone(1480, 0.1, { type: 'square', volume: 0.05, delay: 0.16 });
  }

  knifeDrop() {
    this.noise(0.2, { volume: 0.12, cutoff: 2400, sweep: -2100 });
    this.tone(1900, 0.12, { type: 'triangle', volume: 0.04, slide: -1500 });
  }

  hit() {
    this.tone(110, 0.24, { type: 'sawtooth', volume: 0.2, slide: -50 });
    this.noise(0.22, { volume: 0.16, cutoff: 500, sweep: -260 });
  }

  burn() {
    this.noise(0.5, { volume: 0.18, cutoff: 900, sweep: 2200 });
    this.tone(180, 0.4, { type: 'sawtooth', volume: 0.1, slide: -80 });
  }

  shout() {
    if (!this.ctx) return;
    const t0 = this.now;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, t0);
    osc.frequency.linearRampToValueAtTime(170, t0 + 0.12);
    osc.frequency.linearRampToValueAtTime(105, t0 + 0.4);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.44);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + 0.46);
    this.noise(0.36, { volume: 0.06, cutoff: 520, sweep: -180 });
  }

  ovenRoar() {
    this.noise(0.8, { volume: 0.13, cutoff: 320, sweep: 260 });
    this.tone(72, 0.8, { type: 'sawtooth', volume: 0.07, slide: 12 });
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone(f, 0.26, { type: 'triangle', volume: 0.14, delay: i * 0.16 }));
    this.tone(98, 0.7, { type: 'sawtooth', volume: 0.08, delay: 0.6 });
  }

  fanfare() {
    const melody = [523, 659, 784, 1047, 1319];
    melody.forEach((f, i) => {
      this.tone(f, 0.28, { type: 'triangle', volume: 0.14, delay: i * 0.13 });
      this.tone(f / 2, 0.3, { type: 'sine', volume: 0.08, delay: i * 0.13 });
    });
    this.noise(0.5, { volume: 0.05, cutoff: 4200, sweep: 1200, delay: 0.5 });
  }

  click() {
    this.tone(520, 0.05, { type: 'square', volume: 0.05 });
  }
}
