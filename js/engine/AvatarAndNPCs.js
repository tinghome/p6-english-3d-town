const THREE = window.THREE;

export const VILLAGER_SLOTS = [
  {
    slot: 'deer',
    name: '小鹿斑比 (Fauna)',
    species: 'deer',
    icon: '🦌',
    color: 0xd99b66,
    shirt: 0xe85d75,
    hat: 'beret_white',
    patrolCenter: { x: 0, z: 9.5 },
    patrolRx: 1.6,
    patrolRz: 3.2,
    speed: 0.65
  },
  {
    slot: 'squirrel',
    name: '松鼠潤潤 (Marshal)',
    species: 'squirrel',
    icon: '🐿️',
    color: 0xfffdf7,
    shirt: 0x419d78,
    hat: 'beret_green',
    patrolCenter: { x: 0, z: -10.5 },
    patrolRx: 1.7,
    patrolRz: 3.0,
    speed: 0.75
  }
];

const OUTFIT_PALETTES = [
  { dress: 0x3ea6ec, bow: 0xff6b9d },
  { dress: 0xff70a6, bow: 0xffe14d },
  { dress: 0x52b788, bow: 0xff8fa3 },
  { dress: 0x9b5de5, bow: 0x90e0ef }
];

export function buildAnimalNPCMesh(pool, bodyHex, hatType, shirtHex = 0x3ea6ec, species = 'bear') {
  const g = new THREE.Group();
  const bodyMat = pool.getToonMaterial(bodyHex);
  const pinkMat = pool.getToonMaterial(0xff9aa2);
  const whiteMat = pool.getToonMaterial(0xfffdf9);
  const darkMat = pool.getToonMaterial(0x231912);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.72, 16), pool.getToonMaterial(shirtHex));
  torso.position.y = 0.52;
  torso.castShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.24), whiteMat);
  apron.position.set(0, 0.49, 0.26);

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 10), bodyMat);
  armL.position.set(-0.44, 0.58, 0.05);
  armL.rotation.z = 0.35;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 10), bodyMat);
  armR.position.set(0.44, 0.58, 0.05);
  armR.rotation.z = -0.35;

  const legL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), pool.getToonMaterial(0x594433));
  legL.position.set(-0.16, 0.14, 0);
  const legR = legL.clone();
  legR.position.x = 0.16;

  g.add(torso, apron, armL, armR, legL, legR);
  g.userData.armL = armL;
  g.userData.armR = armR;
  g.userData.legL = legL;
  g.userData.legR = legR;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 16), bodyMat);
  head.scale.set(1.12, 0.96, 1.04);
  head.position.y = 1.18;
  head.castShadow = true;
  g.add(head);

  const catchLightMat = pool.getBasicMaterial(0xffffff);
  [-0.19, 0.19].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), darkMat);
    eye.position.set(ex, 1.2, 0.45);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), catchLightMat);
    shine.position.set(ex + 0.02, 1.23, 0.5);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), pinkMat);
    blush.scale.set(1.3, 0.65, 0.4);
    blush.position.set(ex * 1.75, 1.1, 0.42);
    g.add(eye, shine, blush);
  });

  if (species === 'rabbit') {
    [-0.22, 0.22].forEach((rx, idx) => {
      const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 10), bodyMat);
      earOuter.scale.set(1.0, 1.0, 0.55);
      earOuter.position.set(rx, 1.82, -0.02);
      earOuter.rotation.z = idx === 0 ? 0.12 : -0.12;
      const earInner = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.52, 8), pinkMat);
      earInner.scale.set(1.0, 1.0, 0.3);
      earInner.position.set(rx, 1.8, 0.04);
      earInner.rotation.z = earOuter.rotation.z;
      g.add(earOuter, earInner);
    });
    const puffTail = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), whiteMat);
    puffTail.position.set(0, 0.38, -0.42);
    const rNose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), pinkMat);
    rNose.position.set(0, 1.13, 0.52);
    g.add(puffTail, rNose);
  } else if (species === 'cat') {
    [-0.32, 0.32].forEach((cx, idx) => {
      const cEar = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.38, 4), bodyMat);
      cEar.position.set(cx, 1.65, 0);
      cEar.rotation.y = Math.PI / 4;
      cEar.rotation.z = idx === 0 ? 0.28 : -0.28;
      const cInner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), pinkMat);
      cInner.position.set(cx, 1.63, 0.05);
      cInner.rotation.y = Math.PI / 4;
      cInner.rotation.z = cEar.rotation.z;
      g.add(cEar, cInner);
    });
    [-1, 1].forEach((side) => {
      [-0.06, 0, 0.06].forEach((wy) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), darkMat);
        w.rotation.z = Math.PI / 2 + wy * side;
        w.position.set(side * 0.42, 1.12 + wy, 0.38);
        g.add(w);
      });
    });
    const cTail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.75, 8), bodyMat);
    cTail.position.set(0, 0.48, -0.48);
    cTail.rotation.x = -0.65;
    const cNose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.08, 3), pinkMat);
    cNose.rotation.x = Math.PI / 2;
    cNose.position.set(0, 1.13, 0.52);
    g.add(cTail, cNose);
  } else if (species === 'squirrel') {
    [-0.32, 0.32].forEach((sx) => {
      const sEar = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 8), bodyMat);
      sEar.position.set(sx, 1.62, 0);
      g.add(sEar);
    });
    const tailBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.65, 12), bodyMat);
    tailBase.position.set(0, 0.55, -0.48);
    tailBase.rotation.x = -0.5;
    const tailCurl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), bodyMat);
    tailCurl.position.set(0, 0.98, -0.68);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.04), whiteMat);
    tooth.position.set(0, 1.04, 0.51);
    const sNose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), pool.getToonMaterial(0xe63946));
    sNose.position.set(0, 1.13, 0.52);
    g.add(tailBase, tailCurl, tooth, sNose);
  } else if (species === 'owl') {
    [-0.35, 0.35].forEach((ox, idx) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 8), bodyMat);
      tuft.position.set(ox, 1.58, 0.08);
      tuft.rotation.z = idx === 0 ? 0.45 : -0.45;
      g.add(tuft);
    });
    const goldMat = pool.getToonMaterial(0xf5b841);
    [-0.19, 0.19].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 16), goldMat);
      rim.position.set(gx, 1.2, 0.48);
      g.add(rim);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), goldMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.12, 0.56);
    const capBoard = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.82), darkMat);
    capBoard.position.set(0, 1.72, 0);
    g.add(beak, capBoard);
  } else if (species === 'dog') {
    const earDropMat = pool.getToonMaterial(0xb07c4f);
    [-0.52, 0.52].forEach((dx, idx) => {
      const dEar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.26), earDropMat);
      dEar.position.set(dx, 1.18, 0.04);
      dEar.rotation.z = idx === 0 ? 0.18 : -0.18;
      g.add(dEar);
    });
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), whiteMat);
    snout.scale.set(1.2, 0.85, 0.9);
    snout.position.set(0, 1.08, 0.46);
    const dNose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), darkMat);
    dNose.position.set(0, 1.13, 0.58);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 6, 16, Math.PI), pool.getToonMaterial(0x1f1a17));
    band.position.set(0, 1.22, 0);
    g.add(snout, dNose, band);
  } else if (species === 'deer') {
    const antlerMat = pool.getToonMaterial(0x7a4928);
    [-0.22, 0.22].forEach((ax, idx) => {
      const mainStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.38, 8), antlerMat);
      mainStalk.position.set(ax, 1.72, -0.02);
      mainStalk.rotation.z = idx === 0 ? 0.2 : -0.2;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.18, 6), antlerMat);
      branch.position.set(ax * 1.35, 1.76, -0.02);
      branch.rotation.z = idx === 0 ? 0.8 : -0.8;
      const dEar = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 8), bodyMat);
      dEar.position.set(ax * 2.1, 1.48, 0);
      dEar.rotation.z = idx === 0 ? 1.1 : -1.1;
      g.add(mainStalk, branch, dEar);
    });
    [[-0.12, 1.42, 0.42], [0.12, 1.42, 0.42], [0, 1.48, 0.38]].forEach((sp) => {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), whiteMat);
      spot.position.set(sp[0], sp[1], sp[2]);
      g.add(spot);
    });
    const fNose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), darkMat);
    fNose.position.set(0, 1.12, 0.52);
    g.add(fNose);
  } else if (species === 'fox') {
    [-0.34, 0.34].forEach((fx, idx) => {
      const fEar = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 8), bodyMat);
      fEar.position.set(fx, 1.65, 0);
      fEar.rotation.z = idx === 0 ? 0.22 : -0.22;
      g.add(fEar);
    });
    const fSnout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 10), whiteMat);
    fSnout.rotation.x = Math.PI / 2;
    fSnout.position.set(0, 1.1, 0.52);
    const fNose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), darkMat);
    fNose.position.set(0, 1.11, 0.66);
    const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 10), bodyMat);
    fTail.position.set(0, 0.45, -0.52);
    fTail.rotation.x = -0.8;
    g.add(fSnout, fNose, fTail);
  } else {
    [-0.36, 0.36].forEach((bx) => {
      const bEar = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), bodyMat);
      bEar.position.set(bx, 1.56, 0);
      g.add(bEar);
    });
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), whiteMat);
    snout.scale.set(1.2, 0.85, 0.85);
    snout.position.set(0, 1.09, 0.45);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), darkMat);
    nose.position.set(0, 1.13, 0.56);
    g.add(snout, nose);
  }

  if (hatType === 'chef') {
    const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.25, 12), whiteMat);
    hatBase.position.set(0, 1.72, 0);
    const hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), whiteMat);
    hatPuff.scale.set(1.0, 0.75, 1.0);
    hatPuff.position.set(0, 1.9, 0);
    g.add(hatBase, hatPuff);
  } else if (hatType === 'beret_green') {
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.14, 12), pool.getToonMaterial(0x2a9d8f));
    beret.position.set(0, 1.66, 0);
    g.add(beret);
  } else if (hatType === 'doctor') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), whiteMat);
    cap.position.set(0, 1.66, 0.05);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), pool.getToonMaterial(0xe63946));
    cross.position.set(0, 1.66, 0.34);
    g.add(cap, cross);
  }

  return g;
}

