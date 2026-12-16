const MANIFEST_CACHE_KEY = 'p6_eng_town_manifest_v1_2';
const PACK_CACHE_PREFIX = 'p6_eng_town_pack_v1_2_';

export class PackLoader {
  constructor(manifestUrl = './data/packs/manifest.json') {
    this.manifestUrl = manifestUrl;
    this.manifest = null;
    this.packCache = new Map();
  }

  async #fetchJsonWithFallback(url, cacheKey) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        try {
          localStorage.setItem(cacheKey, JSON.stringify(data));
        } catch (e) {}
        return data;
      }
    } catch (e) {
      if (timer) clearTimeout(timer);
    }

    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) return JSON.parse(cachedRaw);
    } catch (e) {}

    try {
      const resCached = await fetch(url, { cache: 'force-cache' });
      if (resCached.ok) return await resCached.json();
    } catch (e) {}

    throw new Error(`無法載入題庫資料 (${url})，請檢查網絡連線後再試。`);
  }

  async loadManifest() {
    if (this.manifest) return this.manifest;
    const data = await this.#fetchJsonWithFallback(this.manifestUrl, MANIFEST_CACHE_KEY);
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

    const pack = await this.#fetchJsonWithFallback(meta.file, `${PACK_CACHE_PREFIX}${meta.id}`);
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
      const mode = typeof q.questionMode === 'string' ? q.questionMode.trim().toUpperCase() : 'MC';
      q.questionMode = ['MC', 'SPELL', 'ORAL_READ'].includes(mode) ? mode : 'MC';
    }
  }

  static interpolatePlayer(text, playerName) {
    if (typeof text !== 'string') return '';
    const safeName = (playerName || 'Explorer').trim() || 'Explorer';
    return text.replace(/\{\{playerName\}\}/g, safeName);
  }
}
