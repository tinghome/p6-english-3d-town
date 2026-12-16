import { getHKTDateString } from './GameStore.js';

export class QuizModal {
  constructor({ store, audio, onClose, onStageUpdated, onToast }) {
    this.store = store;
    this.audio = audio;
    this.onClose = onClose;
    this.onStageUpdated = onStageUpdated;
    this.onToast = onToast;

    this.pack = null;
    this.activeStage = null;
    this.mode = 'STAGE'; // 'STAGE' | 'FILTER' | 'MISTAKES'
    this.questions = [];
    this.currentIndex = 0;
    this.answeredCurrent = false;
    this.displayedOptions = [];
    this.oralState = {
      mediaRecorder: null,
      mediaStream: null,
      chunks: [],
      audioUrl: null,
      audioEl: null,
      timerId: null,
      remainingSec: 45,
      isRecording: false,
      hasCompletedPractice: false
    };

    this.panelEl = document.getElementById('quiz-panel');
    this.#bindEvents();
  }

  #bindEvents() {
    document.getElementById('btn-close-quiz-walk')?.addEventListener('click', () => this.close());
    document.getElementById('btn-read-question')?.addEventListener('click', () => {
      const q = this.#currentQuestion();
      if (!q) return;
      const ok = this.audio.speak(q.prompt, 0.94, {
        onMuted: () => this.onToast('🔇', '目前為靜音模式，請先開啟音效再朗讀！')
      });
      if (!ok && this.audio.isSoundEnabled()) {
        this.onToast('🔇', '此瀏覽器暫不支援語音朗讀');
      }
    });

    document.getElementById('btn-toggle-note-detail')?.addEventListener('click', () => {
      document.getElementById('house-note-banner')?.classList.toggle('hidden');
    });

    document.getElementById('btn-play-audio')?.addEventListener('click', () => {
      const q = this.#currentQuestion();
      if (q?.listeningScript) this.#speakBroadcast(q.listeningScript, 0.95);
    });

    document.getElementById('btn-play-slow')?.addEventListener('click', () => {
      const q = this.#currentQuestion();
      if (q?.listeningScript) this.#speakBroadcast(q.listeningScript, 0.82);
    });

    document.getElementById('btn-toggle-script')?.addEventListener('click', () => {
      document.getElementById('listening-script-box')?.classList.toggle('hidden');
    });

    document.getElementById('btn-play-oral-model')?.addEventListener('click', () => {
      const q = this.#currentQuestion();
      if (q?.oralModelAnswer) {
        this.audio.speak(q.oralModelAnswer, 0.94, {
          onMuted: () => this.onToast('🔇', '目前為靜音模式，請先開啟音效再聽示範發音！')
        });
      }
    });

    document.getElementById('btn-prev-question')?.addEventListener('click', () => {
      if (this.questions.length === 0) return;
      this.currentIndex = (this.currentIndex - 1 + this.questions.length) % this.questions.length;
      this.#renderQuestion();
    });

    document.getElementById('btn-next-question')?.addEventListener('click', () => {
      if (this.mode === 'MISTAKES') {
        const pendingIds = new Set(this.store.getPendingMistakes(this.pack.id).map((m) => m.questionId));
        this.questions = this.pack.questions.filter((q) => pendingIds.has(q.id));
        if (this.questions.length === 0) {
          this.onToast('🎉', '太棒了！本單元待溫習錯題已全部清零！');
          this.close();
          return;
        }
      }
      if (this.questions.length === 0) return;
      this.currentIndex = (this.currentIndex + 1) % this.questions.length;
      this.#renderQuestion();
    });

