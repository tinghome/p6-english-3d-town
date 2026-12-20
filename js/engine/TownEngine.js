import { ResourcePool } from './ResourcePool.js';
import { OutdoorBuilder, BUILDING_SLOTS, GACHA_MACHINE_POS } from './OutdoorBuilder.js';
import { IndoorBuilder, ROOM_CENTER_X, getIndoorDimensions } from './IndoorBuilder.js';
import { buildPlayerAvatarMesh, rebuildEquippedToolMesh, buildPetCompanionMesh } from './AvatarAndNPCs.js';
import { InputAndNavigation } from './InputAndNavigation.js';

const THREE = window.THREE;

function easeOutBounce(x) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

export class TownEngine {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.pool = new ResourcePool();
    this.outdoorBuilder = new OutdoorBuilder(this.pool);
    this.indoorBuilder = new IndoorBuilder(this.pool);
    this.input = new InputAndNavigation(this);

    this.container = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.worldGroup = null;
    this.outdoorGroup = null;
    this.roomGroup = null;
    this.playerAvatarMesh = null;

    this.ambientLight = null;
    this.dirLight = null;
    this.lampPointLight = null;

    this.currentZone = 'outdoor';
    this.lightingMode = 'day';
    this.indoorLv = 1;
    this.outdoorLv = 1;
    this.outfitIndex = 0;
    this.currentTool = 'net';
    this.modalPaused = false;

    this.playerPos = new THREE.Vector3(0, 0, 8.5);
    this.indoorPlayerPos = new THREE.Vector3(0, 0, 1.8);
    this.playerRotationY = Math.PI;
    this.camYawOffset = 0;
    this.camPitchOffset = 0;
    this.camZoomDist = 15.5;
    this.zoneCooldownUntil = 0;

    this.selectedFurnitureId = 'sofa';
    this.moveFurnitureMode = false;
    this.indoorLampOn = true;
    this.gramophonePlaying = true;
    this.catJumpTimer = 0;
    this.trophySpinSpeed = 1.2;
    this.toolSwingTimer = 0;
    this.treeShakeTimer = 0;
    this.jumpingFishTimer = 0;
    this.animatedBounces = [];

    this.equippedPetId = null;
    this.equippedPetLevel = 1;
    this.petMesh = null;
    this.petPos = new THREE.Vector3(-1.1, 0, 9.6);
    this.petIndoorPos = new THREE.Vector3(-0.9, 0, 2.5);
    this.petTrickTimer = 0;
    this.playerCelebrateTimer = 0;

    this.nearInteractiveTarget = null;
    this.worldLabelItems = [];
    this.playerBubbleEl = null;
    this.indoorExitDoorEl = null;