export function buildPlayerAvatarMesh(pool, outfitIndex = 0) {
  const playerAvatarMesh = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf7d038, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.7, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;

  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 3), ringMat);
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.07, 0.82);
  playerAvatarMesh.add(ring, arrow);

  const shoeMat = pool.getToonMaterial(0xf7c844);
  const sockMat = pool.getToonMaterial(0xfffdf9);
  const legL = new THREE.Group();
  const sL = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), shoeMat);
  sL.scale.set(1.0, 0.8, 1.3);
  sL.position.set(0, 0.11, 0.04);
  const kL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 8), sockMat);
  kL.position.set(0, 0.22, 0);
  legL.add(sL, kL);
  legL.position.set(-0.17, 0, 0);

  const legR = legL.clone();
  legR.position.set(0.17, 0, 0);
  playerAvatarMesh.add(legL, legR);
  playerAvatarMesh.userData.legL = legL;
  playerAvatarMesh.userData.legR = legR;

  const pal = OUTFIT_PALETTES[outfitIndex % OUTFIT_PALETTES.length];
  const dressMat = pool.getToonMaterial(pal.dress);
  const bowMat = pool.getToonMaterial(pal.bow);
  const skinMat = pool.getToonMaterial(0xffe6d5);

  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.56, 18), dressMat);
  skirt.position.y = 0.45;
  skirt.castShadow = true;
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.42, 16), dressMat);
  bodice.position.y = 0.65;
  bodice.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.08, 16), sockMat);
  collar.position.y = 0.84;

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.24), shoeMat);
  backpack.position.set(0, 0.6, -0.28);
  backpack.castShadow = true;

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.4, 10), skinMat);
  armL.position.set(-0.4, 0.62, 0.04);
  armL.rotation.z = 0.38;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.4, 10), skinMat);
  armR.position.set(0.4, 0.62, 0.08);
  armR.rotation.z = -0.32;
  playerAvatarMesh.add(skirt, bodice, collar, backpack, armL, armR);
  playerAvatarMesh.userData.armL = armL;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.51, 22, 18), skinMat);
  head.scale.set(1.12, 0.98, 1.04);
  head.position.y = 1.24;
  head.castShadow = true;
  [-0.52, 0.52].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), skinMat);
    ear.position.set(ex, 1.2, 0);
    playerAvatarMesh.add(ear);
  });
  playerAvatarMesh.add(head);

  const hairMat = pool.getToonMaterial(0xc86d28);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.scale.set(1.13, 1.0, 1.06);
  hairCap.position.y = 1.27;
  hairCap.rotation.x = -0.14;

  [-0.22, 0, 0.22].forEach((bx, idx) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), hairMat);
    bang.scale.set(1.0, 1.1, 0.55);
    bang.position.set(bx, 1.48 - Math.abs(bx) * 0.1, 0.46 - Math.abs(bx) * 0.12);
    bang.rotation.z = idx === 0 ? 0.25 : (idx === 2 ? -0.25 : 0);
    playerAvatarMesh.add(bang);
  });

  [-0.48, 0.48].forEach((sx) => {
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.38, 8), hairMat);
    lock.position.set(sx, 1.15, 0.26);
    lock.rotation.x = 0.2;
    playerAvatarMesh.add(lock);
  });

  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), hairMat);
  hairBun.position.set(0, 1.82, -0.06);
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bowMat);
  bowCenter.position.set(0, 1.68, 0.22);
  const bowWingL = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.24, 10), bowMat);
  bowWingL.rotation.z = -Math.PI / 2;
  bowWingL.scale.set(1, 1, 0.5);
  bowWingL.position.set(-0.14, 1.69, 0.21);
  const bowWingR = bowWingL.clone();
  bowWingR.rotation.z = Math.PI / 2;
  bowWingR.position.x = 0.14;
  playerAvatarMesh.add(hairCap, hairBun, bowCenter, bowWingL, bowWingR);

  const eyeMat = pool.getToonMaterial(0x1f1610);
  const whiteLightMat = pool.getBasicMaterial(0xffffff);
  const blushMat = pool.getToonMaterial(0xff8fa3);
  [-0.2, 0.2].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), eyeMat);
    eye.scale.set(0.95, 1.15, 0.6);
    eye.position.set(ex, 1.21, 0.49);
    const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), whiteLightMat);
    catch1.position.set(ex + 0.025, 1.25, 0.535);
    const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), whiteLightMat);
    catch2.position.set(ex - 0.022, 1.17, 0.53);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), blushMat);
    blush.scale.set(1.35, 0.65, 0.35);
    blush.position.set(ex * 1.65, 1.11, 0.45);
    playerAvatarMesh.add(eye, catch1, catch2, blush);
  });

  const pNose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), pool.getToonMaterial(0xf4a261));
  pNose.position.set(0, 1.15, 0.55);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12, Math.PI), pool.getToonMaterial(0xd62828));
  smile.rotation.x = Math.PI;
  smile.position.set(0, 1.09, 0.53);
  playerAvatarMesh.add(pNose, smile);

  const playerToolMesh = new THREE.Group();
  playerToolMesh.position.set(0.42, 0.72, 0.25);
  playerAvatarMesh.add(playerToolMesh);
  playerAvatarMesh.userData.toolMesh = playerToolMesh;

  return playerAvatarMesh;
}

