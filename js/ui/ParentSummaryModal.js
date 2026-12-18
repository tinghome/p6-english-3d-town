import { getHKTDateString } from './GameStore.js';

export class ParentSummaryModal {
  constructor({ store, audio, engine, onNavigateSlot, onClose, onProfileSaved, onToast }) {
    this.store = store;
    this.audio = audio;
    this.engine = engine;
    this.onNavigateSlot = onNavigateSlot;
    this.onClose = onClose;
    this.onProfileSaved = onProfileSaved;
    this.onToast = onToast;

    this.activeTab = 'summary'; // 'summary' | 'tips' | 'profile'
    this.weekPack = null;
    this.modalEl = document.getElementById('parent-summary-modal');

    this.#bindEvents();
  }

  #bindEvents() {
    document.getElementById('btn-close-parent-summary')?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
    document.querySelectorAll('[data-summary-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.summaryTab;
        this.render();
      });
    });
  }

  setWeekContext(weekPack) {
    this.weekPack = weekPack;
  }

  open(tab = 'summary') {
    this.activeTab = tab;
    this.modalEl?.classList.remove('hidden');
    this.render();
  }

  close() {
    this.audio.stopSpeech();
    this.modalEl?.classList.add('hidden');
    this.onClose?.();
  }

  render() {
    document.querySelectorAll('[data-summary-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.summaryTab === this.activeTab);
    });

    const body = document.getElementById('parent-summary-body');
    if (!body) return;
    body.innerHTML = '';

    if (this.activeTab === 'summary') this.#renderSummaryTab(body);
    else if (this.activeTab === 'tips') this.#renderTipsTab(body);
    else this.#renderLocalProfileTab(body);
  }

  #renderSummaryTab(container) {
    if (!this.weekPack) return;
    const stats = this.store.getWeekStats(this.weekPack);
    const prog = this.store.getWeekProgress(this.weekPack.id);
    const profile = this.store.getProfile();
    const today = getHKTDateString();

    // Certificate or Progress Milestone Banner
    const certBox = document.createElement('div');
    certBox.className = `certificate-banner ${stats.isHundredPercent ? 'is-unlocked' : ''}`;
    const certTitle = document.createElement('div');
    certTitle.style.fontWeight = '900';
    certTitle.style.fontSize = '16px';
    certTitle.textContent = stats.isHundredPercent
      ? `🏆 本週 100% 榮譽結業證書 — ${this.weekPack.shortLabel} 達標！`
      : `🎯 本週目標：完成 ${stats.totalCount} 項面試實戰任務（目前 ${stats.completedCount}/${stats.totalCount} • ${stats.percent}%）`;

    const certSub = document.createElement('div');
    certSub.style.fontSize = '13px';
    certSub.style.marginTop = '4px';
    certSub.textContent = stats.isHundredPercent
      ? `頒發給：${profile.playerName}｜解鎖時間：${stats.certificateUnlockedAt || today}｜屋內「🏆 100% 週冠軍榮耀金星盃」已擺設！`
      : '每週達成 100% 完成度即自動頒發電子證書、+500 💰、+5 🌟 並解鎖 3D 屋內專屬榮耀金盃！';

    certBox.append(certTitle, certSub);
    container.appendChild(certBox);

    // KPI Grid
    const kpiGrid = document.createElement('div');
    kpiGrid.className = 'kpi-grid';
    [
      { val: `${stats.percent}%`, label: `${this.weekPack.shortLabel} 總進度` },
      { val: `🇬🇧 ${stats.engDone}/${stats.engTotal}`, label: '英文個人朗讀＆追問' },
      { val: `🇭🇰 ${stats.cantoneseDone}/${stats.cantoneseTotal}`, label: '粵語小組協作討論' },
      { val: `🎀 ${stats.etiquetteDone}/${stats.etiquetteTotal}`, label: '進退場禮儀與時事' }
    ].forEach((k) => {
      const box = document.createElement('div');
      box.className = 'kpi-box';
      const v = document.createElement('div');
      v.className = 'kpi-box__val';
      v.textContent = k.val;
      const l = document.createElement('div');
      l.className = 'kpi-box__label';
      l.textContent = k.label;
      box.append(v, l);
      kpiGrid.appendChild(box);
    });
    container.appendChild(kpiGrid);

    // Completed & Pending Mission List
    const doneSet = new Set(prog.completedMissionIds);
    const listCard = document.createElement('div');
    listCard.className = 'info-card selectable-text';
    const listHead = document.createElement('div');
    listHead.className = 'quiz-question-meta';
    const lt = document.createElement('strong');
    lt.textContent = `📋 ${this.weekPack.title}（逐日任務狀態）`;
    const exportBtn = document.createElement('button');
    exportBtn.id = 'btn-export-parent-summary';
    exportBtn.type = 'button';
    exportBtn.className = 'valley-pill';
    exportBtn.textContent = '📤 複製家長摘要報告';
    exportBtn.addEventListener('click', () => this.#exportReport(container));
    listHead.append(lt, exportBtn);
    listCard.appendChild(listHead);

    this.weekPack.missions.forEach((m) => {
      const done = doneSet.has(m.id);
      const row = document.createElement('div');
      row.className = 'quiz-question-meta';
      row.style.borderTop = '1px solid #f0e6d2';
      row.style.paddingTop = '6px';

      const left = document.createElement('span');
      left.style.fontSize = '13px';
      left.style.fontWeight = done ? '800' : '600';
      left.textContent = `${done ? '✅' : '⬜'} ${m.missionTitle}`;

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'valley-pill';
      goBtn.textContent = done ? '重溫' : '前往';
      goBtn.addEventListener('click', () => {
        this.close();
        this.onNavigateSlot?.(m.buildingSlot);
      });
      row.append(left, goBtn);
      listCard.appendChild(row);
    });
    container.appendChild(listCard);

    // Weekend Live Parent Mock Prompts
    const parentCard = document.createElement('div');
    parentCard.className = 'notes-banner selectable-text';
    const pt = document.createElement('div');
    pt.className = 'note-item__title';
    pt.textContent = '👨‍👩‍👧 週末家長真人模擬面試建議（配合本週弱點對練）';
    parentCard.appendChild(pt);

    (this.weekPack.weekendParentTips || []).forEach((tip, i) => {
      const item = document.createElement('div');
      item.className = 'note-item';
      const t = document.createElement('div');
      t.className = 'note-item__title';
      t.textContent = `${i + 1}. ${tip.title}`;
      const p = document.createElement('div');
      p.textContent = tip.prompt;
      const c = document.createElement('div');
      c.className = 'note-item__highlight';
      c.textContent = `👁️ 家長觀察點：${tip.coachPoint}`;
      item.append(t, p, c);
      parentCard.appendChild(item);
    });
    container.appendChild(parentCard);
  }

  #renderTipsTab(container) {
    if (!this.weekPack) return;
    const intro = document.createElement('div');
    intro.className = 'notes-banner selectable-text';
    intro.textContent = `🗣️ ${this.weekPack.title} — 考前黃金面試金句庫（點擊播放聽語調）`;
    container.appendChild(intro);

    (this.weekPack.bookshelfTips || []).forEach((tip) => {
      const card = document.createElement('div');
      card.className = 'info-card selectable-text';
      const txt = document.createElement('div');
      txt.style.fontWeight = '700';
      txt.style.fontSize = '14px';
      txt.textContent = tip;
      card.appendChild(txt);
      container.appendChild(card);
    });
  }

  #renderLocalProfileTab(container) {
    const profile = this.store.getProfile();
    const notice = document.createElement('div');
    notice.className = 'notes-banner selectable-text';
    notice.textContent = '🔒 個人化資料只會儲存在你呢部 iPad／電腦嘅瀏覽器 LocalStorage 入面，絕對唔會上傳上網或寫入公開 GitHub！';
    container.appendChild(notice);

    const form = document.createElement('div');
    form.className = 'info-card';
    form.style.gap = '12px';

    const makeField = (id, label, val, placeholder) => {
      const wrap = document.createElement('div');
      const lbl = document.createElement('label');
      lbl.htmlFor = id;
      lbl.style.fontWeight = '800';
      lbl.style.fontSize = '13px';
      lbl.textContent = label;
      const inp = document.createElement('input');
      inp.id = id;
      inp.type = 'text';
      inp.className = 'nickname-input';
      inp.style.marginTop = '4px';
      inp.value = val || '';
      inp.placeholder = placeholder || '';
      wrap.append(lbl, inp);
      form.appendChild(wrap);
      return inp;
    };

    const nameIn = makeField('local-prof-name', '🎓 學生英文暱稱 (用於對話與證書)', profile.playerName, '例如：Explorer');
    const schoolIn = makeField('local-prof-school', '🏫 目標中學簡稱 (只存本機)', profile.targetSchoolLabel, '心儀 Band 1 英中');
    const dateIn = makeField('local-prof-date', '📅 面試倒數目標日子 (只存本機)', profile.interviewDate, '例如：YYYY-MM-DD');
    const leadIn = makeField('local-prof-leadership', '🏅 服務／風紀關鍵字 (融入 Part i 啟導舉例)', profile.leadershipTag, '學校風紀服務 (School Prefect duty)');
    const stemIn = makeField('local-prof-stem', '🤖 創科／STEAM 獎項經歷 (融入啟導實例)', profile.stemAchievementTag, '校際機械人隊比賽獲獎與除錯經歷');

    const saveBtn = document.createElement('button');
    saveBtn.id = 'btn-save-local-profile';
    saveBtn.type = 'button';
    saveBtn.className = 'btn-3d btn-green';
    saveBtn.textContent = '💾 儲存本機履歷提示設定';
    saveBtn.addEventListener('click', () => {
      this.store.updateLocalProfile({
        playerName: nameIn.value,
        targetSchoolLabel: schoolIn.value,
        interviewDate: dateIn.value,
        leadershipTag: leadIn.value,
        stemAchievementTag: stemIn.value
      });
      this.audio.playSuccess();
      this.onProfileSaved?.();
      this.render();
      this.onToast?.('💾', '已儲存本機個人化面試提示！（僅限此裝置生效）');
    });

    form.appendChild(saveBtn);
    container.appendChild(form);
  }

  async #exportReport(container) {
    const report = this.store.buildParentSummaryReport(this.weekPack);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${this.weekPack.shortLabel} 升中面試訓練摘要`,
          text: report
        });
        this.onToast?.('📤', '已打開系統分享週末摘要！');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(report);
        this.onToast?.('📋', '已複製本週面試進度摘要至剪貼簿！');
      } catch (e) {}
    }

    let box = container.querySelector('#parent-summary-preview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'parent-summary-preview';
      box.className = 'notes-banner selectable-text';
      container.insertBefore(box, container.children[2] || null);
    }
    box.innerHTML = '';
    const title = document.createElement('div');
    title.className = 'note-item__title';
    title.textContent = '📋 家長週末對練進度摘要（已備妥可複製）：';
    const area = document.createElement('textarea');
    area.readOnly = true;
    area.rows = 7;
    area.className = 'spelling-input';
    area.style.width = '100%';
    area.style.marginTop = '8px';
    area.style.fontSize = '13px';
    area.value = report;
    box.append(title, area);
  }
}
