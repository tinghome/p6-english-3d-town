import { VILLAGER_SLOTS } from '../engine/AvatarAndNPCs.js';

export class HudController {
  constructor({ store, engine, audio, onOpenStage, onOpenVillager, onContextAction, onSelectWeek }) {
    this.store = store;
    this.engine = engine;
    this.audio = audio;
    this.onOpenStage = onOpenStage;
    this.onOpenVillager = onOpenVillager;
    this.onContextAction = onContextAction;
    this.onSelectWeek = onSelectWeek;

    this.activePack = null;
    this.manifest = null;
    this.toastTimer = null;

    this.worldLabelsContainer = document.getElementById('world-labels-container');
    this.playerBubbleEl = document.getElementById('player-action-bubble');
    this.indoorExitDoorEl = document.getElementById('indoor-exit-door-label');

    this.buildingLabelEls = new Map();
    this.#buildWorldLabels();
    this.#bindControls();
  }

  #buildWorldLabels() {
    const items = [];

    // 7 stage building floating badges (labels updated dynamically when pack changes)
    ['shop_1', 'shop_2', 'shop_3', 'shop_4', 'shop_5', 'shop_6', 'town_hall'].forEach((slot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-label';
      btn.style.display = 'none';
      const iconEl = document.createElement('span');
      iconEl.className = 'world-label__icon';
      const textWrap = document.createElement('div');
      const titleEl = document.createElement('div');
      titleEl.className = 'world-label__title';
      const subEl = document.createElement('div');
      subEl.className = 'world-label__sub';
      textWrap.append(titleEl, subEl);
      btn.append(iconEl, textWrap);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.navigateToSlot(slot);
      });

