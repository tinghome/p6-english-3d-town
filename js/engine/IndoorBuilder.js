const THREE = window.THREE;

export const ROOM_CENTER_X = -65;

export function getIndoorDimensions(indoorLv = 1) {
  const widths = [0, 13.6, 16.4, 19.2, 22.0, 25.0];
  const depths = [0, 11.2, 13.2, 15.2, 17.2, 19.2];
  return {
    w: widths[indoorLv] || 13.6,
    d: depths[indoorLv] || 11.2
  };
}

export class IndoorBuilder {
  constructor(pool) {
    this.pool = pool;
    this.roomArchitectureGroup = null;
    this.indoorFloorMesh = null;
    this.indoorLampLight = null;
    this.furnitureMeshes = {};
    this.exitDoorGroup = null;
    this.interactables = [];
  }

  buildRoomArchitecture(roomGroup, indoorLv = 1) {
    if (this.roomArchitectureGroup) {
      this.pool.disposeHierarchy(this.roomArchitectureGroup);
      roomGroup.remove(this.roomArchitectureGroup);
    }
    this.roomArchitectureGroup = new THREE.Group();
    roomGroup.add(this.roomArchitectureGroup);

    const dims = getIndoorDimensions(indoorLv);
    const roomW = dims.w;
    const roomD = dims.d;
    const halfW = roomW / 2;
    const halfD = roomD / 2;
    const islandRad = Math.max(halfW, halfD) + 2.8;

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(islandRad, islandRad + 0.5, 0.55, 36),
      this.pool.getToonMaterial(0x7bc678)
    );
    island.position.y = -0.58;
    island.receiveShadow = true;
    this.roomArchitectureGroup.add(island);

