import {
  FURNITURE_CATALOG,
  GARDEN_CATALOG,
  FISH_CATALOG,
  CRITTER_CATALOG,
  NPC_CATALOG,
  PET_CATALOG,
  GACHA_COST_STARS,
  TOOL_META,
  RESPAWN_COOLDOWN_MS
} from './GameStore.js';
import { WeekPackLoader } from './WeekPackLoader.js';
import { getActivePlotCount } from '../engine/OutdoorBuilder.js';

const LUCKY_BONUS_CHANCE = 0.05; // 1/20 special rare / bountiful reward chance

const ALL_TOWN_MODAL_IDS = [
  'npc-chat-modal',
  'toolbox-modal',
  'houses-modal',
  'fishing-modal',
  'expand-modal',
  'catalog-modal',
  'garden-modal',
  'critters-modal',
  'friends-modal',
  'miles-modal',
  'gacha-modal',
  'nickname-modal'
];

export class TownModals {
  constructor({ store, engine, audio, hud, onOpenStage, onOpenFiltered, onOpenJournal }) {
    this.store = store;
    this.engine = engine;
    this.audio = audio;
    this.hud = hud;
    this.onOpenStage = onOpenStage;
    this.onOpenFiltered = onOpenFiltered;
    this.onOpenJournal = onOpenJournal;

    this.activePack = null;
    this.resetArmed = false;
    this.resetArmTimer = null;

    this.#bindEvents();
  }

  setPackContext(pack) {
    this.activePack = pack;
    this.#renderToolboxFilters();
  }

  isAnyOpen() {
    return ALL_TOWN_MODAL_IDS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
  }

  openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    this.engine.setModalPaused(true);
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    if (id === 'npc-chat-modal') this.audio.stopSpeech();
    this.engine.setModalPaused(this.isAnyOpen());
  }

  #bindEvents() {
    ALL_TOWN_MODAL_IDS.forEach((mid) => {
      const el = document.getElementById(mid);
      el?.addEventListener('click', (e) => {
        if (e.target === el) this.closeModal(mid);
      });
    });

    document.getElementById('btn-open-toolbox')?.addEventListener('click', () => {
      this.hud.closeDrawers?.();
      this.#refreshToolboxCounts();
      this.openModal('toolbox-modal');
    });
    document.getElementById('btn-close-toolbox')?.addEventListener('click', () => this.closeModal('toolbox-modal'));

    document.getElementById('btn-phone-gacha')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.openGachaModal();
    });
    document.getElementById('btn-phone-journal')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.onOpenJournal?.('summary');
    });
    document.getElementById('btn-phone-houses')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderHousesModal();
      this.openModal('houses-modal');
    });

    // Pet Gacha & Companion Modal
    document.getElementById('btn-open-gacha')?.addEventListener('click', () => {
      this.hud.closeDrawers?.();
      this.openGachaModal();
    });
    document.getElementById('btn-close-gacha')?.addEventListener('click', () => this.closeModal('gacha-modal'));
    document.getElementById('btn-pull-gacha')?.addEventListener('click', () => {
      const res = this.store.pullPetGacha();
      if (!res.ok) {
        this.audio.playWrong();
        this.hud.showToast('🌟', `星幣不足！仲差 ${res.needed} 🌟（答對英文題或連擊即可獲得！）`);
        return;
      }
      const t = this.store.getTown();
      const petLv = t.petsOwned[t.equippedPetId]?.level || 1;
      this.engine.setCompanionPet(t.equippedPetId, petLv);
      this.engine.triggerPetTrick();
      this.audio.playGachaFanfare(res.pet.rarity);
      this.hud.refreshAll();
      this.renderGachaModal(res);
    });
    document.getElementById('btn-rest-pet')?.addEventListener('click', () => {
      this.store.equipPet(null);
      this.engine.setCompanionPet(null, 1);
      this.audio.playPop();
      this.renderGachaModal();
      this.hud.showToast('💤', '小跟班返咗去休息啦！隨時可喺扭蛋圖鑑叫佢出嚟！');
    });

    document.getElementById('btn-zone-outdoor')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.engine.setZone('outdoor');
    });
    document.getElementById('btn-zone-indoor')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.engine.setZone('indoor');
    });

    // Houses Revision Notes Hub
    document.getElementById('btn-open-houses')?.addEventListener('click', () => {
      this.hud.closeDrawers?.();
      this.renderHousesModal();
      this.openModal('houses-modal');
    });
    document.getElementById('btn-close-houses')?.addEventListener('click', () => this.closeModal('houses-modal'));

    // Fishing
    document.getElementById('btn-open-fishing')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderFishingModal();
      this.openModal('fishing-modal');
    });
    document.getElementById('btn-close-fishing')?.addEventListener('click', () => this.closeModal('fishing-modal'));
    document.getElementById('btn-modal-cast-rod')?.addEventListener('click', () => this.castFishingRod({}));
    document.getElementById('btn-modal-shake-tree')?.addEventListener('click', () => this.shakeFruitTree({}));

    // Expand
    document.getElementById('btn-open-expand')?.addEventListener('click', () => {
      this.hud.closeDrawers?.();
      this.renderExpandModal();
      this.openModal('expand-modal');
    });
    document.getElementById('btn-indoor-expand')?.addEventListener('click', () => {
      this.renderExpandModal();
      this.openModal('expand-modal');
    });
    document.getElementById('btn-close-expand')?.addEventListener('click', () => this.closeModal('expand-modal'));
    document.getElementById('btn-upgrade-indoor')?.addEventListener('click', () => this.#upgradeIndoor());
    document.getElementById('btn-upgrade-outdoor')?.addEventListener('click', () => this.#upgradeOutdoor());
    document.getElementById('btn-reset-expansion')?.addEventListener('click', () => {
      const town = this.store.getTown();
      town.indoorLv = 1;
      town.outdoorLv = 1;
      this.store.save();
      this.engine.syncRoom(1, town.furniture, true);
      this.engine.syncGarden(1, town.gardenStages, true);
      this.hud.refreshAll();
      this.renderExpandModal();
    });

    // Catalog
    document.getElementById('btn-open-catalog')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderCatalogModal();
      this.openModal('catalog-modal');
    });
    document.getElementById('btn-indoor-drop-furn')?.addEventListener('click', () => {
      this.renderCatalogModal();
      this.openModal('catalog-modal');
    });
    document.getElementById('btn-close-catalog')?.addEventListener('click', () => this.closeModal('catalog-modal'));
    document.getElementById('btn-reset-room')?.addEventListener('click', () => {
      const town = this.store.getTown();
      FURNITURE_CATALOG.forEach((f) => {
        const wasUnlocked = Boolean(town.furniture[f.id]?.unlocked || f.defaultUnlocked);
        town.furniture[f.id] = {
          unlocked: wasUnlocked,
          placed: wasUnlocked,
          x: f.defaultX,
          z: f.defaultZ,
          rotY: 0
        };
      });
      this.store.save();
      this.engine.syncRoom(town.indoorLv, town.furniture, false);
      this.renderCatalogModal();
      this.hud.refreshAll();
    });

    // Garden
    document.getElementById('btn-open-garden')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderGardenModal();
      this.openModal('garden-modal');
    });
    document.getElementById('btn-close-garden')?.addEventListener('click', () => this.closeModal('garden-modal'));
    document.getElementById('btn-water-all')?.addEventListener('click', () => {
      if (!this.ensureEquippedTool('water', '淋花／護理花圃')) return;
      const town = this.store.getTown();
      const maxPlots = getActivePlotCount(town.outdoorLv);
      if (town.waterDrops <= 0) {
        this.audio.playWrong();
        this.hud.showToast('💧', '水滴不足！去商店答對英文題即可獲得新水滴！');
        return;
      }
      let used = 0;
      for (let i = 0; i < maxPlots && town.waterDrops > 0; i++) {
        while (town.gardenStages[i] < 3 && town.waterDrops > 0) {
          town.gardenStages[i] += 1;
          town.waterDrops -= 1;
          used += 1;
        }
      }
      if (used === 0) {
        this.audio.playPop();
        this.hud.showToast('🌸', '全部花圃已經開花啦！可以直接點擊收成！');
        return;
      }
      this.store.save();
      this.engine.syncGarden(town.outdoorLv, town.gardenStages, false);
      const isBountiful = Math.random() < LUCKY_BONUS_CHANCE;
      if (isBountiful) {
        town.bells += 300;
        town.starTokens += 1;
        town.harvestBag += 1;
        this.store.save();
        this.audio.playGachaFanfare('SR');
        this.engine.triggerCelebrationJump();
        this.hud.refreshAll();
        this.renderGardenModal();
        this.hud.showToast('🌟', `【花園甘露大豐收！】一次過灌溉 ${used} 💧，額外獲 +300 💰、+1 🌟 星幣 ＆ +1 鮮花禮盒！`);
      } else {
        this.renderGardenModal();
        this.hud.refreshAll();
        this.audio.playSuccess();
        this.hud.showToast('💦', `消耗了 ${used} 💧 水滴灌溉花圃！（餘 ${town.waterDrops} 💧）`);
      }
    });

    // Critters
    document.getElementById('btn-open-critters')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderCrittersModal();
      this.openModal('critters-modal');
    });
    document.getElementById('btn-close-critters')?.addEventListener('click', () => this.closeModal('critters-modal'));
    document.getElementById('btn-catch-random')?.addEventListener('click', () => this.catchRandomBug({}));

    // Friends
    document.getElementById('btn-open-friends')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderFriendsModal();
      this.openModal('friends-modal');
    });
    document.getElementById('btn-close-friends')?.addEventListener('click', () => this.closeModal('friends-modal'));

    // Miles / Scoreboard
    document.getElementById('btn-open-miles')?.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.renderMilesModal();
      this.openModal('miles-modal');
    });
    document.getElementById('btn-close-miles')?.addEventListener('click', () => this.closeModal('miles-modal'));
    document.getElementById('btn-reset-save')?.addEventListener('click', () => this.#handleResetSaveClick());

    // Villager Chat Close
    document.getElementById('btn-close-npc-chat')?.addEventListener('click', () => this.closeModal('npc-chat-modal'));

    // Nickname Modal
    document.getElementById('btn-player-badge')?.addEventListener('click', () => {
      const input = document.getElementById('nickname-input');
      if (input) input.value = this.store.getProfile().playerName;
      this.openModal('nickname-modal');
      setTimeout(() => input?.focus(), 60);
    });
    document.getElementById('btn-close-nickname')?.addEventListener('click', () => this.closeModal('nickname-modal'));
    document.getElementById('btn-save-nickname')?.addEventListener('click', () => {
      const input = document.getElementById('nickname-input');
      this.store.setPlayerName(input ? input.value : 'Explorer');
      this.closeModal('nickname-modal');
      this.hud.refreshAll();
      this.hud.showToast('🎓', `已更新玩家名稱為「${this.store.getProfile().playerName}」！`);
    });
  }

  #refreshToolboxCounts() {
    const town = this.store.getTown();
    const maxPlots = getActivePlotCount(town.outdoorLv);
    const blooming = town.gardenStages.slice(0, maxPlots).filter((s) => s >= 3).length;
    const unlockedFurn = FURNITURE_CATALOG.filter((f) => town.furniture[f.id]?.unlocked).length;
    const fishCaught = FISH_CATALOG.filter((f) => (town.fishCaught[f.id] || 0) > 0).length;
    const critterCaught = CRITTER_CATALOG.filter((c) => (town.crittersCaught[c.id] || 0) > 0).length;
    const ownedPets = PET_CATALOG.filter((p) => Boolean(town.petsOwned?.[p.id])).length;
    const totalLv = Object.values(town.npcFriendship).reduce((acc, n) => acc + n.level, 0);

    document.getElementById('garden-count').textContent = `${blooming}/${maxPlots}`;
    document.getElementById('water-count').textContent = String(town.waterDrops);
    document.getElementById('fish-count').textContent = `${fishCaught}/${FISH_CATALOG.length}`;
    document.getElementById('furniture-count').textContent = `${unlockedFurn}/${FURNITURE_CATALOG.length}`;
    document.getElementById('friendship-total').textContent = `Lv.${totalLv}`;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('phone-pet-count', `${ownedPets}/${PET_CATALOG.length}`);
    const stats = this.activePack ? this.store.getWeekStats(this.activePack) : { completedCount: 0, totalCount: 7 };
    setTxt('phone-mistake-count', `${stats.completedCount}/${stats.totalCount}`);
    setTxt('bait-count', town.fishBaits);
    setTxt('critter-count', `${critterCaught}/${CRITTER_CATALOG.length}`);
    setTxt('net-count', town.bugNets);
  }

  openGachaModal() {
    this.renderGachaModal(null);
    this.openModal('gacha-modal');
  }

  renderGachaModal(lastPullResult = null) {
    const town = this.store.getTown();
    const starEl = document.getElementById('modal-star-count');
    const treatEl = document.getElementById('modal-treat-count');
    if (starEl) starEl.textContent = String(town.starTokens ?? 0);
    if (treatEl) treatEl.textContent = String(town.petTreats ?? 0);

    const pullBtn = document.getElementById('btn-pull-gacha');
    if (pullBtn) {
      if (town.starTokens >= GACHA_COST_STARS) {
        pullBtn.disabled = false;
        pullBtn.textContent = `🎰 投入 ${GACHA_COST_STARS} 🌟 扭蛋抽小寵物`;
      } else {
        pullBtn.disabled = false;
        pullBtn.textContent = `🌟 星幣不足 (${town.starTokens}/${GACHA_COST_STARS}，快去答題！)`;
      }
    }

    const restBtn = document.getElementById('btn-rest-pet');
    if (restBtn) {
      restBtn.classList.toggle('hidden', !town.equippedPetId);
    }

    const revealEl = document.getElementById('gacha-reveal-banner');
    if (revealEl) {
      if (lastPullResult && lastPullResult.pet) {
        revealEl.classList.remove('hidden');
        revealEl.innerHTML = '';
        const left = document.createElement('div');
        left.style.fontWeight = '800';
        left.textContent = lastPullResult.isNew
          ? `🎊 扭蛋大成功！解鎖全新 [${lastPullResult.pet.rarity}] ${lastPullResult.pet.icon} ${lastPullResult.pet.name}！（已自動設為跟班）`
          : `✨ 抽中重複夥伴 ${lastPullResult.pet.icon} ${lastPullResult.pet.name}！自動轉化為 +50 EXP ＆ +1 🍖零食！`;
        const right = document.createElement('span');
        right.className = `tag-pill rarity-pill--${lastPullResult.pet.rarity}`;
        right.textContent = lastPullResult.leveledUp
          ? `⬆️ 升至 Lv.${lastPullResult.level}！`
          : `${lastPullResult.pet.rarity} • Lv.${lastPullResult.level}`;
        revealEl.append(left, right);
      } else {
        revealEl.classList.add('hidden');
      }
    }

    const listEl = document.getElementById('pets-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    PET_CATALOG.forEach((pet) => {
      const entry = town.petsOwned?.[pet.id];
      const isOwned = Boolean(entry);
      const isEquipped = town.equippedPetId === pet.id;

      const card = document.createElement('div');
      card.className = `info-card ${isEquipped ? 'info-card--active' : (isOwned ? '' : 'info-card--muted')}`;

      const top = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'quiz-question-meta';
      const ic = document.createElement('span');
      ic.style.fontSize = '26px';
      ic.textContent = isOwned ? pet.icon : '🥚';
      const rar = document.createElement('span');
      rar.className = `tag-pill rarity-pill--${pet.rarity}`;
      rar.textContent = isOwned ? `${pet.rarity} • Lv.${entry.level}` : `${pet.rarity} • 未解鎖`;
      head.append(ic, rar);

      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.marginTop = '4px';
      nm.textContent = isOwned ? pet.name : '神秘扭蛋小跟班';
      const desc = document.createElement('div');
      desc.style.fontSize = '12px';
      desc.style.color = 'var(--ac-muted)';
      desc.textContent = isOwned
        ? `${pet.desc} (${entry.level >= 10 ? 'MAX' : `EXP ${entry.exp}/100`})`
        : `投入 ${GACHA_COST_STARS} 🌟 星幣扭蛋機率獲得`;
      top.append(head, nm, desc);
      card.appendChild(top);

      if (isOwned) {
        const btnRow = document.createElement('div');
        btnRow.style.display = 'flex';
        btnRow.style.flexDirection = 'column';
        btnRow.style.gap = '6px';

        const equipBtn = document.createElement('button');
        equipBtn.type = 'button';
        equipBtn.className = `btn-3d ${isEquipped ? 'btn-green' : 'btn-blue'}`;
        equipBtn.textContent = isEquipped ? '🐾 跟隨探索中' : '🐾 帶佢一齊行街';
        equipBtn.disabled = isEquipped;
        equipBtn.addEventListener('click', () => {
          this.store.equipPet(pet.id);
          this.engine.setCompanionPet(pet.id, entry.level);
          this.engine.triggerPetTrick();
          this.audio.playPop();
          this.renderGachaModal();
          this.hud.showToast(pet.icon, `${pet.name} 出嚟陪你行街啦！`);
        });

        const feedBtn = document.createElement('button');
        feedBtn.type = 'button';
        feedBtn.className = 'valley-pill';
        feedBtn.textContent = `🍖 餵零食 +50 EXP (餘 ${town.petTreats ?? 0})`;
        feedBtn.addEventListener('click', () => {
          const fRes = this.store.feedPet(pet.id);
          if (!fRes.ok) {
            this.audio.playWrong();
            this.hud.showToast('🍖', '寵物零食不足！清零學習日記錯題或抽中重複扭蛋即送零食！');
            return;
          }
          if (this.store.getTown().equippedPetId === pet.id) {
            this.engine.setCompanionPet(pet.id, fRes.level);
            this.engine.triggerPetTrick();
          }
          this.audio.playCombo(fRes.leveledUp ? 5 : 2);
          this.renderGachaModal();
          this.hud.showToast(
            pet.icon,
            fRes.leveledUp
              ? `🎉 ${pet.name} 升至 Lv.${fRes.level}！（Lv.3+ 解鎖金色星光頭冠！）`
              : `${pet.name} 好開心！EXP ${fRes.exp}/100`
          );
        });

        btnRow.append(equipBtn, feedBtn);
        card.appendChild(btnRow);
      }

      listEl.appendChild(card);
    });
  }

  #renderToolboxFilters() {
    const box = document.getElementById('toolbox-part-filters');
    if (!box || !this.activePack) return;
    box.innerHTML = '';

    const missions = this.activePack.missions || [];
    const doneSet = new Set(this.store.getWeekProgress(this.activePack.id).completedMissionIds || []);

    [
      { type: 'ENGLISH_INDIVIDUAL', label: '🎙️ Part i 英文個人面見' },
      { type: 'CANTONESE_GROUP', label: '💬 Part ii 粵語小組討論' },
      { type: 'ETIQUETTE_CHECK', label: '🎀 禮儀與時事總部' }
    ].forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'valley-pill';
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        const list = missions.filter((m) => m.missionType === f.type);
        const target = list.find((m) => !doneSet.has(m.id)) || list[0];
        this.closeModal('toolbox-modal');
        if (target) this.engine.navigateToSlot(target.buildingSlot);
      });
      box.appendChild(btn);
    });

    const summaryBtn = document.createElement('button');
    summaryBtn.type = 'button';
    summaryBtn.className = 'valley-pill';
    summaryBtn.textContent = '👨‍👩‍👧 家長摘要／本機履歷';
    summaryBtn.addEventListener('click', () => {
      this.closeModal('toolbox-modal');
      this.onOpenJournal?.('summary');
    });
    box.appendChild(summaryBtn);
  }

  openVillagerChat(villagerSlot) {
    if (!this.activePack) return;
    const pool = (this.activePack.oralDialogues || []).filter((d) => d.villagerSlot === villagerSlot);
    const list = pool.length > 0 ? pool : (this.activePack.oralDialogues || []);
    if (list.length === 0) return;

    const dlg = list[Math.floor(Math.random() * list.length)];
    const profile = this.store.getProfile();
    const lang = dlg.lang || (villagerSlot === 'squirrel' ? 'zh-HK' : 'en-GB');

    const isDeer = villagerSlot === 'deer';
    document.getElementById('chat-npc-icon').textContent = isDeer ? '🦌' : '🐿️';
    document.getElementById('chat-npc-name').textContent = isDeer ? '小鹿斑比 (Fauna)' : '松鼠潤潤 (Marshal)';
    document.getElementById('chat-npc-role').textContent = isDeer ? '🎙️ 英語面見熱身夥伴' : '💬 粵語小組熱身夥伴';

    const speechText = WeekPackLoader.interpolateProfile(dlg.speech, profile);
    const speechEl = document.getElementById('chat-npc-speech');
    speechEl.textContent = speechText;
    this.audio.playBlip(460);
    this.audio.speak(speechText, 0.98, { lang, role: 'teacher' });

    const choicesBox = document.getElementById('chat-choices-box');
    choicesBox.innerHTML = '';

    dlg.choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-3d ${idx === 0 ? 'btn-blue' : 'btn-amber'} option-btn`;
      btn.style.width = '100%';
      btn.textContent = WeekPackLoader.interpolateProfile(ch.text, profile);

      btn.addEventListener('click', () => {
        speechEl.textContent = ch.replyZh || '';

        if (ch.correct) {
          const { comboStreak } = this.store.recordOralPractice(120);
          this.audio.playCombo(Math.max(2, comboStreak));
          this.hud.refreshAll();
          this.hud.showToast(isDeer ? '🦌' : '🐿️', `熱身對話過關！+120 💰 & +1 🌟星幣！`);
        } else {
          this.audio.playWrong();
        }

        choicesBox.innerHTML = '';
        const actionRow = document.createElement('div');
        actionRow.className = 'tab-bar';

        if (ch.modelSpeech) {
          const shadowBtn = document.createElement('button');
          shadowBtn.type = 'button';
          shadowBtn.className = 'btn-3d btn-blue';
          shadowBtn.textContent = '🗣️ 聽示範跟讀';
          shadowBtn.addEventListener('click', () => this.audio.speak(
            ch.modelSpeech,
            lang.startsWith('zh') ? 1.03 : 0.97,
            { lang, role: lang.startsWith('zh') ? 'student' : 'teacher' }
          ));
          actionRow.appendChild(shadowBtn);
        }

        const againBtn = document.createElement('button');
        againBtn.type = 'button';
        againBtn.className = 'btn-3d btn-green';
        againBtn.textContent = '💬 再練多一次';
        againBtn.addEventListener('click', () => this.openVillagerChat(villagerSlot));

        const giftBtn = document.createElement('button');
        giftBtn.type = 'button';
        giftBtn.className = 'btn-3d btn-amber';
        giftBtn.textContent = '🎁 送禮物打氣 (+100 💰)';
        giftBtn.addEventListener('click', () => {
          const town = this.store.getTown();
          if (town.harvestBag <= 0) {
            this.audio.playWrong();
            this.hud.showToast('🌷', '未有鮮花或鮮果禮物！請先搖樹摘果或到花圃收成！');
            return;
          }
          town.harvestBag -= 1;
          town.bells += 100;
          this.store.save();
          this.audio.playSuccess();
          this.hud.refreshAll();
          speechEl.textContent = `"Thank you for the lovely gift, ${profile.playerName}! 💖 Keep shining! (+100 💰)"`;
        });

        actionRow.append(againBtn, giftBtn);
        choicesBox.appendChild(actionRow);
      });

      choicesBox.appendChild(btn);
    });

    this.openModal('npc-chat-modal');
  }

  renderHousesModal() {
    const grid = document.getElementById('houses-grid');
    if (!grid || !this.activePack) return;
    grid.innerHTML = '';

    const doneSet = new Set(this.store.getWeekProgress(this.activePack.id).completedMissionIds || []);

    (this.activePack.missions || []).forEach((m) => {
      const isDone = doneSet.has(m.id);
      const card = document.createElement('div');
      card.className = `info-card selectable-text ${isDone ? 'info-card--active' : ''}`;

      const top = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'quiz-question-meta';
      const title = document.createElement('strong');
      title.textContent = `${m.icon} ${m.dayLabel || `Day ${m.num}`}・${m.shopName}`;
      const sub = document.createElement('span');
      sub.className = `tag-pill ${isDone ? 'tag-pill--ok' : ''}`;
      sub.textContent = isDone ? `✅ ${m.signSubtitle}` : m.signSubtitle;
      head.append(title, sub);
      top.appendChild(head);

      const notesBox = document.createElement('div');
      notesBox.className = 'notes-banner';
      notesBox.style.marginTop = '8px';
      (m.notes || []).forEach((n) => {
        const row = document.createElement('div');
        row.className = 'note-item';
        const nt = document.createElement('div');
        nt.className = 'note-item__title';
        nt.textContent = `${n.icon || '📌'} ${n.title}`;
        const nb = document.createElement('div');
        nb.textContent = n.body;
        row.append(nt, nb);
        notesBox.appendChild(row);
      });
      top.appendChild(notesBox);

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn-3d btn-green';
      goBtn.textContent = `🧭 前往 ${m.dayLabel || `Day ${m.num}`} 開始特訓`;
      goBtn.addEventListener('click', () => {
        this.closeModal('houses-modal');
        this.engine.navigateToSlot(m.buildingSlot);
      });

      card.append(top, goBtn);
      grid.appendChild(card);
    });
  }

  ensureEquippedTool(requiredTool, actionLabel) {
    const curTool = this.store.getTown().currentTool;
    if (curTool === requiredTool) return true;

    const reqMeta = TOOL_META[requiredTool] || { icon: '🔧', name: requiredTool };
    const curMeta = TOOL_META[curTool] || { icon: '🔧', name: '其他工具' };
    this.audio.playWrong();
    if (this.engine.currentZone === 'outdoor' && !this.isAnyOpen()) {
      document.getElementById('tool-drawer')?.classList.remove('hidden');
      document.getElementById('btn-toggle-toolbag')?.setAttribute('aria-expanded', 'true');
    }
    this.hud.showToast(
      reqMeta.icon,
      `而家攞住【${curMeta.icon} ${curMeta.name}】！請先喺右下角「工具」揀選【${reqMeta.icon} ${reqMeta.name}】先可以${actionLabel}！`
    );
    return false;
  }

  checkDailyHarvestQuota(kind, actionLabel, icon) {
    const q = this.store.getDailyHarvestStatus(kind);
    if (q.remaining <= 0) {
      this.audio.playPop();
      this.hud.showToast(
        icon,
        `今日${actionLabel}已經滿載而歸啦！留返聽日再玩，先去商店挑戰面試任務啦！`
      );
      return false;
    }
    return true;
  }

  renderFishingModal() {
    const town = this.store.getTown();
    document.getElementById('modal-bait-count').textContent = String(town.fishBaits);
    document.getElementById('modal-fruit-count').textContent = String(town.fruitCount);

    const castBtn = document.getElementById('btn-modal-cast-rod');
    if (castBtn) {
      castBtn.textContent = town.currentTool === 'rod'
        ? '🎣 拋竿釣魚'
        : '🔒 需先裝備魚竿';
    }
    const shakeBtn = document.getElementById('btn-modal-shake-tree');
    if (shakeBtn) {
      shakeBtn.textContent = town.currentTool === 'axe'
        ? '🔨 搖樹摘果'
        : '🔒 需先裝備斧頭';
    }

    const listEl = document.getElementById('fish-list');
    listEl.innerHTML = '';
    FISH_CATALOG.forEach((f) => {
      const count = town.fishCaught[f.id] || 0;
      const isCaught = count > 0;
      const card = document.createElement('div');
      card.className = `info-card ${isCaught ? 'info-card--active' : 'info-card--muted'}`;
      card.innerHTML = '';

      const top = document.createElement('div');
      const row = document.createElement('div');
      row.className = 'quiz-question-meta';
      const ic = document.createElement('span');
      ic.style.fontSize = '24px';
      ic.textContent = isCaught ? f.icon : '🐟';
      const rar = document.createElement('span');
      rar.className = 'tag-pill';
      rar.textContent = f.rarity;
      row.append(ic, rar);

      const name = document.createElement('div');
      name.style.fontWeight = '800';
      name.textContent = isCaught ? f.name : '藍河神秘魚影';
      const desc = document.createElement('div');
      desc.style.fontSize = '13px';
      desc.textContent = f.desc;
      top.append(row, name, desc);

      const bot = document.createElement('div');
      bot.className = 'quiz-question-meta';
      bot.style.fontSize = '13px';
      bot.style.fontWeight = '800';
      bot.textContent = `💰 ${f.bells} ｜ ${isCaught ? `已釣獲 x${count}` : '未釣獲'}`;

      card.append(top, bot);
      listEl.appendChild(card);
    });
  }

  castFishingRod({ fishIndex = null, tapPoint = null, fromTap = false } = {}) {
    if (!this.ensureEquippedTool('rod', '釣魚')) return;
    if (!this.checkDailyHarvestQuota('fish', '釣魚', '🎣')) return;

    const town = this.store.getTown();
    if (town.fishBaits <= 0) {
      this.audio.playWrong();
      this.hud.showToast('🐟', '魚餌用完啦！去商店答對 1 題英文題即送魚餌！');
      return;
    }

    if (fromTap && Math.abs(this.engine.playerPos.z + 3.0) > 4.4) {
      let dx = Math.max(-24, Math.min(24, tapPoint ? tapPoint.x : this.engine.playerPos.x));
      if (Math.abs(dx) < 2.6) dx = dx >= 0 ? 3.6 : -3.6;
      const dz = this.engine.playerPos.z >= -3.0 ? -0.55 : -5.45;
      this.engine.input.planRouteTo(dx, dz, () => this.castFishingRod({ fishIndex }));
      return;
    }

    const dep = this.engine.depleteFish(fishIndex, RESPAWN_COOLDOWN_MS);
    if (!dep.ok) {
      this.audio.playPop();
      if (dep.reason === 'cooldown') {
        this.hud.showToast('🐟', '呢段河面暫時未見魚影，去其他地方行下先啦！');
      } else {
        this.hud.showToast('🎣', '請先行去中央藍河河邊，再用【🎣 魚竿】拋竿釣魚！');
      }
      return;
    }

    town.fishBaits -= 1;
    this.store.recordHarvestInteraction('fish', 'fish', dep.fishIndex, dep.respawnAt);
    this.engine.triggerToolSwing();
    this.engine.triggerJumpFish();

    const isLuckyRare = Math.random() < LUCKY_BONUS_CHANCE;
    if (isLuckyRare) {
      const rareFishPool = FISH_CATALOG.filter((f) => f.id === 'coelacanth' || f.id === 'sturgeon');
      const fish = rareFishPool[Math.floor(Math.random() * rareFishPool.length)] || FISH_CATALOG[FISH_CATALOG.length - 1];
      const totalBells = fish.bells + 600;
      town.fishCaught[fish.id] = (town.fishCaught[fish.id] || 0) + 1;
      town.bells += totalBells;
      town.starTokens += 2;
      town.petTreats = (town.petTreats || 0) + 1;
      this.store.save();
      this.audio.playGachaFanfare('SSR');
      this.engine.triggerCelebrationJump();
      this.hud.refreshAll();
      this.hud.showToast('🌟', `【罕見魚王特別獎勵！】奇遇傳說級【${fish.name}】！獲 +${totalBells} 💰、+2 🌟 星幣 ＆ +1 🍖 零食！`);
    } else {
      const standardFish = FISH_CATALOG.filter((f) => f.id !== 'coelacanth');
      const uncaught = standardFish.filter((f) => !(town.fishCaught[f.id] > 0));
      const pool = uncaught.length > 0 && Math.random() < 0.7 ? uncaught : standardFish;
      const fish = pool[Math.floor(Math.random() * pool.length)];

      town.fishCaught[fish.id] = (town.fishCaught[fish.id] || 0) + 1;
      town.bells += fish.bells;
      this.store.save();
      this.audio.playSuccess();
      this.hud.refreshAll();
      this.hud.showToast(fish.icon, `釣到【${fish.name}】！(+${fish.bells} 💰)`);
    }
    if (!document.getElementById('fishing-modal').classList.contains('hidden')) {
      this.renderFishingModal();
    }
  }

  catchRandomBug({ bugIndex = null, fromTap = false } = {}) {
    if (!this.ensureEquippedTool('net', '捉昆蟲')) return;
    if (!this.checkDailyHarvestQuota('bug', '捉昆蟲', '🦋')) return;

    const town = this.store.getTown();
    if (town.bugNets <= 0) {
      this.audio.playWrong();
      this.hud.showToast('🕸️', '捕蟲網用完啦！去商店答對 1 題英文題即送新捕蟲網！');
      return;
    }

    if (fromTap && typeof bugIndex === 'number') {
      const bugMesh = this.engine.outdoorBuilder.flyingBugMeshes[bugIndex];
      if (bugMesh && bugMesh.visible && Math.hypot(this.engine.playerPos.x - bugMesh.position.x, this.engine.playerPos.z - bugMesh.position.z) > 4.6) {
        this.engine.input.planRouteTo(bugMesh.userData.cx, bugMesh.userData.cz, () => this.catchRandomBug({ bugIndex }));
        return;
      }
    }

    const dep = this.engine.depleteBug(bugIndex, 4.8, RESPAWN_COOLDOWN_MS);
    if (!dep.ok) {
      this.audio.playPop();
      if (dep.reason === 'cooldown') {
        this.hud.showToast('🦋', '附近暫時見唔到蝴蝶飛舞，行去其他花叢睇下啦！');
      } else {
        this.hud.showToast('🦋', '附近見唔到蝴蝶／昆蟲！請先行近飛舞緊嘅蝴蝶旁邊再揮動捕蟲網！');
      }
      return;
    }

    town.bugNets -= 1;
    this.store.recordHarvestInteraction('bug', 'bugs', dep.bugIndex, dep.respawnAt);
    this.engine.triggerToolSwing();

    const isLuckyRare = Math.random() < LUCKY_BONUS_CHANCE;
    if (isLuckyRare) {
      const rareBugPool = CRITTER_CATALOG.filter((c) => c.id === 'goldstag' || c.id === 'atlas');
      const bug = rareBugPool[Math.floor(Math.random() * rareBugPool.length)] || CRITTER_CATALOG[CRITTER_CATALOG.length - 1];
      const totalBells = bug.bells + 600;
      town.crittersCaught[bug.id] = (town.crittersCaught[bug.id] || 0) + 1;
      town.bells += totalBells;
      town.starTokens += 2;
      town.petTreats = (town.petTreats || 0) + 1;
      this.store.save();
      this.audio.playGachaFanfare('SSR');
      this.engine.triggerCelebrationJump();
      this.hud.refreshAll();
      this.hud.showToast('🌟', `【罕見品種特別獎勵！】捕獲閃光傳說級【${bug.name}】！獲 +${totalBells} 💰、+2 🌟 星幣 ＆ +1 🍖 零食！`);
    } else {
      // Night mode gives a strong bonus chance for Firefly!
      let bug;
      const basePool = CRITTER_CATALOG.filter((c) => c.id !== 'goldstag' && c.id !== 'atlas' && (town.lightingMode === 'night' || c.id !== 'firefly'));
      if (town.lightingMode === 'night' && Math.random() < 0.45) {
        bug = CRITTER_CATALOG.find((c) => c.id === 'firefly');
      } else {
        const uncaught = basePool.filter((c) => !(town.crittersCaught[c.id] > 0));
        const pool = uncaught.length > 0 && Math.random() < 0.7 ? uncaught : basePool;
        bug = pool[Math.floor(Math.random() * pool.length)];
      }

      town.crittersCaught[bug.id] = (town.crittersCaught[bug.id] || 0) + 1;
      town.bells += bug.bells;
      this.store.save();
      this.audio.playSuccess();
      this.hud.refreshAll();
      this.hud.showToast(bug.icon, `捕獲【${bug.name}】！(+${bug.bells} 💰)`);
    }
    if (!document.getElementById('critters-modal').classList.contains('hidden')) {
      this.renderCrittersModal();
    }
  }

  shakeFruitTree({ treeRef = null, fromTap = false } = {}) {
    if (!this.ensureEquippedTool('axe', '搖樹摘果')) return;
    if (!this.checkDailyHarvestQuota('tree', '摘果', '🍎')) return;

    if (fromTap && treeRef) {
      const dist = Math.hypot(this.engine.playerPos.x - treeRef.position.x, this.engine.playerPos.z - treeRef.position.z);
      if (dist > 3.8) {
        this.engine.input.planRouteTo(treeRef.position.x, treeRef.position.z + 1.45, () => this.shakeFruitTree({ treeRef }));
        return;
      }
    }

    const dep = this.engine.depleteTree(treeRef, 4.0, RESPAWN_COOLDOWN_MS);
    if (!dep.ok) {
      this.audio.playPop();
      if (dep.reason === 'cooldown') {
        this.hud.showToast('🌳', '呢棵樹暫時未有果實，去搵其他結滿果實嘅樹啦！');
      } else {
        this.hud.showToast('🔨', '請先行近有果實嘅果樹旁邊，再用【🔨 斧頭】搖樹摘果！');
      }
      return;
    }

    const town = this.store.getTown();
    const isBountiful = Math.random() < LUCKY_BONUS_CHANCE;
    if (isBountiful) {
      town.fruitCount += 9;
      town.harvestBag += 3;
      town.bells += 540;
      town.starTokens += 2;
      this.store.recordHarvestInteraction('tree', 'trees', dep.treeIndex, dep.respawnAt);
      this.store.save();
      this.audio.playGachaFanfare('SSR');
      this.engine.triggerCelebrationJump();
      this.hud.refreshAll();
      this.hud.showToast('🌟', `【果樹大豐收特別獎勵！】搖出滿滿黃金${dep.fruitName}！（+9 顆鮮果、+3 禮盒、+540 💰 ＆ +2 🌟 星幣）`);
    } else {
      town.fruitCount += 3;
      town.harvestBag += 1;
      town.bells += 180;
      this.store.recordHarvestInteraction('tree', 'trees', dep.treeIndex, dep.respawnAt);
      this.store.save();
      this.audio.playSuccess();
      this.hud.refreshAll();
      this.hud.showToast(dep.fruitIcon, `摘取咗 3 顆${dep.fruitName}！(+180 💰 & +1 鮮果禮盒)`);
    }
    if (!document.getElementById('fishing-modal').classList.contains('hidden')) {
      this.renderFishingModal();
    }
  }

  waterOrHarvestPlot(plotIndex, { fromTap = false, fromModal = false } = {}) {
    if (!this.ensureEquippedTool('water', '淋花／護理花圃')) return;

    const town = this.store.getTown();
    const meta = GARDEN_CATALOG[plotIndex];
    if (!meta) return;

    if (!fromModal) {
      const plotMesh = this.engine.outdoorBuilder.gardenPlotMeshes[plotIndex];
      const dist = plotMesh ? Math.hypot(this.engine.playerPos.x - plotMesh.position.x, this.engine.playerPos.z - plotMesh.position.z) : Infinity;
      if (fromTap && plotMesh && dist > 3.8) {
        this.engine.input.planRouteTo(plotMesh.position.x, plotMesh.position.z + 0.95, () => this.waterOrHarvestPlot(plotIndex));
        return;
      }
      if (!fromTap && (!plotMesh || dist > 4.2)) {
        this.audio.playPop();
        this.hud.showToast('🚿', '請先行去屋企東側嘅私家花圃旁邊，再用【🚿 水壺】淋花！');
        return;
      }
    }

    const stage = town.gardenStages[plotIndex] ?? 0;
    this.engine.triggerToolSwing();
    if (stage >= 3) {
      town.gardenStages[plotIndex] = 0;
      const isBountiful = Math.random() < LUCKY_BONUS_CHANCE;
      if (isBountiful) {
        town.harvestBag += 3;
        town.bells += 480;
        town.starTokens += 2;
        town.waterDrops += 1;
        this.store.save();
        this.audio.playGachaFanfare('SSR');
        this.engine.triggerCelebrationJump();
        this.engine.syncGarden(town.outdoorLv, town.gardenStages, false);
        this.hud.refreshAll();
        this.hud.showToast('🌟', `【花園大豐收特別獎勵！】${meta.name}盛開奇蹟雙色花！（+480 💰、+3 鮮花禮盒、+2 🌟 星幣 ＆ +1 💧 水滴）`);
      } else {
        town.harvestBag += 1;
        town.bells += 120;
        this.store.save();
        this.audio.playSuccess();
        this.engine.syncGarden(town.outdoorLv, town.gardenStages, false);
        this.hud.refreshAll();
        this.hud.showToast(meta.icon, `收成【${meta.name}】！(+120 💰 & +1 鮮花禮盒)`);
      }
    } else {
      if (town.waterDrops <= 0) {
        this.audio.playWrong();
        this.hud.showToast('💧', '水滴用完啦！答對 1 題英文題即可獲得新水滴！');
        return;
      }
      const isBountiful = Math.random() < LUCKY_BONUS_CHANCE;
      if (isBountiful) {
        town.gardenStages[plotIndex] = 3;
        town.bells += 240;
        town.starTokens += 1;
        this.store.save();
        this.audio.playGachaFanfare('SR');
        this.engine.triggerCelebrationJump();
        this.engine.syncGarden(town.outdoorLv, town.gardenStages, false);
        this.hud.refreshAll();
        this.hud.showToast('🌟', `【花園甘露豐收獎勵！】${meta.name}瞬間滿開盛放，免耗水滴再獲 +240 💰 ＆ +1 🌟 星幣！`);
      } else {
        town.waterDrops -= 1;
        town.gardenStages[plotIndex] = stage + 1;
        this.store.save();
        this.audio.playPop();
        this.engine.syncGarden(town.outdoorLv, town.gardenStages, false);
        this.hud.refreshAll();
        this.hud.showToast('🚿', `已淋水灌溉【${meta.name}】(階段 ${town.gardenStages[plotIndex]}/3)`);
      }
    }
  }

  renderExpandModal() {
    const town = this.store.getTown();
    document.getElementById('modal-expand-bells').textContent = town.bells.toLocaleString();

    const inNames = ['', 'Lv.1 寬敞原木大屋', 'Lv.2 音樂海洋大廳', 'Lv.3 雙層閣樓別墅', 'Lv.4 翡翠噴泉大宅', 'Lv.5 皇家五星莊園 MAX'];
    document.getElementById('indoor-lv-pill').textContent = inNames[town.indoorLv] || inNames[1];
    document.getElementById('indoor-tier-2').textContent = `${town.indoorLv >= 2 ? '✅' : '○'} Lv.2：16×13 音樂海洋大廳（+三角鋼琴 +熱帶魚缸）— 💰300`;
    document.getElementById('indoor-tier-3').textContent = `${town.indoorLv >= 3 ? '✅' : '○'} Lv.3：19×15 雙層閣樓別墅（+二樓觀景閣樓 +醫療台）— 💰600`;
    document.getElementById('indoor-tier-4').textContent = `${town.indoorLv >= 4 ? '✅' : '○'} Lv.4：22×17 翡翠噴泉大宅（+雙層白玉噴泉）— 💰900`;
    document.getElementById('indoor-tier-5').textContent = `${town.indoorLv >= 5 ? '✅' : '○'} Lv.5：25×19 皇家五星莊園（+歐式紅磚壁爐）— 💰1,200`;

    const costs = [0, 300, 600, 900, 1200];
    const btnIn = document.getElementById('btn-upgrade-indoor');
    if (town.indoorLv < 5) {
      btnIn.disabled = false;
      btnIn.textContent = `🏗️ 擴建室內大屋至 Lv.${town.indoorLv + 1} (💰 ${costs[town.indoorLv]})`;
    } else {
      btnIn.disabled = true;
      btnIn.textContent = '🌟 室內大屋已達最高等級 (Lv.5 MAX)';
    }

    const outNames = ['', 'Lv.1 初級花圃 (6塊)', 'Lv.2 百草莊園 (9塊)', 'Lv.3 櫻花風車園 (12塊)', 'Lv.4 竹林溫泉園 (15塊)', 'Lv.5 皇家生態園 (18塊 MAX)'];
    document.getElementById('outdoor-lv-pill').textContent = outNames[town.outdoorLv] || outNames[1];
    document.getElementById('outdoor-tier-2').textContent = `${town.outdoorLv >= 2 ? '✅' : '○'} Lv.2：9 塊花圃 + 露營篝火原木椅 — 💰300`;
    document.getElementById('outdoor-tier-3').textContent = `${town.outdoorLv >= 3 ? '✅' : '○'} Lv.3：12 塊花圃 + 櫻花樹 + 大風車 — 💰600`;
    document.getElementById('outdoor-tier-4').textContent = `${town.outdoorLv >= 4 ? '✅' : '○'} Lv.4：15 塊花圃 + 露天溫泉 + 鳥居 — 💰900`;
    document.getElementById('outdoor-tier-5').textContent = `${town.outdoorLv >= 5 ? '✅' : '○'} Lv.5：18 塊花圃 + 歐式涼亭 — 💰1,200`;

    const btnOut = document.getElementById('btn-upgrade-outdoor');
    if (town.outdoorLv < 5) {
      btnOut.disabled = false;
      btnOut.textContent = `🌱 擴建屋外大花園至 Lv.${town.outdoorLv + 1} (💰 ${costs[town.outdoorLv]})`;
    } else {
      btnOut.disabled = true;
      btnOut.textContent = '🌟 屋外大花園已達最高等級 (Lv.5 MAX)';
    }
  }

  #upgradeIndoor() {
    const town = this.store.getTown();
    if (town.indoorLv >= 5) return;
    const cost = [0, 300, 600, 900, 1200][town.indoorLv];
    if (town.bells < cost) {
      this.audio.playWrong();
      this.hud.showToast('💰', `鈴錢不足（需 ${cost} 💰）！答對英文題、連擊或釣魚捉蟲即可賺取！`);
      return;
    }
    town.bells -= cost;
    town.indoorLv += 1;
    this.store.save();
    this.engine.syncRoom(town.indoorLv, town.furniture, true);
    this.hud.refreshAll();
    this.closeModal('expand-modal');
    this.engine.setZone('indoor');
    this.audio.playSuccess();
    this.hud.showToast('🏰', `室內大屋已擴建至 Lv.${town.indoorLv}！`);
  }

  #upgradeOutdoor() {
    const town = this.store.getTown();
    if (town.outdoorLv >= 5) return;
    const cost = [0, 300, 600, 900, 1200][town.outdoorLv];
    if (town.bells < cost) {
      this.audio.playWrong();
      this.hud.showToast('💰', `鈴錢不足（需 ${cost} 💰）！答對英文題、連擊或釣魚捉蟲即可賺取！`);
      return;
    }
    town.bells -= cost;
    town.outdoorLv += 1;
    this.store.save();
    this.engine.syncGarden(town.outdoorLv, town.gardenStages, true);
    if (this.activePack) {
      const slotMap = {};
      this.activePack.stages.forEach((s) => { slotMap[s.buildingSlot] = s; });
      this.engine.applyPackSignboards(slotMap);
    }
    this.hud.refreshAll();
    this.closeModal('expand-modal');
    this.engine.navigateToGarden();
    this.audio.playSuccess();
    this.hud.showToast('🌸', `私家大花園已擴建至 Lv.${town.outdoorLv}（共 ${getActivePlotCount(town.outdoorLv)} 塊花圃）！`);
  }

  renderCatalogModal() {
    const town = this.store.getTown();
    const listEl = document.getElementById('catalog-list');
    listEl.innerHTML = '';

    FURNITURE_CATALOG.forEach((item) => {
      const st = town.furniture[item.id] || {};
      const isUnlocked = Boolean(st.unlocked);
      const isPlaced = Boolean(isUnlocked && st.placed !== false);
      const card = document.createElement('div');
      card.className = `info-card ${isPlaced ? 'info-card--active' : (isUnlocked ? '' : 'info-card--muted')}`;

      const top = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'quiz-question-meta';
      const ic = document.createElement('span');
      ic.style.fontSize = '24px';
      ic.textContent = isUnlocked ? item.icon : '🔒';
      const badge = document.createElement('span');
      badge.className = `tag-pill ${isPlaced ? 'tag-pill--ok' : ''}`;
      badge.textContent = isPlaced ? '✅ 已擺放' : (isUnlocked ? '📦 收納中' : '🔒 待解鎖');
      head.append(ic, badge);

      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.marginTop = '4px';
      nm.textContent = item.name;
      const desc = document.createElement('div');
      desc.style.fontSize = '12px';
      desc.textContent = item.desc;
      top.append(head, nm, desc);

      const acts = document.createElement('div');
      acts.style.display = 'flex';
      acts.style.flexDirection = 'column';
      acts.style.gap = '6px';

      if (!isUnlocked) {
        const lockBtn = document.createElement('button');
        lockBtn.type = 'button';
        lockBtn.className = 'valley-pill';
        lockBtn.disabled = true;
        lockBtn.textContent = '📚 答對英文題自動解鎖';
        acts.appendChild(lockBtn);
      } else {
        const dropBtn = document.createElement('button');
        dropBtn.type = 'button';
        dropBtn.className = 'btn-3d btn-green';
        dropBtn.textContent = '🎯 空投至木屋';
        dropBtn.addEventListener('click', () => {
          this.store.updateFurnitureTransform(item.id, { unlocked: true, placed: true });
          this.closeModal('catalog-modal');
          this.engine.setZone('indoor');
          this.engine.syncRoom(town.indoorLv, town.furniture, false);
          this.engine.triggerFurnitureDrop(item.id);
          const editPill = document.getElementById('indoor-furn-edit-pill');
          const lbl = document.getElementById('selected-furn-label');
          if (lbl) lbl.textContent = `${item.icon} ${item.name}`;
          editPill?.classList.remove('hidden');
          this.audio.playPop();
          this.hud.refreshAll();
        });

        const subRow = document.createElement('div');
        subRow.className = 'tab-bar';
        const rotBtn = document.createElement('button');
        rotBtn.type = 'button';
        rotBtn.className = 'valley-pill';
        rotBtn.style.flex = '1';
        rotBtn.textContent = '🔄 旋轉90°';
        rotBtn.addEventListener('click', () => {
          this.store.updateFurnitureTransform(item.id, { unlocked: true, placed: true });
          this.closeModal('catalog-modal');
          this.engine.setZone('indoor');
          this.engine.syncRoom(town.indoorLv, town.furniture, false);
          const pos = this.engine.rotateFurniture(item.id);
          if (pos) this.store.updateFurnitureTransform(item.id, pos);
          this.audio.playPop();
        });

        const togBtn = document.createElement('button');
        togBtn.type = 'button';
        togBtn.className = 'valley-pill';
        togBtn.style.flex = '1';
        togBtn.textContent = isPlaced ? '📦 收起' : '👁️ 顯示';
        togBtn.addEventListener('click', () => {
          this.store.updateFurnitureTransform(item.id, { unlocked: true, placed: !isPlaced });
          this.engine.syncRoom(town.indoorLv, town.furniture, false);
          this.renderCatalogModal();
          this.hud.refreshAll();
        });

        subRow.append(rotBtn, togBtn);
        acts.append(dropBtn, subRow);
      }
      card.append(top, acts);
      listEl.appendChild(card);
    });
  }

  renderGardenModal() {
    const town = this.store.getTown();
    document.getElementById('modal-water-count').textContent = String(town.waterDrops);
    document.getElementById('harvest-bag-count').textContent = String(town.harvestBag);

    const waterAllBtn = document.getElementById('btn-water-all');
    if (waterAllBtn) {
      waterAllBtn.textContent = town.currentTool === 'water'
        ? '🚿 一鍵淋水 (消耗水滴)'
        : '🔒 需先裝備水壺';
    }

    const listEl = document.getElementById('garden-plots-list');
    listEl.innerHTML = '';
    const maxPlots = getActivePlotCount(town.outdoorLv);

    for (let idx = 0; idx < maxPlots; idx++) {
      const meta = GARDEN_CATALOG[idx];
      const stage = town.gardenStages[idx] ?? 0;
      const card = document.createElement('div');
      card.className = 'info-card';

      const top = document.createElement('div');
      const ic = document.createElement('div');
      ic.style.fontSize = '24px';
      ic.textContent = meta.icon;
      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.fontSize = '14px';
      nm.textContent = `${meta.name} (${stage}/3)`;
      top.append(ic, nm);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-3d ${stage >= 3 ? 'btn-green' : 'btn-blue'}`;
      btn.textContent = stage >= 3 ? '🌸 收成 (+120 💰)' : '💧 淋水灌溉';
      btn.addEventListener('click', () => {
        this.waterOrHarvestPlot(idx, { fromModal: true });
        this.renderGardenModal();
      });

      card.append(top, btn);
      listEl.appendChild(card);
    }
  }

  renderCrittersModal() {
    const town = this.store.getTown();
    document.getElementById('modal-nets-count').textContent = String(town.bugNets);

    const catchBtn = document.getElementById('btn-catch-random');
    if (catchBtn) {
      catchBtn.textContent = town.currentTool === 'net'
        ? '🕸️ 揮網捉昆蟲'
        : '🔒 需先裝備捕蟲網';
    }

    const listEl = document.getElementById('critters-list');
    listEl.innerHTML = '';
    CRITTER_CATALOG.forEach((c) => {
      const count = town.crittersCaught[c.id] || 0;
      const isCaught = count > 0;
      const card = document.createElement('div');
      card.className = `info-card ${isCaught ? 'info-card--active' : 'info-card--muted'}`;
      const ic = document.createElement('div');
      ic.style.fontSize = '24px';
      ic.textContent = isCaught ? c.icon : '❓';
      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.fontSize = '13px';
      nm.textContent = isCaught ? c.name : `未知昆蟲 (${c.rarity})`;
      const st = document.createElement('div');
      st.style.fontSize = '12px';
      st.style.fontWeight = '700';
      st.textContent = `💰 ${c.bells} (${isCaught ? `x${count}` : '未捕獲'})`;
      card.append(ic, nm, st);
      listEl.appendChild(card);
    });
  }

  renderFriendsModal() {
    const town = this.store.getTown();
    const listEl = document.getElementById('friends-list');
    listEl.innerHTML = '';

    Object.entries(NPC_CATALOG).forEach(([key, npc]) => {
      const fState = town.npcFriendship[key] || { level: 1, exp: 0 };
      const card = document.createElement('div');
      card.className = 'info-card';

      const head = document.createElement('div');
      head.className = 'quiz-question-meta';
      const nm = document.createElement('strong');
      nm.textContent = `${npc.emoji} ${npc.name}`;
      const lv = document.createElement('span');
      lv.className = 'tag-pill tag-pill--warn';
      lv.textContent = `❤️ Lv.${fState.level} (${fState.exp}/100)`;
      head.append(nm, lv);

      const role = document.createElement('div');
      role.style.fontSize = '13px';
      role.textContent = npc.role;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-3d btn-amber';
      btn.textContent = `🎁 送鮮花/鮮果 (+40 好感｜餘 ${town.harvestBag} 份)`;
      btn.addEventListener('click', () => {
        const res = this.store.giftNpc(key);
        if (!res.ok) {
          this.audio.playWrong();
          this.hud.showToast('🌷', '未有鮮花或鮮果！請先搖樹摘果或到花圃收成！');
          return;
        }
        this.audio.playSuccess();
        this.hud.refreshAll();
        this.renderFriendsModal();
        this.hud.showToast(
          npc.emoji,
          res.leveledUp
            ? `好感度升至 Lv.${res.level}！回贈 +100 💰（餘 ${res.remainingGifts} 份）`
            : `已送出禮物！${npc.name} 好感進度 ${res.exp}/100，回贈 +100 💰`
        );
      });

      card.append(head, role, btn);
      listEl.appendChild(card);
    });
  }

  renderMilesModal() {
    const gridEl = document.getElementById('exam-parts-grid');
    if (!gridEl || !this.activePack) return;
    gridEl.innerHTML = '';

    const doneSet = new Set(this.store.getWeekProgress(this.activePack.id).completedMissionIds || []);
    (this.activePack.missions || []).forEach((m) => {
      const isComplete = doneSet.has(m.id);

      const card = document.createElement('div');
      card.className = `info-card ${isComplete ? 'info-card--active' : ''}`;

      const nm = document.createElement('div');
      nm.style.fontWeight = '800';
      nm.style.fontSize = '14px';
      nm.textContent = `${m.icon} ${m.dayLabel || `Day ${m.num}`}・${m.shopName}`;
      const sub = document.createElement('div');
      sub.style.fontSize = '13px';
      sub.style.fontWeight = '700';
      sub.textContent = `${m.signSubtitle} (${isComplete ? '1/1 ✅' : '0/1 ○'})`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'valley-pill';
      btn.textContent = '🎯 前往此任務';
      btn.addEventListener('click', () => {
        this.closeModal('miles-modal');
        this.engine.navigateToSlot(m.buildingSlot);
      });

      card.append(nm, sub, btn);
      gridEl.appendChild(card);
    });
  }

  #handleResetSaveClick() {
    const btn = document.getElementById('btn-reset-save');
    if (!btn) return;
    if (!this.resetArmed) {
      this.resetArmed = true;
      btn.textContent = '⚠️ 確定清空？再撳一次重置所有存檔';
      if (this.resetArmTimer) clearTimeout(this.resetArmTimer);
      this.resetArmTimer = setTimeout(() => {
        this.resetArmed = false;
        btn.textContent = '重置所有存檔';
      }, 3500);
      return;
    }

    this.resetArmed = false;
    if (this.resetArmTimer) clearTimeout(this.resetArmTimer);
    btn.textContent = '重置所有存檔';

    this.store.resetAllSave();
    const town = this.store.getTown();
    this.engine.setEquippedTool(town.currentTool);
    this.engine.syncRoom(town.indoorLv, town.furniture, true);
    this.engine.syncGarden(town.outdoorLv, town.gardenStages, true);
    this.engine.applyResourceCooldowns(town.resourceCooldowns);
    this.engine.setCompanionPet(town.equippedPetId, 1);
    this.engine.setLightingMode(town.lightingMode);
    if (this.activePack) {
      const slotMap = {};
      (this.activePack.missions || []).forEach((m) => { slotMap[m.buildingSlot] = m; });
      this.engine.applyPackSignboards(slotMap);
    }
    this.hud.refreshAll();
    this.renderMilesModal();
    this.hud.showToast('🔄', '所有週進度、本機履歷與擺位已全新重置！');
  }
}