export function rebuildEquippedToolMesh(pool, toolMesh, currentTool) {
  if (!toolMesh) return;
  pool.disposeHierarchy(toolMesh);

  const woodMat = pool.getToonMaterial(0xc4824a);
  const darkWoodMat = pool.getToonMaterial(0x7a4928);
  const silverMetalMat = pool.getToonMaterial(0xd8e2ec, 0.25, 0.65);
  const darkIronMat = pool.getToonMaterial(0x4a5568, 0.35, 0.5);
  const redAccentMat = pool.getToonMaterial(0xe63946);

  if (currentTool === 'net') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.05, 8), woodMat);
    pole.position.set(0, 0.35, 0.2);
    pole.rotation.x = Math.PI / 5;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 18), silverMetalMat);
    hoop.position.set(0, 0.82, 0.52);
    const netBag = new THREE.Mesh(
      new THREE.ConeGeometry(0.27, 0.52, 12, 3, true),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, wireframe: true, side: THREE.DoubleSide })
    );
    netBag.rotation.x = -Math.PI / 2;
    netBag.position.set(0, 0.82, 0.28);
    toolMesh.add(pole, hoop, netBag);
  } else if (currentTool === 'rod') {
    const rodPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 1.45, 8), darkWoodMat);
    rodPole.position.set(0, 0.52, 0.32);
    rodPole.rotation.x = Math.PI / 4.2;
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10), silverMetalMat);
    reel.rotation.z = Math.PI / 2;
    reel.position.set(0.06, 0.2, 0.12);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 6), pool.getBasicMaterial(0xffffff));
    line.position.set(0, 0.72, 0.82);
    const bobberTop = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), redAccentMat);
    bobberTop.position.set(0, 0.42, 0.82);
    const bobberBot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), pool.getToonMaterial(0xffffff));
    bobberBot.position.set(0, 0.36, 0.82);
    toolMesh.add(rodPole, reel, line, bobberTop, bobberBot);
  } else if (currentTool === 'water') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.42, 14), pool.getToonMaterial(0x3ea6ec));
    tank.position.set(0, 0.22, 0.32);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 14), pool.getToonMaterial(0x266a94));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.42, 0.32);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 14), pool.getToonMaterial(0x266a94));
    handle.rotation.y = Math.PI / 2;
    handle.position.set(0, 0.42, 0.22);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.065, 0.42, 8), pool.getToonMaterial(0x3ea6ec));
    spout.position.set(0, 0.34, 0.62);
    spout.rotation.x = Math.PI / 3;
    const sprinkler = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.08, 10), pool.getToonMaterial(0xfffdf2));
    sprinkler.position.set(0, 0.46, 0.8);
    sprinkler.rotation.x = Math.PI / 3;
    toolMesh.add(tank, rim, handle, spout, sprinkler);
  } else if (currentTool === 'shovel') {
    const shaftGroup = new THREE.Group();
    shaftGroup.position.set(0, 0.35, 0.25);
    shaftGroup.rotation.x = Math.PI / 4.5;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.85, 8), woodMat);
    const dGripArch = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 12, Math.PI), redAccentMat);
    dGripArch.position.set(0, -0.42, 0);
    dGripArch.rotation.z = Math.PI;
    const dGripBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.22, 8), redAccentMat);
    dGripBar.rotation.z = Math.PI / 2;
    dGripBar.position.set(0, -0.42, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.14, 8), darkIronMat);
    collar.position.set(0, 0.42, 0);
    const bladeMain = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.045), silverMetalMat);
    bladeMain.position.set(0, 0.62, 0.02);
    const bladeShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.07), darkIronMat);
    bladeShoulder.position.set(0, 0.45, 0.02);
    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 4), silverMetalMat);
    bladeTip.scale.set(1.0, 1.0, 0.22);
    bladeTip.rotation.y = Math.PI / 4;
    bladeTip.position.set(0, 0.9, 0.02);
    shaftGroup.add(shaft, dGripArch, dGripBar, collar, bladeMain, bladeShoulder, bladeTip);
    toolMesh.add(shaftGroup);
  } else if (currentTool === 'axe') {
    const axeGroup = new THREE.Group();
    axeGroup.position.set(0, 0.38, 0.25);
    axeGroup.rotation.x = Math.PI / 5;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.95, 8), woodMat);
    handle.scale.set(0.85, 1.0, 1.2);
    const gripWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.28, 8), redAccentMat);
    gripWrap.position.set(0, -0.28, 0);
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.22), darkIronMat);
    socket.position.set(0, 0.34, 0.02);
    const bladeWedge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.32, 4), silverMetalMat);
    bladeWedge.rotation.z = Math.PI / 2;
    bladeWedge.rotation.x = Math.PI / 4;
    bladeWedge.scale.set(1.3, 1.0, 0.38);
    bladeWedge.position.set(0, 0.34, 0.22);
    const cuttingEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14, 1, false, -Math.PI / 3, (Math.PI * 2) / 3), silverMetalMat);
    cuttingEdge.rotation.z = Math.PI / 2;
    cuttingEdge.position.set(0, 0.34, 0.24);
    const backPoll = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), darkIronMat);
    backPoll.position.set(0, 0.34, -0.12);
    axeGroup.add(handle, gripWrap, socket, bladeWedge, cuttingEdge, backPoll);
    toolMesh.add(axeGroup);
  }
}

