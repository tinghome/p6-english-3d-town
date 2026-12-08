import { DAILY_STAMPS, getHKTDateString } from './GameStore.js';

export class JournalModal {
  constructor({ store, audio, onStartMistakesDrill, onClose }) {
    this.store = store;
    this.audio = audio;
    this.onStartMistakesDrill = onStartMistakesDrill;
    this.onClose = onClose;

    this.activeTab = 'daily'; // 'daily' | 'mistakes' | 'cards'
    this.mistakeFilter = 'pending'; // 'pending' | 'mastered' | 'all'
    this.activePack = null;
    this.allPacksMap = new Map();

    this.modalEl = document.getElementById('journal-modal');
    this.#bindEvents();
  }

  #bindEvents() {
    document.getElementById('btn-close-journal')?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    document.querySelectorAll('[data-journal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.journalTab;
        this.render();
      });
    });
  }

  setPackContext(activePack, allPacksMap) {
    this.activePack = activePack;
    if (allPacksMap) this.allPacksMap = allPacksMap;
  }

  open(initialTab = 'daily') {
    this.activeTab = initialTab;
    this.modalEl?.classList.remove('hidden');
    this.render();
  }

  close() {
    this.audio.stopSpeech();
    this.modalEl?.classList.add('hidden');
    this.onClose?.();
  }

  render() {
    document.querySelectorAll('[data-journal-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.journalTab === this.activeTab);
    });

    const body = document.getElementById('journal-body');
    if (!body) return;
    body.innerHTML = '';

    if (this.activeTab === 'daily') {
      this.#renderDailyTab(body);
    } else if (this.activeTab === 'mistakes') {
      this.#renderMistakesTab(body);
    } else {
      this.#renderPocketCardsTab(body);
    }
  }

  #renderDailyTab(container) {
    const todayKey = getHKTDateString();
    const days = this.store.state.journal.days || {};
    const todayData = days[todayKey] || { attempts: 0, correct: 0, oralSessions: 0, completedStages: [], stamp: '' };
    const accuracy = todayData.attempts > 0 ? Math.round((todayData.correct / todayData.attempts) * 100) : 0;
    const totalPending = this.store.getPendingMistakes().length;
    const town = this.store.getTown();

    const kpiGrid = document.createElement('div');
    kpiGrid.className = 'kpi-grid';
    [
      { val: `${todayData.attempts}`, label: '今日作答題數' },
      { val: `${accuracy}%`, label: '今日答對率' },
      { val: `🔥 x${town.maxCombo || 0}`, label: '最高連擊紀錄' },
      { val: `${totalPending} (${town.starTokens ?? 0}🌟)`, label: '待清零錯題｜星幣' }
    ].forEach((k) => {
      const box = document.createElement('div');
      box.className = 'kpi-box';
      const val = document.createElement('div');
      val.className = 'kpi-box__val';
      val.textContent = k.val;
      const lbl = document.createElement('div');
      lbl.className = 'kpi-box__label';
      lbl.textContent = k.label;
      box.append(val, lbl);
      kpiGrid.appendChild(box);
    });
    container.appendChild(kpiGrid);

    // 1-Tap Daily Reflection Stamp Selector
    const stampWrap = document.createElement('div');
    stampWrap.className = 'notes-banner';
    const stampTitle = document.createElement('div');
    stampTitle.className = 'note-item__title';
    stampTitle.textContent = `📌 今日學習反思蓋章 (${todayKey} HKT)`;
    const stampRow = document.createElement('div');
    stampRow.className = 'tab-bar';

    DAILY_STAMPS.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-btn ${todayData.stamp === st ? 'is-active' : ''}`;
      btn.textContent = st;
      btn.addEventListener('click', () => {
        this.store.setDailyStamp(todayKey, st);
        this.audio.playPop();
        this.render();
      });
      stampRow.appendChild(btn);
    });
    stampWrap.append(stampTitle, stampRow);
    container.appendChild(stampWrap);

    // Reverse-Chronological Daily Timeline
    const dayKeys = Object.keys(days).sort((a, b) => b.localeCompare(a));
    if (dayKeys.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'info-card selectable-text';
      empty.textContent = '📒 尚未有每日學習紀錄！入商店答題或同村民做英語對答後，系統會自動在此記錄每日答對率、通關關卡與錯題時間軸。';
      container.appendChild(empty);
      return;
    }

    dayKeys.forEach((dKey) => {
      const d = days[dKey];
      const dAcc = d.attempts > 0 ? Math.round((d.correct / d.attempts) * 100) : 0;
      const card = document.createElement('div');
      card.className = 'info-card selectable-text';

      const top = document.createElement('div');
      top.className = 'quiz-question-meta';
      const dateSpan = document.createElement('strong');
      dateSpan.textContent = dKey === todayKey ? `📅 ${dKey}（今天）` : `📅 ${dKey}`;
      const statSpan = document.createElement('span');
      statSpan.className = `tag-pill ${dAcc >= 80 ? 'tag-pill--ok' : ''}`;
      statSpan.textContent = `答對 ${d.correct}/${d.attempts} (${dAcc}%) • 口試對話 ${d.oralSessions || 0} 次`;
      top.append(dateSpan, statSpan);
      card.appendChild(top);

      if (d.stamp) {
        const stEl = document.createElement('div');
        stEl.className = 'tag-pill';
        stEl.textContent = `蓋章：${d.stamp}`;
        card.appendChild(stEl);
      }

      if (Array.isArray(d.completedStages) && d.completedStages.length > 0) {
        const stagesRow = document.createElement('div');
        stagesRow.className = 'tab-bar';
        d.completedStages.forEach((cs) => {
          const pill = document.createElement('span');
          pill.className = 'tag-pill tag-pill--ok';
          pill.textContent = `✅ ${cs.packTitle}・${cs.stageTitle} (${cs.time})`;
          stagesRow.appendChild(pill);
        });
        card.appendChild(stagesRow);
      }

      container.appendChild(card);
    });
  }

  #renderMistakesTab(container) {
    const packId = this.activePack ? this.activePack.id : null;
    const allMistakes = this.store.getAllMistakes(packId);
    const pendingCount = allMistakes.filter((m) => m.status === 'pending').length;

    const topBar = document.createElement('div');
    topBar.className = 'quiz-question-meta';

    const filterBar = document.createElement('div');
    filterBar.className = 'tab-bar';
    [
      { id: 'pending', label: `待溫習 (${pendingCount})` },
      { id: 'mastered', label: `已清零 (${allMistakes.length - pendingCount})` },
      { id: 'all', label: `全部 (${allMistakes.length})` }
    ].forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-btn ${this.mistakeFilter === f.id ? 'is-active' : ''}`;
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        this.mistakeFilter = f.id;
        this.render();
      });
      filterBar.appendChild(btn);
    });
    topBar.appendChild(filterBar);

    if (pendingCount > 0 && this.activePack) {
      const drillBtn = document.createElement('button');
      drillBtn.type = 'button';
      drillBtn.className = 'btn-3d btn-red';
      drillBtn.textContent = `🔥 一鍵特訓所有待溫習錯題 (${pendingCount})`;
      drillBtn.addEventListener('click', () => {
        this.close();
        this.onStartMistakesDrill?.();
      });
      topBar.appendChild(drillBtn);
    }
    container.appendChild(topBar);

    const visibleList = allMistakes.filter((m) => {
      if (this.mistakeFilter === 'all') return true;
      return m.status === this.mistakeFilter;
    });

    if (visibleList.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'info-card selectable-text';
      empty.textContent = this.mistakeFilter === 'pending'
        ? '🎉 太棒了！本單元目前零待溫習錯題！'
        : '📋 暫時未有符合條件的錯題紀錄。';
      container.appendChild(empty);
      return;
    }

    const bilingual = this.store.getProfile().bilingualMode !== false;

    visibleList.forEach((m) => {
      const card = document.createElement('div');
      card.className = `mistake-card selectable-text ${m.status === 'mastered' ? 'mistake-card--mastered' : ''}`;

      const meta = document.createElement('div');
      meta.className = 'quiz-question-meta';
      const leftMeta = document.createElement('span');
      leftMeta.className = 'tag-pill';
      leftMeta.textContent = `${m.stageTitle} • ${m.category} • ${m.lastWrongAt}`;

      const statusMeta = document.createElement('span');
      statusMeta.className = `tag-pill ${m.status === 'mastered' ? 'tag-pill--ok' : 'tag-pill--warn'}`;
      statusMeta.textContent = m.status === 'mastered'
        ? `✅ 已清零 (${m.masteredAt || ''})`
        : `⚠️ 待溫習（累計錯 ${m.wrongCount || 1} 次）`;
      meta.append(leftMeta, statusMeta);

      const promptEl = document.createElement('div');
      promptEl.style.fontWeight = '800';
      promptEl.textContent = m.prompt;

      const ansRow = document.createElement('div');
      ansRow.style.fontSize = '14px';
      ansRow.style.fontWeight = '700';
      ansRow.textContent = `❌ 曾選：${m.chosenText}   ｜   ✅ 正解：${m.correctText}`;

      const expEl = document.createElement('div');
      expEl.style.fontSize = '14px';
      expEl.textContent = bilingual
        ? `${m.explanationZh || ''}${m.explanationEn ? ` (${m.explanationEn})` : ''}`
        : (m.explanationEn || m.explanationZh || '');

      const actionRow = document.createElement('div');
      actionRow.className = 'tab-bar';
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'valley-pill';
      speakBtn.textContent = '🔊 朗讀題目';
      speakBtn.addEventListener('click', () => {
        this.audio.speak(m.prompt, 0.94);
      });
      actionRow.appendChild(speakBtn);

      card.append(meta, promptEl, ansRow, expEl, actionRow);
      container.appendChild(card);
    });
  }

  #renderPocketCardsTab(container) {
    if (!this.activePack || !Array.isArray(this.activePack.pocketCards)) return;

    const intro = document.createElement('div');
    intro.className = 'notes-banner selectable-text';
    intro.textContent = `🎙️ 目前顯示「${this.activePack.title}」精選隨身錦囊（切換頂部學習單元即可瀏覽對應單元口訣與面試金句）`;
    container.appendChild(intro);

    const grid = document.createElement('div');
    grid.className = 'cards-grid-2';

    this.activePack.pocketCards.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'info-card selectable-text';

      const top = document.createElement('div');
      const tag = document.createElement('span');
      tag.className = 'tag-pill';
      tag.textContent = c.tag || '錦囊';
      const title = document.createElement('h3');
      title.className = 'modal-card__title';
      title.style.marginTop = '6px';
      title.textContent = c.title;
      top.append(tag, title);

      const ul = document.createElement('ul');
      ul.style.margin = '0';
      ul.style.paddingLeft = '18px';
      ul.style.fontSize = '14px';
      (c.points || []).forEach((pt) => {
        const li = document.createElement('li');
        li.textContent = pt;
        ul.appendChild(li);
      });
      top.appendChild(ul);

      if (c.example) {
        const ex = document.createElement('div');
        ex.className = 'quiz-context-box';
        ex.style.fontSize = '14px';
        ex.textContent = `💬 Model: "${c.example}"`;
        top.appendChild(ex);
      }

      card.appendChild(top);

      if (c.ttsText) {
        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn-3d btn-blue';
        speakBtn.textContent = '🔊 聽標準發音示範';
        speakBtn.addEventListener('click', () => this.audio.speak(c.ttsText, 0.92));
        card.appendChild(speakBtn);
      }

      grid.appendChild(card);
    });

    container.appendChild(grid);
  }
}
