export class AudioManager {
  constructor(store) {
    this.store = store;
    this.audioCtx = null;
    this.lastBlipTime = 0;
    this._currentUtterance = null;
    this._speakTimer = null;
    this._preferredVoice = null;
    this._preferredZhVoice = null;
    this._unlocked = false;

    const unlockOnce = () => {
      this.#unlockAudioAndSpeech();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchend', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchend', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    if ('speechSynthesis' in window) {
      this.#refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => this.#refreshVoices());
    }
  }

  #unlockAudioAndSpeech() {
    if (this._unlocked) return;
    this._unlocked = true;
    try {
      this.#initCtx();
    } catch (e) {}
    this.#refreshVoices();
  }

  #refreshVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length === 0) return;
      const gbVoices = voices.filter((v) => /^en[-_]GB/i.test(v.lang || ''));
      const priorityNames = ['daniel', 'serena', 'martha', 'siri', 'google uk'];
      const preferredGb = gbVoices.find((v) =>
        priorityNames.some((n) => (v.name || '').toLowerCase().includes(n))
      ) || gbVoices.find((v) => v.localService) || gbVoices[0];

      if (preferredGb) {
        this._preferredVoice = preferredGb;
      } else {
        this._preferredVoice = voices.find((v) => /^en/i.test(v.lang || '')) || null;
      }

      const hkVoices = voices.filter((v) => /^(?:yue|zh[-_]HK)/i.test(v.lang || '') || /cantonese|sin[-_ ]?ji|hk/i.test(v.name || ''));
      this._preferredZhVoice =
        hkVoices.find((v) => v.localService) ||
        hkVoices[0] ||
        voices.find((v) => /^zh/i.test(v.lang || '')) ||
        null;
    } catch (e) {}
  }

  isSoundEnabled() {
    return this.store.getProfile().soundEnabled !== false;
  }

  #initCtx() {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    } catch (e) {}
  }

  #safePlayTone(type, startFreq, endFreq, duration, maxGain, delay = 0) {
    if (!this.isSoundEnabled()) return;
    try {
      this.#initCtx();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime + delay;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
      if (endFreq && endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration * 0.85);
      }
      gain.gain.setValueAtTime(0.005, now);
      gain.gain.linearRampToValueAtTime(maxGain, now + Math.min(0.02, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch (e) {}
      };
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (e) {}
  }

  playBlip(basePitch = 420) {
    if (!this.isSoundEnabled()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastBlipTime < 45) return;
    this.lastBlipTime = nowMs;
    const freq = basePitch + (Math.random() * 140 - 50);
    this.#safePlayTone('triangle', freq, freq * 1.18, 0.055, 0.09, 0);
  }

  playSuccess() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.#safePlayTone('sine', freq, freq, 0.25, 0.14, idx * 0.07);
    });
  }

  playCombo(streak = 1) {
    const shift = Math.min(Math.max(0, streak - 1), 7) * 45;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.#safePlayTone(streak >= 5 ? 'triangle' : 'sine', freq + shift, freq + shift * 1.1, 0.24, 0.15, idx * 0.06);
    });
  }

  playGachaFanfare(rarity = 'R') {
    this.playPop();
    const notes = rarity === 'SSR'
      ? [587.33, 739.99, 880, 1174.66, 1479.98]
      : (rarity === 'SR' ? [523.25, 659.25, 783.99, 1174.66] : [523.25, 659.25, 783.99, 1046.5]);
    notes.forEach((freq, idx) => {
      this.#safePlayTone('triangle', freq, freq * 1.02, 0.28, 0.14, 0.12 + idx * 0.08);
    });
  }

  playPop() {
    this.#safePlayTone('sine', 260, 640, 0.14, 0.15, 0);
  }

  playWrong() {
    this.#safePlayTone('sawtooth', 165, 125, 0.23, 0.08, 0);
  }

  stopSpeech() {
    if (this._speakTimer) {
      clearTimeout(this._speakTimer);
      this._speakTimer = null;
    }
    this._currentUtterance = null;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  speak(text, rate = 0.95, callbacks = {}) {
    if (!this.isSoundEnabled()) {
      if (callbacks.onMuted) callbacks.onMuted();
      return false;
    }
    if (!('speechSynthesis' in window)) {
      if (callbacks.onUnsupported) callbacks.onUnsupported();
      return false;
    }

    this.stopSpeech();
    const cleanText = String(text || '')
      .replace(/\s*\/\/\s*/g, ', ')
      .replace(/_+/g, ' blank ')
      .trim();
    if (!cleanText) return false;

    const requestedLang = String(callbacks.lang || '').toLowerCase();
    const isCantonese = requestedLang.startsWith('zh') || requestedLang.startsWith('yue') || /[\u4e00-\u9fff]/.test(cleanText);
    if (!this._preferredVoice && !this._preferredZhVoice) this.#refreshVoices();

    const utter = new SpeechSynthesisUtterance(cleanText);
    if (isCantonese) {
      if (this._preferredZhVoice) {
        utter.voice = this._preferredZhVoice;
        utter.lang = this._preferredZhVoice.lang || 'zh-HK';
      } else {
        utter.lang = 'zh-HK';
      }
    } else if (this._preferredVoice) {
      utter.voice = this._preferredVoice;
      utter.lang = this._preferredVoice.lang || 'en-GB';
    } else {
      utter.lang = 'en-GB';
    }
    utter.rate = Math.max(0.65, Math.min(1.25, rate));
    utter.onstart = () => {
      if (callbacks.onStart) callbacks.onStart();
    };
    utter.onend = () => {
      if (this._currentUtterance === utter) this._currentUtterance = null;
      if (callbacks.onEnd) callbacks.onEnd();
    };
    utter.onerror = () => {
      if (this._currentUtterance === utter) this._currentUtterance = null;
      if (callbacks.onEnd) callbacks.onEnd();
    };

    // Retain strong reference to avoid iPadOS Safari premature GC mid-utterance
    this._currentUtterance = utter;
    this._speakTimer = setTimeout(() => {
      this._speakTimer = null;
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }, 65);
    return true;
  }
}
