const MANIFEST_CACHE_KEY = 's1_int_town_manifest_v2';
const WEEK_CACHE_PREFIX = 's1_int_town_week_v2_';

export class WeekPackLoader {
  constructor(manifestUrl = './data/weeks/manifest.json') {
    this.manifestUrl = manifestUrl;
    this.manifest = null;
    this.weekCache = new Map();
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

    throw new Error(`無法載入每週面試訓練包 (${url})，請檢查網絡連線後再試。`);
  }

  async loadManifest() {
    if (this.manifest) return this.manifest;
    const data = await this.#fetchJsonWithFallback(this.manifestUrl, MANIFEST_CACHE_KEY);
    if (!data || !Array.isArray(data.weeks) || data.weeks.length === 0) {
      throw new Error('週訓清單 manifest.json 格式無效');
    }
    this.manifest = data;
    return data;
  }

  async loadWeek(weekId) {
    const manifest = await this.loadManifest();
    const meta = manifest.weeks.find((w) => w.id === weekId) ||
      manifest.weeks.find((w) => w.id === manifest.currentWeek) ||
      manifest.weeks[0];

    if (this.weekCache.has(meta.id)) {
      return this.weekCache.get(meta.id);
    }

    const pack = await this.#fetchJsonWithFallback(meta.file, `${WEEK_CACHE_PREFIX}${meta.id}`);
    this.#validateWeekPack(pack);
    this.weekCache.set(pack.id, pack);
    return pack;
  }

  #validateWeekPack(pack) {
    if (!pack || typeof pack !== 'object') throw new Error('Weekly Pack JSON 格式無效');
    if (!Array.isArray(pack.missions) || pack.missions.length === 0) {
      throw new Error(`Weekly Pack ${pack.id} 缺少 missions`);
    }
    const seen = new Set();
    for (const m of pack.missions) {
      if (!m.id || seen.has(m.id)) {
        throw new Error(`Weekly Pack ${pack.id} 發現重複或空白任務編號: ${m.id}`);
      }
      seen.add(m.id);
      if (!['ENGLISH_INDIVIDUAL', 'CANTONESE_GROUP', 'ETIQUETTE_CHECK'].includes(m.missionType)) {
        throw new Error(`任務 ${m.id} missionType 無效: ${m.missionType}`);
      }
      if (!Array.isArray(m.selfCheckItems) || m.selfCheckItems.length < 3) {
        throw new Error(`任務 ${m.id} 必須包含 3 項自我反思檢查項目`);
      }
    }
  }

  static interpolateProfile(text, profile = {}) {
    if (typeof text !== 'string') return '';
    const safeName = (profile.playerName || 'Explorer').trim() || 'Explorer';
    const safeSchool = (profile.targetSchoolLabel || '心儀 Band 1 英中').trim() || '心儀 Band 1 英中';
    const safeLeadership = (profile.leadershipTag || '學校風紀服務 (School Prefect duty)').trim();
    const safeStem = (profile.stemAchievementTag || '校際機械人隊比賽獲獎與除錯經歷 (STEM Robotics Team award & debugging)').trim();

    return text
      .replace(/\{\{playerName\}\}/g, safeName)
      .replace(/\{\{targetSchoolLabel\}\}/g, safeSchool)
      .replace(/\{\{leadershipTag\}\}/g, safeLeadership)
      .replace(/\{\{stemAchievementTag\}\}/g, safeStem);
  }
}
