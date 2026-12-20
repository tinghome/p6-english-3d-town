import { BUILDING_SLOTS, GACHA_MACHINE_POS } from './OutdoorBuilder.js';
import { ROOM_CENTER_X, getIndoorDimensions } from './IndoorBuilder.js';

const THREE = window.THREE;

// Exact river & bridge bounds matching OutdoorBuilder.js (#buildRiverAndBridge)
const RIVER_Z = -3.0;
const RIVER_HALF_DEPTH = 2.35; // River & bridge side-wall Z span: [-5.35, -0.65]
const BRIDGE_HALF_WIDTH = 2.15; // Safe walkable deck between stone railings: [-2.15, 2.15]

export class InputAndNavigation {
  constructor(engine) {
    this.engine = engine;
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();

    this.activePointers = new Map();
    this.gestureHadMultiPointer = false;
    this.initialPinchDist = null;
    this.primaryPointerId = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.pointerDownPos = { x: 0, y: 0 };

    this.moveKeys = { up: false, down: false, left: false, right: false };
    this.waypointQueue = [];
    this.playerTargetPos = null;
    this.lastExitedSlot = null;
  }

  attachEvents(domElement) {
    domElement.addEventListener('pointerdown', (e) => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 1) {
        this.gestureHadMultiPointer = false;
        this.primaryPointerId = e.pointerId;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
      } else if (this.activePointers.size === 2) {
        this.gestureHadMultiPointer = true;
        this.primaryPointerId = null;
        const pts = Array.from(this.activePointers.values());
        this.initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.initialPinchDist) {
          const delta = this.initialPinchDist - dist;
          this.engine.camZoomDist = Math.max(9.5, Math.min(28, this.engine.camZoomDist + delta * 0.035));
        }
        this.initialPinchDist = dist;
        return;
      }

