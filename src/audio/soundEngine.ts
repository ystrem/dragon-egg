// Procedural Web Audio API sound engine for "Dragon egg"
// No external asset dependencies - works reliably and respects volume settings.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private volume: number = 0.8; // 0 to 1
  private isMuted: boolean = false;
  private ambientOscillator: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(volumePercentage: number) {
    this.volume = Math.max(0, Math.min(1, volumePercentage / 100));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.15 * this.volume, this.ctx.currentTime, 0.1);
    }
  }

  public getVolume(): number {
    return Math.round(this.volume * 100);
  }

  // 1. Heartbeat sound (faint distant pulse for 10s darkness)
  public playHeartbeat() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    
    // First beat (lub)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(60, now);
    osc1.frequency.exponentialRampToValueAtTime(30, now + 0.12);
    
    gain1.gain.setValueAtTime(0.4 * this.volume, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.15);

    // Second beat (dub) slightly delayed
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(50, now + 0.2);
    osc2.frequency.exponentialRampToValueAtTime(25, now + 0.35);

    gain2.gain.setValueAtTime(0.3 * this.volume, now + 0.2);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.2);
    osc2.stop(now + 0.38);
  }

  // 2. Dragon growl (low resonant growl when setting volume or in combat)
  public playDragonGrowl() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.linearRampToValueAtTime(45, now + 0.6);
    osc.frequency.linearRampToValueAtTime(70, now + 1.2);

    // Low pass filter for deep muffled roar
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, now);
    filter.Q.value = 4;

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.35 * this.volume, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  // 2b. Dragon hiss (sharp serpentine hiss sound)
  public playDragonHiss() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const duration = 0.5;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.35 * this.volume, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // 2c. Dragon snort (guttural burst sound)
  public playDragonSnort() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const duration = 0.35;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(60, now + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.linearRampToValueAtTime(150, now + duration);
    filter.Q.value = 5;

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.4 * this.volume, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  // 2d. Random dragon vocalization (vrčení, syčení, chropot) for immediate feedback
  public playRandomDragonSound() {
    const r = Math.random();
    if (r < 0.35) {
      this.playDragonGrowl();
    } else if (r < 0.7) {
      this.playDragonHiss();
    } else {
      this.playDragonSnort();
    }
  }

  // 3. Portal collapse "lupnutí" (loud resonant snap/pop)
  public playPortalCollapse() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(100, now + 0.25);

    gain.gain.setValueAtTime(0.6 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  // 4. Dragon chill roar (deep spine-chilling roar of despair)
  public playDragonRoar() {
    this.playMapataPitifulRoar();
  }

  // 4b. Mapata's pitiful, mournful roar of grief for his lost dragon egg ("Žalostný řev")
  public playMapataPitifulRoar() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const duration = 3.4; // Slightly extended duration for full emotional arc

    // Distortion / Saturation Curve for Primal Dragon Guttural Throat Texture
    const makeDistortionCurve = (amount: number) => {
      const k = amount;
      const n_samples = 44100;
      const curve = new Float32Array(n_samples);
      const deg = Math.PI / 180;
      for (let i = 0; i < n_samples; ++i) {
        const x = (i * 2) / n_samples - 1;
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
      return curve;
    };

    const distortionNode = this.ctx.createWaveShaper();
    distortionNode.curve = makeDistortionCurve(18);
    distortionNode.oversample = '4x';

    // Master Roar Bus
    const roarBus = this.ctx.createGain();
    roarBus.gain.setValueAtTime(0.85 * this.volume, now);

    // Layer 1: Lead Mournful Pitch-Bending Sawtooth (Main crying howl)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';

    // Pitch sweep: guttural rumble (95Hz) -> swells to a weeping cry (360Hz) -> drops to a sorrowful sob (80Hz)
    osc1.frequency.setValueAtTime(95, now);
    osc1.frequency.exponentialRampToValueAtTime(360, now + 0.7);
    osc1.frequency.linearRampToValueAtTime(240, now + 1.5);
    osc1.frequency.exponentialRampToValueAtTime(70, now + duration);

    // Dynamic Tremolo LFO for weeping/vibrato sobbing effect
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(7.5, now); // Fast initial trembling
    lfo.frequency.exponentialRampToValueAtTime(4.0, now + duration); // Slowing down to sobbing gasps
    lfoGain.gain.setValueAtTime(35, now);
    lfo.connect(osc1.frequency);
    lfo.start(now);
    lfo.stop(now + duration);

    const filter1 = this.ctx.createBiquadFilter();
    filter1.type = 'bandpass';
    filter1.frequency.setValueAtTime(220, now);
    filter1.frequency.linearRampToValueAtTime(720, now + 0.7);
    filter1.frequency.exponentialRampToValueAtTime(160, now + duration);
    filter1.Q.value = 5.0;

    gain1.gain.setValueAtTime(0.01, now);
    gain1.gain.linearRampToValueAtTime(0.75, now + 0.5);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter1);
    filter1.connect(distortionNode);
    distortionNode.connect(gain1);
    gain1.connect(roarBus);
    osc1.start(now);
    osc1.stop(now + duration);

    // Layer 2: Mournful Minor-Third Vocal Harmony Oscillator (Weeping dual-vocal tone)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';

    // Minor third interval above lead (1.2 multiplier) for a tragic minor chord tone
    osc2.frequency.setValueAtTime(95 * 1.2, now);
    osc2.frequency.exponentialRampToValueAtTime(360 * 1.2, now + 0.7);
    osc2.frequency.linearRampToValueAtTime(240 * 1.2, now + 1.5);
    osc2.frequency.exponentialRampToValueAtTime(70 * 1.2, now + duration);

    gain2.gain.setValueAtTime(0.01, now);
    gain2.gain.linearRampToValueAtTime(0.45, now + 0.6);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc2.connect(gain2);
    gain2.connect(roarBus);
    osc2.start(now);
    osc2.stop(now + duration);

    // Layer 3: Deep Resonant Sub-Bass Ground Rumble
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(65, now);
    subOsc.frequency.linearRampToValueAtTime(125, now + 0.6);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + duration);

    subGain.gain.setValueAtTime(0.02, now);
    subGain.gain.linearRampToValueAtTime(0.6, now + 0.4);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    subOsc.connect(subGain);
    subGain.connect(roarBus);
    subOsc.start(now);
    subOsc.stop(now + duration);

    // Layer 4: Cavernous Air & Breath Echo
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(280, now);
    noiseFilter.frequency.linearRampToValueAtTime(950, now + 0.7);
    noiseFilter.frequency.exponentialRampToValueAtTime(100, now + duration);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.02, now);
    noiseGain.gain.linearRampToValueAtTime(0.4, now + 0.5);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(roarBus);
    noise.start(now);

    // Echo / Reverb Delay Node for Echoing Canyon Resonance
    const delayNode = this.ctx.createDelay();
    delayNode.delayTime.setValueAtTime(0.18, now); // 180ms cavern echo
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.35, now);

    roarBus.connect(this.ctx.destination);
    roarBus.connect(delayNode);
    delayNode.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayNode.connect(this.ctx.destination);
  }

  // 5. Footstep "Křup" sound (rustling leaf/stick crunch)
  public playFootstep() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.08; // 80ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // 6. Teddy baton whack "THWACK" sound (funny comedic leather hit)
  public playTeddyBatonHit() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);

    gain.gain.setValueAtTime(0.5 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // 7. Vine trap snap / hurt
  public playTrapHurt() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(90, now + 0.15);

    gain.gain.setValueAtTime(0.4 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  // 8. Fireball blast
  public playFireball() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(200, now + 0.6);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // 9. UI Click
  public playClick() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

    gain.gain.setValueAtTime(0.15 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // 10. Sword slash sound
  public playSwordSlash() {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.15; // 150ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // 11. Heavy 3D Dragon/Hero Step Impact (thud + rumble + ground crunch)
  public playHeavyStep(isDragon: boolean = true) {
    this.initCtx();
    if (!this.ctx || this.volume === 0) return;

    const now = this.ctx.currentTime;

    // Deep Sub-bass Thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDragon ? 85 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(18, now + 0.2);

    gain.gain.setValueAtTime(0.55 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);

    // Ground Surface Crunch Noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isDragon ? 550 : 1100, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + 0.12);

    const gainNoise = this.ctx.createGain();
    gainNoise.gain.setValueAtTime(0.35 * this.volume, now);
    gainNoise.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    noise.connect(filter);
    filter.connect(gainNoise);
    gainNoise.connect(this.ctx.destination);

    noise.start(now);
  }
}

export const soundEngine = new SoundEngine();
