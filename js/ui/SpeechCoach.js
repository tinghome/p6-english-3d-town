/**
 * Dual-Engine Speech & Fluency Coach
 * Primary: Web Speech API (SpeechRecognition / webkitSpeechRecognition) + MediaRecorder local audio playback
 * Fallback: Clean timer-only guided practice when offline or microphone unavailable (e.g. headless tests / denied permission)
 */
export class SpeechCoach {
  constructor() {
    this.isActive = false;
    this.lang = 'en-GB';
    this.targetWords = [];
    this.trickyWords = [];
    this.maxSeconds = 90;
    this.elapsedSec = 0;

    this._timerId = null;
    this._recognition = null;
    this._mediaRecorder = null;
    this._mediaStream = null;
    this._chunks = [];
    this._audioUrl = null;
    this._audioEl = null;

    this._finalTranscript = '';
    this._interimTranscript = '';
    this._sttMode = 'pending'; // 'stt' | 'recorder-only' | 'timer-only'

    this._onTick = null;
    this._onTranscript = null;
    this._onStatus = null;
    this._onStop = null;
  }

  static tokenizeWords(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\-\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  async startSession({
    lang = 'en-GB',
    targetWords = [],
    trickyWords = [],
    maxSeconds = 90,
    onTick = null,
    onTranscript = null,
    onStatus = null,
    onStop = null
  } = {}) {
    this.cleanup();
    this.isActive = true;
    this.lang = lang;
    this.targetWords = Array.isArray(targetWords) ? targetWords : SpeechCoach.tokenizeWords(targetWords);
    this.trickyWords = Array.isArray(trickyWords) ? trickyWords : [];
    this.maxSeconds = Math.max(10, maxSeconds);
    this.elapsedSec = 0;
    this._finalTranscript = '';
    this._interimTranscript = '';
    this._sttMode = 'timer-only';

    this._onTick = onTick;
    this._onTranscript = onTranscript;
    this._onStatus = onStatus;
    this._onStop = onStop;

    this._onTick?.(0, this.maxSeconds);

    this._timerId = setInterval(() => {
      if (!this.isActive) return;
      this.elapsedSec += 1;
      this._onTick?.(this.elapsedSec, Math.max(0, this.maxSeconds - this.elapsedSec));
      if (this.elapsedSec >= this.maxSeconds) {
        this.stopSession(true);
      }
    }, 1000);

    let micReady = false;
    try {
      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!this.isActive) {
          stream.getTracks().forEach((t) => t.stop());
          return { mode: 'stopped' };
        }
        micReady = true;
        this._mediaStream = stream;
        this._sttMode = 'recorder-only';

        const preferredTypes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
        const mimeType = preferredTypes.find(
          (t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t)
        );
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        this._mediaRecorder = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) this._chunks.push(ev.data);
        };
        recorder.onstop = () => {
          if (this._chunks.length > 0) {
            const blob = new Blob(this._chunks, { type: recorder.mimeType || 'audio/webm' });
            if (this._audioUrl) URL.revokeObjectURL(this._audioUrl);
            this._audioUrl = URL.createObjectURL(blob);
            this._audioEl = new Audio(this._audioUrl);
          }
          this._emitDone(true);
        };
        recorder.start();
      }
    } catch (err) {
      micReady = false;
    }

    const RecClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micReady && RecClass) {
      try {
        this.#startRecognition(RecClass);
        this._sttMode = 'stt';
        this._onStatus?.('stt', '🎙️ 即時英語語音辨識＋錄音進行中… 保持自然語速同尾音咬字！');
        return { mode: 'stt' };
      } catch (e) {}
    }

    if (micReady) {
      this._onStatus?.(
        'recorder-only',
        '🎙️ 本地錄音＋計時模式進行中（離線或此瀏覽器未開即時字詞辨識，完成後可重播自我檢查！）'
      );
      return { mode: 'recorder-only' };
    }

    this._onStatus?.(
      'timer-only',
      '⏱️ 無咪高峰／計時演練模式：請配合 // 斷句大聲開聲練習，完成後按「完成演練」！'
    );
    return { mode: 'timer-only' };
  }

  #startRecognition(RecClass) {
    const rec = new RecClass();
    rec.lang = this.lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const alt = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalChunk += ` ${alt}`;
        else interimChunk += ` ${alt}`;
      }
      if (finalChunk.trim()) {
        this._finalTranscript = `${this._finalTranscript} ${finalChunk}`.trim();
      }
      this._interimTranscript = interimChunk.trim();
      this._onTranscript?.(this.evaluateTranscript());
    };

    rec.onerror = (ev) => {
      const errCode = ev?.error || '';
      if (['not-allowed', 'service-not-allowed', 'network', 'audio-capture'].includes(errCode)) {
        this._recognition = null;
        if (this._sttMode === 'stt') {
          this._sttMode = this._mediaRecorder ? 'recorder-only' : 'timer-only';
          this._onStatus?.(
            this._sttMode,
            '⏱️ 裝置目前離線或限制雲端辨識，已無縫保留本地錄音＋計時！'
          );
        }
      }
    };

    rec.onend = () => {
      // iOS Safari ends SpeechRecognition automatically on pauses; restart silently while active
      if (this.isActive && this._recognition === rec && this._sttMode === 'stt') {
        setTimeout(() => {
          if (this.isActive && this._recognition === rec && this._sttMode === 'stt') {
            try {
              rec.start();
            } catch (e) {}
          }
        }, 180);
      }
    };

    this._recognition = rec;
    rec.start();
  }

  evaluateTranscript() {
    const combined = `${this._finalTranscript} ${this._interimTranscript}`.trim();
    const spokenSet = new Set(SpeechCoach.tokenizeWords(combined));
    const uniqueTargets = [...new Set(this.targetWords)];
    const matchedCount = uniqueTargets.filter((w) => spokenSet.has(w)).length;
    const coveragePct = uniqueTargets.length > 0 ? Math.round((matchedCount / uniqueTargets.length) * 100) : 0;

    const matchedTricky = this.trickyWords
      .map((tw) => (typeof tw === 'string' ? tw : tw.word))
      .filter((w) => spokenSet.has(String(w || '').toLowerCase()));

    return {
      text: combined,
      wordCount: SpeechCoach.tokenizeWords(combined).length,
      coveragePct,
      matchedTricky
    };
  }

  stopSession(completed = true) {
    if (!this.isActive) return;
    this.isActive = false;

    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = null;
    }

    if (this._recognition) {
      const rec = this._recognition;
      this._recognition = null;
      try { rec.stop(); } catch (e) {}
    }

    const waitingRecorderStop = Boolean(this._mediaRecorder && this._mediaRecorder.state !== 'inactive');
    if (waitingRecorderStop) {
      try {
        this._mediaRecorder.stop();
      } catch (e) {
        this._emitDone(completed);
      }
    } else {
      this._emitDone(completed);
    }

    if (this._mediaStream) {
      this._mediaStream.getTracks().forEach((t) => t.stop());
      this._mediaStream = null;
    }
  }

  _emitDone(completed) {
    const evalRes = this.evaluateTranscript();
    this._onStop?.({
      completed,
      elapsedSec: this.elapsedSec,
      hasAudioPlayback: Boolean(this._audioUrl),
      mode: this._sttMode,
      transcript: evalRes
    });
  }

  hasAudioPlayback() {
    return Boolean(this._audioEl);
  }

  playRecording(onEnded, onError) {
    if (!this._audioEl) return false;
    this._audioEl.currentTime = 0;
    this._audioEl.onended = () => onEnded?.();
    this._audioEl.play().catch((err) => onError?.(err));
    return true;
  }

  stopPlayback() {
    if (this._audioEl) {
      try { this._audioEl.pause(); } catch (e) {}
    }
  }

  cleanup() {
    this.isActive = false;
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    if (this._recognition) {
      const rec = this._recognition;
      this._recognition = null;
      try { rec.abort?.(); } catch (e) {}
      try { rec.stop?.(); } catch (e) {}
    }
    if (this._mediaRecorder && this._mediaRecorder.state !== 'inactive') {
      try { this._mediaRecorder.stop(); } catch (e) {}
    }
    this._mediaRecorder = null;
    if (this._mediaStream) {
      this._mediaStream.getTracks().forEach((t) => t.stop());
      this._mediaStream = null;
    }
    if (this._audioEl) {
      try { this._audioEl.pause(); } catch (e) {}
      this._audioEl = null;
    }
    if (this._audioUrl) {
      URL.revokeObjectURL(this._audioUrl);
      this._audioUrl = null;
    }
    this._chunks = [];
    this._finalTranscript = '';
    this._interimTranscript = '';
  }
}
