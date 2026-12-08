const THREE = window.THREE;

/**
 * Shared Three.js geometry/material/texture pool and safe disposal helper.
 * Pooled resources are marked with `userData.pooled = true` so rebuilds never destroy cached GPU textures.
 */
export class ResourcePool {
  constructor() {
    this.stdMaterials = new Map();
    this.basicMaterials = new Map();
    this.textures = new Map();
  }

  getToonMaterial(hexColor, roughness = 0.8, metalness = 0.04) {
    const key = `std_${hexColor}_${roughness}_${metalness}`;
    if (!this.stdMaterials.has(key)) {
      const mat = new THREE.MeshStandardMaterial({
        color: hexColor,
        roughness,
        metalness
      });
      mat.userData.pooled = true;
      this.stdMaterials.set(key, mat);
    }
    return this.stdMaterials.get(key);
  }

  getBasicMaterial(hexColor) {
    const key = `basic_${hexColor}`;
    if (!this.basicMaterials.has(key)) {
      const mat = new THREE.MeshBasicMaterial({ color: hexColor });
      mat.userData.pooled = true;
      this.basicMaterials.set(key, mat);
    }
    return this.basicMaterials.get(key);
  }

  getGrassTexture() {
    if (this.textures.has('grass')) return this.textures.get('grass');
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#6ec850';
    ctx.fillRect(0, 0, 256, 256);

    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const isAlt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = isAlt ? '#7ed45e' : '#61ba44';
        ctx.beginPath();
        ctx.moveTo(x + step * 0.5, y + 4);
        ctx.lineTo(x + step - 4, y + step - 4);
        ctx.lineTo(x + 4, y + step - 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(26, 26);
    tex.userData = { pooled: true };
    this.textures.set('grass', tex);
    return tex;
  }

  getStoneRoadTexture() {
    if (this.textures.has('stoneRoad')) return this.textures.get('stoneRoad');
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ede7da';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#dcd3c0';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 16);
    tex.userData = { pooled: true };
    this.textures.set('stoneRoad', tex);
    return tex;
  }

  getRoofTileTexture(baseHex) {
    const key = `roof_${baseHex}`;
    if (this.textures.has(key)) return this.textures.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 128; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.userData = { pooled: true };
    this.textures.set(key, tex);
    return tex;
  }

  getAwningTexture(colorHex) {
    const key = `awning_${colorHex}`;
    if (this.textures.has(key)) return this.textures.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const stripeW = 32;
    for (let x = 0; x < 256; x += stripeW) {
      ctx.fillStyle = (x / stripeW) % 2 === 0 ? colorHex : '#fffdf9';
      ctx.fillRect(x, 0, stripeW, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.userData = { pooled: true };
    this.textures.set(key, tex);
    return tex;
  }

  getButterflyWingTexture(primaryHex, secondaryHex) {
    const key = `wing_${primaryHex}_${secondaryHex}`;
    if (this.textures.has(key)) return this.textures.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const c1 = '#' + primaryHex.toString(16).padStart(6, '0');
    const c2 = '#' + secondaryHex.toString(16).padStart(6, '0');

    ctx.save();
    const grad = ctx.createRadialGradient(40, 128, 10, 140, 128, 180);
    grad.addColorStop(0, c2);
    grad.addColorStop(0.65, c1);
    grad.addColorStop(1, '#1e1b18');

    ctx.beginPath();
    ctx.moveTo(12, 130);
    ctx.bezierCurveTo(30, 18, 195, 8, 238, 65);
    ctx.bezierCurveTo(248, 105, 190, 142, 12, 135);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1f1a17';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, 132);
    ctx.bezierCurveTo(155, 130, 215, 165, 190, 215);
    ctx.lineTo(172, 248);
    ctx.lineTo(148, 222);
    ctx.bezierCurveTo(95, 240, 25, 205, 12, 132);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#1f1a17';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(25, 20, 18, 0.55)';
    ctx.lineWidth = 3;
    [[15, 128, 210, 55], [15, 128, 215, 95], [15, 132, 175, 175], [15, 132, 135, 210]].forEach((v) => {
      ctx.beginPath();
      ctx.moveTo(v[0], v[1]);
      ctx.lineTo(v[2], v[3]);
      ctx.stroke();
    });

    ctx.fillStyle = '#fffdf7';
    [[218, 58, 7], [222, 82, 6], [208, 104, 6], [185, 172, 6], [170, 195, 6], [148, 212, 5]].forEach((sp) => {
      ctx.beginPath();
      ctx.arc(sp[0], sp[1], sp[2], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.userData = { pooled: true };
    this.textures.set(key, tex);
    return tex;
  }

  /**
   * Creates a non-pooled dynamic signboard texture so pack switches can dispose old textures safely.
   */
  createSignboardTexture(titleText, subText, bgColorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#5c3d24';
    ctx.fillRect(0, 0, 512, 160);

    ctx.fillStyle = bgColorHex;
    ctx.fillRect(10, 10, 492, 140);

    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 124);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px "PingFang HK", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText || '', 256, 60, 456);

    ctx.fillStyle = '#fff5cc';
    ctx.font = 'bold 25px "PingFang HK", "Microsoft JhengHei", sans-serif';
    ctx.fillText(subText || '', 256, 114, 456);

    const tex = new THREE.CanvasTexture(canvas);
    tex.userData = { pooled: false };
    return tex;
  }

  disposeHierarchy(group) {
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      this.disposeHierarchy(child);
      if (child.geometry && (!child.geometry.userData || !child.geometry.userData.pooled)) {
        try {
          child.geometry.dispose();
        } catch (e) {}
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.map && (!m.map.userData || !m.map.userData.pooled)) {
            try {
              m.map.dispose();
            } catch (e) {}
          }
          if (!m.userData || !m.userData.pooled) {
            try {
              m.dispose();
            } catch (e) {}
          }
        });
      }
    }
  }
}