      if (this.activePointers.size === 1 && e.pointerId === this.primaryPointerId && !this.gestureHadMultiPointer) {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.engine.camYawOffset = Math.max(-0.85, Math.min(0.85, this.engine.camYawOffset - dx * 0.005));
        this.engine.camPitchOffset = Math.max(-0.4, Math.min(0.6, this.engine.camPitchOffset + dy * 0.004));
      }
    });

    const handlePointerEnd = (e) => {
      const wasPrimary = e.pointerId === this.primaryPointerId;
      this.activePointers.delete(e.pointerId);

      if (this.activePointers.size < 2) {
        this.initialPinchDist = null;
      }

      if (
        e.type === 'pointerup' &&
        wasPrimary &&
        !this.gestureHadMultiPointer &&
        this.activePointers.size === 0 &&
        Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) < 10
      ) {
        this.handleCanvasTap(e.clientX, e.clientY);
      }

      if (this.activePointers.size === 0) {
        this.primaryPointerId = null;
        this.gestureHadMultiPointer = false;
      }
    };

    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.engine.camZoomDist = Math.max(9.5, Math.min(28, this.engine.camZoomDist + e.deltaY * 0.01));
    }, { passive: false });
  }

  clearInputState() {
    this.moveKeys = { up: false, down: false, left: false, right: false };
    this.activePointers.clear();
    this.primaryPointerId = null;
    this.initialPinchDist = null;
    this.gestureHadMultiPointer = false;
    this.playerTargetPos = null;
    this.waypointQueue = [];
  }

  setMoveKey(dir, isDown) {
    if (dir in this.moveKeys) {
      this.moveKeys[dir] = isDown;
    }
  }

  planRouteTo(destX, destZ, onReachCallback = null) {
    this.waypointQueue = [];
    this.playerTargetPos = null;

    if (Math.abs(destZ - RIVER_Z) < RIVER_HALF_DEPTH && Math.abs(destX) > BRIDGE_HALF_WIDTH) {
      destZ = destZ >= RIVER_Z ? -0.55 : -5.45;
    }

    const px = this.engine.playerPos.x;
    const pz = this.engine.playerPos.z;
    const playerOnBridge = Math.abs(pz - RIVER_Z) < (RIVER_HALF_DEPTH + 0.05) && Math.abs(px) <= (BRIDGE_HALF_WIDTH + 0.35);
    const destOnBridge = Math.abs(destZ - RIVER_Z) < RIVER_HALF_DEPTH && Math.abs(destX) <= BRIDGE_HALF_WIDTH;

    if (playerOnBridge) {
      if (!destOnBridge && Math.abs(destX) > BRIDGE_HALF_WIDTH) {
        this.waypointQueue.push({ x: 0, z: destZ >= RIVER_Z ? -0.55 : -5.45 });
      }
    } else if (destOnBridge) {
      this.waypointQueue.push({ x: 0, z: pz >= RIVER_Z ? -0.55 : -5.45 });
    } else if ((pz > RIVER_Z && destZ < RIVER_Z) || (pz < RIVER_Z && destZ > RIVER_Z)) {
      this.waypointQueue.push({ x: 0, z: pz > RIVER_Z ? -0.55 : -5.45 });
      this.waypointQueue.push({ x: 0, z: destZ > RIVER_Z ? -0.55 : -5.45 });
    }
    this.waypointQueue.push({ x: destX, z: destZ, onReach: onReachCallback });
  }

  refreshProximity() {
    if (this.engine.currentZone === 'outdoor') {
      this.#checkOutdoorProximity();
    }
  }

  walkToBuildingSlot(buildingSlot) {
    const slotDef = BUILDING_SLOTS.find((b) => b.slot === buildingSlot);
    if (!slotDef) return;
    if (this.engine.currentZone !== 'outdoor') this.engine.setZone('outdoor');
    this.lastExitedSlot = null;
    const destX = slotDef.pos.x;
    const destZ = slotDef.pos.z + 2.25;

    if (Math.hypot(this.engine.playerPos.x - destX, this.engine.playerPos.z - destZ) < 6.5) {
      this.engine.playerPos.set(destX, 0, destZ);
      this.engine.syncPlayerMeshPosition();
      this.engine.emitSlotEnter(buildingSlot);
    } else {
      this.planRouteTo(destX, destZ, () => this.engine.emitSlotEnter(buildingSlot));
    }
  }

  walkToMyHomeAndEnter() {
    if (this.engine.currentZone !== 'outdoor') {
      this.engine.setZone('indoor');
      return;
    }
    if (Math.hypot(this.engine.playerPos.x, this.engine.playerPos.z - 28.0) < 6.5 && this.engine.playerPos.z >= 26.8) {
      this.engine.enterMyHomeNow();
    } else {
      this.planRouteTo(0, 22.2);
      this.waypointQueue.push({ x: -4.2, z: 25.5 });
      this.waypointQueue.push({ x: 0, z: 28.2, onReach: () => this.engine.enterMyHomeNow() });
    }
  }

  walkToGachaMachine() {
    if (this.engine.currentZone !== 'outdoor') this.engine.setZone('outdoor');
    const destX = GACHA_MACHINE_POS.x - 1.35;
    const destZ = GACHA_MACHINE_POS.z + 1.1;
    if (Math.hypot(this.engine.playerPos.x - destX, this.engine.playerPos.z - destZ) < 5.5) {
      this.engine.eventBus.emit('gacha:open', {});
    } else {
      this.planRouteTo(destX, destZ, () => this.engine.eventBus.emit('gacha:open', {}));
    }
  }

  handleCanvasTap(clientX, clientY) {
    if (this.engine.modalPaused) return;
    const rect = this.engine.renderer.domElement.getBoundingClientRect();
    const rw = Math.max(rect.width, 1);
    const rh = Math.max(rect.height, 1);
    this.pointerNdc.x = ((clientX - rect.left) / rw) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rh) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.engine.camera);

    if (this.engine.petMesh && this.engine.petMesh.visible) {
      const petHits = this.raycaster.intersectObject(this.engine.petMesh, true);
      if (petHits.length > 0) {
        this.engine.triggerPetTrick();
        this.engine.eventBus.emit('pet:interact', {});
        return;
      }
    }

    const targets = this.engine.currentZone === 'outdoor'
      ? this.engine.outdoorBuilder.interactables
      : this.engine.indoorBuilder.interactables;

    const intersects = this.raycaster.intersectObjects(targets, true);
    if (intersects.length === 0) return;

    for (const hit of intersects) {
      let isHidden = false;
      let visCheck = hit.object;
      while (visCheck && visCheck !== this.engine.outdoorGroup && visCheck !== this.engine.roomGroup) {
        if (!visCheck.visible) {
          isHidden = true;
          break;
        }
        visCheck = visCheck.parent;
      }
      if (isHidden) continue;

      let obj = hit.object;
      while (obj) {
        const u = obj.userData || {};
        if (u.isGachaMachine) {
          this.walkToGachaMachine();
          return;
        }
        if (u.isStrollingVillager) {
          this.engine.eventBus.emit('villager:talk', { villagerSlot: u.villagerSlot });
          return;
        }
        if (u.buildingSlot) {
          this.walkToBuildingSlot(u.buildingSlot);
          return;
        }
        if (u.isBug) {
          this.engine.eventBus.emit('action:bug', { bugIndex: u.bugIndex, fromTap: true });
          return;
        }
        if (u.isPondFish) {
          this.engine.eventBus.emit('action:fish', { fishIndex: typeof u.fishIndex === 'number' ? u.fishIndex : null, tapPoint: hit.point, fromTap: true });
          return;
        }
        if (u.isMyHome) {
          this.walkToMyHomeAndEnter();
          return;
        }
        if (u.isFruitTree) {
          const tRef = u.treeGroupRef || obj;
          this.engine.eventBus.emit('action:tree', { treeRef: tRef, fromTap: true });
          return;
        }
        if (typeof u.plotIndex === 'number') {
          this.engine.eventBus.emit('action:plot', { plotIndex: u.plotIndex, fromTap: true });
          return;
        }
        if (u.furnitureId) {
          this.engine.eventBus.emit('furniture:interact', { furnitureId: u.furnitureId });
          return;
        }
        if (u.isIndoorExitDoor) {
          this.engine.exitIndoorToTown();
          return;
        }
        obj = obj.parent;
      }
    }

    const groundHit = intersects.find(
      (i) =>
        i.object === this.engine.outdoorBuilder.groundPlaneMesh ||
        i.object === this.engine.indoorBuilder.indoorFloorMesh ||
        i.point.y < 0.9
    );
    if (!groundHit) return;

    if (this.engine.currentZone === 'outdoor') {
      this.planRouteTo(
        Math.max(-30, Math.min(30, groundHit.point.x)),
        Math.max(-26, Math.min(37, groundHit.point.z))
      );
    } else {
      const dims = getIndoorDimensions(this.engine.indoorLv);
      const boundX = (dims.w / 2) - 0.9;
      const boundZ = (dims.d / 2) - 0.9;
      const targetX = Math.max(-boundX, Math.min(boundX, groundHit.point.x - ROOM_CENTER_X));
      const targetZ = Math.max(-boundZ, Math.min(boundZ, groundHit.point.z));

      if (this.engine.moveFurnitureMode && this.engine.selectedFurnitureId) {
        this.engine.moveFurnitureTo(this.engine.selectedFurnitureId, targetX, targetZ);
        return;
      }
      this.playerTargetPos = { x: targetX, z: targetZ };
    }
  }

  stepMovement(step60, t) {
    const avatar = this.engine.playerAvatarMesh;
    if (!avatar) return;

    if (this.engine.currentZone === 'outdoor') {
      let vx = 0;
      let vz = 0;
      const speed = 0.15 * step60;
      if (this.moveKeys.up) vz -= speed;
      if (this.moveKeys.down) vz += speed;
      if (this.moveKeys.left) vx -= speed;
      if (this.moveKeys.right) vx += speed;

      if (vx !== 0 || vz !== 0) {
        this.playerTargetPos = null;
        this.waypointQueue = [];
      } else {
        if (!this.playerTargetPos && this.waypointQueue.length > 0) {
          this.playerTargetPos = this.waypointQueue.shift();
        }
        if (this.playerTargetPos) {
          const dx = this.playerTargetPos.x - this.engine.playerPos.x;
          const dz = this.playerTargetPos.z - this.engine.playerPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.28) {
            const autoSpeed = 0.18 * step60;
            vx = (dx / dist) * autoSpeed;
            vz = (dz / dist) * autoSpeed;
          } else {
            const cb = this.playerTargetPos.onReach;
            this.playerTargetPos = null;
            if (cb) cb();
          }
        }
      }

      if (vx !== 0 || vz !== 0) {
        const p = this.engine.playerPos;
        let nextX = Math.max(-30, Math.min(30, p.x + vx));
        let nextZ = Math.max(-26, Math.min(37, p.z + vz));

        // 1) Lateral bridge railing block: while standing on the bridge Z-band, clamp X strictly between stone walls
        if (Math.abs(p.z - RIVER_Z) < RIVER_HALF_DEPTH && Math.abs(nextX) > BRIDGE_HALF_WIDTH) {
          nextX = Math.max(-BRIDGE_HALF_WIDTH, Math.min(BRIDGE_HALF_WIDTH, nextX));
        }

        // 2) Longitudinal riverbank block: while outside the bridge X-corridor, prevent Z from crossing into river
        if (Math.abs(nextZ - RIVER_Z) < RIVER_HALF_DEPTH && Math.abs(nextX) > BRIDGE_HALF_WIDTH) {
          if (Math.abs(p.z - RIVER_Z) >= RIVER_HALF_DEPTH) {
            nextZ = p.z >= RIVER_Z
              ? Math.max(RIVER_Z + RIVER_HALF_DEPTH, nextZ)
              : Math.min(RIVER_Z - RIVER_HALF_DEPTH, nextZ);
          } else {
            nextX = Math.max(-BRIDGE_HALF_WIDTH, Math.min(BRIDGE_HALF_WIDTH, nextX));
          }
        }

        if (nextX > -2.65 && nextX < 2.65 && nextZ > 23.25 && nextZ < 27.35) {
          if (p.z <= 23.25) {
            nextZ = p.z;
            if (vz > 0 && Math.abs(vx) < 0.05) {
              const slideDir = p.x >= 0 ? 1 : -1;
              nextX = p.x + slideDir * 0.16 * step60;
            }
          } else if (p.z >= 27.35) {
            nextZ = p.z;
          }
          if (p.x <= -2.65 || p.x >= 2.65) nextX = p.x;
        }

        for (const sh of BUILDING_SLOTS) {
          const halfW = sh.topper === 'townhall' ? 4.0 : 2.35;
          const halfD = sh.topper === 'townhall' ? 2.4 : 1.75;
          if (Math.abs(nextX - sh.pos.x) < halfW && nextZ > sh.pos.z - halfD && nextZ < sh.pos.z + halfD) {
            if (Math.abs(p.z - sh.pos.z) >= halfD) nextZ = p.z;
            if (Math.abs(p.x - sh.pos.x) >= halfW) nextX = p.x;
          }
        }

        if (Math.hypot(nextX - GACHA_MACHINE_POS.x, nextZ - GACHA_MACHINE_POS.z) < 0.98) {
          if (Math.abs(p.z - GACHA_MACHINE_POS.z) >= 0.72) nextZ = p.z;
          if (Math.abs(p.x - GACHA_MACHINE_POS.x) >= 0.72) nextX = p.x;
        }

        p.set(nextX, 0, nextZ);
        const bridgeLift = (Math.abs(p.x) <= BRIDGE_HALF_WIDTH + 0.25 && Math.abs(p.z - RIVER_Z) < RIVER_HALF_DEPTH + 0.1) ? 0.24 : 0;
        this.engine.playerRotationY = Math.atan2(vx, vz);
        avatar.position.set(p.x, bridgeLift + Math.abs(Math.sin(t * 15)) * 0.16, p.z);
        avatar.rotation.y = this.engine.playerRotationY;
        const stride = Math.sin(t * 16) * 0.35;
        if (avatar.userData.legL) avatar.userData.legL.position.z = stride * 0.4;
        if (avatar.userData.legR) avatar.userData.legR.position.z = -stride * 0.4;
        if (avatar.userData.armL) avatar.userData.armL.rotation.x = -stride;
      } else {
        const bridgeLift = (Math.abs(this.engine.playerPos.x) <= BRIDGE_HALF_WIDTH + 0.25 && Math.abs(this.engine.playerPos.z - RIVER_Z) < RIVER_HALF_DEPTH + 0.1) ? 0.24 : 0;
        avatar.position.set(this.engine.playerPos.x, bridgeLift, this.engine.playerPos.z);
        if (avatar.userData.legL) avatar.userData.legL.position.z = 0;
        if (avatar.userData.legR) avatar.userData.legR.position.z = 0;
        if (avatar.userData.armL) avatar.userData.armL.rotation.x = 0;
      }

      this.#checkOutdoorProximity();
    } else {
      const dims = getIndoorDimensions(this.engine.indoorLv);
      const boundX = (dims.w / 2) - 0.7;
      const boundZ = (dims.d / 2) - 0.65;
      const exitZ = (dims.d / 2) - 0.8;

      let vx = 0;
      let vz = 0;
      const speed = 0.11 * step60;
      if (this.moveKeys.up) vz -= speed;
      if (this.moveKeys.down) vz += speed;
      if (this.moveKeys.left) vx -= speed;
      if (this.moveKeys.right) vx += speed;

      if (vx !== 0 || vz !== 0) {
        this.playerTargetPos = null;
      } else if (this.playerTargetPos) {
        const dx = this.playerTargetPos.x - this.engine.indoorPlayerPos.x;
        const dz = this.playerTargetPos.z - this.engine.indoorPlayerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2) {
          vx = (dx / dist) * 0.12 * step60;
          vz = (dz / dist) * 0.12 * step60;
        } else {
          this.playerTargetPos = null;
        }
      }

      const ip = this.engine.indoorPlayerPos;
      if (vx !== 0 || vz !== 0) {
        ip.x = Math.max(-boundX, Math.min(boundX, ip.x + vx));
        ip.z = Math.max(-boundZ + 0.4, Math.min(boundZ + 0.25, ip.z + vz));
        this.engine.playerRotationY = Math.atan2(vx, vz);
        avatar.position.set(ip.x, Math.abs(Math.sin(t * 15)) * 0.14, ip.z);
        avatar.rotation.y = this.engine.playerRotationY;

        const distToExit = Math.hypot(ip.x, ip.z - exitZ);
        if (performance.now() > this.engine.zoneCooldownUntil && vz > 0 && distToExit < 1.05) {
          this.engine.exitIndoorToTown();
        }
      } else {
        avatar.position.set(ip.x, 0, ip.z);
      }
    }
  }

  #checkOutdoorProximity() {
    const px = this.engine.playerPos.x;
    const pz = this.engine.playerPos.z;
    let target = null;

    if (this.lastExitedSlot) {
      if (this.lastExitedSlot === 'MY_HOME') {
        if (Math.hypot(px, pz - 27.95) > 3.2) this.lastExitedSlot = null;
      } else {
        const prev = BUILDING_SLOTS.find((b) => b.slot === this.lastExitedSlot);
        if (!prev || Math.hypot(px - prev.pos.x, pz - (prev.pos.z + 2.3)) > 3.6) {
          this.lastExitedSlot = null;
        }
      }
    }

    for (const vMesh of this.engine.outdoorBuilder.strollingVillagers) {
      if (Math.hypot(px - vMesh.position.x, pz - vMesh.position.z) < 3.2) {
        const vd = vMesh.userData.vData;
        target = {
          type: 'villager_chat',
          villagerSlot: vd.slot,
          icon: vd.icon,
          bubbleText: `💬 同 ${vd.name} 傾偈交流`,
          ctaLabel: `同 ${vd.name.split(' ')[0]} 傾偈`
        };
        break;
      }
    }

    const distHomeFront = Math.hypot(px, pz - 27.95);
    if (!target && pz >= 27.1 && distHomeFront < 3.4) {
      target = {
        type: 'my_home',
        icon: '🏡',
        bubbleText: '🏡 由正門進入自己屋企室內',
        ctaLabel: '正門入屋企'
      };
      if (distHomeFront < 1.65 && !this.engine.modalPaused && this.lastExitedSlot !== 'MY_HOME' && performance.now() > this.engine.zoneCooldownUntil) {
        this.lastExitedSlot = 'MY_HOME';
        this.clearInputState();
        this.engine.enterMyHomeNow();
        return;
      }
    }

    if (!target) {
      for (const b of BUILDING_SLOTS) {
        const d = Math.hypot(px - b.pos.x, pz - (b.pos.z + 2.3));
        if (d < 3.8) {
          target = {
            type: 'building_slot',
            buildingSlot: b.slot,
            icon: '💬',
            bubbleText: `點擊進入關卡`,
            ctaLabel: '同店長闖關'
          };
          if (
            d < 2.15 &&
            pz >= b.pos.z + 1.0 &&
            !this.engine.modalPaused &&
            this.lastExitedSlot !== b.slot &&
            this.waypointQueue.length === 0 &&
            !this.playerTargetPos
          ) {
            this.lastExitedSlot = b.slot;
            this.clearInputState();
            this.engine.emitSlotEnter(b.slot);
            return;
          }
          break;
        }
      }
    }

    if (!target && Math.hypot(px - GACHA_MACHINE_POS.x, pz - GACHA_MACHINE_POS.z) < 3.1) {
      target = {
        type: 'gacha_machine',
        icon: '🎰',
        bubbleText: '🎰 星光寵物扭蛋機（3🌟抽跟班）',
        ctaLabel: '抽小寵物扭蛋'
      };
    }

    if (!target) {
      const tool = this.engine.currentTool;
      const hasVisibleFish = this.engine.outdoorBuilder.pondFishMeshes.some((f) => f.visible);

      // 1) Prioritize interactive resources matching the currently equipped tool
      if (tool === 'axe') {
        let bestTree = null;
        let bestDist = Infinity;
        for (const tr of this.engine.outdoorBuilder.allFruitTrees) {
          const d = Math.hypot(px - tr.position.x, pz - tr.position.z);
          if (d < 3.4 && d < bestDist) {
            bestTree = tr;
            bestDist = d;
          }
        }
        if (bestTree) {
          const isEmpty = bestTree.userData.fruitState === 'harvested';
          target = {
            type: 'tree',
            treeRef: bestTree,
            requiredTool: 'axe',
            icon: isEmpty ? '⏳' : (bestTree.userData.fruitIcon || '🍎'),
            bubbleText: isEmpty ? '⏳ 果樹冷卻生長中（8小時重生）' : `${bestTree.userData.fruitIcon || '🍎'} 揮斧頭搖樹摘${bestTree.userData.fruitName || '果子'}`,
            ctaLabel: isEmpty ? '果樹冷卻中' : '搖樹摘果子'
          };
        }
      } else if (tool === 'net') {
        let bestBug = null;
        let bestDist = Infinity;
        for (const bug of this.engine.outdoorBuilder.flyingBugMeshes) {
          if (!bug.visible) continue;
          const d = Math.hypot(px - bug.position.x, pz - bug.position.z);
          if (d < 3.8 && d < bestDist) {
            bestBug = bug;
            bestDist = d;
          }
        }
        if (bestBug) {
          target = {
            type: 'bug',
            bugIndex: bestBug.userData.bugIndex,
            requiredTool: 'net',
            icon: '🦋',
            bubbleText: '🦋 揮捕蟲網捉蝴蝶／昆蟲',
            ctaLabel: '揮網捉昆蟲'
          };
        }
      } else if (tool === 'rod') {
        if (Math.abs(pz - RIVER_Z) < 3.8) {
          target = {
            type: 'fish',
            requiredTool: 'rod',
            icon: hasVisibleFish ? '🎣' : '⏳',
            bubbleText: hasVisibleFish ? '🎣 河邊拋魚竿釣魚' : '⏳ 河魚冷卻重生中（8小時重生）',
            ctaLabel: hasVisibleFish ? '河邊拋竿釣魚' : '河魚冷卻中'
          };
        }
      } else if (tool === 'water') {
        let bestPlot = null;
        let bestDist = Infinity;
        for (const plotMesh of this.engine.outdoorBuilder.gardenPlotMeshes) {
          const d = Math.hypot(px - plotMesh.position.x, pz - plotMesh.position.z);
          if (d < 3.0 && d < bestDist) {
            bestPlot = plotMesh;
            bestDist = d;
          }
        }
        if (bestPlot) {
          target = {
            type: 'plot',
            plotIndex: bestPlot.userData.plotIndex,
            requiredTool: 'water',
            icon: '🚿',
            bubbleText: '🚿 用水壺淋花／收成花圃',
            ctaLabel: '淋花／收成'
          };
        }
      }

      // 2) Guide user when standing beside an available resource with a mismatched tool
      if (!target && tool !== 'shovel') {
        for (const bug of this.engine.outdoorBuilder.flyingBugMeshes) {
          if (!bug.visible) continue;
          if (Math.hypot(px - bug.position.x, pz - bug.position.z) < 3.0) {
            target = {
              type: 'bug',
              bugIndex: bug.userData.bugIndex,
              requiredTool: 'net',
              toolMismatch: true,
              icon: '🕸️',
              bubbleText: '🔒 請切換【🕸️ 捕蟲網】捉昆蟲',
              ctaLabel: '需換捕蟲網'
            };
            break;
          }
        }
      }
      if (!target && tool !== 'shovel') {
        for (const tr of this.engine.outdoorBuilder.allFruitTrees) {
          if (tr.userData.fruitState === 'harvested') continue;
          if (Math.hypot(px - tr.position.x, pz - tr.position.z) < 2.9) {
            target = {
              type: 'tree',
              treeRef: tr,
              requiredTool: 'axe',
              toolMismatch: true,
              icon: '🔨',
              bubbleText: '🔒 請切換【🔨 斧頭】搖樹摘果',
              ctaLabel: '需換斧頭'
            };
            break;
          }
        }
      }
      if (!target && tool !== 'shovel') {
        for (const plotMesh of this.engine.outdoorBuilder.gardenPlotMeshes) {
          if (Math.hypot(px - plotMesh.position.x, pz - plotMesh.position.z) < 2.5) {
            target = {
              type: 'plot',
              plotIndex: plotMesh.userData.plotIndex,
              requiredTool: 'water',
              toolMismatch: true,
              icon: '🚿',
              bubbleText: '🔒 請切換【🚿 水壺】淋花',
              ctaLabel: '需換水壺'
            };
            break;
          }
        }
      }
      if (!target && tool !== 'shovel' && Math.abs(pz - RIVER_Z) < 3.3 && Math.abs(px) > BRIDGE_HALF_WIDTH && hasVisibleFish) {
        target = {
          type: 'fish',
          requiredTool: 'rod',
          toolMismatch: true,
          icon: '🎣',
          bubbleText: '🔒 請切換【🎣 魚竿】釣魚',
          ctaLabel: '需換魚竿'
        };
      }
    }

    this.engine.setNearInteractiveTarget(target);
  }
}
