export class PackLoader {
  constructor(manifestUrl = './data/packs/manifest.json') {
    this.manifestUrl = manifestUrl;
    this.manifest = null;
    this.packCache = new Map();
  }

  async loadManifest() {
    if (this.manifest) return this.manifest;
    const res = await fetch(this.manifestUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`無法載入題庫清單 (${res.status})`);
    const data = await res.json();
    if (!data || !Array.isArray(data.packs) || data.packs.length === 0) {
      throw new Error('題庫清單格式無效');
    }
    this.manifest = data;
    return data;
  }

  async loadPack(packId) {
    const manifest = await this.loadManifest();
    const meta = manifest.packs.find((p) => p.id === packId) || manifest.packs[0];
    if (this.packCache.has(meta.id)) {
      return this.packCache.get(meta.id);
    }

    const res = await fetch(meta.file, { cache: 'no-store' });
    if (!res.ok) throw new Error(`無法載入單元資料片 ${meta.id} (${res.status})`);
    const pack = await res.json();
    this.#validatePack(pack);
    this.packCache.set(pack.id, pack);
    return pack;
  }

  #validatePack(pack) {
    if (!pack || typeof pack !== 'object') throw new Error('Pack JSON 格式無效');
    if (!Array.isArray(pack.stages) || pack.stages.length === 0) {
      throw new Error(`Pack ${pack.id} 缺少 stages`);
    }
    if (!Array.isArray(pack.questions) || pack.questions.length === 0) {
      throw new Error(`Pack ${pack.id} 缺少 questions`);
    }
    const seen = new Set();
    for (const q of pack.questions) {
      if (!q.id || seen.has(q.id)) {
        throw new Error(`Pack ${pack.id} 發現重複或空白題號: ${q.id}`);
      }
      seen.add(q.id);
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        throw new Error(`題目 ${q.id} 必須有 4 個選項`);
      }
      if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= 4) {
        throw new Error(`題目 ${q.id} answer 索引無效`);
      }
    }
  }

  static interpolatePlayer(text, playerName) {
    if (typeof text !== 'string') return '';
    const safeName = (playerName || 'Explorer').trim() || 'Explorer';
    return text.replace(/\{\{playerName\}\}/g, safeName);
  }
}
