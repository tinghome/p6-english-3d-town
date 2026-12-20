const ROBOT_OR_NOVELTY_RE = /eloquence|albert|bad\s*news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good\s*news|grandma|grandpa|hysterical|jester|junior|organ|princess|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox/i;
const EN_MALE_RE = /\b(daniel|arthur|oliver|gordon|lee|rishi|aaron|alex|nicky|thomas|james|ryan|george|david|mark|guy|christopher|eric|roger|steffan|liam|connor|william|male)\b/i;
const ZH_MALE_RE = /\b(aasing|aa-sing|wanlung|danny|yunxi|yunjian|kangkang|zhiwei|male)\b/i;

function scoreQualityTier(v) {
  const hay = `${v.name || ''} ${v.voiceURI || ''}`;
  let score = 0;
  if (/premium|natural|neural/i.test(hay)) score += 600;
  else if (/enhanced/i.test(hay)) score += 420;
  else if (/siri/i.test(hay)) score += 350;
  else if (/google uk english female|google us english/i.test(hay)) score += 300;
  if (!/compact/i.test(v.voiceURI || '')) score += 100;
  if (v.localService) score += 20;
  return score;
}

function splitNaturalSentences(text) {
  const abbrs = [];
  const protectedText = String(text || '').replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|e\.g|i\.e|P\.6|S\.1)\./gi, (m) => {
    const token = `__ABBR_${abbrs.length}__`;
    abbrs.push(m);
    return token;
  });
  const rawChunks = protectedText
    .split(/(?<=[.!?。！？；])\s*/u)
    .map((s) => s.trim())
    .filter(Boolean);
  const restored = (rawChunks.length > 0 ? rawChunks : [protectedText.trim()])
    .map((s) => s.replace(/__ABBR_(\d+)__/g, (_, i) => abbrs[Number(i)] || ''))
    .filter(Boolean);
  return restored;
}

