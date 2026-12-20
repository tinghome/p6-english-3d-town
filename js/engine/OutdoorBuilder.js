import { buildAnimalNPCMesh, buildStrollingVillagers } from './AvatarAndNPCs.js';

const THREE = window.THREE;

export const GACHA_MACHINE_POS = { x: 4.2, z: 6.2 };

export const BUILDING_SLOTS = [
  {
    slot: 'shop_1',
    defaultNum: 1,
    defaultTitle: '1. 果園烘焙屋',
    defaultSub: '學習關卡 1',
    defaultIcon: '🍎',
    roofHex: 0xd96b70,
    awningColor: '#e05368',
    signBg: '#c94a5e',
    wallHex: 0xfff8eb,
    pos: { x: -13.0, z: 15.2 },
    species: 'bear',
    npcColor: 0xf2be5c,
    npcHat: 'chef',
    topper: 'apple'
  },
  {
    slot: 'shop_2',
    defaultNum: 2,
    defaultTitle: '2. 花見退貨郵局',
    defaultSub: '學習關卡 2',
    defaultIcon: '📮',
    roofHex: 0x1b9aaa,
    awningColor: '#1b9aaa',
    signBg: '#147a87',
    wallHex: 0xf4fbf9,
    pos: { x: 13.0, z: 9.8 },
    species: 'squirrel',
    npcColor: 0x68d8bd,
    npcHat: 'beret_white',
    topper: 'chimney'
  },
  {
    slot: 'shop_3',
    defaultNum: 3,
    defaultTitle: '3. 琥珀咖啡館',
    defaultSub: '學習關卡 3',
    defaultIcon: '☕',
    roofHex: 0xd98a2b,
    awningColor: '#e0962b',
    signBg: '#8c5319',
    wallHex: 0xfff6e5,
    pos: { x: -13.0, z: 4.5 },
    species: 'rabbit',
    npcColor: 0xc98a4b,
    npcHat: 'beret_green',
    topper: 'apple'
  },
  {
    slot: 'shop_4',
    defaultNum: 4,
    defaultTitle: '4. 海風雜貨店',
    defaultSub: '學習關卡 4',
    defaultIcon: '⚖️',
    roofHex: 0x2b9cd9,
    awningColor: '#2b88d9',
    signBg: '#1c6ca8',
    wallHex: 0xf2f9ff,
    pos: { x: 13.0, z: -9.5 },
    species: 'cat',
    npcColor: 0xffffff,
    npcHat: 'doctor',
    topper: 'chimney'
  },
  {
    slot: 'shop_5',
    defaultNum: 5,
    defaultTitle: '5. 翡翠工藝坊',
    defaultSub: '學習關卡 5',
    defaultIcon: '🎨',
    roofHex: 0x8e3b9c,
    awningColor: '#8e3b9c',
    signBg: '#6c2878',
    wallHex: 0xfbf5ff,
    pos: { x: -13.0, z: -14.0 },
    species: 'fox',
    npcColor: 0xa6633c,
    npcHat: 'none',
    topper: 'chimney'
  },
  {
    slot: 'shop_6',
    defaultNum: 6,
    defaultTitle: '6. 星光圖書館',
    defaultSub: '學習關卡 6',
    defaultIcon: '📖',
    roofHex: 0x3b8c6e,
    awningColor: '#3b8c6e',
    signBg: '#28664f',
    wallHex: 0xfffdf5,
    pos: { x: 13.0, z: -18.5 },
    species: 'owl',
    npcColor: 0x8d6e63,
    npcHat: 'scholar',
    topper: 'chimney'
  },
  {
    slot: 'town_hall',
    defaultNum: 7,
    defaultTitle: '🏛️ 翡翠村長市政廳',
    defaultSub: '聆聽與追問總部',
    defaultIcon: '🏛️',
    roofHex: 0x419d78,
    awningColor: '#d9483b',
    signBg: '#b8372b',
    wallHex: 0xfffdf7,
    pos: { x: 0, z: -23.5 },
    species: 'dog',
    npcColor: 0xf7d060,
    npcHat: 'police',
    topper: 'townhall'
  }
];

const GARDEN_COLORS = [
  0xe63946, 0x52b788, 0xffbe0b, 0xd97b29, 0x4ea8de, 0xffd700,
  0x9b5de5, 0xd62828, 0xff70a6, 0x90e0ef, 0x0077b6, 0xf15bb5,
  0x7209b7, 0xf4a261, 0x06d6a0, 0xffd166, 0xef476f, 0xffb703
];

export function getActivePlotCount(outdoorLv) {
  return Math.min(18, 3 + (outdoorLv || 1) * 3);
}

export class OutdoorBuilder {
  constructor(pool) {
    this.pool = pool;
    this.groundPlaneMesh = null;
    this.buildingSignMeshes = new Map();
    this.shopkeepers = [];
    this.strollingVillagers = [];
    this.gardenPlotMeshes = [];
    this.flyingBugMeshes = [];
    this.allFruitTrees = [];
    this.pondFishGroup = null;
    this.pondFishMeshes = [];
    this.jumpingFishMesh = null;
    this.windmillBladesMesh = null;
    this.gachaStarTopperMesh = null;
    this.lampBulbMaterials = [];
    this.interactables = [];
    this.treeToShakeMesh = null;
  }

