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

    this.panelEl?.addEventListener('click', (e) => {
      if (e.target === this.panelEl) this.close();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.key === 'Escape') {
        this.close();
        return;
      }
      if (!this.answeredCurrent) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (typeof idx === 'number' && this.displayedOptions[idx]) {
          this.#handleSelect(this.displayedOptions[idx].origIdx);
        }
      } else if (e.key === 'Enter') {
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

  #sampleStageQuestions(pack, stageId, maxCount = 6) {
    const stageQs = pack.questions.filter((q) => q.stageId === stageId);
    const prog = this.store.getPackProgress(pack.id);
    const pendingIds = new Set(this.store.getPendingMistakes(pack.id).map((m) => m.questionId));
    const masteredSet = new Set(prog.masteredIds || []);

    const pendingBucket = [];
    const unmasteredBucket = [];
    const masteredBucket = [];
    stageQs.forEach((q) => {
      if (pendingIds.has(q.id)) pendingBucket.push(q);
      else if (!masteredSet.has(q.id)) unmasteredBucket.push(q);
      else masteredBucket.push(q);
    });

    const sampled = [
      ...this.#shuffleArray(pendingBucket),
      ...this.#shuffleArray(unmasteredBucket),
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
    this.answeredCurrent = true;
    const q = this.#currentQuestion();
    if (!q) return;

    const isCorrect = selectedOrigIdx === q.answer;
    const correctText = q.options[q.answer];
    const chosenText = q.options[selectedOrigIdx] || '';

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
      brokenCombo
    } = this.store.recordQuizAttempt({
      pack: this.pack,
      stage,
      question: q,
      chosenText,
      isCorrect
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
    if (q.oralModelAnswer) {
      oralBtn.classList.remove('hidden');
    } else {
      oralBtn.classList.add('hidden');
    }

    if (isCorrect) {
      if (comboStreak >= 2) this.audio.playCombo(comboStreak);
      else this.audio.playSuccess();
      feedbackIcon.textContent = comboStreak >= 5 ? '⚡' : (comboStreak >= 3 ? '🔥' : '🎉');
      feedbackTitle.className = 'feedback-box__title feedback-box__title--ok';
      const prefix = comboStreak >= 3 ? `🔥 ${comboStreak} 連擊 (${multiplierLabel})！` : '答啱啦！';
      const clearMsg = clearedMistake ? '（✨ 錯題清零額外送 +1 🍖寵物零食！）' : '';
      feedbackTitle.textContent = `${prefix}獲得 +${earnedBells} 💰、+${earnedStars} 🌟星幣 及工具補給！${clearMsg}`;
      if (unlockedFurniture) {
        this.onToast(unlockedFurniture.icon, `解鎖新 3D 家具【${unlockedFurniture.name}】！可返屋企擺設！`);
      }
    } else {
      this.audio.playWrong();
      feedbackIcon.textContent = '💡';
      feedbackTitle.className = 'feedback-box__title feedback-box__title--err';
      const breakNote = brokenCombo >= 2 ? `（🔥 ${brokenCombo} 連擊中斷，唔緊要，睇清解析再衝過！）` : '';
      feedbackTitle.textContent = `已記錄至「📓 學習日記・錯題時間軸」${breakNote}｜正解為 "${correctText}"：`;
    }

    this.onStageUpdated?.({ isCorrect, unlockedFurniture, comboStreak });
  }
}