    const floorColors = [0, 0xdba168, 0xe0a96d, 0xd99b66, 0xe3b078, 0xe8b882];
    this.indoorFloorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(roomW, 0.36, roomD),
      this.pool.getToonMaterial(floorColors[indoorLv] || 0xdba168)
    );
    this.indoorFloorMesh.position.y = -0.18;
    this.indoorFloorMesh.receiveShadow = true;
    this.roomArchitectureGroup.add(this.indoorFloorMesh);

    const plankMat = this.pool.getToonMaterial(0xc2834b);
    for (let z = -Math.floor(halfD) + 1; z <= Math.floor(halfD) - 1; z++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.3, 0.02, 0.05), plankMat);
      line.position.set(0, 0.01, z);
      this.roomArchitectureGroup.add(line);
    }

    const wallHeight = indoorLv >= 3 ? 5.6 : 4.4;
    const wallMat = this.pool.getToonMaterial(0xfff8e8);
    const trimMat = this.pool.getToonMaterial(0x8c5832);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, wallHeight, 0.34), wallMat);
    backWall.position.set(0, wallHeight / 2, -halfD + 0.17);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.42, 0.38), trimMat);
    backTrim.position.set(0, 0.21, -halfD + 0.18);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.34, wallHeight, roomD), wallMat);
    leftWall.position.set(-halfW + 0.17, wallHeight / 2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, roomD - 0.2), trimMat);
    leftTrim.position.set(-halfW + 0.18, 0.21, 0);
    this.roomArchitectureGroup.add(backWall, backTrim, leftWall, leftTrim);

    [-2.4, 2.6].forEach((wx) => {
      const winG = new THREE.Group();
      winG.position.set(wx, 2.35, -halfD + 0.36);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.65, 0.12), trimMat);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.4, 0.14), this.pool.getBasicMaterial(0xa8e6f7));
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.16), trimMat);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.16), trimMat);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 0.28), trimMat);
      sill.position.y = -0.82;
      winG.add(frame, glass, barV, barH, sill);
      this.roomArchitectureGroup.add(winG);
    });

    // Exit Door
    const exitZ = halfD - 0.45;
    const exitGroup = new THREE.Group();
    exitGroup.position.set(0, 0, exitZ);
    const exitMatMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.25), this.pool.getToonMaterial(0x58b87c));
    exitMatMesh.position.set(0, 0.03, -0.35);
    const exitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.98, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe14d, side: THREE.DoubleSide })
    );
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.set(0, 0.07, -0.35);
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.8, 0.32), trimMat);
    pillarL.position.set(-1.1, 0.9, 0);
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.1;
    const doorSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.6, 0.16),
      new THREE.MeshBasicMaterial({ map: this.pool.createSignboardTexture('🚪 屋企大門 (出門)', '行過去或點擊返回小鎮大街', '#2a9d8f') })
    );
    doorSign.position.set(0, 2.0, 0);
    exitGroup.add(exitMatMesh, exitRing, pillarL, pillarR, doorSign);
    exitGroup.userData = { isIndoorExitDoor: true };
    exitGroup.traverse((c) => { if (c.isMesh) c.userData.isIndoorExitDoor = true; });
    this.exitDoorGroup = exitGroup;
    this.roomArchitectureGroup.add(exitGroup);

    if (indoorLv >= 2) {
      const pianoGroup = new THREE.Group();
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.55), this.pool.getToonMaterial(0xfffdf9));
      pBody.position.y = 0.78;
      pBody.castShadow = true;
      const pKeys = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 0.28), this.pool.getToonMaterial(0x1f1a17));
      pKeys.position.set(0, 0.82, 0.72);
      const pLid = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 1.35), this.pool.getToonMaterial(0xf7f2e4));
      pLid.position.set(0, 1.25, -0.05);
      pLid.rotation.x = 0.42;
      [[-0.7, 0.55], [0.7, 0.55], [0, -0.6]].forEach((lp) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.72, 8), this.pool.getToonMaterial(0xfffdf9));
        leg.position.set(lp[0], 0.36, lp[1]);
        pianoGroup.add(leg);
      });
      const pBench = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.42), this.pool.getToonMaterial(0xe88d4a));
      pBench.position.set(0, 0.22, 1.25);
      pianoGroup.add(pBody, pKeys, pLid, pBench);
      pianoGroup.position.set(halfW - 2.1, 0, -halfD + 2.2);
      this.roomArchitectureGroup.add(pianoGroup);

      const aquaGroup = new THREE.Group();
      const aCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.68, 2.2), trimMat);
      aCabinet.position.y = 0.34;
      const aGlass = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.15, 2.1),
        new THREE.MeshStandardMaterial({ color: 0x48cae4, transparent: true, opacity: 0.75, roughness: 0.1 })
      );
      aGlass.position.y = 1.25;
      const coral1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), this.pool.getToonMaterial(0xff70a6));
      coral1.position.set(0, 0.9, -0.45);
      const coral2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), this.pool.getToonMaterial(0xffbe0b));
      coral2.position.set(0.1, 0.95, 0.45);
      aquaGroup.add(aCabinet, aGlass, coral1, coral2);
      aquaGroup.position.set(-halfW + 1.4, 0, halfD - 2.4);
      this.roomArchitectureGroup.add(aquaGroup);
    }

    if (indoorLv >= 3) {
      const loftFloor = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.5, 0.26, 3.0), this.pool.getToonMaterial(0xc4824a));
      loftFloor.position.set(0, 3.05, -halfD + 1.65);
      loftFloor.castShadow = true;
      this.roomArchitectureGroup.add(loftFloor);

      const railBar = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.6, 0.1, 0.1), trimMat);
      railBar.position.set(0, 3.75, -halfD + 3.05);
      this.roomArchitectureGroup.add(railBar);
      for (let rx = -halfW + 1.2; rx <= halfW - 1.2; rx += 1.0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 6), trimMat);
        post.position.set(rx, 3.4, -halfD + 3.05);
        this.roomArchitectureGroup.add(post);
      }
      for (let st = 0; st < 7; st++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 0.45), this.pool.getToonMaterial(0xb07c4f));
        step.position.set(-halfW + 1.05, 0.25 + st * 0.42, -0.1 - st * 0.45);
        this.roomArchitectureGroup.add(step);
      }

      const vetGroup = new THREE.Group();
      const vTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 1.15), this.pool.getToonMaterial(0xffffff));
      vTable.position.y = 0.42;
      const vPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.95), this.pool.getToonMaterial(0x52b788));
      vPad.position.y = 0.88;
      const vCross = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.08), this.pool.getToonMaterial(0xe63946));
      vCross.position.set(0, 0.48, 0.58);
      vetGroup.add(vTable, vPad, vCross);
      vetGroup.position.set(halfW - 2.0, 0, halfD - 2.3);
      this.roomArchitectureGroup.add(vetGroup);
    }

    if (indoorLv >= 4) {
      const fountGroup = new THREE.Group();
      const fPool = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.48, 0.42, 20), this.pool.getToonMaterial(0xfffdf7));
      fPool.position.y = 0.21;
      const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.45, 20), this.pool.getToonMaterial(0x48cae4, 0.15));
      fWater.position.y = 0.23;
      const fBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.45, 0.35, 16), this.pool.getToonMaterial(0x52b788));
      fBowl.position.y = 0.95;
      const fTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), this.pool.getToonMaterial(0x72efdd));
      fTop.position.y = 1.38;
      fountGroup.add(fPool, fWater, fBowl, fTop);
      fountGroup.position.set(-1.6, 0, 2.5);
      this.roomArchitectureGroup.add(fountGroup);
    }

    if (indoorLv >= 5) {
      const fireGroup = new THREE.Group();
      const chimneyBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 1.1), this.pool.getToonMaterial(0xb5483a));
      chimneyBody.position.y = 1.8;
      const hearthHole = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.5), this.pool.getToonMaterial(0x231912));
      hearthHole.position.set(0, 0.65, 0.38);
      const fireGlow = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.75, 8),
        new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff5400, emissiveIntensity: 0.85 })
      );
      fireGlow.position.set(0, 0.45, 0.45);
      const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.22, 1.3), trimMat);
      mantel.position.set(0, 1.65, 0.08);
      fireGroup.add(chimneyBody, hearthHole, fireGlow, mantel);
      fireGroup.position.set(0, 0, -halfD + 0.75);
      this.roomArchitectureGroup.add(fireGroup);
    }

    this.#refreshInteractables();
  }

  buildAllFurniture(roomGroup) {
    Object.values(this.furnitureMeshes).forEach((g) => {
      this.pool.disposeHierarchy(g);
      if (g.parent) g.parent.remove(g);
    });
    this.furnitureMeshes = {};

    const woodMat = this.pool.getToonMaterial(0x8c5832);
    const darkWood = this.pool.getToonMaterial(0x6e472b);

    // 1. Rug
    const rugGroup = new THREE.Group();
    const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.04, 30), this.pool.getToonMaterial(0x52b788));
    const rugMid = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.05, 30), this.pool.getToonMaterial(0x95d5b2));
    const rugCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 26), this.pool.getToonMaterial(0xfff8e7));
    rugOuter.receiveShadow = true; rugMid.receiveShadow = true; rugCenter.receiveShadow = true;
    rugGroup.add(rugOuter, rugMid, rugCenter);
    rugGroup.position.set(0.4, 0.02, 0.4);
    this.#registerFurniture(roomGroup, 'rug', rugGroup);

    // 2. Plant
    const plantGroup = new THREE.Group();
    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.34, 0.72, 14), this.pool.getToonMaterial(0xd97b48));
    potBody.position.y = 0.36;
    potBody.castShadow = true;
    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.52, 0.14, 14), this.pool.getToonMaterial(0xe68a56));
    potRim.position.y = 0.68;
    const potSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12), this.pool.getToonMaterial(0x4a321f));
    potSoil.position.y = 0.71;
    plantGroup.add(potBody, potRim, potSoil);
    const leafMat = this.pool.getToonMaterial(0x2d936c);
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.65, 6), leafMat);
      stem.position.set(Math.cos(angle) * 0.18, 0.95, Math.sin(angle) * 0.18);
      stem.rotation.z = Math.cos(angle) * 0.35;
      stem.rotation.x = Math.sin(angle) * 0.35;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), leafMat);
      leaf.scale.set(1.35, 0.22, 0.85);
      leaf.position.set(Math.cos(angle) * 0.42, 1.15 + (i % 2) * 0.24, Math.sin(angle) * 0.42);
      leaf.rotation.y = -angle;
      leaf.rotation.z = 0.38;
      leaf.castShadow = true;
      plantGroup.add(stem, leaf);
    }
    plantGroup.position.set(4.8, 0, -3.9);
    this.#registerFurniture(roomGroup, 'plant', plantGroup);

    // 3. Sofa
    const sofaGroup = new THREE.Group();
    const sofaMat = this.pool.getToonMaterial(0xf7d070);
    const cushionMat = this.pool.getToonMaterial(0xffe599);
    [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach((lp) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.22, 6), woodMat);
      leg.position.set(lp[0], 0.11, lp[1]);
      sofaGroup.add(leg);
    });
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.38, 1.15), sofaMat);
    sBase.position.y = 0.34;
    sBase.castShadow = true;
    const seatL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.95), cushionMat);
    seatL.position.set(-0.56, 0.56, 0.06);
    const seatR = seatL.clone();
    seatR.position.x = 0.56;
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.36), sofaMat);
    sBack.position.set(0, 0.85, -0.42);
    sBack.castShadow = true;
    const sArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.18, 12), cushionMat);
    sArmL.rotation.x = Math.PI / 2;
    sArmL.position.set(-1.25, 0.68, 0.02);
    const sArmR = sArmL.clone();
    sArmR.position.x = 1.25;
    const pil1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.18), this.pool.getToonMaterial(0xe85d75));
    pil1.position.set(-0.82, 0.82, -0.12);
    pil1.rotation.z = 0.22;
    const pil2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.18), this.pool.getToonMaterial(0x52b788));
    pil2.position.set(0.82, 0.82, -0.12);
    pil2.rotation.z = -0.18;
    sofaGroup.add(sBase, seatL, seatR, sBack, sArmL, sArmR, pil1, pil2);
    sofaGroup.position.set(0.8, 0, -3.8);
    this.#registerFurniture(roomGroup, 'sofa', sofaGroup);

    // 4. Bookshelf
    const shelfGroup = new THREE.Group();
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.45, 2.0), darkWood);
    backBoard.position.set(-0.32, 1.22, 0);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.45, 0.12), woodMat);
    sideL.position.set(0, 1.22, -0.96);
    const sideR = sideL.clone();
    sideR.position.z = 0.96;
    shelfGroup.add(backBoard, sideL, sideR);
    for (let s = 0; s < 4; s++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 1.92), woodMat);
      plank.position.set(0, 0.15 + s * 0.72, 0);
      shelfGroup.add(plank);
    }
    const bookCols = [0xe63946, 0x52b788, 0x3ea6ec, 0xf7c844, 0x9b5de5];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 5; b++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.48 + (b % 2) * 0.08, 0.24),
          this.pool.getToonMaterial(bookCols[(row + b) % bookCols.length])
        );
        bk.position.set(0.08, 0.46 + row * 0.72, -0.65 + b * 0.32);
        shelfGroup.add(bk);
      }
    }
    shelfGroup.position.set(-5.4, 0, -1.6);
    this.#registerFurniture(roomGroup, 'bookshelf', shelfGroup);

    // 5. Table
    const tableGroup = new THREE.Group();
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 22), this.pool.getToonMaterial(0xc4824a));
    tTop.position.y = 0.58;
    tTop.castShadow = true;
    tableGroup.add(tTop);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.56, 8), woodMat);
      leg.position.set(Math.cos(a) * 0.75, 0.28, Math.sin(a) * 0.75);
      tableGroup.add(leg);
    }
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 16), this.pool.getToonMaterial(0xe6ccb2));
    tray.position.y = 0.66;
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), this.pool.getToonMaterial(0x40916c));
    teapot.scale.set(1.1, 0.85, 1.1);
    teapot.position.set(-0.12, 0.82, 0);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 10), this.pool.getToonMaterial(0x2d6a4f));
    lid.position.set(-0.12, 0.98, 0);
    [[0.25, 0.18], [0.22, -0.2], [-0.28, 0.24]].forEach((cp) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.16, 10), this.pool.getToonMaterial(0xfffdf7));
      cup.position.set(cp[0], 0.75, cp[1]);
      tableGroup.add(cup);
    });
    tableGroup.add(tray, teapot, lid);
    tableGroup.position.set(0.8, 0, -0.8);
    this.#registerFurniture(roomGroup, 'table', tableGroup);

    // 6. Lamp
    const lampGroup = new THREE.Group();
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 16), this.pool.getToonMaterial(0xd4a373));
    lBase.position.y = 0.06;
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.25, 10), woodMat);
    lPole.position.y = 1.15;
    const lShade = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      new THREE.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xffaa33, emissiveIntensity: 0.55, side: THREE.DoubleSide })
    );
    lShade.position.y = 2.05;
    lShade.castShadow = true;
    this.indoorLampLight = new THREE.PointLight(0xffb74d, 0.9, 14);
    this.indoorLampLight.position.set(0, 1.9, 0);
    lampGroup.add(lBase, lPole, lShade, this.indoorLampLight);
    lampGroup.userData.shadeMesh = lShade;
    lampGroup.position.set(-4.8, 0, -3.9);
    this.#registerFurniture(roomGroup, 'lamp', lampGroup);

    // 7. Bed
    const bedGroup = new THREE.Group();
    const bFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.34, 2.75), this.pool.getToonMaterial(0xa86e3e));
    bFrame.position.y = 0.22;
    bFrame.castShadow = true;
    const bHead = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.25, 0.22), woodMat);
    bHead.position.set(0, 0.72, -1.28);
    const bFoot = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.2), woodMat);
    bFoot.position.set(0, 0.42, 1.3);
    const bMattress = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.32, 2.48), this.pool.getToonMaterial(0xfffdf7));
    bMattress.position.set(0, 0.48, 0);
    const bBlanket = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.34, 1.68), this.pool.getToonMaterial(0x52b788));
    bBlanket.position.set(0, 0.5, 0.38);
    const bPilL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.48), this.pool.getToonMaterial(0xffe599));
    bPilL.position.set(-0.46, 0.68, -0.82);
    const bPilR = bPilL.clone();
    bPilR.position.x = 0.46;
    bedGroup.add(bFrame, bHead, bFoot, bMattress, bBlanket, bPilL, bPilR);
    bedGroup.position.set(-4.4, 0, 2.2);
    this.#registerFurniture(roomGroup, 'bed', bedGroup);

    // 8. Gramophone
    const gramGroup = new THREE.Group();
    const gCab = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.95, 0.88), darkWood);
    gCab.position.y = 0.48;
    gCab.castShadow = true;
    const gPlatter = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16), this.pool.getToonMaterial(0x1f1a17));
    gPlatter.position.y = 0.98;
    const gLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), this.pool.getToonMaterial(0xe63946));
    gLabel.position.y = 0.99;
    const brassMat = this.pool.getToonMaterial(0xf5b841, 0.25, 0.55);
    const gNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.55, 10), brassMat);
    gNeck.position.set(0, 1.25, -0.18);
    gNeck.rotation.x = 0.35;
    const gHorn = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.85, 16, 1, true), brassMat);
    gHorn.position.set(0, 1.62, 0.18);
    gHorn.rotation.x = Math.PI / 2.6;
    gramGroup.userData.disc = gLabel;
    gramGroup.add(gCab, gPlatter, gLabel, gNeck, gHorn);
    gramGroup.position.set(4.8, 0, -0.8);
    this.#registerFurniture(roomGroup, 'gramophone', gramGroup);

    // 9. Cat Tree
    const catTreeGroup = new THREE.Group();
    const ctBase = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.35), this.pool.getToonMaterial(0xead6b8));
    ctBase.position.y = 0.08;
    const ctCondo = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.68, 14), this.pool.getToonMaterial(0xe76f51));
    ctCondo.position.set(0.25, 0.42, 0.2);
    const ctPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.65, 10), this.pool.getToonMaterial(0xc89d66));
    ctPost1.position.set(-0.32, 0.88, -0.22);
    const ctMidPlat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.85), this.pool.getToonMaterial(0xf4a261));
    ctMidPlat.position.set(0.22, 0.98, -0.15);
    const ctTopBed = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.18, 16), this.pool.getToonMaterial(0xffe599));
    ctTopBed.position.set(-0.32, 1.72, -0.22);
    const kitty = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), this.pool.getToonMaterial(0xffffff));
    kitty.scale.set(1.2, 0.75, 1.0);
    kitty.position.set(-0.32, 1.9, -0.22);
    catTreeGroup.userData.kitty = kitty;
    catTreeGroup.add(ctBase, ctCondo, ctPost1, ctMidPlat, ctTopBed, kitty);
    catTreeGroup.position.set(4.5, 0, 2.4);
    this.#registerFurniture(roomGroup, 'cattree', catTreeGroup);

    // 10. Trophy
    const trophyGroup = new THREE.Group();
    const tPed = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.28, 14), darkWood);
    tPed.position.y = 0.14;
    const goldMat = this.pool.getToonMaterial(0xffd700, 0.2, 0.65);
    const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.14, 0.62, 16), goldMat);
    tCup.position.y = 0.58;
    const tStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 0),
      new THREE.MeshStandardMaterial({ color: 0xffe84d, emissive: 0xffaa00, emissiveIntensity: 0.45 })
    );
    tStar.position.y = 1.15;
    trophyGroup.userData.star = tStar;
    trophyGroup.add(tPed, tCup, tStar);
    trophyGroup.position.set(3.0, 0, -3.8);
    this.#registerFurniture(roomGroup, 'trophy', trophyGroup);

    this.#refreshInteractables();
  }

  #registerFurniture(roomGroup, id, group) {
    group.userData = {
      ...group.userData,
      furnitureId: id,
      baseY: group.position.y,
      defaultX: group.position.x,
      defaultZ: group.position.z
    };
    group.traverse((child) => {
      if (child.isMesh) child.userData.furnitureId = id;
    });
    this.furnitureMeshes[id] = group;
    roomGroup.add(group);
  }

  applyFurnitureLayout(furnitureStateMap = {}, indoorLv = 1) {
    const dims = getIndoorDimensions(indoorLv);
    const boundX = (dims.w / 2) - 0.9;
    const boundZ = (dims.d / 2) - 0.9;

    Object.entries(this.furnitureMeshes).forEach(([id, mesh]) => {
      const st = furnitureStateMap[id];
      if (!st) return;
      mesh.visible = Boolean(st.unlocked && st.placed !== false);
      const rawX = typeof st.x === 'number' ? st.x : mesh.userData.defaultX;
      const rawZ = typeof st.z === 'number' ? st.z : mesh.userData.defaultZ;
      mesh.position.x = Math.max(-boundX, Math.min(boundX, rawX));
      mesh.position.z = Math.max(-boundZ, Math.min(boundZ, rawZ));
      mesh.rotation.y = typeof st.rotY === 'number' ? st.rotY : 0;
    });
    this.#refreshInteractables();
  }

  #refreshInteractables() {
    this.interactables = [];
    if (this.indoorFloorMesh) this.interactables.push(this.indoorFloorMesh);
    if (this.exitDoorGroup) this.interactables.push(this.exitDoorGroup);
    Object.values(this.furnitureMeshes).forEach((m) => {
      if (m && m.visible) this.interactables.push(m);
    });
  }
}