    // Pre-allocated scratch vectors (zero per-frame heap allocation)
    this._camGoal = new THREE.Vector3();
    this._projVec = new THREE.Vector3();
    this._lastNearSig = '';
    this._rafId = null;
    this.stageSlotMap = {};
    this.contextLost = false;
    this.resourceCooldowns = { trees: {}, bugs: {}, fish: {} };
  }

  init(containerEl, initialState = {}) {
    this.container = containerEl;
    this.indoorLv = initialState.indoorLv || 1;
    this.outdoorLv = initialState.outdoorLv || 1;
    this.outfitIndex = initialState.outfitIndex || 0;
    this.currentTool = initialState.currentTool || 'net';
    this.lightingMode = initialState.lightingMode || 'day';
    this.stageSlotMap = initialState.stageSlotMap || {};
    this.resourceCooldowns = initialState.resourceCooldowns || { trees: {}, bugs: {}, fish: {} };

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9be2f5);
    this.scene.fog = new THREE.FogExp2(0x9be2f5, 0.008);

    const { w, h } = this.getViewportDimensions();
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 180);

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      throw new Error('您的瀏覽器或裝置暫時未能啟動 3D WebGL 引擎，請關閉低耗電／限制模式或重新整理頁面再試。');
    }
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.clock.getDelta();
      this.onWindowResize();
    });

    const isTouchDevice = (navigator.maxTouchPoints || 0) > 0;
    const shadowSize = isTouchDevice ? 1024 : 2048;

    this.ambientLight = new THREE.AmbientLight(0xfffdf2, 0.82);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xfff9e6, 0.92);
    this.dirLight.position.set(18, 34, 22);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = shadowSize;
    this.dirLight.shadow.mapSize.height = shadowSize;
    const d = 42;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0008;
    this.scene.add(this.dirLight);

    this.lampPointLight = new THREE.PointLight(0xffaa44, 0, 12);
    this.lampPointLight.position.set(0, 4, 0);
    this.scene.add(this.lampPointLight);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.outdoorGroup = new THREE.Group();
    this.roomGroup = new THREE.Group();
    this.roomGroup.position.set(ROOM_CENTER_X, 0.8, 0);
    this.roomGroup.visible = false;
    this.worldGroup.add(this.outdoorGroup, this.roomGroup);

    this.outdoorBuilder.build(this.outdoorGroup, this.outdoorLv, initialState.gardenStages || [], initialState.stageSlotMap || {});
    this.applyResourceCooldowns(this.resourceCooldowns);
    this.indoorBuilder.buildRoomArchitecture(this.roomGroup, this.indoorLv);
    this.indoorBuilder.buildAllFurniture(this.roomGroup);
    this.indoorBuilder.applyFurnitureLayout(initialState.furniture || {}, this.indoorLv);

    this.rebuildPlayerAvatar();
    this.setCompanionPet(initialState.equippedPetId || null, initialState.equippedPetLevel || 1);
    this.setLightingMode(this.lightingMode);

    this.input.attachEvents(this.renderer.domElement);
    window.addEventListener('resize', () => this.onWindowResize());
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.clock.getDelta();
    });
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.onWindowResize());
      ro.observe(this.container);
    }

    this.clock.start();
    this.#animate();
  }

  getViewportDimensions() {
    const w = Math.max(this.container ? this.container.clientWidth : 0, window.innerWidth || 0, 320);
    const h = Math.max(this.container ? this.container.clientHeight : 0, window.innerHeight || 0, 360);
    return { w, h };
  }

  onWindowResize() {
    if (!this.camera || !this.renderer) return;
    const { w, h } = this.getViewportDimensions();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  rebuildPlayerAvatar() {
    if (this.playerAvatarMesh) {
      if (this.playerAvatarMesh.parent) this.playerAvatarMesh.parent.remove(this.playerAvatarMesh);
      this.pool.disposeHierarchy(this.playerAvatarMesh);
    }
    this.playerAvatarMesh = buildPlayerAvatarMesh(this.pool, this.outfitIndex);
    rebuildEquippedToolMesh(this.pool, this.playerAvatarMesh.userData.toolMesh, this.currentTool);
    this.syncPlayerMeshPosition();
  }

  syncPlayerMeshPosition() {
    if (!this.playerAvatarMesh) return;
    if (this.currentZone === 'indoor') {
      this.roomGroup.add(this.playerAvatarMesh);
      this.playerAvatarMesh.position.copy(this.indoorPlayerPos);
    } else {
      this.outdoorGroup.add(this.playerAvatarMesh);
      const bridgeLift = (Math.abs(this.playerPos.x) <= 2.4 && Math.abs(this.playerPos.z + 3.0) < 2.45) ? 0.24 : 0;
      this.playerAvatarMesh.position.set(this.playerPos.x, bridgeLift, this.playerPos.z);
    }
    this.playerAvatarMesh.rotation.y = this.playerRotationY;
  }

  applyPackSignboards(stageSlotMap) {
    this.stageSlotMap = stageSlotMap || {};
    this.outdoorBuilder.updateSignboards(this.stageSlotMap);
  }

  setZone(zone) {
    this.currentZone = zone;
    this.input.clearInputState();
    const dims = getIndoorDimensions(this.indoorLv);

    if (zone === 'indoor') {
      this.outdoorGroup.visible = false;
      this.roomGroup.visible = true;
      this.moveFurnitureMode = false;
      this.indoorPlayerPos.set(0, 0, (dims.d / 2) - 2.4);
      this.zoneCooldownUntil = performance.now() + 1100;
      this.playerRotationY = Math.PI;
    } else {
      this.roomGroup.visible = false;
      this.outdoorGroup.visible = true;
      this.moveFurnitureMode = false;
    }
    this.syncPlayerMeshPosition();
    this.syncPetZone(true);
    this.eventBus.emit('zone:changed', { zone });
  }

  enterMyHomeNow() {
    this.zoneCooldownUntil = performance.now() + 1100;
    this.playerPos.set(0, 0, 28.2);
    this.setZone('indoor');
  }

  exitIndoorToTown() {
    this.input.lastExitedSlot = 'MY_HOME';
    this.zoneCooldownUntil = performance.now() + 1100;
    this.playerPos.set(0, 0, 29.4);
    this.playerRotationY = 0;
    this.setZone('outdoor');
  }

  navigateToGarden() {
    this.setZone('outdoor');
    this.playerPos.set(5.8, 0, 25.5);
    this.syncPlayerMeshPosition();
    this.syncPetZone(true);
  }

  navigateToGacha() {
    this.input.walkToGachaMachine();
  }

  setCompanionPet(petId, petLevel = 1) {
    if (this.petMesh) {
      if (this.petMesh.parent) this.petMesh.parent.remove(this.petMesh);
      this.pool.disposeHierarchy(this.petMesh);
      this.petMesh = null;
    }
    this.equippedPetId = petId || null;
    this.equippedPetLevel = petLevel || 1;
    if (this.equippedPetId) {
      this.petMesh = buildPetCompanionMesh(this.pool, this.equippedPetId, this.equippedPetLevel);
      this.syncPetZone(true);
    }
  }

  syncPetZone(snapBehind = false) {
    if (!this.petMesh) return;
    const isIndoor = this.currentZone === 'indoor';
    if (isIndoor) {
      this.roomGroup.add(this.petMesh);
    } else {
      this.outdoorGroup.add(this.petMesh);
    }
    const activeP = isIndoor ? this.indoorPlayerPos : this.playerPos;
    const activePetPos = isIndoor ? this.petIndoorPos : this.petPos;
    if (snapBehind) {
      const backX = activeP.x - Math.sin(this.playerRotationY) * 1.25 - Math.cos(this.playerRotationY) * 0.45;
      const backZ = activeP.z - Math.cos(this.playerRotationY) * 1.25 + Math.sin(this.playerRotationY) * 0.45;
      activePetPos.set(backX, 0, backZ);
    }
    this.petMesh.position.copy(activePetPos);
  }

  triggerPetTrick() {
    if (this.petMesh) this.petTrickTimer = 1.0;
  }

  triggerCelebrationJump() {
    this.playerCelebrateTimer = 1.0;
    if (this.petMesh) this.petTrickTimer = 1.0;
  }

  navigateToSlot(buildingSlot) {
    this.input.walkToBuildingSlot(buildingSlot);
  }

  navigateToHome() {
    if (this.currentZone === 'indoor') {
      this.setZone('outdoor');
    } else {
      this.input.walkToMyHomeAndEnter();
    }
  }

  setLightingMode(mode) {
    this.lightingMode = mode;
    if (!this.scene) return;
    if (mode === 'day') {
      this.scene.background.setHex(0x9be2f5);
      this.scene.fog.color.setHex(0x9be2f5);
      this.ambientLight.intensity = 0.82;
      this.dirLight.intensity = 0.92;
      this.lampPointLight.intensity = 0;
      this.outdoorBuilder.setStreetLampIntensity(0.15);
    } else if (mode === 'dusk') {
      this.scene.background.setHex(0xf7c59f);
      this.scene.fog.color.setHex(0xf7c59f);
      this.ambientLight.intensity = 0.7;
      this.dirLight.intensity = 0.85;
      this.lampPointLight.intensity = 0.8;
      this.outdoorBuilder.setStreetLampIntensity(0.75);
    } else {
      this.scene.background.setHex(0x1f2d3d);
      this.scene.fog.color.setHex(0x1f2d3d);
      this.ambientLight.intensity = 0.52;
      this.dirLight.intensity = 0.4;
      this.lampPointLight.intensity = 1.5;
      this.outdoorBuilder.setStreetLampIntensity(1.35);
    }
  }

  setEquippedTool(toolId) {
    this.currentTool = toolId;
    if (this.playerAvatarMesh) {
      rebuildEquippedToolMesh(this.pool, this.playerAvatarMesh.userData.toolMesh, toolId);
    }
    this.input?.refreshProximity?.();
  }

  cycleOutfit(nextIndex) {
    this.outfitIndex = nextIndex;
    this.rebuildPlayerAvatar();
  }

  syncGarden(outdoorLv, gardenStages, rebuildFull = false) {
    this.outdoorLv = outdoorLv;
    if (rebuildFull) {
      const wasAvatarOutdoor = this.playerAvatarMesh && this.playerAvatarMesh.parent === this.outdoorGroup;
      if (wasAvatarOutdoor) this.outdoorGroup.remove(this.playerAvatarMesh);
      if (this.petMesh && this.petMesh.parent === this.outdoorGroup) {
        this.outdoorGroup.remove(this.petMesh);
      }
      this.outdoorBuilder.build(this.outdoorGroup, outdoorLv, gardenStages, this.stageSlotMap);
      this.applyResourceCooldowns(this.resourceCooldowns);
      this.animatedBounces = this.animatedBounces.filter((a) => a.mesh && a.mesh.parent);
      this.syncPlayerMeshPosition();
      this.syncPetZone(false);
      this.setLightingMode(this.lightingMode);
    } else {
      this.outdoorBuilder.refreshGardenPlots(outdoorLv, gardenStages);
    }
  }

  syncRoom(indoorLv, furnitureStateMap, rebuildArch = false) {
    this.indoorLv = indoorLv;
    if (rebuildArch) {
      this.indoorBuilder.buildRoomArchitecture(this.roomGroup, indoorLv);
    }
    this.indoorBuilder.applyFurnitureLayout(furnitureStateMap, indoorLv);
  }

  triggerFurnitureDrop(furnitureId) {
    const mesh = this.indoorBuilder.furnitureMeshes[furnitureId];
    if (!mesh) return null;
    mesh.visible = true;
    this.selectedFurnitureId = furnitureId;
    const startY = (mesh.userData.baseY || 0) + 4.5;
    mesh.position.y = startY;
    this.animatedBounces = this.animatedBounces.filter((a) => a.mesh !== mesh);
    this.animatedBounces.push({
      mesh,
      startTime: performance.now(),
      duration: 800,
      startY,
      targetY: mesh.userData.baseY || 0
    });
    return { x: mesh.position.x, z: mesh.position.z, rotY: mesh.rotation.y };
  }

  rotateFurniture(furnitureId) {
    const mesh = this.indoorBuilder.furnitureMeshes[furnitureId];
    if (!mesh) return null;
    mesh.rotation.y = (mesh.rotation.y + Math.PI / 2) % (Math.PI * 2);
    return this.triggerFurnitureDrop(furnitureId);
  }

  moveFurnitureTo(furnitureId, x, z) {
    const mesh = this.indoorBuilder.furnitureMeshes[furnitureId];
    if (!mesh) return;
    mesh.position.x = x;
    mesh.position.z = z;
    const res = this.triggerFurnitureDrop(furnitureId);
    this.eventBus.emit('furniture:moved', { furnitureId, ...res });
  }

  triggerFurnitureEffect(furnitureId) {
    const mesh = this.indoorBuilder.furnitureMeshes[furnitureId];
    if (!mesh) return null;
    this.selectedFurnitureId = furnitureId;

    if (furnitureId === 'lamp') {
      this.indoorLampOn = !this.indoorLampOn;
      if (this.indoorBuilder.indoorLampLight) {
        this.indoorBuilder.indoorLampLight.intensity = this.indoorLampOn ? 1.5 : 0;
      }
      if (mesh.userData.shadeMesh && mesh.userData.shadeMesh.material) {
        mesh.userData.shadeMesh.material.emissiveIntensity = this.indoorLampOn ? 0.75 : 0.05;
      }
      return { action: 'lamp', on: this.indoorLampOn };
    }
    if (furnitureId === 'gramophone') {
      this.gramophonePlaying = !this.gramophonePlaying;
      return { action: 'gramophone', playing: this.gramophonePlaying };
    }
    if (furnitureId === 'sofa' || furnitureId === 'bed') {
      this.indoorPlayerPos.set(mesh.position.x, 0, mesh.position.z + 0.35);
      if (this.playerAvatarMesh) this.playerAvatarMesh.position.set(mesh.position.x, 0.45, mesh.position.z);
      return { action: 'sit' };
    }
    if (furnitureId === 'cattree') {
      this.catJumpTimer = 1.0;
      return { action: 'cattree' };
    }
    if (furnitureId === 'trophy') {
      this.trophySpinSpeed = 8.0;
      return { action: 'trophy' };
    }
    if (furnitureId === 'table' || furnitureId === 'bookshelf') {
      return { action: furnitureId };
    }
    mesh.rotation.y = (mesh.rotation.y + Math.PI / 4) % (Math.PI * 2);
    const res = this.triggerFurnitureDrop(furnitureId);
    this.eventBus.emit('furniture:moved', { furnitureId, ...res });
    return { action: 'rotate_step' };
  }

  applyResourceCooldowns(cooldowns = {}) {
    this.resourceCooldowns = {
      trees: { ...(cooldowns?.trees || {}) },
      bugs: { ...(cooldowns?.bugs || {}) },
      fish: { ...(cooldowns?.fish || {}) }
    };
    const now = Date.now();

    this.outdoorBuilder.allFruitTrees.forEach((tr) => {
      const u = tr.userData;
      if (!u) return;
      const exp = Number(this.resourceCooldowns.trees[u.treeIndex] || 0);
      if (exp > now) {
        if (u.dropTimer) { clearTimeout(u.dropTimer); u.dropTimer = null; }
        u.fruitState = 'harvested';
        u.respawnAt = exp;
        if (u.treeFruits) u.treeFruits.forEach((f) => { f.visible = false; });
      } else {
        this.#regrowSingleTree(tr);
      }
    });

    this.outdoorBuilder.flyingBugMeshes.forEach((bug) => {
      const u = bug.userData;
      if (!u) return;
      const exp = Number(this.resourceCooldowns.bugs[u.bugIndex] || 0);
      if (exp > now) {
        bug.visible = false;
        u.respawnAt = exp;
      } else {
        bug.visible = true;
        u.respawnAt = 0;
        if (this.resourceCooldowns.bugs) delete this.resourceCooldowns.bugs[u.bugIndex];
      }
    });

    this.outdoorBuilder.pondFishMeshes.forEach((fish) => {
      const u = fish.userData;
      if (!u) return;
      const exp = Number(this.resourceCooldowns.fish[u.fishIndex] || 0);
      if (exp > now) {
        fish.visible = false;
        u.respawnAt = exp;
      } else {
        fish.visible = true;
        u.respawnAt = 0;
        if (this.resourceCooldowns.fish) delete this.resourceCooldowns.fish[u.fishIndex];
      }
    });

    this.input?.refreshProximity?.();
  }

  findNearbyFruitTree(specificTree = null, maxDist = 4.0) {
    const now = Date.now();
    this.outdoorBuilder.allFruitTrees.forEach((tr) => {
      const u = tr.userData;
      if (u && u.fruitState === 'harvested' && u.respawnAt && now >= u.respawnAt) {
        this.#regrowSingleTree(tr);
      }
    });

    if (specificTree && specificTree.userData && specificTree.userData.treeFruits) {
      const dist = Math.hypot(this.playerPos.x - specificTree.position.x, this.playerPos.z - specificTree.position.z);
      return dist <= maxDist ? specificTree : null;
    }

    let bestReady = null;
    let bestReadyDist = Infinity;
    let bestAny = null;
    let bestAnyDist = Infinity;

    for (const tr of this.outdoorBuilder.allFruitTrees) {
      const d = Math.hypot(this.playerPos.x - tr.position.x, this.playerPos.z - tr.position.z);
      if (d <= maxDist) {
        if (d < bestAnyDist) { bestAny = tr; bestAnyDist = d; }
        if (tr.userData.fruitState !== 'harvested' && d < bestReadyDist) {
          bestReady = tr;
          bestReadyDist = d;
        }
      }
    }
    return bestReady || bestAny;
  }

  depleteTree(specificTree = null, maxDist = 4.0, cooldownMs = 28_800_000) {
    if (this.currentTool !== 'axe') return { ok: false, reason: 'wrong_tool' };
    const targetTree = this.findNearbyFruitTree(specificTree, maxDist);
    if (!targetTree) return { ok: false, reason: 'out_of_range' };

    const u = targetTree.userData;
    const now = Date.now();
    if (u.fruitState === 'harvested') {
      const remainingMs = Math.max(1000, (u.respawnAt || (now + cooldownMs)) - now);
      return { ok: false, reason: 'cooldown', remainingMs, fruitIcon: u.fruitIcon, fruitName: u.fruitName };
    }

    if (u.dropTimer) { clearTimeout(u.dropTimer); u.dropTimer = null; }
    this.outdoorBuilder.treeToShakeMesh = targetTree;
    this.toolSwingTimer = 1.0;
    this.treeShakeTimer = 1.0;
    u.fruitState = 'harvested';
    u.respawnAt = now + cooldownMs;
    this.resourceCooldowns.trees[u.treeIndex] = u.respawnAt;
    u.treeFruits.forEach((f) => {
      f.visible = false;
      f.position.copy(f.userData.homePos);
    });
    this.input?.refreshProximity?.();
    return { ok: true, treeIndex: u.treeIndex, respawnAt: u.respawnAt, fruitIcon: u.fruitIcon, fruitName: u.fruitName };
  }

  depleteBug(specificBugIndex = null, maxDist = 4.8, cooldownMs = 28_800_000) {
    if (this.currentTool !== 'net') return { ok: false, reason: 'wrong_tool' };
    const now = Date.now();
    this.outdoorBuilder.flyingBugMeshes.forEach((bug) => {
      if (!bug.visible && bug.userData.respawnAt && now >= bug.userData.respawnAt) {
        bug.visible = true;
        bug.userData.respawnAt = 0;
        if (this.resourceCooldowns?.bugs) delete this.resourceCooldowns.bugs[bug.userData.bugIndex];
      }
    });

    let target = null;
    if (typeof specificBugIndex === 'number') {
      const cand = this.outdoorBuilder.flyingBugMeshes[specificBugIndex];
      if (cand && !cand.visible) {
        return { ok: false, reason: 'cooldown', remainingMs: Math.max(1000, (cand.userData.respawnAt || (now + cooldownMs)) - now) };
      }
      if (cand && cand.visible && Math.hypot(this.playerPos.x - cand.position.x, this.playerPos.z - cand.position.z) <= maxDist + 0.8) {
        target = cand;
      }
    }

    if (!target) {
      let bestDist = Infinity;
      for (const bug of this.outdoorBuilder.flyingBugMeshes) {
        if (!bug.visible) continue;
        const d = Math.hypot(this.playerPos.x - bug.position.x, this.playerPos.z - bug.position.z);
        if (d <= maxDist && d < bestDist) {
          target = bug;
          bestDist = d;
        }
      }
    }

    if (target) {
      target.visible = false;
      target.userData.respawnAt = now + cooldownMs;
      this.resourceCooldowns.bugs[target.userData.bugIndex] = target.userData.respawnAt;
      this.input?.refreshProximity?.();
      return { ok: true, bugIndex: target.userData.bugIndex, respawnAt: target.userData.respawnAt };
    }

    const invisibleBugs = this.outdoorBuilder.flyingBugMeshes.filter((b) => !b.visible);
    const nearbyInvisible = invisibleBugs.filter((b) => Math.hypot(this.playerPos.x - b.userData.cx, this.playerPos.z - b.userData.cz) <= maxDist + 1.5);
    const pool = nearbyInvisible.length > 0 ? nearbyInvisible : (invisibleBugs.length === this.outdoorBuilder.flyingBugMeshes.length ? invisibleBugs : []);
    if (pool.length > 0) {
      const minRem = Math.min(...pool.map((b) => Math.max(1000, (b.userData.respawnAt || (now + cooldownMs)) - now)));
      return { ok: false, reason: 'cooldown', remainingMs: minRem };
    }
    return { ok: false, reason: 'out_of_range' };
  }

  depleteFish(specificFishIndex = null, cooldownMs = 28_800_000) {
    if (this.currentTool !== 'rod') return { ok: false, reason: 'wrong_tool' };
    if (Math.abs(this.playerPos.z + 3.0) > 4.6) return { ok: false, reason: 'out_of_range' };

    const now = Date.now();
    this.outdoorBuilder.pondFishMeshes.forEach((f) => {
      if (!f.visible && f.userData.respawnAt && now >= f.userData.respawnAt) {
        f.visible = true;
        f.userData.respawnAt = 0;
        if (this.resourceCooldowns?.fish) delete this.resourceCooldowns.fish[f.userData.fishIndex];
      }
    });

    const visibleFish = this.outdoorBuilder.pondFishMeshes.filter((f) => f.visible);
    if (visibleFish.length === 0) {
      const minRem = Math.min(...this.outdoorBuilder.pondFishMeshes.map((f) => Math.max(1000, (f.userData.respawnAt || (now + cooldownMs)) - now)));
      return { ok: false, reason: 'cooldown', remainingMs: minRem };
    }

    let targetFish = null;
    if (typeof specificFishIndex === 'number') {
      targetFish = visibleFish.find((f) => f.userData.fishIndex === specificFishIndex) || null;
    }
    if (!targetFish) {
      let bestDist = Infinity;
      for (const f of visibleFish) {
        const d = Math.abs(this.playerPos.x - (5.5 + f.position.x));
        if (d < bestDist) {
          targetFish = f;
          bestDist = d;
        }
      }
    }

    targetFish.visible = false;
    targetFish.userData.respawnAt = now + cooldownMs;
    this.resourceCooldowns.fish[targetFish.userData.fishIndex] = targetFish.userData.respawnAt;
    if (this.outdoorBuilder.jumpingFishMesh) {
      this.outdoorBuilder.jumpingFishMesh.position.set(targetFish.position.x, 0, targetFish.position.z);
    }
    this.input?.refreshProximity?.();
    return { ok: true, fishIndex: targetFish.userData.fishIndex, respawnAt: targetFish.userData.respawnAt };
  }

  findNearbyGardenPlot(maxDist = 4.2) {
    let best = null;
    let bestDist = Infinity;
    for (const plotMesh of this.outdoorBuilder.gardenPlotMeshes) {
      const d = Math.hypot(this.playerPos.x - plotMesh.position.x, this.playerPos.z - plotMesh.position.z);
      if (d <= maxDist && d < bestDist) {
        best = { plotIndex: plotMesh.userData.plotIndex, plotMesh, dist: d };
        bestDist = d;
      }
    }
    return best;
  }

  shakeTree(specificTree = null) {
    const res = this.depleteTree(specificTree, 4.0, 28_800_000);
    if (res.ok) {
      this.eventBus.emit('action:tree_harvest', { fruitIcon: res.fruitIcon, fruitName: res.fruitName });
    } else if (res.reason === 'cooldown') {
      this.eventBus.emit('action:tree_empty', { fruitIcon: res.fruitIcon, fruitName: res.fruitName, remainingMs: res.remainingMs });
    }
    return res;
  }

  #regrowSingleTree(targetTree) {
    const u = targetTree.userData;
    if (!u || !u.treeFruits) return;
    u.fruitState = 'on_tree';
    u.respawnAt = 0;
    if (this.resourceCooldowns?.trees) delete this.resourceCooldowns.trees[u.treeIndex];
    u.treeFruits.forEach((f) => {
      f.visible = true;
      f.position.copy(f.userData.homePos);
    });
  }

  regrowAllFruitTrees() {
    this.outdoorBuilder.allFruitTrees.forEach((tr) => {
      if (tr.userData && tr.userData.fruitState === 'harvested') {
        this.#regrowSingleTree(tr);
      }
    });
  }

  setModalPaused(paused) {
    this.modalPaused = Boolean(paused);
    if (this.modalPaused) {
      this.input.clearInputState();
    }
    this.#updateProjectedLabels();
  }

  setNearInteractiveTarget(target) {
    this.nearInteractiveTarget = target;
    const sig = target
      ? `${target.type}:${target.buildingSlot || target.villagerSlot || ''}:${target.requiredTool || ''}:${target.toolMismatch ? 1 : 0}:${target.icon || ''}:${target.ctaLabel || ''}`
      : `none:${this.currentTool}`;
    if (sig !== this._lastNearSig) {
      this._lastNearSig = sig;
      this.eventBus.emit('proximity:changed', { target });
    }
  }

  registerWorldLabels(items, playerBubbleEl, indoorExitDoorEl) {
    this.worldLabelItems = items;
    this.playerBubbleEl = playerBubbleEl;
    this.indoorExitDoorEl = indoorExitDoorEl;
  }

  emitSlotEnter(buildingSlot) {
    this.eventBus.emit('slot:enter', { buildingSlot });
  }

  markSlotExited(buildingSlot) {
    this.input.lastExitedSlot = buildingSlot;
  }

  triggerToolSwing() {
    this.toolSwingTimer = 1.0;
  }

  triggerJumpFish() {
    this.jumpingFishTimer = 1.0;
  }

  resetCamera() {
    this.camYawOffset = 0;
    this.camPitchOffset = 0;
    this.camZoomDist = 15.5;
  }

  zoomCamera(delta) {
    this.camZoomDist = Math.max(9.5, Math.min(28, this.camZoomDist + delta));
  }

  #animate() {
    this._rafId = requestAnimationFrame(() => this.#animate());
    if (this.contextLost || document.hidden) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const step60 = dt * 60;
    const t = this.clock.elapsedTime;

    this.input.stepMovement(step60, t);

    if (this.playerCelebrateTimer > 0 && this.playerAvatarMesh) {
      this.playerCelebrateTimer = Math.max(0, this.playerCelebrateTimer - 0.035 * step60);
      this.playerAvatarMesh.position.y += Math.sin((1 - this.playerCelebrateTimer) * Math.PI) * 0.65;
    }

    // Tool Swing
    if (this.playerAvatarMesh && this.playerAvatarMesh.userData.toolMesh) {
      const tm = this.playerAvatarMesh.userData.toolMesh;
      if (this.toolSwingTimer > 0) {
        this.toolSwingTimer = Math.max(0, this.toolSwingTimer - 0.08 * step60);
        tm.rotation.x = Math.sin((1 - this.toolSwingTimer) * Math.PI) * 1.4;
      } else {
        tm.rotation.x = 0;
      }
    }

    // Camera Follow
    if (this.currentZone === 'outdoor') {
      const targetCamX = this.playerPos.x * 0.72 + Math.sin(this.camYawOffset) * this.camZoomDist;
      const targetCamY = 11.2 + this.camPitchOffset * 6;
      const targetCamZ = this.playerPos.z + Math.cos(this.camYawOffset) * this.camZoomDist;
      this._camGoal.set(targetCamX, targetCamY, targetCamZ);
      this.camera.position.lerp(this._camGoal, Math.min(1, 0.1 * step60));
      this.camera.lookAt(this.playerPos.x * 0.65, 0.8, this.playerPos.z - 2.6);
    } else {
      const roomZoom = this.camZoomDist + this.indoorLv * 1.6;
      const inX = ROOM_CENTER_X + roomZoom * Math.sin(Math.PI / 4 + this.camYawOffset);
      const inY = 10.5 + this.indoorLv * 0.8 + this.camPitchOffset * 5;
      const inZ = roomZoom * Math.cos(Math.PI / 4 + this.camYawOffset);
      this._camGoal.set(inX, inY, inZ);
      this.camera.position.lerp(this._camGoal, Math.min(1, 0.1 * step60));
      this.camera.lookAt(ROOM_CENTER_X, 1.2, 0);
    }

    if (this.currentZone === 'outdoor') {
      this.#animateOutdoorEntities(step60, t);
    } else {
      this.#animateIndoorEntities(step60, t);
    }
    this.#animateCompanionPet(step60, t);

    for (let i = this.animatedBounces.length - 1; i >= 0; i--) {
      const anim = this.animatedBounces[i];
      const progress = Math.max(0, Math.min((performance.now() - anim.startTime) / anim.duration, 1));
      anim.mesh.position.y = anim.startY + (anim.targetY - anim.startY) * easeOutBounce(progress);
      if (progress >= 1) this.animatedBounces.splice(i, 1);
    }

    this.renderer.render(this.scene, this.camera);
    this.#updateProjectedLabels();
  }

  #animateOutdoorEntities(step60, t) {
    const now = Date.now();
    this.outdoorBuilder.allFruitTrees.forEach((tr) => {
      const u = tr.userData;
      if (u && u.fruitState === 'harvested' && u.respawnAt && now >= u.respawnAt) {
        this.#regrowSingleTree(tr);
      }
    });

    this.outdoorBuilder.flyingBugMeshes.forEach((bug, idx) => {
      const u = bug.userData;
      if (!bug.visible && u.respawnAt && now >= u.respawnAt) {
        bug.visible = true;
        u.respawnAt = 0;
        if (this.resourceCooldowns?.bugs) delete this.resourceCooldowns.bugs[u.bugIndex];
      }
      if (!bug.visible) return;
      const a = t * u.speed + u.angleOffset;
      const nextA = a + 0.05;
      const bx = u.cx + Math.cos(a) * u.radius;
      const bz = u.cz + Math.sin(a * 2) * (u.radius * 0.65);
      const nbx = u.cx + Math.cos(nextA) * u.radius;
      const nbz = u.cz + Math.sin(nextA * 2) * (u.radius * 0.65);
      bug.position.set(bx, 1.25 + Math.sin(t * 4.2 + idx) * 0.28, bz);
      bug.rotation.y = Math.atan2(nbx - bx, nbz - bz);
      const flap = Math.sin(t * 19 + idx) * 0.82;
      u.wingL.rotation.z = -flap;
      u.wingR.rotation.z = flap;
    });

    this.outdoorBuilder.shopkeepers.forEach((npc, idx) => {
      const u = npc.userData;
      const distP = u.worldCenter ? Math.hypot(this.playerPos.x - u.worldCenter.x, this.playerPos.z - u.worldCenter.z) : 99;
      if (distP < 5.0) {
        npc.rotation.y = Math.atan2(this.playerPos.x - u.worldCenter.x, this.playerPos.z - u.worldCenter.z);
        npc.position.y = Math.abs(Math.sin(t * 9 + idx)) * 0.12;
        if (u.armR) u.armR.rotation.z = -2.3 + Math.sin(t * 16) * 0.45;
        if (u.armL) u.armL.rotation.z = 0.35;
      } else {
        const sway = Math.sin(t * 1.5 + (u.phase || 0));
        npc.position.x = (u.baseX || 0) + sway * 0.45;
        npc.position.y = Math.abs(Math.cos(t * 3 + idx)) * 0.06;
        npc.rotation.y = sway * 0.35;
        if (u.armR) u.armR.rotation.z = -0.35 + Math.sin(t * 3) * 0.15;
        if (u.armL) u.armL.rotation.z = 0.35 - Math.sin(t * 3) * 0.15;
      }
    });

    this.outdoorBuilder.strollingVillagers.forEach((vMesh, idx) => {
      const u = vMesh.userData;
      const vd = u.vData;
      const dist = Math.hypot(this.playerPos.x - vMesh.position.x, this.playerPos.z - vMesh.position.z);
      if (dist < 3.8) {
        vMesh.rotation.y = Math.atan2(this.playerPos.x - vMesh.position.x, this.playerPos.z - vMesh.position.z);
        vMesh.position.y = Math.abs(Math.sin(t * 10)) * 0.14;
        if (u.armR) u.armR.rotation.z = -2.4 + Math.sin(t * 15) * 0.45;
        if (u.legL) u.legL.position.z = 0;
        if (u.legR) u.legR.position.z = 0;
      } else {
        u.angle += 0.008 * vd.speed * step60;
        const nx = vd.patrolCenter.x + Math.cos(u.angle) * vd.patrolRx;
        const nz = vd.patrolCenter.z + Math.sin(u.angle) * vd.patrolRz;
        const dx = nx - vMesh.position.x;
        const dz = nz - vMesh.position.z;
        vMesh.position.set(nx, Math.abs(Math.sin(t * 10 + idx)) * 0.1, nz);
        vMesh.rotation.y = Math.atan2(dx, dz);
        const swing = Math.sin(t * 10 + idx) * 0.35;
        if (u.armL) u.armL.rotation.x = swing;
        if (u.armR) { u.armR.rotation.z = -0.35; u.armR.rotation.x = -swing; }
        if (u.legL) u.legL.position.z = swing * 0.35;
        if (u.legR) u.legR.position.z = -swing * 0.35;
      }
    });

    if (this.outdoorBuilder.pondFishGroup) {
      this.outdoorBuilder.pondFishMeshes.forEach((ch) => {
        const u = ch.userData;
        if (!ch.visible && u.respawnAt && now >= u.respawnAt) {
          ch.visible = true;
          u.respawnAt = 0;
          if (this.resourceCooldowns?.fish) delete this.resourceCooldowns.fish[u.fishIndex];
        }
        if (!ch.visible) return;
        if (u && u.radius) {
          u.angle += 0.016 * step60;
          ch.position.x = u.cx + Math.cos(u.angle) * u.radius;
          ch.position.z = Math.sin(u.angle) * (u.radius * 0.55);
          ch.rotation.y = -u.angle + Math.PI / 2;
        }
      });
    }

    if (this.outdoorBuilder.jumpingFishMesh && this.jumpingFishTimer > 0) {
      this.jumpingFishTimer = Math.max(0, this.jumpingFishTimer - 0.03 * step60);
      this.outdoorBuilder.jumpingFishMesh.visible = true;
      this.outdoorBuilder.jumpingFishMesh.position.y = Math.sin((1 - this.jumpingFishTimer) * Math.PI) * 1.8;
      if (this.jumpingFishTimer <= 0) this.outdoorBuilder.jumpingFishMesh.visible = false;
    }

    if (this.outdoorBuilder.treeToShakeMesh && this.treeShakeTimer > 0) {
      this.treeShakeTimer = Math.max(0, this.treeShakeTimer - 0.04 * step60);
      this.outdoorBuilder.treeToShakeMesh.rotation.z = Math.sin(t * 45) * 0.11;
      if (this.treeShakeTimer <= 0) this.outdoorBuilder.treeToShakeMesh.rotation.z = 0;
    }

    if (this.outdoorBuilder.windmillBladesMesh) {
      this.outdoorBuilder.windmillBladesMesh.rotation.z = t * 1.2;
    }

    if (this.outdoorBuilder.gachaStarTopperMesh) {
      this.outdoorBuilder.gachaStarTopperMesh.rotation.y = t * 2.2;
      this.outdoorBuilder.gachaStarTopperMesh.position.y = 2.55 + Math.sin(t * 3.2) * 0.08;
    }
  }

  #animateCompanionPet(step60, t) {
    if (!this.petMesh) return;
    const isIndoor = this.currentZone === 'indoor';
    const pPos = isIndoor ? this.indoorPlayerPos : this.playerPos;
    const petPos = isIndoor ? this.petIndoorPos : this.petPos;

    const targetX = pPos.x - Math.sin(this.playerRotationY) * 1.25 - Math.cos(this.playerRotationY) * 0.45;
    const targetZ = pPos.z - Math.cos(this.playerRotationY) * 1.25 + Math.sin(this.playerRotationY) * 0.45;
    const dx = targetX - petPos.x;
    const dz = targetZ - petPos.z;
    const dist = Math.hypot(dx, dz);

    const u = this.petMesh.userData;
      if (dist > 8.0) {
        petPos.set(targetX, 0, targetZ);
      } else if (dist > 0.14) {
        const alpha = Math.min(1, 0.11 * step60);
        petPos.x += dx * alpha;
        petPos.z += dz * alpha;
        if (this.petTrickTimer <= 0) {
          this.petMesh.rotation.y = Math.atan2(dx, dz);
        }
        const stride = Math.sin(t * 17) * 0.06;
        if (u.legFL) u.legFL.position.z = 0.16 + stride;
        if (u.legBR) u.legBR.position.z = -0.16 + stride;
        if (u.legFR) u.legFR.position.z = 0.16 - stride;
        if (u.legBL) u.legBL.position.z = -0.16 - stride;
      } else {
        if (this.petTrickTimer <= 0) {
          this.petMesh.rotation.y = Math.atan2(pPos.x - petPos.x, pPos.z - petPos.z);
        }
        if (u.legFL) u.legFL.position.z = 0.16;
        if (u.legBR) u.legBR.position.z = -0.16;
        if (u.legFR) u.legFR.position.z = 0.16;
        if (u.legBL) u.legBL.position.z = -0.16;
      }

      if (!isIndoor && Math.abs(petPos.z + 3.0) < 2.3 && Math.abs(petPos.x) > 2.15) {
        if (Math.abs(pPos.z + 3.0) < 2.35) {
          petPos.x = Math.max(-2.15, Math.min(2.15, petPos.x));
        } else {
          petPos.z = pPos.z >= -3.0 ? Math.max(-0.65, petPos.z) : Math.min(-5.35, petPos.z);
        }
      }
      const petBridgeLift = (!isIndoor && Math.abs(petPos.x) <= 2.4 && Math.abs(petPos.z + 3.0) < 2.4) ? 0.24 : 0;
      const petBounce = (dist <= 8.0 && dist > 0.14) ? Math.abs(Math.sin(t * 17)) * 0.16 : 0;
      this.petMesh.position.set(petPos.x, petBridgeLift + petBounce, petPos.z);

    if (u.tailMesh) {
      u.tailMesh.rotation.z = Math.sin(t * 9) * 0.35;
    }

    if (this.petTrickTimer > 0) {
      this.petTrickTimer = Math.max(0, this.petTrickTimer - 0.035 * step60);
      this.petMesh.position.y += Math.sin((1 - this.petTrickTimer) * Math.PI) * 1.15;
      this.petMesh.rotation.y += 0.22 * step60;
    }
  }

  #animateIndoorEntities(step60, t) {
    const fm = this.indoorBuilder.furnitureMeshes;
    if (fm.gramophone && this.gramophonePlaying && fm.gramophone.userData.disc) {
      fm.gramophone.userData.disc.rotation.y = t * 3.5;
    }
    if (fm.trophy && fm.trophy.userData.star) {
      if (this.trophySpinSpeed > 1.2) {
        this.trophySpinSpeed = Math.max(1.2, this.trophySpinSpeed - 0.08 * step60);
      }
      fm.trophy.userData.star.rotation.y += 0.03 * this.trophySpinSpeed * step60;
    }
    if (fm.cattree && fm.cattree.userData.kitty) {
      if (this.catJumpTimer > 0) {
        this.catJumpTimer = Math.max(0, this.catJumpTimer - 0.04 * step60);
        fm.cattree.userData.kitty.position.y = 1.9 + Math.sin((1 - this.catJumpTimer) * Math.PI) * 0.65;
      } else {
        fm.cattree.userData.kitty.position.y = 1.9;
      }
    }
  }

  #updateProjectedLabels() {
    const { w: vw, h: vh } = this.getViewportDimensions();
    const halfW = vw / 2;
    const halfH = vh / 2;

    for (const item of this.worldLabelItems) {
      if (this.currentZone !== 'outdoor' || this.modalPaused) {
        item.el.style.display = 'none';
        continue;
      }

      if (item.villagerSlot) {
        const vm = this.outdoorBuilder.strollingVillagers.find((v) => v.userData.villagerSlot === item.villagerSlot);
        if (!vm) { item.el.style.display = 'none'; continue; }
        this._projVec.set(vm.position.x, 2.35, vm.position.z);
      } else if (item.buildingSlot) {
        const b = BUILDING_SLOTS.find((s) => s.slot === item.buildingSlot);
        if (!b) { item.el.style.display = 'none'; continue; }
        this._projVec.set(b.pos.x, 4.3, b.pos.z + 1.2);
      } else if (item.isMyHome) {
        this._projVec.set(0, 4.35, 26.8);
      } else if (item.isGachaMachine) {
        this._projVec.set(GACHA_MACHINE_POS.x, 3.05, GACHA_MACHINE_POS.z);
      } else {
        item.el.style.display = 'none';
        continue;
      }

      const distToPlayer = Math.hypot(this._projVec.x - this.playerPos.x, this._projVec.z - this.playerPos.z);
      this._projVec.project(this.camera);
      if (this._projVec.z > 1 || distToPlayer > 28.0) {
        item.el.style.display = 'none';
        continue;
      }
      const sx = this._projVec.x * halfW + halfW;
      const sy = -this._projVec.y * halfH + halfH;
      item.el.style.display = 'flex';
      item.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }

    if (this.indoorExitDoorEl) {
      if (this.currentZone === 'indoor' && !this.modalPaused) {
        const dims = getIndoorDimensions(this.indoorLv);
        this._projVec.set(ROOM_CENTER_X, 2.5, (dims.d / 2) - 0.35).project(this.camera);
        if (this._projVec.z <= 1) {
          this.indoorExitDoorEl.classList.remove('hidden');
          const sx = this._projVec.x * halfW + halfW;
          const sy = -this._projVec.y * halfH + halfH;
          this.indoorExitDoorEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        } else {
          this.indoorExitDoorEl.classList.add('hidden');
        }
      } else {
        this.indoorExitDoorEl.classList.add('hidden');
      }
    }

    if (this.playerBubbleEl) {
      if (this.currentZone === 'outdoor' && !this.modalPaused && this.nearInteractiveTarget) {
        this._projVec.set(this.playerPos.x, 2.35, this.playerPos.z).project(this.camera);
        if (this._projVec.z <= 1) {
          this.playerBubbleEl.classList.remove('hidden');
          const sx = this._projVec.x * halfW + halfW;
          const sy = -this._projVec.y * halfH + halfH;
          this.playerBubbleEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        } else {
          this.playerBubbleEl.classList.add('hidden');
        }
      } else {
        this.playerBubbleEl.classList.add('hidden');
      }
    }
  }
}