export function buildStrollingVillagers(pool, outdoorGroup) {
  const meshes = [];
  VILLAGER_SLOTS.forEach((vData, idx) => {
    const npcMesh = buildAnimalNPCMesh(pool, vData.color, vData.hat, vData.shirt, vData.species);
    npcMesh.position.set(vData.patrolCenter.x, 0, vData.patrolCenter.z);
    npcMesh.userData = {
      ...npcMesh.userData,
      isStrollingVillager: true,
      villagerSlot: vData.slot,
      vData,
      angle: idx * Math.PI
    };
    npcMesh.traverse((c) => {
      if (c.isMesh) {
        c.userData.isStrollingVillager = true;
        c.userData.villagerSlot = vData.slot;
      }
    });
    meshes.push(npcMesh);
    outdoorGroup.add(npcMesh);
  });
  return meshes;
}

const PET_PALETTES = {
  shiba: { body: 0xe09f3e, accent: 0xfff8e7, collar: 0xe63946 },
  calico: { body: 0xf4a261, accent: 0xffffff, collar: 0x3ea6ec },
  bunny: { body: 0xfffdf9, accent: 0xffafcc, collar: 0xff70a6 },
  hamster: { body: 0xf6bd60, accent: 0xfffdf7, collar: 0x52b788 },
  panda: { body: 0xfffdf9, accent: 0x231912, collar: 0x2a9d8f },
  starlight_deer: { body: 0xffe5ec, accent: 0xffd166, collar: 0x9b5de5 }
};

