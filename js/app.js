import { EventBus } from './ui/EventBus.js';
import { GameStore, FURNITURE_CATALOG, PET_CATALOG } from './ui/GameStore.js';
import { WeekPackLoader } from './ui/WeekPackLoader.js';
import { AudioManager } from './ui/AudioManager.js';
import { SpeechCoach } from './ui/SpeechCoach.js';
import { TownEngine } from './engine/TownEngine.js';
import { HudController } from './ui/HudController.js';
import { InterviewMissionModal } from './ui/InterviewMissionModal.js';
import { ParentSummaryModal } from './ui/ParentSummaryModal.js';
import { TownModals } from './ui/TownModals.js';

function buildStageSlotMap(weekPack) {
  const map = {};
  (weekPack?.missions || []).forEach((m) => {
    map[m.buildingSlot] = m;
  });
  return map;
}

async function bootstrap() {
  if (window.location.protocol === 'file:') {
    document.getElementById('protocol-warning')?.classList.remove('hidden');
    return;
  }

  const eventBus = new EventBus();
  const store = new GameStore(eventBus);
  const weekLoader = new WeekPackLoader('./data/weeks/manifest.json');
  const audio = new AudioManager(store);
  const speechCoach = new SpeechCoach();
  const engine = new TownEngine(eventBus);

  const manifest = await weekLoader.loadManifest();
  const savedWeekId = store.getTown().activeWeekId;
  let activeWeek = await weekLoader.loadWeek(savedWeekId || manifest.currentWeek);
  store.setActiveWeekId(activeWeek.id);

  // Initialize 3D Engine (unchanged)
  const town = store.getTown();
  const container = document.getElementById('canvas-container');
  engine.init(container, {
    indoorLv: town.indoorLv,
    outdoorLv: town.outdoorLv,
    outfitIndex: town.outfitIndex,
    currentTool: town.currentTool,
    lightingMode: town.lightingMode,
    furniture: town.furniture,
    gardenStages: town.gardenStages,
    equippedPetId: town.equippedPetId,
    equippedPetLevel: town.petsOwned?.[town.equippedPetId]?.level || 1,
    resourceCooldowns: town.resourceCooldowns,
    stageSlotMap: buildStageSlotMap(activeWeek)
  });

  // UI Controllers
  let missionModal = null;
  let parentSummaryModal = null;
  let townModals = null;

  const hud = new HudController({
    store,
    engine,
    audio,
    onOpenStage: (buildingSlot) => openMissionBySlot(buildingSlot),
    onOpenVillager: (villagerSlot) => townModals?.openVillagerChat(villagerSlot),
    onContextAction: () => handleContextAction(),
    onSelectWeek: (weekId) => selectWeekById(weekId, { closeDrawer: false })
  });

  const syncEnginePause = () => {
    const anyPaused = Boolean(missionModal?.isOpen() || isSummaryOpen() || townModals?.isAnyOpen());
    engine.setModalPaused(anyPaused);
  };

  function isSummaryOpen() {
    const el = document.getElementById('parent-summary-modal');
    return Boolean(el && !el.classList.contains('hidden'));
  }

  missionModal = new InterviewMissionModal({
    store,
    audio,
    speechCoach,
    onClose: (mission) => {
      if (mission?.buildingSlot) engine.markSlotExited(mission.buildingSlot);
      syncEnginePause();
      hud.refreshAll();
    },
    onMissionUpdated: ({ completed, unlockedFurniture, comboStreak } = {}) => {
      if (completed) {
        engine.regrowAllFruitTrees();
        if ((comboStreak || 0) >= 2) {
          engine.triggerCelebrationJump();
        } else {
          engine.triggerPetTrick();
        }
        if (unlockedFurniture) {
          engine.syncRoom(store.getTown().indoorLv, store.getTown().furniture, false);
        }
      }
      hud.refreshAll();
    },
    onOpenSummary: (tab) => {
      parentSummaryModal.open(tab);
      syncEnginePause();
    },
    onToast: (icon, msg) => hud.showToast(icon, msg)
  });

  parentSummaryModal = new ParentSummaryModal({
    store,
    audio,
    engine,
    onNavigateSlot: (slot) => engine.navigateToSlot(slot),
    onClose: () => syncEnginePause(),
    onProfileSaved: () => {
      hud.refreshAll();
      if (missionModal.isOpen()) missionModal.render();
    },
    onToast: (icon, msg) => hud.showToast(icon, msg)
  });

  townModals = new TownModals({
    store,
    engine,
    audio,
    hud,
    onOpenStage: (slot) => openMissionBySlot(slot),
    onOpenFiltered: () => {},
    onOpenJournal: (tab) => {
      parentSummaryModal.open(tab || 'summary');
      syncEnginePause();
    }
  });

  function applyActiveWeek(weekPack) {
    activeWeek = weekPack;
    store.setActiveWeekId(weekPack.id);
    engine.applyPackSignboards(buildStageSlotMap(weekPack));
    hud.setWeekContext(manifest, activeWeek);
    parentSummaryModal.setWeekContext(activeWeek);
    townModals.setPackContext(activeWeek);
  }

  function openMissionBySlot(buildingSlot) {
    if (!activeWeek) return;
    const mission = (activeWeek.missions || []).find((m) => m.buildingSlot === buildingSlot) || activeWeek.missions[0];
    if (!mission) return;
    missionModal.openMission(activeWeek, mission);
    syncEnginePause();
  }

  function handleContextAction() {
    hud.closeDrawers();
    const near = engine.nearInteractiveTarget;
    if (near) {
      if (near.type === 'gacha_machine') townModals.openGachaModal();
      else if (near.type === 'villager_chat') townModals.openVillagerChat(near.villagerSlot);
      else if (near.type === 'my_home') engine.navigateToHome();
      else if (near.type === 'building_slot') openMissionBySlot(near.buildingSlot);
      else if (near.type === 'tree') townModals.shakeFruitTree({ treeRef: near.treeRef });
      else if (near.type === 'bug') townModals.catchRandomBug({ bugIndex: near.bugIndex });
      else if (near.type === 'fish') townModals.castFishingRod({});
      else if (near.type === 'plot') townModals.waterOrHarvestPlot(near.plotIndex);
      return;
    }

    const curTown = store.getTown();
    if (curTown.currentTool === 'rod') {
      townModals.castFishingRod({});
    } else if (curTown.currentTool === 'water') {
      const nearPlot = engine.findNearbyGardenPlot(4.2);
      townModals.waterOrHarvestPlot(nearPlot ? nearPlot.plotIndex : 0);
    } else if (curTown.currentTool === 'shovel') {
      if ((curTown.shovelCharges ?? 0) <= 0) {
        audio.playWrong();
        hud.showToast('⛏️', '尋寶體力用完啦！答對 1 題英文題即可補充鏟子次數！');
        return;
      }
      curTown.shovelCharges -= 1;
      engine.triggerToolSwing();
      const isLuckyRare = Math.random() < 0.05;
      if (isLuckyRare) {
        curTown.bells += 660;
        curTown.starTokens += 2;
        curTown.petTreats = (curTown.petTreats || 0) + 1;
        store.save();
        audio.playGachaFanfare('SSR');
        engine.triggerCelebrationJump();
        hud.refreshAll();
        hud.showToast(
          '🌟',
          '【罕見秘寶特別獎勵！】掘出遠古皇家黃金寶箱！(+660 💰、+2 🌟 星幣 ＆ +1 🍖 零食)'
        );
      } else {
        curTown.bells += 160;
        const gotStar = Math.random() < 0.25;
        if (gotStar) curTown.starTokens += 1;
        store.save();
        audio.playSuccess();
        hud.refreshAll();
        hud.showToast(
          '💎',
          gotStar
            ? `掘出【遠古寶石＋星光碎片】！(+160 💰 & +1 🌟｜餘 ${curTown.shovelCharges} 次)`
            : `掘出【遠古寶石／鈴錢袋】！(+160 💰｜餘 ${curTown.shovelCharges} 次)`
        );
      }
    } else if (curTown.currentTool === 'axe') {
      townModals.shakeFruitTree({});
    } else {
      townModals.catchRandomBug({});
    }
  }

  // Subscribe to Engine Events
  eventBus.on('slot:enter', ({ buildingSlot }) => openMissionBySlot(buildingSlot));
  eventBus.on('villager:talk', ({ villagerSlot }) => townModals.openVillagerChat(villagerSlot));
  eventBus.on('gacha:open', () => {
    townModals.openGachaModal();
    syncEnginePause();
  });
  eventBus.on('pet:interact', () => {
    const t = store.getTown();
    const pet = PET_CATALOG.find((p) => p.id === t.equippedPetId);
    if (!pet) return;
    const lv = t.petsOwned?.[pet.id]?.level || 1;
    audio.playBlip(580);
    hud.showToast(pet.icon, `【${pet.name} Lv.${lv}】開心轉圈：「${pet.soundText}」`);
  });
  eventBus.on('action:bug', (payload) => townModals.catchRandomBug(payload || {}));
  eventBus.on('action:fish', (payload) => townModals.castFishingRod(payload || {}));
  eventBus.on('action:tree', (payload) => townModals.shakeFruitTree(payload || {}));
  eventBus.on('action:plot', ({ plotIndex, fromTap }) => townModals.waterOrHarvestPlot(plotIndex, { fromTap }));
  eventBus.on('proximity:changed', ({ target }) => hud.updateProximityUI(target));

  eventBus.on('action:tree_shake_start', () => audio.playPop());
  eventBus.on('action:tree_empty', () => {
    audio.playPop();
    hud.showToast('🌳', '呢棵樹暫時未有果實，去搵其他結滿果實嘅樹啦！');
  });
  eventBus.on('action:tree_harvest', ({ fruitIcon, fruitName }) => {
    const t = store.getTown();
    t.fruitCount += 3;
    t.harvestBag += 1;
    t.bells += 180;
    store.save();
    audio.playSuccess();
    hud.refreshAll();
    hud.showToast(fruitIcon, `摘取了 3 顆${fruitName}！(+180 💰 & +1 鮮果禮盒)`);
    if (!document.getElementById('fishing-modal').classList.contains('hidden')) {
      townModals.renderFishingModal();
    }
  });

  eventBus.on('zone:changed', ({ zone }) => {
    hud.syncZoneUI(zone);
    audio.playPop();
    if (zone === 'indoor') {
      hud.showToast('🏡', '已進入自己屋企！點擊屋內任何 3D 家具即可旋轉、搬位或互動！');
    }
  });

  eventBus.on('furniture:moved', ({ furnitureId, x, z, rotY }) => {
    store.updateFurnitureTransform(furnitureId, { x, z, rotY, unlocked: true, placed: true });
    audio.playPop();
  });

  eventBus.on('furniture:interact', ({ furnitureId }) => {
    const item = FURNITURE_CATALOG.find((f) => f.id === furnitureId);
    if (!item) return;

    document.getElementById('indoor-furn-edit-pill')?.classList.remove('hidden');
    updateSelectedFurnitureHud(item);

    const res = engine.triggerFurnitureEffect(furnitureId);
    if (!res) return;

    const pName = store.getProfile().playerName;
    if (res.action === 'lamp') {
      audio.playPop();
      hud.showToast('💡', res.on ? '已開著【暖光蘑菇落地燈】！全屋充滿溫馨暖光！' : '已熄滅【暖光蘑菇落地燈】！');
    } else if (res.action === 'gramophone') {
      if (res.playing) audio.playSuccess();
      else audio.playPop();
      hud.showToast('🎵', res.playing ? '【復古留聲機】開始旋轉播放輕音樂！🎶' : '【復古留聲機】已暫停播放。');
    } else if (res.action === 'sit') {
      audio.playSuccess();
      hud.showToast(item.icon, `${pName} 坐上咗【${item.name}】舒服休息！體力 100% 滿載！`);
    } else if (res.action === 'table') {
      store.getTown().bells += 30;
      store.save();
      hud.refreshAll();
      audio.playSuccess();
      hud.showToast('🍵', '嘆咗一杯香濃宇治抹茶！精神百倍 (+30 💰)！');
    } else if (res.action === 'bookshelf') {
      const tips = activeWeek?.bookshelfTips || ['📚 記住先講清晰立場再舉真實例子！'];
      audio.playSuccess();
      hud.showToast('📚', tips[Math.floor(Math.random() * tips.length)]);
    } else if (res.action === 'cattree') {
      audio.playBlip(560);
      hud.showToast('🐾', '貓爬架上面嘅小白貓開心跳起打招呼：「喵～！」');
    } else if (res.action === 'trophy') {
      audio.playSuccess();
      hud.showToast('🏆', `【${item.name}】閃耀加速旋轉！祝 ${pName} 學業與面試勇奪佳績！`);
    } else {
      hud.showToast(item.icon, `已微調【${item.name}】角度！（開啟「📍 搬位模式」可篤地板搬位）`);
    }
  });

  function updateSelectedFurnitureHud(item) {
    const lbl = document.getElementById('selected-furn-label');
    const moveBtn = document.getElementById('btn-furn-move-mode');
    if (lbl && item) lbl.textContent = `${item.icon} ${item.name}`;
    if (moveBtn) {
      if (engine.moveFurnitureMode) {
        moveBtn.textContent = '📍 篤地板搬位：開啟中';
        moveBtn.classList.add('is-active');
      } else {
        moveBtn.textContent = '📍 篤地板搬位：關';
        moveBtn.classList.remove('is-active');
      }
    }
  }

  // Week Switching & Parent Summary Bindings
  async function selectWeekById(weekId, { closeDrawer = false } = {}) {
    if (!weekId || (activeWeek && activeWeek.id === weekId)) return;
    try {
      const nextWeek = await weekLoader.loadWeek(weekId);
      applyActiveWeek(nextWeek);
      if (closeDrawer) hud.closeDrawers();
      audio.playSuccess();
      hud.showToast('🗓️', `已切換至【${nextWeek.title}】！城鎮任務已更新！`);
    } catch (err) {
      hud.showToast('⚠️', err.message || '切換週次失敗');
    }
  }

  async function switchActiveWeek() {
    const weeks = manifest.weeks || [];
    if (weeks.length < 2) {
      hud.showToast('🗓️', '目前為第 1 週特訓包；每週日會由自動化排程自動加入新週次！');
      return;
    }
    const idx = weeks.findIndex((w) => w.id === activeWeek.id);
    const nextMeta = weeks[(idx + 1) % weeks.length];
    townModals?.closeModal('toolbox-modal');
    await selectWeekById(nextMeta.id, { closeDrawer: true });
  }

  document.getElementById('btn-switch-pack')?.addEventListener('click', switchActiveWeek);
  document.getElementById('btn-phone-pack')?.addEventListener('click', switchActiveWeek);
  document.getElementById('btn-week-selector')?.addEventListener('click', switchActiveWeek);

  document.getElementById('btn-sound')?.addEventListener('click', () => {
    const enabled = store.toggleSound();
    if (!enabled) audio.stopSpeech();
    hud.refreshAll();
    hud.showToast(enabled ? '🔊' : '🔇', enabled ? '已開啟遊戲音效與英語／粵語朗讀' : '已切換為靜音模式');
  });

  document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
    const bi = store.toggleBilingual();
    hud.refreshAll();
    hud.showToast('🌐', bi ? '已切換為「中/EN 雙語解說」模式' : 'Switched to English Focus Mode');
  });

  document.getElementById('btn-open-journal')?.addEventListener('click', () => {
    hud.closeDrawers();
    parentSummaryModal.open('summary');
    syncEnginePause();
  });

  document.getElementById('btn-open-parent-summary')?.addEventListener('click', () => {
    hud.closeDrawers();
    parentSummaryModal.open('summary');
    syncEnginePause();
  });

  document.getElementById('btn-go-my-home')?.addEventListener('click', () => {
    hud.closeDrawers();
    engine.navigateToHome();
  });
  document.getElementById('btn-go-my-garden')?.addEventListener('click', () => {
    townModals.closeModal('toolbox-modal');
    hud.closeDrawers();
    engine.navigateToGarden();
  });
  document.getElementById('btn-indoor-to-garden')?.addEventListener('click', () => engine.navigateToGarden());
  document.getElementById('btn-indoor-exit-town')?.addEventListener('click', () => engine.setZone('outdoor'));

  document.getElementById('btn-auto-guide')?.addEventListener('click', () => {
    hud.closeDrawers();
    if (!activeWeek) return;
    const prog = store.getWeekProgress(activeWeek.id);
    const doneSet = new Set(prog.completedMissionIds || []);
    const nextMission = (activeWeek.missions || []).find((m) => !doneSet.has(m.id)) || activeWeek.missions[0];
    if (nextMission) engine.navigateToSlot(nextMission.buildingSlot);
  });

  // Outdoor Tool Bar
  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      store.getTown().currentTool = tool;
      store.save();
      engine.setEquippedTool(tool);
      hud.refreshAll();
      audio.playPop();
    });
  });

  document.getElementById('btn-outfit-cycle')?.addEventListener('click', () => {
    const t = store.getTown();
    t.outfitIndex = (t.outfitIndex + 1) % 4;
    store.save();
    engine.cycleOutfit(t.outfitIndex);
    audio.playPop();
    hud.showToast('👕', '換咗一套新衫，精神爽利繼續出發！');
  });

  document.getElementById('btn-lighting')?.addEventListener('click', () => {
    const modes = ['day', 'dusk', 'night'];
    const t = store.getTown();
    const next = modes[(modes.indexOf(t.lightingMode) + 1) % modes.length];
    t.lightingMode = next;
    store.save();
    engine.setLightingMode(next);
    hud.refreshAll();
    hud.showToast(
      next === 'day' ? '☀️' : (next === 'dusk' ? '🌅' : '🌙'),
      next === 'day' ? '日間晴朗模式' : (next === 'dusk' ? '浪漫黃昏模式' : '星夜模式（夜間螢火蟲出沒機率提升！）')
    );
  });

  // Indoor Furniture Edit Controls
  document.getElementById('btn-furn-rotate')?.addEventListener('click', () => {
    const fid = engine.selectedFurnitureId;
    const item = FURNITURE_CATALOG.find((f) => f.id === fid);
    if (!fid || !item) return;
    const pos = engine.rotateFurniture(fid);
    if (pos) store.updateFurnitureTransform(fid, { ...pos, unlocked: true, placed: true });
    audio.playPop();
    hud.showToast(item.icon, `已將【${item.name}】順時針旋轉 90°！`);
  });

  document.getElementById('btn-furn-move-mode')?.addEventListener('click', () => {
    engine.moveFurnitureMode = !engine.moveFurnitureMode;
    const item = FURNITURE_CATALOG.find((f) => f.id === engine.selectedFurnitureId);
    updateSelectedFurnitureHud(item);
    hud.showToast(
      '📍',
      engine.moveFurnitureMode
        ? '已開啟【搬位模式】！點擊屋內地板任何位置即可搬過去！'
        : '已關閉【搬位模式】，恢復點擊地板行路！'
    );
  });

  document.getElementById('btn-furn-re-drop')?.addEventListener('click', () => {
    const fid = engine.selectedFurnitureId;
    if (!fid) return;
    engine.triggerFurnitureDrop(fid);
    audio.playPop();
  });

  document.getElementById('btn-close-furn-edit')?.addEventListener('click', () => {
    engine.moveFurnitureMode = false;
    const item = FURNITURE_CATALOG.find((f) => f.id === engine.selectedFurnitureId);
    updateSelectedFurnitureHud(item);
    document.getElementById('indoor-furn-edit-pill')?.classList.add('hidden');
  });

  // Apply Initial Week Pack & Render UI
  applyActiveWeek(activeWeek);
  hud.syncZoneUI('outdoor');
}

if (
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  const registerSw = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') registerSw();
  else window.addEventListener('load', registerSw, { once: true });
}

window.addEventListener('DOMContentLoaded', () => {
  bootstrap().catch((err) => {
    console.error('Initialization failed:', err);
    const overlay = document.getElementById('protocol-warning');
    const titleEl = document.getElementById('protocol-warning-title');
    const bodyEl = document.getElementById('protocol-warning-body');
    const reloadBtn = document.getElementById('btn-reload-app');
    if (titleEl) titleEl.textContent = '⚠️ 載入小鎮時遇到問題';
    if (bodyEl) {
      bodyEl.innerHTML = '';
      const p = document.createElement('p');
      p.style.margin = '10px 0 0';
      p.textContent = err?.message || '請檢查網絡連線或重新整理頁面再試。';
      bodyEl.appendChild(p);
    }
    if (reloadBtn) {
      reloadBtn.classList.remove('hidden');
      reloadBtn.onclick = () => window.location.reload();
    }
    overlay?.classList.remove('hidden');
  });
});