    document.getElementById('btn-submit-spell')?.addEventListener('click', () => this.#submitSpelling());
    document.getElementById('btn-fallback-mc')?.addEventListener('click', () => {
      document.getElementById('spelling-box')?.classList.add('hidden');
      document.getElementById('options-grid')?.classList.remove('hidden');
      const modeBadge = document.getElementById('q-mode-badge');
      if (modeBadge) modeBadge.textContent = '💡 選項提示';
    });

    document.getElementById('btn-oral-record')?.addEventListener('click', () => this.#startOralRecording());
    document.getElementById('btn-oral-stop')?.addEventListener('click', () => this.#stopOralRecording(true));
    document.getElementById('btn-oral-playback')?.addEventListener('click', () => this.#playbackOralRecording());
    document.getElementById('btn-oral-claim')?.addEventListener('click', () => this.#claimOralBonus());

    document.querySelectorAll('[data-oral-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('is-active');
        this.audio.playPop();
      });
    });

    this.panelEl?.addEventListener('click', (e) => {
      if (e.target === this.panelEl) this.close();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.key === 'Escape') {
        this.close();
        return;
      }
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || Boolean(e.target?.isContentEditable);
      if (isTyping) {
        if (e.key === 'Enter' && e.target?.id === 'spelling-input' && !this.answeredCurrent) {
          e.preventDefault();
          this.#submitSpelling();
        }
        return;
      }
      const optionsHidden = document.getElementById('options-grid')?.classList.contains('hidden');
      if (!this.answeredCurrent && !optionsHidden) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (typeof idx === 'number' && this.displayedOptions[idx]) {
          this.#handleSelect(this.displayedOptions[idx].origIdx);
        }
      } else if (this.answeredCurrent && e.key === 'Enter') {
        document.getElementById('btn-next-question')?.click();
      }
    });
  }

  isOpen() {
    return Boolean(this.panelEl && !this.panelEl.classList.contains('hidden'));
  }

  #shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  #isRecentQuestion(q, todayStr = getHKTDateString()) {
    const match = typeof q?.id === 'string' ? q.id.match(/_(20\d{6})_/) : null;
    if (!match) return false;
    const raw = match[1];
    const qDate = new Date(`${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T00:00:00Z`);
    const refDate = new Date(`${todayStr}T00:00:00Z`);
    if (Number.isNaN(qDate.getTime()) || Number.isNaN(refDate.getTime())) return false;
    const diffDays = (refDate.getTime() - qDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 14;
  }

  #sampleStageQuestions(pack, stageId, maxCount = 6) {
    const todayStr = getHKTDateString();
    const stageQs = pack.questions.filter((q) => q.stageId === stageId);
    const prog = this.store.getPackProgress(pack.id);
    const pendingIds = new Set(this.store.getPendingMistakes(pack.id).map((m) => m.questionId));
    const masteredSet = new Set(prog.masteredIds || []);

    const recentUnmasteredBucket = [];
    const pendingBucket = [];
    const otherUnmasteredBucket = [];
    const masteredBucket = [];
    stageQs.forEach((q) => {
      const isMastered = masteredSet.has(q.id);
      if (!isMastered && this.#isRecentQuestion(q, todayStr)) recentUnmasteredBucket.push(q);
      else if (pendingIds.has(q.id)) pendingBucket.push(q);
      else if (!isMastered) otherUnmasteredBucket.push(q);
      else masteredBucket.push(q);
    });

    const sampled = [
      ...this.#shuffleArray(recentUnmasteredBucket),
      ...this.#shuffleArray(pendingBucket),
      ...this.#shuffleArray(otherUnmasteredBucket),
      ...this.#shuffleArray(masteredBucket)
    ];
    return sampled.slice(0, maxCount);
  }

  openStage(pack, stage, showNotesFirst = false) {
    this.pack = pack;
    this.activeStage = stage;
    this.mode = 'STAGE';
    this.questions = this.#sampleStageQuestions(pack, stage.id, 6);
    this.currentIndex = 0;
    this.#renderHeaderAndNotes(stage, showNotesFirst);
    this.#showModal();
  }

  openFiltered(pack, partGroup, titleLabel = null) {
    this.pack = pack;
    this.mode = partGroup === 'MISTAKES' ? 'MISTAKES' : 'FILTER';

    if (partGroup === 'MISTAKES') {
      const pendingIds = new Set(this.store.getPendingMistakes(pack.id).map((m) => m.questionId));
      this.questions = this.#shuffleArray(pack.questions.filter((q) => pendingIds.has(q.id)));
      if (this.questions.length === 0) {
        this.onToast('🎉', '目前待溫習錯題本是空的！繼續保持滿分狀態！');
        return false;
      }
    } else if (partGroup === 'ALL') {
      this.questions = this.#shuffleArray(pack.questions);
    } else {
      this.questions = this.#shuffleArray(pack.questions.filter((q) => q.partGroup === partGroup));
    }

    if (this.questions.length === 0) {
      this.onToast('ℹ️', '此分類暫時未有題目。');
      return false;
    }

    const firstStage = pack.stages.find((s) => s.id === this.questions[0].stageId) || pack.stages[0];
    this.activeStage = firstStage;
    this.currentIndex = 0;

    const customStage = {
      ...firstStage,
      icon: partGroup === 'MISTAKES' ? '📋' : '📚',
      stageTitle: titleLabel || (partGroup === 'MISTAKES' ? `${pack.shortLabel}・錯題清零特訓` : `${pack.shortLabel}・專項特訓`)
    };
    this.#renderHeaderAndNotes(customStage, false);
    this.#showModal();
    return true;
  }

  #showModal() {
    this.panelEl?.classList.remove('hidden');
    this.#renderQuestion();
    this.audio.playPop();
    this.onStageUpdated?.();
  }

  close() {
    this.#cleanupOralCoach();
    this.audio.stopSpeech();
    this.panelEl?.classList.add('hidden');
    this.onClose?.(this.activeStage);
  }

  #currentQuestion() {
    if (this.questions.length === 0) return null;
    return this.questions[this.currentIndex % this.questions.length];
  }

  #renderHeaderAndNotes(stage, showNotesFirst) {
    document.getElementById('npc-emoji').textContent = stage.icon || '📘';
    document.getElementById('npc-name').textContent = stage.stageTitle || stage.shopName;
    document.getElementById('npc-greeting').textContent = `🐾 ${stage.npcGreeting || '完成題目即可賺取鈴錢與補給品！'}`;
    document.getElementById('current-house-icon').textContent = stage.icon || '📘';
    document.getElementById('current-house-title').textContent = `📘 ${stage.shopName}・重溫重點`;

    const noteContent = document.getElementById('house-note-content');
    noteContent.innerHTML = '';
    (stage.notes || []).forEach((note) => {
      const card = document.createElement('div');
      card.className = 'note-item selectable-text';
      const title = document.createElement('div');
      title.className = 'note-item__title';
      title.textContent = `${note.icon || '📌'} ${note.title}`;
      const body = document.createElement('div');
      body.textContent = note.body;
      card.append(title, body);
      if (note.highlight) {
        const hl = document.createElement('div');
        hl.className = 'note-item__highlight';
        hl.textContent = `⚡ ${note.highlight}`;
        card.appendChild(hl);
      }
      noteContent.appendChild(card);
    });

    const banner = document.getElementById('house-note-banner');
    if (showNotesFirst) banner.classList.remove('hidden');
    else banner.classList.add('hidden');
  }

  #speakBroadcast(scriptText, rate) {
    const statusEl = document.getElementById('listening-status');
    const started = this.audio.speak(scriptText, rate, {
      onStart: () => {
        if (statusEl) statusEl.textContent = '🔊 正在播放英語廣播／提問... 請留心關鍵字！';
      },
      onEnd: () => {
        if (statusEl) statusEl.textContent = '✅ 播放完畢，可隨時重聽或作答。';
      },
      onMuted: () => {
        if (statusEl) statusEl.textContent = '🔇 目前為靜音模式，請按頂部音效掣開啟聲音！';
      },
      onUnsupported: () => {
        document.getElementById('listening-script-box')?.classList.remove('hidden');
      }
    });
    if (started) this.audio.playPop();
  }

  #syncComboBadge() {
    const badge = document.getElementById('quiz-combo-badge');
    if (!badge) return;
    const streak = this.store.getTown().comboStreak || 0;
    if (streak < 2) {
      badge.classList.add('hidden');
      badge.classList.remove('combo-pill--fever');
      return;
    }
    const mult = streak >= 5 ? '2.0x ⚡ FEVER!' : (streak >= 3 ? '1.5x' : '1.0x');
    badge.textContent = `🔥 Combo x${streak} (${mult})`;
    badge.classList.remove('hidden');
    badge.classList.toggle('combo-pill--fever', streak >= 5);
  }

  #renderQuestion() {
    this.#cleanupOralCoach();
    this.audio.stopSpeech();
    this.answeredCurrent = false;
    this.#syncComboBadge();
    const q = this.#currentQuestion();
    if (!q) return;

    const stage = this.pack.stages.find((s) => s.id === q.stageId) || this.activeStage;
    if (stage && this.mode !== 'STAGE') {
      this.#renderHeaderAndNotes({
        ...stage,
        icon: this.mode === 'MISTAKES' ? '📋' : stage.icon,
        stageTitle: this.mode === 'MISTAKES' ? `錯題清零｜${stage.shopName}` : `${this.pack.shortLabel}｜${stage.shopName}`
      }, false);
    }

    const newBadge = document.getElementById('q-new-badge');
    if (newBadge) {
      newBadge.classList.toggle('hidden', !this.#isRecentQuestion(q));
    }

    const modeBadge = document.getElementById('q-mode-badge');
    const qMode = (q.questionMode || 'MC').toUpperCase();
    if (modeBadge) {
      if (qMode === 'SPELL') {
        modeBadge.textContent = '⌨️ 拼寫挑戰';
        modeBadge.classList.remove('hidden');
      } else if (qMode === 'ORAL_READ') {
        modeBadge.textContent = '🎙️ 朗讀教練';
        modeBadge.classList.remove('hidden');
      } else {
        modeBadge.classList.add('hidden');
      }
    }

    document.getElementById('q-part-badge').textContent = `▲ ${q.partBadge || q.partGroup}`;
    document.getElementById('q-category-badge').textContent = q.category || '';
    document.getElementById('q-progress').textContent = `${this.currentIndex + 1} / ${this.questions.length}`;

    const listenBar = document.getElementById('listening-bar');
    const scriptBox = document.getElementById('listening-script-box');
    const statusEl = document.getElementById('listening-status');
    if (q.listeningScript) {
      listenBar.classList.remove('hidden');
      scriptBox.classList.add('hidden');
      scriptBox.textContent = `📻 Verbatim Script: "${q.listeningScript}"`;
      if (statusEl) statusEl.textContent = '點擊右方播放英語錄音，留意時序、細節或追問要點';
    } else {
      listenBar.classList.add('hidden');
    }

    const contextBox = document.getElementById('context-passage-box');
    if (q.contextPassage) {
      contextBox.classList.remove('hidden');
      contextBox.textContent = q.contextPassage;
    } else {
      contextBox.classList.add('hidden');
    }

    document.getElementById('feedback-box').classList.add('hidden');
    document.getElementById('btn-play-oral-model').classList.add('hidden');
    document.getElementById('question-text').textContent = q.prompt;

    // True Fisher-Yates shuffle
    const indexed = q.options.map((text, idx) => ({ text, origIdx: idx }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    this.displayedOptions = indexed;

    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';
    const labels = ['A', 'B', 'C', 'D'];
    const btnClasses = ['btn-blue', 'btn-red', 'btn-green', 'btn-amber'];

    indexed.forEach((optObj, dispIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.origIdx = String(optObj.origIdx);
      btn.className = `btn-3d ${btnClasses[dispIdx % 4]} option-btn`;
      btn.textContent = `[${labels[dispIdx]}] ${optObj.text}`;
      btn.addEventListener('click', () => this.#handleSelect(optObj.origIdx));
      grid.appendChild(btn);
    });

    // Spelling mode visibility
    const spellBox = document.getElementById('spelling-box');
    const spellInput = document.getElementById('spelling-input');
    const submitSpellBtn = document.getElementById('btn-submit-spell');
    const fallbackBtn = document.getElementById('btn-fallback-mc');
    if (spellBox && spellInput) {
      if (qMode === 'SPELL') {
        spellBox.classList.remove('hidden');
        grid.classList.add('hidden');
        spellInput.value = '';
        spellInput.disabled = false;
        if (submitSpellBtn) submitSpellBtn.disabled = false;
        if (fallbackBtn) fallbackBtn.disabled = false;
      } else {
        spellBox.classList.add('hidden');
        grid.classList.remove('hidden');
      }
    }

    // Immediate Oral Coach display for ORAL_READ prompts
    const oralCoachBox = document.getElementById('oral-coach-box');
    if (oralCoachBox) {
      if (qMode === 'ORAL_READ') {
        this.#prepareOralCoach(q);
        oralCoachBox.classList.remove('hidden');
      } else {
        oralCoachBox.classList.add('hidden');
      }
    }
  }

  #normalizeSpell(text) {
    return (text || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  #submitSpelling() {
    if (this.answeredCurrent) return;
    const q = this.#currentQuestion();
    const spellInput = document.getElementById('spelling-input');
    if (!q || !spellInput) return;

    const raw = spellInput.value.trim();
    if (!raw) {
      this.onToast('⌨️', '請先輸入英文詞彙或短語再提交！');
      spellInput.focus();
      return;
    }

    const expected = q.options[q.answer];
    const isCorrect = this.#normalizeSpell(raw) === this.#normalizeSpell(expected);
    spellInput.disabled = true;
    const submitSpellBtn = document.getElementById('btn-submit-spell');
    const fallbackBtn = document.getElementById('btn-fallback-mc');
    if (submitSpellBtn) submitSpellBtn.disabled = true;
    if (fallbackBtn) fallbackBtn.disabled = true;

    this.#finalizeAnswer({
      isCorrect,
      selectedOrigIdx: isCorrect ? q.answer : -1,
      chosenText: raw,
      spellCorrect: isCorrect
    });
  }

  #fillBlanks(prompt, answerText) {
    if (!prompt.includes('________')) return prompt;
    const parts = answerText.includes(' ... ') ? answerText.split(' ... ') : [answerText];
    let idx = 0;
    return prompt.replace(/________/g, () => {
      const replacement = parts[idx] !== undefined ? parts[idx] : parts[parts.length - 1];
      idx += 1;
      return `[ ${replacement} ]`;
    });
  }

  #handleSelect(selectedOrigIdx) {
    if (this.answeredCurrent) return;
    const q = this.#currentQuestion();
    if (!q) return;
    const isCorrect = selectedOrigIdx === q.answer;
    const chosenText = q.options[selectedOrigIdx] || '';
    this.#finalizeAnswer({
      isCorrect,
      selectedOrigIdx,
      chosenText,
      spellCorrect: false
    });
  }

  #finalizeAnswer({ isCorrect, selectedOrigIdx, chosenText, spellCorrect }) {
    if (this.answeredCurrent) return;
    this.answeredCurrent = true;
    const q = this.#currentQuestion();
    if (!q) return;

    const correctText = q.options[q.answer];
    document.getElementById('question-text').textContent = this.#fillBlanks(q.prompt, correctText);

    const buttons = document.getElementById('options-grid').querySelectorAll('button');
    buttons.forEach((btn) => {
      btn.disabled = true;
      const oIdx = parseInt(btn.dataset.origIdx, 10);
      if (oIdx === q.answer) {
        btn.className = 'btn-3d btn-green option-btn is-correct';
      } else if (oIdx === selectedOrigIdx && !isCorrect) {
        btn.className = 'btn-3d btn-red option-btn is-wrong';
      } else {
        btn.classList.add('is-dimmed');
      }
    });

    const stage = this.pack.stages.find((s) => s.id === q.stageId) || this.activeStage;
    const {
      unlockedFurniture,
      comboStreak,
      multiplierLabel,
      earnedBells,
      earnedStars,
      clearedMistake,
      recoveryProgress,
      brokenCombo
    } = this.store.recordQuizAttempt({
      pack: this.pack,
      stage,
      question: q,
      chosenText,
      isCorrect,
      spellCorrect
    });

    this.#syncComboBadge();

    const feedbackBox = document.getElementById('feedback-box');
    const feedbackIcon = document.getElementById('feedback-icon');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackExp = document.getElementById('feedback-explanation');
    const bilingual = this.store.getProfile().bilingualMode !== false;

    feedbackBox.classList.remove('hidden');
    feedbackExp.textContent = bilingual
      ? `${q.explanationZh}\n🇬🇧 ${q.explanationEn || ''}`.trim()
      : (q.explanationEn || q.explanationZh);

    const oralBtn = document.getElementById('btn-play-oral-model');
    const oralCoachBox = document.getElementById('oral-coach-box');
    if (q.oralModelAnswer) {
      oralBtn.classList.remove('hidden');
      if (oralCoachBox && oralCoachBox.classList.contains('hidden')) {
        this.#prepareOralCoach(q);
        oralCoachBox.classList.remove('hidden');
      }
    } else {
      oralBtn.classList.add('hidden');
    }

    if (isCorrect) {
      if (comboStreak >= 2) this.audio.playCombo(comboStreak);
      else this.audio.playSuccess();
      feedbackIcon.textContent = comboStreak >= 5 ? '⚡' : (comboStreak >= 3 ? '🔥' : '🎉');
      feedbackTitle.className = 'feedback-box__title feedback-box__title--ok';
      const prefix = comboStreak >= 3 ? `🔥 ${comboStreak} 連擊 (${multiplierLabel})！` : '答啱啦！';
      const spellNote = spellCorrect ? '（⌨️ 拼寫挑戰額外 +1🌟！）' : '';
      let recoveryNote = '';
      if (clearedMistake) recoveryNote = '（✨ 連續答對 2/2 錯題清零，額外送 +1 🍖零食！）';
      else if (recoveryProgress) recoveryNote = `（🔁 錯題康復 ${recoveryProgress}：下次再答對即完全清零！）`;

      feedbackTitle.textContent = `${prefix}獲得 +${earnedBells} 💰、+${earnedStars} 🌟星幣 及工具補給！${spellNote}${recoveryNote}`;
      if (unlockedFurniture) {
        this.onToast(unlockedFurniture.icon, `解鎖新 3D 家具【${unlockedFurniture.name}】！可返屋企擺設！`);
      }
    } else {
      this.audio.playWrong();
      feedbackIcon.textContent = '💡';
      feedbackTitle.className = 'feedback-box__title feedback-box__title--err';
      const breakNote = brokenCombo >= 2 ? `（🔥 ${brokenCombo} 連擊中斷，唔緊要，睇清解析再衝過！）` : '';
      feedbackTitle.textContent = `已記錄至「📓 學習日記・錯題時間軸（須連對 2 次清零）」${breakNote}｜正解為 "${correctText}"：`;
    }

    this.onStageUpdated?.({ isCorrect, unlockedFurniture, comboStreak });
  }

  #cleanupOralCoach() {
    if (this.oralState.timerId) {
      clearInterval(this.oralState.timerId);
      this.oralState.timerId = null;
    }
    if (this.oralState.mediaRecorder && this.oralState.mediaRecorder.state !== 'inactive') {
      try {
        this.oralState.mediaRecorder.stop();
      } catch (e) {}
    }
    if (this.oralState.mediaStream) {
      this.oralState.mediaStream.getTracks().forEach((t) => t.stop());
      this.oralState.mediaStream = null;
    }
    if (this.oralState.audioEl) {
      try {
        this.oralState.audioEl.pause();
      } catch (e) {}
      this.oralState.audioEl = null;
    }
    if (this.oralState.audioUrl) {
      URL.revokeObjectURL(this.oralState.audioUrl);
      this.oralState.audioUrl = null;
    }
    this.oralState.mediaRecorder = null;
    this.oralState.chunks = [];
    this.oralState.isRecording = false;
    this.oralState.hasCompletedPractice = false;
    this.oralState.remainingSec = 45;
  }

  #prepareOralCoach(q) {
    this.#cleanupOralCoach();
    const timerEl = document.getElementById('oral-timer-label');
    const statusEl = document.getElementById('oral-coach-status');
    const recBtn = document.getElementById('btn-oral-record');
    const stopBtn = document.getElementById('btn-oral-stop');
    const playBtn = document.getElementById('btn-oral-playback');
    const claimBtn = document.getElementById('btn-oral-claim');

    const todayStr = getHKTDateString();
    const todayData = this.store.state.journal?.days?.[todayStr];
    const alreadyClaimed = Boolean(todayData && Array.isArray(todayData.oralBonusIds) && todayData.oralBonusIds.includes(q.id));

    if (timerEl) timerEl.textContent = '⏱️ 45s';
    if (statusEl) {
      statusEl.textContent = q.questionMode === 'ORAL_READ'
        ? '請先按「開始 45 秒錄音」配合 // 停頓朗讀上方英文段落，或先完成選項！'
        : '按下開始 45 秒口試錄音，重播自評完成後可領取獎勵！';
    }
    if (recBtn) {
      recBtn.disabled = false;
      recBtn.textContent = '🎙️ 開始 45 秒錄音';
    }
    if (stopBtn) stopBtn.disabled = true;
    if (playBtn) playBtn.disabled = true;
    if (claimBtn) {
      claimBtn.disabled = alreadyClaimed || !this.oralState.hasCompletedPractice;
      claimBtn.textContent = alreadyClaimed ? '✅ 今日已領獎勵' : '🌟 領取 +2🌟 / +80💰';
    }
    document.querySelectorAll('[data-oral-check]').forEach((b) => b.classList.remove('is-active'));
  }

  async #startOralRecording() {
    if (this.oralState.isRecording) return;
    const q = this.#currentQuestion();
    if (!q) return;

    this.audio.stopSpeech();
    if (this.oralState.audioEl) {
      try { this.oralState.audioEl.pause(); } catch (e) {}
      this.oralState.audioEl = null;
    }
    if (this.oralState.audioUrl) {
      URL.revokeObjectURL(this.oralState.audioUrl);
      this.oralState.audioUrl = null;
    }

    this.oralState.isRecording = true;
    this.oralState.chunks = [];
    this.oralState.remainingSec = 45;

    const timerEl = document.getElementById('oral-timer-label');
    const statusEl = document.getElementById('oral-coach-status');
    const recBtn = document.getElementById('btn-oral-record');
    const stopBtn = document.getElementById('btn-oral-stop');
    const playBtn = document.getElementById('btn-oral-playback');
    if (recBtn) recBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
    if (playBtn) playBtn.disabled = true;
    if (timerEl) timerEl.textContent = '🔴 45s';

    this.oralState.timerId = setInterval(() => {
      this.oralState.remainingSec -= 1;
      if (timerEl) timerEl.textContent = `🔴 ${Math.max(0, this.oralState.remainingSec)}s`;
      if (this.oralState.remainingSec <= 0) {
        this.#stopOralRecording(true);
      }
    }, 1000);

    try {
      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!this.oralState.isRecording) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        this.oralState.mediaStream = stream;
        const preferredTypes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
        const mimeType = preferredTypes.find((t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t));
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        this.oralState.mediaRecorder = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) this.oralState.chunks.push(ev.data);
        };
        recorder.onstop = () => {
          if (this.oralState.chunks.length > 0) {
            const blob = new Blob(this.oralState.chunks, { type: recorder.mimeType || 'audio/webm' });
            this.oralState.audioUrl = URL.createObjectURL(blob);
            this.oralState.audioEl = new Audio(this.oralState.audioUrl);
            if (playBtn) playBtn.disabled = false;
          }
        };
        recorder.start();
        if (statusEl) statusEl.textContent = '🔴 錄音進行中… 留意語速、// 停頓同清晰尾音！';
      } else if (statusEl) {
        statusEl.textContent = '⏱️ 計時練習模式（瀏覽器無錄音權限）：請大聲朗讀！完成後可領獎勵。';
      }
    } catch (e) {
      if (statusEl) {
        statusEl.textContent = '⏱️ 無咪高峰／計時練習模式：請配合 // 停頓大聲朗讀 45 秒，完成後按「完成練習」！';
      }
    }
  }

  #stopOralRecording(completed = true) {
    if (this.oralState.timerId) {
      clearInterval(this.oralState.timerId);
      this.oralState.timerId = null;
    }
    this.oralState.isRecording = false;
    if (this.oralState.mediaRecorder && this.oralState.mediaRecorder.state !== 'inactive') {
      try { this.oralState.mediaRecorder.stop(); } catch (e) {}
    }
    if (this.oralState.mediaStream) {
      this.oralState.mediaStream.getTracks().forEach((t) => t.stop());
      this.oralState.mediaStream = null;
    }

    const q = this.#currentQuestion();
    const timerEl = document.getElementById('oral-timer-label');
    const statusEl = document.getElementById('oral-coach-status');
    const recBtn = document.getElementById('btn-oral-record');
    const stopBtn = document.getElementById('btn-oral-stop');
    const claimBtn = document.getElementById('btn-oral-claim');

    if (completed) {
      this.oralState.hasCompletedPractice = true;
    }
    if (timerEl) timerEl.textContent = '✅ 已完成';
    if (statusEl) {
      statusEl.textContent = this.oralState.audioUrl || this.oralState.chunks.length > 0
        ? '✅ 錄音完成！可撳「重播自己把聲」自我檢視並領取獎勵！'
        : '✅ 計時練習完成！勾選下方自評項目並領取獎勵！';
    }
    if (recBtn) {
      recBtn.disabled = false;
      recBtn.textContent = '🔄 重新練習 45 秒';
    }
    if (stopBtn) stopBtn.disabled = true;

    const todayStr = getHKTDateString();
    const todayData = this.store.state.journal?.days?.[todayStr];
    const alreadyClaimed = Boolean(q && todayData && Array.isArray(todayData.oralBonusIds) && todayData.oralBonusIds.includes(q.id));
    if (claimBtn) {
      claimBtn.disabled = !completed || alreadyClaimed;
      claimBtn.textContent = alreadyClaimed ? '✅ 今日已領獎勵' : '🌟 領取 +2🌟 / +80💰';
    }
  }

  #playbackOralRecording() {
    if (!this.oralState.audioEl) return;
    this.audio.stopSpeech();
    this.oralState.audioEl.currentTime = 0;
    this.oralState.audioEl.play().catch(() => {
      this.onToast('🔇', '瀏覽器暫時無法重播該音訊檔');
    });
  }

  #claimOralBonus() {
    const q = this.#currentQuestion();
    if (!q || !this.oralState.hasCompletedPractice) return;
    const res = this.store.claimOralCoachBonus(q.id);
    const claimBtn = document.getElementById('btn-oral-claim');
    if (res.granted) {
      this.audio.playCombo(3);
      if (claimBtn) {
        claimBtn.disabled = true;
        claimBtn.textContent = '✅ 今日已領獎勵';
      }
      this.onToast('🎙️', `完成 45 秒英語口試練習！獲得 +${res.earnedStars} 🌟星幣、+${res.earnedBells} 💰`);
      this.onStageUpdated?.({ isCorrect: true, oralBonus: true, comboStreak: this.store.getTown().comboStreak });
    } else {
      if (claimBtn) {
        claimBtn.disabled = true;
        claimBtn.textContent = '✅ 今日已領獎勵';
      }
      this.onToast('ℹ️', '此題今日已領取過口試獎勵，明日可再練習領賞！');
    }
  }
}