export function buildPetCompanionMesh(pool, petId = 'shiba', petLevel = 1) {
  const pal = PET_PALETTES[petId] || PET_PALETTES.shiba;
  const g = new THREE.Group();

  const bodyMat = pool.getToonMaterial(pal.body);
  const accentMat = pool.getToonMaterial(pal.accent);
  const collarMat = pool.getToonMaterial(pal.collar);
  const darkMat = pool.getToonMaterial(0x231912);
  const pinkMat = pool.getToonMaterial(0xff9aa2);
  const goldMat = pool.getToonMaterial(0xffd166);
  const whiteLightMat = pool.getBasicMaterial(0xffffff);

  // Subtle floor ring
  const shadowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.36, 20),
    new THREE.MeshBasicMaterial({ color: pal.collar, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  shadowRing.rotation.x = -Math.PI / 2;
  shadowRing.position.y = 0.04;
  g.add(shadowRing);

  // Chubby quadruped body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bodyMat);
  body.scale.set(0.95, 0.85, 1.25);
  body.position.set(0, 0.28, 0);
  body.castShadow = true;
  g.add(body);

  // Tummy / chest accent
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), accentMat);
  chest.scale.set(0.9, 0.85, 0.7);
  chest.position.set(0, 0.26, 0.16);
  g.add(chest);

  // 4 Paws
  const pawMat = petId === 'panda' ? darkMat : accentMat;
  const makePaw = (px, pz) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), pawMat);
    paw.scale.set(1, 0.85, 1.15);
    paw.position.set(px, 0.1, pz);
    g.add(paw);
    return paw;
  };
  const legFL = makePaw(-0.14, 0.16);
  const legFR = makePaw(0.14, 0.16);
  const legBL = makePaw(-0.14, -0.16);
  const legBR = makePaw(0.14, -0.16);

  // Collar + Golden Bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2 - 0.35;
  collar.position.set(0, 0.39, 0.14);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), goldMat);
  bell.position.set(0, 0.35, 0.31);
  g.add(collar, bell);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.54, 0.19);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), bodyMat);
  head.scale.set(1.12, 0.96, 1.02);
  head.castShadow = true;
  headGroup.add(head);

  // Glossy Eyes, Catchlights & Blush
  [-0.105, 0.105].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), darkMat);
    eye.position.set(ex, 0.03, 0.23);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), whiteLightMat);
    shine.position.set(ex + 0.012, 0.048, 0.265);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), pinkMat);
    blush.scale.set(1.3, 0.65, 0.4);
    blush.position.set(ex * 1.65, -0.04, 0.21);
    headGroup.add(eye, shine, blush);
  });

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 8, 8),
    petId === 'bunny' ? pinkMat : darkMat
  );
  nose.position.set(0, -0.025, 0.27);
  headGroup.add(nose);

  // Species-specific silhouette & tail
  let tailMesh = null;
  if (petId === 'shiba') {
    [-0.18, 0.18].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 6), bodyMat);
      ear.position.set(ex, 0.24, 0);
      ear.rotation.z = i === 0 ? 0.25 : -0.25;
      headGroup.add(ear);
    });
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), accentMat);
    muzzle.scale.set(1.2, 0.85, 0.85);
    muzzle.position.set(0, -0.055, 0.21);
    headGroup.add(muzzle);

    tailMesh = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.038, 8, 12), bodyMat);
    tailMesh.position.set(0, 0.41, -0.28);
    tailMesh.rotation.y = Math.PI / 2;
    g.add(tailMesh);
  } else if (petId === 'calico') {
    [-0.18, 0.18].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), i === 0 ? bodyMat : darkMat);
      ear.position.set(ex, 0.24, 0);
      ear.rotation.y = Math.PI / 4;
      ear.rotation.z = i === 0 ? 0.26 : -0.26;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), pinkMat);
      inner.position.set(ex, 0.23, 0.03);
      inner.rotation.y = Math.PI / 4;
      inner.rotation.z = ear.rotation.z;
      headGroup.add(ear, inner);
    });
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), darkMat);
    spot.scale.set(1.0, 0.5, 1.0);
    spot.position.set(-0.08, 0.37, -0.08);
    g.add(spot);

    tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.38, 8), bodyMat);
    tailMesh.position.set(0, 0.42, -0.32);
    tailMesh.rotation.x = -0.55;
    g.add(tailMesh);
  } else if (petId === 'bunny') {
    [-0.22, 0.22].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.34, 10), bodyMat);
      ear.scale.set(1, 1, 0.55);
      ear.position.set(ex, 0.08, -0.02);
      ear.rotation.z = i === 0 ? 0.42 : -0.42;
      const earTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), pinkMat);
      earTip.position.set(ex * 1.18, -0.06, -0.02);
      headGroup.add(ear, earTip);
    });
    tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), accentMat);
    tailMesh.position.set(0, 0.26, -0.3);
    g.add(tailMesh);
  } else if (petId === 'hamster') {
    [-0.19, 0.19].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), bodyMat);
      ear.position.set(ex, 0.2, -0.02);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), accentMat);
      cheek.position.set(ex * 0.95, -0.06, 0.14);
      headGroup.add(ear, cheek);
    });
    const seed = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 6), darkMat);
    seed.position.set(0, 0.22, 0.28);
    seed.rotation.x = Math.PI / 3;
    g.add(seed);

    tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), accentMat);
    tailMesh.position.set(0, 0.24, -0.29);
    g.add(tailMesh);
  } else if (petId === 'panda') {
    [-0.19, 0.19].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), darkMat);
      ear.position.set(ex, 0.22, -0.02);
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), darkMat);
      patch.scale.set(1.05, 0.9, 0.45);
      patch.position.set(ex * 0.62, 0.03, 0.2);
      headGroup.add(ear, patch);
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 12), darkMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.28, 0.08);
    g.add(band);

    tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), darkMat);
    tailMesh.position.set(0, 0.25, -0.29);
    g.add(tailMesh);
  } else {
    // starlight_deer (SSR)
    const glowAntlerMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffbe0b,
      emissiveIntensity: 0.55,
      roughness: 0.25
    });
    [-0.13, 0.13].forEach((ax, i) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.24, 8), glowAntlerMat);
      stalk.position.set(ax, 0.3, -0.02);
      stalk.rotation.z = i === 0 ? 0.22 : -0.22;
      const tipStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), glowAntlerMat);
      tipStar.position.set(ax * 1.25, 0.42, -0.02);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), bodyMat);
      ear.position.set(ax * 1.8, 0.16, 0);
      ear.rotation.z = i === 0 ? 1.0 : -1.0;
      headGroup.add(stalk, tipStar, ear);
    });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), glowAntlerMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 0.44, -0.02);
    headGroup.add(halo);

    [[-0.08, 0.42, -0.08], [0.08, 0.42, -0.06], [0, 0.43, -0.14]].forEach((sp) => {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), whiteLightMat);
      spot.position.set(sp[0], sp[1], sp[2]);
      g.add(spot);
    });

    tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), goldMat);
    tailMesh.position.set(0, 0.32, -0.29);
    g.add(tailMesh);
  }

  // Lv.3+ Companion Golden Star Charm
  if (petLevel >= 3) {
    const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), goldMat);
    crownStar.position.set(0, petId === 'starlight_deer' ? 0.56 : 0.37, 0.02);
    headGroup.add(crownStar);
  }

  g.add(headGroup);
  g.userData = {
    isPetCompanion: true,
    petId,
    legFL,
    legFR,
    legBL,
    legBR,
    tailMesh,
    headGroup
  };
  g.traverse((c) => {
    if (c.isMesh) c.userData.isPetCompanion = true;
  });
  return g;
}