export class AudioManager {
  constructor(store) {
    this.store = store;
    this.audioCtx = null;
    this.lastBlipTime = 0;
    this._currentUtterance = null;
    this._activeUtterances = [];
    this._speakTimer = null;
    this._speechSessionId = 0;
    this._preferredVoice = null;
    this._preferredZhTeacherVoice = null;
    this._preferredZhStudentVoice = null;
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

      // 1) English young female voice (exclude Eloquence/novelty/male voices)
      const enAll = voices.filter((v) => /^en/i.test(v.lang || ''));
      const enNonRobot = enAll.filter((v) => !ROBOT_OR_NOVELTY_RE.test(`${v.name || ''} ${v.voiceURI || ''}`));
      const enFemale = enNonRobot.filter((v) => !EN_MALE_RE.test(`${v.name || ''} ${v.voiceURI || ''}`));
      const enCandidates = enFemale.length > 0 ? enFemale : (enNonRobot.length > 0 ? enNonRobot : enAll);

      const scoreEn = (v) => {
        const hay = `${v.name || ''} ${v.voiceURI || ''}`;
        let s = scoreQualityTier(v);
        if (/\b(ava|sonia|libby|maisie|serena|stephanie|zoe|allison|emma|jenny|aria)\b/i.test(hay)) s += 95;
        else if (/\b(samantha|karen|moira|kate|martha|tessa|female)\b/i.test(hay)) s += 75;
        else if (/\b(hazel|susan|zira|victoria)\b/i.test(hay)) s += 35;
        if (/^en[-_](GB|AU|IE)/i.test(v.lang || '')) s += 25;
        return s;
      };
      this._preferredVoice = [...enCandidates].sort((a, b) => scoreEn(b) - scoreEn(a))[0] || null;

      // 2) Cantonese (zh-HK / yue) Teacher (young female) & Student (lively child-tuned)
      const hkVoices = voices.filter((v) => {
        const hay = `${v.name || ''} ${v.voiceURI || ''}`;
        const matchesHk = /^(?:yue|zh[-_]HK)/i.test(v.lang || '') || /cantonese|sin[-_ ]?ji|hiugaai|hiumaan|kelly|hong\s*kong/i.test(hay);
        return matchesHk && !ROBOT_OR_NOVELTY_RE.test(hay);
      });
      const hkFemale = hkVoices.filter((v) => !ZH_MALE_RE.test(`${v.name || ''} ${v.voiceURI || ''}`));
      let zhCandidates = hkFemale.length > 0 ? hkFemale : hkVoices;
      if (zhCandidates.length === 0) {
        const zhFallback = voices.filter((v) => /^zh/i.test(v.lang || '') && !ROBOT_OR_NOVELTY_RE.test(`${v.name || ''} ${v.voiceURI || ''}`));
        const zhFallbackFemale = zhFallback.filter((v) => !ZH_MALE_RE.test(`${v.name || ''} ${v.voiceURI || ''}`));
        zhCandidates = zhFallbackFemale.length > 0 ? zhFallbackFemale : zhFallback;
      }

      const scoreZhTeacher = (v) => {
        const hay = `${v.name || ''} ${v.voiceURI || ''}`;
        let s = scoreQualityTier(v);
        if (/hiumaan|sin[-_ ]?ji|kelly/i.test(hay)) s += 60;
        return s;
      };
      const scoreZhStudent = (v) => {
        const hay = `${v.name || ''} ${v.voiceURI || ''}`;
        let s = scoreQualityTier(v);
        if (/hiugaai/i.test(hay)) s += 80;
        else if (/sin[-_ ]?ji|kelly/i.test(hay)) s += 50;
        return s;
      };

      const sortedTeacher = [...zhCandidates].sort((a, b) => scoreZhTeacher(b) - scoreZhTeacher(a));
      const sortedStudent = [...zhCandidates].sort((a, b) => scoreZhStudent(b) - scoreZhStudent(a));
      this._preferredZhTeacherVoice = sortedTeacher[0] || null;
      this._preferredZhStudentVoice = sortedStudent[0] || this._preferredZhTeacherVoice;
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
    this._speechSessionId += 1;
    if (this._speakTimer) {
      clearTimeout(this._speakTimer);
      this._speakTimer = null;
    }
    this._currentUtterance = null;
    this._activeUtterances = [];
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    }
  }

  speak(text, rate = 0.98, callbacks = {}) {
    if (!this.isSoundEnabled()) {
      if (callbacks.onMuted) callbacks.onMuted();
      return false;
    }
    if (!('speechSynthesis' in window)) {
      if (callbacks.onUnsupported) callbacks.onUnsupported();
      return false;
    }

    this.stopSpeech();
    const sessionId = this._speechSessionId;

    const cleanText = String(text || '')
      .replace(/\s*\/\/\s*/g, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}✦❖•]/gu, ' ')
      .replace(/_+/g, ' blank ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanText) return false;

    const requestedLang = String(callbacks.lang || '').toLowerCase();
    const isCantonese = requestedLang.startsWith('zh') || requestedLang.startsWith('yue') || /[\u4e00-\u9fff]/.test(cleanText);
    const role = callbacks.role === 'student' ? 'student' : 'teacher';

    if (!this._preferredVoice || (isCantonese && !this._preferredZhTeacherVoice)) {
      this.#refreshVoices();
    }

    let voice = null;
    let langTag = 'en-GB';
    let pitch = 1.05;
    let finalRate = 0.97;

    if (isCantonese) {
      if (role === 'student') {
        voice = this._preferredZhStudentVoice || this._preferredZhTeacherVoice;
        pitch = typeof callbacks.pitch === 'number' ? callbacks.pitch : 1.28;
        finalRate = Math.max(0.94, Math.min(1.12, typeof rate === 'number' ? Math.max(rate, 1.0) : 1.03));
      } else {
        voice = this._preferredZhTeacherVoice;
        pitch = typeof callbacks.pitch === 'number' ? callbacks.pitch : 1.05;
        finalRate = Math.max(0.92, Math.min(1.08, typeof rate === 'number' ? Math.max(rate, 0.96) : 0.98));
      }
      langTag = voice?.lang || 'zh-HK';
    } else {
      voice = this._preferredVoice;
      pitch = typeof callbacks.pitch === 'number' ? callbacks.pitch : 1.05;
      const isSingleWord = !/\s/.test(cleanText);
      finalRate = isSingleWord
        ? 0.91
        : Math.max(0.93, Math.min(1.06, typeof rate === 'number' && rate >= 0.93 ? rate : 0.97));
      langTag = voice?.lang || 'en-GB';
    }

    const chunks = splitNaturalSentences(cleanText);
    if (chunks.length === 0) return false;

    const speakChunk = (idx) => {
      if (this._speechSessionId !== sessionId) return;
      if (idx >= chunks.length) {
        this._currentUtterance = null;
        this._activeUtterances = [];
        if (callbacks.onEnd) callbacks.onEnd();
        return;
      }

      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || langTag;
      } else {
        utter.lang = langTag;
      }
      utter.pitch = pitch;
      utter.rate = finalRate;

      utter.onstart = () => {
        if (this._speechSessionId === sessionId && idx === 0 && callbacks.onStart) {
          callbacks.onStart();
        }
      };

      const handleDone = () => {
        if (this._speechSessionId !== sessionId) return;
        this._activeUtterances = this._activeUtterances.filter((u) => u !== utter);
        if (idx + 1 < chunks.length) {
          this._speakTimer = setTimeout(() => {
            this._speakTimer = null;
            speakChunk(idx + 1);
          }, 85);
        } else {
          this._currentUtterance = null;
          if (callbacks.onEnd) callbacks.onEnd();
        }
      };

      utter.onend = handleDone;
      utter.onerror = handleDone;

      // Retain strong references to avoid iPadOS Safari premature GC mid-passage
      this._currentUtterance = utter;
      this._activeUtterances.push(utter);
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
      } catch (e) {
        handleDone();
      }
    };

    // Invoke chunk 0 synchronously inside the user gesture for iPadOS Safari
    speakChunk(0);
    return true;
  }
}
