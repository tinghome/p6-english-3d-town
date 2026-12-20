import { WeekPackLoader } from './WeekPackLoader.js';

export class InterviewMissionModal {
  constructor({ store, audio, speechCoach, onClose, onMissionUpdated, onOpenSummary, onToast }) {
    this.store = store;
    this.audio = audio;
    this.speechCoach = speechCoach;
    this.onClose = onClose;
    this.onMissionUpdated = onMissionUpdated;
    this.onOpenSummary = onOpenSummary;
    this.onToast = onToast;

    this.weekPack = null;
    this.mission = null;
    this.step = 'COACH_TIP'; // 'COACH_TIP' | 'PRACTICE' | 'REFLECTION'

    // Sub-states
    this.showChunks = true;
    this.enPhase = 'READING'; // 'READING' | 'QA'
    this.qaIndex = 0;
    this.groupRoundIndex = 0;
    this.groupChosenQuality = null;
    this.etiquetteIdx = 0;
    this.completedCheckpoints = new Set();
    this.reflectionChecked = new Set();
    this.earnedBonusStars = 0;
    this.totalPracticeSec = 0;
    this.sessionStartedAtMs = 0;

    this.modalEl = document.getElementById('mission-modal');
    this.#bindGlobal();
  }

  #bindGlobal() {
    document.getElementById('btn-close-mission')?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });
  }

  isOpen() {
    return Boolean(this.modalEl && !this.modalEl.classList.contains('hidden'));
  }

  openMission(weekPack, mission) {
    this.speechCoach.cleanup();
    this.audio.stopSpeech();

    this.weekPack = weekPack;
    this.mission = mission;
    this.step = 'COACH_TIP';
    this.showChunks = true;
    this.enPhase = 'READING';
    this.qaIndex = 0;
    this.groupRoundIndex = 0;
    this.groupChosenQuality = null;
    this.etiquetteIdx = 0;
    this.completedCheckpoints = new Set();
    this.reflectionChecked = new Set();
    this.earnedBonusStars = 0;
    this.totalPracticeSec = 0;
    this.sessionStartedAtMs = performance.now();

    this.modalEl?.classList.remove('hidden');
    this.audio.playPop();
    this.render();
    this.onMissionUpdated?.();
  }

  close() {
    this.speechCoach.cleanup();
    this.audio.stopSpeech();
    this.modalEl?.classList.add('hidden');
    this.onClose?.(this.mission);
  }

  #typeLabel(missionType) {
    if (missionType === 'ENGLISH_INDIVIDUAL') return '🎙️ Part i｜英語個人面見';
    if (missionType === 'CANTONESE_GROUP') return '💬 Part ii｜粵語小組討論';
    return '🎀 禮儀與時事檢視';
  }

  #fmt(text) {
    return WeekPackLoader.interpolateProfile(text, this.store.getProfile());
  }

  render() {
    if (!this.mission) return;
    const m = this.mission;
    const prog = this.store.getWeekProgress(this.weekPack.id);
    const isDone = prog.completedMissionIds.includes(m.id);

    const iconEl = document.getElementById('mission-header-icon');
    const titleEl = document.getElementById('mission-header-title');
    const subEl = document.getElementById('mission-header-sub');
    const badgeEl = document.getElementById('mission-step-badge');
    const bodyEl = document.getElementById('mission-body');

    if (iconEl) iconEl.textContent = m.icon || '🎙️';
    if (titleEl) titleEl.textContent = m.missionTitle || m.shopName;
    if (subEl) subEl.textContent = `${this.#typeLabel(m.missionType)} • 約 ${m.estimatedMins || 12} 分鐘${isDone ? ' • ✅ 本週已完成' : ''}`;
    if (badgeEl) {
      badgeEl.textContent = this.step === 'COACH_TIP'
        ? 'Step 1/3：啟導錦囊'
        : (this.step === 'PRACTICE' ? 'Step 2/3：實戰演練' : 'Step 3/3：自評達標');
    }

    if (!bodyEl) return;
    bodyEl.innerHTML = '';

    if (this.step === 'COACH_TIP') {
      this.#renderPreCoachTip(bodyEl, m);
    } else if (this.step === 'PRACTICE') {
      if (m.missionType === 'ENGLISH_INDIVIDUAL') this.#renderEnglishPractice(bodyEl, m);
      else if (m.missionType === 'CANTONESE_GROUP') this.#renderCantoneseGroup(bodyEl, m);
      else this.#renderEtiquetteCheckpoints(bodyEl, m);
    } else {
      this.#renderReflectionCard(bodyEl, m);
    }
  }

  #renderPreCoachTip(container, m) {
    const tip = m.preCoachTip || {};
    const card = document.createElement('div');
    card.className = 'coach-tip-card selectable-text';

    const title = document.createElement('h3');
    title.className = 'modal-card__title';
    title.textContent = `💡 ${tip.title || '30 秒啟導錦囊'}`;

    const blocks = [
      { label: '🎯 點解考官會咁問？', text: tip.whyAsked || '' },
      { label: '🧱 滿分答題結構', text: tip.howToStructure || '' },
      { label: '⚡ 今日特別提醒', text: tip.keyReminder || '' }
    ];
    card.appendChild(title);

    blocks.forEach((b) => {
      if (!b.text) return;
      const box = document.createElement('div');
      box.className = 'note-item';
      const lbl = document.createElement('div');
      lbl.className = 'note-item__title';
      lbl.textContent = b.label;
      const txt = document.createElement('div');
      txt.textContent = this.#fmt(b.text);
      box.append(lbl, txt);
      card.appendChild(box);
    });

    const footer = document.createElement('div');
    footer.className = 'mission-footer-actions';

    const startBtn = document.createElement('button');
    startBtn.id = 'btn-start-mission-practice';
    startBtn.type = 'button';
    startBtn.className = 'btn-3d btn-green';
    startBtn.textContent = '🚀 我睇明策略！開始實戰演練 ▶';
    startBtn.addEventListener('click', () => {
      this.audio.playPop();
      this.step = 'PRACTICE';
      this.render();
    });

    footer.appendChild(startBtn);
    container.append(card, footer);
  }

  #buildSpeechCoachPanel({
    container,
    lang,
    targetWords,
    trickyWords,
    maxSeconds,
    recordLabel,
    modelText,
    modelBtnLabel,
    voiceRole = 'teacher',
    onTranscriptUpdate
  }) {
    const panel = document.createElement('div');
    panel.className = 'oral-coach-box';

    const header = document.createElement('div');
    header.className = 'quiz-question-meta';
    const titleWrap = document.createElement('div');
    const heading = document.createElement('div');
    heading.style.fontWeight = '800';
    heading.style.fontSize = '14px';
    heading.textContent = lang.startsWith('en')
      ? '🎙️ 語音流暢度與咬字教練 (STT + 錄音重播)'
      : '🎙️ 粵語口語節奏教練 (計時＋錄音重播)';
    const statusEl = document.createElement('div');
    statusEl.id = 'speech-coach-status';
    statusEl.style.fontSize = '13px';
    statusEl.style.color = 'var(--ac-muted)';
    statusEl.textContent = '按下「開始練習」開聲講，系統會計時及提供本地重播自評。';
    titleWrap.append(heading, statusEl);

    const timerPill = document.createElement('span');
    timerPill.id = 'speech-timer-pill';
    timerPill.className = 'tag-pill';
    timerPill.textContent = `⏱️ 0s / ${maxSeconds}s`;
    header.append(titleWrap, timerPill);

    const btnRow = document.createElement('div');
    btnRow.className = 'hud-group';
    btnRow.style.marginTop = '8px';

    const recBtn = document.createElement('button');
    recBtn.id = 'btn-speech-start';
    recBtn.type = 'button';
    recBtn.className = 'btn-3d btn-red';
    recBtn.textContent = recordLabel;

    const stopBtn = document.createElement('button');
    stopBtn.id = 'btn-speech-stop';
    stopBtn.type = 'button';
    stopBtn.className = 'valley-pill';
    stopBtn.disabled = true;
    stopBtn.textContent = '⏹️ 完成演練';

    const playBtn = document.createElement('button');
    playBtn.id = 'btn-speech-playback';
    playBtn.type = 'button';
    playBtn.className = 'btn-3d btn-blue';
    playBtn.disabled = true;
    playBtn.textContent = '🔊 重播自己把聲';

    btnRow.append(recBtn, stopBtn, playBtn);

    if (modelText) {
      const modelBtn = document.createElement('button');
      modelBtn.id = 'btn-speech-model';
      modelBtn.type = 'button';
      modelBtn.className = 'valley-pill';
      modelBtn.textContent = modelBtnLabel || '🔊 聽示範';
      modelBtn.addEventListener('click', () => {
        const defaultRate = lang.startsWith('en') ? 0.97 : (voiceRole === 'student' ? 1.03 : 0.98);
        this.audio.speak(this.#fmt(modelText), defaultRate, {
          lang,
          role: voiceRole,
          onMuted: () => this.onToast?.('🔇', '目前為靜音模式，請於左上角手機選單開啟音效！')
        });
      });
      btnRow.appendChild(modelBtn);
    }

    const transcriptBox = document.createElement('div');
    transcriptBox.id = 'speech-transcript-box';
    transcriptBox.className = 'listening-script-box selectable-text hidden';

    recBtn.addEventListener('click', async () => {
      this.audio.stopSpeech();
      recBtn.disabled = true;
      stopBtn.disabled = false;
      playBtn.disabled = true;
      transcriptBox.classList.add('hidden');
      transcriptBox.textContent = '';

      await this.speechCoach.startSession({
        lang,
        targetWords,
        trickyWords,
        maxSeconds,
        onTick: (elapsed) => {
          this.totalPracticeSec = Math.max(this.totalPracticeSec, elapsed);
          timerPill.textContent = `🔴 ${elapsed}s / ${maxSeconds}s`;
        },
        onStatus: (_mode, msg) => {
          statusEl.textContent = msg;
        },
        onTranscript: (ev) => {
          transcriptBox.classList.remove('hidden');
          transcriptBox.textContent = `📝 即時識別：${ev.text}（覆蓋 ${ev.coveragePct}% 字詞）`;
          onTranscriptUpdate?.(ev);
        },
        onStop: (summary) => {
          this.totalPracticeSec += summary.elapsedSec;
          recBtn.disabled = false;
          recBtn.textContent = '🔄 再練多一次';
          stopBtn.disabled = true;
          playBtn.disabled = !summary.hasAudioPlayback;
          timerPill.textContent = `✅ 用時 ${summary.elapsedSec}s`;
          if (summary.transcript?.text) {
            transcriptBox.classList.remove('hidden');
            transcriptBox.textContent = `📝 朗讀記錄：${summary.transcript.text}（匹配 ${summary.transcript.coveragePct}% 關鍵字）`;
            onTranscriptUpdate?.(summary.transcript);
          }
          statusEl.textContent = summary.hasAudioPlayback
            ? '✅ 演練完成！可以按「重播自己把聲」聽多次自己咬字！'
            : `✅ 演練計時完成（${summary.elapsedSec} 秒）！可重聽示範或進入下一步。`;
        }
      });
    });

    stopBtn.addEventListener('click', () => {
      this.speechCoach.stopSession(true);
    });

    playBtn.addEventListener('click', () => {
      this.audio.stopSpeech();
      this.speechCoach.playRecording(
        () => {},
        () => this.onToast?.('🔇', '瀏覽器暫時未能播放錄音檔案')
      );
    });

    panel.append(header, btnRow, transcriptBox);
    container.appendChild(panel);
  }

  #renderEnglishPractice(container, m) {
    // Sub-phase switch bar
    const subTabs = document.createElement('div');
    subTabs.className = 'tab-bar';

    const tabRead = document.createElement('button');
    tabRead.type = 'button';
    tabRead.className = `tab-btn ${this.enPhase === 'READING' ? 'is-active' : ''}`;
    tabRead.textContent = '📖 階段一：130–180 字英文朗讀';
    tabRead.addEventListener('click', () => {
      this.speechCoach.cleanup();
      this.audio.stopSpeech();
      this.enPhase = 'READING';
      this.render();
    });

    const tabQa = document.createElement('button');
    tabQa.id = 'btn-switch-en-qa';
    tabQa.type = 'button';
    tabQa.className = `tab-btn ${this.enPhase === 'QA' ? 'is-active' : ''}`;
    tabQa.textContent = `🗣️ 階段二：考官個人追問 (${(m.followUpQuestions || []).length} 題)`;
    tabQa.addEventListener('click', () => {
      this.speechCoach.cleanup();
      this.audio.stopSpeech();
      this.enPhase = 'QA';
      this.render();
    });

    subTabs.append(tabRead, tabQa);
    container.appendChild(subTabs);

    if (this.enPhase === 'READING') {
      const ra = m.readingAloud;
      const wordCount = (ra.passagePlain || '').trim().split(/\s+/).filter(Boolean).length;

      const passageCard = document.createElement('div');
      passageCard.className = 'quiz-question-box selectable-text';

      const meta = document.createElement('div');
      meta.className = 'quiz-question-meta';
      const title = document.createElement('strong');
      title.textContent = `📄 ${ra.passageTitle}（${wordCount} words｜建議 ${ra.targetSecRange[0]}–${ra.targetSecRange[1]}s）`;

      const chunkToggle = document.createElement('button');
      chunkToggle.id = 'btn-toggle-chunk-marks';
      chunkToggle.type = 'button';
      chunkToggle.className = `valley-pill ${this.showChunks ? 'is-active' : ''}`;
      chunkToggle.textContent = this.showChunks ? '⏸️ // 斷句輔助：開' : '⏸️ // 斷句輔助：關';
      chunkToggle.addEventListener('click', () => {
        this.showChunks = !this.showChunks;
        this.render();
      });
      meta.append(title, chunkToggle);

      const passageText = document.createElement('p');
      passageText.id = 'reading-passage-text';
      passageText.className = 'reading-passage-text';
      passageText.textContent = this.showChunks ? ra.passageChunked : ra.passagePlain;

      passageCard.append(meta, passageText);
      container.appendChild(passageCard);

      // Tricky Words strip (-ed / -s / th / stress)
      const trickyWrap = document.createElement('div');
      trickyWrap.className = 'notes-banner selectable-text';
      const trickyTitle = document.createElement('div');
      trickyTitle.className = 'note-item__title';
      trickyTitle.textContent = '🔍 高危咬字難字表（點擊即聽英式發音，特別留意 -ed / -s / th）';
      const chipsRow = document.createElement('div');
      chipsRow.className = 'tricky-words-grid';

      const chipEls = new Map();
      (ra.trickyWords || []).forEach((tw) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tricky-word-chip';
        chip.innerHTML = '';
        const topLine = document.createElement('div');
        topLine.style.fontWeight = '900';
        topLine.textContent = `🔊 ${tw.word} (${tw.phonetic})`;
        const catLine = document.createElement('div');
        catLine.style.fontSize = '12px';
        catLine.style.color = 'var(--ac-muted)';
        catLine.textContent = `${tw.category}｜${tw.tip}`;
        chip.append(topLine, catLine);

        chip.addEventListener('click', () => {
          this.audio.speak(tw.word, 0.91, { lang: 'en-GB', role: 'teacher' });
        });
        chipsRow.appendChild(chip);
        chipEls.set(String(tw.word || '').toLowerCase(), chip);
      });
      trickyWrap.append(trickyTitle, chipsRow);

      this.#buildSpeechCoachPanel({
        container,
        lang: 'en-GB',
        targetWords: ra.passagePlain,
        trickyWords: ra.trickyWords || [],
        maxSeconds: 105,
        recordLabel: '🎙️ 開始朗讀演練',
        modelText: ra.passagePlain,
        modelBtnLabel: '🔊 聽女老師標準範讀',
        voiceRole: 'teacher',
        onTranscriptUpdate: (ev) => {
          (ev.matchedTricky || []).forEach((w) => {
            chipEls.get(w)?.classList.add('is-matched');
          });
        }
      });

      container.appendChild(trickyWrap);

      const footer = document.createElement('div');
      footer.className = 'mission-footer-actions';
      const nextBtn = document.createElement('button');
      nextBtn.id = 'btn-goto-en-qa';
      nextBtn.type = 'button';
      nextBtn.className = 'btn-3d btn-green';
      nextBtn.textContent = '已完成朗讀！進入階段二：3 題考官追問 ▶';
      nextBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.audio.stopSpeech();
        this.enPhase = 'QA';
        this.qaIndex = 0;
        this.render();
      });
      footer.appendChild(nextBtn);
      container.appendChild(footer);
      return;
    }

    // Phase 2: 3 Follow-Up Personal Questions with hidden toggleable 3-Step Coach Hints
    const questions = m.followUpQuestions || [];
    const q = questions[this.qaIndex];
    if (!q) return;

    const qCard = document.createElement('div');
    qCard.className = 'quiz-question-box selectable-text';
    const meta = document.createElement('div');
    meta.className = 'quiz-question-meta';
    const badge = document.createElement('span');
    badge.className = 'quiz-part-badge';
    badge.textContent = `追問第 ${this.qaIndex + 1} / ${questions.length} 題`;
    const askBtn = document.createElement('button');
    askBtn.id = 'btn-play-examiner-qa';
    askBtn.type = 'button';
    askBtn.className = 'btn-3d btn-blue';
    askBtn.textContent = '🔊 聽老師考官發問';
    const formattedQ = this.#fmt(q.question);
    askBtn.addEventListener('click', () => this.audio.speak(formattedQ, 0.97, { lang: 'en-GB', role: 'teacher' }));
    meta.append(badge, askBtn);

    const qText = document.createElement('p');
    qText.className = 'quiz-prompt';
    qText.textContent = formattedQ;
    qCard.append(meta, qText);

    // Toggleable 3-Step Coach Hints (Hidden by default!)
    const hintToggleBtn = document.createElement('button');
    hintToggleBtn.id = 'btn-toggle-coach-hints';
    hintToggleBtn.type = 'button';
    hintToggleBtn.className = 'valley-pill';
    hintToggleBtn.textContent = '💡 展開 3 步啟導提示卡（立場 ➔ 個人實例 ➔ 總結）';

    const hintBox = document.createElement('div');
    hintBox.id = 'coach-hints-panel';
    hintBox.className = 'notes-banner selectable-text hidden';

    const hints = q.coachHints || {};
    [
      { step: '1️⃣ Clear Standpoint（開門見山亮立場）', val: hints.standpoint },
      { step: '2️⃣ Real Personal Example（自然代入校園／隊伍實例）', val: hints.personalExample },
      { step: '3️⃣ Practical Solution / Takeaway（總結得著）', val: hints.takeaway }
    ].forEach((row) => {
      if (!row.val) return;
      const item = document.createElement('div');
      item.className = 'note-item';
      const st = document.createElement('div');
      st.className = 'note-item__title';
      st.textContent = row.step;
      const txt = document.createElement('div');
      txt.textContent = this.#fmt(row.val);
      item.append(st, txt);
      hintBox.appendChild(item);
    });

    hintToggleBtn.addEventListener('click', () => {
      const opening = hintBox.classList.toggle('hidden') === false;
      hintToggleBtn.textContent = opening ? '🙈 收起 3 步啟導提示卡' : '💡 展開 3 步啟導提示卡（立場 ➔ 個人實例 ➔ 總結）';
    });

    const sampleToggleBtn = document.createElement('button');
    sampleToggleBtn.id = 'btn-toggle-sample-response';
    sampleToggleBtn.type = 'button';
    sampleToggleBtn.className = 'valley-pill';
    sampleToggleBtn.textContent = '📖 查看參考自然回答';

    const sampleBox = document.createElement('div');
    sampleBox.id = 'sample-response-box';
    sampleBox.className = 'info-card selectable-text hidden';
    sampleBox.textContent = `💬 Sample Answer: "${this.#fmt(q.sampleResponse || '')}"`;

    sampleToggleBtn.addEventListener('click', () => {
      const opening = sampleBox.classList.toggle('hidden') === false;
      sampleToggleBtn.textContent = opening ? '🙈 收起參考回答' : '📖 查看參考自然回答';
    });

    const helperBar = document.createElement('div');
    helperBar.className = 'hud-group';
    helperBar.append(hintToggleBtn, sampleToggleBtn);

    container.append(qCard, helperBar, hintBox, sampleBox);

    this.#buildSpeechCoachPanel({
      container,
      lang: 'en-GB',
      targetWords: `${q.coachHints?.standpoint || ''} ${q.sampleResponse || ''}`,
      trickyWords: [],
      maxSeconds: 60,
      recordLabel: '🎙️ 開始 60 秒試答',
      modelText: q.sampleResponse || '',
      modelBtnLabel: '🔊 聽自然示範發音',
      voiceRole: 'teacher'
    });

    const footer = document.createElement('div');
    footer.className = 'mission-footer-actions';

    if (this.qaIndex > 0) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'valley-pill';
      prevBtn.textContent = '◀ 上一條追問';
      prevBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.qaIndex -= 1;
        this.render();
      });
      footer.appendChild(prevBtn);
    }

    if (this.qaIndex < questions.length - 1) {
      const nextQBtn = document.createElement('button');
      nextQBtn.id = 'btn-next-followup';
      nextQBtn.type = 'button';
      nextQBtn.className = 'btn-3d btn-green';
      nextQBtn.textContent = `下一條追問 (${this.qaIndex + 2}/${questions.length}) ▶`;
      nextQBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.qaIndex += 1;
        this.render();
      });
      footer.appendChild(nextQBtn);
    } else {
      const toReflectBtn = document.createElement('button');
      toReflectBtn.id = 'btn-goto-reflection';
      toReflectBtn.type = 'button';
      toReflectBtn.className = 'btn-3d btn-amber';
      toReflectBtn.textContent = '完成全部追問！前往自我反思卡 ▶';
      toReflectBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.step = 'REFLECTION';
        this.render();
      });
      footer.appendChild(toReflectBtn);
    }

    container.appendChild(footer);
  }

  #renderCantoneseGroup(container, m) {
    const rounds = m.rounds || [];
    const round = rounds[this.groupRoundIndex];
    if (!round) return;

    // Topic banner + young female teacher read-aloud button
    const topicBox = document.createElement('div');
    topicBox.className = 'quiz-context-box selectable-text';
    topicBox.style.display = 'flex';
    topicBox.style.alignItems = 'flex-start';
    topicBox.style.justifyContent = 'space-between';
    topicBox.style.gap = '10px';
    topicBox.style.flexWrap = 'wrap';
    const topicTextEl = document.createElement('div');
    topicTextEl.style.flex = '1';
    topicTextEl.style.minWidth = '220px';
    topicTextEl.textContent = m.discussionPrompt;
    const topicSpeakBtn = document.createElement('button');
    topicSpeakBtn.id = 'btn-play-cantonese-teacher-topic';
    topicSpeakBtn.type = 'button';
    topicSpeakBtn.className = 'valley-pill';
    topicSpeakBtn.textContent = '🔊 聽女老師讀題';
    topicSpeakBtn.addEventListener('click', () => {
      this.audio.speak(m.discussionPrompt, 0.98, { lang: 'zh-HK', role: 'teacher' });
    });
    topicBox.append(topicTextEl, topicSpeakBtn);
    container.appendChild(topicBox);

    if (Array.isArray(m.brainstormAngles) && m.brainstormAngles.length > 0 && this.groupRoundIndex === 0) {
      const brainBox = document.createElement('div');
      brainBox.className = 'notes-banner selectable-text';
      const bt = document.createElement('div');
      bt.className = 'note-item__title';
      bt.textContent = '🧠 討論前 10 秒腦力激盪角度';
      brainBox.appendChild(bt);
      m.brainstormAngles.forEach((ang) => {
        const line = document.createElement('div');
        line.style.fontSize = '13px';
        line.textContent = ang;
        brainBox.appendChild(line);
      });
      container.appendChild(brainBox);
    }

    // 3 Peer Cards Table
    const peersGrid = document.createElement('div');
    peersGrid.className = 'group-peers-grid';
    ['supportive', 'dominant', 'quiet'].forEach((roleKey) => {
      const p = m.peers?.[roleKey];
      if (!p) return;
      const pCard = document.createElement('div');
      const isSpeaker = round.speakerRole === roleKey;
      pCard.className = `group-peer-card ${isSpeaker ? 'is-speaking' : ''}`;
      pCard.innerHTML = '';
      const av = document.createElement('div');
      av.style.fontSize = '24px';
      av.textContent = p.avatar;
      const nm = document.createElement('div');
      nm.style.fontWeight = '900';
      nm.style.fontSize = '14px';
      nm.textContent = p.name;
      const tr = document.createElement('div');
      tr.style.fontSize = '12px';
      tr.style.color = 'var(--ac-muted)';
      tr.textContent = isSpeaker ? '🎙️ 現正發言／焦點對象' : p.trait;
      pCard.append(av, nm, tr);
      peersGrid.appendChild(pCard);
    });
    container.appendChild(peersGrid);

    // Smile Cue Banner when dominant peer interrupts
    if (round.smileCue) {
      const smileBanner = document.createElement('div');
      smileBanner.id = 'smile-cue-banner';
      smileBanner.className = 'smile-cue-banner selectable-text';
      smileBanner.textContent = round.smileCue;
      container.appendChild(smileBanner);
    }

    // Active Peer Speech Bubble
    const speechCard = document.createElement('div');
    speechCard.className = 'quiz-question-box selectable-text';
    const meta = document.createElement('div');
    meta.className = 'quiz-question-meta';
    const rTitle = document.createElement('span');
    rTitle.className = 'quiz-part-badge';
    rTitle.textContent = round.skillTitle;

    const speakPeerBtn = document.createElement('button');
    speakPeerBtn.id = 'btn-play-cantonese-peer';
    speakPeerBtn.type = 'button';
    speakPeerBtn.className = 'valley-pill';
    speakPeerBtn.textContent = '🔊 聽粵語同學發言';
    speakPeerBtn.addEventListener('click', () => {
      const peerPitchMap = { supportive: 1.29, dominant: 1.23, quiet: 1.34 };
      this.audio.speak(round.peerSpeech, 1.03, {
        lang: 'zh-HK',
        role: 'student',
        pitch: peerPitchMap[round.speakerRole] || 1.28
      });
    });
    meta.append(rTitle, speakPeerBtn);

    const activePeer = m.peers?.[round.speakerRole];
    const pSpeech = document.createElement('p');
    pSpeech.className = 'quiz-prompt';
    pSpeech.textContent = `${activePeer ? `${activePeer.avatar} ${activePeer.name}：` : ''}${round.peerSpeech}`;
    const cPrompt = document.createElement('div');
    cPrompt.style.fontSize = '14px';
    cPrompt.style.fontWeight = '800';
    cPrompt.style.color = 'var(--ac-muted)';
    cPrompt.textContent = this.#fmt(round.coachPrompt);

    speechCard.append(meta, pSpeech, cPrompt);
    container.appendChild(speechCard);

    // Response choices
    const choicesBox = document.createElement('div');
    choicesBox.style.display = 'flex';
    choicesBox.style.flexDirection = 'column';
    choicesBox.style.gap = '10px';

    const fbBox = document.createElement('div');
    fbBox.id = 'group-choice-feedback';
    fbBox.className = `feedback-box ${this.groupChosenQuality ? '' : 'hidden'} selectable-text`;
    if (this.groupChosenQuality) {
      fbBox.textContent = this.groupChosenQuality.feedback;
    }

    (round.choices || []).forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.choiceQuality = ch.quality;
      const isChosenBest = this.groupChosenQuality?.idx === idx && ch.quality === 'best';
      const isChosenOther = this.groupChosenQuality?.idx === idx && ch.quality !== 'best';
      btn.className = `btn-3d ${isChosenBest ? 'btn-green' : (isChosenOther ? 'btn-red' : 'btn-blue')} option-btn`;
      btn.textContent = ch.text;

      btn.addEventListener('click', () => {
        if (ch.quality === 'best') {
          this.audio.playSuccess();
          if (ch.bonusStar && !this.groupChosenQuality?.bonusGranted) {
            this.earnedBonusStars += ch.bonusStar;
          }
          this.groupChosenQuality = { idx, quality: ch.quality, feedback: ch.feedback, bonusGranted: true };
        } else {
          this.audio.playWrong();
          this.groupChosenQuality = { idx, quality: ch.quality, feedback: ch.feedback, bonusGranted: this.groupChosenQuality?.bonusGranted || false };
        }
        this.render();
      });

      choicesBox.appendChild(btn);
    });

    container.append(choicesBox, fbBox);

    if (this.groupChosenQuality) {
      this.#buildSpeechCoachPanel({
        container,
        lang: 'zh-HK',
        targetWords: [],
        trickyWords: [],
        maxSeconds: 30,
        recordLabel: '🎙️ 粵語開聲練講一次 (25s)',
        modelText: round.sampleSpokenReply || '',
        modelBtnLabel: '🔊 聽粵語滿分示範',
        voiceRole: 'student'
      });

      const footer = document.createElement('div');
      footer.className = 'mission-footer-actions';
      const nextBtn = document.createElement('button');
      nextBtn.id = 'btn-next-group-round';
      nextBtn.type = 'button';
      nextBtn.className = 'btn-3d btn-green';
      if (this.groupRoundIndex < rounds.length - 1) {
        nextBtn.textContent = `進入第 ${this.groupRoundIndex + 2}/${rounds.length} 回合 ▶`;
        nextBtn.addEventListener('click', () => {
          this.speechCoach.cleanup();
          this.audio.stopSpeech();
          this.groupRoundIndex += 1;
          this.groupChosenQuality = null;
          this.render();
        });
      } else {
        nextBtn.textContent = '完成 4 個回合！前往自我反思卡 ▶';
        nextBtn.addEventListener('click', () => {
          this.speechCoach.cleanup();
          this.audio.stopSpeech();
          this.step = 'REFLECTION';
          this.render();
        });
      }
      footer.appendChild(nextBtn);
      container.appendChild(footer);
    }
  }

  #renderEtiquetteCheckpoints(container, m) {
    const cps = m.checkpoints || [];
    const cp = cps[this.etiquetteIdx];
    if (!cp) return;

    const stepper = document.createElement('div');
    stepper.className = 'tab-bar';
    cps.forEach((item, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      const done = this.completedCheckpoints.has(idx);
      pill.className = `tab-btn ${idx === this.etiquetteIdx ? 'is-active' : ''}`;
      pill.textContent = `${done ? '✅' : '○'} Step ${item.stepNum}`;
      pill.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.etiquetteIdx = idx;
        this.render();
      });
      stepper.appendChild(pill);
    });
    container.appendChild(stepper);

    const card = document.createElement('div');
    card.className = 'quiz-question-box selectable-text';
    const title = document.createElement('h3');
    title.className = 'modal-card__title';
    title.textContent = cp.title;

    const cue = document.createElement('p');
    cue.className = 'quiz-prompt';
    cue.textContent = this.#fmt(cp.actionCue);

    const warn = document.createElement('div');
    warn.className = 'note-item__highlight';
    warn.textContent = cp.pitfallWarning;

    card.append(title, cue, warn);
    container.appendChild(card);

    if (cp.coachHints) {
      const hintBtn = document.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'valley-pill';
      hintBtn.textContent = '💡 展開 3 步時事回答公式（立場 ➔ 實例 ➔ 做法）';
      const hintBox = document.createElement('div');
      hintBox.className = 'notes-banner selectable-text hidden';
      [
        { k: '1️⃣ Standpoint', v: cp.coachHints.standpoint },
        { k: '2️⃣ Personal Example', v: cp.coachHints.personalExample },
        { k: '3️⃣ Takeaway', v: cp.coachHints.takeaway }
      ].forEach((r) => {
        const d = document.createElement('div');
        d.className = 'note-item';
        d.textContent = `${r.k}: ${this.#fmt(r.v)}`;
        hintBox.appendChild(d);
      });
      hintBtn.addEventListener('click', () => hintBox.classList.toggle('hidden'));
      container.append(hintBtn, hintBox);
    }

    const spokenSample = this.#fmt(cp.sampleSpoken || '');
    const isEn = !/[\u4e00-\u9fff]/.test(spokenSample);
    this.#buildSpeechCoachPanel({
      container,
      lang: isEn ? 'en-GB' : 'zh-HK',
      targetWords: spokenSample,
      trickyWords: [],
      maxSeconds: 45,
      recordLabel: '🎙️ 開始演練這一步 (45s)',
      modelText: spokenSample,
      modelBtnLabel: isEn ? '🔊 聽英語示範句' : '🔊 聽示範',
      voiceRole: isEn ? 'teacher' : 'student'
    });

    const footer = document.createElement('div');
    footer.className = 'mission-footer-actions';
    const doneStepBtn = document.createElement('button');
    doneStepBtn.id = 'btn-confirm-etiquette-step';
    doneStepBtn.type = 'button';
    doneStepBtn.className = 'btn-3d btn-green';
    if (this.etiquetteIdx < cps.length - 1) {
      doneStepBtn.textContent = `✅ 我已演練 Step ${cp.stepNum}，去下一步 ▶`;
      doneStepBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.completedCheckpoints.add(this.etiquetteIdx);
        this.audio.playPop();
        this.etiquetteIdx += 1;
        this.render();
      });
    } else {
      doneStepBtn.textContent = '✅ 全部 5 步禮儀完成！前往自我反思卡 ▶';
      doneStepBtn.addEventListener('click', () => {
        this.speechCoach.cleanup();
        this.completedCheckpoints.add(this.etiquetteIdx);
        this.step = 'REFLECTION';
        this.render();
      });
    }
    footer.appendChild(doneStepBtn);
    container.appendChild(footer);
  }

  #renderReflectionCard(container, m) {
    const card = document.createElement('div');
    card.className = 'coach-tip-card selectable-text';

    const title = document.createElement('h3');
    title.className = 'modal-card__title';
    title.textContent = '📋 任務後自我檢視反思卡 (勾齊 3 項領取星星！)';
    const sub = document.createElement('div');
    sub.style.fontSize = '13px';
    sub.style.color = 'var(--ac-muted)';
    sub.textContent = '面試進步靠每次完成後自己誠實 check 一 check，確認 3 項都做到即刻完結任務！';
    card.append(title, sub);

    const items = m.selfCheckItems || [];
    const listWrap = document.createElement('div');
    listWrap.style.display = 'flex';
    listWrap.style.flexDirection = 'column';
    listWrap.style.gap = '10px';
    listWrap.style.marginTop = '8px';

    const completeBtn = document.createElement('button');
    completeBtn.id = 'btn-complete-mission';
    completeBtn.type = 'button';
    completeBtn.className = 'btn-3d btn-amber';

    const syncCompleteBtn = () => {
      const ready = this.reflectionChecked.size >= items.length;
      completeBtn.disabled = !ready;
      completeBtn.textContent = ready
        ? '🌟 完成今日任務！領取鈴錢＋星幣獎勵'
        : `請先誠實勾選全部自評 (${this.reflectionChecked.size}/${items.length})`;
    };

    items.forEach((txt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.reflectIdx = String(idx);
      const checked = this.reflectionChecked.has(idx);
      btn.className = `reflection-check-btn ${checked ? 'is-checked' : ''}`;
      btn.textContent = `${checked ? '✅' : '○'} ${txt}`;
      btn.addEventListener('click', () => {
        if (this.reflectionChecked.has(idx)) this.reflectionChecked.delete(idx);
        else this.reflectionChecked.add(idx);
        const nowChecked = this.reflectionChecked.has(idx);
        btn.classList.toggle('is-checked', nowChecked);
        btn.textContent = `${nowChecked ? '✅' : '○'} ${txt}`;
        this.audio.playPop();
        syncCompleteBtn();
      });
      listWrap.appendChild(btn);
    });

    card.appendChild(listWrap);
    syncCompleteBtn();

    completeBtn.addEventListener('click', () => {
      const elapsedTotal = Math.max(
        this.totalPracticeSec,
        Math.round((performance.now() - this.sessionStartedAtMs) / 1000)
      );
      const res = this.store.completeMission({
        weekPack: this.weekPack,
        mission: m,
        reflectionChecks: [...this.reflectionChecked].map((i) => items[i]),
        bonusStars: this.earnedBonusStars,
        practiceSec: elapsedTotal
      });

      this.audio.playCombo(Math.max(3, res.comboStreak));
      this.onMissionUpdated?.({
        completed: true,
        justCompletedWeek: res.justCompletedWeek,
        unlockedFurniture: res.unlockedFurniture,
        comboStreak: res.comboStreak
      });

      this.onToast?.(
        res.justCompletedWeek ? '🏆' : m.icon,
        res.justCompletedWeek
          ? `🎉 恭喜完成本週 100% 全部任務！解鎖週冠軍證書＋榮耀金盃！（+${res.earnedBells} 💰 & +${res.earnedStars} 🌟）`
          : `完成【${m.shortTab}】！獲得 +${res.earnedBells} 💰、+${res.earnedStars} 🌟星幣！（本週進度 ${res.stats.percent}%）`
      );

      this.close();
      if (res.justCompletedWeek) {
        this.onOpenSummary?.('summary');
      }
    });

    const footer = document.createElement('div');
    footer.className = 'mission-footer-actions';
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'valley-pill';
    backBtn.textContent = '◀ 返回再練多次';
    backBtn.addEventListener('click', () => {
      this.step = 'PRACTICE';
      this.render();
    });
    footer.append(backBtn, completeBtn);

    container.append(card, footer);
  }
}