  build(outdoorGroup, outdoorLv, gardenStages = [], stageSlotMap = {}) {
    this.allFruitTrees.forEach((tr) => {
      if (tr && tr.userData && tr.userData.dropTimer) {
        clearTimeout(tr.userData.dropTimer);
      }
    });

    this.pool.disposeHierarchy(outdoorGroup);
    this.buildingSignMeshes.clear();
    this.shopkeepers = [];
    this.strollingVillagers = [];
    this.gardenPlotMeshes = [];
    this.flyingBugMeshes = [];
    this.allFruitTrees = [];
    this.pondFishMeshes = [];
    this.lampBulbMaterials = [];
    this.interactables = [];
    this.windmillBladesMesh = null;
    this.gachaStarTopperMesh = null;
    this.treeToShakeMesh = null;

    // 1. Meadow Ground
    const grassGeo = new THREE.PlaneGeometry(144, 144);
    const grassMat = new THREE.MeshStandardMaterial({
      map: this.pool.getGrassTexture(),
      roughness: 0.9,
      metalness: 0.0
    });
    this.groundPlaneMesh = new THREE.Mesh(grassGeo, grassMat);
    this.groundPlaneMesh.rotation.x = -Math.PI / 2;
    this.groundPlaneMesh.receiveShadow = true;
    outdoorGroup.add(this.groundPlaneMesh);
    this.interactables.push(this.groundPlaneMesh);

    // 2. Central Avenue & Plazas
    const roadMat = new THREE.MeshStandardMaterial({ map: this.pool.getStoneRoadTexture(), roughness: 0.85 });
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 52), roadMat);
    mainRoad.position.set(0, 0.04, 1.0);
    mainRoad.receiveShadow = true;
    outdoorGroup.add(mainRoad);

    const curbMat = this.pool.getToonMaterial(0xf5f0e6);
    const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 52), curbMat);
    curbL.position.set(-2.85, 0.05, 1.0);
    const curbR = curbL.clone();
    curbR.position.x = 2.85;
    outdoorGroup.add(curbL, curbR);

    BUILDING_SLOTS.slice(0, 6).forEach((b) => {
      const branchW = Math.abs(b.pos.x) - 2.6;
      const branch = new THREE.Mesh(new THREE.BoxGeometry(branchW, 0.07, 2.5), this.pool.getToonMaterial(0xede7da));
      branch.position.set(b.pos.x > 0 ? 2.8 + branchW / 2 : -2.8 - branchW / 2, 0.035, b.pos.z + 2.2);
      branch.receiveShadow = true;
      outdoorGroup.add(branch);
    });

    const plazaGold = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.07, 32), this.pool.getToonMaterial(0xe8b931));
    plazaGold.position.set(0, 0.04, -18.0);
    const plazaInner = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.09, 32), this.pool.getToonMaterial(0xede7da));
    plazaInner.position.set(0, 0.05, -18.0);
    outdoorGroup.add(plazaGold, plazaInner);

    const southPlazaRim = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 0.07, 40), this.pool.getToonMaterial(0x58b87c));
    southPlazaRim.position.set(0, 0.04, 25.5);
    const southPlazaInner = new THREE.Mesh(new THREE.CylinderGeometry(7.35, 7.35, 0.09, 40), this.pool.getToonMaterial(0xfffdf5));
    southPlazaInner.position.set(0, 0.05, 25.5);
    outdoorGroup.add(southPlazaRim, southPlazaInner);

    // 3. River & Stone Bridge
    this.#buildRiverAndBridge(outdoorGroup);

    // 4. 6 Shops + Town Hall + Personal Home + Plaza Gacha Machine
    this.#buildBuildings(outdoorGroup, stageSlotMap);
    this.#buildPersonalHome(outdoorGroup);
    this.#buildGachaMachine(outdoorGroup);

    // 5. Trees, Lamps, Tulips, Expandable Garden & Landmarks
    this.#buildTreesAndDecorations(outdoorGroup, outdoorLv, gardenStages);

    // 6. Butterflies & Strolling Villagers
    this.#buildButterflies(outdoorGroup);
    this.strollingVillagers = buildStrollingVillagers(this.pool, outdoorGroup);
    this.strollingVillagers.forEach((v) => this.interactables.push(v));
  }

  #buildRiverAndBridge(outdoorGroup) {
    const riverGroup = new THREE.Group();
    riverGroup.position.set(0, 0, -3.0);

    const bankSand = new THREE.Mesh(new THREE.BoxGeometry(140, 0.05, 4.8), this.pool.getToonMaterial(0xd9be8b));
    bankSand.position.y = 0.02;
    const foamN = new THREE.Mesh(new THREE.BoxGeometry(140, 0.06, 4.0), this.pool.getToonMaterial(0xdcf3ff));
    foamN.position.y = 0.03;
    const waterMat = this.pool.getToonMaterial(0x59c3e8, 0.18, 0.08);
    const riverWater = new THREE.Mesh(new THREE.BoxGeometry(140, 0.08, 3.6), waterMat);
    riverWater.position.y = 0.04;
    riverWater.userData = { isPondFish: true };
    riverGroup.add(bankSand, foamN, riverWater);
    outdoorGroup.add(riverGroup);
    this.interactables.push(riverWater);

    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(0, 0, -3.0);
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 5.0), this.pool.getToonMaterial(0x7c8594));
    bridgeDeck.position.y = 0.14;
    bridgeDeck.receiveShadow = true;
    bridgeGroup.add(bridgeDeck);

    const railMat = this.pool.getToonMaterial(0x99a2b0);
    const pillarMat = this.pool.getToonMaterial(0xadb5c2);
    [-2.65, 2.65].forEach((bx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.65, 4.8), railMat);
      wall.position.set(bx, 0.45, 0);
      wall.castShadow = true;
      bridgeGroup.add(wall);
      [-2.35, 2.35].forEach((bz) => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), pillarMat);
        pil.position.set(bx, 0.55, bz);
        pil.castShadow = true;
        bridgeGroup.add(pil);
      });
    });
    outdoorGroup.add(bridgeGroup);

    // Pond Fish
    this.pondFishGroup = new THREE.Group();
    this.pondFishGroup.position.set(5.5, 0.06, -3.0);
    for (let f = 0; f < 4; f++) {
      const fish = new THREE.Group();
      const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.pool.getToonMaterial(0x1d4e78));
      fBody.scale.set(1.7, 0.35, 0.7);
      const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 6), this.pool.getToonMaterial(0x1d4e78));
      fTail.rotation.z = Math.PI / 2;
      fTail.position.x = -0.24;
      fish.add(fBody, fTail);
      fish.userData = { isPondFish: true, isFishShadow: true, fishIndex: f, respawnAt: 0, angle: (f / 4) * Math.PI * 2, radius: 0.65 + (f % 2) * 0.45, cx: f < 2 ? 0 : -11 };
      fish.traverse((c) => { if (c.isMesh) { c.userData.isPondFish = true; c.userData.fishIndex = f; } });
      this.pondFishMeshes.push(fish);
      this.pondFishGroup.add(fish);
    }
    this.jumpingFishMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), this.pool.getToonMaterial(0xff9f1c));
    this.jumpingFishMesh.scale.set(1.7, 0.7, 0.5);
    this.jumpingFishMesh.visible = false;
    this.pondFishGroup.add(this.jumpingFishMesh);
    outdoorGroup.add(this.pondFishGroup);
    this.interactables.push(this.pondFishGroup);
  }

  #buildBuildings(outdoorGroup, stageSlotMap) {
    BUILDING_SLOTS.forEach((b) => {
      const stageMeta = stageSlotMap[b.slot] || {};
      const titleText = stageMeta.shopName || b.defaultTitle;
      const subText = stageMeta.signSubtitle || b.defaultSub;

      const hGroup = new THREE.Group();
      hGroup.position.set(b.pos.x, 0, b.pos.z);

      if (b.topper === 'townhall') {
        const basePlat = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 5.2), this.pool.getToonMaterial(0xe6dec8));
        basePlat.position.y = 0.18;
        basePlat.receiveShadow = true;
        const mainBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 4.2), this.pool.getToonMaterial(0xfffdf5));
        mainBody.position.y = 2.1;
        mainBody.castShadow = true;
        mainBody.receiveShadow = true;
        const redDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 0.16), this.pool.getToonMaterial(0xd93829));
        redDoor.position.set(0, 1.55, 2.12);
        const goldCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.pool.getToonMaterial(0xf7c844));
        goldCrest.position.set(0, 1.9, 2.24);
        hGroup.add(basePlat, mainBody, redDoor, goldCrest);

        [-2.8, -1.45, 1.45, 2.8].forEach((cx) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 3.5, 14), this.pool.getToonMaterial(0xffffff));
          col.position.set(cx, 2.0, 2.25);
          col.castShadow = true;
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.3, 14), this.pool.getToonMaterial(0xe8b931));
          base.position.set(cx, 0.4, 2.25);
          hGroup.add(col, base);
        });

        const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 4.8), this.pool.getToonMaterial(0x529e72));
        roofCornice.position.y = 4.15;
        const signMesh = new THREE.Mesh(
          new THREE.BoxGeometry(4.6, 1.25, 0.2),
          new THREE.MeshBasicMaterial({ map: this.pool.createSignboardTexture(titleText, subText, b.signBg) })
        );
        signMesh.position.set(0, 4.95, 2.2);
        this.buildingSignMeshes.set(b.slot, { mesh: signMesh, signBg: b.signBg });
        hGroup.add(roofCornice, signMesh);
      } else {
        const foundation = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 3.7), this.pool.getToonMaterial(0x8c7b6b));
        foundation.position.y = 0.14;
        foundation.receiveShadow = true;
        const walls = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.55, 3.2), this.pool.getToonMaterial(b.wallHex));
        walls.position.y = 1.5;
        walls.castShadow = true;
        walls.receiveShadow = true;
        hGroup.add(foundation, walls);

        const woodMat = this.pool.getToonMaterial(0x6e472b);
        [-2.02, 2.02].forEach((wx) => {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.58, 3.28), woodMat);
          beam.position.set(wx, 1.5, 0);
          hGroup.add(beam);
        });

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.65, 0.15), woodMat);
        doorFrame.position.set(-0.85, 1.05, 1.62);
        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.5, 0.18), this.pool.getToonMaterial(b.roofHex));
        doorPanel.position.set(-0.85, 1.02, 1.63);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.2), this.pool.getBasicMaterial(0xffe89e));
        doorGlass.position.set(-0.85, 1.32, 1.64);
        hGroup.add(doorFrame, doorPanel, doorGlass);

        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.15), woodMat);
        winFrame.position.set(0.85, 1.25, 1.62);
        const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.18), this.pool.getBasicMaterial(0xfff3c4));
        winGlass.position.set(0.85, 1.25, 1.63);
        const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.16, 0.35), woodMat);
        winSill.position.set(0.85, 0.68, 1.72);
        hGroup.add(winFrame, winGlass, winSill);

        const awningMat = new THREE.MeshStandardMaterial({ map: this.pool.getAwningTexture(b.awningColor), roughness: 0.7 });
        const awning = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 1.15), awningMat);
        awning.position.set(0, 2.15, 2.02);
        awning.rotation.x = 0.38;
        awning.castShadow = true;
        hGroup.add(awning);

        const roofGroup = new THREE.Group();
        roofGroup.position.y = 2.78;
        const roofMat = new THREE.MeshStandardMaterial({ map: this.pool.getRoofTileTexture(b.roofHex), roughness: 0.65 });
        const roofFront = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.18, 2.35), roofMat);
        roofFront.position.set(0, 0.55, 0.85);
        roofFront.rotation.x = 0.52;
        roofFront.castShadow = true;
        const roofBack = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.18, 2.35), roofMat);
        roofBack.position.set(0, 0.55, -0.85);
        roofBack.rotation.x = -0.52;
        roofBack.castShadow = true;
        const roofRidge = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.25, 0.35), this.pool.getToonMaterial(b.roofHex));
        roofRidge.position.y = 1.08;
        roofGroup.add(roofFront, roofBack, roofRidge);
        hGroup.add(roofGroup);

        const signBoard = new THREE.Mesh(
          new THREE.BoxGeometry(3.5, 1.08, 0.18),
          new THREE.MeshBasicMaterial({ map: this.pool.createSignboardTexture(titleText, subText, b.signBg) })
        );
        signBoard.position.set(0, 3.05, 1.85);
        signBoard.rotation.x = -0.08;
        this.buildingSignMeshes.set(b.slot, { mesh: signBoard, signBg: b.signBg });
        hGroup.add(signBoard);

        if (b.topper === 'apple') {
          const appleTop = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), this.pool.getToonMaterial(0xd9383a));
          appleTop.position.set(0, 4.18, 0.7);
          const leafTop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), this.pool.getToonMaterial(0x52b788));
          leafTop.scale.set(1.6, 0.4, 0.8);
          leafTop.position.set(0.2, 4.62, 0.7);
          hGroup.add(appleTop, leafTop);
        } else {
          const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.55), this.pool.getToonMaterial(0xc4824a));
          chimney.position.set(1.1, 3.95, -0.4);
          hGroup.add(chimney);
        }

        if (b.slot === 'shop_2') {
          const postBox = new THREE.Group();
          const pbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 12), this.pool.getToonMaterial(0x2ec4b6));
          pbBody.position.y = 0.42;
          const pbCap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 8), this.pool.getToonMaterial(0xd4a373));
          pbCap.scale.set(1, 0.5, 1);
          pbCap.position.y = 0.85;
          postBox.add(pbBody, pbCap);
          postBox.position.set(-2.6, 0, 2.1);
          hGroup.add(postBox);
        }
      }

      const keeper = buildAnimalNPCMesh(this.pool, b.npcColor, b.npcHat, 0x3ea6ec, b.species);
      const baseKX = b.pos.x < 0 ? 2.85 : (b.pos.x > 0 ? -2.85 : 2.5);
      keeper.position.set(baseKX, 0, 2.15);
      keeper.rotation.y = b.pos.x < 0 ? 0.35 : -0.35;
      keeper.userData.baseX = baseKX;
      keeper.userData.baseZ = 2.15;
      keeper.userData.worldCenter = { x: b.pos.x + baseKX, z: b.pos.z + 2.15 };
      keeper.userData.phase = b.defaultNum * 1.1;
      keeper.userData.buildingSlot = b.slot;
      this.shopkeepers.push(keeper);
      hGroup.add(keeper);

      const welcomeRing = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.08, 24),
        new THREE.MeshBasicMaterial({ color: 0xffe14d, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      welcomeRing.rotation.x = -Math.PI / 2;
      welcomeRing.position.set(0, 0.06, 2.35);
      hGroup.add(welcomeRing);

      hGroup.userData = { buildingSlot: b.slot };
      hGroup.traverse((c) => { if (c.isMesh) c.userData.buildingSlot = b.slot; });
      outdoorGroup.add(hGroup);
      this.interactables.push(hGroup);
    });
  }

  updateSignboards(stageSlotMap = {}) {
    BUILDING_SLOTS.forEach((b) => {
      const entry = this.buildingSignMeshes.get(b.slot);
      if (!entry || !entry.mesh || !entry.mesh.material) return;
      const meta = stageSlotMap[b.slot] || {};
      const title = meta.shopName || b.defaultTitle;
      const sub = meta.signSubtitle || b.defaultSub;

      const oldMap = entry.mesh.material.map;
      entry.mesh.material.map = this.pool.createSignboardTexture(title, sub, entry.signBg);
      entry.mesh.material.needsUpdate = true;
      if (oldMap && (!oldMap.userData || !oldMap.userData.pooled)) {
        try { oldMap.dispose(); } catch (e) {}
      }
    });
  }

  #buildPersonalHome(outdoorGroup) {
    const myHomeGroup = new THREE.Group();
    myHomeGroup.position.set(0, 0, 25.5);

    const homePath = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.06, 2.6), this.pool.getToonMaterial(0xede7da));
    homePath.position.set(7.5, 0.035, 0.0);
    homePath.receiveShadow = true;
    myHomeGroup.add(homePath);

    const fenceMat = this.pool.getToonMaterial(0xfffdf2);
    for (let fx = -2.8; fx <= 2.8; fx += 0.7) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.14), fenceMat);
      post.position.set(fx, 0.48, -2.25);
      myHomeGroup.add(post);
    }
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 0.08), fenceMat);
    backRail.position.set(0, 0.65, -2.25);
    myHomeGroup.add(backRail);

    const hFound = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 3.8), this.pool.getToonMaterial(0x9c7a5b));
    hFound.position.y = 0.15;
    const hWalls = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 3.3), this.pool.getToonMaterial(0xfff8e7));
    hWalls.position.y = 1.48;
    hWalls.castShadow = true;
    const hRoofMat = new THREE.MeshStandardMaterial({ map: this.pool.getRoofTileTexture(0xe76f51), roughness: 0.65 });
    const hRoofF = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.18, 2.4), hRoofMat);
    hRoofF.position.set(0, 3.3, 0.85);
    hRoofF.rotation.x = 0.52;
    const hRoofB = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.18, 2.4), hRoofMat);
    hRoofB.position.set(0, 3.3, -0.85);
    hRoofB.rotation.x = -0.52;

    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.68, 0.18), this.pool.getToonMaterial(0x58b87c));
    hDoor.position.set(0, 1.02, 1.68);
    const hDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), this.pool.getToonMaterial(0xf7c844));
    hDoorKnob.position.set(0.32, 0.95, 1.8);

    const hSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.05, 0.18),
      new THREE.MeshBasicMaterial({ map: this.pool.createSignboardTexture('🏡 自己屋企 (正門入口)', '由南方正門出入・東側私家花園', '#2a9d8f') })
    );
    hSign.position.set(0, 3.08, 1.9);

    const homeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.18, 24),
      this.pool.getBasicMaterial(0x58b87c)
    );
    homeRing.material.side = THREE.DoubleSide;
    homeRing.rotation.x = -Math.PI / 2;
    homeRing.position.set(0, 0.07, 2.45);

    myHomeGroup.add(hFound, hWalls, hRoofF, hRoofB, hDoor, hDoorKnob, hSign, homeRing);
    myHomeGroup.userData = { isMyHome: true };
    myHomeGroup.traverse((c) => { if (c.isMesh) c.userData.isMyHome = true; });
    outdoorGroup.add(myHomeGroup);
    this.interactables.push(myHomeGroup);
  }

  #buildGachaMachine(outdoorGroup) {
    const gGroup = new THREE.Group();
    gGroup.position.set(GACHA_MACHINE_POS.x, 0, GACHA_MACHINE_POS.z);

    const basePlat = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.14, 22), this.pool.getToonMaterial(0xffe8a3));
    basePlat.position.y = 0.07;
    basePlat.receiveShadow = true;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.34, 24),
      new THREE.MeshBasicMaterial({ color: 0xff70a6, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;

    const cabinet = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 1.12, 20), this.pool.getToonMaterial(0xff5964));
    cabinet.position.y = 0.68;
    cabinet.castShadow = true;

    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 22), this.pool.getToonMaterial(0xffd166));
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 1.24;

    // Front dial & chute facing road (-x / +z)
    const frontGroup = new THREE.Group();
    frontGroup.rotation.y = -0.55;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.12), this.pool.getToonMaterial(0xfffdf7));
    plate.position.set(0, 0.72, 0.64);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), this.pool.getToonMaterial(0xd8e2ec));
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 0.84, 0.71);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.14), this.pool.getToonMaterial(0x231912));
    chute.position.set(0, 0.53, 0.69);
    frontGroup.add(plate, dial, chute);

    // Translucent glass dome + colorful capsule balls inside
    const glassDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 18, 14),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.34,
        roughness: 0.1,
        metalness: 0.1
      })
    );
    glassDome.position.y = 1.65;

    const capColors = [0xff6b9d, 0xffbe0b, 0x3ea6ec, 0x52b788, 0x9b5de5, 0xf77f00, 0xef476f];
    const capOffsets = [
      [-0.26, 1.48, 0.2], [0.24, 1.46, 0.18], [0, 1.45, -0.26],
      [-0.22, 1.72, -0.15], [0.25, 1.74, -0.12], [0, 1.62, 0.25], [0.02, 1.86, 0.05]
    ];
    capOffsets.forEach((op, idx) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), this.pool.getToonMaterial(capColors[idx]));
      cap.position.set(op[0], op[1], op[2]);
      gGroup.add(cap);
    });

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.18, 14), this.pool.getToonMaterial(0xff5964));
    topCap.position.y = 2.26;

    this.gachaStarTopperMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      this.pool.getToonMaterial(0xffd166)
    );
    this.gachaStarTopperMesh.position.y = 2.55;

    gGroup.add(basePlat, ring, cabinet, trimRing, frontGroup, glassDome, topCap, this.gachaStarTopperMesh);
    gGroup.userData = { isGachaMachine: true };
    gGroup.traverse((c) => {
      if (c.isMesh) c.userData.isGachaMachine = true;
    });
    outdoorGroup.add(gGroup);
    this.interactables.push(gGroup);
  }

  #buildTreesAndDecorations(outdoorGroup, outdoorLv, gardenStages) {
    const treeCoords = [
      { x: -6.8, z: 10.0, fruit: 0xe63946 },
      { x: 6.8, z: 4.2, fruit: 0xe63946 },
      { x: 20.5, z: 9.8, fruit: 0xf77f00 },
      { x: 15.5, z: 16.2, fruit: 0xf77f00 },
      { x: -20.5, z: 9.5, fruit: 0xe63946 },
      { x: -19.5, z: -8.5, fruit: 0xf77f00 },
      { x: -6.8, z: -8.5, fruit: 0xe63946 },
      { x: -7.8, z: -20.5, fruit: 0xe63946 },
      { x: 20.5, z: -9.5, fruit: 0xe63946 },
      { x: 20.5, z: -16.8, fruit: 0xf77f00 },
      { x: 7.8, z: -22.5, fruit: 0xe63946 },
      { x: -16.5, z: 22.5, fruit: 0xf77f00 }
    ];

    treeCoords.forEach((tc, idx) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(tc.x, 0, tc.z);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 1.65, 8), this.pool.getToonMaterial(0x8d5b34));
      trunk.position.y = 0.8;
      trunk.castShadow = true;
      tGroup.add(trunk);

      const leafMat1 = this.pool.getToonMaterial(0x5ec244);
      const leafMat2 = this.pool.getToonMaterial(0x70d455);
      const cBottomL = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), leafMat1);
      cBottomL.position.set(-0.52, 1.85, 0.15);
      cBottomL.castShadow = true;
      const cBottomR = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), leafMat1);
      cBottomR.position.set(0.52, 1.85, 0.15);
      cBottomR.castShadow = true;
      const cMid = new THREE.Mesh(new THREE.SphereGeometry(1.22, 16, 12), leafMat2);
      cMid.position.set(0, 2.25, 0);
      cMid.castShadow = true;
      const cTop = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 10), leafMat2);
      cTop.position.set(0, 2.95, 0);
      cTop.castShadow = true;
      tGroup.add(cBottomL, cBottomR, cMid, cTop);

      const fMat = this.pool.getToonMaterial(tc.fruit, 0.35);
      const treeFruits = [];
      const fruitHomePositions = [[-0.55, 1.95, 0.98], [0.55, 2.0, 0.96], [0, 2.45, 1.08]];
      const fruitDropPositions = [[-0.85, 0.22, 1.15], [0.85, 0.22, 1.15], [0, 0.22, 1.45]];
      fruitHomePositions.forEach((fp, fIdx) => {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), fMat);
        fruit.position.set(fp[0], fp[1], fp[2]);
        fruit.castShadow = true;
        fruit.userData = {
          homePos: new THREE.Vector3(fp[0], fp[1], fp[2]),
          dropPos: new THREE.Vector3(fruitDropPositions[fIdx][0], fruitDropPositions[fIdx][1], fruitDropPositions[fIdx][2])
        };
        tGroup.add(fruit);
        treeFruits.push(fruit);
      });

      tGroup.userData = {
        isFruitTree: true,
        treeIndex: idx,
        fruitName: tc.fruit === 0xe63946 ? '紅蘋果 (Fresh Apple)' : '香甜柑橘 (Sweet Orange)',
        fruitIcon: tc.fruit === 0xe63946 ? '🍎' : '🍊',
        fruitState: 'on_tree',
        respawnAt: 0,
        treeFruits
      };
      tGroup.traverse((c) => {
        if (c.isMesh) {
          c.userData.isFruitTree = true;
          c.userData.treeGroupRef = tGroup;
        }
      });
      if (idx === 1) this.treeToShakeMesh = tGroup;
      this.allFruitTrees.push(tGroup);
      outdoorGroup.add(tGroup);
      this.interactables.push(tGroup);
    });

    // Street Lamps (with emissive material for Dusk/Night glow!)
    [[-3.6, 19.0], [3.6, 19.0], [-3.6, 10.5], [3.6, 10.5], [-3.6, 2.0], [3.6, 2.0], [-3.6, -8.5], [3.6, -8.5], [-3.6, -15.5], [3.6, -15.5]].forEach((lp) => {
      const lamp = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.2, 8), this.pool.getToonMaterial(0x9c6234));
      post.position.y = 1.1;
      post.castShadow = true;
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.38, 4), this.pool.getToonMaterial(0xb57642));
      shade.position.y = 2.3;
      shade.rotation.y = Math.PI / 4;
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xffe89e,
        emissive: 0xffb74d,
        emissiveIntensity: 0.25,
        roughness: 0.3
      });
      this.lampBulbMaterials.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), bulbMat);
      bulb.position.y = 2.1;
      lamp.add(post, shade, bulb);
      lamp.position.set(lp[0], 0, lp[1]);
      outdoorGroup.add(lamp);
    });

    // Tulips
    const tulipColors = [0xff6b9d, 0xfffdf7, 0xffbe0b, 0xe63946];
    const tulipCoords = [
      [-6.2, 18.5], [-18.5, 16.5], [-18.0, 4.0], [-6.5, 1.2], [-6.2, -11.5], [-18.2, -13.5],
      [-5.8, -18.5], [6.2, -18.5], [18.5, -18.0], [6.5, -12.5], [18.2, -7.2], [6.5, 1.5],
      [18.2, 5.5], [6.5, 13.5], [18.5, 14.5], [-8.5, 20.5], [-14.0, 19.5], [-12.0, 26.0],
      [-6.5, 27.5], [5.2, 19.2], [-17.5, -1.0], [17.5, 0.8], [-10.0, -21.5], [10.5, -21.5]
    ];
    tulipCoords.forEach((tc, t) => {
      const tulip = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 6), this.pool.getToonMaterial(0x40916c));
      stem.position.y = 0.16;
      const bud = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.22, 8), this.pool.getToonMaterial(tulipColors[t % tulipColors.length]));
      bud.position.y = 0.34;
      tulip.add(stem, bud);
      tulip.position.set(tc[0], 0, tc[1]);
      outdoorGroup.add(tulip);
    });

    // Expandable Garden Plots (Lv.1-5 -> 6 to 18 plots)
    const activePlotCount = getActivePlotCount(outdoorLv);
    const totalRows = Math.ceil(activePlotCount / 3);
    const gardenDepth = totalRows * 2.3 + 2.4;

    const gardenLawn = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.06, gardenDepth), this.pool.getToonMaterial(0x80d862));
    gardenLawn.position.set(10.6, 0.03, 20.6 + gardenDepth / 2);
    gardenLawn.receiveShadow = true;
    outdoorGroup.add(gardenLawn);

    const gFenceMat = this.pool.getToonMaterial(0xfffdf7);
    for (let gz = 21.0; gz <= 20.4 + gardenDepth; gz += 1.05) {
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.75, 0.18), gFenceMat);
      postR.position.set(15.6, 0.38, gz);
      outdoorGroup.add(postR);
    }

    for (let i = 0; i < activePlotCount; i++) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const plotGroup = new THREE.Group();
      plotGroup.position.set(7.95 + col * 2.65, 0.04, 22.0 + row * 2.25);

      const border = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.34), this.pool.getToonMaterial(0xa86e3e));
      border.position.y = 0.06;
      border.userData = { plotIndex: i };
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.2, 1.18), this.pool.getToonMaterial(0x5c3a21));
      bed.position.y = 0.08;
      bed.receiveShadow = true;
      bed.userData = { plotIndex: i };
      const plantHolder = new THREE.Group();
      plantHolder.position.y = 0.16;
      plotGroup.add(border, bed, plantHolder);
      plotGroup.userData = { plotIndex: i, plantHolder };
      this.gardenPlotMeshes.push(plotGroup);
      outdoorGroup.add(plotGroup);
      this.interactables.push(plotGroup);
    }
    this.refreshGardenPlots(outdoorLv, gardenStages);

    // Garden Landmarks Lv.1..5
    const wellGroup = new THREE.Group();
    const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.65, 14), this.pool.getToonMaterial(0x9aa2b0));
    wellBase.position.y = 0.32;
    const wellWater = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.68, 14), this.pool.getToonMaterial(0x48cae4));
    wellWater.position.y = 0.33;
    const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.55, 4), this.pool.getToonMaterial(0x8c5832));
    wellRoof.position.y = 1.35;
    wellRoof.rotation.y = Math.PI / 4;
    wellGroup.add(wellBase, wellWater, wellRoof);
    wellGroup.position.set(17.8, 0, 22.2);
    outdoorGroup.add(wellGroup);

    if (outdoorLv >= 2) {
      const campGroup = new THREE.Group();
      for (let r = 0; r < 8; r++) {
        const st = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), this.pool.getToonMaterial(0x8d99ae));
        const a = (r / 8) * Math.PI * 2;
        st.position.set(Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45);
        campGroup.add(st);
      }
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.35, 0.78, 8),
        new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff5400, emissiveIntensity: 0.75 })
      );
      flame.position.y = 0.4;
      const bench1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.4, 10), this.pool.getToonMaterial(0x8c5832));
      bench1.rotation.z = Math.PI / 2;
      bench1.position.set(0, 0.18, 1.05);
      campGroup.add(flame, bench1);
      campGroup.position.set(18.5, 0, 26.2);
      outdoorGroup.add(campGroup);
    }

    if (outdoorLv >= 3) {
      const sakuraGroup = new THREE.Group();
      const sTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.8, 10), this.pool.getToonMaterial(0x6e472b));
      sTrunk.position.y = 0.9;
      const sMat = this.pool.getToonMaterial(0xffafcc);
      [[0, 2.2, 0, 1.25], [-0.6, 1.85, 0.2, 0.95], [0.6, 1.85, 0.2, 0.95]].forEach((sp) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(sp[3], 14, 12), sMat);
        c.position.set(sp[0], sp[1], sp[2]);
        sakuraGroup.add(c);
      });
      sakuraGroup.position.set(18.8, 0, 30.5);
      outdoorGroup.add(sakuraGroup);

      const millGroup = new THREE.Group();
      const mTower = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 3.2, 10), this.pool.getToonMaterial(0xe76f51));
      mTower.position.y = 1.6;
      const mRoof = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.8, 10), this.pool.getToonMaterial(0x594433));
      mRoof.position.y = 3.5;
      this.windmillBladesMesh = new THREE.Group();
      this.windmillBladesMesh.position.set(0, 2.6, 0.85);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.3, 0.06), this.pool.getToonMaterial(0xfffdf2));
        blade.rotation.z = (b * Math.PI) / 2;
        this.windmillBladesMesh.add(blade);
      }
      millGroup.add(mTower, mRoof, this.windmillBladesMesh);
      millGroup.position.set(-12.8, 0, 23.8);
      outdoorGroup.add(millGroup);
    }

    if (outdoorLv >= 4) {
      const onsenGroup = new THREE.Group();
      const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.85, 0.35, 18), this.pool.getToonMaterial(0x7c8594));
      poolRim.position.y = 0.18;
      const hotWater = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.45, 0.38, 18),
        new THREE.MeshStandardMaterial({ color: 0x72efdd, emissive: 0x48cae4, emissiveIntensity: 0.25, roughness: 0.15 })
      );
      hotWater.position.y = 0.19;
      const toriiMat = this.pool.getToonMaterial(0xd62828);
      const tColL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.1, 8), toriiMat);
      tColL.position.set(-0.9, 1.05, -1.7);
      const tColR = tColL.clone();
      tColR.position.x = 0.9;
      const tBeam = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 0.22), toriiMat);
      tBeam.position.set(0, 2.0, -1.7);
      onsenGroup.add(poolRim, hotWater, tColL, tColR, tBeam);
      onsenGroup.position.set(18.8, 0, 35.2);
      outdoorGroup.add(onsenGroup);
    }

    if (outdoorLv >= 5) {
      const gazeboGroup = new THREE.Group();
      const gBase = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.25, 8), this.pool.getToonMaterial(0xfffdf7));
      gBase.position.y = 0.12;
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8), this.pool.getToonMaterial(0xffffff));
        col.position.set(Math.cos(a) * 1.65, 1.2, Math.sin(a) * 1.65);
        gazeboGroup.add(col);
      }
      const gDome = new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.15, 8), this.pool.getToonMaterial(0xf29544));
      gDome.position.y = 2.85;
      gazeboGroup.add(gBase, gDome);
      gazeboGroup.position.set(-12.5, 0, 29.5);
      outdoorGroup.add(gazeboGroup);
    }
  }

  refreshGardenPlots(outdoorLv, gardenStages = []) {
    const activePlotCount = getActivePlotCount(outdoorLv);
    for (let idx = 0; idx < activePlotCount; idx++) {
      const plotGroup = this.gardenPlotMeshes[idx];
      if (!plotGroup) continue;
      const stage = gardenStages[idx] ?? 0;
      const hex = GARDEN_COLORS[idx % GARDEN_COLORS.length];
      const holder = plotGroup.userData.plantHolder;
      this.pool.disposeHierarchy(holder);

      for (let s = -1; s <= 1; s++) {
        if (stage === 0) {
          const seed = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), this.pool.getToonMaterial(0xd4a373));
          seed.position.set(s * 0.35, 0.04, 0);
          seed.userData = { plotIndex: idx };
          holder.add(seed);
        } else {
          const h = 0.22 + stage * 0.16;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 8), this.pool.getToonMaterial(0x40916c));
          stem.position.set(s * 0.36, h / 2, 0);
          stem.userData = { plotIndex: idx };
          holder.add(stem);
          if (stage >= 2) {
            const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(stage === 3 ? 0.24 : 0.15, 0), this.pool.getToonMaterial(hex));
            blossom.position.set(s * 0.36, h + 0.1, 0);
            blossom.userData = { plotIndex: idx };
            holder.add(blossom);
          }
        }
      }
    }
  }

  #buildButterflies(outdoorGroup) {
    const bugPalettes = [
      { p: 0xff9f1c, s: 0xffe14d },
      { p: 0x00b4d8, s: 0x90e0ef },
      { p: 0xff70a6, s: 0xffcad4 },
      { p: 0xffbe0b, s: 0xfdf0d5 },
      { p: 0x52b788, s: 0xb7e4c7 },
      { p: 0xf72585, s: 0xb5179e }
    ];
    const bugCenters = [
      { x: 5.8, z: 10.5 }, { x: -5.2, z: 10.5 }, { x: 5.8, z: -6.8 },
      { x: -5.6, z: -8.8 }, { x: 10.5, z: 24.5 }, { x: 0, z: -14.5 }
    ];

    for (let b = 0; b < 6; b++) {
      const bugGroup = new THREE.Group();
      const pal = bugPalettes[b % bugPalettes.length];
      const wingTex = this.pool.getButterflyWingTexture(pal.p, pal.s);
      const wingMat = new THREE.MeshBasicMaterial({
        map: wingTex,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide
      });

      const wingPivotL = new THREE.Group();
      const wingPlaneL = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), wingMat);
      wingPlaneL.rotation.x = -Math.PI / 2;
      wingPlaneL.scale.x = -1;
      wingPlaneL.position.x = -0.32;
      wingPivotL.add(wingPlaneL);

      const wingPivotR = new THREE.Group();
      const wingPlaneR = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), wingMat);
      wingPlaneR.rotation.x = -Math.PI / 2;
      wingPlaneR.position.x = 0.32;
      wingPivotR.add(wingPlaneR);

      const darkMat = this.pool.getToonMaterial(0x1f1a17);
      const thorax = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.34, 6), darkMat);
      thorax.rotation.x = Math.PI / 2;
      const headBall = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), darkMat);
      headBall.position.z = 0.18;
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4), darkMat);
      antL.position.set(-0.04, 0.06, 0.24);
      antL.rotation.set(0.5, 0, 0.4);
      const antR = antL.clone();
      antR.position.x = 0.04;
      antR.rotation.z = -0.4;

      const hitBox = new THREE.Mesh(new THREE.SphereGeometry(0.95, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hitBox.userData = { isBug: true, bugIndex: b };

      bugGroup.add(wingPivotL, wingPivotR, thorax, headBall, antL, antR, hitBox);
      bugGroup.userData = {
        isBug: true,
        bugIndex: b,
        wingL: wingPivotL,
        wingR: wingPivotR,
        cx: bugCenters[b].x,
        cz: bugCenters[b].z,
        angleOffset: b * 1.35,
        radius: 1.55,
        speed: 0.95 + (b % 3) * 0.2,
        respawnAt: 0
      };

      this.flyingBugMeshes.push(bugGroup);
      outdoorGroup.add(bugGroup);
      this.interactables.push(bugGroup);
    }
  }

  setStreetLampIntensity(emissiveIntensity) {
    this.lampBulbMaterials.forEach((mat) => {
      mat.emissiveIntensity = emissiveIntensity;
    });
  }
}