      this.worldLabelsContainer.appendChild(btn);
      this.buildingLabelEls.set(slot, { btn, iconEl, titleEl, subEl });
      items.push({ buildingSlot: slot, el: btn });
    });

    // Personal Home label (single-line compact pill)
    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = 'world-label world-label--home';
    homeBtn.style.display = 'none';
    const hIcon = document.createElement('span');
    hIcon.className = 'world-label__icon';
    hIcon.textContent = '🏡';
    const hTitle = document.createElement('span');
    hTitle.className = 'world-label__title';
    hTitle.textContent = '自己屋企';
    homeBtn.append(hIcon, hTitle);
    homeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.navigateToHome();
    });
    this.worldLabelsContainer.appendChild(homeBtn);
    items.push({ isMyHome: true, el: homeBtn });

    // Strolling Villagers labels
    VILLAGER_SLOTS.forEach((v) => {
      const vBtn = document.createElement('button');
      vBtn.type = 'button';
      vBtn.className = 'world-label world-label--villager';
      vBtn.style.display = 'none';
      const vIcon = document.createElement('span');
      vIcon.className = 'world-label__icon';
      vIcon.textContent = v.icon;
      const vTitle = document.createElement('span');
      vTitle.className = 'world-label__title';
      vTitle.textContent = `${v.name.split(' ')[0]}・傾偈`;
      vBtn.append(vIcon, vTitle);
      vBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onOpenVillager?.(v.slot);
      });
      this.worldLabelsContainer.appendChild(vBtn);
      items.push({ villagerSlot: v.slot, el: vBtn });
    });

    // Plaza Pet Gacha Capsule Machine label (single-line compact pill)
    const gachaBtn = document.createElement('button');
    gachaBtn.type = 'button';
    gachaBtn.className = 'world-label world-label--villager';
    gachaBtn.style.display = 'none';
    const gIcon = document.createElement('span');
    gIcon.className = 'world-label__icon';
    gIcon.textContent = '🎰';
    const gTitle = document.createElement('span');
    gTitle.className = 'world-label__title';
    gTitle.textContent = '寵物扭蛋 (3🌟)';
    gachaBtn.append(gIcon, gTitle);
    gachaBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeDrawers();
      this.engine.navigateToGacha();
    });
    this.worldLabelsContainer.appendChild(gachaBtn);
    items.push({ isGachaMachine: true, el: gachaBtn });

    this.indoorExitDoorEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.exitIndoorToTown();
    });

    this.engine.registerWorldLabels(items, this.playerBubbleEl, this.indoorExitDoorEl);
  }

  #bindControls() {
    document.getElementById('btn-context-action')?.addEventListener('click', () => this.onContextAction?.());
    this.playerBubbleEl?.addEventListener('click', () => this.onContextAction?.());

    // D-Pad Movement
    document.querySelectorAll('.move-btn').forEach((btn) => {
      const dir = btn.dataset.move;
      const start = (e) => {
        e.preventDefault();
        try {
          if (e.pointerId != null && btn.setPointerCapture) btn.setPointerCapture(e.pointerId);
        } catch (err) {}
        btn.classList.add('is-active');
        this.engine.input.setMoveKey(dir, true);
      };
      const stop = (e) => {
        try {
          if (e && e.pointerId != null && btn.releasePointerCapture) btn.releasePointerCapture(e.pointerId);
        } catch (err) {}
        btn.classList.remove('is-active');
        this.engine.input.setMoveKey(dir, false);
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('lostpointercapture', stop);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    // Keyboard WASD / Arrow Keys / Space
    window.addEventListener('keydown', (e) => {
      if (this.engine.modalPaused) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.engine.input.setMoveKey('up', true);
      if (k === 's' || e.key === 'ArrowDown') this.engine.input.setMoveKey('down', true);
      if (k === 'a' || e.key === 'ArrowLeft') this.engine.input.setMoveKey('left', true);
      if (k === 'd' || e.key === 'ArrowRight') this.engine.input.setMoveKey('right', true);
      if (e.key === ' ') {
        e.preventDefault();
        this.onContextAction?.();
      }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.engine.input.setMoveKey('up', false);
      if (k === 's' || e.key === 'ArrowDown') this.engine.input.setMoveKey('down', false);
      if (k === 'a' || e.key === 'ArrowLeft') this.engine.input.setMoveKey('left', false);
      if (k === 'd' || e.key === 'ArrowRight') this.engine.input.setMoveKey('right', false);
    });
    window.addEventListener('blur', () => this.engine.input.clearInputState());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.engine.input.clearInputState();
        this.audio.stopSpeech();
      }
    });

    // Camera & Pop-out Drawers
    document.getElementById('btn-cam-reset')?.addEventListener('click', () => this.engine.resetCamera());

    document.getElementById('btn-toggle-dpad')?.addEventListener('click', () => {
      document.getElementById('dpad-card')?.classList.toggle('is-collapsed');
    });

    document.getElementById('btn-toggle-stages')?.addEventListener('click', () => {
      const drawer = document.getElementById('stage-drawer');
      const toolDrawer = document.getElementById('tool-drawer');
      toolDrawer?.classList.add('hidden');
      document.getElementById('btn-toggle-toolbag')?.setAttribute('aria-expanded', 'false');
      const willShow = drawer?.classList.contains('hidden');
      drawer?.classList.toggle('hidden');
      document.getElementById('btn-toggle-stages')?.setAttribute('aria-expanded', willShow ? 'true' : 'false');
      const chev = document.getElementById('stages-chevron');
      if (chev) chev.textContent = willShow ? '▴' : '▾';
    });

    document.getElementById('btn-toggle-toolbag')?.addEventListener('click', () => {
      const toolDrawer = document.getElementById('tool-drawer');
      const stageDrawer = document.getElementById('stage-drawer');
      stageDrawer?.classList.add('hidden');
      document.getElementById('btn-toggle-stages')?.setAttribute('aria-expanded', 'false');
      const chev = document.getElementById('stages-chevron');
      if (chev) chev.textContent = '▾';
      const willShow = toolDrawer?.classList.contains('hidden');
      toolDrawer?.classList.toggle('hidden');
      document.getElementById('btn-toggle-toolbag')?.setAttribute('aria-expanded', willShow ? 'true' : 'false');
    });

    document.getElementById('canvas-container')?.addEventListener('pointerdown', () => {
      this.closeDrawers();
    });

    // Fullscreen
    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      const isStandalone = Boolean(
        window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true
      );
      if (isStandalone) {
        this.engine.onWindowResize();
        this.showToast('⛶', '目前已處於「主畫面」獨立全螢幕模式！');
        return;
      }
      const docEl = document.documentElement;
      const isFs = document.fullscreenElement || document.webkitFullscreenElement;
      if (!isFs) {
        const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
        if (req) {
          Promise.resolve(req.call(docEl)).catch(() => {
            this.engine.onWindowResize();
            this.showToast('⛶', '已拉滿視窗高度！iPad Safari 亦可透過「加入主畫面」獲得全螢幕體驗！');
          });
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) Promise.resolve(exit.call(document)).catch(() => {});
      }
      setTimeout(() => this.engine.onWindowResize(), 120);
    });
  }

  setWeekContext(manifest, activePack) {
    this.manifest = manifest;
    this.activePack = activePack;
    this.refreshAll();
  }

  closeDrawers() {
    document.getElementById('stage-drawer')?.classList.add('hidden');
    document.getElementById('tool-drawer')?.classList.add('hidden');
    document.getElementById('btn-toggle-stages')?.setAttribute('aria-expanded', 'false');
    document.getElementById('btn-toggle-toolbag')?.setAttribute('aria-expanded', 'false');
    const chev = document.getElementById('stages-chevron');
    if (chev) chev.textContent = '▾';
  }

  refreshAll() {
    const profile = this.store.getProfile();
    const town = this.store.getTown();

    document.getElementById('bells-count').textContent = town.bells.toLocaleString();
    const starEl = document.getElementById('star-tokens-count');
    if (starEl) starEl.textContent = String(town.starTokens ?? 0);

    const comboPill = document.getElementById('hud-combo-pill');
    const comboCountEl = document.getElementById('hud-combo-count');
    if (comboPill && comboCountEl) {
      if ((town.comboStreak || 0) >= 2) {
        comboPill.classList.remove('hidden');
        comboPill.classList.toggle('combo-pill--fever', town.comboStreak >= 5);
        comboCountEl.textContent = town.comboStreak >= 5 ? `x${town.comboStreak} ⚡` : `x${town.comboStreak}`;
      } else {
        comboPill.classList.add('hidden');
        comboPill.classList.remove('combo-pill--fever');
      }
    }

    document.getElementById('player-name-label').textContent = profile.playerName;
    document.getElementById('sound-label').textContent = profile.soundEnabled ? '音效開' : '已靜音';
    document.getElementById('sound-icon').textContent = profile.soundEnabled ? '🔊' : '🔇';
    document.getElementById('lang-label').textContent = profile.bilingualMode ? '中/EN' : 'English';

    const expBadge = document.getElementById('expand-level-badge');
    if (expBadge) expBadge.textContent = `屋${town.indoorLv}•園${town.outdoorLv}`;

    const toolIcons = { rod: '🎣', water: '🚿', shovel: '⛏️', axe: '🪓', net: '🕸️' };
    const bagIconEl = document.getElementById('active-tool-icon');
    if (bagIconEl) bagIconEl.textContent = toolIcons[town.currentTool] || '🕸️';

    const lightBtn = document.getElementById('btn-lighting');
    if (lightBtn) {
      lightBtn.textContent = town.lightingMode === 'day' ? '☀️' : (town.lightingMode === 'dusk' ? '🌅' : '🌙');
    }

    // Tool buttons active state
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tool === town.currentTool);
    });

    if (this.activePack) {
      const packLabel = document.getElementById('active-pack-label');
      if (packLabel) packLabel.textContent = this.activePack.shortLabel;

      const stats = this.store.getWeekStats(this.activePack);
      const prog = this.store.getWeekProgress(this.activePack.id);
      const activeWeekNum = this.activePack.weekNumber || 1;

      const shortWeekEl = document.getElementById('hud-week-short');
      if (shortWeekEl) shortWeekEl.textContent = `W${activeWeekNum}`;

      const mastEl = document.getElementById('total-mastered-pill');
      if (mastEl) mastEl.textContent = `${stats.completedCount}/${stats.totalCount}`;

      const newWeekDot = document.getElementById('hud-new-week-dot');
      if (newWeekDot) {
        const hasNewUnstarted = (this.manifest?.weeks || []).some((w) => {
          const wNum = w.weekNumber || 0;
          const wDone = (this.store.getWeekProgress(w.id).completedMissionIds || []).length;
          return wNum > activeWeekNum && wDone === 0;
        });
        newWeekDot.classList.toggle('hidden', !hasNewUnstarted);
      }

      const progTxt = document.getElementById('weekly-progress-text');
      if (progTxt) {
        progTxt.textContent = `Week ${activeWeekNum} 進度：${stats.completedCount} / ${stats.totalCount} 任務 (${stats.percent}%)`;
      }

      const progFill = document.getElementById('weekly-progress-fill');
      if (progFill) {
        progFill.style.width = `${stats.percent}%`;
        progFill.parentElement?.setAttribute('aria-valuenow', String(stats.percent));
      }

      const engBadge = document.getElementById('badge-part-eng');
      if (engBadge) {
        engBadge.textContent = `🎙️ 英文個人 ${stats.engDone}/${stats.engTotal}`;
        engBadge.classList.toggle('is-complete', stats.engTotal > 0 && stats.engDone === stats.engTotal);
      }

      const canBadge = document.getElementById('badge-part-can');
      if (canBadge) {
        canBadge.textContent = `💬 粵語小組 ${stats.cantoneseDone}/${stats.cantoneseTotal}`;
        canBadge.classList.toggle('is-complete', stats.cantoneseTotal > 0 && stats.cantoneseDone === stats.cantoneseTotal);
      }

      const etiBadge = document.getElementById('badge-part-eti');
      if (etiBadge) {
        etiBadge.textContent = `🎀 禮儀 ${stats.etiquetteDone}/${stats.etiquetteTotal}`;
        etiBadge.classList.toggle('is-complete', stats.etiquetteTotal > 0 && stats.etiquetteDone === stats.etiquetteTotal);
      }

      this.#renderWeekPills(stats);
      this.#renderStagePills(prog);
      this.#updateWorldLabelsContent(prog);
    }

    this.updateProximityUI(this.engine.nearInteractiveTarget);
  }

  #renderWeekPills(activeStats) {
    const bar = document.getElementById('week-pills-bar');
    if (!bar || !this.activePack) return;
    bar.innerHTML = '';

    const activeWeekNum = this.activePack.weekNumber || 1;
    const weeks = this.manifest?.weeks || [];
    weeks.forEach((w) => {
      const wNum = w.weekNumber || 1;
      const wDone = (this.store.getWeekProgress(w.id).completedMissionIds || []).length;
      const wTotal = w.id === this.activePack.id ? (activeStats?.totalCount || 7) : 7;
      const isCurrent = w.id === this.activePack.id;
      const isDone = wDone >= wTotal;
      const isNew = wNum > activeWeekNum && wDone === 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `week-pill ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-complete' : ''}`;
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      btn.textContent = `${isDone ? '✅' : '🗓️'} Week ${wNum} (${wDone}/${wTotal})${isNew ? ' ✨' : ''}`;
      btn.addEventListener('click', () => {
        if (!isCurrent) this.onSelectWeek?.(w.id);
      });
      bar.appendChild(btn);
    });
  }

  #renderStagePills(prog) {
    const bar = document.getElementById('stage-pills-bar');
    if (!bar || !this.activePack) return;
    bar.innerHTML = '';

    const missions = this.activePack.missions || [];
    const doneSet = new Set(prog.completedMissionIds || []);

    missions.forEach((m) => {
      const isDone = doneSet.has(m.id);
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `stage-pill ${isDone ? 'stage-pill--done' : ''}`;
      pill.textContent = `${m.dayLabel || `Day ${m.num}`}・${m.shortTab} ${isDone ? '✅' : '○'}`;
      pill.addEventListener('click', () => {
        this.closeDrawers();
        this.engine.navigateToSlot(m.buildingSlot);
      });
      bar.appendChild(pill);
    });

    const nextMission = missions.find((m) => !doneSet.has(m.id)) || missions[0];
    const guideTxt = document.getElementById('guide-btn-text');
    if (guideTxt && nextMission) guideTxt.textContent = nextMission.dayLabel || `Day ${nextMission.num}`;
  }

  #updateWorldLabelsContent(prog) {
    if (!this.activePack) return;
    const missions = this.activePack.missions || [];
    const doneSet = new Set(prog.completedMissionIds || []);

    this.buildingLabelEls.forEach((refs, slot) => {
      const m = missions.find((x) => x.buildingSlot === slot);
      if (!m) {
        refs.btn.classList.add('hidden');
        return;
      }
      refs.btn.classList.remove('hidden');
      const isDone = doneSet.has(m.id);
      refs.btn.classList.toggle('world-label--done', isDone);
      refs.iconEl.textContent = isDone ? '✅' : (m.icon || '🎙️');
      refs.titleEl.textContent = `${m.dayLabel || `Day ${m.num}`}・${m.shopName.replace(/^[0-9🏛️.\s]+/, '')}`;
      if (refs.subEl) refs.subEl.textContent = '';
    });
  }

  syncZoneUI(zone) {
    const inHud = document.getElementById('indoor-cabin-hud');
    const outDock = document.getElementById('outdoor-tool-dock');
    const furnEditPill = document.getElementById('indoor-furn-edit-pill');
    const homeBtnTxt = document.getElementById('my-home-btn-text');

    if (zone === 'indoor') {
      outDock?.classList.add('hidden');
      inHud?.classList.remove('hidden');
      furnEditPill?.classList.add('hidden');
      if (homeBtnTxt) homeBtnTxt.textContent = '回大街';
    } else {
      inHud?.classList.add('hidden');
      outDock?.classList.remove('hidden');
      if (homeBtnTxt) homeBtnTxt.textContent = '返屋企';
    }
  }

  updateProximityUI(target) {
    const bubbleTextEl = document.getElementById('player-bubble-text');
    const ctaIconEl = document.getElementById('context-action-icon');
    const ctaLabelEl = document.getElementById('context-action-label');

    if (target) {
      let bText = target.bubbleText;
      if (target.type === 'building_slot' && this.activePack) {
        const m = (this.activePack.missions || []).find((x) => x.buildingSlot === target.buildingSlot);
        if (m) bText = `${m.dayLabel || `Day ${m.num}`}：${m.shopName.replace(/^[0-9🏛️.\s]+/, '')}`;
      }
      if (bubbleTextEl) bubbleTextEl.textContent = bText;
      if (ctaIconEl) ctaIconEl.textContent = target.icon;
      if (ctaLabelEl) ctaLabelEl.textContent = target.ctaLabel;
    } else {
      const town = this.store.getTown();
      const tool = town.currentTool;
      const toolIcons = { rod: '🎣', water: '🚿', shovel: '⛏️', axe: '🪓', net: '🦋' };
      const toolLabels = {
        rod: `釣魚 (${town.fishBaits})`,
        water: `淋水 (${town.waterDrops})`,
        shovel: `掘寶 (${town.shovelCharges ?? 0})`,
        axe: '搖樹摘果',
        net: `捉昆蟲 (${town.bugNets})`
      };
      if (ctaIconEl) ctaIconEl.textContent = toolIcons[tool] || '🦋';
      if (ctaLabelEl) ctaLabelEl.textContent = toolLabels[tool] || `捉昆蟲 (${town.bugNets})`;
    }
  }

  showToast(icon, message) {
    const toast = document.getElementById('unlock-toast');
    const iconEl = document.getElementById('toast-icon');
    const textEl = document.getElementById('toast-title');
    if (!toast || !iconEl || !textEl) return;

    iconEl.textContent = icon;
    textEl.textContent = message;
    toast.classList.remove('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
  }
}
